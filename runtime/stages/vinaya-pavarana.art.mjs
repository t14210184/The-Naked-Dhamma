// Original paper-cut wood art for 安居後的邀請 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no figures,
// historical materials only: wood, paper, clay, thatch, earth). Pure DOM/string builders; no clock, no randomness.
import { EARTH, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";
import { PANEL_IDS } from "./vinaya-pavarana.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const PANEL_W = 80;
export const PANEL_H = 56;
// Two rows of three panels on the wooden board.
export const PANEL_XS = Object.freeze([20, 120, 220]);
export const PANEL_YS = Object.freeze([36, 104]);
export const TOKEN_REST = Object.freeze({ x: 138, y: 198 });
export const TOKEN_W = 44;
export const TOKEN_H = 30;
export const SHUTTER_OPEN_DY = -48;

export function panelPos(id) {
  const i = PANEL_IDS.indexOf(id);
  const col = i % PANEL_XS.length;
  const row = Math.floor(i / PANEL_XS.length);
  return { x: PANEL_XS[col], y: PANEL_YS[row] };
}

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
 * Populate a <svg class="pavarana-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, veranda timbers, far reeds, and rammed-earth terrace.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 5 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 19, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);

  // Sky paper sheet (fixed behind parallax-free backdrop layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 60, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow) and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 272, cy: 40, r: 14 }), sunFill, { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 118 Q42 70 96 102 Q138 76 184 108 L184 138 L-10 138 Z"), shade(EARTH.moss, 0.28), { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M112 124 Q182 80 252 106 Q292 88 334 114 L334 138 L112 138 Z"), shade(EARTH.moss, 0.1), { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: veranda timber posts and beam (historical country props only)
  const veranda = h(doc, "g", { class: "bg-layer", "data-layer": "veranda-posts", "aria-hidden": "true" });
  veranda.appendChild(piece(rectBuild(doc, 10, 30, 8, 120, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  veranda.appendChild(piece(rectBuild(doc, 302, 30, 8, 120, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  veranda.appendChild(piece(rectBuild(doc, -6, 26, 332, 9, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [14, 306]) {
    veranda.appendChild(h(doc, "path", { d: `M${x} 27 L${x + 8} 34 M${x + 8} 27 L${x} 34`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(veranda);

  // Layer 3: far-bank cut-paper reeds and sedge
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[44, 0.85], [96, 1.05], [224, 0.9], [292, 1.1]]) {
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
  const earthShade = shade(EARTH.ochre, -0.18);
  const stoneColor = "#9d8c73";
  earthTerrace.appendChild(piece(pathBuild(doc, "M-8 168 L328 168 L328 248 L-8 248 Z"), EARTH.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthTerrace.appendChild(piece(pathBuild(doc, "M-8 160 L328 160 L328 176 L-8 176 Z"), earthTop, { shadow: false, edgeWidth: 1.6, grain: 0.28 }));
  earthTerrace.appendChild(h(doc, "path", { d: "M8 196 Q74 192 138 198 M16 222 Q88 218 158 224", stroke: earthShade, "stroke-width": "1.2", fill: "none", opacity: "0.5" }));
  for (const [cx, cy, rx, ry] of [[250, 186, 5.5, 3.2], [262, 192, 4, 2.5], [238, 214, 5, 2.8]]) {
    earthTerrace.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.2, grain: 0.22 }));
  }
  svg.appendChild(earthTerrace);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "pavarana-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "pavarana-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .pavarana-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "pavarana-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the pavarana stage:
 * a wooden board with six shuttered panels (two rows of three), paper slips inside,
 * and one movable paper token resting on the table below the board.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  // Decorative to assistive tech: the stage illustration (including the draggable
  // paper token) duplicates state that is already given as text by the caption,
  // the panel buttons (aria-pressed) and the readout blocks. It must not be
  // role="img" while it contains the interactive token, and its label must not
  // duplicate the caption. stageLabel is kept in the signature for callers.
  void stageLabel;
  const svg = h(doc, "svg", {
    class: "pavarana-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.2);
  const woodLip = shade(palette.ochre, -0.32);

  // Far foreground layer (kept on [data-layer="far"] for existing layer checks)
  const far = h(doc, "g", { class: "pavarana-layer vp-cloth-sway", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M-8 176 Q80 168 168 172 Q248 166 328 174 L328 184 L-8 184 Z"), shade(palette.moss, 0.08), { shadow: false, edgeWidth: 1.3, grain: 0.2 }));
  svg.appendChild(far);

  // Midground layer: the wooden panel board the six shutters hang on
  const mid = h(doc, "g", { class: "pavarana-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(woodPiece(rectBuild(doc, 10, 24, 300, 148, 4), woodMid, { edgeWidth: 2, grain: 0.34 }));
  mid.appendChild(woodPiece(rectBuild(doc, 10, 164, 300, 8, 3), woodLip, { shadow: false, edgeWidth: 1.3, grain: 0.3 }));
  for (const y of [48, 84, 128, 156]) {
    mid.appendChild(h(doc, "path", { d: `M16 ${y} H304`, stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.35" }));
  }
  for (const x of [18, 302]) {
    mid.appendChild(h(doc, "circle", { cx: x, cy: 32, r: "1.8", fill: woodDark }));
    mid.appendChild(h(doc, "circle", { cx: x, cy: 164, r: "1.8", fill: woodDark }));
  }
  svg.appendChild(mid);

  // Six panels: a paper slip behind a sliding wooden shutter, inside a frame.
  const slots = {};
  const shutters = {};
  const slips = {};
  for (const id of PANEL_IDS) {
    const { x, y } = panelPos(id);
    const slot = h(doc, "g", { class: "vp-slot", "data-part": `panel-${id}`, "data-slot": id, "aria-hidden": "true" });

    // paper slip inside the panel (revealed when the shutter lifts)
    const slip = h(doc, "g", { class: "vp-slip", "data-part": `slip-${id}`, "aria-hidden": "true" });
    slip.appendChild(piece(rectBuild(doc, x + 7, y + 7, PANEL_W - 14, PANEL_H - 14, 3), "#fffaf0", { shadow: false, edgeWidth: 1.4, grain: 0.18 }));
    for (let i = 0; i < 3; i++) {
      slip.appendChild(h(doc, "path", { d: `M${x + 16} ${y + 22 + i * 11} h${PANEL_W - 32}`, stroke: shade(palette.ochre, -0.05), "stroke-width": "3.4", "stroke-linecap": "round", opacity: "0.8" }));
    }
    slip.appendChild(h(doc, "path", { d: `M${x + 16} ${y + 13} h20`, stroke: shade(palette.moss, -0.05), "stroke-width": "3.4", "stroke-linecap": "round" }));
    slot.appendChild(slip);
    slips[id] = slip;

    // sliding wooden shutter covering the slip
    const shutter = h(doc, "g", { class: "vp-shutter", "data-part": `shutter-${id}`, "aria-hidden": "true" });
    shutter.appendChild(woodPiece(rectBuild(doc, x + 2, y + 2, PANEL_W - 4, PANEL_H - 4, 3), shade(palette.ochre, -0.08), { edgeWidth: 1.8, grain: 0.3 }));
    for (const yy of [y + 20, y + 38]) {
      shutter.appendChild(h(doc, "path", { d: `M${x + 6} ${yy} H${x + PANEL_W - 6}`, stroke: woodDark, "stroke-width": "1.2", fill: "none", opacity: "0.55" }));
    }
    shutter.appendChild(h(doc, "circle", { cx: x + PANEL_W / 2, cy: y + PANEL_H - 12, r: "3.2", fill: woodDark }));
    slot.appendChild(shutter);
    shutters[id] = shutter;

    // frame on top (the visible drop target element)
    slot.appendChild(h(doc, "rect", { x: fmt(x), y: fmt(y), width: fmt(PANEL_W), height: fmt(PANEL_H), rx: "4", fill: "none", stroke: woodDark, "stroke-width": "3" }));
    svg.appendChild(slot);
    slots[id] = slot;
  }

  // Tabletop plank under the board, and the movable paper token resting on it.
  const table = h(doc, "g", { class: "pavarana-layer", "data-layer": "table", "aria-hidden": "true" });
  table.appendChild(woodPiece(rectBuild(doc, 24, 228, 272, 10, 3), woodMid, { edgeWidth: 1.6, grain: 0.32 }));
  table.appendChild(woodPiece(rectBuild(doc, 34, 238, 10, 8, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  table.appendChild(woodPiece(rectBuild(doc, 276, 238, 10, 8, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  svg.appendChild(table);

  const token = h(doc, "g", { class: "vp-token", "data-part": "token", "data-drag-token": "1", "aria-hidden": "true" });
  token.appendChild(piece(rectBuild(doc, TOKEN_REST.x, TOKEN_REST.y, TOKEN_W, TOKEN_H, 4), "#fffaf0", { edgeWidth: 1.8, grain: 0.2 }));
  for (let i = 0; i < 2; i++) {
    token.appendChild(h(doc, "path", { d: `M${TOKEN_REST.x + 8} ${TOKEN_REST.y + 16 + i * 8} h${TOKEN_W - 16}`, stroke: shade(palette.ochre, -0.05), "stroke-width": "3", "stroke-linecap": "round", opacity: "0.8" }));
  }
  token.appendChild(h(doc, "rect", { x: TOKEN_REST.x + TOKEN_W - 14, y: TOKEN_REST.y + 4, width: "9", height: "9", rx: "1.5", fill: EARTH.terracotta, opacity: "0.9" }));
  svg.appendChild(token);

  return { svg, far, mid, slots, shutters, slips, token };
}

// (The stage paper tint is resolved by the view via paperBackground with a theme colour.)
export const SKY_TINT = "#efdcae";
