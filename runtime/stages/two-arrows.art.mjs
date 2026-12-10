// Original hand-made paper-cut, clay, and wood art for 兩支箭 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha figure:
// the stage shows only the generic person the scene text names, two paper cards on a table, and the
// two arrow positions). No wounds or blood are drawn and nobody is blamed; the arrows are layered
// paper/wood/clay-shaded props beside the person, never entering a body. Historical materials only:
// thatch, wood, clay, cotton, earth, straw. Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
// Arrow tips in stage coordinates (carried over unchanged from the previous view so the
// puppet gaze targets and the two arrow positions keep their exact places).
export const ARROW_TIP = Object.freeze({
  first: Object.freeze({ x: 184, y: 140 }),
  second: Object.freeze({ x: 140, y: 116 }),
});
const ARROW_TAIL = Object.freeze({
  first: Object.freeze({ x: 254, y: 70 }),
  second: Object.freeze({ x: 72, y: 52 }),
});
const ARROW_LABEL = Object.freeze({
  first: Object.freeze({ x: 236, y: 56 }),
  second: Object.freeze({ x: 84, y: 40 }),
});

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
const polyBuild = (doc, points) => () => h(doc, "polygon", { points });

/**
 * Populate a <svg class="two-arrows-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (flat sun disk, drifting clouds, distant hills), a rustic thatch-and-timber
 * shelter edge with plain cotton cloth, far-bank reed tufts, and rammed-earth ground.
 * All planes are decorative framing only; no place or event from either witness version
 * is pictured (the two versions differ in opening place and wording, kept apart in text).
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 5 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 29, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.25);
  const hillNear = shade(EARTH.moss, 0.1);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // Sky paper sheet (fixed behind the parallax planes)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.68" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 262, cy: 46, r: 15 }), sunFill, { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "t-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[52, 20, 20, 6], [142, 15, 16, 5], [220, 22, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 128 Q40 76 92 112 Q130 84 176 118 L176 140 L-10 140 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M110 130 Q180 86 250 114 Q290 96 332 124 L332 142 L110 142 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter eave framing the top-left edge, with a plain
  // woven cotton cloth on the post. It sits above and left of the second arrow label.
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(woodPiece(rectBuild(doc, 6, 20, 6.5, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(woodPiece(rectBuild(doc, -8, 17, 108, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M-2 24 L15 24 L13 70 Q5 73 -2 69 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M-2 60 H14 M-2 65 H13", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L106 -4 L100 22 L82 17 L66 23 L50 16 L34 23 L18 17 L-8 22 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L96 -4 L90 14 L74 10 L58 15 L42 10 L26 15 L10 10 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [12, 28, 44, 60, 76, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M6 17.5 L13 23.5 M13 17.5 L6 23.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: far-bank cut-paper reed tufts (behind the swaying foreground reeds)
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 0.9], [64, 0.8], [198, 0.95], [304, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 148 - 22 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 150 Q${bx + k * 2.5} ${148 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${148 - 11 * s} ${bx + 1.8} 150 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 4: rammed-earth ground with contour lines and flat pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 144 Q88 140 176 144 Q256 141 332 145 L332 164 L-8 164 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 156 L332 156 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 214 332 220 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 178 Q94 174 176 180 M184 192 Q248 188 308 194", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[196, 224, 5, 2.8], [205, 228, 3.6, 2.2], [116, 226, 4.5, 2.5]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "two-arrows-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "two-arrows-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .two-arrows-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "two-arrows-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

// One layered cut-paper arrow in its fixed position: soft shadow, pale cut edge, carved
// wooden shaft with a highlight, clay-shaded terracotta head, layered paper fletching,
// and a pale paper label backing so the ink text keeps >= 4.5:1 in both themes (the stage
// paper is fixed light cream). Built but not appended here: the view appends the arrows
// above the person, exactly as before. Positions are the previous view's unchanged values.
function arrowGroup(doc, part, cls, tip, tail, labelAt, piece, clayShadeId) {
  const g = h(doc, "g", { class: `t-arrow ${cls}`, "data-part": part });
  const dx = tip.x - tail.x, dy = tip.y - tail.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const px = -uy, py = ux;
  const bx = tip.x - ux * 17, by = tip.y - uy * 17;
  const headPts = `${tip.x},${tip.y} ${(bx + px * 9).toFixed(1)},${(by + py * 9).toFixed(1)} ${(bx - px * 9).toFixed(1)},${(by - py * 9).toFixed(1)}`;
  const shaftD = `M${tail.x} ${tail.y} L${bx.toFixed(1)} ${by.toFixed(1)}`;
  const shadow = h(doc, "path", { d: shaftD, transform: "translate(1.2 1.8)", stroke: PAPER.shadow, "stroke-width": "4.2", "stroke-linecap": "round", fill: "none" });
  g.appendChild(shadow);
  g.appendChild(h(doc, "path", { d: shaftD, stroke: PAPER.edge, "stroke-width": "5.2", "stroke-linecap": "round", fill: "none" }));
  g.appendChild(h(doc, "path", { d: shaftD, stroke: "#7b5230", "stroke-width": "3.2", "stroke-linecap": "round", fill: "none" }));
  const hx1 = (tail.x + px * 0.8).toFixed(1), hy1 = (tail.y + py * 0.8).toFixed(1);
  const hx2 = (bx + px * 0.8).toFixed(1), hy2 = (by + py * 0.8).toFixed(1);
  g.appendChild(h(doc, "path", { d: `M${hx1} ${hy1} L${hx2} ${hy2}`, stroke: shade("#7b5230", 0.28), "stroke-width": "0.9", "stroke-linecap": "round", fill: "none", opacity: "0.7" }));
  // Clay (fired terracotta) arrowhead with cylindrical clay shading over the cut-paper piece
  g.appendChild(piece(polyBuild(doc, headPts), "#a84a3a", { edgeWidth: 1.6, rim: 1, grain: 0.2 }));
  g.appendChild(h(doc, "polygon", { points: headPts, fill: `url(#${clayShadeId})` }));
  // Layered paper fletching at the tail (pale cut edge under each vane)
  const f1 = `${tail.x},${tail.y} ${(tail.x - ux * 13 + px * 8).toFixed(1)},${(tail.y - uy * 13 + py * 8).toFixed(1)} ${(tail.x - ux * 4 + px * 3).toFixed(1)},${(tail.y - uy * 4 + py * 3).toFixed(1)}`;
  const f2 = `${tail.x},${tail.y} ${(tail.x - ux * 13 - px * 8).toFixed(1)},${(tail.y - uy * 13 - py * 8).toFixed(1)} ${(tail.x - ux * 4 - px * 3).toFixed(1)},${(tail.y - uy * 4 - py * 3).toFixed(1)}`;
  g.appendChild(piece(polyBuild(doc, f1), "#e7dcbf", { shadow: false, edgeWidth: 1.5, rim: 0.8, grain: 0.16 }));
  g.appendChild(piece(polyBuild(doc, f2), "#e7dcbf", { shadow: false, edgeWidth: 1.5, rim: 0.8, grain: 0.16 }));
  // Pale paper label backing (fixed light cream in both themes) under the ink label text
  g.appendChild(piece(rectBuild(doc, labelAt.x - 52, labelAt.y - 15, 104, 20, 6), "#fffaf0", { edgeWidth: 1.8, rim: 1.1, grain: 0.12 }));
  const label = h(doc, "text", { x: labelAt.x, y: labelAt.y, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#2a2118", "data-part": part + "-label" });
  g.appendChild(label);
  return { g, label };
}

/**
 * Build the foreground interactive/state SVG for the two-arrows stage:
 * a far ridge strip, swaying near-bank reeds (the existing .t-sway), a low wooden table
 * with a woven cotton runner holding the two paper cards (the table the scene text names),
 * and the two layered arrows with paper label backings. The person is added by the view
 * (puppet) between the props and the arrows, as before. Card labels are passed in from the
 * view (short forms of the existing tile labels); nothing here adds readable scene text
 * beyond those pre-existing card/label words.
 */
export function buildStageArt(doc, uid, palette, stageLabel, cardLabels) {
  const svg = h(doc, "svg", {
    class: "two-arrows-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 5 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 27, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 33, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.16" }),
    h(doc, "stop", { offset: "0.38", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.28" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Far foreground layer (kept on [data-layer="far"] for parallax + existing tests)
  const far = h(doc, "g", { class: "two-arrows-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M-8 134 Q68 124 148 131 Q236 122 328 132 L328 140 L-8 140 Z"), shade(palette.moss, -0.06), { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
  svg.appendChild(far);

  // Midground layer: swaying cut-paper reeds on the near bank (kept on [data-layer="mid"]
  // for parallax + existing tests; the .t-sway wrapper keeps its CSS animation)
  const mid = h(doc, "g", { class: "two-arrows-layer", "data-layer": "mid", "aria-hidden": "true" });
  const sway = h(doc, "g", { class: "t-sway" });
  const reedDark = shade(palette.moss, -0.2);
  for (const [x, s] of [[20, 1], [58, 0.8], [96, 1.1], [222, 0.9], [296, 1.1]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 9;
      const ty = 142 - 24 * s + Math.abs(k) * 3;
      sway.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 144 Q${bx + k * 3} ${140 - 13 * s} ${tx} ${ty} Q${bx + k * 3 + 2.2} ${140 - 12 * s} ${bx + 1.8} 144 Z`), k === 0 ? palette.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  mid.appendChild(sway);
  svg.appendChild(mid);

  // Foreground props: low wooden table with a woven cotton runner, holding the two paper
  // cards waiting to be sorted (decorative duplicates of the real buttons below the stage).
  const props = h(doc, "g", { class: "two-arrows-layer", "data-layer": "props", "aria-hidden": "true" });
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  props.appendChild(woodPiece(rectBuild(doc, 22, 226, 9, 12, 2), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
  props.appendChild(woodPiece(rectBuild(doc, 289, 226, 9, 12, 2), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
  props.appendChild(woodPiece(rectBuild(doc, 14, 216, 292, 10, 3), woodMid, { edgeWidth: 1.7, grain: 0.34 }));
  props.appendChild(woodPiece(rectBuild(doc, 14, 223, 292, 5, 2), woodLip, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  props.appendChild(h(doc, "path", { d: "M24 220 Q160 218 296 221", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [27, 293]) props.appendChild(h(doc, "circle", { cx: px, cy: 221, r: "1.4", fill: PAPER.ink }));
  // Woven plain cotton runner on the table top, under the cards
  props.appendChild(piece(pathBuild(doc, "M20 214 L300 214 L303 221 L17 221 Z"), PAPER.cream, { edgeWidth: 1.3, grain: 0.2 }));
  props.appendChild(h(doc, "path", { d: "M18 218 H302", stroke: EARTH.indigo, "stroke-width": "1.5", fill: "none", opacity: "0.7" }));
  // The two paper cards resting on the table (card bottoms sit on the table top, y=216)
  for (const { x, label } of cardLabels) {
    const card = h(doc, "g", { "data-part": "table-card" });
    card.appendChild(piece(rectBuild(doc, x - 26, 190, 52, 26, 5), "#fffaf0", { edgeWidth: 1.8, rim: 1.2, grain: 0.16 }));
    card.appendChild(h(doc, "rect", { x: x - 24, y: 192, width: 48, height: 22, rx: 4, fill: "none", stroke: "#bba98c", "stroke-width": "1", opacity: "0.8" }));
    card.appendChild(h(doc, "text", { x, y: 208, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#2a2118" }, doc.createTextNode(label)));
    props.appendChild(card);
  }
  svg.appendChild(props);

  const first = arrowGroup(doc, "arrow-first", "t-arrow-first", ARROW_TIP.first, ARROW_TAIL.first, ARROW_LABEL.first, piece, clayShadeId);
  const second = arrowGroup(doc, "arrow-second", "t-arrow-second", ARROW_TIP.second, ARROW_TAIL.second, ARROW_LABEL.second, piece, clayShadeId);

  return { svg, far, mid, props, arrowFirst: first.g, arrowFirstLabel: first.label, arrowSecond: second.g, arrowSecondLabel: second.label };
}
