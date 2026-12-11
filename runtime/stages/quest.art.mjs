// Original hand-made paper-cut, clay, and wood art for 求道之路 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face:
// the traveller is drawn from behind and every other figure is a faceless distant mark; historical
// materials only: thatch, wood, clay, cotton, earth). Pure DOM/string builders; no clock, no randomness.
//
// What is depicted is only what the scene and registry claim already say: a road with six stops
// (a gate, two thatch-roofed clay dwellings for the two teachers, a forest-and-river edge, five
// faceless robe marks, and a free deer), a traveller with staff and cloth bundle walking between
// them, and the generic countryscape around the road (sky, hills, trees, a timber fence, reeds,
// river and earth). No event, dialogue or differing-version detail is added (no grass mat, no
// court invitation scene, no snare or hunter), and nothing is drawn as a quantity, coin or score.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";
import { STOPS } from "./quest.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const START = Object.freeze({ x: 26, y: 216 });
// Road stops in story order; the token stands just below each marker disc. (Unchanged geometry.)
export const SPOTS = Object.freeze({
  door: Object.freeze({ x: 44, y: 190 }),
  first: Object.freeze({ x: 100, y: 142 }),
  second: Object.freeze({ x: 152, y: 182 }),
  forest: Object.freeze({ x: 204, y: 132 }),
  five: Object.freeze({ x: 252, y: 178 }),
  deer: Object.freeze({ x: 292, y: 126 }),
});
export const tokenSpot = (key) => (key ? { x: SPOTS[key].x, y: SPOTS[key].y + 24 } : { ...START });
export const WATER = "#9cc3c0";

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

/** One static cut-paper tree (no sway class: only the four stage trees sway). */
function paperTree(doc, piece, x, y, s, canopy) {
  const g = h(doc, "g", null);
  g.appendChild(h(doc, "path", { d: `M${x} ${y} L${x} ${y - 12 * s}`, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x, cy: y - 18 * s, r: 8 * s }), canopy, { shadow: false, edgeWidth: 1.4, grain: 0.24 }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x - 6 * s, cy: y - 12 * s, r: 5.5 * s }), canopy, { shadow: false, edgeWidth: 1.3, grain: 0.24 }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x + 6 * s, cy: y - 12 * s, r: 5.5 * s }), canopy, { shadow: false, edgeWidth: 1.3, grain: 0.24 }));
  return g;
}

/**
 * Populate a <svg class="quest-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (paper sky, flat sun disk, drifting clouds, distant hills), tree-line
 * (far static trees and a timber fence), riverbank reeds, and rammed-earth ground.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.25);
  const hillNear = shade(EARTH.moss, 0.1);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);

  // Sky paper sheet (fixed behind parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.68" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 262, cy: 42, r: 15 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "q-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[52, 20, 20, 6], [142, 15, 16, 5], [220, 22, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 124 Q50 82 110 110 Q160 88 220 112 L220 136 L-10 136 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M140 126 Q210 92 280 112 Q310 100 332 118 L332 138 L140 138 Z"), hillNear, { shadow: false, edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: far tree line and a weathered timber fence along the horizon (right side)
  const treeLine = h(doc, "g", { class: "bg-layer", "data-layer": "tree-line", "aria-hidden": "true" });
  for (const [x, y, s] of [[18, 150, 0.85], [118, 148, 0.7], [292, 150, 0.9]]) {
    treeLine.appendChild(paperTree(doc, piece, x, y, s, shade(EARTH.moss, 0.05)));
  }
  treeLine.appendChild(piece(rectBuild(doc, 196, 132, 118, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  treeLine.appendChild(piece(rectBuild(doc, 196, 142, 118, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [202, 240, 278, 306]) {
    treeLine.appendChild(piece(rectBuild(doc, px, 126, 5, 27, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  svg.appendChild(treeLine);

  // Layer 3: riverbank cut-paper reed tufts along the horizon
  const riverbank = h(doc, "g", { class: "bg-layer", "data-layer": "riverbank", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 0.9], [64, 0.8], [170, 0.9], [196, 1.0]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 150 - 22 * s + Math.abs(k) * 3;
      riverbank.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 152 Q${bx + k * 2.5} ${150 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${150 - 11 * s} ${bx + 1.8} 152 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(riverbank);

  // Layer 4: rammed-earth ground with contour strokes and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q88 136 176 140 Q256 137 332 141 L332 160 L-8 160 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 156 L332 156 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 220 Q160 216 332 222 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 178 Q94 174 176 180 M184 192 Q248 188 308 194", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[196, 224, 5, 2.8], [205, 228, 3.6, 2.2], [88, 232, 4.5, 2.5]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "quest-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "quest-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .quest-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "quest-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/** Swaying stage tree: the outer <g class="q-sway"> is the (only) animated element. */
function swayTree(doc, piece, x, y, s, canopy) {
  const g = h(doc, "g", { class: "q-sway" });
  g.appendChild(h(doc, "path", { d: `M${x} ${y} L${x} ${y - 12 * s}`, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x, cy: y - 18 * s, r: 8 * s }), canopy, { edgeWidth: 1.5, grain: 0.26 }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x - 6 * s, cy: y - 12 * s, r: 5.5 * s }), canopy, { shadow: false, edgeWidth: 1.3, grain: 0.24 }));
  g.appendChild(piece(() => h(doc, "circle", { cx: x + 6 * s, cy: y - 12 * s, r: 5.5 * s }), canopy, { shadow: false, edgeWidth: 1.3, grain: 0.24 }));
  return g;
}

/** Small clay-walled dwelling with a layered thatch roof (the two teacher stops). No circle of light. */
function clayHut(doc, piece, clayShadeId, palette, x, y, tall) {
  const g = h(doc, "g", { "pointer-events": "none" });
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const bodyD = `M${x - 7} ${y - 1} L${x + 7} ${y - 1} L${x + 6} ${y + 8 + tall} L${x - 6} ${y + 8 + tall} Z`;
  g.appendChild(piece(pathBuild(doc, bodyD), clayBody, { edgeWidth: 1.4, grain: 0.3 }));
  g.appendChild(h(doc, "path", { d: bodyD, fill: `url(#${clayShadeId})` }));
  for (const ry of [y + 2 + tall * 0.4, y + 5 + tall * 0.7]) {
    g.appendChild(h(doc, "path", { d: `M${x - 6} ${ry} Q${x} ${ry + 1.2} ${x + 6} ${ry}`, stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  }
  const roofTop = y - 10 - tall;
  g.appendChild(piece(pathBuild(doc, `M${x - 11} ${y - 1} L${x} ${roofTop} L${x + 11} ${y - 1} Z`), thatchDeep, { edgeWidth: 1.5, grain: 0.34 }));
  g.appendChild(piece(pathBuild(doc, `M${x - 8} ${y - 3.5} L${x} ${roofTop + 2.5} L${x + 8} ${y - 3.5} Z`), thatchLight, { shadow: false, edgeWidth: 1.3, grain: 0.3 }));
  for (const dx of [-7, -3.5, 0, 3.5, 7]) {
    g.appendChild(h(doc, "path", { d: `M${x + dx} ${y - 2.5} L${x + dx * 1.15} ${y + 0.5}`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "0.9", "stroke-linecap": "round", opacity: "0.55" }));
  }
  return g;
}

function stopIcon(doc, key, x, y, palette, piece, woodPiece, clayShadeId) {
  const g = h(doc, "g", { "pointer-events": "none" });
  if (key === "door") { // a timber gate: two wooden posts, a wooden lintel, a thatch fringe
    const woodDark = shade(EARTH.ochre, -0.38);
    const woodMid = shade(EARTH.ochre, -0.2);
    g.appendChild(woodPiece(rectBuild(doc, x - 10, y - 4, 4, 12, 1), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
    g.appendChild(woodPiece(rectBuild(doc, x + 6, y - 4, 4, 12, 1), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
    g.appendChild(woodPiece(rectBuild(doc, x - 13, y - 9, 26, 4, 1.5), woodMid, { edgeWidth: 1.4, grain: 0.32 }));
    g.appendChild(piece(pathBuild(doc, `M${x - 13} ${y - 5} L${x + 13} ${y - 5} L${x + 11} ${y - 1.5} L${x + 6} ${y - 3} L${x} ${y - 1.5} L${x - 6} ${y - 3} L${x - 11} ${y - 1.5} Z`), mix(EARTH.straw, EARTH.ochre, 0.4), { shadow: false, edgeWidth: 1.2, grain: 0.32 }));
  } else if (key === "first" || key === "second") { // clay walls under a layered thatch roof
    g.appendChild(clayHut(doc, piece, clayShadeId, palette, x, y, key === "second" ? 4 : 0));
  } else if (key === "forest") { // two small trees and a river wave
    g.appendChild(paperTree(doc, piece, x - 7, y + 8, 0.55, palette.moss));
    g.appendChild(paperTree(doc, piece, x + 6, y + 8, 0.7, shade(palette.moss, 0.15)));
    g.appendChild(h(doc, "path", { d: `M${x - 12} ${y + 6} q6 -4 12 0 t12 0`, stroke: shade(WATER, -0.3), "stroke-width": "1.8", fill: "none", "stroke-linecap": "round" }));
  } else if (key === "five") { // five small robe shapes in a row, faceless
    for (let i = -2; i <= 2; i++) {
      g.appendChild(piece(pathBuild(doc, `M${x + i * 7 - 3} ${y + 8} L${x + i * 7} ${y - 4} L${x + i * 7 + 3} ${y + 8} Z`), shade(palette.terracotta, i * 0.06), { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
      g.appendChild(h(doc, "circle", { cx: x + i * 7, cy: y - 6, r: 2.2, fill: "#eac9a3" }));
    }
  } else { // deer: a simple free silhouette, no face detail
    g.appendChild(piece(() => h(doc, "ellipse", { cx: x - 2, cy: y + 2, rx: 9, ry: 5 }), "#a97a3f", { edgeWidth: 1.4, grain: 0.22 }));
    g.appendChild(h(doc, "path", { d: `M${x + 5} ${y} Q${x + 9} ${y - 6} ${x + 11} ${y - 8}`, stroke: "#a97a3f", "stroke-width": "4", fill: "none", "stroke-linecap": "round" }));
    g.appendChild(piece(() => h(doc, "circle", { cx: x + 11, cy: y - 8, r: 3.2 }), "#a97a3f", { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
    g.appendChild(h(doc, "path", { d: `M${x + 11} ${y - 11} l-3 -5 M${x + 12} ${y - 11} l1 -6`, stroke: "#6b4a2a", "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
    for (const lx of [x - 8, x - 5, x + 3, x + 6]) g.appendChild(h(doc, "path", { d: `M${lx} ${y + 6} L${lx} ${y + 11}`, stroke: "#a97a3f", "stroke-width": "2", "stroke-linecap": "round" }));
  }
  return g;
}

/**
 * Build the foreground interactive/state SVG for the quest stage:
 * far/mid cut-paper depth layers, layered river, the road through every stop,
 * clay/wood/thatch stop icons, and the traveller drawn from behind (no face).
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "quest-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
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

  // Far foreground decorative layer (kept on [data-layer="far"] for parallax + existing tests)
  const far = h(doc, "g", { class: "quest-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M16 148 L14 137 L20 144 L23 134 L25 148 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M172 149 L170 139 L176 145 L179 136 L181 149 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Midground decorative layer: the four swaying stage trees
  const mid = h(doc, "g", { class: "quest-layer", "data-layer": "mid", "aria-hidden": "true" });
  for (const [x, y, s] of [[30, 138, 0.9], [66, 132, 0.7], [180, 134, 0.8], [302, 140, 0.9]]) {
    mid.appendChild(swayTree(doc, piece, x, y, s, shade(palette.moss, 0.2)));
  }
  svg.appendChild(mid);

  // The river on the right under the road: layered cut-paper water ribbons and flow waves
  const river = h(doc, "g", { "data-part": "river" });
  river.appendChild(h(doc, "path", { d: `M176 ${SVG_H} Q196 158 238 122 L${SVG_W} 104 L${SVG_W} ${SVG_H} Z`, fill: WATER, opacity: "0.75", filter: `url(#${fiberId})` }));
  river.appendChild(h(doc, "path", { d: `M176 ${SVG_H} Q196 158 238 122 L${SVG_W} 104 L${SVG_W} 119 L246 137 Q204 172 188 ${SVG_H} Z`, fill: shade(WATER, -0.12), opacity: "0.55" }));
  river.appendChild(h(doc, "path", { d: `M196 158 Q238 122 320 104 L320 112 Q244 130 202 164 Z`, fill: shade(WATER, 0.22), opacity: "0.6" }));
  for (const [x, y, w] of [[222, 168, 34], [258, 196, 38], [236, 224, 32], [282, 150, 30]]) {
    river.appendChild(h(doc, "path", { d: `M${x} ${y} q${w / 4} -4 ${w / 2} 0 t${w / 2} 0`, stroke: shade(WATER, 0.45), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(river);

  // The road through every stop, then the start pad
  const roadD = `M${START.x} ${START.y} ${STOPS.map((k) => `L${SPOTS[k].x} ${SPOTS[k].y}`).join(" ")}`;
  svg.appendChild(h(doc, "path", { d: roadD, fill: "none", stroke: "#e8d9b0", "stroke-width": "13", "stroke-linejoin": "round", "stroke-linecap": "round" }));
  svg.appendChild(h(doc, "path", { d: roadD, fill: "none", stroke: shade(palette.ochre, -0.2), "stroke-width": "1.6", "stroke-dasharray": "5 6", "stroke-linejoin": "round", "stroke-linecap": "round", opacity: "0.7" }));
  svg.appendChild(h(doc, "ellipse", { "data-part": "start-pad", cx: START.x, cy: START.y + 2, rx: 16, ry: 5, fill: "#fff6dd", stroke: "#bba98c", "stroke-width": "1" }));

  // Road-stop markers: the visible disc (and its icon) is the drop target itself
  const stops = {};
  for (const key of STOPS) {
    const p = SPOTS[key];
    const g = h(doc, "g", { class: `q-stop q-stop-${key}`, "data-stop": key, "data-part": `stop-${key}` });
    g.appendChild(h(doc, "circle", { class: "q-stop-ring", cx: p.x, cy: p.y, r: 22 }));
    const disc = h(doc, "circle", { class: "q-stop-disc", cx: p.x, cy: p.y, r: 17 });
    g.appendChild(disc);
    g.appendChild(stopIcon(doc, key, p.x, p.y, palette, piece, woodPiece, clayShadeId));
    svg.appendChild(g);
    stops[key] = disc;
  }

  // The traveller, drawn from behind (cloak, back of head, staff, cotton bundle): no face at all
  const gx = h(doc, "g", { class: "q-tx q-token", "data-part": "token" });
  const gy = h(doc, "g", { class: "q-ty" });
  gy.appendChild(h(doc, "rect", { x: START.x - 18, y: START.y - 36, width: 36, height: 42, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(piece(pathBuild(doc, `M${START.x - 9} ${START.y} L${START.x + 9} ${START.y} L${START.x + 6} ${START.y - 23} Q${START.x} ${START.y - 27} ${START.x - 6} ${START.y - 23} Z`), palette.terracotta, { edgeWidth: 1.7, grain: 0.26 }));
  gy.appendChild(h(doc, "circle", { cx: START.x, cy: START.y - 31, r: 6.5, fill: "#2b1d14" }));
  gy.appendChild(piece(() => h(doc, "ellipse", { cx: START.x - 8, cy: START.y - 17, rx: 5, ry: 7 }), palette.straw, { edgeWidth: 1.3, grain: 0.22 }));
  gy.appendChild(h(doc, "path", { d: `M${START.x - 12} ${START.y - 18} Q${START.x - 8} ${START.y - 16.5} ${START.x - 4} ${START.y - 18}`, stroke: shade(palette.straw, -0.35), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round", opacity: "0.8" }));
  gy.appendChild(h(doc, "line", { x1: START.x + 11, y1: START.y - 30, x2: START.x + 12, y2: START.y, stroke: "#6b4a2a", "stroke-width": "2", "stroke-linecap": "round" }));
  gx.appendChild(gy);
  svg.appendChild(gx);

  return { svg, far, mid, stops, token: { gx, gy } };
}
