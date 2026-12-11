// Original paper-cut, clay, and wood art for 世間空 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face,
// no person at all). The picture shows only what the scene text names: six windows side by side, a cotton
// curtain in each, a cover plate before each window, and inside each window the one abstract mark the
// closing text names (a mass of colour, sound-wave lines, scent curves, taste steam, touch circles,
// thought coils). Historical materials only: wood, clay, cotton, paper. Pure DOM/string builders.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";
import { WINDOWS } from "./empty-world.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const WIN_W = 84;
export const WIN_H = 78;
export const CURTAIN_LIFT = 66;
export const WIN_POS = Object.freeze({
  eye: Object.freeze({ x: 10, y: 12 }), ear: Object.freeze({ x: 118, y: 12 }), nose: Object.freeze({ x: 226, y: 12 }),
  tongue: Object.freeze({ x: 10, y: 120 }), body: Object.freeze({ x: 118, y: 120 }), mind: Object.freeze({ x: 226, y: 120 }),
});
// Resting centre of each cover plate (used by the forgiving grab on the stage).
export const COVER_CENTRE = Object.freeze(Object.fromEntries(WINDOWS.map((s) => [s, Object.freeze({ x: WIN_POS[s].x + WIN_W / 2, y: WIN_POS[s].y + WIN_H + 12 })])));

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
const circleBuild = (doc, cx, cy, r) => () => h(doc, "circle", { cx: fmt(cx), cy: fmt(cy), r: fmt(r) });

/**
 * Populate a <svg class="empty-world-bg"> backdrop with 3 cut-paper depth planes, all pure
 * presentation furniture for the labelled six-window model (現代改編／示意, not a place):
 * a paper mounting board the six windows are set into, wooden ledge rails the cover plates
 * rest against, and the board's bottom paper trim. No landscape, building, person or prop
 * beyond the model's own board/ledges is depicted.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 14 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 29, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 37, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const skyMain = "#efdcae";
  const boardTone = mix(EARTH.ochre, PAPER.cream, 0.62);
  const seamTone = shade(EARTH.ochre, -0.18);
  const woodDark = shade(EARTH.ochre, -0.4);
  const woodMid = shade(EARTH.ochre, -0.22);
  const trimTone = mix(EARTH.ochre, EARTH.straw, 0.22);

  // Paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));

  // Layer 1: the paper mounting board the six windows are set into, with panel seams and corner pegs
  const board = h(doc, "g", { class: "bg-layer", "data-layer": "board", "aria-hidden": "true" });
  board.appendChild(piece(rectBuild(doc, 6, 4, 308, 222, 10), boardTone, { edgeWidth: 1.8, grain: 0.24 }));
  board.appendChild(h(doc, "path", { d: "M112 10 V220 M214 10 V220 M12 108 H308", stroke: seamTone, "stroke-width": "1.2", fill: "none", opacity: "0.45" }));
  for (const [cx, cy] of [[14, 12], [306, 12], [14, 218], [306, 218]]) {
    board.appendChild(h(doc, "circle", { cx, cy, r: "2", fill: woodDark }));
  }
  svg.appendChild(board);

  // Layer 2: wooden ledge rails under each row of cover plates (grain curves + peg heads)
  const ledge = h(doc, "g", { class: "bg-layer", "data-layer": "ledge", "aria-hidden": "true" });
  for (const ry of [110, 218]) {
    ledge.appendChild(woodPiece(rectBuild(doc, 16, ry, 288, 7, 3), woodMid, { edgeWidth: 1.6, grain: 0.34 }));
    ledge.appendChild(h(doc, "path", { d: `M24 ${ry + 3.5} Q160 ${ry + 1.8} 296 ${ry + 3.8}`, stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
    for (const px of [24, 160, 296]) ledge.appendChild(h(doc, "circle", { cx: px, cy: ry + 3.5, r: "1.6", fill: PAPER.ink }));
  }
  svg.appendChild(ledge);

  // Layer 3: the mounting board's bottom paper trim with one contour line
  const base = h(doc, "g", { class: "bg-layer", "data-layer": "base", "aria-hidden": "true" });
  base.appendChild(piece(pathBuild(doc, "M-8 226 L328 226 L328 248 L-8 248 Z"), trimTone, { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  base.appendChild(h(doc, "path", { d: "M12 234 Q160 231 308 235", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.5" }));
  svg.appendChild(base);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "empty-world-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "empty-world-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .empty-world-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "empty-world-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

// Abstract modern marks behind each curtain (示意 only: exactly the marks the closing text names,
// no object, person or anatomy is claimed to look like this).
function buildInterior(doc, sense, cx, cy, palette, piece) {
  const g = h(doc, "g", { "data-part": `inside-${sense}` });
  if (sense === "eye") {
    // 一團顏色: one layered mass of colour
    g.appendChild(piece(circleBuild(doc, cx, cy, 17), "#c97b4a", { edgeWidth: 1.8, grain: 0.26 }));
    g.appendChild(piece(circleBuild(doc, cx, cy, 9), "#efdcae", { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
    g.appendChild(h(doc, "path", { d: `M${cx - 13} ${cy + 6} a15 15 0 0 0 17 10`, fill: "none", stroke: shade("#c97b4a", -0.25), "stroke-width": "2", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "circle", { cx: cx + 5, cy: cy - 5, r: 3, fill: "#fffaf0" }));
  } else if (sense === "ear") {
    // 聲波的線條
    for (const r of [7, 13, 19]) g.appendChild(h(doc, "path", { d: `M${cx - r} ${cy} a${r} ${r} 0 0 1 ${2 * r} 0`, fill: "none", stroke: shade(palette.moss, -0.1), "stroke-width": "3", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "circle", { cx, cy: cy + 8, r: 4, fill: shade(palette.moss, -0.1) }));
  } else if (sense === "nose") {
    // 氣味的曲線
    for (const dx of [-8, 8]) {
      g.appendChild(h(doc, "path", { d: `M${cx + dx} ${cy - 18} q6 9 0 18 q-6 9 0 18`, fill: "none", stroke: "#9cc3c0", "stroke-width": "3", "stroke-linecap": "round" }));
    }
  } else if (sense === "tongue") {
    // 味道的熱氣: steam curls over one low paper mound (abstract mark, not an object or organ)
    g.appendChild(piece(pathBuild(doc, `M${cx - 18} ${cy + 2} a18 14 0 0 0 36 0 Z`), "#c96a5a", { edgeWidth: 1.6, grain: 0.24 }));
    for (const dx of [-9, 0, 9]) g.appendChild(h(doc, "path", { d: `M${cx + dx} ${cy - 10} q4 -6 0 -12`, fill: "none", stroke: "#9cc3c0", "stroke-width": "2.4", "stroke-linecap": "round" }));
  } else if (sense === "body") {
    // 觸感的圓圈
    for (const r of [19, 13, 7]) g.appendChild(h(doc, "circle", { cx, cy, r, fill: "none", stroke: "#c97b4a", "stroke-width": "3" }));
  } else {
    // 思緒的線圈
    for (const [dx, dy, r] of [[-11, 6, 9], [8, -8, 7], [13, 10, 5]]) g.appendChild(h(doc, "circle", { cx: cx + dx, cy: cy + dy, r, fill: "none", stroke: shade(palette.moss, -0.15), "stroke-width": "2.6" }));
    g.appendChild(h(doc, "path", { d: `M${cx - 8} ${cy + 2} q9 -7 17 -3`, fill: "none", stroke: shade(palette.moss, -0.15), "stroke-width": "2.2", "stroke-linecap": "round" }));
  }
  return g;
}

/**
 * Build the foreground interactive SVG for the empty-world stage:
 * six wooden-framed cotton-curtained windows (paper backing ply, paper interior panel,
 * painted abstract mark, pleated woven cotton curtain, carved wood frame rails with peg
 * heads and a sill), drifting dust motes, and six terracotta clay cover plates with a
 * raised knob resting before their windows. Keeps the exact [data-part] selectors,
 * window/frame geometry and cover hit areas of the base view, so button and drag
 * behaviour (curtain lift via put(), frame bounding-box drop test) are unchanged.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "empty-world-art",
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
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  for (const sense of WINDOWS) {
    const { x, y } = WIN_POS[sense];
    defs.appendChild(h(doc, "clipPath", { id: `${uid}-clip-${sense}` }, h(doc, "rect", { x: x + 5, y: y + 5, width: WIN_W - 10, height: WIN_H - 10 })));
  }
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const woodMid = shade(palette.ochre, -0.22);
  const woodDark = shade(palette.ochre, -0.4);
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // One drift element carrying the class (the motes move together); locators for .ew-drift stay unique.
  const dust = h(doc, "g", { class: "ew-drift", "data-part": "dust" });
  for (const cx of [36, 96, 160, 224, 288]) dust.appendChild(h(doc, "circle", { cx, cy: 228, r: 3, fill: "#fffaf0", opacity: "0.85" }));
  svg.appendChild(dust);

  const frames = {}, curtains = {}, covers = {};
  for (const sense of WINDOWS) {
    const { x, y } = WIN_POS[sense];
    const cx = x + WIN_W / 2, cy = y + WIN_H / 2;
    const grp = h(doc, "g", { "data-part": `window-${sense}` });
    // layered paper backing ply + interior paper panel
    grp.appendChild(piece(rectBuild(doc, x - 3, y - 3, WIN_W + 6, WIN_H + 6, 10), shade(PAPER.cream, -0.08), { edgeWidth: 1.6, grain: 0.2 }));
    grp.appendChild(piece(rectBuild(doc, x, y, WIN_W, WIN_H, 8), "#fffaf0", { shadow: false, edgeWidth: 1.4, grain: 0.18 }));
    grp.appendChild(buildInterior(doc, sense, cx, cy, palette, piece));
    // woven cotton curtain: pleated paper strips over the cloth panel, indigo stripe, stitched hem
    const curtain = h(doc, "g", { class: "ew-curtain", "data-part": `curtain-${sense}`, "clip-path": `url(#${uid}-clip-${sense})` });
    curtain.appendChild(piece(rectBuild(doc, x + 5, y + 5, WIN_W - 10, WIN_H - 10, 2), shade(palette.moss, 0.08), { shadow: false, edgeWidth: 1.4, grain: 0.3 }));
    curtain.appendChild(piece(rectBuild(doc, x + 16, y + 5, 10, WIN_H - 10, 2), shade(palette.moss, -0.1), { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    curtain.appendChild(piece(rectBuild(doc, x + 38, y + 5, 10, WIN_H - 10, 2), shade(palette.moss, 0.16), { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    curtain.appendChild(piece(rectBuild(doc, x + 60, y + 5, 10, WIN_H - 10, 2), shade(palette.moss, -0.1), { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    for (const lx of [x + 28, x + 52]) {
      curtain.appendChild(h(doc, "line", { x1: lx, y1: y + 5, x2: lx, y2: y + WIN_H - 5, stroke: shade(palette.moss, -0.18), "stroke-width": "1.6", opacity: "0.6" }));
    }
    curtain.appendChild(h(doc, "line", { x1: x + 7, y1: y + WIN_H - 17, x2: x + WIN_W - 7, y2: y + WIN_H - 17, stroke: cottonStripe, "stroke-width": "2", opacity: "0.75" }));
    curtain.appendChild(piece(rectBuild(doc, x + 5, y + WIN_H - 13, WIN_W - 10, 8, 2), shade(palette.moss, -0.12), { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    curtain.appendChild(h(doc, "path", { d: `M${x + 9} ${y + WIN_H - 9} H${x + WIN_W - 9}`, stroke: shade(palette.moss, -0.3), "stroke-width": "1.4", "stroke-dasharray": "3 3", fill: "none", opacity: "0.8" }));
    grp.appendChild(curtain);
    curtains[sense] = curtain;
    // carved wooden frame rails, peg heads and sill over the interior edge
    grp.appendChild(woodPiece(rectBuild(doc, x - 2, y - 2, WIN_W + 4, 7, 3), woodMid, { edgeWidth: 1.5, grain: 0.34 }));
    grp.appendChild(woodPiece(rectBuild(doc, x - 2, y + WIN_H - 5, WIN_W + 4, 7, 3), woodMid, { edgeWidth: 1.5, grain: 0.34 }));
    grp.appendChild(woodPiece(rectBuild(doc, x - 2, y + 5, 7, WIN_H - 10, 3), woodMid, { edgeWidth: 1.5, grain: 0.34 }));
    grp.appendChild(woodPiece(rectBuild(doc, x + WIN_W - 5, y + 5, 7, WIN_H - 10, 3), woodMid, { edgeWidth: 1.5, grain: 0.34 }));
    grp.appendChild(woodPiece(rectBuild(doc, x - 7, y + WIN_H + 2, WIN_W + 14, 6, 3), woodDark, { edgeWidth: 1.5, grain: 0.32 }));
    for (const [px, py] of [[x + 2, y + 1.5], [x + WIN_W - 2, y + 1.5], [x + 2, y + WIN_H - 1.5], [x + WIN_W - 2, y + WIN_H - 1.5]]) {
      grp.appendChild(h(doc, "circle", { cx: px, cy: py, r: "1.5", fill: PAPER.ink }));
    }
    // the visible frame element itself: the drop target, hit-tested by its own bounding box
    const frame = h(doc, "rect", { "data-part": `window-${sense}-frame`, x, y, width: WIN_W, height: WIN_H, rx: 8, fill: "none", stroke: shade(palette.ochre, -0.35), "stroke-width": "3" });
    grp.appendChild(frame);
    frames[sense] = frame;
    svg.appendChild(grp);
  }
  // the six clay cover plates resting on the ledge under their windows (draggable onto the frame above)
  const clayDark = shade(palette.terracotta, -0.3);
  for (const sense of WINDOWS) {
    const { x, y } = WIN_POS[sense];
    const tx = x + WIN_W / 2 - 17, ty = y + WIN_H + 4;
    const cover = h(doc, "g", { class: "ew-cover", "data-part": `cover-${sense}`, "data-drag-cover": sense });
    cover.appendChild(piece(rectBuild(doc, tx, ty, 34, 16, 4), palette.terracotta, { shadow: false, edgeWidth: 1.4, grain: 0.32 }));
    cover.appendChild(h(doc, "rect", { x: tx, y: ty, width: 34, height: 16, rx: "4", fill: `url(#${clayShadeId})` }));
    cover.appendChild(h(doc, "path", { d: `M${tx + 4} ${ty + 5} Q${tx + 17} ${ty + 7} ${tx + 30} ${ty + 5} M${tx + 4} ${ty + 11} Q${tx + 17} ${ty + 13} ${tx + 30} ${ty + 11}`, stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
    cover.appendChild(piece(circleBuild(doc, tx + 17, ty + 8, 4.5), shade(palette.terracotta, -0.18), { shadow: false, edgeWidth: 1.2, grain: 0.24 }));
    cover.appendChild(h(doc, "circle", { cx: tx + 15.5, cy: ty + 6.5, r: "1.4", fill: "#fffaf0", opacity: "0.9" }));
    // Invisible hit area centred on the visible plate (same centre, 50x30 vs the plate's 34x16):
    // the plate alone is an easy press to miss.
    cover.appendChild(h(doc, "rect", { x: tx - 8, y: ty - 7, width: 50, height: 30, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    svg.appendChild(cover);
    covers[sense] = cover;
  }
  return { svg, frames, curtains, covers };
}
