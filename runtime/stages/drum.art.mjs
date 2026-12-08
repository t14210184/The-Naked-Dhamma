// Original art for 古鼓工坊: procedural SVG strings (no copied assets). 藝術重建／現代設計.
// One source of truth: the live view and the static no-JS storyboard frames both come from here.
// Pure string building plus applyGame() for the live DOM; no clock, no randomness.
import { MAX_PATCHES, fellAway } from "./drum.mjs";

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

/** The workshop behind the drum: wall, window light, shelf, floor, low stand. */
export function backdropSvg() {
  let boards = "";
  for (let i = 0; i < 8; i++) boards += `<rect class="wall-b" x="${i * 40}" y="0" width="41" height="180" opacity="${i % 2 ? 0.55 : 0.3}"/>`;
  let floor = "";
  for (let i = 0; i < 6; i++) floor += `<path class="floor-l" d="M0,${196 + i * 11} L320,${196 + i * 11}"/>`;
  return `<svg class="scene-bg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
<rect class="bg-wall" width="320" height="196"/>${boards}
<rect class="bg-floor" y="196" width="320" height="64"/>${floor}
<g class="window"><rect x="236" y="14" width="64" height="72" rx="4" class="win-frame"/><rect x="241" y="19" width="54" height="62" class="win-pane"/><path d="M268,19 V81 M241,50 H295" class="win-bar"/><path class="win-beam" d="M241,81 L295,81 L286,230 L170,230Z"/></g>
<g class="shelf"><rect x="14" y="62" width="82" height="6" rx="2" class="shelf-b"/><rect x="22" y="40" width="9" height="22" rx="2" class="tool-a"/><rect x="36" y="46" width="14" height="16" rx="2" class="tool-b"/><path d="M60,62 L60,40 M56,44 L66,44" class="tool-c"/><rect x="72" y="48" width="18" height="14" rx="3" class="tool-a"/></g>
<g class="stand"><rect x="64" y="226" width="12" height="26" class="stand-b"/><rect x="244" y="226" width="12" height="26" class="stand-b"/><rect x="56" y="222" width="208" height="8" rx="3" class="stand-t"/></g>
</svg>`;
}

/** 修鼓的人（現代設計）: a small procedural character. Eyes look toward the drum. */
export function patcherSvg() {
  return `<svg class="patcher" viewBox="0 0 70 100" aria-hidden="true" focusable="false">
<ellipse class="p-shadow" cx="35" cy="95" rx="22" ry="4"/>
<g class="p-body">
<rect class="p-leg" x="22" y="68" width="10" height="26" rx="3"/><rect class="p-leg" x="38" y="68" width="10" height="26" rx="3"/>
<path class="p-apron" d="M18,44 Q35,38 52,44 L54,76 Q35,82 16,76Z"/>
<path class="p-strap" d="M26,42 L30,56 M44,42 L40,56"/>
<g class="p-arm"><path class="p-sleeve" d="M50,46 Q60,52 58,62"/><rect class="p-mallet" x="55" y="60" width="5" height="18" rx="2" transform="rotate(-18 57 69)"/><circle class="p-hand" cx="58" cy="63" r="3.6"/></g>
<path class="p-sleeve" d="M20,46 Q10,54 14,64"/><circle class="p-hand" cx="14" cy="65" r="3.6"/>
<g class="p-head"><circle class="p-skin" cx="35" cy="28" r="14"/><path class="p-hair" d="M21,26 Q22,12 35,12 Q48,12 49,26 Q42,19 35,20 Q28,19 21,26Z"/><path class="p-band" d="M21,24 Q35,17 49,24"/><circle class="p-eye" cx="40" cy="29" r="1.8"/><circle class="p-eye" cx="31" cy="29" r="1.8"/><path class="p-mouth" d="M32,35 Q36,38 40,35"/></g>
</g></svg>`;
}
