// Original paper-cut, clay, and wood art for 毒箭譬喻 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face,
// historical materials only: thatch, wood, clay, cotton, earth, stone). Pure DOM/string builders; no clock, no randomness.
// Scene note: no graphic wounds or blood are drawn; care/medicine props and inquiry slips are both respected.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;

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
 * Populate a <svg class="arrow-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, mud-brick courtyard wall, thatch-and-timber healer shelter, and rammed-earth ground.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-wgrain`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 37, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.28);
  const hillNear = shade(EARTH.moss, 0.12);
  const wallBase = mix(PAPER.cream, EARTH.ochre, 0.24);
  const brickA = mix(PAPER.cream, EARTH.terracotta, 0.22);
  const brickB = mix(PAPER.cream, EARTH.ochre, 0.34);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.28);

  // Fixed sky paper sheet behind parallax layers
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 64, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow) and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 48, cy: 36, r: 14 }), sunFill, { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 124 Q48 78 102 110 Q140 88 184 114 L184 140 L-10 140 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M126 128 Q206 86 270 112 Q300 98 334 120 L334 142 L126 142 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: low mud-brick courtyard wall & plain timber rail on the left
  const courtyard = h(doc, "g", { class: "bg-layer", "data-layer": "courtyard", "aria-hidden": "true" });
  courtyard.appendChild(piece(pathBuild(doc, "M-8 108 L104 108 L108 144 L-8 144 Z"), wallBase, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  for (const [x, y, w, h0, c] of [
    [6, 114, 28, 10, brickA],
    [40, 113, 24, 10, brickB],
    [70, 115, 26, 10, brickA],
    [18, 127, 30, 10, brickB],
    [54, 128, 28, 10, brickA],
  ]) {
    courtyard.appendChild(piece(rectBuild(doc, x, y, w, h0, 1.5), c, { shadow: false, edgeWidth: 1.2, grain: 0.22 }));
  }
  courtyard.appendChild(woodPiece(rectBuild(doc, -8, 104, 116, 5, 1.5), woodMid, { edgeWidth: 1.4, grain: 0.26 }));
  courtyard.appendChild(woodPiece(rectBuild(doc, 98, 98, 7, 46, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  svg.appendChild(courtyard);

  // Layer 3: rustic thatch-and-timber village shelter eaves on the right (healer's care shelter)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(woodPiece(rectBuild(doc, 214, 34, 7, 112, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(woodPiece(rectBuild(doc, 300, 34, 7, 112, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(woodPiece(rectBuild(doc, 200, 30, 130, 8, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  // Plain woven cotton cloth tied to the inner post
  shelter.appendChild(piece(pathBuild(doc, "M221 38 L244 38 L242 78 Q232 81 221 77 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M221 69 H243 M221 73 H242", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  // Layered cut-paper straw thatch overhang
  shelter.appendChild(piece(pathBuild(doc, "M198 -4 L330 -4 L330 32 L310 27 L292 34 L274 26 L256 34 L238 27 L220 34 L202 28 Z"), thatchDeep, { edgeWidth: 2, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M204 -4 L330 -4 L330 20 L314 15 L296 22 L278 15 L260 22 L242 15 L224 21 L206 16 Z"), thatchLight, { edgeWidth: 1.8, grain: 0.3 }));
  for (const x of [216, 234, 252, 270, 288, 306]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 4 L${x + 2} 25`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [217.5, 303.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 31 L${x + 4} 37 M${x + 4} 31 L${x - 4} 37`, stroke: EARTH.terracotta, "stroke-width": "1.5", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 4: rammed-earth ground terrace & flat river pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.24);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const earthLine = shade(EARTH.ochre, -0.26);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, `M-8 136 L${SVG_W + 8} 136 L${SVG_W + 8} 162 L-8 162 Z`), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, `M-8 152 Q160 147 ${SVG_W + 8} 153 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, `M-8 220 Q160 215 ${SVG_W + 8} 222 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  for (const [y, dy] of [[176, -3], [198, 3], [228, -2]]) {
    earthGround.appendChild(h(doc, "path", { d: `M14 ${y} Q160 ${y + dy} 306 ${y}`, stroke: earthLine, "stroke-width": "1.1", fill: "none", opacity: "0.45" }));
  }
  for (const [cx, cy, rx, ry] of [[54, 224, 11, 3.6], [198, 231, 9, 3.2], [292, 226, 10, 3.4]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.2, grain: 0.22 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "arrow-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "arrow-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .arrow-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "arrow-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the arrow stage:
 * cut-paper far ridge, midground grass tufts, woven cotton mat, carved wooden bench with clay care vessels,
 * paper-cut inquiry cards (top-left), and clay/paper care medallion (top-right).
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "arrow-art",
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
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.38", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Far foreground layer (kept on [data-layer="far"] for parallax + existing e2e)
  const far = h(doc, "g", { class: "arrow-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M-8 134 Q68 124 148 131 Q236 122 328 132 L328 140 L-8 140 Z"), shade(palette.moss, -0.06), { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
  svg.appendChild(far);

  // Midground layer: cut-paper grass tufts on the far bank (kept on [data-layer="mid"] for parallax + existing e2e)
  const mid = h(doc, "g", { class: "arrow-layer", "data-layer": "mid", "aria-hidden": "true" });
  const tuftDark = shade(palette.moss, -0.2);
  for (const [x, s] of [[26, 1], [70, 0.85], [112, 1.1], [228, 0.9], [292, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 9;
      const ty = 140 - 24 * s + Math.abs(k) * 3;
      mid.appendChild(piece(pathBuild(doc, `M${bx - 1.3} 142 Q${bx + k * 3} ${140 - 13 * s} ${tx} ${ty} Q${bx + k * 3 + 2.2} ${140 - 12 * s} ${bx + 1.8} 142 Z`), k === 0 ? palette.moss : tuftDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(mid);

  // Ground props layer: woven cotton mat under struck figure + wooden healer bench with clay vessels
  const props = h(doc, "g", { class: "arrow-layer", "data-layer": "props", "aria-hidden": "true" });
  // Woven cotton mat (x=108..194, y=206..220)
  props.appendChild(piece(pathBuild(doc, "M112 206 L190 206 L196 220 L106 220 Z"), PAPER.cream, { edgeWidth: 1.6, grain: 0.24 }));
  props.appendChild(h(doc, "path", { d: "M109 211 H193 M108 215 H194", stroke: EARTH.indigo, "stroke-width": "1.3", fill: "none", opacity: "0.7" }));
  props.appendChild(h(doc, "path", { d: "M116 206 L112 220 M186 206 L190 220", stroke: EARTH.terracotta, "stroke-width": "1.4", fill: "none", opacity: "0.75" }));

  // Low wooden care bench + clay jar, clay mortar/wood pestle, folded cotton cloth (x=222..306)
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const woodPestle = mix(EARTH.straw, palette.ochre, 0.34);
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.3);

  props.appendChild(woodPiece(rectBuild(doc, 228, 214, 9, 16, 2), woodDark, { edgeWidth: 1.3, grain: 0.28 }));
  props.appendChild(woodPiece(rectBuild(doc, 292, 214, 9, 16, 2), woodDark, { edgeWidth: 1.3, grain: 0.28 }));
  props.appendChild(woodPiece(rectBuild(doc, 222, 206, 84, 10, 2.5), woodMid, { edgeWidth: 1.6, grain: 0.34 }));
  props.appendChild(woodPiece(rectBuild(doc, 222, 213, 84, 4.5, 1.5), woodLip, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  props.appendChild(h(doc, "path", { d: "M230 210 Q262 208 298 211", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));

  // Folded cotton bandage cloth on bench left
  props.appendChild(piece(rectBuild(doc, 228, 199, 22, 7, 2), PAPER.cream, { edgeWidth: 1.2, grain: 0.2 }));
  props.appendChild(h(doc, "path", { d: "M229 202.5 H249", stroke: EARTH.indigo, "stroke-width": "1.2", opacity: "0.7" }));

  // Pinched clay mortar + carved wooden pestle on bench centre
  props.appendChild(piece(pathBuild(doc, "M254 198 L274 198 Q272 207 264 207 Q256 207 254 198 Z"), shade(clayBody, -0.06), { edgeWidth: 1.4, grain: 0.28 }));
  props.appendChild(h(doc, "ellipse", { cx: 264, cy: 198, rx: 8.5, ry: 2, fill: clayDark }));
  props.appendChild(woodPiece(pathBuild(doc, "M265 198 L273 188 L276 190 L267 200 Z"), woodPestle, { shadow: false, edgeWidth: 1.1, grain: 0.22 }));

  // Coiled clay medicine jar on bench right
  props.appendChild(piece(pathBuild(doc, "M281 188 Q277 198 281 207 L297 207 Q301 198 297 188 Z"), clayBody, { edgeWidth: 1.6, grain: 0.32 }));
  props.appendChild(h(doc, "path", { d: "M281 188 Q277 198 281 207 L297 207 Q301 198 297 188 Z", fill: `url(#${clayShadeId})` }));
  props.appendChild(h(doc, "path", { d: "M280 195 Q289 197 298 195 M280 201 Q289 203 298 201", stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  props.appendChild(piece(rectBuild(doc, 282, 184, 14, 4, 1.5), clayDark, { shadow: false, edgeWidth: 1.2, grain: 0.22 }));
  props.appendChild(h(doc, "path", { d: "M283 185.5 H295", stroke: PAPER.edge, "stroke-width": "0.9", opacity: "0.7" }));
  svg.appendChild(props);

  // Question cards (top-left): handmade paper slips with a "？" glyph, staggered in when questions come first
  const questions = h(doc, "g", { "data-part": "questions", class: "a-qbob", "aria-hidden": "true" });
  const cardSpots = [[20, 58, -5], [30, 88, 3], [16, 118, -2]];
  const cardInk = shade(palette.terracotta, -0.32);
  cardSpots.forEach(([x, y, rot], i) => {
    const card = h(doc, "g", { class: "a-qcard", "data-card": i, transform: `rotate(${rot} ${x + 38} ${y + 13})` });
    card.style.transitionDelay = `${i * 160}ms`;
    card.appendChild(piece(rectBuild(doc, x, y, 76, 26, 6), "#fffaf0", { edgeWidth: 1.8, rim: 1.2, grain: 0.16 }));
    card.appendChild(h(doc, "rect", { x: x + 2, y: y + 2, width: 72, height: 22, rx: 4.5, fill: "none", stroke: cardInk, "stroke-width": "1.1", opacity: "0.55" }));
    card.appendChild(h(doc, "circle", { cx: x + 10, cy: y + 13, r: 2.2, fill: EARTH.terracotta, opacity: "0.8" }));
    const mark = h(doc, "text", { x: x + 41, y: y + 19, "text-anchor": "middle", "font-size": "17", "font-weight": "700", fill: cardInk, "font-family": "inherit" }, doc.createTextNode("？"));
    card.appendChild(mark);
    questions.appendChild(card);
  });
  svg.appendChild(questions);

  // Care mark near the healer (top-right): clay-and-paper care medallion (no halo, no glow), shown when care comes first
  const caremark = h(doc, "g", { "data-part": "caremark", class: "a-caremark", "aria-hidden": "true" });
  caremark.appendChild(piece(() => h(doc, "circle", { cx: 272, cy: 92, r: 16 }), "#fffaf0", { edgeWidth: 2, rim: 1.4, grain: 0.18 }));
  caremark.appendChild(h(doc, "circle", { cx: 272, cy: 92, r: 13.5, fill: "none", stroke: shade(palette.terracotta, -0.2), "stroke-width": "1.2", opacity: "0.7" }));
  caremark.appendChild(h(doc, "path", { d: "M272 83 L272 101 M263 92 L281 92", stroke: palette.terracotta, "stroke-width": "3.4", "stroke-linecap": "round" }));
  svg.appendChild(caremark);

  // Subtle fiber overlay note: keep filter defs referenced cleanly
  void fiberId;

  return { svg, far, mid, props, questions, caremark };
}

/**
 * The arrow prop beside the struck figure's torso: a stylised cut-paper wooden shaft with
 * flint-stone point and paper fletching; no wound or blood is drawn.
 */
export function buildArrowProp(doc, palette) {
  const g = h(doc, "g", { "data-part": "arrow-prop", class: "a-arrowprop", "aria-hidden": "true" });
  // Soft cut-paper drop shadow
  g.appendChild(h(doc, "path", { d: "M173 135.5 L215 119.5", stroke: PAPER.shadow, "stroke-width": "4.6", "stroke-linecap": "round" }));
  // Pale paper cut edge under shaft
  g.appendChild(h(doc, "path", { d: "M172 134 L214 118", stroke: PAPER.edge, "stroke-width": "5.2", "stroke-linecap": "round" }));
  // Carved wooden shaft
  g.appendChild(h(doc, "path", { d: "M172 134 L214 118", stroke: "#7b5230", "stroke-width": "3.2", "stroke-linecap": "round" }));
  g.appendChild(h(doc, "path", { d: "M176 132.5 L210 119.5", stroke: shade("#7b5230", 0.25), "stroke-width": "0.9", "stroke-linecap": "round", opacity: "0.65" }));
  // Cut-paper arrowhead (stone/slate tone, no blood)
  g.appendChild(h(doc, "path", { d: "M159 133.5 L177 140.5 L161 143.5 Z", fill: PAPER.shadow }));
  g.appendChild(h(doc, "path", { d: "M158 132 L176 139 L160 142 Z", fill: "#6b665d", stroke: PAPER.edge, "stroke-width": "1.2", "stroke-linejoin": "round" }));
  // Fletching feathers (terracotta paper with pale cut border)
  for (const [cx, cy, rot] of [[218, 115, -25], [220, 124, 15]]) {
    g.appendChild(h(doc, "ellipse", { cx, cy, rx: 10, ry: 3.6, fill: palette.terracotta, stroke: PAPER.edge, "stroke-width": "1.1", transform: `rotate(${rot} ${cx} ${cy})` }));
    g.appendChild(h(doc, "line", { x1: cx - 7, y1: cy, x2: cx + 7, y2: cy, stroke: PAPER.edge, "stroke-width": "0.6", opacity: "0.75", transform: `rotate(${rot} ${cx} ${cy})` }));
  }
  return g;
}
