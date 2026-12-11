// Original hand-made paper-cut, clay, and wood art for the first-arrival timeline model
// (modern adaptation / schematic). Procedural SVG layers built with the shared view2d paper
// helpers (no external art, no faces, no figures at all). Historical materials only: thatch,
// wood, clay, cotton, earth. The empty open shelter at the left is the empty abode the scene
// text names; nobody is drawn arriving, thinking or creating, because the view text under the
// timeline nodes carries those steps. The being who arrived first is shown only by node order.
// Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
// Viewpoint marker rest position (beside the axis) and the seven timeline node positions.
// These coordinates are the existing view geometry; the drag and replay logic depends on them.
export const HOME = Object.freeze({ x: 40, y: 96 });
export const NODE_Y = 190;
export const NODE_X = Object.freeze({ first: 40, wish: 80, creator: 120, followers: 160, memory: 200, net: 240, release: 280 });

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

/**
 * Populate a decorative backdrop svg with 4 cut-paper depth planes:
 * sky-hills, an empty thatch-and-timber shelter, a far-bank fence with reeds, and rammed-earth ground.
 * Everything here is scenery behind the state svg; the shelter is empty by design.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 29, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.28);
  const hillNear = shade(EARTH.moss, 0.1);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);
  const clayBody = EARTH.terracotta;
  const clayDark = shade(EARTH.terracotta, -0.34);

  // Sky paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 64, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 286, cy: 30, r: 11 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "b-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[58, 18, 18, 5], [150, 13, 14, 4.5], [216, 20, 16, 5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 130 Q48 88 106 114 Q156 92 208 122 L208 148 L-10 148 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M132 136 Q196 94 258 118 Q298 102 334 126 L334 148 L132 148 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: empty open thatch-and-timber shelter (the empty abode) with cotton cloth and a clay jar
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 12, 36, 6, 104, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 88, 40, 6, 100, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -6, 32, 112, 7, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  // Woven plain cotton cloth hung inside the shelter opening
  shelter.appendChild(piece(pathBuild(doc, "M70 40 L90 40 L88 88 Q79 91 70 87 Z"), cottonCloth, { edgeWidth: 1.5, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M70 78 H89 M70 83 H88", stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L106 -4 L100 30 L84 24 L68 31 L52 24 L36 31 L20 24 L4 30 L-8 26 Z"), thatchDeep, { edgeWidth: 2, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L96 -4 L90 16 L74 11 L58 17 L42 11 L26 17 L10 12 L-8 16 Z"), thatchLight, { edgeWidth: 1.8, grain: 0.3 }));
  for (const x of [8, 24, 40, 56, 72, 88]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 20`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  // Cord lashings at the timber joints
  shelter.appendChild(h(doc, "path", { d: "M11 31 L19 37 M19 31 L11 37 M87 35 L95 41 M95 35 L87 41", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  // Small clay water jar standing inside the empty shelter (prop only; no figure, no seat of honour)
  const jar = h(doc, "g", { "data-part": "clay-jar" });
  jar.appendChild(piece(pathBuild(doc, "M20 128 Q17 140 28 143 Q39 140 36 128 Z"), clayBody, { edgeWidth: 1.5, grain: 0.3 }));
  jar.appendChild(h(doc, "ellipse", { cx: 28, cy: 128, rx: 8, ry: 1.8, fill: clayDark }));
  jar.appendChild(piece(() => h(doc, "circle", { cx: 28, cy: 124.5, r: 1.6 }), clayDark, { shadow: false, edgeWidth: 1, grain: 0.15 }));
  shelter.appendChild(jar);
  svg.appendChild(shelter);

  // Layer 3: far-bank timber fence rails and cut-paper reed tufts
  const farBank = h(doc, "g", { class: "bg-layer", "data-layer": "far-bank", "aria-hidden": "true" });
  farBank.appendChild(piece(rectBuild(doc, 200, 126, 116, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farBank.appendChild(piece(rectBuild(doc, 200, 136, 116, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [206, 248, 290]) {
    farBank.appendChild(piece(rectBuild(doc, px, 120, 5, 30, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[64, 1.0], [168, 0.9], [302, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 148 - 26 * s + Math.abs(k) * 3;
      farBank.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 148 Q${bx + k * 3} ${146 - 14 * s} ${tx} ${ty} Q${bx + k * 3 + 2.5} ${146 - 13 * s} ${bx + 2} 148 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.2, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farBank);

  // Layer 4: rammed-earth ground bands, contour lines, and bank pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q90 136 176 140 Q258 137 332 141 L332 162 L-8 162 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 154 L332 154 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 220 Q160 216 332 222 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 182 Q96 178 178 184 M186 196 Q250 192 306 198", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[118, 228, 4.5, 2.5], [202, 226, 5, 2.8], [210, 231, 3.6, 2.2]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "brahma-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "brahma-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .brahma-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "brahma-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground state SVG for the brahma stage:
 * a far decorative grass layer, a mid model layer (the timeline resting as clay-disc nodes
 * on a low wooden plank with clay feet), the fixed axis with seven step nodes in arrival
 * order, the fine-net motif near the later nodes, and the draggable viewpoint marker.
 * Node and marker geometry is the long-standing view geometry; only materials changed.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "brahma-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 17 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 33, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const path = (d) => pathBuild(doc, d);

  // Far decorative layer: two small cut-paper grass tufts clear of the marker, net and nodes
  const far = h(doc, "g", { class: "brahma-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(path("M92 152 L90 140 L95 147 L98 138 L100 152 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(path("M184 154 L182 143 L187 149 L190 141 L192 154 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Mid model layer: low wooden plank on two clay feet; the timeline axis rests on this plank.
  // This layer never moves (no parallax): it is part of the fixed model, like the axis and nodes.
  const mid = h(doc, "g", { class: "brahma-layer", "data-layer": "mid", "aria-hidden": "true" });
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.3);
  mid.appendChild(piece(path("M44 216 L66 216 L64 232 L46 232 Z"), clayBody, { edgeWidth: 1.6, grain: 0.3 }));
  mid.appendChild(piece(path("M248 216 L270 216 L268 232 L250 232 Z"), clayBody, { edgeWidth: 1.6, grain: 0.3 }));
  mid.appendChild(h(doc, "path", { d: "M46 220 Q55 222 64 220 M250 220 Q259 222 268 220", stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  mid.appendChild(woodPiece(rectBuild(doc, 14, 204, 292, 11, 3), woodMid, { edgeWidth: 1.8, grain: 0.34 }));
  mid.appendChild(woodPiece(rectBuild(doc, 14, 213, 292, 5, 2), woodLip, { shadow: false, edgeWidth: 1.3, grain: 0.28 }));
  mid.appendChild(h(doc, "path", { d: "M24 209 Q90 207 160 210 M180 210 Q240 208 296 210", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [60, 262]) mid.appendChild(h(doc, "circle", { cx: px, cy: "209.5", r: "1.3", fill: PAPER.ink }));
  svg.appendChild(mid);

  // The fixed timeline axis and its seven step nodes, in arrival order, never joined to words
  const axis = h(doc, "g", { "data-part": "axis" });
  axis.appendChild(h(doc, "path", { d: `M24 ${NODE_Y} L296 ${NODE_Y}`, stroke: shade(palette.moss, -0.15), "stroke-width": "4", "stroke-linecap": "round" }));
  for (const step of Object.keys(NODE_X)) {
    axis.appendChild(h(doc, "path", { d: `M${NODE_X[step]} ${NODE_Y + 6} v10`, stroke: shade(palette.moss, -0.3), "stroke-width": "2.4", "stroke-linecap": "round" }));
  }
  svg.appendChild(axis);

  const nodes = {};
  const dots = {};
  for (const step of Object.keys(NODE_X)) {
    const g = h(doc, "g", { class: "b-node", "data-part": `node-${step}`, "data-step-node": step });
    const dot = h(doc, "circle", { class: "b-node-dot", "data-part": `node-dot-${step}`, cx: NODE_X[step], cy: NODE_Y, r: 16, fill: "#fffaf0", stroke: shade(palette.ochre, -0.35), "stroke-width": "2.4" });
    g.appendChild(dot);
    g.appendChild(h(doc, "circle", { cx: NODE_X[step], cy: NODE_Y, r: 5, fill: shade(palette.moss, -0.2) }));
    svg.appendChild(g);
    nodes[step] = g;
    dots[step] = dot;
  }

  // Fine net motif near the later nodes (the net analogy step; modern schematic, not a reconstruction)
  const net = h(doc, "g", { class: "b-net", "data-part": "net" });
  for (let i = 0; i < 5; i++) {
    net.appendChild(h(doc, "path", { d: `M${206 + i * 14} 138 q7 10 0 20`, stroke: shade(palette.moss, -0.1), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
  }
  net.appendChild(h(doc, "path", { d: "M204 148 q34 10 68 0", stroke: shade(palette.moss, -0.1), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
  net.appendChild(h(doc, "path", { d: "M205 154 q34 9 68 0", stroke: shade(palette.moss, -0.1), "stroke-width": "1.2", fill: "none", "stroke-linecap": "round", opacity: "0.8" }));
  svg.appendChild(net);

  // The viewpoint marker, resting beside the axis until it is moved onto a node
  const marker = h(doc, "g", { class: "b-marker", "data-part": "marker", "data-drag-marker": "1" });
  marker.appendChild(piece(() => h(doc, "rect", { x: HOME.x - 17, y: HOME.y - 17, width: 34, height: 34, rx: 8, fill: "#fffaf0", stroke: shade(palette.ochre, -0.35), "stroke-width": "2.2" }), "#fffaf0", { shadow: false }));
  marker.appendChild(h(doc, "path", { d: `M${HOME.x - 10} ${HOME.y + 24} L${HOME.x} ${HOME.y + 36} L${HOME.x + 10} ${HOME.y + 24} Z`, fill: shade(palette.ochre, -0.2) }));
  marker.appendChild(h(doc, "circle", { cx: HOME.x, cy: HOME.y, r: 6, fill: shade(palette.moss, -0.2) }));
  svg.appendChild(marker);

  return { svg, far, mid, nodes, dots, marker };
}
