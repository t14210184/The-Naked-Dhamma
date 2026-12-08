// Procedural paper-cut art for the four-authority scene (pure string builders; no DOM).
// Original shapes only. The Buddha is never depicted.
import { GLYPHS } from "./four-authority.data.mjs";

const EDGE = 'stroke="#fff6dd" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round"';
const f = (fill, extra = "") => `fill="${fill}" ${EDGE} ${extra}`;

// ---- pattern glyphs: shape AND colour differ, so colour is never the only cue ----
const GLYPH_DEF = [
  { fill: "#b5573a", body: '<circle cx="12" cy="12" r="8.5"/>' }, // terracotta disc
  { fill: "#2f3f6b", body: '<path d="M12 3.2 21 20H3z"/>' }, // indigo triangle
  { fill: "#5f7d4a", body: '<rect x="4" y="4" width="16" height="16" rx="2.5"/>' }, // moss square
  { fill: "#c8923a", body: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/>' }, // ochre diamond
  { fill: "#d9b64e", body: '<path d="M3.5 17a8.5 8.5 0 0 1 17 0z"/><rect x="3.5" y="18" width="17" height="2.4" rx="1"/>' }, // straw half-disc
  { fill: "#6a4a7a", body: '<path d="M12 2.8l7.6 4.4v9.6L12 21.2l-7.6-4.4V7.2z"/>' }, // plum hexagon
];
export function glyphSVG(g) {
  const d = GLYPH_DEF[((g % GLYPHS) + GLYPHS) % GLYPHS];
  return `<svg class="fa-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="${d.fill}" stroke="#fff6dd" stroke-opacity=".6" stroke-width="1">${d.body}</g></svg>`;
}
export const MARK_OK = '<svg class="fa-mark fa-mark-ok" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21C5 17 4 9 6 4c5 0 9 3 10 9 1-2 3-3 5-3-1 6-4 9-9 11z" fill="#5f7d4a" stroke="#fff6dd" stroke-width="1.2"/></svg>';
export const MARK_GAP = '<svg class="fa-mark fa-mark-gap" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16" stroke="#b5573a" stroke-width="3" stroke-dasharray="3 3" stroke-linecap="round" fill="none"/></svg>';

// ---- traveller puppets (viewBox 0 0 140 220), four distinct ages and dress ----
const LOOKS = {
  "young-man": { skin: "#e0b080", skinD: "#c48e5c", hair: "#2a2320", top: "#b5573a", topD: "#8c3f27", bottom: "#2f3f6b", shoe: "#6b4a2b", sw: 21, hw: 18, scale: 1, skirt: false, age: "young" },
  "elder-woman": { skin: "#d9a679", skinD: "#b98055", hair: "#efe9dc", top: "#2f3f6b", topD: "#223052", shawl: "#5f7d4a", bottom: "#35477a", shoe: "#6b4a2b", sw: 19, hw: 22, scale: 0.94, skirt: true, age: "old" },
  "bearded-man": { skin: "#c58a5a", skinD: "#a06a3e", hair: "#3b2f2a", top: "#c8923a", topD: "#9c6e22", bottom: "#5f7d4a", shoe: "#4b3520", sw: 25, hw: 21, scale: 1.02, skirt: false, age: "mid" },
  "porter-woman": { skin: "#d09a6c", skinD: "#b07a4c", hair: "#2a2320", top: "#5f7d4a", topD: "#44603a", bottom: "#8c3f27", shoe: "#4b3520", sw: 20, hw: 21, scale: 0.97, skirt: true, age: "mid" },
  girl: { skin: "#e8bb90", skinD: "#cf9a6c", hair: "#241c1a", top: "#d9b64e", topD: "#b08f2c", apron: "#2f3f6b", bottom: "#d9b64e", shoe: "#8a5b36", sw: 16, hw: 17, scale: 0.8, skirt: true, age: "child" },
};
export const LOOK_IDS = Object.keys(LOOKS);

function arm(L, holding, side) {
  // side -1 = viewer-left arm, +1 = viewer-right arm. Sleeve colour is the garment top.
  const sx = 70 + side * (L.sw - 3), sy = 101;
  const hold = holding ? { ex: 70 + side * (L.sw + 3), ey: 130, hx: 70 + side * 12, hy: 121 } : null;
  const rest = { ex: 70 + side * (L.sw + 4), ey: 128, hx: 70 + side * (L.sw + 6), hy: 153 };
  const pose = (q, cls) => `<g class="${cls}"><path d="M${sx} ${sy}L${q.ex} ${q.ey}L${q.hx} ${q.hy}" fill="none" stroke="${L.topD}" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${sx} ${sy}L${q.ex} ${q.ey}L${q.hx} ${q.hy}" fill="none" stroke="${L.top}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${q.hx}" cy="${q.hy + (q === rest ? 4 : 0)}" r="5.3" ${f(L.skin)}/></g>`;
  return hold ? pose(hold, "fa-arm-hold") + pose(rest, "fa-arm-rest") : pose(rest, "fa-arm-fixed");
}

export function puppetSVG(look, { avatar = false } = {}) {
  const L = LOOKS[look];
  const cx = 70;
  const legs = L.skirt
    ? `<path d="M${cx - L.hw} 148 L${cx + L.hw} 148 L${cx + L.hw + 7} 205 L${cx - L.hw - 7} 205Z" ${f(L.bottom)}/><path d="M${cx - L.hw - 5} 196 L${cx + L.hw + 5} 196 L${cx + L.hw + 7} 205 L${cx - L.hw - 7} 205Z" fill="${L.topD}" opacity=".35"/>`
    : `<path d="M${cx - L.hw + 1} 146 h${L.hw - 3} l-1 60 h-${L.hw - 6}z" ${f(L.bottom)}/><path d="M${cx + 2} 146 h${L.hw - 3} l-1 60 h-${L.hw - 6}z" ${f(L.bottom)}/>`;
  const feet = `<ellipse cx="${cx - 9}" cy="208" rx="9" ry="4.2" ${f(L.shoe)}/><ellipse cx="${cx + 9}" cy="208" rx="9" ry="4.2" ${f(L.shoe)}/>`;
  const bundle = look === "young-man" ? `<g class="fa-back"><ellipse cx="${cx + 4}" cy="112" rx="23" ry="21" ${f("#c8923a")}/><path d="M${cx - 14} 104 Q${cx + 4} 96 ${cx + 22} 106" fill="none" stroke="#9c6e22" stroke-width="2.4" stroke-linecap="round"/><circle cx="${cx + 4}" cy="94" r="4.5" ${f("#9c6e22")}/></g>` : "";
  const basket = look === "porter-woman" ? `<g class="fa-back"><path d="M${cx - 17} 92 L${cx + 25} 92 L${cx + 21} 130 L${cx - 13} 130Z" ${f("#c8923a")}/><path d="M${cx - 15} 102h38M${cx - 14} 112h36M${cx - 14} 121h34" stroke="#9c6e22" stroke-width="2"/></g>` : "";
  const cane = look === "elder-woman" ? `<path d="M${cx + L.sw + 8} 150 L${cx + L.sw + 12} 210" stroke="#7a5230" stroke-width="3.6" stroke-linecap="round"/><path d="M${cx + L.sw + 8} 150 q-1 -6 -6 -5" stroke="#7a5230" stroke-width="3.6" stroke-linecap="round" fill="none"/>` : "";
  const torso = `<path d="M${cx - L.sw} 102 Q${cx - L.sw} 93 ${cx - L.sw + 9} 92 L${cx + L.sw - 9} 92 Q${cx + L.sw} 93 ${cx + L.sw} 102 L${cx + L.hw + 1} 152 L${cx - L.hw - 1} 152Z" ${f(L.top)}/>` +
    (look === "young-man" ? `<path d="M${cx - 6} 92 L${cx} 108 L${cx + 6} 92" fill="none" stroke="${L.topD}" stroke-width="2"/>` : "") +
    (look === "bearded-man" ? `<path d="M${cx - L.hw - 1} 136 L${cx + L.hw + 1} 136 L${cx + L.hw + 2} 146 L${cx - L.hw - 2} 146Z" ${f("#b5573a")}/>` : "") +
    (look === "girl" ? `<path d="M${cx - 12} 102 L${cx + 12} 102 L${cx + 15} 150 L${cx - 15} 150Z" ${f(L.apron)}/>` : "") +
    (look === "elder-woman" ? `<path d="M${cx - L.sw - 2} 100 Q${cx} 126 ${cx + L.sw + 2} 100 L${cx + L.sw - 2} 92 L${cx - L.sw + 2} 92Z" ${f(L.shawl)}/>` : "");
  // Face geometry
  const hy = look === "elder-woman" ? 66 : 64;
  const headX = look === "elder-woman" ? cx - 2 : cx;
  const eyes = [headX - 7, headX + 7].map((x) => `<ellipse cx="${x}" cy="${hy + 1}" rx="2.2" ry="2.7" fill="#2b2418"/><ellipse class="fa-lid" cx="${x}" cy="${hy + 1}" rx="3.4" ry="3.6" fill="${L.skin}"/>`).join("");
  const brows = `<path d="M${headX - 11} ${hy - 6} q4 -3 8 -1M${headX + 3} ${hy - 7} q4 -2 8 1" fill="none" stroke="${L.age === "old" ? "#bdb5a5" : L.hair}" stroke-width="2" stroke-linecap="round"/>`;
  const nose = `<path d="M${headX} ${hy + 2} q-2.4 7 .6 8.4" fill="none" stroke="${L.skinD}" stroke-width="1.6" stroke-linecap="round"/>`;
  const my = hy + 14;
  const mouths = `<path class="fa-m-n" d="M${headX - 5} ${my} q5 2.2 10 0" fill="none" stroke="#7a3b2a" stroke-width="1.8" stroke-linecap="round"/><path class="fa-m-s" d="M${headX - 6} ${my - 1} q6 6.5 12 0" fill="none" stroke="#7a3b2a" stroke-width="1.8" stroke-linecap="round"/>`;
  const cheeks = `<circle cx="${headX - 11}" cy="${hy + 10}" r="3.6" fill="#b5573a" opacity=".22"/><circle cx="${headX + 11}" cy="${hy + 10}" r="3.6" fill="#b5573a" opacity=".22"/>`;
  const wrinkles = L.age === "old" ? `<path d="M${headX - 15} ${hy - 1} q-3 2 -2 5M${headX + 15} ${hy - 1} q3 2 2 5M${headX - 9} ${hy - 12} q9 -3 18 0" fill="none" stroke="${L.skinD}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>` : "";
  const ears = `<ellipse cx="${headX - 17.5}" cy="${hy + 3}" rx="3.2" ry="4.6" ${f(L.skin)}/><ellipse cx="${headX + 17.5}" cy="${hy + 3}" rx="3.2" ry="4.6" ${f(L.skin)}/>`;
  const neck = `<rect x="${cx - 6}" y="80" width="12" height="16" rx="3" fill="${L.skinD}"/>`;
  const head = `<ellipse cx="${headX}" cy="${hy}" rx="17" ry="${L.age === "child" ? 18 : 20}" ${f(L.skin)}/>`;
  let hair = "";
  const cap = (fill) => `<path d="M${headX - 18} ${hy - 2} Q${headX - 19} ${hy - 25} ${headX} ${hy - 25} Q${headX + 19} ${hy - 25} ${headX + 18} ${hy - 2} Q${headX + 12} ${hy - 13} ${headX} ${hy - 13} Q${headX - 12} ${hy - 13} ${headX - 18} ${hy - 2}Z" ${f(fill)}/>`;
  if (look === "young-man") hair = cap(L.hair) + `<path d="M${headX - 30} ${hy - 12} Q${headX} ${hy - 44} ${headX + 30} ${hy - 12} Q${headX} ${hy - 16} ${headX - 30} ${hy - 12}Z" ${f("#ecd28a")}/><path d="M${headX - 18} ${hy - 17} q18 -13 36 0M${headX - 10} ${hy - 25} q10 -7 20 0" fill="none" stroke="#c8923a" stroke-width="1.2"/>`;
  if (look === "elder-woman") hair = cap(L.hair) + `<circle cx="${headX}" cy="${hy - 28}" r="8" ${f(L.hair)}/><path d="M${headX - 5} ${hy - 29} q5 -4 10 0" fill="none" stroke="#c9c1b0" stroke-width="1.2"/>`;
  if (look === "bearded-man") hair = `<path d="M${headX - 19} ${hy - 4} Q${headX - 21} ${hy - 27} ${headX} ${hy - 27} Q${headX + 21} ${hy - 27} ${headX + 19} ${hy - 4}Q${headX + 10} ${hy - 12} ${headX} ${hy - 12} Q${headX - 10} ${hy - 12} ${headX - 19} ${hy - 4}Z" ${f("#2f3f6b")}/><ellipse cx="${headX}" cy="${hy - 12}" rx="21" ry="3.6" ${f("#223052")}/>` +
    `<path d="M${headX - 17} ${hy + 4} Q${headX - 16} ${hy + 27} ${headX} ${hy + 28} Q${headX + 16} ${hy + 27} ${headX + 17} ${hy + 4} Q${headX + 10} ${hy + 14} ${headX} ${hy + 14} Q${headX - 10} ${hy + 14} ${headX - 17} ${hy + 4}Z" ${f(L.hair)}/>`;
  if (look === "porter-woman") hair = cap(L.hair) + `<path d="M${headX - 19} ${hy - 3} Q${headX - 21} ${hy - 27} ${headX} ${hy - 27} Q${headX + 21} ${hy - 27} ${headX + 19} ${hy - 3} Q${headX + 12} ${hy - 14} ${headX} ${hy - 14} Q${headX - 12} ${hy - 14} ${headX - 19} ${hy - 3}Z" ${f("#2f3f6b")}/><path d="M${headX + 12} ${hy - 22} q10 -4 12 6 q-8 -2 -12 -6z" ${f("#2f3f6b")}/>`;
  if (look === "girl") hair = cap(L.hair) + [-1, 1].map((s) => `<path d="M${headX + s * 17} ${hy - 6} Q${headX + s * 24} ${hy + 18} ${headX + s * 19} ${hy + 40}" fill="none" stroke="#fff6dd" stroke-opacity=".4" stroke-width="9.5" stroke-linecap="round"/><path d="M${headX + s * 17} ${hy - 6} Q${headX + s * 24} ${hy + 18} ${headX + s * 19} ${hy + 40}" fill="none" stroke="${L.hair}" stroke-width="8" stroke-linecap="round"/><circle cx="${headX + s * 19.5}" cy="${hy + 30}" r="2.6" fill="#b5573a"/>`).join("") + `<path d="M${headX - 17} ${hy - 11} Q${headX} ${hy - 20} ${headX + 17} ${hy - 11}" fill="none" stroke="#b5573a" stroke-width="3.4" stroke-linecap="round"/>`;
  const armHold = (side) => arm(L, !(look === "elder-woman" && side === 1), side);
  const inner = `<ellipse cx="${cx}" cy="211" rx="${40 * L.scale}" ry="5" fill="#2b2418" opacity=".18"/>` +
    `<g class="fa-p-body">${bundle}${basket}${legs}${feet}${cane}` +
    `<g class="fa-p-upper">${torso}${armHold(1)}${armHold(-1)}${neck}` +
    `<g class="fa-p-head" style="transform-origin:${headX}px 84px">${ears}${head}${cheeks}${wrinkles}${eyes}${brows}${nose}${mouths}${hair}</g></g></g>`;
  const vb = avatar ? "26 14 88 96" : "0 0 140 220";
  return `<svg class="fa-puppet fa-look-${look}${avatar ? " fa-avatar" : ""}" ${avatar ? "" : 'width="140" height="220" '}viewBox="${vb}" aria-hidden="true" focusable="false"><g class="fa-p-all" ${avatar ? "" : 'filter="url(#fa-paper)"'}>${inner}</g></svg>`;
}

// ---- the ferry-crossing scene (viewBox 360 x 220). Puppet is mounted into #fa-puppet-slot. ----
export function sceneSVG() {
  const hill = (y, c, d) => `<path d="${d}" ${f(c)}/>`;
  const planks = Array.from({ length: 8 }, (_, i) => `<rect x="${150 + i * 0}" y="${184 + i * 6}" width="220" height="5.2" fill="${i % 2 ? "#b98a4a" : "#c99a56"}" stroke="#7a5230" stroke-opacity=".35" stroke-width=".8"/>`).join("");
  const reeds = Array.from({ length: 9 }, (_, i) => `<path d="M${10 + i * 7} 150 q${i % 2 ? 3 : -3} -22 ${i % 3 - 1} -34" fill="none" stroke="#5f7d4a" stroke-width="2.4" stroke-linecap="round"/>`).join("");
  return `<svg class="fa-scene-svg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice" role="img" aria-label="渡口：河、小船與碼頭（藝術重建）">
<defs><filter id="fa-paper" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#2b2418" flood-opacity=".35"/></filter>
<linearGradient id="fa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d58f"/><stop offset="1" stop-color="#f8ecc9"/></linearGradient></defs>
<rect width="360" height="220" fill="url(#fa-sky)"/>
<circle cx="292" cy="46" r="21" ${f("#e8a56a")} filter="url(#fa-paper)"/>
<g filter="url(#fa-paper)">${hill(0, "#9bb07a", "M0 128 Q40 84 90 112 Q130 70 190 108 Q250 78 300 112 Q330 96 360 110 V160 H0Z")}${hill(0, "#5f7d4a", "M0 142 Q50 110 110 138 Q170 104 240 136 Q300 112 360 134 V170 H0Z")}</g>
<g class="fa-river" filter="url(#fa-paper)"><rect x="0" y="148" width="360" height="80" fill="#3d5388" stroke="#fff6dd" stroke-opacity=".4"/>
<g class="fa-wave fa-wave-a"><path d="M-40 164 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#8aa3d1" stroke-width="3" stroke-linecap="round"/></g>
<g class="fa-wave fa-wave-b"><path d="M-20 184 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#6f89bd" stroke-width="3" stroke-linecap="round"/></g>
<g class="fa-wave fa-wave-c"><path d="M-60 204 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#98afd9" stroke-width="3" stroke-linecap="round"/></g></g>
<g filter="url(#fa-paper)">${reeds}</g>
<g class="fa-boat" filter="url(#fa-paper)"><path d="M26 160 L142 160 Q132 184 112 186 L56 186 Q36 184 26 160Z" ${f("#b5573a")}/><path d="M30 166 L138 166" stroke="#8c3f27" stroke-width="3"/><rect x="82" y="104" width="4.5" height="58" rx="1.5" ${f("#7a5230")}/><path d="M86.5 106 L122 122 L86.5 138Z" ${f("#ecd28a")}/><path d="M88 112 L112 123 L88 132" fill="none" stroke="#c8923a" stroke-width="1.4"/></g>
<g filter="url(#fa-paper)"><rect x="140" y="178" width="230" height="52" fill="#a97a3f" stroke="#fff6dd" stroke-opacity=".4"/>${planks}<rect x="338" y="96" width="7" height="90" rx="2" ${f("#7a5230")}/><rect x="331" y="88" width="21" height="22" rx="3" ${f("#d9b64e")}/><rect x="336" y="94" width="11" height="10" rx="2" fill="#f8ecc9"/></g>
<g id="fa-puppet-slot" transform="translate(206 12) scale(.93)"></g>
</svg>`;
}

// ---- mini scroll icons on the board (display only) ----
export function miniScrollSVG(kind) {
  const body = '<rect x="6" y="14" width="44" height="18" rx="4" fill="#f4e6c2" stroke="#fff6dd" stroke-opacity=".6"/><ellipse cx="6" cy="23" rx="3.8" ry="9" fill="#e3cf9c" stroke="#fff6dd" stroke-opacity=".6"/><ellipse cx="50" cy="23" rx="3.8" ry="9" fill="#e3cf9c" stroke="#fff6dd" stroke-opacity=".6"/><rect x="25" y="13" width="6" height="20" rx="1.2" fill="#b5573a"/><path d="M11 20h8M11 26h8M36 20h10M36 26h10" stroke="#c8923a" stroke-width="2" stroke-linecap="round"/>';
  const pin = kind === "kept" ? '<circle cx="28" cy="9" r="5.5" fill="#b5573a" stroke="#fff6dd" stroke-opacity=".7"/><path d="M28 14v3" stroke="#6b4a2b" stroke-width="2"/>' : "";
  const rot = kind === "dropped" ? ' transform="rotate(-14 28 24)"' : kind === "tray" ? ' transform="rotate(4 28 24)"' : "";
  return `<svg class="fa-mini fa-mini-${kind}" viewBox="0 0 56 42" aria-hidden="true" focusable="false"><g${rot}>${body}</g>${pin}</svg>`;
}

// Reeds standing at the edge of the rack (decorative, paper-cut).
export function reedsSVG() {
  const stalk = (x, h, lean) => `<path d="M${x} 60 q${lean} -${h / 2} ${lean * 1.6} -${h}" fill="none" stroke="#5f7d4a" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x + lean * 1.6}" cy="${60 - h - 4}" rx="2.6" ry="7" ${f("#8a6a3a")} transform="rotate(${lean * 3} ${x + lean * 1.6} ${60 - h})"/>`;
  return `<svg class="fa-rack-reeds" viewBox="0 0 70 64" aria-hidden="true" focusable="false"><g filter="url(#fa-paper)">${stalk(10, 46, -3)}${stalk(22, 36, 2)}${stalk(34, 50, -2)}${stalk(46, 38, 3)}${stalk(58, 44, 2)}</g></svg>`;
}
