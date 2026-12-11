// Original hand-made paper-cut, clay, and wood art for the saw scene (modern adaptation / illustration).
// Procedural SVG layers built with the shared view2d paper helpers. No figures are drawn, so no
// identifiable person appears at any distance; the saw panel shows a plain saw as an object mark on
// its card, never a scene of harm. Historical materials only: thatch, wood, clay, cotton, earth.
// The backdrop is decorative framing only (aria-hidden); it carries no story information, invents
// no event, and merges nothing from either witness. The two versions differ in details that are
// kept apart in the text below the stage; this picture adds no version-specific detail at all.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const CARD_W = 68;
export const CARD_H = 40;
export const SLOT_X = Object.freeze({ vede: 14, turn: 118, saw: 222 });
export const SLOT_Y = 58;
export const SLOT_W = 84;
export const SLOT_H = 88;
// Resting (tray) top-left corner of each card; a shown card sits centred in its own slot.
export const REST = Object.freeze({
  vede: Object.freeze({ x: 22, y: 186 }),
  turn: Object.freeze({ x: 126, y: 186 }),
  saw: Object.freeze({ x: 230, y: 186 }),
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
 * Populate a <svg class="saw-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (with drifting clouds and a flat sun disk), a thatch-and-timber
 * shelter eave across the top, far bank reeds in the gaps between the slots,
 * and rammed-earth ground. Decorative framing only; aria-hidden throughout.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 15 });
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
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // Sky paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 66, fill: skyTop, opacity: "0.62" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting clouds, distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 284, cy: 30, r: 12 }), sunFill, { shadow: false, edgeWidth: 1.4, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "w-drift", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[58, 24, 21, 6.5], [140, 18, 16, 5], [208, 26, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 122 Q44 84 100 110 Q146 88 198 114 L198 148 L-10 148 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M126 128 Q188 88 250 112 Q292 96 334 120 L334 148 L126 148 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: thatch eave across the top on timber posts, plain cotton cloth at the right post
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 4, 18, 7, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 309, 18, 7, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(pathBuild(doc, "M294 24 L316 24 L314 66 Q304 69 294 65 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M294 56 H315 M294 61 H314", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 20 L300 14 L272 21 L244 14 L216 20 L188 13 L160 20 L132 14 L104 21 L76 14 L48 20 L20 14 L-8 19 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L322 12 L296 7 L268 13 L240 7 L212 13 L184 7 L156 13 L128 7 L100 13 L72 7 L44 13 L16 7 L-8 12 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [12, 36, 60, 84, 108, 132, 156, 180, 204, 228, 252, 276, 300]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 13`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [7.5, 312.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 15 L${x + 4} 21 M${x + 4} 15 L${x - 4} 21`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: reed tufts on the far bank, peeking through the gaps between the panel slots
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[108, 0.95], [212, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 150 - 26 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 152 Q${bx + k * 3} ${150 - 14 * s} ${tx} ${ty} Q${bx + k * 3 + 2.2} ${150 - 13 * s} ${bx + 1.8} 152 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 4: rammed-earth ground with contour lines and smooth pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q90 136 180 140 Q260 137 332 141 L332 158 L-8 158 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 152 L332 152 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 214 332 220 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 178 Q94 174 176 180 M184 192 Q248 188 308 194", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[196, 224, 5, 2.8], [205, 228, 3.6, 2.2], [96, 226, 4.5, 2.5]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "saw-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "saw-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .saw-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "saw-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

function buildSlot(doc, piece, woodPiece, palette, clayShadeId, panel) {
  const x = SLOT_X[panel];
  const g = h(doc, "g", { class: `w-slot w-slot-${panel}`, "data-part": `slot-${panel}`, "data-drop-slot": panel });
  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.22);
  // Cream card panel with a pale cut edge, then the clay-tinted fill shown once revealed.
  g.appendChild(piece(rectBuild(doc, x, SLOT_Y, SLOT_W, SLOT_H, 8), "#fffaf0", { edgeWidth: 2, grain: 0.22 }));
  g.appendChild(h(doc, "rect", { class: "w-slot-fill", x, y: SLOT_Y, width: SLOT_W, height: SLOT_H, rx: 8, fill: palette.terracotta }));
  g.appendChild(h(doc, "rect", { class: "w-slot-fill", x, y: SLOT_Y, width: SLOT_W, height: SLOT_H, rx: 8, fill: `url(#${clayShadeId})` }));
  g.appendChild(h(doc, "rect", { x: x + 6, y: SLOT_Y + 6, width: SLOT_W - 12, height: SLOT_H - 12, rx: 6, fill: "none", stroke: shade(palette.ochre, 0.1), "stroke-width": "1.4", "stroke-dasharray": "5 5" }));
  // Thin wooden rails top and bottom, with small peg heads at the corners.
  g.appendChild(woodPiece(rectBuild(doc, x + 5, SLOT_Y + 3, SLOT_W - 10, 5, 2), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.3 }));
  g.appendChild(woodPiece(rectBuild(doc, x + 5, SLOT_Y + SLOT_H - 8, SLOT_W - 10, 5, 2), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.3 }));
  for (const [px, py] of [[x + 9, SLOT_Y + 5.5], [x + SLOT_W - 9, SLOT_Y + 5.5], [x + 9, SLOT_Y + SLOT_H - 5.5], [x + SLOT_W - 9, SLOT_Y + SLOT_H - 5.5]]) {
    g.appendChild(h(doc, "circle", { cx: px, cy: py, r: 1.8, fill: woodDark }));
  }
  return g;
}

function buildCard(doc, piece, woodPiece, palette, panel) {
  const { x, y } = REST[panel];
  const g = h(doc, "g", { class: "w-card", "data-part": `card-${panel}`, "data-drag-card": panel });
  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.22);
  g.appendChild(piece(rectBuild(doc, x, y, CARD_W, CARD_H, 7), "#fffaf0", { shadow: false, edgeWidth: 2, grain: 0.22 }));
  // A thin clay header band across the top of the card.
  g.appendChild(piece(rectBuild(doc, x + 6, y + 3.5, CARD_W - 12, 4.5, 2), palette.terracotta, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  if (panel === "vede") {
    // A plain wooden door frame and a flat sun disk: flat marks only, no figure.
    g.appendChild(woodPiece(rectBuild(doc, x + 10, y + 12, 4, 12, 1), woodDark, { shadow: false, edgeWidth: 1.1, grain: 0.25 }));
    g.appendChild(woodPiece(rectBuild(doc, x + 22, y + 12, 4, 12, 1), woodDark, { shadow: false, edgeWidth: 1.1, grain: 0.25 }));
    g.appendChild(woodPiece(rectBuild(doc, x + 9, y + 10, 18, 4, 1), woodMid, { shadow: false, edgeWidth: 1.1, grain: 0.25 }));
    g.appendChild(piece(() => h(doc, "circle", { cx: x + 50, cy: y + 16, r: 5 }), palette.straw, { shadow: false, edgeWidth: 1.3, grain: 0.18 }));
  } else if (panel === "turn") {
    // Three rising wooden step blocks: abstract marks, no figure and no scene.
    g.appendChild(woodPiece(rectBuild(doc, x + 8, y + 20, 12, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    g.appendChild(piece(rectBuild(doc, x + 22, y + 16, 12, 4, 1.5), shade(palette.moss, 0.05), { shadow: false, edgeWidth: 1.2, grain: 0.22 }));
    g.appendChild(woodPiece(rectBuild(doc, x + 36, y + 12, 14, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  } else {
    // A plain saw lying as an object mark: toothed blade and wooden handle, nothing in use.
    let teeth = "";
    for (let i = 0; i < 9; i++) teeth += " l-3.8 3.2 l0 -3.2";
    g.appendChild(piece(pathBuild(doc, `M${x + 7} ${y + 12} h34 v5${teeth} Z`), shade(palette.ochre, 0.25), { shadow: false, edgeWidth: 1.1, grain: 0.18 }));
    g.appendChild(woodPiece(rectBuild(doc, x + 43, y + 10.5, 13, 10, 3), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.3 }));
    g.appendChild(h(doc, "circle", { cx: x + 49.5, cy: y + 15.5, r: 2, fill: "#fffaf0", stroke: woodDark, "stroke-width": "1.1" }));
  }
  for (let i = 0; i < 2; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 28 + i * 7} h50`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3.4", "stroke-linecap": "round" }));
  }
  // Invisible hit area: the whole card grabs reliably, wherever inside its box the pointer lands.
  g.appendChild(h(doc, "rect", { x: x - 4, y: y - 4, width: CARD_W + 8, height: CARD_H + 8, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  return g;
}

/**
 * Build the foreground interactive/state SVG for the saw stage:
 * a wooden table (mid layer), slot contact shadows and tabletop stones (far
 * layer), a wooden resting tray, the three panel slots, and the three cards.
 * Slot and card geometry is unchanged from the previous view, so dragging,
 * drop targets and every state marker keep their exact positions.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "saw-art",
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
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 37, shade(EARTH.ochre, -0.52)));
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

  // Mid layer: the wooden tabletop the three panel slots stand on.
  const mid = h(doc, "g", { class: "saw-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(woodPiece(pathBuild(doc, "M-4 146 L324 146 L324 160 L-4 160 Z"), woodMid, { shadow: false, edgeWidth: 1.8, grain: 0.34 }));
  mid.appendChild(woodPiece(rectBuild(doc, -4, 160, 328, 14, 2), woodLip, { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  mid.appendChild(h(doc, "path", { d: "M14 153 Q90 151 166 154 M170 153 Q246 151 304 154", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [14, 306]) mid.appendChild(h(doc, "circle", { cx: px, cy: 167, r: 1.6, fill: PAPER.ink }));
  svg.appendChild(mid);

  // Far layer: soft contact shadows under the slots and two small tabletop stones.
  const far = h(doc, "g", { class: "saw-layer", "data-layer": "far", "aria-hidden": "true" });
  for (const cx of [SLOT_X.vede + SLOT_W / 2, SLOT_X.turn + SLOT_W / 2, SLOT_X.saw + SLOT_W / 2]) {
    far.appendChild(h(doc, "ellipse", { cx, cy: 149, rx: 40, ry: 4.5, fill: "rgba(58,36,14,0.22)" }));
  }
  for (const cx of [10, 310]) {
    far.appendChild(piece(() => h(doc, "ellipse", { cx, cy: 152.5, rx: 5, ry: 2.6 }), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(far);

  // The wooden tray the three cards rest on, painted behind the cards.
  const tray = h(doc, "g", { class: "saw-layer", "data-layer": "wood-tray", "data-part": "tray", "aria-hidden": "true" });
  tray.appendChild(woodPiece(pathBuild(doc, "M8 178 L312 178 L305 196 L15 196 Z"), mix(palette.ochre, palette.terracotta, 0.14), { edgeWidth: 1.8, grain: 0.34 }));
  tray.appendChild(woodPiece(pathBuild(doc, "M15 196 L305 196 L302 202 L18 202 Z"), woodLip, { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  tray.appendChild(h(doc, "path", { d: "M22 187 Q90 185 158 187 M170 187 Q240 185 296 187", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [24, 296]) tray.appendChild(h(doc, "circle", { cx: px, cy: 187, r: 1.4, fill: PAPER.ink }));
  svg.appendChild(tray);

  const slots = {};
  for (const panel of ["vede", "turn", "saw"]) {
    slots[panel] = buildSlot(doc, piece, woodPiece, palette, clayShadeId, panel);
    svg.appendChild(slots[panel]);
  }
  const cards = {
    vede: buildCard(doc, piece, woodPiece, palette, "vede"),
    turn: buildCard(doc, piece, woodPiece, palette, "turn"),
    saw: buildCard(doc, piece, woodPiece, palette, "saw"),
  };
  svg.appendChild(cards.vede);
  svg.appendChild(cards.turn);
  svg.appendChild(cards.saw);

  return { svg, far, mid, tray, cards, slots };
}
