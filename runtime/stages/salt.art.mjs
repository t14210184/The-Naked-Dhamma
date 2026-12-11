// Original paper-cut, clay, and wood art for 鹽與水 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face,
// historical materials only: thatch, wood, clay, cotton, earth, water). Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const DISH = Object.freeze({ x: 150, y: 224 });
export const SPOTS = Object.freeze({
  dish: Object.freeze({ x: 150, y: 222 }),
  cup: Object.freeze({ x: 50, y: 192 }),
  river: Object.freeze({ x: 262, y: 188 }),
});
export const GRAINS = 14;
export const WATER_CLEAR = "#9cc3c0";
export const WATER_CLOUDY = "#e7dcbf";

// Deterministic pseudo-positions for salt grains (golden-angle spiral): each grain has a pile, cup, and river spot.
export const grainSpots = Object.freeze(Array.from({ length: GRAINS }, (_, i) => {
  const a = i * 2.399963; // golden angle
  const r = Math.sqrt((i + 0.5) / GRAINS);
  return Object.freeze({
    pile: Object.freeze({ x: SPOTS.dish.x + Math.cos(a) * r * 11, y: SPOTS.dish.y - 3 - Math.abs(Math.sin(a)) * r * 6 }),
    cup: Object.freeze({ x: 34 + ((i * 37) % 33), y: 206 + ((i * 11) % 8) }),
    river: Object.freeze({ x: 214 + ((i * 53) % 96), y: 170 + ((i * 29) % 44) }),
  });
}));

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
 * Populate a <svg class="salt-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, rustic thatch-and-timber shelter, far-bank reeds, and rammed-earth terrace.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 4 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 19, shade(EARTH.ochre, -0.45)));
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

  // Sky paper sheet (fixed behind parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 68, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow) and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 264, cy: 44, r: 15 }), sunFill, { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 126 Q42 74 96 108 Q138 82 184 116 L184 146 L-10 146 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M112 132 Q182 86 252 114 Q292 94 334 122 L334 146 L112 146 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter eaves + plain cotton shade cloth (historical country props only)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 16, 38, 7, 106, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 88, 42, 7, 102, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 34, 114, 8, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  // Woven plain cotton cloth hung on the post
  shelter.appendChild(piece(pathBuild(doc, "M22 42 L48 42 L45 86 Q34 89 22 85 Z"), cottonCloth, { edgeWidth: 1.5, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M22 76 H46 M22 81 H45", stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L112 -4 L106 36 L88 30 L72 37 L56 29 L40 37 L24 30 L8 36 L-8 31 Z"), thatchDeep, { edgeWidth: 2, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L104 -4 L98 22 L80 16 L64 23 L48 16 L32 23 L16 17 L-8 22 Z"), thatchLight, { edgeWidth: 1.8, grain: 0.3 }));
  for (const x of [10, 26, 42, 58, 74, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 4 L${x - 2} 28`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  // Cord lashings at timber joints
  for (const x of [19.5, 91.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 35 L${x + 4} 41 M${x + 4} 35 L${x - 4} 41`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: far-bank cut-paper reeds and sedge
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[60, 0.85], [108, 1.05], [218, 0.9], [286, 1.1]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 142 - 26 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 144 Q${bx + k * 3} ${142 - 14 * s} ${tx} ${ty} Q${bx + k * 3 + 2.5} ${142 - 13 * s} ${bx + 2} 144 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.2, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 4: rammed-earth terrace & bank pebbles
  const earthTerrace = h(doc, "g", { class: "bg-layer", "data-layer": "earth-terrace", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthShade = shade(EARTH.ochre, -0.18);
  const stoneColor = "#9d8c73";
  earthTerrace.appendChild(piece(pathBuild(doc, "M-8 134 L180 134 Q176 154 178 168 L-8 168 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthTerrace.appendChild(piece(pathBuild(doc, "M-8 148 L177 148 Q170 194 192 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthTerrace.appendChild(h(doc, "path", { d: "M8 176 Q74 172 138 178 M16 202 Q88 198 158 204", stroke: earthShade, "stroke-width": "1.2", fill: "none", opacity: "0.5" }));
  for (const [cx, cy, rx, ry] of [[162, 152, 5.5, 3.2], [169, 157, 4, 2.5], [166, 184, 5, 2.8]]) {
    earthTerrace.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.2, grain: 0.22 }));
  }
  svg.appendChild(earthTerrace);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "salt-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "salt-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .salt-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "salt-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the salt stage:
 * far/mid cut-paper river bank layers, layered great river, carved wood serving plank,
 * woven cotton mat, coiled clay beaker, pinched clay dish, wooden salt scoop, and 14 salt grains.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "salt-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs, fiberId } = paperDefs(doc, uid, { seed: 7 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "clipPath", { id: `${uid}-cupclip` }, h(doc, "path", { d: "M27 174 L73 174 L68 216 Q50 221 32 216 Z" })));

  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Far foreground layer (kept on [data-layer="far"] for parallax + existing tests)
  const far = h(doc, "g", { class: "salt-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M178 134 Q212 126 248 126 Q284 121 324 114 L324 123 Q272 130 178 140 Z"), shade(palette.moss, -0.05), { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  svg.appendChild(far);

  // Great river (right side, layered cut-paper water ribbons + flows + ripples)
  const river = h(doc, "g", { "data-part": "river" });
  river.appendChild(h(doc, "path", {
    d: `M176 138 L${SVG_W} 118 L${SVG_W} ${SVG_H} L190 ${SVG_H} Q170 190 176 138 Z`,
    fill: WATER_CLEAR,
    filter: `url(#${fiberId})`,
  }));
  river.appendChild(h(doc, "path", {
    d: `M176 138 L${SVG_W} 118 L${SVG_W} 133 L178 153 Z`,
    fill: shade(WATER_CLEAR, -0.14),
    opacity: "0.72",
  }));
  river.appendChild(h(doc, "path", {
    d: `M214 132 L${SVG_W} 123 L${SVG_W} ${SVG_H} L236 ${SVG_H} Q218 188 214 132 Z`,
    fill: shade(WATER_CLEAR, -0.1),
    opacity: "0.52",
  }));
  river.appendChild(h(doc, "path", {
    d: `M177 142 Q173 188 192 ${SVG_H} L202 ${SVG_H} Q183 188 184 142 Z`,
    fill: shade(WATER_CLEAR, 0.28),
    opacity: "0.7",
  }));
  const flow = h(doc, "g", { class: "s-flow" });
  for (const [x, y, w] of [[200, 160, 40], [250, 172, 46], [214, 196, 44], [270, 210, 40], [300, 150, 34], [236, 228, 36], [196, 138, 30]]) {
    flow.appendChild(h(doc, "path", {
      d: `M${x} ${y} q${w / 4} -5 ${w / 2} 0 t${w / 2} 0`,
      stroke: shade(WATER_CLEAR, 0.48),
      "stroke-width": "2.1",
      fill: "none",
      "stroke-linecap": "round",
    }));
  }
  river.appendChild(flow);
  const ripples = h(doc, "g", { class: "s-ripple s-flow2" });
  for (const [x, y] of [[226, 176], [262, 190], [292, 204], [238, 206], [276, 166]]) {
    ripples.appendChild(h(doc, "path", {
      d: `M${x} ${y} q12 -4 24 0`,
      stroke: PAPER.edge,
      "stroke-width": "1.7",
      fill: "none",
      "stroke-linecap": "round",
      opacity: "0.85",
    }));
  }
  river.appendChild(ripples);
  svg.appendChild(river);

  // Midground layer: cut-paper river bank edge & tufts (kept on [data-layer="mid"] for parallax + existing tests)
  const mid = h(doc, "g", { class: "salt-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(piece(pathBuild(doc, "M171 138 Q166 180 186 240 L193 240 Q174 188 179 138 Z"), shade(palette.ochre, -0.18), { shadow: false, edgeWidth: 1.5, grain: 0.28 }));
  mid.appendChild(piece(pathBuild(doc, "M162 154 L160 142 L166 150 L169 139 L171 154 Z"), palette.moss, { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  mid.appendChild(piece(pathBuild(doc, "M165 190 L163 179 L169 187 L172 177 L174 190 Z"), shade(palette.moss, -0.15), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(mid);

  // Foreground wood plank bench, woven cotton mat, and carved wooden salt scoop
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const woodScoop = mix(EARTH.straw, palette.ochre, 0.36);
  const woodBench = h(doc, "g", { class: "salt-layer", "data-layer": "wood-bench", "aria-hidden": "true" });
  woodBench.appendChild(woodPiece(rectBuild(doc, 20, 226, 10, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  woodBench.appendChild(woodPiece(rectBuild(doc, 164, 226, 10, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  woodBench.appendChild(woodPiece(rectBuild(doc, 12, 214, 170, 14, 3), woodMid, { edgeWidth: 1.8, grain: 0.36 }));
  woodBench.appendChild(woodPiece(rectBuild(doc, 12, 224, 170, 6, 2), woodLip, { shadow: false, edgeWidth: 1.3, grain: 0.3 }));
  woodBench.appendChild(h(doc, "path", {
    d: "M22 219 Q68 217 116 220 M42 222 Q104 224 166 220",
    stroke: woodDark,
    "stroke-width": "0.9",
    fill: "none",
    opacity: "0.45",
  }));
  for (const px of [25, 169]) woodBench.appendChild(h(doc, "circle", { cx: px, cy: 221, r: "1.4", fill: PAPER.ink }));
  // Woven cotton mat under the clay beaker
  woodBench.appendChild(piece(pathBuild(doc, "M22 215 L78 215 L81 224 L19 224 Z"), PAPER.cream, { edgeWidth: 1.4, grain: 0.2 }));
  woodBench.appendChild(h(doc, "path", { d: "M21 220.5 H79", stroke: EARTH.indigo, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  // Carved wooden salt scoop beside the clay dish
  woodBench.appendChild(woodPiece(pathBuild(doc, "M92 220 L114 218 L115 222 L92 223 Z"), woodScoop, { edgeWidth: 1.2, grain: 0.25 }));
  woodBench.appendChild(woodPiece(() => h(doc, "ellipse", { cx: 118, cy: 220, rx: 6, ry: 3.4 }), woodScoop, { edgeWidth: 1.2, grain: 0.25 }));
  woodBench.appendChild(h(doc, "ellipse", { cx: 118, cy: 219.6, rx: 3.8, ry: 1.8, fill: woodMid, opacity: "0.75" }));
  svg.appendChild(woodBench);

  // Clay beaker (small cup of water): foot ring, coiled clay body, clipped water, cloud, crystals, rim & handle
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.3);
  const cup = h(doc, "g", { "data-part": "cup" });
  cup.appendChild(piece(() => h(doc, "ellipse", { cx: 50, cy: 220, rx: 20, ry: 4.5 }), clayDark, { edgeWidth: 1.4, grain: 0.25 }));
  cup.appendChild(piece(pathBuild(doc, "M22 166 L78 166 L72 218 Q50 225 28 218 Z"), clayBody, { edgeWidth: 2, grain: 0.34 }));
  // Cylindrical clay shading & subtle throwing rings
  cup.appendChild(h(doc, "path", { d: "M22 166 L78 166 L72 218 Q50 225 28 218 Z", fill: `url(#${clayShadeId})` }));
  for (const y of [184, 198, 210]) {
    cup.appendChild(h(doc, "path", { d: `M${24 + (y - 166) * 0.08} ${y} Q50 ${y + 3.5} ${76 - (y - 166) * 0.08} ${y}`, stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.42" }));
  }
  const water = h(doc, "g", { "clip-path": `url(#${uid}-cupclip)` });
  water.appendChild(h(doc, "rect", { class: "s-water", "data-part": "cup-water", x: 20, y: 177, width: 60, height: 46, fill: WATER_CLEAR }));
  const cloud = h(doc, "g", { class: "s-cloud", "data-part": "cup-cloud" });
  for (const [x, y, rx, ry] of [[38, 190, 12, 7], [58, 186, 11, 6], [48, 202, 15, 8], [34, 210, 9, 5], [64, 208, 10, 6], [50, 180, 13, 3.5]]) {
    cloud.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx, ry, fill: "#f4ecd2" }));
  }
  water.appendChild(cloud);
  const crystals = h(doc, "g", { class: "s-crystal" });
  for (let i = 0; i < 9; i++) {
    crystals.appendChild(h(doc, "rect", { x: 33 + i * 4.2, y: 211 + (i % 3), width: 3.2, height: 3.2, rx: 0.7, fill: "#fffdf4", stroke: "#cfc6ac", "stroke-width": "0.4" }));
  }
  water.appendChild(crystals);
  cup.appendChild(water);
  // Clay rim & pulled handle
  cup.appendChild(h(doc, "ellipse", { cx: 50, cy: 174.5, rx: 24, ry: 3.4, fill: "none", stroke: clayDark, "stroke-width": "1.3" }));
  cup.appendChild(h(doc, "path", { d: "M24 167 Q50 170 76 167", stroke: PAPER.edge, "stroke-width": "1.2", fill: "none", opacity: "0.7" }));
  cup.appendChild(piece(pathBuild(doc, "M77 175 Q93 177 91 192 Q89 205 73 207 L74 201 Q84 200 85 191 Q86 182 77 181 Z"), clayBody, { shadow: false, edgeWidth: 1.4, grain: 0.25 }));
  svg.appendChild(cup);

  // Pinched clay dish with the single portion of salt
  const dish = h(doc, "g", { "data-part": "dish" });
  dish.appendChild(piece(
    pathBuild(doc, `M${DISH.x - 23} ${DISH.y - 4} L${DISH.x + 23} ${DISH.y - 4} Q${DISH.x + 19} ${DISH.y + 8} ${DISH.x} ${DISH.y + 8} Q${DISH.x - 19} ${DISH.y + 8} ${DISH.x - 23} ${DISH.y - 4} Z`),
    shade(clayBody, -0.08),
    { edgeWidth: 1.8, grain: 0.3 },
  ));
  dish.appendChild(h(doc, "ellipse", { cx: DISH.x, cy: DISH.y - 4, rx: 19.5, ry: 2.8, fill: shade(clayBody, -0.28), stroke: clayDark, "stroke-width": "0.8" }));
  svg.appendChild(dish);

  // 14 cut-paper salt crystals (built here, appended after puppet in mount())
  const grains = h(doc, "g", { "data-part": "grains" });
  const parts = [];
  for (let i = 0; i < GRAINS; i++) {
    const gx = h(doc, "g", { class: "s-gx", "data-grain": i });
    const gy = h(doc, "g", { class: "s-gy" });
    const p0 = grainSpots[i].pile;
    gy.appendChild(h(doc, "rect", { x: p0.x - 2, y: p0.y - 2, width: 4.2, height: 4.2, rx: 0.9, fill: "#fffdf4", stroke: "#cfc6ac", "stroke-width": "0.5" }));
    gy.appendChild(h(doc, "rect", { x: p0.x - 1.2, y: p0.y - 1.2, width: 1.6, height: 1.6, rx: 0.3, fill: "#ffffff", opacity: "0.85" }));
    gx.appendChild(gy);
    grains.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(grains);

  return { svg, far, mid, water: water.firstChild, parts, cloud, grains };
}
