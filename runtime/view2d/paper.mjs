// Paper look shared by every 2D scene: palette, colour helpers, procedural texture, parallax.
// Palette is plain-country earth colours only: no metallic glow, no raised seats, no temple buildings.
import { h, fmt } from "./svg.mjs";

export const EARTH = Object.freeze({
  ochre: "#c58f2f",
  terracotta: "#b5573a",
  straw: "#e2c96b",
  indigo: "#2e3b73",
  moss: "#5d7a3a",
});

export const PAPER = Object.freeze({
  edge: "#f4ecd8", // the pale core that shows at a cut paper edge
  cream: "#f1e6cc",
  ink: "#3a2a1c",
  shadow: "rgba(58,36,14,0.22)",
});

// ---- colour helpers (pure) ----
export function hexToRgb(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new TypeError("expected #rrggbb colour, got " + hex);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}
// amt in [-1,1]: negative darkens toward black, positive lightens toward white.
export function shade(hex, amt) {
  return amt < 0 ? mix(hex, "#000000", -amt) : mix(hex, "#ffffff", amt);
}

// Per-kind default clothing/skin; any key can be overridden by the caller's palette.
const KIND_DEFAULTS = Object.freeze({
  adult: { cloth: EARTH.indigo, wrap: EARTH.ochre, headwear: EARTH.straw, skin: "#b87a4e", hair: "#2b1d14" },
  child: { cloth: EARTH.terracotta, wrap: EARTH.straw, headwear: EARTH.moss, skin: "#c68b5c", hair: "#2b1d14" },
  elder: { cloth: EARTH.moss, wrap: EARTH.ochre, headwear: EARTH.straw, skin: "#a86f48", hair: "#d9d2c3" },
});

export function resolvePalette(kind, override) {
  const base = KIND_DEFAULTS[kind];
  if (!base) throw new TypeError("unknown puppet kind: " + kind);
  const p = { ...EARTH, edge: PAPER.edge, cream: PAPER.cream, ink: PAPER.ink, ...base, ...(override || {}) };
  for (const k of Object.keys(p)) hexToRgb(p[k]); // throws on a malformed colour
  return Object.freeze(p);
}

// ---- procedural paper texture ----
// SVG filters for large static layers (backgrounds). Do not put them on animated figures.
// Returns { defs, fiberId, cutId }; give a unique prefix per svg.
export function paperDefs(doc, prefix, { seed = 3 } = {}) {
  const fiberId = prefix + "-fiber";
  const cutId = prefix + "-cut";
  const fiber = h(doc, "filter", { id: fiberId, x: "0", y: "0", width: "100%", height: "100%", "color-interpolation-filters": "sRGB" },
    h(doc, "feTurbulence", { type: "fractalNoise", baseFrequency: "0.9 0.55", numOctaves: "2", seed, result: "noise" }),
    h(doc, "feColorMatrix", { in: "noise", type: "matrix", values: "0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.5 -0.17", result: "speck" }),
    h(doc, "feComposite", { in: "speck", in2: "SourceGraphic", operator: "in", result: "grain" }),
    h(doc, "feMerge", null, h(doc, "feMergeNode", { in: "SourceGraphic" }), h(doc, "feMergeNode", { in: "grain" })));
  const cut = h(doc, "filter", { id: cutId, x: "-2%", y: "-2%", width: "104%", height: "104%" },
    h(doc, "feTurbulence", { type: "fractalNoise", baseFrequency: "0.045", numOctaves: "2", seed: seed + 7, result: "wob" }),
    h(doc, "feDisplacementMap", { in: "SourceGraphic", in2: "wob", scale: "3", xChannelSelector: "R", yChannelSelector: "G" }));
  return { defs: h(doc, "defs", null, fiber, cut), fiberId, cutId };
}

// CSS background for HTML boxes: paper colour + fibre noise, as an inline data URI (no network).
export function paperBackground(color = PAPER.cream, seed = 5) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="${seed}"/>` +
    `<feColorMatrix values="0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.12 0 0 0 0.55 -0.18"/></filter><rect width="160" height="160" filter="url(#f)"/></svg>`;
  return `${color} url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// One paper piece: soft cut shadow, pale cut edge, coloured sheet with a thin darker rim, fibre grain.
// build() must return a fresh shape element each call (path/ellipse/rect...).
export function paperPiece(doc, build, color, { grainId, edge = PAPER.edge, shadow = true, edgeWidth = 2.2, rim = 0.6, grain = 0.32 } = {}) {
  const g = h(doc, "g", { class: "paper-piece" });
  if (shadow) {
    const s = build(); s.setAttribute("transform", "translate(1.2 1.8)"); s.setAttribute("fill", PAPER.shadow); s.setAttribute("stroke", "none");
    g.appendChild(s);
  }
  const e = build(); e.setAttribute("fill", edge); e.setAttribute("stroke", edge); e.setAttribute("stroke-width", fmt(edgeWidth)); e.setAttribute("stroke-linejoin", "round");
  g.appendChild(e);
  const f = build(); f.setAttribute("fill", color); f.setAttribute("stroke", shade(color, -0.3)); f.setAttribute("stroke-width", fmt(rim)); f.setAttribute("stroke-linejoin", "round");
  g.appendChild(f);
  if (grainId) {
    const t = build(); t.setAttribute("fill", `url(#${grainId})`); t.setAttribute("opacity", fmt(grain)); t.setAttribute("stroke", "none");
    g.appendChild(t);
  }
  return g;
}

// Small seeded speckle tile used as the fibre-grain fill of cheap (filter-free) paper pieces.
export function grainPattern(doc, id, seed = 11, color = "#5a3d1c") {
  let a = seed >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pat = h(doc, "pattern", { id, width: "14", height: "14", patternUnits: "userSpaceOnUse" });
  for (let i = 0; i < 16; i++) {
    const x = r() * 14, y = r() * 14, len = 1 + r() * 2.6, ang = r() * Math.PI;
    pat.appendChild(h(doc, "line", { x1: fmt(x), y1: fmt(y), x2: fmt(x + Math.cos(ang) * len), y2: fmt(y + Math.sin(ang) * len), stroke: color, "stroke-width": "0.5", "stroke-linecap": "round", opacity: fmt(0.35 + r() * 0.5) }));
  }
  return pat;
}

// ---- parallax ----
// depth 0 (far/still) .. 1 (near/moves most). nx, ny are pointer positions in [0,1].
export function parallaxOffset(nx, ny, depth, maxShift = 6) {
  const cl = (v) => Math.max(0, Math.min(1, v));
  return { x: (cl(nx) - 0.5) * 2 * maxShift * depth + 0, y: (cl(ny) - 0.5) * 2 * maxShift * depth * 0.5 + 0 };
}

// layers: [{ el, depth }] where el is a dedicated wrapper <g> (its transform attribute is owned here).
// Disabled whenever reducedMotion is true (reduced-motion preference OR comfort mode).
export function createParallax(target, layers, { maxShift = 6, reducedMotion = false } = {}) {
  let enabled = false;
  let disposed = false;
  const apply = (nx, ny) => {
    for (const l of layers) {
      const o = parallaxOffset(nx, ny, l.depth, maxShift);
      l.el.setAttribute("transform", `translate(${fmt(o.x)} ${fmt(o.y)})`);
    }
  };
  const rest = () => { for (const l of layers) l.el.removeAttribute("transform"); };
  const onMove = (e) => {
    const r = target.getBoundingClientRect();
    if (!r.width || !r.height) return;
    apply((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  const onLeave = () => rest();
  const on = () => {
    if (enabled || disposed) return;
    enabled = true;
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);
  };
  const off = () => {
    if (!enabled) return;
    enabled = false;
    target.removeEventListener("pointermove", onMove);
    target.removeEventListener("pointerleave", onLeave);
    rest();
  };
  if (!reducedMotion) on();
  return {
    enabled: () => enabled,
    setReducedMotion(v) { if (v) off(); else on(); },
    dispose() { off(); disposed = true; },
  };
}
