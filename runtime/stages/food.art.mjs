// Original hand-made paper-cut, clay, and wood art for 受食三查 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no person,
// historical materials only: thatch, wood, clay, cotton, earth). Pure DOM/string builders; no clock, no randomness.
// The picture shows only what the scene text names: one clay bowl on a wooden table and the three
// unlabelled question cards (eye / sound waves / question mark). No witness-specific detail is drawn,
// so the three traditions are never merged into one scene; their summaries stay in the unchanged HTML below.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
const CARD_W = 54, CARD_H = 66;
// Resting top-left corner of each question card (unchanged from the earlier inline art).
const REST = { seen: { x: 22, y: 44 }, heard: { x: 133, y: 24 }, suspected: { x: 244, y: 44 } };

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
 * Populate a <svg class="food-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, a thatch-and-timber shelter corner, a far timber fence with reeds, and rammed earth.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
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

  // Sky paper sheet (fixed behind parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.68" }));

  // Layer 1: flat cut-paper sun disk, cut-paper clouds, and the two low hills from the earlier art
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 282, cy: 32, r: 13 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "f-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[52, 20, 20, 6], [142, 15, 16, 5], [220, 22, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M140 126 Q210 90 270 112 Q300 100 332 120 L332 138 L140 138 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter corner framing the top-left edge
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 20, 6.5, 122, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 17, 100, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M-2 24 L15 24 L13 70 Q5 73 -2 69 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M-2 60 H14 M-2 65 H13", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L98 -4 L92 22 L76 16 L62 23 L48 16 L34 23 L20 16 L6 22 L-8 18 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L90 -4 L84 14 L70 9 L56 15 L42 9 L28 15 L14 9 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [10, 26, 42, 58, 74, 86]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 16`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M5 17.5 L13 23.5 M13 17.5 L5 23.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: far timber fence rails and cut-paper reed tufts along the horizon
  const farField = h(doc, "g", { class: "bg-layer", "data-layer": "far-field", "aria-hidden": "true" });
  farField.appendChild(piece(rectBuild(doc, 212, 130, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farField.appendChild(piece(rectBuild(doc, 212, 140, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [218, 256, 294]) {
    farField.appendChild(piece(rectBuild(doc, px, 124, 5, 27, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 0.9], [64, 0.8], [198, 0.95], [304, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 148 - 22 * s + Math.abs(k) * 3;
      farField.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 150 Q${bx + k * 2.5} ${148 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${148 - 11 * s} ${bx + 1.8} 150 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farField);

  // Layer 4: rammed-earth ground bands, contour lines, and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q88 136 176 140 Q256 137 332 141 L332 164 L-8 164 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 156 L332 156 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 214 332 220 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 178 Q94 174 176 180 M184 192 Q248 188 308 194", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[196, 224, 5, 2.8], [205, 228, 3.6, 2.2], [116, 226, 4.5, 2.5]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "food-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "food-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .food-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "food-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

function cardIcon(doc, palette, question, x, y) {
  const g = h(doc, "g", { "data-part": `icon-${question}` });
  if (question === "seen") {
    // a single eye motif drawn on the card (abstract mark, not a person)
    g.appendChild(h(doc, "ellipse", { cx: x + 27, cy: y + 22, rx: 16, ry: 9, fill: "#fffaf0", stroke: shade(palette.ochre, -0.35), "stroke-width": "2" }));
    g.appendChild(h(doc, "circle", { cx: x + 27, cy: y + 22, r: 4.5, fill: shade(palette.ochre, -0.3) }));
  } else if (question === "heard") {
    // sound waves drawn on the card
    for (let i = 0; i < 3; i++) {
      g.appendChild(h(doc, "path", { d: `M${x + 14 + i * 6} ${y + 30 - i * 6} q6 -8 0 -16`, fill: "none", stroke: shade(palette.ochre, -0.3), "stroke-width": "2.2", "stroke-linecap": "round" }));
    }
    g.appendChild(h(doc, "circle", { cx: x + 12, cy: y + 22, r: 3.2, fill: shade(palette.ochre, -0.3) }));
  } else {
    // a question mark drawn on the card: arc, stem and dot
    g.appendChild(h(doc, "path", { d: `M${x + 19} ${y + 16} q1 -7 8 -7 q8 0 8 7 q0 6 -8 8 l0 4`, fill: "none", stroke: shade(palette.ochre, -0.3), "stroke-width": "2.6", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "circle", { cx: x + 27, cy: y + 34, r: 2.6, fill: shade(palette.ochre, -0.3) }));
  }
  return g;
}

function buildCard(doc, piece, palette, question) {
  const { x, y } = REST[question];
  const g = h(doc, "g", { class: "f-card", "data-part": `card-${question}`, "data-drag-card": question });
  const body = () => h(doc, "rect", { x, y, width: CARD_W, height: CARD_H, rx: 7, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
  g.appendChild(piece(body, "#fffaf0", { shadow: false }));
  // hand-stitched inner border on the paper card (blank paper: no words are drawn in the picture)
  g.appendChild(h(doc, "rect", { x: x + 5, y: y + 5, width: CARD_W - 10, height: CARD_H - 10, rx: 5, fill: "none", stroke: shade(palette.ochre, -0.12), "stroke-width": "1", opacity: "0.55" }));
  g.appendChild(cardIcon(doc, palette, question, x, y));
  for (let i = 0; i < 2; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 46 + i * 9} h36`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3.4", "stroke-linecap": "round" }));
  }
  return g;
}

/**
 * Build the foreground stage SVG for the food scene:
 * far/mid cut-paper layers, a carved wooden table with a woven cotton mat, the plain terracotta
 * clay bowl (the visible drop target; its food mound never changes), steam, and the three cards.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "food-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 12 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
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
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);

  // Far foreground layer: small reed tufts at the side edges, clear of the bowl and cards
  const far = h(doc, "g", { class: "food-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M16 154 L14 143 L20 150 L23 140 L25 154 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M292 154 L294 143 L300 150 L303 141 L305 154 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Midground layer: the earth yard the table stands on
  const mid = h(doc, "g", { class: "food-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(piece(pathBuild(doc, "M-8 150 L332 150 L332 248 L-8 248 Z"), shade(palette.ochre, 0.16), { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  mid.appendChild(h(doc, "path", { d: "M12 182 Q94 178 176 184 M184 196 Q248 192 308 198", stroke: shade(palette.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  svg.appendChild(mid);

  // Carved wooden table with a woven cotton mat under the bowl (material dressing for the named table)
  const woodTable = h(doc, "g", { class: "food-layer", "data-layer": "wood-table", "aria-hidden": "true" });
  woodTable.appendChild(woodPiece(rectBuild(doc, 28, 220, 10, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  woodTable.appendChild(woodPiece(rectBuild(doc, 282, 220, 10, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  woodTable.appendChild(woodPiece(pathBuild(doc, "M14 216 L306 216 L308 222 L12 222 Z"), woodLip, { shadow: false, edgeWidth: 1.3, grain: 0.3 }));
  woodTable.appendChild(woodPiece(pathBuild(doc, "M8 196 L312 196 L306 216 L14 216 Z"), shade(palette.ochre, -0.05), { edgeWidth: 1.9, grain: 0.34 }));
  woodTable.appendChild(h(doc, "path", { d: "M22 202 Q90 200 160 202 M40 209 Q140 211 280 208", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  woodTable.appendChild(h(doc, "circle", { cx: 60, cy: 205, r: "1.6", fill: woodDark, opacity: "0.7" }));
  woodTable.appendChild(h(doc, "circle", { cx: 268, cy: 206, r: "1.6", fill: woodDark, opacity: "0.7" }));
  woodTable.appendChild(h(doc, "circle", { cx: 25, cy: 201, r: "1.4", fill: PAPER.ink }));
  woodTable.appendChild(h(doc, "circle", { cx: 295, cy: 201, r: "1.4", fill: PAPER.ink }));
  woodTable.appendChild(piece(pathBuild(doc, "M84 192 L236 192 L242 200 L78 200 Z"), PAPER.cream, { edgeWidth: 1.3, grain: 0.2 }));
  woodTable.appendChild(h(doc, "path", { d: "M82 196.5 H238", stroke: EARTH.indigo, "stroke-width": "1.5", fill: "none", opacity: "0.7" }));
  svg.appendChild(woodTable);

  // The bowl: the visible drop target. Plain terracotta clay, no decoration colour. Its contents never change.
  const bowl = h(doc, "g", { "data-part": "bowl", "data-drop": "bowl" });
  bowl.appendChild(piece(() => h(doc, "ellipse", { cx: 160, cy: 220, rx: 30, ry: 4.5 }), shade(palette.terracotta, -0.3), { edgeWidth: 1.4, grain: 0.25 }));
  bowl.appendChild(piece(pathBuild(doc, "M104 184 L216 184 Q210 220 160 224 Q110 220 104 184 Z"), palette.terracotta));
  bowl.appendChild(h(doc, "path", { d: "M104 184 L216 184 Q210 220 160 224 Q110 220 104 184 Z", fill: `url(#${clayShadeId})` }));
  for (const y of [198, 210]) {
    bowl.appendChild(h(doc, "path", { d: `M${y === 198 ? 112 : 118} ${y} Q160 ${y + 8} ${y === 198 ? 208 : 202} ${y}`, stroke: shade(palette.terracotta, -0.32), "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  }
  bowl.appendChild(h(doc, "ellipse", { cx: 160, cy: 184, rx: 56, ry: 9, fill: shade(palette.cream, 0.05), stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.6" }));
  const mound = h(doc, "g", { "data-part": "bowl-food" });
  mound.appendChild(h(doc, "ellipse", { cx: 160, cy: 180, rx: 40, ry: 11, fill: "#f4ecd2" }));
  mound.appendChild(h(doc, "ellipse", { cx: 138, cy: 176, rx: 13, ry: 5, fill: shade(palette.moss, 0.25) }));
  mound.appendChild(h(doc, "ellipse", { cx: 176, cy: 177, rx: 12, ry: 5, fill: shade(palette.moss, 0.1) }));
  mound.appendChild(h(doc, "circle", { cx: 152, cy: 173, r: 3.4, fill: palette.terracotta }));
  mound.appendChild(h(doc, "circle", { cx: 170, cy: 174, r: 3, fill: palette.straw }));
  bowl.appendChild(mound);
  svg.appendChild(bowl);

  const steam = h(doc, "g", { class: "f-steam", "data-part": "steam" });
  for (const sx of [146, 160, 174]) {
    steam.appendChild(h(doc, "path", { d: `M${sx} 168 q5 -8 0 -16 q-5 -8 0 -14`, fill: "none", stroke: "#ffffff", "stroke-width": "2.2", "stroke-linecap": "round", opacity: "0.85" }));
  }
  svg.appendChild(steam);

  // the three question cards, resting above the bowl until checked
  const cards = {};
  for (const q of ["seen", "heard", "suspected"]) cards[q] = buildCard(doc, piece, palette, q);
  for (const q of ["seen", "heard", "suspected"]) svg.appendChild(cards[q]);
  return { svg, bowl, cards, far, mid, woodTable };
}
