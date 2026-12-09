// Dependency-free WebGL object viewer for handcrafted miniatures (clay, wood,
// hide, straw, cloth). WebGL2 or WebGL1 with GLSL ES 1.00 shaders; falls back to
// a flat-shaded 2D canvas drawing of the same mesh when WebGL is missing or lost.
// Renders on demand only: a requestAnimationFrame callback exists only while a
// frame is pending or a short animation (strike, rotate ease) is running.
import { assertGeometry, bounds as meshBounds } from "./geometry.mjs";

const DPR_CAP = 1.5;
const STEP = Math.PI / 12; // 15° per button press
const PITCH_MIN = -0.25, PITCH_MAX = 1.35;
const DEFAULT_YAW = 0.55, DEFAULT_PITCH = 0.42;
const STRIKE_MS = 460, EASE_MS = 170;

export const PALETTE = Object.freeze({
  ochre: "#c8913a", terracotta: "#b5573a", straw: "#d9b65c", indigo: "#3e4c7a", moss: "#6f7f45",
  hide: "#e6d2a8", wood: "#9a6534", ink: "#3a2516",
});
const KINDS = { wood: 0, clay: 1, hide: 2, straw: 3, cloth: 4 };
export const DEFAULT_MATERIALS = Object.freeze({
  wood: { color: "#9a6534", roughness: 0.72, grain: 0.85, kind: "wood" },
  peg: { color: "#d7a560", roughness: 0.6, grain: 0.55, kind: "wood" },
  crack: { color: "#2b1a10", roughness: 1, grain: 0.1, kind: "wood" },
  hide: { color: "#d8bd8a", roughness: 0.85, grain: 0.6, kind: "hide" },
  "hide-wrap": { color: "#c9a36b", roughness: 0.8, grain: 0.6, kind: "hide" },
  cord: { color: "#6f5230", roughness: 0.9, grain: 0.7, kind: "cloth" },
  clay: { color: "#b5573a", roughness: 0.9, grain: 0.65, kind: "clay" },
  "clay-band": { color: "#3e4c7a", roughness: 0.85, grain: 0.4, kind: "clay" },
  straw: { color: "#d9b65c", roughness: 0.9, grain: 0.85, kind: "straw" },
  cloth: { color: "#3e4c7a", roughness: 0.95, grain: 0.7, kind: "cloth" },
  moss: { color: "#6f7f45", roughness: 0.95, grain: 0.6, kind: "cloth" },
});
const STRINGS = {
  controls: "轉動物件", left: "向左轉", right: "向右轉", up: "向上翻", down: "向下翻", reset: "回正",
};
const ICONS = { left: "◀", right: "▶", up: "▲", down: "▼", reset: "⟲" };

// ---------------- small math (column-major mat4) ----------------
function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}
function lookAt(e, t, up) {
  let zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
}
function mul4(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function parseColor(c) {
  if (Array.isArray(c) && c.length === 3 && c.every(v => typeof v === "number" && v >= 0 && v <= 1)) return c.slice();
  if (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)) return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  throw new TypeError("view3d: color must be '#rrggbb' or [r, g, b] in 0..1");
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);

function resolveMaterial(m) {
  const base = typeof m === "string" ? DEFAULT_MATERIALS[m] || DEFAULT_MATERIALS.wood : DEFAULT_MATERIALS.wood;
  const o = typeof m === "object" && m ? { ...base, ...m } : { ...base };
  return { color: parseColor(o.color), roughness: clamp(Number(o.roughness), 0, 1), grain: clamp(Number(o.grain), 0, 1), kind: Object.hasOwn(KINDS, o.kind) ? o.kind : "wood" };
}

// ---------------- shaders (GLSL ES 1.00: valid on WebGL1 and WebGL2) ----------------
const VS = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec2 aUv;
uniform mat4 uModel; uniform mat4 uViewProj; uniform vec3 uNormalScale; uniform float uOutline;
varying vec3 vObj; varying vec3 vN; varying vec2 vUv; varying vec3 vWorld;
void main() {
  vObj = aPos; vUv = aUv;
  vec4 w = uModel * vec4(aPos + aNormal * uOutline, 1.0);
  vWorld = w.xyz;
  vN = normalize(aNormal * uNormalScale);
  gl_Position = uViewProj * w;
}`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vObj; varying vec3 vN; varying vec2 vUv; varying vec3 vWorld;
uniform vec3 uColor; uniform float uRough; uniform float uGrain; uniform float uKind;
uniform vec3 uLight; uniform vec3 uCam; uniform float uFlash; uniform vec2 uYRange;
uniform float uInkPass; uniform vec3 uInk;
float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
void main() {
  if (uInkPass > 0.5) { gl_FragColor = vec4(uInk, 1.0); return; }
  vec3 p = vObj * 2.0;
  vec3 albedo = uColor;
  if (uKind < 0.5) {            // wood: long fibres along Y, annual streaks, stave seams
    float g = fbm(p * vec3(5.0, 0.7, 5.0));
    float streak = smoothstep(0.3, 0.7, fract(g * 6.0 + p.y * 0.15));
    float ang = atan(vObj.x, vObj.z) / 6.2831853 * 14.0;
    float seam = 1.0 - smoothstep(0.0, 0.05, abs(fract(ang) - 0.5) * 2.0 - 0.9);
    albedo *= 1.0 - uGrain * (0.20 * streak + 0.16 * (1.0 - g)) - uGrain * 0.06 * (1.0 - seam);
  } else if (uKind < 1.5) {     // clay: mottled firing, speckle, throwing rings
    float m = fbm(p * 2.2);
    float speck = step(0.86, noise(p * 70.0));
    float rings = sin(vObj.y * 150.0 + m * 4.0) * 0.5 + 0.5;
    albedo *= (0.86 + 0.24 * m) * (1.0 - uGrain * 0.22 * speck) * (1.0 - uGrain * 0.05 * rings);
  } else if (uKind < 2.5) {     // hide: blotchy, fibrous, paler in the middle
    float m = fbm(p * 3.5);
    float fib = noise(p * vec3(30.0, 30.0, 30.0));
    albedo *= 0.86 + 0.2 * m - uGrain * 0.07 * fib;
  } else if (uKind < 3.5) {     // straw: dense fibres along the bundle (uv.y runs along it)
    float f = sin(vUv.x * 6.2831853 * 34.0 + fbm(p * 3.0) * 5.0) * 0.5 + 0.5;
    float f2 = noise(vec3(vUv.x * 160.0, vUv.y * 6.0, 0.0));
    albedo *= 1.0 - uGrain * (0.22 * f + 0.14 * f2);
  } else {                      // cloth / cord: woven twist
    float w = sin(vUv.x * 6.2831853 * 48.0 + vUv.y * 40.0) * 0.5 + 0.5;
    albedo *= 1.0 - uGrain * 0.2 * w;
  }
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 L = normalize(uLight);
  vec3 V = normalize(uCam - vWorld);
  float ndl = dot(n, L);
  float wrapd = clamp((ndl + 0.3) / 1.3, 0.0, 1.0);
  float banded = floor(wrapd * 4.0 + 0.5) / 4.0;     // a hint of paper-cut banding
  float diff = mix(wrapd, banded, 0.22);
  float h = clamp((vObj.y - uYRange.x) / max(uYRange.y - uYRange.x, 1e-3), 0.0, 1.0);
  float ao = mix(0.58, 1.0, smoothstep(0.0, 0.4, h)) * (0.8 + 0.2 * (n.y * 0.5 + 0.5));
  vec3 hemi = mix(vec3(0.40, 0.29, 0.21), vec3(1.0, 0.95, 0.86), n.y * 0.5 + 0.5);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(n, H), 0.0), mix(48.0, 6.0, uRough)) * (1.0 - uRough) * 0.55;
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.16;
  vec3 col = albedo * (hemi * 0.5 * ao + vec3(1.0, 0.87, 0.68) * 0.95 * diff * mix(0.75, 1.0, ao));
  col += spec * vec3(1.0, 0.92, 0.78) + rim * vec3(1.0, 0.82, 0.55);
  col += uFlash * vec3(0.32, 0.22, 0.1);
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}`;
const SVS = `attribute vec2 aPos; uniform mat4 uViewProj; uniform vec3 uCenter; uniform vec2 uSize; varying vec2 vQ;
void main() { vQ = aPos; gl_Position = uViewProj * vec4(uCenter.x + aPos.x * uSize.x, uCenter.y, uCenter.z + aPos.y * uSize.y, 1.0); }`;
const SFS = `precision mediump float; varying vec2 vQ; uniform float uAlpha;
void main() { float d = length(vQ); float a = (1.0 - smoothstep(0.35, 1.0, d)) * uAlpha; gl_FragColor = vec4(vec3(0.24, 0.15, 0.08) * a, a); }`;

// ---------------- shared stylesheet (ref-counted per document) ----------------
const CSS = `
.v3d{display:flex;flex-direction:column;gap:.6rem;align-items:stretch;color:inherit;font:inherit}
.v3d-stage{position:relative;width:100%;aspect-ratio:var(--v3d-aspect,1 / 1);max-height:var(--v3d-max-h,72vh);border-radius:16px;overflow:hidden;
 background:var(--v3d-bg,radial-gradient(ellipse at 50% 38%,#fcf5e6 0%,#f2e3c4 58%,#e4cb9c 100%));
 box-shadow:inset 0 0 0 1px rgba(92,60,30,.18),inset 0 -14px 28px rgba(120,80,40,.10),0 2px 0 rgba(92,60,30,.14);touch-action:pan-y}
.v3d-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.v3d-stage canvas[hidden]{display:none}
.v3d-stage canvas:focus-visible{outline:3px solid #3e4c7a;outline-offset:-3px}
.v3d-controls{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center}
.v3d-controls button{min-width:48px;min-height:48px;padding:.35rem .85rem;border-radius:999px;border:2px solid #7a5230;background:#fff8ea;color:#3a2516;
 font:inherit;font-size:1rem;line-height:1.2;cursor:pointer;box-shadow:0 2px 0 #7a5230;display:inline-flex;align-items:center;gap:.35em;touch-action:manipulation}
.v3d-controls button:hover{background:#fdeccb}
.v3d-controls button:active{transform:translateY(2px);box-shadow:0 0 0 #7a5230}
.v3d-controls button:focus-visible{outline:3px solid #3e4c7a;outline-offset:2px}
.v3d-controls .v3d-ico{font-size:.85em;line-height:1}
html.comfort .v3d-controls button,.v3d.v3d-comfort .v3d-controls button{min-width:56px;min-height:56px;font-size:28px;padding:.3rem 1rem}
html.comfort .v3d-controls button:active,.v3d.v3d-comfort .v3d-controls button:active{transform:none}
@media (prefers-reduced-motion:reduce){.v3d-controls button:active{transform:none}}
`;
const styleRefs = new WeakMap();
function acquireStyle(doc) {
  let e = styleRefs.get(doc);
  if (!e) { const el = doc.createElement("style"); el.setAttribute("data-v3d", ""); el.textContent = CSS; doc.head.appendChild(el); e = { el, n: 0 }; styleRefs.set(doc, e); }
  e.n++;
}
function releaseStyle(doc) {
  const e = styleRefs.get(doc); if (!e) return;
  if (--e.n <= 0) { e.el.remove(); styleRefs.delete(doc); }
}

// ---------------- the viewer ----------------
/**
 * createObjectViewer(container, { label, reducedMotion, comfort, forceFallback, strings })
 * See README.md for the full contract.
 */
export function createObjectViewer(container, options = {}) {
  if (!container || typeof container.appendChild !== "function") throw new TypeError("view3d: container must be a DOM element");
  const doc = container.ownerDocument, win = doc.defaultView || globalThis;
  const opts = { label: "立體物件", comfort: false, forceFallback: false, ...options };
  if (typeof opts.reducedMotion !== "boolean") opts.reducedMotion = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const comfortOn = () => (typeof opts.comfort === "object" && opts.comfort !== null) ? !!opts.comfort.on : !!opts.comfort;
  const strings = { ...STRINGS, ...(opts.strings || {}) };
  const listeners = [];
  const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); listeners.push([t, type, fn, o]); };

  acquireStyle(doc);
  const root = doc.createElement("div");
  root.className = "v3d" + (comfortOn() ? " v3d-comfort" : "");
  const syncComfort = () => root.classList.toggle("v3d-comfort", comfortOn());
  let unsubComfort = null;
  if (typeof opts.comfort === "object" && opts.comfort !== null && typeof opts.comfort.subscribe === "function") {
    unsubComfort = opts.comfort.subscribe(syncComfort);
  }
  const stage = doc.createElement("div");
  stage.className = "v3d-stage";
  const glCanvas = doc.createElement("canvas");
  glCanvas.className = "v3d-gl";
  const flatCanvas = doc.createElement("canvas");
  flatCanvas.className = "v3d-2d";
  for (const c of [glCanvas, flatCanvas]) { c.setAttribute("role", "img"); c.setAttribute("aria-label", opts.label); }
  stage.append(glCanvas, flatCanvas);
  const controls = doc.createElement("div");
  controls.className = "v3d-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", strings.controls);
  const buttons = {};
  for (const key of ["left", "right", "up", "down", "reset"]) {
    const b = doc.createElement("button");
    b.type = "button";
    b.dataset.v3d = key;
    const ico = doc.createElement("span"); ico.className = "v3d-ico"; ico.setAttribute("aria-hidden", "true"); ico.textContent = ICONS[key];
    b.append(ico, doc.createTextNode(strings[key]));
    controls.append(b);
    buttons[key] = b;
  }
  root.append(stage, controls);
  container.appendChild(root);

  // ----- state -----
  let groups = [];                 // [{ name, material: resolved, materialKey, geometry, gl: {...} }]
  let box = { min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5], center: [0, 0, 0], radius: 0.87 };
  let yaw = DEFAULT_YAW, pitch = DEFAULT_PITCH;
  let ease = null;                 // { fromYaw, fromPitch, toYaw, toPitch, t0 }
  let strikeT0 = null;
  let rafId = 0;
  let disposed = false;
  let fallback = false;
  let gl = null, contextType = null, prog = null, shadowProg = null, shadowBuf = null, uintExt = null;
  let width = 1, height = 1;

  const motionOff = () => !!(opts.reducedMotion || comfortOn() || doc.documentElement.classList.contains("comfort"));

  // ----- WebGL setup -----
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error("view3d shader: " + log); }
    return s;
  }
  function link(vs, fs, attribs) {
    const p = gl.createProgram();
    const v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v); gl.attachShader(p, f);
    attribs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    gl.deleteShader(v); gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) { const log = gl.getProgramInfoLog(p); gl.deleteProgram(p); throw new Error("view3d link: " + log); }
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }
  function initGL() {
    const attrs = { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "low-power" };
    gl = null; contextType = null;
    try {
      gl = glCanvas.getContext("webgl2", attrs); if (gl) contextType = "webgl2";
      if (!gl) { gl = glCanvas.getContext("webgl", attrs) || glCanvas.getContext("experimental-webgl", attrs); if (gl) contextType = "webgl"; }
    } catch { gl = null; }
    if (!gl || gl.isContextLost()) { gl = null; return false; }
    try {
      uintExt = contextType === "webgl2" ? true : gl.getExtension("OES_element_index_uint");
      prog = link(VS, FS, ["aPos", "aNormal", "aUv"]);
      shadowProg = link(SVS, SFS, ["aPos"]);
      shadowBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      for (const g of groups) uploadGroup(g);
      if (gl.isContextLost()) { freeGL(); gl = null; return false; }
      return true;
    } catch (err) {
      freeGL();
      gl = null;
      return false;
    }
  }
  function uploadGroup(g) {
    if (!gl) return;
    const geo = g.geometry;
    if (geo.indices instanceof Uint32Array && !uintExt) throw new Error("view3d: 32-bit indices unsupported");
    const mk = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
    g.gl = {
      pos: mk(gl.ARRAY_BUFFER, geo.positions), nor: mk(gl.ARRAY_BUFFER, geo.normals), uv: mk(gl.ARRAY_BUFFER, geo.uvs),
      idx: mk(gl.ELEMENT_ARRAY_BUFFER, geo.indices), count: geo.indices.length,
      type: geo.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
    };
  }
  function freeGroupGL(g) {
    if (gl && g.gl && !gl.isContextLost()) for (const k of ["pos", "nor", "uv", "idx"]) gl.deleteBuffer(g.gl[k]);
    g.gl = null;
  }
  function freeGL() {
    for (const g of groups) freeGroupGL(g);
    if (gl && !gl.isContextLost()) {
      if (prog) gl.deleteProgram(prog.p);
      if (shadowProg) gl.deleteProgram(shadowProg.p);
      if (shadowBuf) gl.deleteBuffer(shadowBuf);
    }
    prog = shadowProg = shadowBuf = null;
  }

  // ----- camera / animation -----
  function animState(now) {
    if (motionOff()) { ease = null; strikeT0 = null; return { yaw, pitch, sq: 0, flash: 0, active: false }; }
    let y = yaw, p = pitch, sq = 0, flash = 0, active = false;
    if (ease) {
      const t = clamp((now - ease.t0) / EASE_MS, 0, 1), k = easeOut(t);
      y = ease.fromYaw + (ease.toYaw - ease.fromYaw) * k; p = ease.fromPitch + (ease.toPitch - ease.fromPitch) * k;
      if (t >= 1) ease = null; else active = true;
    }
    if (strikeT0 !== null) {
      const t = clamp((now - strikeT0) / STRIKE_MS, 0, 1), fade = (1 - t) * (1 - t);
      sq = Math.sin(t * Math.PI * 3) * fade; flash = 0.9 * fade * fade;
      if (t >= 1) { strikeT0 = null; sq = 0; flash = 0; } else active = true;
    }
    return { yaw: y, pitch: p, sq, flash, active };
  }
  function camera(a) {
    const fov = 30 * Math.PI / 180, aspect = width / height;
    const fit = Math.max(box.radius, 1e-4) / Math.sin(fov / 2) * 1.08;
    const dist = aspect < 1 ? fit / Math.min(1, aspect * 1.05) : fit;
    const c = box.center;
    const eye = [c[0] + dist * Math.cos(a.pitch) * Math.sin(a.yaw), c[1] + dist * Math.sin(a.pitch), c[2] + dist * Math.cos(a.pitch) * Math.cos(a.yaw)];
    const view = lookAt(eye, c, [0, 1, 0]);
    const proj = perspective(fov, aspect, dist * 0.2, dist * 3);
    // key light rides with the camera: up-left of the viewer, slightly in front
    const fwd = [c[0] - eye[0], c[1] - eye[1], c[2] - eye[2]].map(v => v / dist);
    const right = [view[0], view[4], view[8]], up = [view[1], view[5], view[9]];
    const light = [0, 1, 2].map(i => -0.5 * right[i] + 0.8 * up[i] - 0.55 * fwd[i]);
    return { eye, view, proj, viewProj: mul4(proj, view), light, right, up, fwd, dist };
  }
  function modelMatrix(sq) {
    const sy = 1 - 0.07 * sq, sxz = 1 + 0.035 * sq, py = box.min[1], c = box.center;
    // world = (p - pivot) * s + pivot ; pivot at the base centre
    return {
      m: new Float32Array([sxz, 0, 0, 0, 0, sy, 0, 0, 0, 0, sxz, 0, c[0] * (1 - sxz), py * (1 - sy), c[2] * (1 - sxz), 1]),
      ns: [1 / sxz, 1 / sy, 1 / sxz],
    };
  }

  // ----- rendering -----
  function drawGL(a) {
    const cam = camera(a);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // contact shadow
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(shadowProg.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
    gl.uniformMatrix4fv(shadowProg.u.uViewProj, false, cam.viewProj);
    gl.uniform3f(shadowProg.u.uCenter, box.center[0], box.min[1] - 0.002, box.center[2]);
    const sr = Math.max(box.max[0] - box.min[0], box.max[2] - box.min[2]) * 0.62 * (1 + 0.04 * a.sq);
    gl.uniform2f(shadowProg.u.uSize, sr, sr);
    gl.uniform1f(shadowProg.u.uAlpha, 0.38);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    // mesh
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
    gl.useProgram(prog.p);
    const u = prog.u, mm = modelMatrix(a.sq);
    gl.uniformMatrix4fv(u.uModel, false, mm.m);
    gl.uniformMatrix4fv(u.uViewProj, false, cam.viewProj);
    gl.uniform3fv(u.uNormalScale, mm.ns);
    gl.uniform3fv(u.uLight, cam.light);
    gl.uniform3fv(u.uCam, cam.eye);
    gl.uniform1f(u.uFlash, a.flash);
    gl.uniform2f(u.uYRange, box.min[1], box.max[1]);
    gl.uniform3fv(u.uInk, parseColor(PALETTE.ink));
    for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
    const ink = box.radius * 0.011;
    for (const pass of [1, 0]) {          // ink outline (inverted hull) then the surface
      gl.cullFace(pass ? gl.FRONT : gl.BACK);
      gl.uniform1f(u.uInkPass, pass);
      for (const g of groups) {
        if (!g.gl || g.hidden) continue;
        const outline = pass && g.materialKey !== "crack" ? ink : 0;
        if (pass && !outline) continue;
        gl.uniform1f(u.uOutline, outline);
        gl.uniform3fv(u.uColor, g.material.color);
        gl.uniform1f(u.uRough, g.material.roughness);
        gl.uniform1f(u.uGrain, g.material.grain);
        gl.uniform1f(u.uKind, KINDS[g.material.kind]);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.gl.pos); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.gl.nor); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.gl.uv); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.gl.idx);
        gl.drawElements(gl.TRIANGLES, g.gl.count, g.gl.type, 0);
      }
    }
  }

  // 2D fallback: orthographic, painter-sorted, flat-shaded drawing of the same mesh.
  function draw2D(a) {
    const ctx = flatCanvas.getContext("2d");
    if (!ctx) return;
    const W = flatCanvas.width, H = flatCanvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cam = camera(a), mm = modelMatrix(a.sq).m, c = box.center;
    const R = cam.right, U = cam.up, F = cam.fwd;
    const rad = Math.max(box.radius, 1e-4);
    const k = Math.min(W, H) / (2 * rad * 1.12);
    const toScreen = (x, y, z) => {
      const dx = x - c[0], dy = y - c[1], dz = z - c[2];
      return [W / 2 + (dx * R[0] + dy * R[1] + dz * R[2]) * k, H / 2 - (dx * U[0] + dy * U[1] + dz * U[2]) * k, dx * F[0] + dy * F[1] + dz * F[2]];
    };
    // contact shadow ellipse
    const sc = toScreen(c[0], box.min[1], c[2]);
    const sr = Math.max(box.max[0] - box.min[0], box.max[2] - box.min[2]) * 0.62 * k;
    const ry = Math.max(4, sr * Math.abs(Math.sin(a.pitch)));
    ctx.save(); ctx.translate(sc[0], sc[1]); ctx.scale(1, ry / sr);
    const grd = ctx.createRadialGradient(0, 0, sr * 0.3, 0, 0, sr);
    grd.addColorStop(0, "rgba(61,38,20,0.38)"); grd.addColorStop(1, "rgba(61,38,20,0)");
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(0, 0, sr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const L = cam.light, ll = Math.hypot(L[0], L[1], L[2]); const Ln = L.map(v => v / ll);
    const tris = [];
    for (const [gi, g] of groups.entries()) {
      if (g.hidden) continue;
      // later groups sit on top of the first (bands, pegs, cords): bias them toward the
      // viewer so centroid sorting does not saw-tooth them into the surface below
      const bias = gi === 0 ? 0 : rad * 0.05;
      const P = g.geometry.positions, I = g.geometry.indices, col = g.material.color;
      const sp = new Float32Array(P.length);
      for (let v = 0; v < P.length; v += 3) {
        const x = mm[0] * P[v] + mm[12], y = mm[5] * P[v + 1] + mm[13], z = mm[10] * P[v + 2] + mm[14];
        const s = toScreen(x, y, z); sp[v] = s[0]; sp[v + 1] = s[1]; sp[v + 2] = s[2];
      }
      for (let t = 0; t < I.length; t += 3) {
        const i0 = I[t] * 3, i1 = I[t + 1] * 3, i2 = I[t + 2] * 3;
        const area = (sp[i1] - sp[i0]) * (sp[i2 + 1] - sp[i0 + 1]) - (sp[i2] - sp[i0]) * (sp[i1 + 1] - sp[i0 + 1]);
        if (area >= 0) continue; // y is flipped on screen: front faces wind clockwise
        const ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2];
        const vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const wrapd = clamp((nx * Ln[0] + ny * Ln[1] + nz * Ln[2] + 0.3) / 1.3, 0, 1);
        const hemi = 0.5 * (0.55 + 0.45 * (ny * 0.5 + 0.5));
        const shade = hemi + 0.78 * wrapd + a.flash * 0.3;
        tris.push({ z: (sp[i0 + 2] + sp[i1 + 2] + sp[i2 + 2]) / 3 - bias, sp, i0, i1, i2, r: col[0] * shade, g: col[1] * shade, b: col[2] * shade });
      }
    }
    tris.sort((p, q) => q.z - p.z);
    const path = t => { ctx.beginPath(); ctx.moveTo(t.sp[t.i0], t.sp[t.i0 + 1]); ctx.lineTo(t.sp[t.i1], t.sp[t.i1 + 1]); ctx.lineTo(t.sp[t.i2], t.sp[t.i2 + 1]); ctx.closePath(); };
    ctx.lineJoin = "round";
    // ink silhouette first, then flat faces over it
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = Math.max(2, k * rad * 0.03);
    for (const t of tris) { path(t); ctx.stroke(); }
    ctx.lineWidth = 0.75;
    for (const t of tris) {
      const css = `rgb(${Math.round(clamp(t.r, 0, 1) * 255)},${Math.round(clamp(t.g, 0, 1) * 255)},${Math.round(clamp(t.b, 0, 1) * 255)})`;
      ctx.fillStyle = css; ctx.strokeStyle = css; path(t); ctx.fill(); ctx.stroke();
    }
  }

  function renderNow(now = win.performance.now()) {
    if (disposed) return { active: false };
    syncComfort();
    const a = animState(now);
    if (!fallback && gl && prog && !gl.isContextLost()) drawGL(a);
    else draw2D(a);
    return a;
  }
  function frame(now) {
    rafId = 0;
    const a = renderNow(now);
    if (a.active) schedule();
  }
  function schedule() { if (!rafId && !disposed) rafId = win.requestAnimationFrame(frame); }

  // ----- sizing -----
  function resize() {
    if (disposed) return;
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(win.devicePixelRatio || 1, DPR_CAP);
    width = Math.max(1, Math.round(r.width * dpr)); height = Math.max(1, Math.round(r.height * dpr));
    for (const c of [glCanvas, flatCanvas]) if (c.width !== width || c.height !== height) { c.width = width; c.height = height; }
    schedule();
  }
  let ro = null;
  if (typeof win.ResizeObserver === "function") { ro = new win.ResizeObserver(() => resize()); ro.observe(stage); }
  else on(win, "resize", resize);

  // ----- fallback switching -----
  function setFallback(v) {
    fallback = v;
    const show = v ? flatCanvas : glCanvas, hide = v ? glCanvas : flatCanvas;
    const hadFocus = doc.activeElement === hide;
    hide.hidden = true; hide.removeAttribute("tabindex");
    show.hidden = false; show.tabIndex = 0;
    root.dataset.renderer = v ? "2d" : contextType;
    if (hadFocus) show.focus({ preventScroll: true });
    schedule();
  }
  on(glCanvas, "webglcontextlost", e => { e.preventDefault(); for (const g of groups) g.gl = null; prog = shadowProg = shadowBuf = null; setFallback(true); });
  on(glCanvas, "webglcontextrestored", () => {
    if (disposed || opts.forceFallback) return;
    if (initGL()) setFallback(false);
  });

  // ----- interaction -----
  function rotateTo(ny, np, animate) {
    if (disposed) return;
    syncComfort();
    np = clamp(np, PITCH_MIN, PITCH_MAX);
    if (animate && !motionOff()) {
      const a = animState(win.performance.now());
      ease = { fromYaw: a.yaw, fromPitch: a.pitch, toYaw: ny, toPitch: np, t0: win.performance.now() };
    } else ease = null;
    yaw = ny; pitch = np;
    schedule();
  }
  const actions = {
    left: () => rotateTo(yaw - STEP, pitch, true), right: () => rotateTo(yaw + STEP, pitch, true),
    up: () => rotateTo(yaw, pitch + STEP, true), down: () => rotateTo(yaw, pitch - STEP, true),
    reset: () => rotateTo(DEFAULT_YAW, DEFAULT_PITCH, true),
  };
  for (const [k, b] of Object.entries(buttons)) on(b, "click", () => actions[k]());
  const KEYMAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Home: "reset" };
  const onKey = e => { const k = KEYMAP[e.key]; if (!k || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); actions[k](); };
  on(glCanvas, "keydown", onKey); on(flatCanvas, "keydown", onKey);
  // optional one-finger / mouse drag accelerator (horizontal drag on touch keeps vertical page scroll)
  let drag = null;
  const onDown = e => { if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } };
  const onMove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    rotateTo(yaw - dx * 0.012, e.pointerType === "touch" ? pitch : pitch + dy * 0.01, false);
  };
  const onUp = e => { if (drag && e.pointerId === drag.id) drag = null; };
  for (const c of [glCanvas, flatCanvas]) { on(c, "pointerdown", onDown); on(c, "pointermove", onMove); on(c, "pointerup", onUp); on(c, "pointercancel", onUp); }

  // ----- boot -----
  const glOk = !opts.forceFallback && initGL();
  setFallback(!glOk);
  resize();

  // ----- public API -----
  function findGroups(name) {
    const exact = groups.filter(g => g.name === name);
    return exact.length ? exact : groups.filter(g => g.materialKey === name);
  }
  const api = {
    setMesh(list) {
      if (disposed) return api;
      if (!Array.isArray(list) || list.length === 0) throw new TypeError("view3d: setMesh needs a non-empty array of { name, geometry, material }");
      const next = list.map((g, i) => {
        if (!g || typeof g !== "object") throw new TypeError(`view3d: group ${i} must be an object`);
        assertGeometry(g.geometry, `group ${i} geometry`);
        const materialKey = typeof g.material === "string" ? g.material : (g.name || "wood");
        return { name: String(g.name ?? "group-" + i), materialKey, material: resolveMaterial(g.material ?? "wood"), geometry: g.geometry, hidden: !!g.hidden, gl: null };
      });
      for (const g of groups) freeGroupGL(g);
      groups = next;
      box = meshBounds(groups);
      if (gl && prog && !gl.isContextLost()) {
        try { for (const g of groups) uploadGroup(g); } catch { for (const g of groups) freeGroupGL(g); setFallback(true); }
      }
      schedule();
      return api;
    },
    setMaterial(name, m) {
      const hit = findGroups(name);
      if (!hit.length) throw new RangeError("view3d: no group or material named " + name);
      for (const g of hit) {
        const cur = g.material;
        g.material = resolveMaterial({ color: cur.color, roughness: cur.roughness, grain: cur.grain, kind: cur.kind, ...m });
      }
      schedule();
      return api;
    },
    setVisible(name, visible) {
      const hit = findGroups(name);
      if (!hit.length) throw new RangeError("view3d: no group or material named " + name);
      for (const g of hit) g.hidden = !visible;
      schedule();
      return api;
    },
    rotateBy(dx, dy) { if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new TypeError("view3d: rotateBy needs finite radians"); rotateTo(yaw + dx, pitch + dy, false); return api; },
    setRotation(y, p = pitch) { if (!Number.isFinite(y) || !Number.isFinite(p)) throw new TypeError("view3d: setRotation needs finite radians"); rotateTo(y, p, false); return api; },
    getRotation() { return { yaw, pitch }; },
    strike() {
      if (disposed) return false;
      syncComfort();
      if (motionOff()) return false;
      strikeT0 = win.performance.now();
      schedule();
      return true;
    },
    render() { if (disposed) return api; if (rafId) { win.cancelAnimationFrame(rafId); rafId = 0; } const a = renderNow(); if (a.active) schedule(); return api; },
    snapshot() { renderNow(); return (fallback ? flatCanvas : glCanvas).toDataURL("image/png"); },
    get isFallback() { return fallback; },
    get contextType() { return fallback ? null : contextType; },
    get element() { return root; },
    get canvas() { return fallback ? flatCanvas : glCanvas; },
    get animating() { return !!(rafId || ease || strikeT0 !== null); },
    dispose() {
      if (disposed) return;
      if (rafId) win.cancelAnimationFrame(rafId);
      rafId = 0; ease = null; strikeT0 = null;
      if (unsubComfort) { try { unsubComfort(); } catch { /* ignore */ } unsubComfort = null; }
      for (const [t, type, fn, o] of listeners) t.removeEventListener(type, fn, o);
      listeners.length = 0;
      if (ro) ro.disconnect();
      ro = null;
      if (gl) {
        freeGL();
        const lose = !gl.isContextLost() && gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      }
      disposed = true;
      gl = null; groups = [];
      root.remove();
      releaseStyle(doc);
    },
  };
  return api;
}
