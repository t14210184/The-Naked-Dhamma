// Original hand-made paper-cut, clay, and wood art for 七百結集 (現代改編／示意).
// Depicts only the modern editorial-table metaphor the scene/registry already claim:
// a wooden table with ten spaces, one check token on a clay tray, a plain limit card
// on a wooden stand, and the figure standing beside the table. Oral recitation only:
// no books, palm-leaf manuscripts, or writing of any kind (the token and limit card
// carry no text lines). Historical materials only: thatch, wood, clay, cotton, earth.
// No identifiable Buddha face; no halos, lotus thrones, or temple architecture.
// Procedural SVG layers built with the shared view2d paper helpers (no external art).
// Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const SLOT_X = Object.freeze(Array.from({ length: 10 }, (_, i) => 76 + i * 17));
export const tokenHome = Object.freeze({ x: 160, y: 216 });
export const slotSpot = (i) => ({ x: SLOT_X[i], y: 168 });
export const LIMIT_CARD = Object.freeze({ x: 288, y: 148 });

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
 * Populate a <svg class="council700-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (flat sun, drifting clouds, layered hills), rustic thatch-and-timber
 * shelter edge with plain cotton cloth, far-edge fence & reed tufts, rammed earth.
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
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.68" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 288, cy: 36, r: 12.5 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "c7-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[64, 22, 19, 5.5], [150, 16, 15, 4.8], [224, 24, 17, 5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 130 Q48 88 108 116 Q156 94 208 122 L208 152 L-10 152 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M132 136 Q196 94 258 120 Q296 104 334 128 L334 152 L132 152 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter framing the top-left edge
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 20, 6.5, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 17, 112, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  // Woven plain cotton hanging cloth on the timber post (no writing, no pattern text)
  shelter.appendChild(piece(pathBuild(doc, "M-2 24 L15 24 L13 70 Q5 73 -2 69 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M-2 60 H14 M-2 65 H13", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang above y=26
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L112 -4 L106 22 L88 16 L70 23 L54 16 L38 23 L22 16 L6 22 L-8 18 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L102 -4 L96 14 L80 10 L64 15 L48 10 L32 15 L16 10 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [14, 30, 46, 62, 78, 94]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M5 17.5 L13 23.5 M13 17.5 L5 23.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: far-edge timber fence rails & cut-paper reed tufts
  const farEdge = h(doc, "g", { class: "bg-layer", "data-layer": "far-edge", "aria-hidden": "true" });
  farEdge.appendChild(piece(rectBuild(doc, 212, 130, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farEdge.appendChild(piece(rectBuild(doc, 212, 140, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [218, 256, 294]) {
    farEdge.appendChild(piece(rectBuild(doc, px, 124, 5, 27, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 0.9], [64, 0.8], [198, 0.95], [306, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 148 - 22 * s + Math.abs(k) * 3;
      farEdge.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 150 Q${bx + k * 2.5} ${148 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${148 - 11 * s} ${bx + 1.8} 150 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farEdge);

  // Layer 4: rammed-earth yard & contour lines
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
export function backdropSvg({ p = "council700-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "council700-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .council700-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "council700-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the council-700 stage:
 * far/mid cut-paper layers (swaying pennants, grass tufts, woven cotton mat),
 * the wooden council table with ten spaces and wood grain, a plain limit card
 * on a wooden stand (no writing), a coiled clay tray, and the wooden check token
 * (a carved circle motif only — no writing). Slots/token/table/part selectors are
 * preserved exactly so state transitions and drag remain unobstructed.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "council700-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 13 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21));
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

  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.3);

  // Far foreground layer: two small pennants that sway gently + grass tufts
  const far = h(doc, "g", { class: "council700-layer", "data-layer": "far", "aria-hidden": "true" });
  for (const [x, flip] of [[96, 1], [224, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 150, x2: x, y2: 104, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "c7-sway" });
    flag.appendChild(h(doc, "path", { d: `M${x} 104 q${20 * flip} 3 ${28 * flip} 10 q${-12 * flip} 3 ${-28 * flip} 8 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  far.appendChild(piece(pathBuild(doc, "M16 152 L14 141 L20 148 L23 138 L25 152 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M296 152 L294 142 L300 149 L303 139 L305 152 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Midground layer: woven cotton mat under the table + side stones (clear of tray/token)
  const mid = h(doc, "g", { class: "council700-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(piece(pathBuild(doc, "M38 204 L274 204 L282 218 L30 218 Z"), PAPER.cream, { edgeWidth: 1.4, grain: 0.2 }));
  mid.appendChild(h(doc, "path", { d: "M34 211 H278", stroke: EARTH.indigo, "stroke-width": "1.6", fill: "none", opacity: "0.7" }));
  for (const [cx, cy, rx, ry] of [[24, 228, 5, 2.8], [294, 230, 4.5, 2.5]]) {
    mid.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#9d8c73", { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(mid);

  // The council table: wooden plank top (wood grain + pegs), the visible drop target
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(woodPiece(pathBuild(doc, "M64 206 L74 206 L76 182 L62 182 Z"), woodDark, { edgeWidth: 1.6, grain: 0.32 }));
  table.appendChild(woodPiece(pathBuild(doc, "M216 206 L226 206 L228 182 L214 182 Z"), woodDark, { edgeWidth: 1.6, grain: 0.32 }));
  table.appendChild(woodPiece(pathBuild(doc, "M48 164 L264 164 L256 184 L56 184 Z"), woodMid, { edgeWidth: 1.8, grain: 0.36 }));
  table.appendChild(h(doc, "path", { d: "M48 164 L264 164 L262 170 L50 170 Z", fill: woodLip, opacity: "0.8" }));
  table.appendChild(h(doc, "path", { d: "M58 176 Q130 174 210 177", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [58, 254]) table.appendChild(h(doc, "circle", { cx: px, cy: 167.5, r: "1.4", fill: PAPER.ink }));
  const slots = SLOT_X.map((x, i) => {
    const slot = h(doc, "ellipse", { class: "c7-slot", "data-part": `slot-${i}`, cx: fmt(x), cy: 178, rx: 6, ry: 3.4, fill: "#fff6dd" });
    table.appendChild(slot);
    return slot;
  });
  svg.appendChild(table);

  // The limitation card, standing on a wooden stand at the right end of the table.
  // Plain card with a clay circle motif only — no writing on it.
  const limitCard = h(doc, "g", { class: "c7-limitcard", "data-part": "limit-card" });
  limitCard.appendChild(piece(pathBuild(doc, "M272 126 L304 126 L304 166 L272 166 Z"), "#fff6dd", { edgeWidth: 1.6, grain: 0.18 }));
  limitCard.appendChild(h(doc, "path", { d: "M272 126 L304 126 L304 166 L272 166 Z", fill: `url(#${clayShadeId})` }));
  limitCard.appendChild(h(doc, "path", { d: "M272 126 L304 126 L304 133 L272 133 Z", fill: clayBody, opacity: "0.85" }));
  limitCard.appendChild(h(doc, "circle", { cx: 288, cy: 148, r: 5, fill: "none", stroke: clayDark, "stroke-width": "1.6" }));
  limitCard.appendChild(h(doc, "circle", { cx: 288, cy: 148, r: 1.6, fill: clayDark }));
  limitCard.appendChild(woodPiece(pathBuild(doc, "M266 166 L310 166 L306 174 L270 174 Z"), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  svg.appendChild(limitCard);

  // Clay tray at the front edge holding the check token before the first point is checked:
  // coiled clay body with throwing rings and a rim highlight.
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(piece(() => h(doc, "ellipse", { cx: 160, cy: 232, rx: 19, ry: 2.8 }), clayDark, { edgeWidth: 1.2, grain: 0.25 }));
  tray.appendChild(piece(pathBuild(doc, "M128 220 L192 220 Q186 234 160 234 Q134 234 128 220 Z"), clayBody, { edgeWidth: 1.8, grain: 0.32 }));
  tray.appendChild(h(doc, "path", { d: "M128 220 L192 220 Q186 234 160 234 Q134 234 128 220 Z", fill: `url(#${clayShadeId})` }));
  tray.appendChild(h(doc, "path", { d: "M138 227 Q160 230 182 227", stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  tray.appendChild(h(doc, "ellipse", { cx: 160, cy: 220, rx: 32, ry: 3.4, fill: "none", stroke: clayDark, "stroke-width": "1.2" }));
  tray.appendChild(h(doc, "path", { d: "M132 221 Q160 224 188 221", stroke: PAPER.edge, "stroke-width": "1.1", fill: "none", opacity: "0.7" }));
  svg.appendChild(tray);

  // The check token (wooden peg, carved circle motif only — no writing); it travels
  // to the space of the point just checked.
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const gx = h(doc, "g", { class: "c7-tx council700-token", "data-token": 0 });
  const gy = h(doc, "g", { class: "c7-ty" });
  gy.appendChild(h(doc, "rect", { x: tokenHome.x - 16, y: tokenHome.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(h(doc, "path", { d: `M${tokenHome.x - 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y + 10} L${tokenHome.x - 11} ${tokenHome.y + 10} Z`, fill: "#fff6dd", stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.2" }));
  gy.appendChild(h(doc, "path", { d: `M${tokenHome.x - 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y + 10} L${tokenHome.x - 11} ${tokenHome.y + 10} Z`, fill: `url(#${clayShadeId})` }));
  gy.appendChild(h(doc, "circle", { cx: tokenHome.x, cy: tokenHome.y, r: 4, fill: "none", stroke: shade(palette.terracotta, -0.1), "stroke-width": "1.4" }));
  gy.appendChild(h(doc, "circle", { cx: tokenHome.x, cy: tokenHome.y, r: 1.4, fill: shade(palette.terracotta, -0.1) }));
  gx.appendChild(gy);
  tokens.appendChild(gx);
  svg.appendChild(tokens);
  return { svg, far, mid, table, limitCard, tray, tokens, parts: [{ gx, gy }], slots };
}
