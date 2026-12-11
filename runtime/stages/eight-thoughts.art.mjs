// Original hand-made paper-cut, clay, and wood art for 八念行囊 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no person,
// no Buddha face, historical materials only: wood, clay, cotton, earth, paper).
// The picture shows only what the scene text names: a table, eight small items, and a travel bag.
// The eight items stay abstract clay tokens (colour + a small meaningless mark each); no item is
// given a meaning the text does not give it. Pure DOM/string builders; no clock, no randomness.
import { THOUGHTS } from "./eight-thoughts.mjs";
import { EARTH, PAPER, grainPattern, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const HOME_COLS = Object.freeze([38, 84, 130, 176]);
export const HOME_ROWS = Object.freeze([158, 190]);
export const BAG_COLS = Object.freeze([222, 247, 272, 297]);
export const BAG_ROWS = Object.freeze([145, 170]);
export const TOKEN_COLORS = Object.freeze(["#a6533a", "#6f7f4f", "#8a5a33", "#5b7a8c", "#8c5b6e", "#4f7a6a", "#9c6b3c", "#77743f"]);

export const tokenSpots = Object.freeze(THOUGHTS.map((k, i) => Object.freeze({
  key: k,
  home: Object.freeze({ x: HOME_COLS[i % 4], y: HOME_ROWS[i < 4 ? 0 : 1] }),
  packed: Object.freeze({ x: BAG_COLS[i % 4], y: BAG_ROWS[i < 4 ? 0 : 1] }),
})));

const escAttr = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
function makeSvgNode(tag) {
  const attrs = Object.create(null);
  const kids = [];
  return {
    setAttribute(k, v) { attrs[k] = String(v); },
    appendChild(c) { if (c) kids.push(c); return c; },
    toString() {
      const a = Object.keys(attrs).map((k) => ` ${k}="${escAttr(attrs[k])}"`).join("");
      return kids.length ? `<${tag}${a}>${kids.join("")}</${tag}>` : `<${tag}${a}/>`;
    },
  };
}
const strDoc = { createElementNS: (_ns, tag) => makeSvgNode(tag) };
const pathBuild = (doc, d) => () => h(doc, "path", { d });
const rectBuild = (doc, x, y, width, height, rx) => () => h(doc, "rect", {
  x: fmt(x), y: fmt(y), width: fmt(width), height: fmt(height), rx: rx !== undefined ? fmt(rx) : undefined,
});
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", { cx: fmt(cx), cy: fmt(cy), rx: fmt(rx), ry: fmt(ry) });

/**
 * Populate a <svg class="eight-thoughts-bg"> backdrop with 3 cut-paper depth planes:
 * sky-hills (flat paper sun, distant moss hills, the one small hanging tassel),
 * far-reeds (cut-paper reed tufts along the horizon), and a rammed-earth terrace.
 * Decorative landscape paper only: no building, person, or animal is introduced.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 37, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.25);
  const hillNear = shade(EARTH.moss, 0.1);

  // Sky paper sheet (fixed behind the parallax planes)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 60, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow), distant hills, one small hanging tassel that sways gently
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(ellipseBuild(doc, 272, 36, 13, 13), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), hillNear, { shadow: false, edgeWidth: 1.8, grain: 0.26 }));
  const tassel = h(doc, "g", { class: "et-sway", "data-part": "tassel" });
  tassel.appendChild(h(doc, "line", { x1: 28, y1: 0, x2: 28, y2: 26, stroke: "#6b4a2a", "stroke-width": "2", "stroke-linecap": "round" }));
  tassel.appendChild(h(doc, "circle", { cx: 28, cy: 27, r: 2.6, fill: "#6b4a2a" }));
  tassel.appendChild(h(doc, "path", { d: "M28 29 l-8 14 h16 Z", fill: "#a6533a" }));
  tassel.appendChild(h(doc, "path", { d: "M24 36 l2 5 M28 37 v5 M32 36 l-2 5", stroke: "#6b4a2a", "stroke-width": "1.2", "stroke-linecap": "round" }));
  skyHills.appendChild(tassel);
  svg.appendChild(skyHills);

  // Layer 2: cut-paper reeds and sedge along the horizon
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[64, 0.9], [112, 1.05], [214, 0.9], [292, 1.1]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 142 - 26 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 144 Q${bx + k * 3} ${142 - 14 * s} ${tx} ${ty} Q${bx + k * 3 + 2.5} ${142 - 13 * s} ${bx + 2} 144 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.2, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 3: rammed-earth terrace behind/below the table, contour lines and bank pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 136 L332 136 L332 248 L-8 248 Z"), EARTH.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 136 L332 136 L332 150 L-8 150 Z"), shade(EARTH.ochre, 0.12), { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  earthGround.appendChild(h(doc, "path", { d: "M10 212 Q84 208 158 213 M196 220 Q258 216 314 221", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.5" }));
  for (const [cx, cy, rx, ry] of [[10, 226, 5, 2.8], [314, 228, 5.5, 3], [306, 233, 3.8, 2.2]]) {
    earthGround.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), stoneColor, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "eight-thoughts-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "eight-thoughts-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .eight-thoughts-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "eight-thoughts-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

// One small clay item: pinched clay body with a cylindrical clay-shade overlay, a foot ring,
// a pale rim and lid knob, and one small abstract mark (the marks carry no meaning on their own).
function buildToken(doc, i, color, piece, clayShadeId) {
  const home = tokenSpots[i].home;
  const bodyD = `M${home.x - 9} ${home.y - 1} L${home.x + 9} ${home.y - 1} Q${home.x + 7} ${home.y + 8} ${home.x} ${home.y + 9} Q${home.x - 7} ${home.y + 8} ${home.x - 9} ${home.y - 1} Z`;
  const gx = h(doc, "g", { class: "et-tx et-token", "data-token": tokenSpots[i].key, "data-token-index": i });
  const gy = h(doc, "g", { class: "et-ty" });
  // invisible hit area at the home spot: the whole token grabs reliably, wherever inside its box the pointer lands
  gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 13, width: 32, height: 27, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  // foot ring the clay token stands on
  gy.appendChild(h(doc, "ellipse", { cx: home.x, cy: home.y + 7.5, rx: 7.5, ry: 2.1, fill: shade(color, -0.38), opacity: "0.85" }));
  gy.appendChild(piece(pathBuild(doc, bodyD), color, { edgeWidth: 1.6, grain: 0.3 }));
  // cylindrical clay shading over the body
  gy.appendChild(h(doc, "path", { d: bodyD, fill: `url(#${clayShadeId})` }));
  // pale rim opening and lid knob
  gy.appendChild(h(doc, "ellipse", { cx: home.x, cy: home.y - 3, rx: 7, ry: 3.6, fill: "#f7ead0", stroke: shade(color, -0.3), "stroke-width": "0.8" }));
  gy.appendChild(h(doc, "circle", { cx: home.x, cy: home.y - 6, r: 2.2, fill: color, stroke: PAPER.edge, "stroke-width": "0.7" }));
  const my = home.y + 3;
  if (i % 4 === 0) gy.appendChild(h(doc, "circle", { cx: home.x, cy: my, r: 2.4, fill: "#fff6dd" }));
  else if (i % 4 === 1) gy.appendChild(h(doc, "path", { d: `M${home.x - 4} ${my} h8`, stroke: "#fff6dd", "stroke-width": "2", "stroke-linecap": "round" }));
  else if (i % 4 === 2) gy.appendChild(h(doc, "path", { d: `M${home.x} ${my - 3} l3 3 l-3 3 l-3 -3 Z`, fill: "#fff6dd" }));
  else gy.appendChild(h(doc, "path", { d: `M${home.x - 3} ${my + 2} l3 -5 l3 5 Z`, fill: "#fff6dd" }));
  gx.appendChild(gy);
  return { gx, gy };
}

/**
 * Build the foreground interactive/state SVG for the eight-thoughts stage:
 * a far horizon strip and a mid earth bank (decorative depth layers), a carved wooden plank
 * table with grain, seams, nails and legs, a woven cotton travel bag with stitched seams,
 * flap and wooden toggles, and the eight clay tokens resting on the table.
 * The main svg keeps role="img" + aria-label (the view rewrites it with the caption);
 * decorative layers carry aria-hidden.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "eight-thoughts-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 11 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Far foreground layer (decorative horizon strip, kept on [data-layer="far"] for parallax)
  const far = h(doc, "g", { class: "eight-thoughts-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M-8 132 Q70 122 140 130 Q210 120 280 128 Q310 124 328 130 L328 140 L-8 140 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.4, grain: 0.22 }));
  svg.appendChild(far);

  // Midground layer: rammed-earth bank edge rising just behind the table (parallax depth)
  const mid = h(doc, "g", { class: "eight-thoughts-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(piece(pathBuild(doc, "M-8 140 L328 140 L328 156 L-8 156 Z"), shade(EARTH.ochre, -0.14), { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  mid.appendChild(h(doc, "path", { d: "M8 149 Q90 146 172 149 M190 150 Q258 147 318 150", stroke: shade(EARTH.ochre, -0.3), "stroke-width": "1", fill: "none", opacity: "0.5" }));
  svg.appendChild(mid);

  // The wooden plank table the items start on (also the drop target for unpacking):
  // legs, a perspective plank top with seams and grain, and a darker front face with nail heads.
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(woodPiece(rectBuild(doc, 34, 214, 11, 26, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  table.appendChild(woodPiece(rectBuild(doc, 275, 214, 11, 26, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  table.appendChild(woodPiece(pathBuild(doc, "M14 150 L306 150 L318 200 L2 200 Z"), woodMid, { edgeWidth: 1.9, grain: 0.36 }));
  // plank seams following the perspective of the top surface
  table.appendChild(h(doc, "path", {
    d: "M92 150 L84 200 M180 150 L180 200 M268 150 L276 200",
    stroke: woodDark, "stroke-width": "1.2", fill: "none", opacity: "0.5",
  }));
  // wood grain curves across the planks
  table.appendChild(h(doc, "path", {
    d: "M28 166 Q84 162 142 167 M196 164 Q246 161 292 166 M40 184 Q104 180 168 185 M206 182 Q252 179 298 184",
    stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.42",
  }));
  // front face and its lower lip
  table.appendChild(woodPiece(rectBuild(doc, 2, 200, 316, 15, 2), woodLip, { edgeWidth: 1.6, grain: 0.32 }));
  table.appendChild(woodPiece(rectBuild(doc, 2, 212, 316, 5, 2), woodDark, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  for (const px of [16, 312]) table.appendChild(h(doc, "circle", { cx: px, cy: 207.5, r: "1.6", fill: PAPER.ink }));
  svg.appendChild(table);

  // The woven cotton travel bag (the drop target for packing): ground shadow, rope handle with
  // wrapped ends, shaded cloth body, stitched flap with wooden toggles, stitched pocket and seams.
  const bagBodyD = "M202 118 L310 118 L304 192 Q256 202 208 192 Z";
  const bag = h(doc, "g", { "data-part": "bag" });
  bag.appendChild(h(doc, "ellipse", { cx: 256, cy: 197, rx: 54, ry: 6, fill: PAPER.shadow, opacity: "0.55" }));
  bag.appendChild(h(doc, "path", { d: "M226 120 Q256 62 286 120", fill: "none", stroke: shade(palette.terracotta, -0.35), "stroke-width": "5", "stroke-linecap": "round" }));
  bag.appendChild(h(doc, "path", { d: "M226 120 Q256 62 286 120", fill: "none", stroke: PAPER.edge, "stroke-width": "1.2", "stroke-linecap": "round", opacity: "0.7" }));
  bag.appendChild(piece(() => h(doc, "path", { class: "et-bag-body", d: bagBodyD, fill: "#b0764a" }), "#b0764a", { shadow: false }));
  // woven-cloth shading over the body (same soft gradient family as the clay shading)
  bag.appendChild(h(doc, "path", { d: bagBodyD, fill: `url(#${clayShadeId})` }));
  // faint woven bands across the cloth
  bag.appendChild(h(doc, "path", { d: "M205 156 Q256 160 307 156 M207 180 Q256 184 305 180", stroke: shade("#b0764a", -0.28), "stroke-width": "1", fill: "none", opacity: "0.35" }));
  // flap with a darker underside edge
  bag.appendChild(piece(pathBuild(doc, "M202 118 L310 118 L308 138 L204 138 Z"), shade("#b0764a", -0.18), { shadow: false, edgeWidth: 1.5, grain: 0.26 }));
  bag.appendChild(h(doc, "path", { d: "M204 138 L308 138", stroke: shade("#b0764a", -0.42), "stroke-width": "1.6" }));
  // wooden toggles on the flap
  for (const tx of [232, 280]) {
    bag.appendChild(woodPiece(rectBuild(doc, tx - 2, 124, 4, 9, 2), woodDark, { shadow: false, edgeWidth: 1.1, grain: 0.22 }));
  }
  // stitched pocket (dashed thread) and vertical side seams
  bag.appendChild(h(doc, "path", { d: "M228 164 L284 164 L282 188 Q256 194 230 188 Z", fill: "none", stroke: shade("#b0764a", -0.3), "stroke-width": "2", "stroke-dasharray": "5 4" }));
  bag.appendChild(h(doc, "path", { d: "M216 142 L214 188 M296 142 L298 188", stroke: shade("#b0764a", -0.3), "stroke-width": "1.6", "stroke-dasharray": "4 4", fill: "none", opacity: "0.65" }));
  svg.appendChild(bag);

  // The eight small clay items, resting on the table until packed into the bag
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = tokenSpots.map((s, i) => buildToken(doc, i, TOKEN_COLORS[i], piece, clayShadeId));
  for (const p of parts) tokens.appendChild(p.gx);
  svg.appendChild(tokens);
  return { svg, far, mid, bag, table, tokens, parts };
}
