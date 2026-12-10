// Hand-made paper-cut, clay and wood art for the elephant scene (D-4 upgrade). Pure string
// builders (no DOM, no random: the paper fibres use a fixed integer hash so the picture is
// identical on every load). Original drawing, no traced or copied art: each elephant part sits
// on a pale cut-paper edge copy with a clay-shading gradient and a fibre-grain overlay, over
// layered cut-paper backdrop planes (mud-brick wall, earth floor) with a wood-grain screen
// frame, a woven straw mat and a clay lantern dish. Historical materials only (thatch, wood,
// clay, cotton thread, straw, rammed earth). No Buddha figure or face appears in this scene;
// the pointing figure and the quarrel figures stay faceless silhouettes, drawn with dignity.
// Asian elephant, seen from its left side, facing left:
// domed forehead, small eye, moderate ear, trunk hanging with wrinkle rings inside its edges,
// one small tusk, four columnar legs (near pair + far pair behind the body), thin tail with tuft.
export const CORD = Object.freeze({ x0: 254, x1: 292, y0: 18, y1: 92 });
export const W = 300, H = 330, PAPER_Y0 = 22, PAPER_Y1 = 226, HOLE_R = 33;

const C = { skinA: "#9a9086", skinB: "#6e655d", skinDark: "#4f4841", edge: "#3f3933", wallA: "#d6bd8a", wallB: "#c4a770", paperA: "#f4e6b8", paperB: "#e6d094", wood: "#77452a", woodHi: "#9c6540", terra: "#b9573a", indigo: "#27325c", indigoHi: "#44558f", moss: "#66793a", mossDk: "#4d5d2b", ochre: "#c58a2b", ivory: "#f1e7cf", paperEdge: "#f4ecd8", thatch: "#c2a15c", thatchDk: "#9a7c3e", brickA: "#cdb181", brickB: "#bf9f68", earthB: "#7d9048", stone: "#9d8c73", strawMat: "#d9bd7a", strawDk: "#a17c38" };

const hash = n => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const f = n => Math.round(n * 10) / 10;

function fibres() {
  let s = "";
  for (let i = 0; i < 70; i++) {
    const x = 16 + hash(i * 3 + 1) * 268, y = PAPER_Y0 + 4 + hash(i * 3 + 2) * (PAPER_Y1 - PAPER_Y0 - 8), l = 6 + hash(i * 3 + 3) * 14, a = (hash(i + 90) - 0.5) * 30;
    s += `<path d="M${f(x)} ${f(y)} l${f(l * Math.cos(a * Math.PI / 180))} ${f(l * Math.sin(a * Math.PI / 180))}" stroke="${i % 3 ? "#d9c27f" : "#fff6d6"}" stroke-width="${i % 4 ? 0.6 : 1}" opacity="${i % 3 ? 0.55 : 0.7}" stroke-linecap="round"/>`;
  }
  return s;
}
function weave() {
  let s = "";
  for (let y = 240; y < H; y += 9) s += `<path d="M0 ${y}H${W}" stroke="${y % 18 ? C.mossDk : "#7d9048"}" stroke-width="1" opacity=".45"/>`;
  for (let x = 6; x < W; x += 14) s += `<path d="M${x} 232V${H}" stroke="${C.mossDk}" stroke-width=".7" opacity=".25"/>`;
  return s;
}
// Trunk wrinkle rings follow the two edges of the trunk (x at given y), inset inside them so
// no ring stroke spills past the trunk silhouette onto the wall behind.
const trunkL = y => (y < 183 ? 38 - (y - 156) * 0.11 : 35 + (y - 183) * 0.17);
const trunkR = y => (y < 174 ? 62 - (y - 156) * 0.28 : 57 - (y - 174) * 0.22);
function trunkRings() {
  let s = "";
  for (let y = 156; y <= 201; y += 9) { const l = trunkL(y), r = trunkR(y); s += `<path d="M${f(l)} ${y} Q${f((l + r) / 2)} ${y + 6} ${f(r)} ${y - 1}"/>`; }
  return s;
}

// Hand-cut paper helpers: a pale cut-edge copy of a silhouette (the light paper core showing
// at a cut edge, as in the accepted drum/metta/salt art), a clay-shading copy (modelling
// gradient) and a fibre-grain copy. Copies sit inside each part's existing ele-cut filtered
// group, below that part's detail strokes, so the animated groups keep no filter ancestor.
const edgePath = d => `<path d="${d}" fill="${C.paperEdge}" stroke="${C.paperEdge}" stroke-width="3.4" stroke-linejoin="round"/>`;
const clayPath = d => `<path d="${d}" fill="url(#ele-clayshade)"/>`;
const grainPath = (d, o = 0.22) => `<path d="${d}" fill="url(#ele-grain)" opacity="${o}"/>`;

// Cut-paper mud bricks for the back wall: soft offset shadow, pale cut edge, clay tone, grain.
function bricks() {
  const B = [
    [18, 34, 52, 15, C.brickA], [84, 30, 44, 15, C.brickB], [196, 32, 50, 15, C.brickA], [258, 36, 30, 15, C.brickB],
    [16, 96, 30, 14, C.brickB], [18, 176, 34, 14, C.brickA], [258, 84, 32, 14, C.brickA], [256, 196, 34, 14, C.brickB],
    [120, 214, 54, 12, C.brickB],
  ];
  return B.map(([x, y, w, h, tone]) =>
    `<rect x="${x + 1.2}" y="${f(y + 1.8)}" width="${w}" height="${h}" rx="2" fill="#3a240e" opacity=".18"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.paperEdge}" stroke="${C.paperEdge}" stroke-width="2.4"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${tone}" stroke="#8a6d35" stroke-width=".8"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#ele-grain)" opacity=".18"/>`).join("");
}
// Thatch fringe along the top of the wall (a plain shelter eave; only its top band shows
// above the wooden screen rail).
function thatchEave() {
  const strokes = [14, 46, 78, 110, 142, 174, 206, 238, 270].map(x => `<path d="M${x} 1v8" stroke="${C.thatchDk}" stroke-width="1.1" opacity=".55"/>`).join("");
  return `<path d="M-2 -2H302V7l-15 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6-17 6-17-6z" fill="${C.thatch}" stroke="${C.thatchDk}" stroke-width="1.2"/>${strokes}`;
}
// Rammed-earth floor bands with contour lines, pebbles and a woven straw mat the figure and
// the lantern stand on. Static decoration only; it never covers the elephant or the paper.
function floorBands() {
  const matD = "M70 304L292 300L298 324L64 328Z";
  const pebbles = [[52, 286], [238, 278], [278, 292]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.8" fill="${C.stone}" stroke="${C.paperEdge}" stroke-width="1.2"/>`).join("");
  return `<path d="M0 232H${W}V260Q150 252 0 260Z" fill="${C.earthB}"/>` +
    `<path d="M0 256H${W}V294Q150 286 0 294Z" fill="${C.moss}"/>` +
    `<path d="M0 290H${W}V${H}H0Z" fill="${C.mossDk}"/>${weave()}` +
    `<path d="M14 268Q90 264 170 268M120 282Q210 278 288 283" stroke="#33401e" fill="none" stroke-width="1.1" opacity=".5"/>${pebbles}` +
    edgePath(matD) +
    `<path d="${matD}" fill="${C.strawMat}" stroke="${C.strawDk}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="${matD}" fill="url(#ele-grain)" opacity=".2"/>` +
    `<path d="M69 308H294M67.5 314H295.5M66 320H297M110 303V326M170 302V325M230 301V324" stroke="${C.strawDk}" stroke-width="1" opacity=".55" fill="none"/>`;
}

// ele-cut sits on an inner <g> inside each animated group, never on an ancestor of
// .flap/.sway/.swish/.breath/.lid: WebKit does not update CSS animations in a filtered subtree.
export const PART_SVG = {
  foreleg: () => `<g class="p p-foreleg" data-part="foreleg"><g filter="url(#ele-cut)">
    ${edgePath("M128 146H170L170 176 168 212C168 221 162 224 150 224 136 224 130 221 130 212L128 176Z")}
    <path d="M128 146H170L170 176 168 212C168 221 162 224 150 224 136 224 130 221 130 212L128 176Z" fill="url(#ele-skin)" stroke="${C.edge}" stroke-width="1.3" stroke-linejoin="round"/>${clayPath("M128 146H170L170 176 168 212C168 221 162 224 150 224 136 224 130 221 130 212L128 176Z")}${grainPath("M128 146H170L170 176 168 212C168 221 162 224 150 224 136 224 130 221 130 212L128 176Z")}
    <path d="M131 190Q149 196 168 190M131 200Q149 206 168 200M133 174Q149 179 166 173" fill="none" stroke="${C.skinDark}" stroke-width="1.1" opacity=".7"/>
    <path d="M141 160V215M158 164V214" stroke="${C.skinB}" stroke-width="1" opacity=".35" fill="none"/>
    ${[136, 146, 156, 165].map(x => `<ellipse cx="${x}" cy="220.5" rx="3.6" ry="3" fill="${C.ivory}" stroke="${C.edge}" stroke-width=".8"/>`).join("")}
  </g></g>`,
  body: () => `<g class="p p-body" data-part="body"><g class="breath"><g filter="url(#ele-cut)">
    <path d="M176 150H200L198 212C198 220 194 224 185 224 177 224 175 220 175 214Z" fill="${C.skinB}" stroke="${C.edge}" stroke-width="1.2"/>
    <path d="M212 150H240L238 212C238 220 234 224 226 224 218 224 214 220 214 214Z" fill="${C.skinB}" stroke="${C.edge}" stroke-width="1.2"/>
    ${edgePath("M104 78C125 56 175 54 218 60 250 64 270 82 270 116 270 148 262 166 244 168L148 168C124 168 106 146 104 118Z")}
    <path d="M104 78C125 56 175 54 218 60 250 64 270 82 270 116 270 148 262 166 244 168L148 168C124 168 106 146 104 118Z" fill="url(#ele-skin)" stroke="${C.edge}" stroke-width="1.4" stroke-linejoin="round"/>${clayPath("M104 78C125 56 175 54 218 60 250 64 270 82 270 116 270 148 262 166 244 168L148 168C124 168 106 146 104 118Z")}${grainPath("M104 78C125 56 175 54 218 60 250 64 270 82 270 116 270 148 262 166 244 168L148 168C124 168 106 146 104 118Z")}
    <path d="M118 70C150 60 190 60 222 66" fill="none" stroke="#b3a99d" stroke-width="2" opacity=".55" stroke-linecap="round"/>
    <path d="M150 96C164 108 172 122 168 142M186 74C196 92 198 112 192 134M222 84C232 100 234 122 226 142M240 108C248 120 250 136 244 152M170 150C190 156 214 158 240 156" fill="none" stroke="${C.skinDark}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>
    <path d="M148 168C124 168 106 146 104 118L108 118C112 146 128 160 150 162ZM150 160H244C256 158 262 150 266 138L270 120C270 148 262 166 244 168L150 168Z" fill="${C.skinDark}" opacity=".35"/>
    ${Array.from({ length: 26 }, (_, i) => `<circle cx="${f(130 + hash(i + 200) * 130)}" cy="${f(70 + hash(i + 300) * 90)}" r=".9" fill="${C.skinDark}" opacity=".5"/>`).join("")}
  </g></g></g>`,
  hindleg: () => `<g class="p p-hindleg" data-part="hindleg"><g filter="url(#ele-cut)">
    ${edgePath("M224 142C222 112 272 108 268 142L268 176 266 212C266 221 260 224 248 224 236 224 230 221 230 212L224 176Z")}
    <path d="M224 142C222 112 272 108 268 142L268 176 266 212C266 221 260 224 248 224 236 224 230 221 230 212L224 176Z" fill="url(#ele-skin)" stroke="${C.edge}" stroke-width="1.3" stroke-linejoin="round"/>${clayPath("M224 142C222 112 272 108 268 142L268 176 266 212C266 221 260 224 248 224 236 224 230 221 230 212L224 176Z")}${grainPath("M224 142C222 112 272 108 268 142L268 176 266 212C266 221 260 224 248 224 236 224 230 221 230 212L224 176Z")}
    <path d="M232 128C244 118 260 120 266 132" fill="none" stroke="#b3a99d" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>
    <path d="M226 170Q246 182 268 172M230 196Q248 203 266 196M228 150C238 158 256 160 268 152" fill="none" stroke="${C.skinDark}" stroke-width="1.1" opacity=".65"/>
    ${[236, 246, 256].map(x => `<ellipse cx="${x}" cy="220.5" rx="3.6" ry="3" fill="${C.ivory}" stroke="${C.edge}" stroke-width=".8"/>`).join("")}
  </g></g>`,
  tail: () => `<g class="p p-tail" data-part="tail"><g class="swish"><g filter="url(#ele-cut)">
    <path d="M268 92C277 108 281 128 278 150" fill="none" stroke="${C.paperEdge}" stroke-width="8.6" stroke-linecap="round"/>
    <path d="M268 92C277 108 281 128 278 150" fill="none" stroke="${C.edge}" stroke-width="6.4" stroke-linecap="round"/>
    <path d="M268 92C277 108 281 128 278 150" fill="none" stroke="${C.skinB}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M278 148L272 170M278 148L277 173M278 148L282 172M278 148L287 168M278 148L275 172" stroke="${C.edge}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M278 150L274 168M278 150L284 167" stroke="#2c2722" stroke-width="1.4" stroke-linecap="round"/>
  </g></g></g>`,
  ear: () => `<g class="p p-ear" data-part="ear"><g class="flap"><g filter="url(#ele-cut)">
    ${edgePath("M110 66C146 56 182 76 178 104 175 128 156 146 138 153 122 140 110 112 110 66Z")}
    <path d="M110 66C146 56 182 76 178 104 175 128 156 146 138 153 122 140 110 112 110 66Z" fill="#8b7f75" stroke="${C.edge}" stroke-width="1.4" stroke-linejoin="round"/>${clayPath("M110 66C146 56 182 76 178 104 175 128 156 146 138 153 122 140 110 112 110 66Z")}${grainPath("M110 66C146 56 182 76 178 104 175 128 156 146 138 153 122 140 110 112 110 66Z")}
    <path d="M118 74C146 68 170 82 168 104 166 122 152 138 138 146 128 132 120 110 118 74Z" fill="#a8857c" opacity=".75"/>
    <path d="M122 80C142 90 154 102 158 116M126 100C138 108 146 120 146 134M138 74C150 82 160 92 164 102" fill="none" stroke="#7d5f58" stroke-width="1" opacity=".7"/>
    <path d="M112 68C146 58 182 78 178 104" fill="none" stroke="#6e655d" stroke-width="3" opacity=".6" stroke-linecap="round"/>
  </g></g></g>`,
  head: () => `<g class="p p-head" data-part="head"><g filter="url(#ele-cut)">
    ${edgePath("M108 86C108 62 96 44 78 42 66 40 56 46 50 58 44 72 46 96 54 112 58 122 62 132 66 142 76 150 90 152 100 150 110 140 110 112 108 86Z")}
    <path d="M108 86C108 62 96 44 78 42 66 40 56 46 50 58 44 72 46 96 54 112 58 122 62 132 66 142 76 150 90 152 100 150 110 140 110 112 108 86Z" fill="url(#ele-skin)" stroke="${C.edge}" stroke-width="1.4" stroke-linejoin="round"/>${clayPath("M108 86C108 62 96 44 78 42 66 40 56 46 50 58 44 72 46 96 54 112 58 122 62 132 66 142 76 150 90 152 100 150 110 140 110 112 108 86Z")}${grainPath("M108 86C108 62 96 44 78 42 66 40 56 46 50 58 44 72 46 96 54 112 58 122 62 132 66 142 76 150 90 152 100 150 110 140 110 112 108 86Z")}
    <path d="M78 44C80 56 80 68 76 78" fill="none" stroke="${C.skinDark}" stroke-width="1.3" opacity=".7" stroke-linecap="round"/>
    <path d="M56 60C60 52 70 48 78 48M88 48C98 52 104 62 106 74" fill="none" stroke="#b3a99d" stroke-width="2" opacity=".5" stroke-linecap="round"/>
    <path d="M60 84C66 80 72 80 78 82M60 102C68 108 80 110 92 108M92 118C98 126 98 136 94 144" fill="none" stroke="${C.skinDark}" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>
    <circle cx="92" cy="96" r="2.2" fill="${C.skinDark}" opacity=".6"/>
    <g class="eye"><ellipse cx="72" cy="93" rx="4.4" ry="3.6" fill="#d9cfc2"/><circle cx="72" cy="93" r="2.7" fill="#241f1b"/><circle cx="71" cy="92" r=".9" fill="#fff"/></g>
    <path d="M65 88C68 85 73 85 77 87" fill="none" stroke="${C.edge}" stroke-width="1" stroke-linecap="round"/>
  </g><ellipse class="lid" cx="72" cy="93" rx="5" ry="4" fill="#85796f" stroke="${C.edge}" stroke-width=".8"/></g>`,
  trunk: () => `<g class="p p-trunk" data-part="trunk"><g class="sway"><g filter="url(#ele-cut)">
    ${edgePath("M52 116C40 140 30 172 32 200 33 212 40 218 48 217 56 216 58 208 57 198 56 176 68 154 98 148 92 134 70 118 52 116Z")}
    <path d="M52 116C40 140 30 172 32 200 33 212 40 218 48 217 56 216 58 208 57 198 56 176 68 154 98 148 92 134 70 118 52 116Z" fill="url(#ele-skin)" stroke="${C.edge}" stroke-width="1.4" stroke-linejoin="round"/>${clayPath("M52 116C40 140 30 172 32 200 33 212 40 218 48 217 56 216 58 208 57 198 56 176 68 154 98 148 92 134 70 118 52 116Z")}${grainPath("M52 116C40 140 30 172 32 200 33 212 40 218 48 217 56 216 58 208 57 198 56 176 68 154 98 148 92 134 70 118 52 116Z")}
    <g fill="none" stroke="${C.skinDark}" stroke-width="1.2" opacity=".6" stroke-linecap="round">${trunkRings()}</g>
    <path d="M44 128C38 148 34 172 36 196" fill="none" stroke="#b3a99d" stroke-width="2" opacity=".45" stroke-linecap="round"/>
    <path d="M34 207C36 212 42 214 48 213" fill="none" stroke="${C.skinDark}" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>
    <ellipse cx="40" cy="214" rx="2" ry="1.2" fill="${C.skinDark}"/><ellipse cx="50" cy="214.5" rx="2" ry="1.2" fill="${C.skinDark}"/>
  </g></g></g>`,
  tusk: () => `<g class="p p-tusk" data-part="tusk"><g filter="url(#ele-cut)">
    ${edgePath("M96 141C90 158 80 172 66 181 61 184 58 179 63 175 73 167 81 154 86 139Z")}
    <path d="M96 141C90 158 80 172 66 181 61 184 58 179 63 175 73 167 81 154 86 139Z" fill="${C.ivory}" stroke="#8a7d63" stroke-width="1.2" stroke-linejoin="round"/>${grainPath("M96 141C90 158 80 172 66 181 61 184 58 179 63 175 73 167 81 154 86 139Z", 0.14)}
    <path d="M90 146C86 158 78 168 68 177" fill="none" stroke="#d6c9a8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <path d="M85 140C90 144 94 144 97 141" fill="none" stroke="${C.edge}" stroke-width="1" opacity=".6"/>
  </g></g>`
};
export const PART_DRAW_ORDER = ["foreleg", "body", "hindleg", "tail", "ear", "head", "trunk", "tusk"];

// Neutral silhouette figure, drawn in local units 0..40 x 0..80. Indigo cloth, no face, no hair detail.
// `arms` = which arm is the pointing arm is chosen by the view through CSS classes (.arm-l/.arm-r).
export function figureInner() {
  return `<g class="fig-all"><g class="fig-breath">
    <path d="M13 24C13 19 27 19 27 24L34 76C34 80 6 80 6 76Z" fill="${C.indigo}" stroke="${C.indigoHi}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M11 45H29L29.6 50H10.4Z" fill="${C.terra}"/>
    <path d="M15 58H25M15 65H25" stroke="${C.paperEdge}" stroke-width="1" stroke-dasharray="2 2" opacity=".55" fill="none"/>
    <path d="M20 24L20 78" stroke="${C.indigoHi}" stroke-width=".8" opacity=".5"/>
    <g class="fig-arm arm-l"><path d="M13 27L13 47" stroke="${C.indigo}" stroke-width="5.2" stroke-linecap="round"/><circle cx="13" cy="48" r="3" fill="${C.indigo}"/></g>
    <g class="fig-arm arm-r"><path d="M27 27L27 47" stroke="${C.indigo}" stroke-width="5.2" stroke-linecap="round"/><circle cx="27" cy="48" r="3" fill="${C.indigo}"/></g>
    <g class="fig-head"><path d="M17 20H23V25H17Z" fill="${C.indigo}"/><circle cx="20" cy="13" r="7.2" fill="${C.indigo}" stroke="${C.indigoHi}" stroke-width="1.2"/><circle cx="20" cy="5.4" r="3.2" fill="${C.indigo}" stroke="${C.indigoHi}" stroke-width="1"/></g>
  </g></g>`;
}
export function figureSvg(cls = "") {
  return `<svg class="ele-fig ${cls}" viewBox="0 0 40 82" aria-hidden="true" focusable="false">${figureInner()}</svg>`;
}

export function defs() {
  return `<defs>
    <linearGradient id="ele-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skinA}"/><stop offset="1" stop-color="${C.skinB}"/></linearGradient>
    <linearGradient id="ele-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.wallA}"/><stop offset="1" stop-color="${C.wallB}"/></linearGradient>
    <linearGradient id="ele-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.paperA}"/><stop offset="1" stop-color="${C.paperB}"/></linearGradient>
    <linearGradient id="ele-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.woodHi}"/><stop offset="1" stop-color="${C.wood}"/></linearGradient>
    <radialGradient id="ele-glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset=".7" stop-color="#ffd87a" stop-opacity=".18"/><stop offset="1" stop-color="#ffd87a" stop-opacity="0"/></radialGradient>
    <radialGradient id="ele-lamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd87a" stop-opacity="0"/></radialGradient>
    <linearGradient id="ele-clayshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".14"/><stop offset=".35" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".26"/></linearGradient>
    <pattern id="ele-grain" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M2 3l3 1M9 2l2 2M4 9l3-1M11 8l-2 2M7 12l2-2M1 7l3 1" stroke="#5a3d1c" stroke-width=".5" stroke-linecap="round" opacity=".5" fill="none"/></pattern>
    <pattern id="ele-woodgrain" width="10" height="22" patternUnits="userSpaceOnUse"><path d="M3 0Q5 6 3 11T3 22M8 0Q6 8 8 14T8 22" stroke="#4a2a17" stroke-width=".8" fill="none" opacity=".45"/></pattern>
    <filter id="ele-cut" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.3" flood-color="#2b2118" flood-opacity=".38"/></filter>
    <filter id="ele-soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.4" flood-color="#2b2118" flood-opacity=".32"/></filter>
    <mask id="ele-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g class="ele-hole"><circle r="${HOLE_R}" fill="#000"/></g></mask>
  </defs>`;
}

export function stageSvg({ label }) {
  return `<svg class="ele-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" focusable="false">
  ${defs()}
  <g class="ele-layer" data-layer="wall" aria-hidden="true">
    <rect width="${W}" height="232" fill="url(#ele-wall)"/>
    ${bricks()}
    <path d="M0 226H${W}" stroke="#a98a52" stroke-width="2" opacity=".6"/>
    ${thatchEave()}
  </g>
  <g class="ele-layer" data-layer="floor" aria-hidden="true">
    ${floorBands()}
    <ellipse cx="150" cy="226" rx="140" ry="6" fill="#2b2118" opacity=".18"/>
  </g>
  <g class="ele-elephant">${PART_DRAW_ORDER.map(k => PART_SVG[k]()).join("")}</g>
  <g class="ele-lifted-marks"></g>
  <g class="ele-glowpos"><circle r="${HOLE_R + 6}" fill="url(#ele-glow)"/></g>
  <g class="ele-screen">
    <rect x="1" y="8" width="10" height="224" rx="3" fill="url(#ele-wood)" stroke="#4a2a17" stroke-width="1" filter="url(#ele-soft)"/>
    <rect x="289" y="8" width="10" height="224" rx="3" fill="url(#ele-wood)" stroke="#4a2a17" stroke-width="1" filter="url(#ele-soft)"/>
    <rect class="ele-mat-overlay" x="1" y="8" width="10" height="224" rx="3" fill="url(#ele-woodgrain)" opacity=".55"/>
    <rect class="ele-mat-overlay" x="289" y="8" width="10" height="224" rx="3" fill="url(#ele-woodgrain)" opacity=".55"/>
    <ellipse cx="6" cy="120" rx="2.2" ry="3.4" fill="#4a2a17" opacity=".55"/><ellipse cx="294" cy="150" rx="2.2" ry="3.4" fill="#4a2a17" opacity=".55"/>
    <g class="ele-paper-wrap"><g mask="url(#ele-mask)"><g class="ele-paper">
      <rect x="11" y="${PAPER_Y0}" width="278" height="${PAPER_Y1 - PAPER_Y0}" fill="url(#ele-paper)" filter="url(#ele-soft)"/>
      ${fibres()}
      <rect class="ele-mat-overlay" x="11" y="${PAPER_Y0}" width="278" height="${PAPER_Y1 - PAPER_Y0}" fill="url(#ele-grain)" opacity=".3"/>
      <path d="M24 34V214M276 34V214" stroke="${C.terra}" stroke-width="1" stroke-dasharray="5 4" opacity=".45" fill="none"/>
      <rect x="11" y="${PAPER_Y0}" width="278" height="9" fill="${C.indigo}" opacity=".92"/>
      <rect x="11" y="${PAPER_Y1 - 9}" width="278" height="9" fill="${C.indigo}" opacity=".92"/>
      <path d="M11 ${PAPER_Y0 + 9}H289M11 ${PAPER_Y1 - 9}H289" stroke="${C.ochre}" stroke-width="1.6"/>
      <g fill="${C.terra}" opacity=".5">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${38 + i * 45} ${PAPER_Y1 - 6.5}l4 -3 4 3 -4 3z"/>`).join("")}</g>
    </g></g></g>
    <rect x="3" y="10" width="294" height="13" rx="6.5" fill="url(#ele-wood)" stroke="#4a2a17" stroke-width="1.1" filter="url(#ele-soft)"/>
    <rect class="ele-mat-overlay" x="3" y="10" width="294" height="13" rx="6.5" fill="url(#ele-woodgrain)" opacity=".5"/>
    <circle cx="9" cy="16.5" r="3.2" fill="${C.ochre}" stroke="#4a2a17" stroke-width=".8"/><circle cx="291" cy="16.5" r="3.2" fill="${C.ochre}" stroke="#4a2a17" stroke-width=".8"/>
    <g class="ele-cord"><path d="M272 22V70" stroke="${C.terra}" stroke-width="3" stroke-linecap="round"/><path d="M272 22V70" stroke="#e29a7e" stroke-width="1" stroke-dasharray="3 3"/><circle cx="272" cy="73" r="5.5" fill="${C.terra}" stroke="#7d3420" stroke-width="1"/><path d="M269 78l-1 8M272 78v9M275 78l1 8" stroke="${C.terra}" stroke-width="1.6" stroke-linecap="round"/></g>
    <rect x="3" y="224" width="294" height="9" rx="3" fill="url(#ele-wood)" stroke="#4a2a17" stroke-width="1"/>
    <rect class="ele-mat-overlay" x="3" y="224" width="294" height="9" rx="3" fill="url(#ele-woodgrain)" opacity=".5"/>
  </g>
  <g class="ele-ring"><circle r="${HOLE_R + 1.6}" fill="none" stroke="#2b2118" stroke-opacity=".28" stroke-width="5"/><circle r="${HOLE_R + 0.6}" fill="none" stroke="url(#ele-wood)" stroke-width="3.4"/><circle r="${HOLE_R - 1}" fill="none" stroke="#ffe9a8" stroke-opacity=".7" stroke-width="1.2"/></g>
  <g class="ele-pointer"><circle r="${HOLE_R - 4}" fill="none" stroke="${C.terra}" stroke-width="2.6" stroke-dasharray="6 5"/></g>
  <g class="ele-lantern" transform="translate(246 270)">
    <ellipse cx="0" cy="44" rx="30" ry="8" fill="#2b2118" opacity=".2"/>
    <circle class="lamp-glow" cx="0" cy="22" r="40" fill="url(#ele-lamp)" opacity=".55"/>
    <path d="M-15 45H15L11 52H-11Z" fill="${C.terra}" stroke="#7d3420" stroke-width="1.2"/><ellipse cx="0" cy="52" rx="14" ry="2.6" fill="${C.terra}" stroke="#7d3420" stroke-width="1"/>
    <rect x="-14" y="8" width="28" height="36" rx="9" fill="#f6d98e" stroke="${C.terra}" stroke-width="2.4" filter="url(#ele-soft)"/>
    <rect class="ele-mat-overlay" x="-14" y="8" width="28" height="36" rx="9" fill="url(#ele-grain)" opacity=".18"/>
    <path d="M-14 20H14M-14 32H14" stroke="${C.terra}" stroke-width="1.4" opacity=".7"/>
    <rect x="-11" y="4" width="22" height="5" rx="2" fill="${C.wood}"/><rect x="-11" y="43" width="22" height="5" rx="2" fill="${C.wood}"/>
  </g>
  <g class="ele-person" transform="translate(132 248) scale(.98)"><ellipse cx="20" cy="78" rx="22" ry="4" fill="#2b2118" opacity=".25"/>${figureInner()}</g>
</svg>`;
}

// Where the figure's shoulders are in stage units (used to aim the pointing arm).
export const FIGURE = Object.freeze({ x: 132, y: 248, scale: 0.98, shoulderL: [13, 27], shoulderR: [27, 27] });
