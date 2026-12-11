// Original hand-made paper-cut, clay, and wood art for 國王的兩問 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no figures,
// no Buddha face, historical materials only: thatch, wood, clay, cotton, earth).
// Content limit: this depicts only what king.scene.mjs already states — one table, two separate
// tracks (left and right), and two question cards resting in the middle until each is separated
// onto its own track. The two tracks are never joined and no detail from either witness version
// is pictured; background layers are material framing only, not a historical event.
// Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const CARD_W = 54;
export const CARD_H = 70;
// Resting (middle of the table) top-left corner of each card, and its x-shift once separated onto its track.
export const REST = Object.freeze({ wish: Object.freeze({ x: 118, y: 124 }), fruit: Object.freeze({ x: 148, y: 124 }) });
export const PLACED_DX = Object.freeze({ wish: -78, fruit: 78 });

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
const circleBuild = (doc, cx, cy, r) => () => h(doc, "circle", { cx, cy, r });
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", { cx, cy, rx, ry });

/**
 * Populate a <svg class="king-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, thatch-and-timber shelter eaves, far fence & reeds, and rammed-earth ground.
 * Material framing only: no person, event, dialogue or place from either witness is shown.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 17, shade(EARTH.ochre, -0.45)));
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

  // Sky paper sheet (fixed behind the depth layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 64, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow) and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(circleBuild(doc, 286, 36, 12), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 130 Q54 88 112 114 Q158 94 206 122 L206 154 L-10 154 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M118 140 Q186 98 254 124 Q292 108 334 128 L334 154 L118 154 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: thatch-and-timber shelter eaves framing the top edge (cord lashings, plain cotton cloth)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 28, 6.5, 118, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 307, 32, 6.5, 114, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 24, 336, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M16 31 L44 31 L41 78 Q28 81 16 77 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M16 68 H42 M16 73 H41", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 20 L300 15 L272 22 L244 14 L212 21 L180 14 L148 21 L116 14 L84 21 L52 15 L24 21 L-8 16 Z"), thatchDeep, { edgeWidth: 2, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 12 L298 8 L268 13 L238 7 L206 12 L174 7 L142 12 L110 7 L78 12 L46 8 L16 12 L-8 8 Z"), thatchLight, { edgeWidth: 1.8, grain: 0.3 }));
  for (const x of [20, 52, 84, 116, 148, 180, 212, 244, 276, 304]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 1 L${x - 2} 14`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [9.25, 310.25]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 24.5 L${x + 4} 30.5 M${x + 4} 24.5 L${x - 4} 30.5`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: far timber fence (right) and cut-paper reed tufts at the horizon edges
  const farFence = h(doc, "g", { class: "bg-layer", "data-layer": "far-fence", "aria-hidden": "true" });
  farFence.appendChild(piece(rectBuild(doc, 214, 132, 100, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farFence.appendChild(piece(rectBuild(doc, 214, 142, 100, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [220, 256, 292]) {
    farFence.appendChild(piece(rectBuild(doc, px, 126, 5, 26, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[28, 0.9], [188, 0.8]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 152 - 24 * s + Math.abs(k) * 3;
      farFence.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 154 Q${bx + k * 2.5} ${152 - 13 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${152 - 12 * s} ${bx + 1.8} 154 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farFence);

  // Layer 4: rammed-earth ground with contour lines and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 146 Q88 142 176 146 Q256 143 332 147 L332 168 L-8 168 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 158 L332 158 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 222 Q160 218 332 224 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 182 Q94 178 176 184 M184 196 Q248 192 308 198", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[212, 232, 5, 2.8], [221, 236, 3.6, 2.2], [96, 234, 4.5, 2.5]]) {
    earthGround.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "king-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "king-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .king-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "king-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

function buildCard(doc, piece, palette, track) {
  const { x, y } = REST[track];
  const g = h(doc, "g", { class: "k-card", "data-part": `card-${track}`, "data-drag-card": track });
  g.appendChild(piece(rectBuild(doc, x, y, CARD_W, CARD_H, 7), "#fffaf0", { shadow: false, edgeWidth: 2, rim: 0.8, grain: 0.18 }));
  for (let i = 0; i < 3; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 22 + i * 14} h36`, stroke: shade(palette.ochre, -0.1), "stroke-width": "4", "stroke-linecap": "round" }));
  }
  g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 10} h18`, stroke: shade(palette.moss, -0.05), "stroke-width": "4", "stroke-linecap": "round" }));
  return g;
}

/**
 * Build the foreground interactive/state SVG for the king stage:
 * paper rain motif, a wooden table (legs, planked front, woven cotton runner) carrying the two
 * separate wooden tracks with clay end knobs, and the two question cards resting in the middle.
 * Only the table, the two tracks and the two cards of the scene text are pictured.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "king-art",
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
  defs.appendChild(grainPattern(doc, grainId, 22, shade(EARTH.ochre, -0.45)));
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

  // Far decorative layer: reed tufts and pebbles on the earth between the hills and the table
  const far = h(doc, "g", { class: "king-layer", "data-layer": "far", "aria-hidden": "true" });
  const reedDark = shade(palette.moss, -0.22);
  for (const [x, s] of [[36, 1], [286, 0.9]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 196 - 24 * s + Math.abs(k) * 3;
      far.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 198 Q${bx + k * 3} ${196 - 13 * s} ${tx} ${ty} Q${bx + k * 3 + 2.5} ${196 - 12 * s} ${bx + 2} 198 Z`), k === 0 ? palette.moss : reedDark, { shadow: false, edgeWidth: 1.2, rim: 0.4, grain: 0.18 }));
    }
  }
  for (const [cx, cy, rx, ry] of [[84, 186, 5, 2.8], [240, 190, 4.2, 2.4]]) {
    far.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(far);

  // Rain motif (modern 示意 only: the closing image in the registry summaries)
  const rain = h(doc, "g", { class: "k-rain", "data-part": "rain", "aria-hidden": "true" });
  for (const cx of [62, 258]) {
    rain.appendChild(piece(ellipseBuild(doc, cx, 30, 34, 11), "#fffaf0", { shadow: false, edgeWidth: 1.3, rim: 0.4, grain: 0.1 }));
    rain.appendChild(piece(ellipseBuild(doc, cx - 18, 36, 20, 8), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.4, grain: 0.1 }));
    for (const lx of [cx - 22, cx - 8, cx + 6, cx + 20]) {
      rain.appendChild(h(doc, "path", { d: `M${lx} 48 l-4 12`, stroke: "#9cc3c0", "stroke-width": "2", "stroke-linecap": "round" }));
    }
  }
  svg.appendChild(rain);

  // Wooden table layer: legs, planked front face, lighter top strip, woven cotton runner.
  // The two tracks below sit on this table and are never joined to each other.
  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.22);
  const woodTop = shade(palette.ochre, 0.08);
  const woodTable = h(doc, "g", { class: "king-layer", "data-layer": "wood-table", "aria-hidden": "true" });
  woodTable.appendChild(woodPiece(rectBuild(doc, 38, 214, 11, 26, 2), woodDark, { edgeWidth: 1.5, grain: 0.3 }));
  woodTable.appendChild(woodPiece(rectBuild(doc, 271, 214, 11, 26, 2), woodDark, { edgeWidth: 1.5, grain: 0.3 }));
  woodTable.appendChild(woodPiece(pathBuild(doc, "M8 196 L312 196 L306 220 L14 220 Z"), woodMid, { edgeWidth: 2, grain: 0.34 }));
  woodTable.appendChild(woodPiece(pathBuild(doc, "M8 196 L312 196 L309 205 L11 205 Z"), woodTop, { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  woodTable.appendChild(h(doc, "path", { d: "M80 206 V218 M160 206 V218 M240 206 V218", stroke: woodDark, "stroke-width": "1.1", fill: "none", opacity: "0.5" }));
  for (const px of [26, 294]) woodTable.appendChild(h(doc, "circle", { cx: px, cy: 217.5, r: "1.6", fill: PAPER.ink }));
  woodTable.appendChild(piece(pathBuild(doc, "M18 198 L302 198 L300 204 L20 204 Z"), PAPER.cream, { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  woodTable.appendChild(h(doc, "path", { d: "M20 201.2 H300", stroke: EARTH.indigo, "stroke-width": "1.2", fill: "none", opacity: "0.65" }));
  svg.appendChild(woodTable);

  // The two tracks, side by side and never joined: wooden rail, groove, terracotta clay end knobs
  for (const [track, x] of [["wish", 14], ["fruit", 174]]) {
    const rail = h(doc, "g", { class: `k-track k-track-${track}`, "data-part": `track-${track}` });
    rail.appendChild(woodPiece(rectBuild(doc, x, 204, 132, 12, 6), woodMid, { edgeWidth: 1.4, grain: 0.3 }));
    rail.appendChild(h(doc, "path", { d: `M${x + 10} 210 h112`, stroke: shade(palette.ochre, -0.38), "stroke-width": "2.4", "stroke-linecap": "round" }));
    for (const kx of [x + 12, x + 120]) {
      rail.appendChild(piece(circleBuild(doc, kx, 210, 4), palette.terracotta, { shadow: false, edgeWidth: 1.2, rim: 0.5, grain: 0.25 }));
      rail.appendChild(h(doc, "circle", { cx: kx, cy: 210, r: 4, fill: `url(#${clayShadeId})` }));
    }
    svg.appendChild(rail);
  }

  // The two question cards, resting in the middle until separated onto their own track
  const cards = { wish: buildCard(doc, piece, palette, "wish"), fruit: buildCard(doc, piece, palette, "fruit") };
  svg.appendChild(cards.wish);
  svg.appendChild(cards.fruit);
  return { svg, cards, far, woodTable, rain };
}
