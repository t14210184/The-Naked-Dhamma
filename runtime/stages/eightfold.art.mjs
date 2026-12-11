// Original hand-made paper-cut, clay, and wood art for 八張卡放在一起 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no person,
// no Buddha face; historical materials only: thatch, wood, clay, cotton, earth, paper).
// The picture shows only what the scene text names: a table, eight cards, and an empty ring
// (a modern model loop on the table). The eight tiles are equal paper cards linked to the ring
// loop by cotton thread segments ending on the loop perimeter — a web on the tabletop, with an
// empty centre and no hub, spokes, or ordering. Each tile stays separate; nothing is merged
// across witnesses (the view keeps every reading on its own witness, in words).
// Pure DOM/string builders; no clock, no randomness. Decorative only: the real card buttons,
// the ring button, and the readout below carry the state, and the view mirrors placed state
// onto the tiles with applyGame() without hiding any control.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const RING_C = Object.freeze({ x: 160, y: 164, rx: 40, ry: 17 });
// Tile centres on the tabletop (two rows of four equal cards) with a slight hand-placed turn
// per card, plus the cotton thread for the matching card: start at the tile edge, end on the
// ring loop perimeter. Index order follows the card order the view passes in (CARD_IDS).
export const TILE_SPOTS = Object.freeze([
  Object.freeze({ x: 64, y: 138, r: -3, sx: 64, sy: 149, cx: 92, cy: 157, ex: 125, ey: 156, holeY: 8 }),
  Object.freeze({ x: 116, y: 138, r: -1.5, sx: 116, sy: 149, cx: 130, cy: 152, ex: 143, ey: 149, holeY: 8 }),
  Object.freeze({ x: 204, y: 138, r: 1.5, sx: 204, sy: 149, cx: 190, cy: 152, ex: 177, ey: 149, holeY: 8 }),
  Object.freeze({ x: 256, y: 138, r: 3, sx: 256, sy: 149, cx: 226, cy: 157, ex: 195, ey: 156, holeY: 8 }),
  Object.freeze({ x: 64, y: 190, r: 2, sx: 64, sy: 179, cx: 93, cy: 171, ex: 125, ey: 172, holeY: -8 }),
  Object.freeze({ x: 116, y: 190, r: -2, sx: 116, sy: 179, cx: 130, cy: 176, ex: 143, ey: 179, holeY: -8 }),
  Object.freeze({ x: 204, y: 190, r: 1, sx: 204, sy: 179, cx: 190, cy: 176, ex: 177, ey: 179, holeY: -8 }),
  Object.freeze({ x: 256, y: 190, r: -1, sx: 256, sy: 179, cx: 226, cy: 171, ex: 195, ey: 172, holeY: -8 }),
]);
export const TILE_W = 32;
export const TILE_H = 22;
export const TILE_FACE_IDLE = "#f7ecd2";
export const TILE_FACE_ON = "#d6a393";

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
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", { cx: fmt(cx), cy: fmt(cy), rx: fmt(rx), ry: fmt(ry) });

/**
 * Populate a <svg class="eightfold-bg"> backdrop with 3 cut-paper depth planes:
 * sky-hills (flat paper sun, drifting clouds, distant moss hills), a rustic thatch-and-timber
 * shelter eave with a plain cotton cloth at the top-left, and a rammed-earth strip with
 * contour line and pebbles at the bottom corners. Decorative landscape paper only.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 17 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 43, shade(EARTH.ochre, -0.45)));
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

  // Sky paper sheet (fixed behind the parallax planes)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 64, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(ellipseBuild(doc, 284, 30, 12, 12), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "ef-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[132, 16, 19, 5.5], [205, 12, 15, 4.5], [252, 22, 17, 5]]) {
    clouds.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 128 Q50 92 108 118 Q156 96 208 124 L208 146 L-10 146 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M130 134 Q196 94 258 120 Q296 104 334 128 L334 146 L130 146 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter eave framing the top-left edge, with a plain cotton cloth
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 10, 26, 7, 118, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 22, 106, 7, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M14 29 L34 29 L32 68 Q22 71 14 67 Z"), cottonCloth, { edgeWidth: 1.5, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M14 60 H33 M14 65 H32", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L104 -4 L98 24 L82 18 L66 25 L50 17 L34 24 L18 17 L-8 22 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L94 -4 L88 15 L72 10 L56 16 L40 10 L24 15 L8 9 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [10, 26, 42, 58, 74, 88]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M9 25.5 L17 31.5 M17 25.5 L9 31.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: rammed-earth strip visible at the bottom corners, with a contour line and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 212 332 218 L332 248 L-8 248 Z"), EARTH.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 212 332 218 L332 230 Q160 224 -8 230 Z"), shade(EARTH.ochre, 0.12), { shadow: false, edgeWidth: 1.4, grain: 0.28 }));
  earthGround.appendChild(h(doc, "path", { d: "M10 238 Q60 236 128 239 M196 238 Q258 236 314 239", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.5" }));
  for (const [cx, cy, rx, ry] of [[16, 230, 5, 2.8], [306, 232, 5.5, 3], [316, 238, 3.8, 2.2]]) {
    earthGround.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "eightfold-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "eightfold-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .eightfold-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "eightfold-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground state-echo SVG for the eightfold stage:
 * a far horizon strip and a mid ground shadow (decorative depth layers kept on
 * [data-layer="far"] / [data-layer="mid"] for parallax), a carved wooden plank table with
 * grain, seams, nails and legs, a woven cotton mat on the tabletop, eight equal paper card
 * tiles with a clay tint when placed, cotton threads from each tile to the empty ring loop
 * (solid and darker when placed), and the loop itself — a flat clay-and-wood ring lying on
 * the mat with an empty centre, no hub and no spokes. There is no text in the SVG: the card
 * buttons carry every label and the readout carries the placed list. The whole svg is
 * decorative (aria-hidden); the view keeps it in step with the game via applyGame().
 */
export function buildStageArt(doc, uid, palette, stageLabel, cardIds) {
  const svg = h(doc, "svg", {
    class: "eightfold-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid meet",
  });

  const { defs } = paperDefs(doc, uid, { seed: 19 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 47, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 53, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Far foreground layer: a grass horizon strip peeking above the table back edge (parallax depth)
  const far = h(doc, "g", { class: "eightfold-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M-8 112 Q80 104 160 110 Q240 102 328 110 L328 122 L-8 122 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.4, grain: 0.22 }));
  for (const x of [214, 264, 306]) {
    far.appendChild(piece(pathBuild(doc, `M${x - 5} 114 L${x - 2} 102 L${x + 1} 110 L${x + 4} 100 L${x + 6} 114 Z`), shade(palette.moss, -0.18), { shadow: false, edgeWidth: 1.1, grain: 0.18 }));
  }
  svg.appendChild(far);

  // Midground layer: soft ground shadow under the table and two grass tufts at the bottom corners
  const mid = h(doc, "g", { class: "eightfold-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(h(doc, "ellipse", { cx: 160, cy: 231, rx: 148, ry: 8, fill: PAPER.shadow, opacity: "0.55" }));
  for (const x of [18, 302]) {
    mid.appendChild(piece(pathBuild(doc, `M${x - 6} 236 L${x - 2} 224 L${x + 2} 232 L${x + 5} 222 L${x + 7} 236 Z`), shade(palette.moss, -0.15), { shadow: false, edgeWidth: 1.1, grain: 0.18 }));
  }
  svg.appendChild(mid);

  // The wooden plank table the scene names: legs, a perspective plank top with seams and grain,
  // and a darker front face with nail heads.
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const table = h(doc, "g", { "data-part": "table", "aria-hidden": "true" });
  table.appendChild(woodPiece(rectBuild(doc, 36, 222, 11, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  table.appendChild(woodPiece(rectBuild(doc, 273, 222, 11, 16, 2), woodDark, { edgeWidth: 1.4, grain: 0.3 }));
  table.appendChild(woodPiece(pathBuild(doc, "M16 110 L304 110 L316 208 L4 208 Z"), woodMid, { edgeWidth: 1.9, grain: 0.36 }));
  table.appendChild(h(doc, "path", {
    d: "M92 110 L86 208 M160 110 L160 208 M228 110 L234 208",
    stroke: woodDark, "stroke-width": "1.2", fill: "none", opacity: "0.5",
  }));
  table.appendChild(h(doc, "path", {
    d: "M28 132 Q84 128 142 133 M196 131 Q246 128 292 133 M34 188 Q104 184 168 189 M206 187 Q252 184 298 188",
    stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.42",
  }));
  table.appendChild(woodPiece(rectBuild(doc, 4, 208, 312, 14, 2), woodLip, { edgeWidth: 1.6, grain: 0.32 }));
  table.appendChild(woodPiece(rectBuild(doc, 4, 220, 312, 5, 2), woodDark, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  for (const px of [18, 302]) table.appendChild(h(doc, "circle", { cx: px, cy: 215, r: "1.6", fill: PAPER.ink }));
  svg.appendChild(table);

  // Woven cotton mat on the tabletop under the cards and the ring loop
  const mat = h(doc, "g", { "data-part": "mat", "aria-hidden": "true" });
  mat.appendChild(piece(pathBuild(doc, "M60 120 L260 120 L284 204 L36 204 Z"), PAPER.cream, { edgeWidth: 1.5, grain: 0.2 }));
  mat.appendChild(h(doc, "path", {
    d: "M48 156 Q160 152 272 156 M42 180 Q160 176 278 180",
    stroke: shade(EARTH.ochre, -0.2), "stroke-width": "1", fill: "none", opacity: "0.35",
  }));
  mat.appendChild(h(doc, "path", { d: "M40 198 L280 198", stroke: EARTH.indigo, "stroke-width": "1.6", fill: "none", opacity: "0.7" }));
  svg.appendChild(mat);

  // Cotton threads from each tile edge to the ring loop perimeter (drawn under ring and tiles).
  // Equal weight for every card; a placed card's thread turns solid and darker in applyGame().
  const threads = h(doc, "g", { "data-part": "threads", "aria-hidden": "true" });
  const threadOf = [];
  TILE_SPOTS.forEach((s, i) => {
    const id = cardIds[i];
    const p = h(doc, "path", {
      class: "ef-thread", "data-thread": id,
      d: `M${s.sx} ${s.sy} Q${s.cx} ${s.cy} ${s.ex} ${s.ey}`,
      fill: "none", stroke: "#b09a6d", "stroke-width": "1.4", "stroke-dasharray": "4 3", "stroke-linecap": "round",
    });
    threads.appendChild(p);
    threadOf.push(p);
  });
  svg.appendChild(threads);

  // The empty ring loop lying flat on the mat: a clay band wrapped with wood-tone fibre.
  // The centre stays empty (the mat shows through); threads end on the perimeter only.
  const ring = h(doc, "g", { "data-part": "ring", "aria-hidden": "true" });
  ring.appendChild(h(doc, "ellipse", {
    cx: RING_C.x, cy: RING_C.y, rx: RING_C.rx, ry: RING_C.ry,
    fill: "none", stroke: shade(palette.ochre, -0.35), "stroke-width": "8",
  }));
  ring.appendChild(h(doc, "ellipse", {
    cx: RING_C.x, cy: RING_C.y, rx: RING_C.rx, ry: RING_C.ry,
    fill: "none", stroke: shade(palette.terracotta, 0.12), "stroke-width": "3", "stroke-dasharray": "6 5",
  }));
  ring.appendChild(h(doc, "ellipse", {
    cx: RING_C.x, cy: RING_C.y - 1, rx: RING_C.rx - 3, ry: RING_C.ry - 3,
    fill: "none", stroke: PAPER.edge, "stroke-width": "1.1", opacity: "0.75",
  }));
  svg.appendChild(ring);

  // Eight equal paper card tiles on the mat: cut shadow, pale cut edge, paper face, fibre grain,
  // a plain inner frame (no letters), and the thread hole on the ring-facing edge.
  const tilesHost = h(doc, "g", { "data-part": "tiles", "aria-hidden": "true" });
  const tiles = TILE_SPOTS.map((s, i) => {
    const id = cardIds[i];
    const g = h(doc, "g", {
      class: "ef-tile", "data-tile": id, "data-on": "", "data-front": "",
      transform: `translate(${fmt(s.x)} ${fmt(s.y)}) rotate(${fmt(s.r)})`, "aria-hidden": "true",
    });
    const hw = TILE_W / 2, hh = TILE_H / 2;
    g.appendChild(h(doc, "rect", {
      x: -hw + 1.2, y: -hh + 1.8, width: TILE_W, height: TILE_H, rx: 3, fill: PAPER.shadow,
    }));
    g.appendChild(h(doc, "rect", {
      x: -hw, y: -hh, width: TILE_W, height: TILE_H, rx: 3,
      fill: PAPER.edge, stroke: PAPER.edge, "stroke-width": "1.6", "stroke-linejoin": "round",
    }));
    const face = h(doc, "rect", {
      class: "ef-tile-face", x: -hw + 0.8, y: -hh + 0.8, width: TILE_W - 1.6, height: TILE_H - 1.6, rx: 2.5,
      fill: TILE_FACE_IDLE, stroke: shade(TILE_FACE_IDLE, -0.3), "stroke-width": "0.6", "stroke-linejoin": "round",
    });
    g.appendChild(face);
    g.appendChild(h(doc, "rect", {
      x: -hw + 0.8, y: -hh + 0.8, width: TILE_W - 1.6, height: TILE_H - 1.6, rx: 2.5,
      fill: `url(#${grainId})`, opacity: "0.22",
    }));
    g.appendChild(h(doc, "rect", {
      x: -hw + 4.5, y: -hh + 4, width: TILE_W - 9, height: TILE_H - 8, rx: 2,
      fill: "none", stroke: shade(TILE_FACE_IDLE, -0.28), "stroke-width": "0.8", opacity: "0.65",
    }));
    g.appendChild(h(doc, "circle", { cx: 0, cy: s.holeY, r: "1.8", fill: "#6b4a2a" }));
    tilesHost.appendChild(g);
    return { id, g, face, thread: threadOf[i] };
  });
  svg.appendChild(tilesHost);

  return { svg, far, mid, table, mat, threads, ring, tiles };
}

/**
 * Mirror the game state onto the decorative tiles and threads (pure DOM writes, no state change).
 * A placed tile turns clay-tinted and its thread turns solid; the front (most recently placed,
 * still on the ring) tile also takes the theme focus outline colour. Nothing is hidden: the
 * HTML card buttons, ring button, and readout remain the visible source of the same state.
 */
export function applyGame(tiles, game) {
  if (!tiles || !game) return;
  for (const t of tiles) {
    const on = !!(game.placed && game.placed[t.id]);
    const front = game.front === t.id;
    t.g.setAttribute("data-on", on ? "1" : "");
    t.g.setAttribute("data-front", front ? "1" : "");
    t.face.setAttribute("fill", on ? TILE_FACE_ON : TILE_FACE_IDLE);
    if (t.face.style) {
      t.face.style.stroke = front ? "var(--ef-focus)" : "";
      t.face.style.strokeWidth = front ? "2.4px" : "";
    }
    if (t.thread) {
      t.thread.setAttribute("stroke", on ? "#7a4a1c" : "#b09a6d");
      t.thread.setAttribute("stroke-width", on ? "2.2" : "1.4");
      if (on) t.thread.removeAttribute("stroke-dasharray");
      else t.thread.setAttribute("stroke-dasharray", "4 3");
    }
  }
}
