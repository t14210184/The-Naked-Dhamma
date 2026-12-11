// Original hand-made paper-cut, clay, and wood art for 法施與止息 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no figures,
// no faces). The picture shows only the modern model the scene text already names: a comparison
// board with 5 rows x 2 separated columns, a card pool holding ten blank small cards, and the
// tabletop the model sits on. Blank chips carry no words, so the two traditions are never merged
// into one line and no state is hidden: the real board below stays authoritative, these chips
// only mirror placed / in-pool state. Historical materials only: wood, clay, cotton, paper, earth.
// Pure DOM/string builders; no clock, no randomness, no network.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;

// Board slots: 2 columns (one per tradition, always separate cells) x 5 rows (one per point).
// Card order follows CARD_IDS: each point contributes its Pali card then its Sanskrit card.
export const BOARD = Object.freeze({ x: 142, y: 28, w: 170, h: 184 });
export const SLOT_W = 67;
export const SLOT_H = 24;
export const TRAY = Object.freeze({ x: 14, y: 58, w: 122, h: 158 });

export const chipSpots = Object.freeze(Array.from({ length: 10 }, (_, i) => {
  const row = Math.floor(i / 2);
  const col = i % 2;
  return Object.freeze({
    pool: Object.freeze({ x: 50 + col * 50, y: 88 + row * 25 }),
    slot: Object.freeze({ x: 189 + col * 75, y: 60 + row * 30 }),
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
 * Populate a <svg class="dhamma-gift-bg"> backdrop with cut-paper tabletop depth planes:
 * spare blank paper sheets, a woven cotton mat, and the front edge of the wooden table.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 29, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 37, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const sheetMain = "#efdcae";
  const sheetTop = "#f4e6bf";
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);
  const woodMid = shade(EARTH.ochre, -0.24);
  const woodDark = shade(EARTH.ochre, -0.38);

  // Fixed paper sheet behind everything (the model's tabletop paper)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: sheetMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 56, fill: sheetTop, opacity: "0.65" }));
  svg.appendChild(h(doc, "path", { d: "M-8 118 Q160 112 328 120", stroke: shade(EARTH.ochre, -0.3), "stroke-width": "1", fill: "none", opacity: "0.3" }));

  // Layer 1: a small stack of spare blank paper sheets at the top-left corner of the tabletop
  const spareSheets = h(doc, "g", { class: "bg-layer", "data-layer": "spare-sheets", "aria-hidden": "true" });
  spareSheets.appendChild(piece(rectBuild(doc, 10, 8, 56, 38, 3), PAPER.cream, { edgeWidth: 1.5, grain: 0.22 }));
  spareSheets.appendChild(piece(rectBuild(doc, 16, 14, 56, 38, 3), "#fffaf0", { shadow: false, edgeWidth: 1.5, grain: 0.18 }));
  spareSheets.appendChild(h(doc, "path", { d: "M24 26 H62 M24 34 H58 M24 42 H64", stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1.1", fill: "none", opacity: "0.45" }));
  svg.appendChild(spareSheets);

  // Layer 2: woven cotton mat under the tray and the board
  const cottonMat = h(doc, "g", { class: "bg-layer", "data-layer": "cotton-mat", "aria-hidden": "true" });
  cottonMat.appendChild(piece(pathBuild(doc, "M-8 196 Q160 186 328 198 L328 248 L-8 248 Z"), cottonCloth, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  cottonMat.appendChild(h(doc, "path", { d: "M-8 210 Q160 202 328 212 M-8 224 Q160 218 328 226", stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.6" }));
  cottonMat.appendChild(h(doc, "path", { d: "M8 202 L20 202 M40 200 L52 200 M300 204 L312 204", stroke: EARTH.terracotta, "stroke-width": "1.4", "stroke-linecap": "round", opacity: "0.7" }));
  svg.appendChild(cottonMat);

  // Layer 3: front edge of the carved wooden table the model sits on (grain + knots)
  const woodTable = h(doc, "g", { class: "bg-layer", "data-layer": "wood-table", "aria-hidden": "true" });
  woodTable.appendChild(woodPiece(pathBuild(doc, "M-8 230 L328 230 L328 248 L-8 248 Z"), woodMid, { shadow: false, edgeWidth: 1.6, grain: 0.34 }));
  woodTable.appendChild(h(doc, "path", { d: "M-8 234 Q120 232 328 235", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.5" }));
  for (const cx of [36, 286]) woodTable.appendChild(h(doc, "circle", { cx, cy: 239, r: "1.6", fill: PAPER.ink }));
  svg.appendChild(woodTable);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "dhamma-gift-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "dhamma-gift-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .dhamma-gift-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "dhamma-gift-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground state SVG for the dhamma-gift stage:
 * a carved wooden comparison board (5 rows x 2 separated columns of inset slots),
 * a terracotta clay card-pool tray holding ten blank cut-paper chips, and the chips
 * themselves, which the view slides between pool and slot as cards are placed/retried.
 */
export function buildStageArt(doc, uid, stageLabel) {
  const svg = h(doc, "svg", {
    class: "dhamma-gift-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 8 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 41, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 43, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  const woodFrame = shade(EARTH.ochre, -0.18);
  const woodLip = shade(EARTH.ochre, -0.32);
  const woodDark = shade(EARTH.ochre, -0.42);
  const boardFace = mix(EARTH.ochre, EARTH.straw, 0.38);
  const clayBody = EARTH.terracotta;
  const clayDark = shade(clayBody, -0.3);
  const clayWell = shade(clayBody, -0.16);

  // Far layer: soft shadows / back plies behind board and tray (parallax depth)
  const far = h(doc, "g", { class: "dhamma-gift-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(h(doc, "rect", { transform: "translate(2 3)", x: BOARD.x, y: BOARD.y, width: BOARD.w, height: BOARD.h, rx: 6, fill: PAPER.shadow }));
  far.appendChild(h(doc, "ellipse", { cx: TRAY.x + TRAY.w / 2, cy: TRAY.y + TRAY.h + 3, rx: TRAY.w / 2 - 2, ry: 6, fill: PAPER.shadow }));
  svg.appendChild(far);

  // The wooden comparison board: frame, face, ten inset slots in two separated columns
  const board = h(doc, "g", { "data-part": "board", "aria-hidden": "true" });
  board.appendChild(woodPiece(rectBuild(doc, BOARD.x, BOARD.y, BOARD.w, BOARD.h, 6), woodFrame, { edgeWidth: 2, grain: 0.34 }));
  board.appendChild(piece(rectBuild(doc, BOARD.x + 10, BOARD.y + 16, BOARD.w - 20, BOARD.h - 32, 4), boardFace, { shadow: false, edgeWidth: 1.6, grain: 0.26 }));
  for (let i = 0; i < 10; i++) {
    const s = chipSpots[i].slot;
    const sx = s.x - SLOT_W / 2, sy = s.y - SLOT_H / 2;
    board.appendChild(h(doc, "rect", {
      x: fmt(sx), y: fmt(sy), width: fmt(SLOT_W), height: fmt(SLOT_H), rx: 4,
      fill: shade(boardFace, -0.28), "fill-opacity": "0.55", stroke: PAPER.edge, "stroke-width": "1.4", "stroke-dasharray": "5 4",
    }));
  }
  // Central divider: the two columns stay separate cells, never one merged cell
  board.appendChild(h(doc, "rect", { x: BOARD.x + 84, y: BOARD.y + 16, width: 3, height: BOARD.h - 32, fill: woodDark, opacity: "0.85" }));
  for (const [cx, cy] of [[BOARD.x + 7, BOARD.y + 7], [BOARD.x + BOARD.w - 7, BOARD.y + 7], [BOARD.x + 7, BOARD.y + BOARD.h - 7], [BOARD.x + BOARD.w - 7, BOARD.y + BOARD.h - 7]]) {
    board.appendChild(h(doc, "circle", { cx, cy, r: "1.6", fill: PAPER.ink }));
  }
  svg.appendChild(board);

  // The terracotta clay card-pool tray: outer wall, shaded well, throwing rings
  const tray = h(doc, "g", { "data-part": "tray", "aria-hidden": "true" });
  tray.appendChild(piece(rectBuild(doc, TRAY.x, TRAY.y, TRAY.w, TRAY.h, 8), clayBody, { edgeWidth: 2, grain: 0.32 }));
  tray.appendChild(h(doc, "rect", { x: TRAY.x, y: TRAY.y, width: TRAY.w, height: TRAY.h, rx: 8, fill: `url(#${clayShadeId})` }));
  tray.appendChild(piece(rectBuild(doc, TRAY.x + 10, TRAY.y + 18, TRAY.w - 20, TRAY.h - 36, 5), clayWell, { shadow: false, edgeWidth: 1.6, grain: 0.26 }));
  for (const ry of [TRAY.y + 44, TRAY.y + 96, TRAY.y + 138]) {
    tray.appendChild(h(doc, "path", { d: `M${TRAY.x + 14} ${ry} Q${TRAY.x + TRAY.w / 2} ${ry + 4} ${TRAY.x + TRAY.w - 14} ${ry}`, stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.4" }));
  }
  svg.appendChild(tray);

  // Mid layer: front faces of the furniture (board bottom lip, tray front wall)
  const mid = h(doc, "g", { class: "dhamma-gift-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(woodPiece(rectBuild(doc, BOARD.x, BOARD.y + BOARD.h - 14, BOARD.w, 14, 5), woodLip, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  mid.appendChild(piece(pathBuild(doc, `M${TRAY.x} ${TRAY.y + TRAY.h - 18} L${TRAY.x + TRAY.w} ${TRAY.y + TRAY.h - 18} L${TRAY.x + TRAY.w} ${TRAY.y + TRAY.h} Q${TRAY.x + TRAY.w / 2} ${TRAY.y + TRAY.h + 5} ${TRAY.x} ${TRAY.y + TRAY.h} Z`), shade(clayBody, -0.12), { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  mid.appendChild(h(doc, "path", { d: `M${TRAY.x + 8} ${TRAY.y + TRAY.h - 8} Q${TRAY.x + TRAY.w / 2} ${TRAY.y + TRAY.h - 4} ${TRAY.x + TRAY.w - 8} ${TRAY.y + TRAY.h - 8}`, stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  svg.appendChild(mid);

  // Ten blank cut-paper chips, drawn at their pool centres; the view slides each
  // chip to its board slot (or back) with the x/y split the shared helpers expect.
  const chips = h(doc, "g", { "data-part": "chips", "aria-hidden": "true" });
  const parts = [];
  for (let i = 0; i < 10; i++) {
    const p = chipSpots[i];
    const gx = h(doc, "g", { class: "dg-chipx", "data-chip": i });
    const gy = h(doc, "g", { class: "dg-chipy" });
    gy.appendChild(piece(rectBuild(doc, p.pool.x - 23, p.pool.y - 10, 46, 20, 3), "#fffaf0", { edgeWidth: 1.5, grain: 0.22 }));
    gy.appendChild(h(doc, "path", {
      d: `M${p.pool.x - 15} ${p.pool.y - 3} H${p.pool.x + 15} M${p.pool.x - 15} ${p.pool.y + 3} H${p.pool.x + 9}`,
      stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1.2", fill: "none", opacity: "0.5", "stroke-linecap": "round",
    }));
    gx.appendChild(gy);
    chips.appendChild(gx);
    parts.push({ gx, gy, pool: p.pool, slot: p.slot });
  }
  svg.appendChild(chips);

  return { svg, far, mid, parts, chips };
}
