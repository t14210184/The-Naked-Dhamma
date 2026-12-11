// Original paper-cut, clay, and wood art for 五類觀察窗 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no people,
// historical materials only: wood, clay, cotton, paper). The picture shows only the modern model the
// scene itself describes: a wooden board, five blank tile slabs on it, and one timber observation
// window. The slab in front moves into the window, exactly as the real tile buttons below it do.
// Pure DOM/string builders; no clock, no randomness. Decorative only: every group is aria-hidden
// and the art carries no text; all state stays in the real buttons, captions, and lists in the view.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 210;
export const TILE_W = 26;
export const TILE_H = 34;
// Where the five miniature tile slabs rest on the board (aggregate order, left to right).
export const TILE_BOARD = Object.freeze([
  Object.freeze({ id: "form", x: 30, y: 116 }),
  Object.freeze({ id: "feeling", x: 62, y: 114 }),
  Object.freeze({ id: "perception", x: 94, y: 116 }),
  Object.freeze({ id: "formation", x: 126, y: 114 }),
  Object.freeze({ id: "consciousness", x: 158, y: 116 }),
]);
// Where the front slab sits inside the observation window (its top-left corner).
export const WINDOW_TILE = Object.freeze({ x: 242, y: 92 });
export const miniDelta = (spot) => Object.freeze({
  dx: WINDOW_TILE.x - spot.x,
  dy: WINDOW_TILE.y - spot.y,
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
 * Populate a <svg class="anatta-bg"> backdrop with 4 cut-paper depth planes, all of them material
 * layers of the display itself: stacked paper sheets, aged wood planks, a rammed clay ledge,
 * and a woven cotton runner the board and window stand on.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 4 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 19, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const paperBack = mix(PAPER.cream, EARTH.straw, 0.18);
  const paperSheet = shade(paperBack, -0.07);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.22);
  const woodLight = mix(EARTH.straw, EARTH.ochre, 0.3);
  const clayTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const clayBase = mix(EARTH.ochre, EARTH.terracotta, 0.25);
  const clayDeep = shade(EARTH.ochre, -0.16);
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);
  const stoneColor = "#9d8c73";

  // Base paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: paperBack, filter: `url(#${fiberId})` }));

  // Layer 1: stacked backing paper sheets, cut edges showing
  const paperBackLayer = h(doc, "g", { class: "bg-layer", "data-layer": "paper-back", "aria-hidden": "true" });
  paperBackLayer.appendChild(piece(pathBuild(doc, "M-8 -8 L276 -8 L268 44 L-8 52 Z"), paperSheet, { shadow: false, edgeWidth: 1.8, grain: 0.22 }));
  paperBackLayer.appendChild(piece(pathBuild(doc, "M-8 -8 L238 -8 L232 30 L-8 36 Z"), mix(paperBack, PAPER.edge, 0.4), { shadow: false, edgeWidth: 1.6, grain: 0.2 }));
  paperBackLayer.appendChild(h(doc, "path", { d: "M-4 24 Q120 20 250 26 M-4 40 Q110 44 252 38", stroke: shade(EARTH.ochre, -0.28), "stroke-width": "1", fill: "none", opacity: "0.4" }));
  svg.appendChild(paperBackLayer);

  // Layer 2: aged horizontal wood planks the model board rests against
  const woodPlanks = h(doc, "g", { class: "bg-layer", "data-layer": "wood-planks", "aria-hidden": "true" });
  woodPlanks.appendChild(piece(rectBuild(doc, -8, 36, SVG_W + 16, 44, 2), woodLight, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  woodPlanks.appendChild(piece(rectBuild(doc, -8, 80, SVG_W + 16, 44, 2), woodMid, { shadow: false, edgeWidth: 1.8, grain: 0.3 }));
  woodPlanks.appendChild(piece(rectBuild(doc, -8, 124, SVG_W + 16, 44, 2), shade(EARTH.ochre, -0.12), { shadow: false, edgeWidth: 1.8, grain: 0.3 }));
  for (const y of [52, 96, 140]) {
    woodPlanks.appendChild(h(doc, "path", { d: `M6 ${y} Q90 ${y - 3} 176 ${y + 1} T318 ${y - 1}`, stroke: woodDark, "stroke-width": "1", fill: "none", opacity: "0.45" }));
  }
  for (const y of [80, 124]) {
    woodPlanks.appendChild(h(doc, "path", { d: `M-8 ${y} L${SVG_W + 8} ${y}`, stroke: woodDark, "stroke-width": "1.6", fill: "none", opacity: "0.6" }));
  }
  for (const [cx, cy] of [[12, 84], [308, 84], [12, 128], [308, 128]]) {
    woodPlanks.appendChild(h(doc, "circle", { cx, cy, r: "1.5", fill: PAPER.ink, opacity: "0.65" }));
  }
  svg.appendChild(woodPlanks);

  // Layer 3: rammed clay ledge along the bottom, with bank pebbles
  const clayLedge = h(doc, "g", { class: "bg-layer", "data-layer": "clay-ledge", "aria-hidden": "true" });
  clayLedge.appendChild(piece(pathBuild(doc, `M-8 164 L${SVG_W + 8} 164 L${SVG_W + 8} 182 L-8 182 Z`), clayTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  clayLedge.appendChild(piece(pathBuild(doc, `M-8 178 L${SVG_W + 8} 178 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), clayBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  clayLedge.appendChild(piece(pathBuild(doc, `M-8 198 L${SVG_W + 8} 198 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), clayDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  clayLedge.appendChild(h(doc, "path", { d: "M10 190 Q90 187 170 191 M180 192 Q250 189 308 193", stroke: shade(EARTH.ochre, -0.3), "stroke-width": "1.1", fill: "none", opacity: "0.5" }));
  for (const [cx, cy, rx, ry] of [[18, 186, 5, 2.8], [302, 188, 4.4, 2.5], [150, 204, 5, 2.6]]) {
    clayLedge.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.2, grain: 0.22 }));
  }
  svg.appendChild(clayLedge);

  // Layer 4: woven plain cotton runner laid over the ledge under board and window
  const cottonRunner = h(doc, "g", { class: "bg-layer", "data-layer": "cotton-runner", "aria-hidden": "true" });
  cottonRunner.appendChild(piece(pathBuild(doc, "M6 174 L314 174 L322 196 L-2 196 Z"), PAPER.cream, { shadow: false, edgeWidth: 1.6, grain: 0.2 }));
  cottonRunner.appendChild(h(doc, "path", { d: "M2 183 L318 183 M-1 189.5 L321 189.5", stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  svg.appendChild(cottonRunner);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "anatta-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "anatta-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .anatta-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "anatta-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground stage SVG for the anatta stage: a far back-rail and splayed board feet,
 * the wooden board with its recessed inner panel, the timber observation window with a paper
 * shutter behind the opening, five blank miniature tile slabs (the front one slides into the
 * window), and a front lip plank along the bases. Decorative only (aria-hidden, no text).
 */
export function buildStageArt(doc, uid, palette) {
  const svg = h(doc, "svg", {
    class: "anatta-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid meet",
  });

  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 23, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 29, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.2);
  const woodLight = mix(EARTH.straw, EARTH.ochre, 0.3);
  const clayBody = palette.terracotta;
  const clayDark = shade(clayBody, -0.3);

  // Far layer: the board's back rail peeking above it and splayed feet tips below it
  const far = h(doc, "g", { class: "anatta-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(woodPiece(rectBuild(doc, 12, 52, 184, 10, 3), woodDark, { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  far.appendChild(woodPiece(pathBuild(doc, "M10 192 L27 192 L41 152 L29 148 Z"), woodMid, { shadow: false, edgeWidth: 1.5, grain: 0.28 }));
  far.appendChild(woodPiece(pathBuild(doc, "M165 192 L182 192 L172 150 L162 154 Z"), woodMid, { shadow: false, edgeWidth: 1.5, grain: 0.28 }));
  far.appendChild(woodPiece(pathBuild(doc, "M282 190 L298 190 L292 158 L284 160 Z"), woodDark, { shadow: false, edgeWidth: 1.4, grain: 0.26 }));
  svg.appendChild(far);

  // The wooden board: vertical planks, a recessed inner panel the slabs rest in, pegged corners
  const board = h(doc, "g", { "data-part": "board", "aria-hidden": "true" });
  board.appendChild(woodPiece(rectBuild(doc, 16, 60, 176, 118, 6), woodMid, { edgeWidth: 2, grain: 0.34 }));
  board.appendChild(piece(rectBuild(doc, 24, 68, 160, 102, 4), mix(woodLight, PAPER.cream, 0.35), { shadow: false, edgeWidth: 1.4, grain: 0.22 }));
  for (const x of [74, 118, 162]) {
    board.appendChild(h(doc, "path", { d: `M${x} 66 L${x} 172`, stroke: woodDark, "stroke-width": "1.3", fill: "none", opacity: "0.45" }));
  }
  for (const x of [46, 104, 146]) {
    board.appendChild(h(doc, "path", { d: `M${x} 72 Q${x + 4} 108 ${x - 2} 142 Q${x + 3} 158 ${x} 166`, stroke: woodDark, "stroke-width": "1", fill: "none", opacity: "0.35" }));
  }
  board.appendChild(woodPiece(rectBuild(doc, 16, 166, 176, 12, 3), woodDark, { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  for (const [cx, cy] of [[25, 69], [183, 69], [25, 169], [183, 169]]) {
    board.appendChild(h(doc, "circle", { cx, cy, r: "2", fill: PAPER.ink, opacity: "0.7" }));
  }
  svg.appendChild(board);

  // The observation window: pale paper inside, a folded paper shutter, timber frame over both
  const windowGroup = h(doc, "g", { "data-part": "window-frame", "aria-hidden": "true" });
  windowGroup.appendChild(h(doc, "rect", { x: 216, y: 51, width: 78, height: 121, fill: "#f7ecd2", filter: `url(#${fiberId})` }));
  const shutter = h(doc, "g", { class: "a-shutter", "data-part": "window-shutter", "aria-hidden": "true" });
  const curtain = h(doc, "g", { class: "a-curtain", "aria-hidden": "true" });
  curtain.appendChild(piece(rectBuild(doc, 210, 53, 90, 117, 2), PAPER.cream, { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
  for (const x of [232, 252, 272]) {
    curtain.appendChild(h(doc, "path", { d: `M${x} 55 L${x} 168`, stroke: shade(PAPER.cream, -0.2), "stroke-width": "1.6", fill: "none", opacity: "0.6" }));
  }
  shutter.appendChild(curtain);
  windowGroup.appendChild(shutter);
  windowGroup.appendChild(woodPiece(rectBuild(doc, 206, 48, 10, 130, 2), woodDark, { edgeWidth: 1.6, grain: 0.3 }));
  windowGroup.appendChild(woodPiece(rectBuild(doc, 294, 48, 10, 130, 2), woodDark, { edgeWidth: 1.6, grain: 0.3 }));
  windowGroup.appendChild(woodPiece(rectBuild(doc, 202, 40, 106, 11, 3), woodMid, { edgeWidth: 1.8, grain: 0.32 }));
  windowGroup.appendChild(woodPiece(rectBuild(doc, 200, 172, 110, 10, 3), woodDark, { edgeWidth: 1.6, grain: 0.3 }));
  windowGroup.appendChild(h(doc, "path", {
    d: "M208 160 Q255 157 302 160", stroke: woodDark, "stroke-width": "1", fill: "none", opacity: "0.45",
  }));
  for (const [cx, cy] of [[211, 52], [299, 52], [211, 174], [299, 174]]) {
    windowGroup.appendChild(h(doc, "circle", { cx, cy, r: "1.8", fill: PAPER.ink, opacity: "0.7" }));
  }
  for (const [x, y] of [[205, 43], [295, 43]]) {
    windowGroup.appendChild(h(doc, "path", { d: `M${x - 4} ${y} L${x + 4} ${y + 8} M${x + 4} ${y} L${x - 4} ${y + 8}`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(windowGroup);

  // Midground layer: clay feet blocks the board and window stand on, with throwing rings
  const mid = h(doc, "g", { class: "anatta-layer", "data-layer": "mid", "aria-hidden": "true" });
  for (const [x, y, w] of [[30, 176, 34], [150, 176, 34], [222, 179, 30], [262, 179, 30]]) {
    mid.appendChild(piece(rectBuild(doc, x, y, w, 12, 3), clayBody, { edgeWidth: 1.6, grain: 0.3 }));
    mid.appendChild(h(doc, "path", { d: `M${x + 3} ${y + 6} Q${x + w / 2} ${y + 8} ${x + w - 3} ${y + 6}`, stroke: clayDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  }
  svg.appendChild(mid);

  // Five blank miniature tile slabs resting on the board (moved by the view, like their buttons)
  const tones = [
    mix(EARTH.straw, EARTH.ochre, 0.3),
    mix(clayBody, PAPER.cream, 0.22),
    PAPER.cream,
    mix(EARTH.ochre, PAPER.cream, 0.18),
    mix(EARTH.straw, clayBody, 0.2),
  ];
  const tilts = [-2, 1.5, -1, 2, -1.5];
  const minis = h(doc, "g", { "data-part": "minis", "aria-hidden": "true" });
  const miniParts = [];
  TILE_BOARD.forEach((spot, i) => {
    const cx = spot.x + TILE_W / 2;
    const cy = spot.y + TILE_H / 2;
    const outer = h(doc, "g", {
      class: "a-mini", "data-mini-tile": spot.id, "data-part": "mini-tile", "aria-hidden": "true",
    });
    const inner = h(doc, "g", { transform: `rotate(${tilts[i]} ${fmt(cx)} ${fmt(cy)})`, "aria-hidden": "true" });
    inner.appendChild(piece(rectBuild(doc, spot.x, spot.y, TILE_W, TILE_H, 4), tones[i], { edgeWidth: 1.6, grain: 0.25 }));
    inner.appendChild(h(doc, "rect", {
      x: fmt(spot.x), y: fmt(spot.y), width: fmt(TILE_W), height: fmt(TILE_H), rx: "4", fill: `url(#${clayShadeId})`,
    }));
    inner.appendChild(h(doc, "circle", { cx: fmt(cx), cy: fmt(cy), r: "2.2", fill: shade(tones[i], -0.45), opacity: "0.55" }));
    inner.appendChild(h(doc, "path", {
      d: `M${spot.x + 3} ${spot.y + 4} L${spot.x + TILE_W - 3} ${spot.y + 4}`,
      stroke: PAPER.edge, "stroke-width": "1.4", fill: "none", opacity: "0.8",
    }));
    outer.appendChild(inner);
    minis.appendChild(outer);
    miniParts.push({ id: spot.id, node: outer, x: spot.x, y: spot.y });
  });
  svg.appendChild(minis);

  // Front layer: lip planks along the bases, drawn over the feet for a standing-on look
  const front = h(doc, "g", { class: "anatta-layer", "data-layer": "front", "aria-hidden": "true" });
  front.appendChild(woodPiece(rectBuild(doc, 12, 172, 184, 9, 3), shade(EARTH.ochre, -0.3), { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  front.appendChild(woodPiece(rectBuild(doc, 198, 176, 112, 8, 3), woodMid, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  front.appendChild(h(doc, "path", { d: "M20 176 Q100 174 188 176 M206 180 Q254 178 302 180", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  svg.appendChild(front);

  return { svg, far, mid, front, board, windowGroup, shutter, curtain, minis: miniParts };
}
