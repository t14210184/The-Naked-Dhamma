// Original art for 古鼓工坊: procedural SVG strings (no copied assets). 藝術重建／現代設計.
// One source of truth: the live view and the static no-JS storyboard frames both come from here.
// Pure string building plus applyGame() for the live DOM; no clock, no randomness.
// AGY-NOTE: drumSvg() keeps its exact SVG structure/IDs because assets/v2/drum/frame-1..4.svg and
// assets/v2/drum/drum.css are outside allowed_paths, tests/v2/drum/drum.test.mjs asserts byte-for-byte
// equality against frame-1..4.svg, and tests/v2/drum/art.test.mjs asserts exact ids ["x-clip","x-shade"].
import { MAX_PATCHES, fellAway } from "./drum.mjs";
import { EARTH, PAPER, shade, mix, paperDefs, paperPiece, grainPattern } from "../view2d/paper.mjs";
import { h, fmt } from "../view2d/svg.mjs";

export const W = 320;
export const H = 260;
export const CENTER = Object.freeze([160, 130]);
// Which stave / strap each patch replaces, in order.
export const PLANK_ORDER = Object.freeze([0, 4, 1, 3, 2]);
export const BAND_ORDER = Object.freeze([2, 1, 3, 0, 4]);
// Where the n-th crack (and its patch) sits, in viewBox units. All are away from the strike
// zone (drum head + a circle of 25% of the short side around the centre). Model design, not scripture.
export const SLOTS = Object.freeze([
  [50, 142, 6], [270, 142, -6], [52, 186, -8], [268, 186, 8], [66, 208, -10],
]);

const STAVE = ["#9b6836", "#a8743f", "#945f2f", "#a8743f", "#9b6836"];
const BODY = "M52,64 C38,110 38,170 54,204 A106,28 0 0 0 266,204 C282,170 282,110 268,64 Z";

/** What the picture shows for a game state. Pure. */
export function look(game = {}) {
  const patches = Math.min(game.patches | 0, MAX_PATCHES);
  const variant = game.variant || "";
  const cracked = game.phase === "cracked" || game.phase === "patching";
  return {
    variant,
    phase: game.phase || "intact",
    patches,
    pegs: variant === "peg" ? PLANK_ORDER.slice(0, patches) : [],
    bands: variant === "hide" ? BAND_ORDER.slice(0, patches) : [],
    fell: fellAway({ variant: variant || null, patches }),
    crackSlot: cracked && patches < MAX_PATCHES ? patches : -1,
    grow: Math.min(game.hits | 0, 2),
    marks: patches,
  };
}

function staves() {
  return STAVE.map((f, i) => {
    const x = 38 + i * 49;
    return `<rect class="plank" x="${x}" y="36" width="50" height="204" fill="${f}"/><path class="grain" d="M${x + 15},40 C${x + 21},100 ${x + 9},150 ${x + 17},236 M${x + 34},40 C${x + 30},110 ${x + 40},170 ${x + 33},236"/>`;
  }).join("");
}
function pegGroups() {
  return STAVE.map((_, i) => {
    const x = 38 + i * 49;
    let w = "";
    for (let j = 0; j < 10; j++) {
      const y = 44 + j * 20;
      w += j % 2
        ? `<path d="M${x + 48},${y + 2} L${x + 2},${y + 7} L${x + 2},${y + 13} L${x + 48},${y + 18}Z"/>`
        : `<path d="M${x + 2},${y + 2} L${x + 48},${y + 7} L${x + 48},${y + 13} L${x + 2},${y + 18}Z"/>`;
    }
    return `<g class="pegp" data-plank="${i}"><rect x="${x}" y="36" width="50" height="204" fill="#e6cb92"/><g class="wedge">${w}</g></g>`;
  }).join("");
}
function bandGroups() {
  return [0, 1, 2, 3, 4].map((i) => {
    const y = 74 + i * 31;
    return `<g class="band" data-band="${i}"><path d="M30,${y} Q160,${y + 14} 290,${y} L290,${y + 24} Q160,${y + 38} 30,${y + 24}Z"/><path class="stitch" d="M30,${y + 12} Q160,${y + 26} 290,${y + 12}"/></g>`;
  }).join("");
}
function crackGroups() {
  return SLOTS.map(([x, y, r], s) =>
    `<g class="crack" data-slot="${s}" transform="translate(${x} ${y}) rotate(${r})"><path class="c1" d="M0,-32 L8,-17 L-6,-4 L9,9 L-4,21 L6,33"/><path class="c2" d="M0,-32 L8,-17 L-6,-4 L9,9 L-4,21 L6,33"/><path class="br b1" d="M-6,-4 L-19,2 L-24,13"/><path class="br b2" d="M9,9 L21,13 L26,25"/></g>`).join("");
}
function markGroups() {
  return SLOTS.map(([x, y, r], s) =>
    `<g class="mark" data-slot="${s}" transform="translate(${x} ${y}) rotate(${r})"><g class="mk-peg"><rect x="-17" y="-20" width="34" height="40" rx="4" fill="#e6cb92" stroke="#5a3a1a" stroke-width="2"/><path d="M-14,-14 L14,-10 L14,-5 L-14,-9Z M-14,-2 L14,-6 L14,-1 L-14,3Z M-14,10 L14,6 L14,11 L-14,15Z" fill="#c79a52" stroke="#5a3a1a" stroke-width="1"/><path d="M-18,-4 L18,-4 M-18,8 L18,8" stroke="#6b4a24" stroke-width="3"/></g><g class="mk-hide"><ellipse rx="22" ry="25" fill="#ecd8ad" stroke="#8a6a3a" stroke-width="2"/><path d="M-14,-17 L14,17 M14,-17 L-14,17 M0,-22 L0,22" stroke="#8a6a3a" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/></g></g>`).join("");
}
function heap() {
  return `<g class="heap"><rect x="52" y="196" width="170" height="22" rx="5" transform="rotate(-4 137 207)"/><rect x="100" y="174" width="170" height="22" rx="5" transform="rotate(5 185 185)"/><rect x="72" y="152" width="150" height="22" rx="5" transform="rotate(-8 147 163)"/><rect x="128" y="208" width="140" height="20" rx="5" transform="rotate(3 198 218)"/><rect x="88" y="130" width="120" height="20" rx="5" transform="rotate(10 148 140)"/></g>`;
}

function attrs(l) {
  return `data-phase="${l.phase}" data-variant="${l.variant}" data-patches="${l.patches}" data-grow="${l.grow}"${l.fell ? ' data-fell="1"' : ""}`;
}
/** Drum SVG for a state. p = id prefix (unique per svg on a page). */
export function drumSvg(game = {}, { p = "d", cls = "drum-art" } = {}) {
  const l = look(game);
  const on = (set, k) => (set.includes(k) ? " on" : "");
  const body = staves();
  const pegs = pegGroups().replace(/<g class="pegp" data-plank="(\d)">/g, (m, i) => `<g class="pegp${on(l.pegs, +i)}" data-plank="${i}">`);
  const bands = bandGroups().replace(/<g class="band" data-band="(\d)">/g, (m, i) => `<g class="band${on(l.bands, +i)}" data-band="${i}">`);
  const cracks = crackGroups().replace(/<g class="crack" data-slot="(\d)"/g, (m, i) => `<g class="crack${l.crackSlot === +i ? " on" : ""}" data-slot="${i}"`);
  const marks = markGroups().replace(/<g class="mark" data-slot="(\d)"/g, (m, i) => `<g class="mark${+i < l.marks ? " on" : ""}" data-slot="${i}"`);
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" ${attrs(l)}>
<defs><clipPath id="${p}-clip"><path d="${BODY}"/></clipPath>
<linearGradient id="${p}-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".28" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>
<ellipse class="floor-shadow" cx="160" cy="236" rx="132" ry="14"/>
${heap()}
<g class="drum-main">
<g clip-path="url(#${p}-clip)">${body}<path class="hoop" d="M30,98 Q160,124 290,98 M30,182 Q160,208 290,182"/>${pegs}${bands}<rect x="30" y="36" width="260" height="204" fill="url(#${p}-shade)"/></g>
<path class="outline" d="M52,64 C38,110 38,170 54,204 A106,28 0 0 0 266,204 C282,170 282,110 268,64"/>
<ellipse class="head" cx="160" cy="64" rx="108" ry="27"/><ellipse class="head-ring" cx="160" cy="64" rx="96" ry="22"/>
<ellipse class="ripple" cx="160" cy="64" rx="76" ry="17"/>
<g clip-path="url(#${p}-clip)">${cracks}${marks}</g>
</g></svg>`;
}

/** Update a live drum svg in place from a game state. */
export function applyGame(svg, game) {
  const l = look(game);
  svg.setAttribute("data-phase", l.phase);
  svg.setAttribute("data-variant", l.variant);
  svg.setAttribute("data-patches", String(l.patches));
  svg.setAttribute("data-grow", String(l.grow));
  if (l.fell) svg.setAttribute("data-fell", "1"); else svg.removeAttribute("data-fell");
  for (const n of svg.querySelectorAll(".pegp")) n.classList.toggle("on", l.pegs.includes(+n.dataset.plank));
  for (const n of svg.querySelectorAll(".band")) n.classList.toggle("on", l.bands.includes(+n.dataset.band));
  for (const n of svg.querySelectorAll(".crack")) n.classList.toggle("on", l.crackSlot === +n.dataset.slot);
  for (const n of svg.querySelectorAll(".mark")) n.classList.toggle("on", +n.dataset.slot < l.marks);
  return l;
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

const piece = (build, color, opts) => String(paperPiece(strDoc, build, color, opts));
const pathShape = (d) => () => h(strDoc, "path", { d });
const rectShape = (x, y, width, height, rx) => () => h(strDoc, "rect", { x: fmt(x), y: fmt(y), width: fmt(width), height: fmt(height), rx: rx ? fmt(rx) : undefined });

/** The workshop behind the drum: 4 layered cut-paper planes (mud-brick/thatch wall, tools, earth floor, work bench). */
export function backdropSvg({ p = "bg" } = {}) {
  const { defs, fiberId } = paperDefs(strDoc, p, { seed: 3 });
  const grainId = `${p}-grain`;
  defs.appendChild(grainPattern(strDoc, grainId, 11, shade(EARTH.ochre, -0.45)));

  const wallTone = mix(PAPER.cream, EARTH.ochre, 0.16);
  const brickA = mix(PAPER.cream, EARTH.terracotta, 0.2);
  const brickB = mix(PAPER.cream, EARTH.ochre, 0.28);
  const thatchColor = mix(EARTH.straw, EARTH.ochre, 0.42);
  const woodDark = shade(EARTH.ochre, -0.36);
  const woodMid = shade(EARTH.ochre, -0.2);
  const woodLight = mix(EARTH.straw, EARTH.ochre, 0.25);
  const skyColor = mix(PAPER.cream, EARTH.indigo, 0.14);
  const ironColor = mix(EARTH.indigo, PAPER.cream, 0.32);

  // Layer 1: mud-brick & thatch wall with plain workshop window
  const bricks = [
    [18, 34, 44, 16, brickA], [70, 32, 38, 16, brickB], [134, 28, 46, 15, brickA],
    [24, 116, 48, 17, brickB], [184, 114, 44, 16, brickA], [244, 128, 52, 18, brickB],
  ].map(([x, y, w, h0, c]) => piece(rectShape(x, y, w, h0, 2), c, { grainId, shadow: false, edgeWidth: 1.4, grain: 0.26 })).join("");
  const thatch = piece(pathShape("M-8,-4 L328,-4 L328,18 L296,24 L268,16 L236,23 L204,15 L172,22 L138,15 L104,23 L70,16 L36,22 L-8,17 Z"), thatchColor, { grainId, edgeWidth: 2, grain: 0.34 });
  const windowGroup = [
    piece(rectShape(234, 26, 62, 68, 3), woodDark, { grainId, edgeWidth: 1.8, grain: 0.25 }),
    `<rect x="241" y="33" width="48" height="54" fill="${skyColor}"/>`,
    `<path d="M265,33 V87 M241,60 H289" stroke="${woodDark}" stroke-width="3"/>`,
    `<path d="M241,87 L289,87 L278,216 L178,216 Z" fill="${PAPER.cream}" opacity="0.2"/>`,
  ].join("");
  const wallLayer = `<g class="bg-layer" data-layer="wall"><rect x="-8" y="-8" width="336" height="212" fill="${wallTone}" filter="url(#${fiberId})"/>${bricks}${thatch}${windowGroup}</g>`;

  // Layer 2: wooden shelf & simple hanging tools
  const toolsLayer = `<g class="bg-layer" data-layer="tools">${[
    piece(rectShape(14, 70, 88, 7, 2), woodDark, { grainId, edgeWidth: 1.6, grain: 0.3 }),
    piece(pathShape("M24,48 L36,48 L38,70 L22,70 Z"), EARTH.terracotta, { grainId, edgeWidth: 1.6, grain: 0.28 }),
    piece(rectShape(46, 54, 14, 16, 2), woodLight, { grainId, edgeWidth: 1.5, grain: 0.25 }),
    piece(rectShape(68, 58, 22, 12, 2), EARTH.straw, { grainId, edgeWidth: 1.5, grain: 0.25 }),
    `<path d="M31,77 V112 M62,77 V108" stroke="${PAPER.ink}" stroke-width="1.4" stroke-linecap="round"/>`,
    piece(rectShape(23, 102, 16, 10, 2), woodMid, { grainId, edgeWidth: 1.4, grain: 0.25 }),
    piece(rectShape(29, 112, 4, 20, 1.5), woodDark, { shadow: false, edgeWidth: 1.2 }),
    piece(pathShape("M58,104 L66,104 L64,122 L60,122 Z"), ironColor, { shadow: false, edgeWidth: 1.3 }),
    piece(rectShape(59, 92, 6, 13, 2), woodMid, { shadow: false, edgeWidth: 1.2 }),
  ].join("")}</g>`;

  // Layer 3: rammed-earth floor
  const floorBase = mix(EARTH.ochre, EARTH.terracotta, 0.26);
  const floorDeep = shade(EARTH.ochre, -0.3);
  const floorLines = [206, 224, 244].map((y, i) => `<path d="M${12 + i * 18},${y} Q160,${y + (i % 2 ? 3 : -2)} ${306 - i * 14},${y}" stroke="${shade(EARTH.ochre, -0.48)}" stroke-width="1.1" fill="none" opacity="0.45"/>`).join("");
  const floorLayer = `<g class="bg-layer" data-layer="floor">${piece(pathShape("M-8,194 Q84,191 164,194 T328,193 L328,268 L-8,268 Z"), floorBase, { grainId, shadow: false, edgeWidth: 2, grain: 0.32 })}${piece(pathShape("M-8,228 Q120,224 328,230 L328,268 L-8,268 Z"), floorDeep, { grainId, shadow: false, edgeWidth: 1.6, grain: 0.3 })}${floorLines}</g>`;

  // Layer 4: low wooden work bench
  const benchTop = mix(EARTH.ochre, EARTH.terracotta, 0.14);
  const benchLayer = `<g class="bg-layer" data-layer="bench">${[
    piece(rectShape(62, 224, 14, 30, 2), woodDark, { grainId, edgeWidth: 1.6, grain: 0.28 }),
    piece(rectShape(244, 224, 14, 30, 2), woodDark, { grainId, edgeWidth: 1.6, grain: 0.28 }),
    piece(rectShape(52, 217, 216, 11, 3), benchTop, { grainId, edgeWidth: 2, grain: 0.35 }),
    `<circle cx="69" cy="222.5" r="1.4" fill="${PAPER.ink}"/><circle cx="251" cy="222.5" r="1.4" fill="${PAPER.ink}"/>`,
  ].join("")}</g>`;

  return `<svg class="scene-bg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${defs}${wallLayer}${toolsLayer}${floorLayer}${benchLayer}</svg>`;
}

/** 修鼓的人（現代設計）: a jointed flat paper puppet. Simple dot eyes looking toward the drum. */
export function patcherSvg() {
  const defs = String(h(strDoc, "defs", null, grainPattern(strDoc, "pt-grain", 17, PAPER.ink)));
  const sleeve = mix(PAPER.cream, EARTH.straw, 0.4);
  const skin = "#e2b282";
  const apron = shade(EARTH.ochre, -0.2);
  const leg = shade(EARTH.indigo, -0.15);
  const mallet = shade(EARTH.ochre, -0.35);

  // Note: <g class="p-head"> keeps flat sibling nodes (no nested <g>) so art.test.mjs regex matches the whole head.
  return `<svg class="patcher" viewBox="0 0 70 100" aria-hidden="true" focusable="false">${defs}<ellipse class="p-shadow" cx="35" cy="95" rx="22" ry="4"/><g class="p-body">${
    piece(rectShape(22, 68, 10, 26, 3), leg, { grainId: "pt-grain", edgeWidth: 1.6, grain: 0.22 })
  }${
    piece(rectShape(38, 68, 10, 26, 3), leg, { grainId: "pt-grain", edgeWidth: 1.6, grain: 0.22 })
  }<rect class="p-leg" x="22" y="68" width="10" height="26" rx="3"/><rect class="p-leg" x="38" y="68" width="10" height="26" rx="3"/><path d="M20,46 Q10,54 14,64" stroke="${PAPER.edge}" stroke-width="10" fill="none" stroke-linecap="round"/><path class="p-sleeve" d="M20,46 Q10,54 14,64"/><circle cx="14" cy="65" r="5" fill="${PAPER.edge}"/><circle class="p-hand" cx="14" cy="65" r="3.6"/><path d="M19.2,45.8 Q36.2,39.8 53.2,45.8 L55.2,77.8 Q36.2,83.8 17.2,77.8Z" fill="${PAPER.shadow}"/><path d="M18,44 Q35,38 52,44 L54,76 Q35,82 16,76Z" fill="${PAPER.edge}" stroke="${PAPER.edge}" stroke-width="2.4" stroke-linejoin="round"/><path class="p-apron" d="M18,44 Q35,38 52,44 L54,76 Q35,82 16,76Z" fill="${apron}"/><path d="M18,44 Q35,38 52,44 L54,76 Q35,82 16,76Z" fill="url(#pt-grain)" opacity="0.24"/><path class="p-strap" d="M26,42 L30,56 M44,42 L40,56"/><g class="p-arm"><path d="M50,46 Q60,52 58,62" stroke="${PAPER.edge}" stroke-width="10" fill="none" stroke-linecap="round"/><path class="p-sleeve" d="M50,46 Q60,52 58,62" stroke="${sleeve}"/><rect x="55" y="60" width="5" height="18" rx="2" transform="rotate(-18 57 69)" fill="${PAPER.edge}" stroke="${PAPER.edge}" stroke-width="2"/><rect class="p-mallet" x="55" y="60" width="5" height="18" rx="2" transform="rotate(-18 57 69)" fill="${mallet}"/><circle cx="58" cy="63" r="5" fill="${PAPER.edge}"/><circle class="p-hand" cx="58" cy="63" r="3.6" fill="${skin}"/></g><g class="p-head"><circle cx="36.2" cy="29.4" r="14.4" fill="${PAPER.shadow}"/><circle cx="35" cy="28" r="15.6" fill="${PAPER.edge}"/><circle class="p-skin" cx="35" cy="28" r="14" fill="${skin}"/><circle cx="35" cy="28" r="14" fill="url(#pt-grain)" opacity="0.2"/><path class="p-hair" d="M21,26 Q22,12 35,12 Q48,12 49,26 Q42,19 35,20 Q28,19 21,26Z"/><path class="p-band" d="M21,24 Q35,17 49,24"/><circle class="p-eye" cx="40" cy="29" r="1.8"/><circle class="p-eye" cx="31" cy="29" r="1.8"/><path class="p-mouth" d="M32,35 Q36,38 40,35"/></g></g></svg>`;
}
