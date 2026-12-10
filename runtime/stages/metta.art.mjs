// Original hand-made paper-cut, clay, and wood art for 百鍋／三百釜與慈心 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face,
// historical materials only: thatch, wood, clay, cotton, earth). Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const GIFT_TRACK = Object.freeze({ x: 20, y: 38, w: 240, h: 26 });
export const METTA_TRACK = Object.freeze({ x: 20, y: 78, w: 240, h: 16 });
export const LOOK = Object.freeze({
  gift: Object.freeze({ x: 140, y: 51 }),
  metta: Object.freeze({ x: 44, y: 86 }),
  rest: Object.freeze({ x: 156, y: 120 }),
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

/**
 * Populate a <svg class="metta-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (with drifting clouds and flat sun), rustic thatch shelter edge,
 * far-pasture fence & reeds, and rammed-earth ground.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 5 });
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

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 282, cy: 32, r: 13 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "m-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[52, 20, 20, 6], [142, 15, 16, 5], [220, 22, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 136 Q46 92 104 120 Q154 98 206 126 L206 154 L-10 154 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M128 140 Q192 98 256 124 Q294 108 334 132 L334 154 L128 154 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber village awning framing the top-left edge (keeps tracks clear)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 20, 6.5, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 17, 108, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  // Woven plain cotton hanging cloth on the timber post (left of the comparison tracks)
  shelter.appendChild(piece(pathBuild(doc, "M-2 24 L15 24 L13 70 Q5 73 -2 69 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M-2 60 H14 M-2 65 H13", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang above y=26
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L106 -4 L100 22 L82 17 L66 23 L50 16 L34 23 L18 17 L-8 22 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L96 -4 L90 14 L74 10 L58 15 L42 10 L26 15 L10 10 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [12, 28, 44, 60, 76, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M5 17.5 L13 23.5 M13 17.5 L5 23.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: far-pasture timber fence rails & cut-paper reed tufts
  const farPasture = h(doc, "g", { class: "bg-layer", "data-layer": "far-pasture", "aria-hidden": "true" });
  farPasture.appendChild(piece(rectBuild(doc, 212, 130, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farPasture.appendChild(piece(rectBuild(doc, 212, 140, 102, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [218, 256, 294]) {
    farPasture.appendChild(piece(rectBuild(doc, px, 124, 5, 27, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 0.9], [64, 0.8], [198, 0.95], [304, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 148 - 22 * s + Math.abs(k) * 3;
      farPasture.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 150 Q${bx + k * 2.5} ${148 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${148 - 11 * s} ${bx + 1.8} 150 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farPasture);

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
export function backdropSvg({ p = "metta-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "metta-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .metta-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "metta-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

// Small cut-paper terracotta clay pot icon inside the 3-segment offering strip (illustrative mark, not a count).
function miniClayPot(doc, x, y, lidColor) {
  const g = h(doc, "g", { transform: `translate(${fmt(x)} ${fmt(y)})` });
  g.appendChild(h(doc, "path", { d: "M-7 -3 Q-8 5 0 6.5 Q8 5 7 -3 Z", fill: "#f4e4c4", stroke: "#7a4424", "stroke-width": "1.3", "stroke-linejoin": "round" }));
  g.appendChild(h(doc, "ellipse", { cx: 0, cy: -3.2, rx: 6.2, ry: 1.6, fill: "#6f3a1e" }));
  g.appendChild(h(doc, "path", { d: "M-5 -4 Q0 -7.5 5 -4 Z", fill: lidColor, stroke: "#7a4424", "stroke-width": "1" }));
  g.appendChild(h(doc, "circle", { cx: 0, cy: -7.2, r: 1.3, fill: "#b5573a" }));
  return g;
}

// Larger foreground cut-paper clay cooking pot with lid and throwing rings.
function hearthClayPot(doc, piece, clayShadeId, x, y, scale = 1) {
  const g = h(doc, "g", { transform: `translate(${fmt(x)} ${fmt(y)}) scale(${fmt(scale)})` });
  const clayBody = EARTH.terracotta;
  const clayDark = shade(EARTH.terracotta, -0.34);
  const lidTone = mix(EARTH.terracotta, PAPER.cream, 0.24);
  g.appendChild(piece(pathBuild(doc, "M-11 -4 Q-13 10 0 12.5 Q13 10 11 -4 Z"), clayBody, { edgeWidth: 1.6, grain: 0.3 }));
  g.appendChild(h(doc, "path", { d: "M-11 -4 Q-13 10 0 12.5 Q13 10 11 -4 Z", fill: `url(#${clayShadeId})` }));
  g.appendChild(h(doc, "path", { d: "M-10 3 Q0 5.5 10 3", stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  g.appendChild(h(doc, "ellipse", { cx: 0, cy: -4, rx: 9.5, ry: 2.3, fill: clayDark }));
  g.appendChild(piece(pathBuild(doc, "M-8.5 -5.2 Q0 -11.5 8.5 -5.2 Z"), lidTone, { shadow: false, edgeWidth: 1.3, grain: 0.22 }));
  g.appendChild(piece(() => h(doc, "circle", { cx: 0, cy: -10.8, r: 2.1 }), clayDark, { shadow: false, edgeWidth: 1.1, grain: 0.15 }));
  return g;
}

/**
 * Build the foreground interactive/state SVG for the metta stage:
 * far/mid cut-paper depth layers, wooden serving plank & clay cooking pots on the left,
 * cut-paper cow with clay milking vessel & cotton-sleeved milking moment on the right,
 * and the two visual comparison tracks (long 3-segment offering strip vs brief loving-kindness slice).
 */
export function buildStageArt(doc, uid, palette, stageLabel, lengthUnits) {
  const svg = h(doc, "svg", {
    class: "metta-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 9 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 27, shade(EARTH.ochre, -0.45)));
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

  // Far foreground decorative layer (kept on [data-layer="far"] for parallax + existing tests)
  const far = h(doc, "g", { class: "metta-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M16 144 L14 133 L20 140 L23 130 L25 144 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M172 145 L170 135 L176 141 L179 132 L181 145 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Midground decorative layer: wooden serving plank & woven cotton runner (left) + straw milking mat & wood stool (right)
  const mid = h(doc, "g", { class: "metta-layer", "data-layer": "mid", "aria-hidden": "true" });
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  // Left carved wooden serving plank with woven cotton cloth
  mid.appendChild(woodPiece(rectBuild(doc, 18, 218, 9, 14, 2), woodDark, { edgeWidth: 1.3, grain: 0.28 }));
  mid.appendChild(woodPiece(rectBuild(doc, 92, 218, 9, 14, 2), woodDark, { edgeWidth: 1.3, grain: 0.28 }));
  mid.appendChild(woodPiece(rectBuild(doc, 12, 208, 96, 12, 3), woodMid, { edgeWidth: 1.7, grain: 0.34 }));
  mid.appendChild(woodPiece(rectBuild(doc, 12, 217, 96, 5, 2), woodLip, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  mid.appendChild(h(doc, "path", { d: "M22 213 Q56 211 98 214", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  mid.appendChild(piece(pathBuild(doc, "M20 209 L98 209 L101 217 L17 217 Z"), PAPER.cream, { edgeWidth: 1.3, grain: 0.2 }));
  mid.appendChild(h(doc, "path", { d: "M19 213.5 H99", stroke: EARTH.indigo, "stroke-width": "1.5", fill: "none", opacity: "0.7" }));
  // Right straw pasture mat & wooden milking stool
  mid.appendChild(piece(() => h(doc, "ellipse", { cx: 256, cy: 218, rx: 46, ry: 8 }), mix(EARTH.straw, EARTH.ochre, 0.25), { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  mid.appendChild(woodPiece(rectBuild(doc, 282, 200, 4.5, 19, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.24 }));
  mid.appendChild(woodPiece(rectBuild(doc, 297, 200, 4.5, 19, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.24 }));
  mid.appendChild(woodPiece(rectBuild(doc, 277, 196, 30, 6, 2), woodMid, { edgeWidth: 1.4, grain: 0.3 }));
  svg.appendChild(mid);

  // Foreground clay cooking pots sitting on the wooden serving plank (historical props, always present)
  const hearthPots = h(doc, "g", { "data-part": "pots-hearth" });
  hearthPots.appendChild(hearthClayPot(doc, piece, clayShadeId, 34, 196, 0.94));
  hearthPots.appendChild(hearthClayPot(doc, piece, clayShadeId, 60, 195, 1.04));
  hearthPots.appendChild(hearthClayPot(doc, piece, clayShadeId, 86, 197, 0.92));
  svg.appendChild(hearthPots);

  // Visual comparison tracks (model lengths ONLY — no gauge needle, no score, no ranking)
  const giftTrack = h(doc, "g", { "data-part": "gift-track" });
  giftTrack.appendChild(h(doc, "rect", {
    x: GIFT_TRACK.x, y: GIFT_TRACK.y, width: GIFT_TRACK.w, height: GIFT_TRACK.h, rx: 10,
    fill: "rgba(250, 246, 238, 0.48)", stroke: "#7a592d", "stroke-width": "2", "stroke-dasharray": "5 4",
  }));
  svg.appendChild(giftTrack);

  const giftBar = h(doc, "g", { "data-part": "gift-bar" });
  const segs = [];
  const segFills = [shade(palette.terracotta, 0.14), palette.terracotta, shade(palette.terracotta, -0.14)];
  const lidColors = ["#fbf0d8", "#f7e7c6", "#f2dcaf"];
  for (let i = 0; i < 3; i++) {
    const g = h(doc, "g", { class: "m-seg", "data-seg": i, opacity: "0" });
    const sx = GIFT_TRACK.x + 2 + i * 80;
    const sy = GIFT_TRACK.y + 2;
    const sw = 76;
    const sh = GIFT_TRACK.h - 4;
    g.appendChild(h(doc, "rect", { x: sx, y: sy, width: sw, height: sh, rx: 8, fill: PAPER.edge }));
    g.appendChild(h(doc, "rect", { x: sx + 1, y: sy + 1, width: sw - 2, height: sh - 2, rx: 7, fill: segFills[i], stroke: shade(segFills[i], -0.32), "stroke-width": "0.8" }));
    g.appendChild(h(doc, "rect", { x: sx + 1, y: sy + 1, width: sw - 2, height: sh - 2, rx: 7, fill: `url(#${grainId})`, opacity: "0.24" }));
    for (let j = 0; j < 3; j++) g.appendChild(miniClayPot(doc, GIFT_TRACK.x + 22 + i * 80 + j * 22, GIFT_TRACK.y + GIFT_TRACK.h / 2 + 1.5, lidColors[i]));
    giftBar.appendChild(g);
    segs.push(g);
  }
  svg.appendChild(giftBar);

  const mettaTrack = h(doc, "g", { "data-part": "metta-track" });
  mettaTrack.appendChild(h(doc, "rect", {
    x: METTA_TRACK.x, y: METTA_TRACK.y, width: METTA_TRACK.w, height: METTA_TRACK.h, rx: 8,
    fill: "rgba(250, 246, 238, 0.48)", stroke: "#7a592d", "stroke-width": "2", "stroke-dasharray": "5 4",
  }));
  svg.appendChild(mettaTrack);

  const mettaBarW = Math.max(4, Math.round((lengthUnits.metta / lengthUnits.gift) * GIFT_TRACK.w));
  const mettaBar = h(doc, "rect", {
    class: "m-barfill", "data-part": "metta-bar",
    x: METTA_TRACK.x + 2, y: METTA_TRACK.y + 2, width: mettaBarW, height: METTA_TRACK.h - 4, rx: 4,
    fill: shade(palette.moss, -0.15), stroke: PAPER.edge, "stroke-width": "1", opacity: "0",
  });
  svg.appendChild(mettaBar);

  const ticks = h(doc, "g", { "data-part": "metta-ticks" });
  for (let i = 1; i < 6; i++) {
    ticks.appendChild(h(doc, "path", {
      d: `M${METTA_TRACK.x + (METTA_TRACK.w / 6) * i} ${METTA_TRACK.y + 3} L${METTA_TRACK.x + (METTA_TRACK.w / 6) * i} ${METTA_TRACK.y + METTA_TRACK.h - 3}`,
      stroke: "#7a592d", "stroke-width": "1.3", opacity: "0.55",
    }));
  }
  svg.appendChild(ticks);

  // Cow with clay milking vessel & cotton-sleeved milking moment (historical props only: wood, clay, cotton)
  const cow = h(doc, "g", { "data-part": "cow", transform: "translate(244 184)" });
  // Back legs
  cow.appendChild(piece(rectBuild(doc, -14, 7, 5.5, 19, 2.5), "#cbb890", { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  cow.appendChild(piece(rectBuild(doc, 13, 7, 5.5, 19, 2.5), "#cbb890", { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  // Tail
  cow.appendChild(h(doc, "path", { d: "M24 -2 Q31 4 28 14", stroke: "#cab790", "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }));
  cow.appendChild(h(doc, "ellipse", { cx: 28, cy: 15, rx: 2.5, ry: 3.5, fill: "#9c7442" }));
  // Cut-paper cow body
  cow.appendChild(piece(() => h(doc, "ellipse", { cx: 0, cy: 0, rx: 25, ry: 13 }), "#efe6d0", { edgeWidth: 1.8, grain: 0.22 }));
  cow.appendChild(h(doc, "circle", { cx: -7, cy: -3, r: 4.8, fill: "#b08954", opacity: "0.9" }));
  cow.appendChild(h(doc, "circle", { cx: 9, cy: 3, r: 4, fill: "#b08954", opacity: "0.9" }));
  // Front legs
  cow.appendChild(piece(rectBuild(doc, -19, 8, 5.5, 20, 2.5), "#dfd0ae", { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  cow.appendChild(piece(rectBuild(doc, 8, 8, 5.5, 20, 2.5), "#dfd0ae", { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  // Head, horn, ear, eye, muzzle
  cow.appendChild(piece(pathBuild(doc, "M-23 -13 Q-20 -20 -16 -17 Q-19 -13 -19 -10 Z"), "#d7c59c", { shadow: false, edgeWidth: 1.1, grain: 0.15 }));
  cow.appendChild(piece(() => h(doc, "ellipse", { cx: -25, cy: -6, rx: 9.5, ry: 7.5 }), "#efe6d0", { edgeWidth: 1.6, grain: 0.2 }));
  cow.appendChild(piece(() => h(doc, "ellipse", { cx: -19, cy: -9, rx: 3.6, ry: 2 }), "#e2d3b1", { shadow: false, edgeWidth: 1, grain: 0.15 }));
  cow.appendChild(h(doc, "ellipse", { cx: -30.5, cy: -4, rx: 4.2, ry: 3.2, fill: "#e4c2ab" }));
  cow.appendChild(h(doc, "circle", { cx: -26.5, cy: -7.5, r: 1.3, fill: PAPER.ink }));
  // Udder & teats
  cow.appendChild(h(doc, "ellipse", { cx: 11.5, cy: 12, rx: 6.8, ry: 4.5, fill: "#e5b8a2", stroke: "#c4927a", "stroke-width": "0.8" }));
  cow.appendChild(h(doc, "path", { d: "M9.5 15.5 V18.5 M13.5 15.5 V18.5", stroke: "#d9a28a", "stroke-width": "2.2", "stroke-linecap": "round" }));

  // Clay milking vessel on a woven straw pad (historical clay & straw, never metal)
  const milkPot = h(doc, "g", { "data-part": "milk-pot" });
  milkPot.appendChild(piece(() => h(doc, "ellipse", { cx: 13, cy: 33.5, rx: 10, ry: 2.4 }), EARTH.straw, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  milkPot.appendChild(piece(pathBuild(doc, "M5 20 L21 20 L18.5 32.5 Q13 35 7.5 32.5 Z"), palette.terracotta, { edgeWidth: 1.5, grain: 0.3 }));
  milkPot.appendChild(h(doc, "path", { d: "M5 20 L21 20 L18.5 32.5 Q13 35 7.5 32.5 Z", fill: `url(#${clayShadeId})` }));
  milkPot.appendChild(h(doc, "path", { d: "M6.2 26 Q13 28 19.8 26", stroke: shade(palette.terracotta, -0.32), "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  milkPot.appendChild(h(doc, "ellipse", { cx: 13, cy: 20, rx: 8, ry: 1.8, fill: shade(palette.terracotta, -0.32) }));
  milkPot.appendChild(h(doc, "ellipse", { "data-part": "milk-surface", cx: 13, cy: 20.1, rx: 6.1, ry: 1.2, fill: "#fbf5e6" }));
  cow.appendChild(milkPot);

  // Milking moment: cotton-sleeved arm reaching from the wooden stool to pull the teat + thin milk stream
  const milkStream = h(doc, "path", {
    class: "m-milk", "data-part": "milk-stream",
    d: "M13 17.5 L13 20.2",
    stroke: "#fffaf0", "stroke-width": "1.9", "stroke-linecap": "round",
  });
  cow.appendChild(milkStream);
  cow.appendChild(piece(pathBuild(doc, "M21 12.5 L42 13.5 L42 18.5 L20 17 Z"), PAPER.cream, { shadow: false, edgeWidth: 1.3, grain: 0.18 }));
  cow.appendChild(h(doc, "path", { d: "M35 13.5 V18.2", stroke: EARTH.indigo, "stroke-width": "1.5", opacity: "0.7" }));
  cow.appendChild(piece(() => h(doc, "circle", { cx: 17.5, cy: 15, r: 3.1 }), "#b87a4e", { shadow: false, edgeWidth: 1.1, grain: 0.15 }));
  svg.appendChild(cow);

  return { svg, far, mid, segs, mettaBar, hearthPots, milkStream };
}
