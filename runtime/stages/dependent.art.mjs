// Original hand-made paper-cut, clay, and wood art for 緣起十二支 (現代改編／示意模型).
// A simplified illustration of the linking board only: a wooden board on a low bench under a
// thatch shelter edge, twelve blank clay-paper tags in a row on wooden pegs, joined by a cotton
// cord one segment at a time in the registry-listed order — exactly what the scene text describes
// (cards linked one at a time in a row on the board; taking the first link away drops the first
// tag). No person, no face, no wheel or other symbol, no text inside the SVG: the HTML cards and
// board buttons carry every label and state, so this art is aria-hidden and never hides state.
// Historical materials only: thatch, wood, clay, cotton, earth. Procedural builders over the
// shared view2d paper helpers; no clock, no randomness, no copied art.
import { CARD_IDS } from "./dependent.mjs";
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
// Peg positions along the cord, left to right in the registry-listed card order.
const PEG_Y = 100;
const pegX = (i) => 68 + i * (184 / 11);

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

/** What the picture shows for a game state. Pure. */
export function look(game = {}) {
  const linked = CARD_IDS.map((id) => !!(game.linked && game.linked[id]));
  const links = [];
  for (let i = 0; i + 1 < linked.length; i++) links.push(linked[i] && linked[i + 1]);
  return { linked, links, ceased: game.ceased === true };
}

/**
 * Populate a <svg class="dependent-bg"> backdrop with 4 cut-paper depth planes:
 * sky + hills, rammed-earth ground, thatch-and-timber shelter edge, earth floor front.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 29, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.22);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.3);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // Sky paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: "#efdcae", filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 56, fill: "#f4e6bf", opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting clouds, distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 280, cy: 36, r: 12 }), "#f6e9bf", { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "d-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[54, 22, 19, 5.5], [150, 16, 15, 4.5], [224, 26, 17, 5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 130 Q48 88 104 114 Q152 92 204 120 L204 150 L-10 150 Z"), shade(EARTH.moss, 0.26), { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M126 134 Q192 92 254 118 Q294 100 334 126 L334 150 L126 150 Z"), shade(EARTH.moss, 0.08), { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rammed-earth ground the shelter posts and bench stand on
  const ground = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  ground.appendChild(piece(pathBuild(doc, "M-8 142 Q88 138 176 142 Q256 139 332 143 L332 248 L-8 248 Z"), mix(EARTH.ochre, EARTH.straw, 0.2), { shadow: false, edgeWidth: 1.8, grain: 0.3 }));
  ground.appendChild(h(doc, "path", { d: "M10 172 Q92 168 172 174 M188 186 Q252 182 310 188", stroke: shade(EARTH.ochre, -0.26), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[48, 196, 5, 2.8], [272, 202, 4.4, 2.5], [292, 196, 3.4, 2]]) {
    ground.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#9d8c73", { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(ground);

  // Layer 3: rustic thatch-and-timber shelter framing the top and sides (keeps the board clear)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 8, 30, 7, 182, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 305, 30, 7, 182, 2), woodDark, { edgeWidth: 1.6, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 24, 336, 8, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  // Woven plain cotton cloth hanging on the left post
  shelter.appendChild(piece(pathBuild(doc, "M11 32 L34 32 L32 74 Q21 77 11 73 Z"), PAPER.cream, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M11 64 H33 M11 69 H32", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang above the beam
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L322 20 L298 14 L274 21 L250 14 L226 20 L202 14 L178 20 L154 14 L130 20 L106 14 L82 20 L58 14 L34 20 L10 14 L-8 19 Z"), thatchDeep, { edgeWidth: 1.9, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L318 -4 L312 12 L288 7 L264 13 L240 7 L216 12 L192 7 L168 12 L144 7 L120 12 L96 7 L72 12 L48 7 L24 12 L-8 8 Z"), thatchLight, { edgeWidth: 1.7, grain: 0.3 }));
  for (const x of [22, 68, 114, 160, 206, 252, 298]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 1 L${x - 2} 15`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  // Cord lashings at the beam/post joints
  for (const x of [11.5, 308.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 25 L${x + 4} 31 M${x + 4} 25 L${x - 4} 31`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 4: darker earth floor front below the bench line
  const floorFront = h(doc, "g", { class: "bg-layer", "data-layer": "floor-front", "aria-hidden": "true" });
  floorFront.appendChild(piece(pathBuild(doc, "M-8 224 Q160 220 332 226 L332 248 L-8 248 Z"), shade(EARTH.ochre, -0.16), { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  svg.appendChild(floorFront);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "dependent-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "dependent-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .dependent-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "dependent-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground decorative SVG: the wooden linking board on a low bench, twelve blank
 * clay-paper tags hanging from pegs on a cotton cord. Tags and cord segments mirror the linked
 * state via applyGame(); all wording and state remain in the HTML cards/board beside it.
 */
export function buildStageArt(doc, uid) {
  const svg = h(doc, "svg", {
    class: "dependent-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid meet",
  });

  const { defs } = paperDefs(doc, uid, { seed: 17 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  defs.appendChild(grainPattern(doc, grainId, 37, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 41, shade(EARTH.ochre, -0.52)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.2);
  const woodFace = mix(EARTH.ochre, PAPER.cream, 0.3);
  const cordColor = shade(EARTH.straw, -0.35);
  const tagClay = mix(EARTH.terracotta, PAPER.cream, 0.42);

  // Board layer: planked wooden board, cotton cord on pegs, twelve hanging tags
  const board = h(doc, "g", { class: "dependent-layer", "data-layer": "board", "aria-hidden": "true" });
  board.appendChild(woodPiece(rectBuild(doc, 38, 66, 244, 124, 8), woodMid, { edgeWidth: 2, grain: 0.36 }));
  board.appendChild(woodPiece(rectBuild(doc, 48, 76, 224, 104, 5), woodFace, { shadow: false, edgeWidth: 1.6, grain: 0.28 }));
  // Plank seams and corner nails on the board face
  for (const y of [102, 128, 154]) {
    board.appendChild(h(doc, "path", { d: `M50 ${y} Q160 ${y + 2} 270 ${y}`, stroke: shade(EARTH.ochre, -0.34), "stroke-width": "1", fill: "none", opacity: "0.5" }));
  }
  for (const [nx, ny] of [[54, 82], [266, 82], [54, 174], [266, 174]]) {
    board.appendChild(h(doc, "circle", { cx: nx, cy: ny, r: 1.7, fill: PAPER.ink, opacity: "0.75" }));
  }
  // Faint full cotton cord behind the pegs (the segments that are linked draw over it)
  let cordD = `M${fmt(pegX(0))} ${PEG_Y}`;
  for (let i = 0; i + 1 < CARD_IDS.length; i++) {
    cordD += ` Q${fmt((pegX(i) + pegX(i + 1)) / 2)} ${PEG_Y + 5} ${fmt(pegX(i + 1))} ${PEG_Y}`;
  }
  board.appendChild(h(doc, "path", { d: cordD, stroke: cordColor, "stroke-width": "2", fill: "none", opacity: "0.35", "stroke-linecap": "round" }));

  const tags = [];
  const links = [];
  for (let i = 0; i < CARD_IDS.length; i++) {
    const x = pegX(i);
    // Peg
    board.appendChild(piece(() => h(doc, "circle", { cx: x, cy: PEG_Y, r: 2.7 }), woodDark, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
    // Hanging blank clay-paper tag (no characters: the HTML card carries the label)
    const tag = h(doc, "g", { class: "d-tag", "data-card": CARD_IDS[i], "data-index": i, transform: `translate(${fmt(x)} 0)` });
    const move = h(doc, "g", { class: "d-tagmove" });
    move.appendChild(h(doc, "path", { d: `M0 ${PEG_Y + 2} L0 120`, stroke: cordColor, "stroke-width": "1.6", "stroke-linecap": "round" }));
    move.appendChild(piece(rectBuild(doc, -7, 120, 14, 30, 3), tagClay, { edgeWidth: 1.4, grain: 0.3 }));
    move.appendChild(h(doc, "circle", { cx: 0, cy: 125.5, r: 1.6, fill: shade(EARTH.terracotta, -0.3) }));
    tag.appendChild(move);
    board.appendChild(tag);
    tags.push(tag);
    // Cotton cord segment to the next peg (shown once both neighbours are linked)
    if (i + 1 < CARD_IDS.length) {
      const seg = h(doc, "path", {
        class: "d-link", "data-link": i,
        d: `M${fmt(x)} ${PEG_Y} Q${fmt((x + pegX(i + 1)) / 2)} ${PEG_Y + 5} ${fmt(pegX(i + 1))} ${PEG_Y}`,
        stroke: shade(EARTH.ochre, -0.42), "stroke-width": "2.4", fill: "none", "stroke-linecap": "round",
      });
      board.appendChild(seg);
      links.push(seg);
    }
  }
  svg.appendChild(board);

  // Bench layer: low wooden bench the board stands on, plain cotton cloth folded at one end
  const bench = h(doc, "g", { class: "dependent-layer", "data-layer": "bench", "aria-hidden": "true" });
  bench.appendChild(woodPiece(rectBuild(doc, 68, 188, 16, 14, 2), woodDark, { edgeWidth: 1.4, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 236, 188, 16, 14, 2), woodDark, { edgeWidth: 1.4, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 44, 212, 12, 24, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 264, 212, 12, 24, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 22, 200, 276, 12, 3), woodMid, { edgeWidth: 1.8, grain: 0.34 }));
  bench.appendChild(woodPiece(rectBuild(doc, 22, 208, 276, 4, 2), shade(EARTH.ochre, -0.3), { shadow: false, edgeWidth: 1.3, grain: 0.28 }));
  bench.appendChild(h(doc, "path", { d: "M36 206 Q160 203 284 206", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  // Folded plain cotton cloth on the bench (historical material, decorative only)
  bench.appendChild(piece(pathBuild(doc, "M30 200 L64 200 L62 211 L32 211 Z"), PAPER.cream, { edgeWidth: 1.3, grain: 0.2 }));
  bench.appendChild(h(doc, "path", { d: "M31 205.5 H63", stroke: mix(EARTH.indigo, PAPER.cream, 0.25), "stroke-width": "1.4", fill: "none", opacity: "0.75" }));
  svg.appendChild(bench);

  return { svg, board, bench, tags, links };
}

/** Mirror a game state onto the stage art: linked tags full, cord segments joined, first tag dropped after take-away. */
export function applyGame(svg, game = {}) {
  const l = look(game);
  svg.setAttribute("data-ceased", l.ceased ? "1" : "0");
  for (const n of svg.querySelectorAll(".d-tag")) {
    const i = +n.dataset.index;
    n.classList.toggle("on", l.linked[i] === true);
    n.classList.toggle("off", l.ceased && i === 0);
  }
  for (const n of svg.querySelectorAll(".d-link")) {
    n.classList.toggle("on", l.links[+n.dataset.link] === true);
  }
  return l;
}
