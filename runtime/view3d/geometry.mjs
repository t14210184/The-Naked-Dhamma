// Pure, deterministic geometry builders for the view3d object viewer.
// No DOM, no clock, no randomness: every function returns fresh typed arrays
// { positions: Float32Array, normals: Float32Array, uvs: Float32Array,
//   indices: Uint16Array | Uint32Array } that are safe to hand to WebGL.
// Winding is counter-clockwise when seen from the side the normal points to.

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function fail(Kind, msg) { throw new Kind("view3d geometry: " + msg); }
function assertInt(name, v, min, max) {
  if (!Number.isInteger(v) || v < min || v > max) fail(RangeError, `${name} must be an integer in [${min}, ${max}], got ${String(v)}`);
}
function assertNum(name, v, min = -Infinity, max = Infinity) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) fail(RangeError, `${name} must be a finite number in [${min}, ${max}], got ${String(v)}`);
}
function assertOptions(name, o) {
  if (o === undefined) return {};
  if (o === null || typeof o !== "object" || Array.isArray(o)) fail(TypeError, `${name} options must be an object`);
  return o;
}
function indexArray(list, vertexCount) {
  return vertexCount > 65535 ? Uint32Array.from(list) : Uint16Array.from(list);
}
function make(pos, nor, uv, idx) {
  const vertexCount = pos.length / 3;
  return { positions: Float32Array.from(pos), normals: Float32Array.from(nor), uvs: Float32Array.from(uv), indices: indexArray(idx, vertexCount) };
}

/** Throws unless g is a structurally valid geometry. Returns g. */
export function assertGeometry(g, name = "geometry") {
  if (!g || typeof g !== "object") fail(TypeError, `${name} must be an object`);
  const { positions: p, normals: n, uvs: u, indices: i } = g;
  if (!(p instanceof Float32Array) || !(n instanceof Float32Array) || !(u instanceof Float32Array)) fail(TypeError, `${name} needs Float32Array positions/normals/uvs`);
  if (!(i instanceof Uint16Array || i instanceof Uint32Array)) fail(TypeError, `${name} needs Uint16Array or Uint32Array indices`);
  const vc = p.length / 3;
  if (!Number.isInteger(vc) || n.length !== p.length || u.length !== vc * 2) fail(RangeError, `${name} attribute lengths disagree`);
  if (i.length % 3 !== 0) fail(RangeError, `${name} index count must be a multiple of 3`);
  for (let k = 0; k < i.length; k++) if (i[k] >= vc) fail(RangeError, `${name} index ${i[k]} out of range (${vc} vertices)`);
  return g;
}

/**
 * Surface of revolution around the Y axis.
 * profile: [[r, y], ...] listed in the direction the surface should face
 * "upward" along (outer walls bottom→top, inner walls top→bottom).
 * Repeating a point makes a hard crease there. r must be >= 0.
 */
export function lathe(profile, segments = 24) {
  if (!Array.isArray(profile) || profile.length < 2) fail(TypeError, "lathe profile must be an array of at least 2 [r, y] points");
  profile.forEach((pt, k) => {
    if (!Array.isArray(pt) || pt.length !== 2) fail(TypeError, `lathe profile point ${k} must be [r, y]`);
    assertNum(`lathe profile[${k}].r`, pt[0], 0);
    assertNum(`lathe profile[${k}].y`, pt[1]);
  });
  assertInt("segments", segments, 3, 512);
  const n = profile.length;
  // Unit direction of each profile segment, or null when zero-length (a crease).
  const dir = [];
  const arc = [0];
  for (let k = 0; k < n - 1; k++) {
    const dr = profile[k + 1][0] - profile[k][0], dy = profile[k + 1][1] - profile[k][1];
    const len = Math.hypot(dr, dy);
    dir.push(len > 1e-9 ? [dr / len, dy / len] : null);
    arc.push(arc[k] + len);
  }
  if (dir.every(d => d === null)) fail(RangeError, "lathe profile points are all identical");
  const total = arc[n - 1];
  const pn = profile.map((_, k) => {
    const left = k > 0 ? dir[k - 1] : null, right = k < n - 1 ? dir[k] : null;
    let t;
    if (left && right) { t = [left[0] + right[0], left[1] + right[1]]; if (Math.hypot(t[0], t[1]) < 1e-6) t = right; }
    else t = left || right;
    if (!t) { // isolated duplicate run: search outward for a direction
      for (let s = 1; s < n && !t; s++) t = dir[k + s] || dir[k - 1 - s] || null;
    }
    const len = Math.hypot(t[0], t[1]);
    return [t[1] / len, -t[0] / len]; // (dy, -dr): outward for an upward profile
  });
  const S = segments, pos = [], nor = [], uv = [], idx = [];
  for (let k = 0; k < n; k++) {
    const [r, y] = profile[k], [nr, ny] = pn[k];
    for (let j = 0; j <= S; j++) {
      const th = (j / S) * TAU, s = Math.sin(th), c = Math.cos(th);
      pos.push(r * s, y, r * c);
      nor.push(nr * s, ny, nr * c);
      uv.push(j / S, total > 0 ? arc[k] / total : 0);
    }
  }
  for (let k = 0; k < n - 1; k++) {
    if (!dir[k]) continue; // zero-length crease segment
    const r0 = profile[k][0], r1 = profile[k + 1][0];
    for (let j = 0; j < S; j++) {
      const a = k * (S + 1) + j, b = a + 1, c = a + S + 1, d = c + 1;
      if (r0 > 0) idx.push(a, b, c);
      if (r1 > 0) idx.push(b, d, c);
    }
  }
  return make(pos, nor, uv, idx);
}

/** Closed cylinder centred on the origin, axis Y. */
export function cylinder(opts) {
  const { radius = 0.5, height = 1, segments = 24, caps = true } = assertOptions("cylinder", opts);
  assertNum("radius", radius, 1e-6); assertNum("height", height, 1e-6);
  const h = height / 2;
  const side = [[radius, -h], [radius, h]];
  const prof = caps ? [[0, -h], [radius, -h], ...side, [radius, h], [0, h]] : side;
  return lathe(prof, segments);
}

/**
 * Six-sided flat-shaded solid from 8 corners ordered
 * [x-y-z-, x+y-z-, x+y+z-, x-y+z-, x-y-z+, x+y-z+, x+y+z+, x-y+z+].
 * Works for boxes and tapered wedges.
 */
export function prism(corners) {
  if (!Array.isArray(corners) || corners.length !== 8) fail(TypeError, "prism needs 8 corners");
  corners.forEach((c, k) => { if (!Array.isArray(c) || c.length !== 3) fail(TypeError, `prism corner ${k} must be [x, y, z]`); c.forEach((v, a) => assertNum(`prism corner ${k}[${a}]`, v)); });
  const faces = [[4, 5, 6, 7], [1, 0, 3, 2], [5, 1, 2, 6], [0, 4, 7, 3], [7, 6, 2, 3], [0, 1, 5, 4]];
  const pos = [], nor = [], uv = [], idx = [];
  const fuv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const f of faces) {
    // Newell normal: robust for slightly non-planar quads.
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 4; k++) {
      const a = corners[f[k]], b = corners[f[(k + 1) % 4]];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz) || 1;
    const base = pos.length / 3;
    f.forEach((ci, k) => { pos.push(...corners[ci]); nor.push(nx / len, ny / len, nz / len); uv.push(...fuv[k]); });
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return make(pos, nor, uv, idx);
}

/** Axis-aligned box centred on the origin. */
export function box(opts) {
  const { width = 1, height = 1, depth = 1 } = assertOptions("box", opts);
  assertNum("width", width, 1e-6); assertNum("height", height, 1e-6); assertNum("depth", depth, 1e-6);
  const x = width / 2, y = height / 2, z = depth / 2;
  return prism([[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]);
}

/** Concatenate geometries into one. */
export function merge(list) {
  if (!Array.isArray(list) || list.length === 0) fail(TypeError, "merge needs a non-empty array of geometries");
  list.forEach((g, k) => assertGeometry(g, `merge[${k}]`));
  let vc = 0, ic = 0;
  for (const g of list) { vc += g.positions.length / 3; ic += g.indices.length; }
  const positions = new Float32Array(vc * 3), normals = new Float32Array(vc * 3), uvs = new Float32Array(vc * 2);
  const indices = vc > 65535 ? new Uint32Array(ic) : new Uint16Array(ic);
  let vo = 0, io = 0;
  for (const g of list) {
    positions.set(g.positions, vo * 3); normals.set(g.normals, vo * 3); uvs.set(g.uvs, vo * 2);
    for (let k = 0; k < g.indices.length; k++) indices[io + k] = g.indices[k] + vo;
    vo += g.positions.length / 3; io += g.indices.length;
  }
  return { positions, normals, uvs, indices };
}

/** Smooth, area-weighted vertex normals from the triangles (does not weld seams). */
export function computeNormals(g) {
  assertGeometry(g);
  const p = g.positions, idx = g.indices, out = new Float32Array(p.length);
  for (let k = 0; k < idx.length; k += 3) {
    const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; // length = 2*area
    for (const v of [a, b, c]) { out[v] += nx; out[v + 1] += ny; out[v + 2] += nz; }
  }
  for (let v = 0; v < out.length; v += 3) {
    const len = Math.hypot(out[v], out[v + 1], out[v + 2]);
    if (len > 1e-12) { out[v] /= len; out[v + 1] /= len; out[v + 2] /= len; }
    else { out[v] = 0; out[v + 1] = 1; out[v + 2] = 0; }
  }
  return { positions: Float32Array.from(p), normals: out, uvs: Float32Array.from(g.uvs), indices: idx.slice() };
}

function mat3Mul(a, b) {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
}

/**
 * New geometry = translate · rotZ · rotY · rotX · scale applied to g.
 * opts: { scale: number | [sx, sy, sz], rotate: [rx, ry, rz] radians, translate: [x, y, z] }
 */
export function transform(g, opts) {
  assertGeometry(g);
  const { scale = 1, rotate = [0, 0, 0], translate = [0, 0, 0] } = assertOptions("transform", opts);
  const s = typeof scale === "number" ? [scale, scale, scale] : scale;
  if (!Array.isArray(s) || s.length !== 3) fail(TypeError, "transform scale must be a number or [sx, sy, sz]");
  s.forEach((v, k) => { assertNum(`scale[${k}]`, v); if (Math.abs(v) < 1e-9) fail(RangeError, "transform scale must not be zero"); });
  [rotate, translate].forEach((arr, w) => { if (!Array.isArray(arr) || arr.length !== 3) fail(TypeError, "transform rotate/translate must be [x, y, z]"); arr.forEach((v, k) => assertNum(`${w ? "translate" : "rotate"}[${k}]`, v)); });
  const [rx, ry, rz] = rotate;
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const R = mat3Mul(Rz, mat3Mul(Ry, Rx));
  const M = mat3Mul(R, [s[0], 0, 0, 0, s[1], 0, 0, 0, s[2]]);
  const N = mat3Mul(R, [1 / s[0], 0, 0, 0, 1 / s[1], 0, 0, 0, 1 / s[2]]); // inverse-transpose of R·S
  const p = g.positions, n = g.normals, P = new Float32Array(p.length), Nn = new Float32Array(n.length);
  for (let v = 0; v < p.length; v += 3) {
    for (let r = 0; r < 3; r++) {
      P[v + r] = M[r * 3] * p[v] + M[r * 3 + 1] * p[v + 1] + M[r * 3 + 2] * p[v + 2] + translate[r];
      Nn[v + r] = N[r * 3] * n[v] + N[r * 3 + 1] * n[v + 1] + N[r * 3 + 2] * n[v + 2];
    }
    const len = Math.hypot(Nn[v], Nn[v + 1], Nn[v + 2]) || 1;
    Nn[v] /= len; Nn[v + 1] /= len; Nn[v + 2] /= len;
  }
  const idx = g.indices.slice();
  if (s[0] * s[1] * s[2] < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
  return { positions: P, normals: Nn, uvs: Float32Array.from(g.uvs), indices: idx };
}

/** Axis-aligned bounds of one geometry or a list of groups/geometries. */
export function bounds(input) {
  const list = Array.isArray(input) ? input.map(x => (x && x.geometry) || x) : [input];
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const g of list) {
    const p = g.positions;
    for (let v = 0; v < p.length; v += 3) for (let a = 0; a < 3; a++) { if (p[v + a] < min[a]) min[a] = p[v + a]; if (p[v + a] > max[a]) max[a] = p[v + a]; }
  }
  if (min[0] === Infinity) fail(RangeError, "bounds of empty geometry");
  const center = [0, 1, 2].map(a => (min[a] + max[a]) / 2);
  let radius = 0;
  for (const g of list) { const p = g.positions; for (let v = 0; v < p.length; v += 3) radius = Math.max(radius, Math.hypot(p[v] - center[0], p[v + 1] - center[1], p[v + 2] - center[2])); }
  return { min, max, center, radius };
}

// ---------- helpers for handcrafted parts ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Deterministic hash in [0, 1). */
function hash01(i, salt = 0) {
  let h = (Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt + 7, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Radical inverse (van der Corput) in the given base: well-spread slots that never move when more are added. */
function radical(i, base) { let f = 1, r = 0; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); } return r; }

/** A local frame on a surface: origin o, tangent t (width), up u (height), outward n (depth). */
function frameBox(o, t, u, n, w0, h0, d0, w1, h1, d1) {
  // inner face (depth d0, half-size w0 x h0) and outer face (depth d1, half-size w1 x h1)
  const at = (sx, sy, inner) => {
    const w = inner ? w0 : w1, h = inner ? h0 : h1, d = inner ? d0 : d1;
    return add(add(add(o, mul(t, sx * w)), mul(u, sy * h)), mul(n, d));
  };
  return prism([at(-1, -1, true), at(1, -1, true), at(1, 1, true), at(-1, 1, true), at(-1, -1, false), at(1, -1, false), at(1, 1, false), at(-1, 1, false)]);
}

// ---------- the ancient drum ----------
export const DRUM_LIMITS = Object.freeze({ cracks: 60, pegs: 60, hideWraps: 12 });
const DRUM_H = 0.47;                       // half height of the wooden shell
const drumR = y => 0.40 + 0.075 * (1 - (y / 0.5) ** 2);
const drumDR = y => -0.6 * y;              // dR/dy

/** Slot k on the drum shell, shared by cracks and pegs (peg k fills crack k). */
export function drumSlot(k) {
  assertInt("slot", k, 0, 4096);
  const theta = (k * GOLDEN_ANGLE + 0.35) % TAU;
  const y = (radical(k + 1, 3) - 0.5) * 0.70;
  return { theta, y, tilt: (hash01(k, 3) - 0.5) * 0.3 };
}
/** Height of hide wrap band k (stable as more bands are added). */
export function drumWrapY(k) { assertInt("wrap", k, 0, 4096); return (radical(k + 1, 2) - 0.5) * 0.78; }

function shellFrame(theta, y, tilt) {
  const r = drumR(y), s = Math.sin(theta), c = Math.cos(theta);
  const o = [r * s, y, r * c];
  const n = norm([s, -drumDR(y), c]);
  const t0 = [c, 0, -s];
  const u0 = norm(cross(n, t0));
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const t = add(mul(t0, ct), mul(u0, st)), u = add(mul(u0, ct), mul(t0, -st));
  return { o, n, t, u };
}

function crackGeometry(k) {
  const { theta, y, tilt } = drumSlot(k);
  const parts = [];
  // a short zig-zag of three dark slits, slightly sunk into the wood
  const pts = [[0, -0.1], [0.02, -0.035], [-0.016, 0.03], [0.012, 0.1]];
  for (let s = 0; s < 3; s++) {
    const mid = (pts[s][1] + pts[s + 1][1]) / 2;
    const f = shellFrame(theta + (pts[s][0] + pts[s + 1][0]) / 2 / drumR(y), y + mid, tilt + Math.atan2(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]));
    const half = Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]) / 2 + 0.004;
    parts.push(frameBox(f.o, f.t, f.u, f.n, 0.006, half, -0.014, 0.012, half, 0.004));
  }
  return merge(parts);
}

function pegGeometry(k) {
  const { theta, y, tilt } = drumSlot(k);
  const f = shellFrame(theta, y, tilt);
  // a driven wooden wedge: thin edge deep in the crack, flared head standing proud
  const wedge = frameBox(f.o, f.t, f.u, f.n, 0.014, 0.07, -0.04, 0.046, 0.095, 0.026);
  const head = frameBox(add(f.o, mul(f.n, 0.026)), f.t, f.u, f.n, 0.046, 0.095, 0, 0.038, 0.084, 0.012);
  return merge([wedge, head]);
}

function wrapGeometry(k, segments) {
  const y = drumWrapY(k), r = drumR(y), h = 0.026;
  const prof = [[r - 0.004, y - h], [r + 0.012, y - h], [r + 0.012, y - h], [r + 0.017, y], [r + 0.012, y + h], [r + 0.012, y + h], [r - 0.004, y + h], [r - 0.004, y + h], [r - 0.004, y - h]];
  return lathe(prof, segments);
}

/**
 * Barrel drum: wooden shell, two hide heads, then one group per visible crack,
 * per inserted peg and per hide wrap band, so a scene can tint or reveal each
 * patch. Peg k fills crack k; cracks already filled by a peg are not drawn.
 * Returns [{ name, material, geometry }, ...].
 */
export function drumGeometry(opts) {
  const { cracks = 0, pegs = 0, hideWraps = 0, segments = 40 } = assertOptions("drumGeometry", opts);
  assertInt("cracks", cracks, 0, DRUM_LIMITS.cracks);
  assertInt("pegs", pegs, 0, DRUM_LIMITS.pegs);
  assertInt("hideWraps", hideWraps, 0, DRUM_LIMITS.hideWraps);
  assertInt("segments", segments, 8, 256);
  const shell = [];
  for (let k = 0; k <= 16; k++) { const y = -DRUM_H + (2 * DRUM_H * k) / 16; shell.push([drumR(y), y]); }
  const rr = drumR(DRUM_H) + 0.006;
  const top = [[rr, DRUM_H - 0.07], [rr, DRUM_H + 0.012], [rr - 0.012, DRUM_H + 0.03], [rr - 0.05, DRUM_H + 0.038], [0.2, DRUM_H + 0.043], [0, DRUM_H + 0.045]];
  const bottom = top.map(([r, y]) => [r, -y]).reverse();
  // the rim cord where the hide is laced, as a slim ring just below each head's collar
  const cord = y => lathe([[rr - 0.002, y - 0.012], [rr + 0.012, y - 0.008], [rr + 0.016, y], [rr + 0.012, y + 0.008], [rr - 0.002, y + 0.012]], segments);
  const groups = [
    { name: "body", material: "wood", geometry: lathe(shell, segments) },
    { name: "head", material: "hide", geometry: merge([lathe(top, segments), lathe(bottom, segments)]) },
    { name: "rim", material: "cord", geometry: merge([cord(DRUM_H - 0.07), cord(-DRUM_H + 0.07)]) },
  ];
  for (let k = pegs; k < cracks; k++) groups.push({ name: "crack-" + k, material: "crack", geometry: crackGeometry(k) });
  for (let k = 0; k < pegs; k++) groups.push({ name: "peg-" + k, material: "peg", geometry: pegGeometry(k) });
  for (let k = 0; k < hideWraps; k++) groups.push({ name: "wrap-" + k, material: "hide-wrap", geometry: wrapGeometry(k, segments) });
  return groups;
}

// ---------- clay vessels ----------
const VESSELS = {
  pot: {
    outer: [[0, 0], [0.2, 0], [0.2, 0], [0.29, 0.05], [0.39, 0.2], [0.42, 0.33], [0.37, 0.49], [0.25, 0.6], [0.215, 0.66], [0.24, 0.71], [0.275, 0.735], [0.275, 0.735], [0.262, 0.755]],
    inner: [[0.235, 0.745], [0.2, 0.7], [0.19, 0.64], [0.3, 0.5], [0.37, 0.33], [0.33, 0.16], [0.18, 0.05], [0, 0.04]],
    band: [0.42, 0.33, 0.37, 0.49],
  },
  cup: {
    outer: [[0, 0], [0.16, 0], [0.16, 0], [0.19, 0.03], [0.22, 0.14], [0.26, 0.3], [0.285, 0.4], [0.285, 0.4], [0.27, 0.415]],
    inner: [[0.255, 0.405], [0.245, 0.33], [0.2, 0.16], [0.14, 0.06], [0, 0.05]],
    band: [0.22, 0.14, 0.26, 0.3],
  },
  bowl: {
    outer: [[0, 0], [0.14, 0], [0.14, 0], [0.24, 0.04], [0.36, 0.13], [0.43, 0.24], [0.43, 0.24], [0.415, 0.255]],
    inner: [[0.4, 0.245], [0.33, 0.15], [0.22, 0.08], [0, 0.055]],
    band: [0.36, 0.13, 0.43, 0.24],
  },
};

/** A thrown clay pot / cup / bowl with a painted slip band. Returns groups. */
export function potGeometry(opts) {
  const { shape = "pot", segments = 48 } = assertOptions("potGeometry", opts);
  if (!Object.hasOwn(VESSELS, shape)) fail(RangeError, `potGeometry shape must be one of ${Object.keys(VESSELS).join(", ")}`);
  assertInt("segments", segments, 8, 256);
  const v = VESSELS[shape];
  const body = lathe([...v.outer, ...v.inner], segments);
  // slip band: a thin shell lying just outside the wall between two profile points
  const [r0, y0, r1, y1] = v.band, steps = 6, band = [];
  for (let k = 0; k <= steps; k++) { const t = 0.25 + 0.5 * (k / steps); band.push([r0 + (r1 - r0) * t + 0.003, y0 + (y1 - y0) * t]); }
  return [
    { name: shape, material: "clay", geometry: body },
    { name: "band", material: "clay-band", geometry: lathe(band.slice(1, 6), segments) },
  ];
}

// ---------- the grass raft ----------
export const RAFT_LIMITS = Object.freeze({ bundles: 16 });
const bundleR = (t, R) => R * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.45);

/**
 * Raft of tied grass/reed bundles lying side by side along X, with cord ties
 * and two cross poles. One group per bundle so a scene can add them one by one.
 */
export function raftGeometry(bundles = 5, opts) {
  assertInt("bundles", bundles, 1, RAFT_LIMITS.bundles);
  const { segments = 20 } = assertOptions("raftGeometry", opts);
  assertInt("segments", segments, 6, 128);
  const R = 0.11, gap = 0.205, groups = [], ties = [];
  for (let b = 0; b < bundles; b++) {
    const L = 1.5 + (hash01(b, 11) - 0.5) * 0.12;
    const z = (b - (bundles - 1) / 2) * gap;
    const prof = [];
    for (let k = 0; k <= 14; k++) { const t = k / 14; prof.push([bundleR(t, R), -L / 2 + L * t]); }
    const along = { rotate: [0, 0, -Math.PI / 2], translate: [0, R, z] };
    groups.push({ name: "bundle-" + b, material: "straw", geometry: transform(lathe(prof, segments), along) });
    for (const t of [0.2, 0.5, 0.8]) {
      const y = -L / 2 + L * t, r = bundleR(t, R);
      const ring = lathe([[r - 0.004, y - 0.018], [r + 0.008, y - 0.014], [r + 0.012, y], [r + 0.008, y + 0.014], [r - 0.004, y + 0.018]], segments);
      ties.push(transform(ring, along));
    }
  }
  groups.push({ name: "ties", material: "cord", geometry: merge(ties) });
  if (bundles >= 2) {
    const span = (bundles - 1) * gap + 2 * R + 0.12;
    const pole = x => transform(cylinder({ radius: 0.028, height: span, segments: 12 }), { rotate: [Math.PI / 2, 0, 0], translate: [x, 2 * R + 0.02, 0] });
    groups.push({ name: "poles", material: "wood", geometry: merge([pole(-0.45), pole(0.45)]) });
  }
  return groups;
}
