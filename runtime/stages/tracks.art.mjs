// Procedural paper-cut art for the "tracks" stage. Pure string builders (no DOM, no clock,
// no random): modern artistic reconstruction, not a depiction of anything the sources describe.
export const P = Object.freeze({
  skyTop: "#f6e3a8", skyBottom: "#fdf3d6", hillFar: "#a7adc0", hillMid: "#97a778",
  moss: "#6b7d3a", mossD: "#4f5f2c", mossL: "#8da04f", mossXL: "#a9b868",
  bark: "#8a5a3c", barkD: "#6a4228", barkL: "#a87450",
  ochre: "#c8923f", path: "#e4c07f", pathD: "#d2a863", ground: "#b98c4a", groundD: "#9d7236",
  terracotta: "#b5573a", terracottaD: "#8f4029", indigo: "#35457a", indigoD: "#27345e", straw: "#e6c35c",
  skin: "#d9a97d", skinD: "#b98558", hair: "#3b2a22", cloth: "#d6c08a",
  edge: "rgba(64,40,20,.42)", mud: "#7d5f3a", mudD: "#5d4528", pale: "#ecd6a6",
  eleph: "#a0948a", elephD: "#7e7268", elephEdge: "#5f564e", elephEar: "#938780", elephIn: "#c9aa9b", ivory: "#f2ead4"
});

const f = n => Math.round(n * 100) / 100;

// Tapered stroke along a centre line: points [[x,y],...], widths [w0,w1,...] (same length).
function taper(points, widths, steps = 8) {
  const pts = [], ws = [];
  for (let i = 0; i < points.length - 1; i++) {
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      pts.push([points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]);
      ws.push(widths[i] + (widths[i + 1] - widths[i]) * t);
    }
  }
  pts.push(points[points.length - 1]); ws.push(widths[widths.length - 1]);
  // light smoothing of the centre line
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < pts.length - 1; i++) {
      pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4];
    }
  }
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    L.push([pts[i][0] - dy * ws[i] / 2, pts[i][1] + dx * ws[i] / 2]);
    R.push([pts[i][0] + dy * ws[i] / 2, pts[i][1] - dx * ws[i] / 2]);
  }
  const all = [...L, ...R.reverse()];
  return "M" + all.map(p => f(p[0]) + "," + f(p[1])).join(" L") + " Z";
}

// ---------------------------------------------------------------- elephant (anatomically plausible)
// Local coordinates: ground y = 0, shoulder top y = -100, faces LEFT, body x 2..116.
const E_BODY = "M6,-58 C2,-82 20,-101 50,-103 C78,-105 100,-100 111,-86 C119,-76 118,-58 113,-46 C100,-38 40,-38 16,-45 C9,-48 7,-52 6,-58 Z";
const E_HEAD = "M14,-96 C0,-113 -32,-113 -46,-92 C-52,-80 -50,-64 -46,-54 C-40,-47 -30,-45 -20,-46 C-4,-47 10,-58 16,-72 Z";
const E_EAR = "M10,-98 C32,-111 56,-93 50,-62 C46,-40 30,-34 22,-46 C14,-58 8,-78 10,-98 Z";
const E_EAR_IN = "M16,-90 C32,-98 46,-86 42,-64 C39,-50 30,-46 26,-54 C20,-64 15,-76 16,-90 Z";
const E_LEG_FN = "M10,-50 C8,-30 10,-12 12,-4 L12,0 L36,0 L36,-4 C38,-14 38,-34 36,-50 Z";
const E_LEG_FF = "M34,-50 C32,-30 34,-12 36,-4 L36,0 L58,0 L58,-4 C60,-14 60,-34 58,-50 Z";
const E_LEG_HN = "M90,-52 C85,-34 88,-18 90,-4 L90,0 L114,0 L114,-4 C118,-20 120,-40 116,-58 Z";
const E_LEG_HF = "M70,-50 C66,-34 68,-18 70,-4 L70,0 L92,0 L92,-4 C95,-20 96,-40 92,-52 Z";
const E_TRUNK_PTS = [[-38, -58], [-46, -40], [-51, -22], [-50, -8], [-57, -1]];
const E_TRUNK = taper(E_TRUNK_PTS, [26, 21, 15, 11, 7]);
const E_TUSK = taper([[-40, -54], [-56, -48], [-68, -38], [-72, -27]], [8, 5.5, 3, 0.8]);

function toenails(x0, y, n, step) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<ellipse cx="${f(x0 + i * step)}" cy="${y}" rx="3.4" ry="2.6" fill="${P.ivory}" stroke="${P.elephEdge}" stroke-width=".6"/>`;
  return s;
}

export function elephant() {
  const e = `stroke="${P.elephEdge}" stroke-width="1.2" stroke-linejoin="round"`;
  return `<g class="el">
  <ellipse cx="60" cy="1" rx="86" ry="7" fill="rgba(60,40,20,.28)"/>
  <path d="${E_LEG_HF}" fill="${P.elephD}" ${e}/>${toenails(73, -3, 3, 7)}
  <path d="${E_LEG_FF}" fill="${P.elephD}" ${e}/>${toenails(39, -3, 3, 7)}
  <g class="el-tail"><path d="M114,-84 C123,-74 124,-58 121,-44" fill="none" stroke="${P.elephEdge}" stroke-width="3" stroke-linecap="round"/><ellipse cx="121" cy="-40" rx="3" ry="6" fill="${P.hair}"/></g>
  <g class="el-torso">
    <path d="${E_BODY}" fill="${P.eleph}" ${e}/>
    <path d="M30,-46 C50,-40 90,-40 108,-48" fill="none" stroke="${P.elephEdge}" stroke-opacity=".35" stroke-width="2"/>
    <path d="M40,-92 C54,-88 72,-90 86,-84 M30,-80 C44,-74 66,-76 80,-70" fill="none" stroke="${P.elephEdge}" stroke-opacity=".28" stroke-width="1.2"/>
  </g>
  <path d="${E_LEG_HN}" fill="${P.eleph}" ${e}/>
  <path d="M88,-26 C92,-23 100,-23 104,-26" fill="none" stroke="${P.elephEdge}" stroke-opacity=".4" stroke-width="1.2"/>${toenails(93, -3, 3, 7)}
  <path d="${E_LEG_FN}" fill="${P.eleph}" ${e}/>
  <path d="M12,-30 C17,-27 28,-27 34,-30" fill="none" stroke="${P.elephEdge}" stroke-opacity=".4" stroke-width="1.2"/>${toenails(15, -3, 3, 7)}
  <g class="el-head">
    <path d="${E_HEAD}" fill="${P.eleph}" ${e}/>
    <path d="M-30,-104 C-22,-98 -8,-98 4,-102" fill="none" stroke="${P.elephEdge}" stroke-opacity=".3" stroke-width="1.2"/>
    <path d="M-44,-58 C-34,-54 -26,-54 -20,-56" fill="none" stroke="${P.elephEdge}" stroke-opacity=".5" stroke-width="1.4"/>
    <g class="el-trunk"><path d="${E_TRUNK}" fill="${P.eleph}" ${e}/>
      <path d="M-44,-46 C-40,-44 -36,-44 -33,-46 M-48,-32 C-44,-30 -40,-30 -37,-32 M-50,-18 C-47,-16 -44,-16 -42,-18" fill="none" stroke="${P.elephEdge}" stroke-opacity=".45" stroke-width="1.1"/></g>
    <path d="${E_TUSK}" fill="${P.ivory}" stroke="${P.elephEdge}" stroke-width=".9"/>
    <g class="el-eye"><ellipse cx="-31" cy="-77" rx="2.7" ry="2.7" fill="#2d211b"/><circle cx="-30.2" cy="-77.9" r=".8" fill="#fff"/></g>
    <path d="M-36,-83 C-33,-85 -28,-85 -25,-83" fill="none" stroke="${P.elephEdge}" stroke-opacity=".5" stroke-width="1"/>
  </g>
  <g class="el-ear"><path d="${E_EAR}" fill="${P.elephEar}" ${e}/><path d="${E_EAR_IN}" fill="${P.elephIn}" opacity=".75"/></g>
</g>`;
}

// Flat silhouette for the thought bubble (uses currentColor). tusks: bigger elephant with tusks.
export function elephantSilhouette(tusks) {
  return `<g fill="currentColor"><path d="${E_LEG_HF}"/><path d="${E_LEG_FF}"/><path d="${E_BODY}"/><path d="${E_LEG_HN}"/><path d="${E_LEG_FN}"/><path d="${E_HEAD}"/><path d="${E_TRUNK}"/><path d="${E_EAR}"/>${tusks ? `<path d="${E_TUSK}" opacity=".55"/>` : ""}</g>`;
}

// ---------------------------------------------------------------- the tracker (ordinary person)
// Local coordinates: feet at (0,0), facing RIGHT, standing height about 128 units (scaled by caller).
// Joints: hip (0,-54), knee (0,-27), ankle (0,-1), shoulder (0,-92), elbow (0,19 in arm space), neck (0,-98).
export function tracker() {
  const sk = P.skin, ed = `stroke="${P.edge}" stroke-width="1" stroke-linejoin="round"`;
  const leg = (cls, shade) => `<g class="p-leg ${cls}"><path d="M-6.4,-56 C-7.2,-42 -6.4,-32 -5.2,-26 L5.4,-26 C6.6,-32 7.4,-42 6.4,-56 Z" fill="${shade}" ${ed}/>
      <g class="p-shin ${cls}-s"><path d="M-5.2,-27 C-5.6,-14 -4.6,-6 -4,-1 L4.6,-1 C5.2,-6 5.6,-14 5.4,-27 Z" fill="${shade}" ${ed}/>
        <path d="M-5.4,-13 L5.6,-13" stroke="${P.terracotta}" stroke-width="2.2"/>
        <g class="p-foot ${cls}-f"><path d="M-5,-2.4 C-5.4,1 -4,2.4 0,2.4 L9,2.4 C12.4,2.4 12.4,-1.2 9,-2.4 Z" fill="${sk}" ${ed}/></g></g></g>`;
  const staff = `<g class="p-staff"><path d="M0,22 L0,92" stroke="${P.barkD}" stroke-width="3.2" stroke-linecap="round"/></g>`;
  const arm = (cls, sleeve, extra) => `<g class="p-arm ${cls}"><path d="M-4.6,-3 C-5.4,8 -5,14 -4.2,20 L4.4,20 C5.2,14 5.4,8 4.6,-3 Z" fill="${sleeve}" ${ed}/>
      <g class="p-fore ${cls}-f">${extra || ""}<path d="M-3.6,19 C-3.8,26 -3.2,32 -2.6,38 L3,38 C3.6,32 4,26 3.8,19 Z" fill="${sk}" ${ed}/>
        <circle cx="0" cy="39.4" r="3.8" fill="${sk}" ${ed}/></g></g>`;
  return `<g class="tp">
  <ellipse cx="2" cy="1" rx="22" ry="4" fill="rgba(60,40,20,.28)"/>
  <g class="p-flip"><g class="p-bob">
    ${leg("p-leg-b", "#bda775")}
    ${leg("p-leg-f", P.cloth)}
    <g class="p-upper"><g class="p-chest">
      <g class="p-shoulder" style="transform:translate(0,-92px)">${arm("p-arm-b", P.indigoD, staff)}</g>
      <path class="p-bundle" d="M-18,-98 C-30,-96 -32,-70 -22,-62 C-14,-58 -8,-64 -8,-74 L-6,-96 Z" fill="${P.terracotta}" ${ed}/>
      <path d="M-26,-84 C-22,-80 -16,-80 -12,-84" fill="none" stroke="${P.terracottaD}" stroke-width="1.4"/>
      <g class="p-torso">
        <path d="M-10,-94 C-13,-80 -12,-66 -10,-54 L10,-54 C12,-66 12,-80 9,-94 C4,-97 -5,-97 -10,-94 Z" fill="${P.indigo}" ${ed}/>
        <path d="M-10.6,-60 L10.6,-60 L10.2,-55 L-10.2,-55 Z" fill="${P.terracotta}"/>
        <path d="M-4,-93 L1,-80" stroke="${P.indigoD}" stroke-width="1.2" fill="none"/>
      </g>
      <g class="p-head">
        <path d="M-3.4,-96 L-3.4,-102 L3.6,-102 L3.6,-96 Z" fill="${P.skinD}" ${ed}/>
        <path d="M-9.5,-110 C-9.8,-118 -3,-124 4,-123 C11,-122 13.5,-116 12.6,-110 C12.4,-105 10.6,-101 6,-100 C0,-99 -8,-100 -9.5,-110 Z" fill="${sk}" ${ed}/>
        <path d="M12.4,-112 C15.2,-111 15.2,-108 12.7,-107.6" fill="${sk}" ${ed}/>
        <path d="M-10.2,-112 C-10.6,-122 -2,-128 6,-126 C12,-124.5 14,-119 13,-114 C10,-117 4,-118 -3,-116 C-6,-115 -8,-114 -10.2,-112 Z" fill="${P.straw}" ${ed}/>
        <path d="M-10.4,-111 C-12,-106 -11,-103 -8,-103 L-8.6,-110 Z" fill="${P.hair}"/>
        <path d="M-6,-113 C-1,-115 5,-115 10,-113.6" fill="none" stroke="${P.ochre}" stroke-width="1.6"/>
        <ellipse cx="-4" cy="-108.6" rx="2" ry="2.8" fill="${P.skinD}"/>
        <g class="p-eye"><ellipse cx="6.4" cy="-110" rx="1.5" ry="1.9" fill="#2a1d18"/></g>
        <path d="M3.4,-113 C5.2,-114.2 7.8,-114.2 9.4,-113" fill="none" stroke="${P.hair}" stroke-width=".9"/>
        <path class="p-mouth" d="M5.5,-103.6 C7.4,-103 9.4,-103.4 10.4,-104.4" fill="none" stroke="#7a4a3a" stroke-width=".9"/>
      </g>
      <g class="p-shoulder" style="transform:translate(0,-92px)">${arm("p-arm-f", P.indigo)}</g>
    </g></g>
  </g></g>
</g>`;
}

// ---------------------------------------------------------------- forest, clues, layers
export const VB = Object.freeze({ w: 400, h: 440 });
export const HORIZON = 345;
export const FEET_Y = 384;
export const TRACKER_X = 46;
export const TRACKER_SCALE = 0.9;
export const STATION_W = 400;
export const PARALLAX = Object.freeze({ far: 0.22, mid: 0.55, main: 1, fg: 1.4 });
// Clue centre on screen (viewBox units) when the tracker stands at that station.
export const CLUE_AT = Object.freeze({
  prints: { x: 272, y: 398 },
  scrape: { x: 272, y: 196 },
  tusk: { x: 272, y: 152 },
  branch: { x: 272, y: 176 }
});
// Where the (offset) inspect button sits, so it never covers the clue itself.
export const CLUE_BTN_AT = Object.freeze({
  prints: { x: 272, y: 322 },
  scrape: { x: 338, y: 196 },
  tusk: { x: 338, y: 152 },
  branch: { x: 338, y: 176 }
});
export const ELEPHANT_AT = Object.freeze({ x: 196, y: 388, scale: 1.55 });

const ed = `stroke="${P.edge}" stroke-width="1" stroke-linejoin="round"`;

function blob(cx, cy, r, fill) {
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" ${ed}/>`;
}

function canopy(cx, cy, s, dark, light) {
  return blob(cx - 0.62 * s, cy + 0.2 * s, 0.62 * s, dark) + blob(cx + 0.66 * s, cy + 0.18 * s, 0.6 * s, dark) +
    blob(cx, cy - 0.28 * s, 0.8 * s, light) + blob(cx - 0.4 * s, cy + 0.12 * s, 0.5 * s, light) + blob(cx + 0.44 * s, cy + 0.1 * s, 0.46 * s, light);
}

function tree(x, base, h, w, opts = {}) {
  const dark = opts.dark || P.mossD, light = opts.light || P.moss, trunk = opts.trunk || P.bark;
  const top = base - h;
  const taperW = opts.straight ? w : w * 0.7;
  const body = `<path d="M${f(x - w / 2)},${base} C${f(x - w / 2)},${f(base - h * 0.4)} ${f(x - taperW / 2)},${f(base - h * 0.75)} ${f(x - taperW / 2)},${top} L${f(x + taperW / 2)},${top} C${f(x + taperW / 2)},${f(base - h * 0.75)} ${f(x + w / 2)},${f(base - h * 0.4)} ${f(x + w / 2)},${base} Z" fill="${trunk}" ${ed}/>`;
  let bark = "";
  for (let i = 0; i < 5; i++) {
    const bx = x - w / 2 + (i + 0.7) * (w / 5.4), y0 = base - h * (0.12 + 0.12 * ((i * 3) % 4)), y1 = y0 - h * 0.16;
    bark += `M${f(bx)},${f(y0)} L${f(bx + (i % 2 ? 1 : -1))},${f(y1)} `;
  }
  const side = `<path d="M${f(x + w * 0.12)},${base} L${f(x + w * 0.12)},${top + 6}" stroke="${P.barkD}" stroke-opacity=".35" stroke-width="${f(w * 0.28)}" fill="none"/>`;
  const crown = opts.noCanopy ? "" : canopy(x, top - 6, opts.crown || w * 2.6, dark, light);
  return `<g class="tr">${body}${side}<path d="${bark}" stroke="${P.barkD}" stroke-opacity=".5" stroke-width="1.2" fill="none"/>${crown}</g>`;
}

function grassTuft(x, y, s = 1, c = P.mossL) {
  return `<g class="gt" transform="translate(${f(x)},${f(y)}) scale(${s})"><path d="M-8,0 C-8,-10 -6,-16 -9,-22 C-3,-16 -2,-8 -1,0 Z M-1,0 C0,-12 2,-20 1,-28 C6,-20 6,-10 6,0 Z M5,0 C6,-8 9,-14 13,-18 C12,-10 11,-4 11,0 Z" fill="${c}" ${ed}/></g>`;
}

function leaf(x, y, len, rot, fill) {
  return `<path transform="translate(${f(x)},${f(y)}) rotate(${rot})" d="M0,0 C${f(len * 0.25)},${f(-len * 0.3)} ${f(len * 0.7)},${f(-len * 0.3)} ${f(len)},0 C${f(len * 0.7)},${f(len * 0.3)} ${f(len * 0.25)},${f(len * 0.3)} 0,0 Z" fill="${fill}" ${ed}/>`;
}

function leafSpray(x, y, s, rot, fill, fill2) {
  let out = "";
  for (let i = 0; i < 7; i++) out += leaf(0, 0, s * (0.7 + 0.08 * (i % 4)), -60 + i * 20 + (i % 2) * 5, i % 2 ? fill : fill2);
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})">${out}</g>`;
}

// A round elephant footprint: broad oval sole with four toenail marks along the front rim.
const PRINT = `<g><ellipse cx="0" cy="3" rx="22" ry="17" fill="rgba(70,45,20,.22)"/><ellipse cx="0" cy="0" rx="18" ry="15" fill="${P.mud}" ${ed}/><ellipse cx="-1" cy="1" rx="14" ry="11.2" fill="${P.mudD}"/><path d="M-11,-4 C-5,-8 6,-8 12,-4" fill="none" stroke="${P.barkL}" stroke-opacity=".45" stroke-width="1.2"/>` +
  [[-10, -9.6], [-3.4, -12.6], [3.4, -12.6], [10, -9.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="1.9" fill="${P.pale}" stroke="${P.mudD}" stroke-width=".7" transform="rotate(${x * 3.2} ${x} ${y})"/>`).join("") + `</g>`;

const TRUNK_PIECE = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${P.bark}"/><rect x="${w * 0.12}" y="${-h / 2}" width="${w * 0.28}" height="${h}" fill="${P.barkD}" opacity=".35"/>` +
  [-0.34, -0.14, 0.06, 0.3].map((k, i) => `<path d="M${f(w * k)},${-h / 2 + 4 + i * 7} l${i % 2 ? 1.2 : -1.2},${h * 0.32}" stroke="${P.barkD}" stroke-opacity=".5" stroke-width="1.2" fill="none"/>`).join("") +
  `<path d="M${-w / 2},${-h / 2} V${h / 2} M${w / 2},${-h / 2} V${h / 2}" stroke="${P.edge}" stroke-width="1" fill="none"/>`;

export function clueDefs() {
  const prints = `<g id="tk-art-prints"><g transform="translate(-22,7) rotate(-7)">${PRINT}</g><g transform="translate(23,-4) rotate(5)">${PRINT}</g></g>`;
  const scrape = `<g id="tk-art-scrape">${TRUNK_PIECE(44, 100)}<path d="M-9,-27 L-3,-31 L2,-26 L9,-30 L10,-8 L7,4 L10,16 L6,28 L0,24 L-6,30 L-10,16 L-7,2 L-10,-10 Z" fill="${P.pale}" ${ed}/><path d="M-5,-22 L-4,22 M0,-20 L1,20 M5,-18 L4,18" stroke="${P.barkL}" stroke-opacity=".6" stroke-width="1" fill="none"/><path d="M-9,-27 C-14,-34 -6,-38 -3,-31 Z" fill="${P.barkL}" ${ed}/></g>`;
  const gouge = (x, a, b) => `<path d="M${x},${a} C${x + 5},${a + 22} ${x + 3},${b - 20} ${x - 3},${b}" fill="none" stroke="${P.barkD}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x},${a} C${x + 5},${a + 22} ${x + 3},${b - 20} ${x - 3},${b}" fill="none" stroke="${P.pale}" stroke-width="3.2" stroke-linecap="round"/>`;
  const tusk = `<g id="tk-art-tusk">${TRUNK_PIECE(44, 100)}${gouge(-11, -26, 26)}${gouge(0, -30, 20)}${gouge(11, -22, 30)}<path d="M-18,-14 l-5,-2 M18,8 l5,2 M16,-20 l5,-4" stroke="${P.pale}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const branch = `<g id="tk-art-branch"><g transform="translate(-50,0)">${TRUNK_PIECE(40, 100)}</g>
    <path d="M-31,-24 C-20,-30 -12,-26 -4,-20 L-2,-10 C-12,-14 -22,-12 -31,-10 Z" fill="${P.bark}" ${ed}/>
    <path d="M-5,-21 L-2,-10 L3,-14 L1,-6 L6,-8 L4,-22 Z" fill="${P.pale}" ${ed}/>
    <path d="M4,-12 C10,-4 14,6 14,18 L8,19 C8,8 4,0 0,-6 Z" fill="${P.bark}" ${ed}/>
    <path d="M1,-9 C5,-5 7,-1 9,4" stroke="${P.pale}" stroke-width="2" fill="none"/>
    ${leaf(-22, -26, 15, -80, P.moss)}${leaf(-14, -25, 14, -55, P.mossL)}${leaf(-8, -22, 12, -20, P.moss)}
    ${leaf(13, 12, 14, 110, P.straw)}${leaf(12, 17, 14, 80, P.mossL)}${leaf(14, 8, 12, 140, P.straw)}</g>`;
  return `<defs>
  <linearGradient id="tk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="1" stop-color="${P.skyBottom}"/></linearGradient>
  <filter id="tk-soft" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#4a2f14" flood-opacity=".28"/></filter>
  <filter id="tk-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .5 0"/></filter>
  <clipPath id="tk-lens-clip"><circle cx="0" cy="0" r="58"/></clipPath>
  ${prints}${scrape}${tusk}${branch}
</defs>`;
}

export function skyLayer() {
  return `<rect x="0" y="0" width="400" height="440" fill="url(#tk-sky)"/>
  <circle cx="330" cy="78" r="46" fill="#fff6d2" opacity=".55"/><circle cx="330" cy="78" r="30" fill="#fffbe6" opacity=".8"/>
  <path d="M20,60 C40,48 70,50 80,60 C96,56 110,64 106,72 L26,72 C14,70 12,64 20,60 Z" fill="#fffaf0" opacity=".85"/>
  <path d="M236,118 C250,108 276,110 284,120 C298,118 306,126 300,132 L240,132 C228,130 226,124 236,118 Z" fill="#fffaf0" opacity=".7"/>`;
}

export function farLayer() {
  const w = 400 + 2000 * PARALLAX.far + 40;
  let hills = `<path d="M0,${HORIZON} L0,300 C60,262 120,284 180,262 C250,238 300,274 380,258 C450,244 520,282 600,262 C660,250 720,270 ${w},256 L${w},${HORIZON} Z" fill="${P.hillFar}" ${ed}/>`;
  hills += `<path d="M0,${HORIZON} L0,322 C80,296 150,318 230,300 C320,284 400,316 480,302 C560,290 650,314 ${w},298 L${w},${HORIZON} Z" fill="${P.hillMid}" ${ed}/>`;
  let blobs = "";
  for (let x = 30; x < w; x += 78) blobs += blob(x, 318 - ((x / 78) % 3) * 6, 26 + ((x / 78) % 2) * 6, "#7f9460");
  return hills + blobs;
}

export function midLayer() {
  const w = 400 + 2000 * PARALLAX.mid + 80;
  let s = "";
  const xs = [40, 190, 330, 480, 620, 760, 930, 1070, 1210, 1360, 1500];
  xs.forEach((x, i) => { if (x < w) s += tree(x, HORIZON + 6, 150 + (i % 3) * 22, 12 + (i % 2) * 4, { dark: "#5f7a47", light: "#6f8b50", trunk: "#7b5a43", crown: 34 + (i % 3) * 6 }); });
  for (let x = 90; x < w; x += 150) s += grassTuft(x, HORIZON + 10, 1.4, "#7a9150");
  return s;
}

export function mainLayer() {
  const W = 2400 + 120;
  let s = `<path d="M0,${HORIZON} L${W},${HORIZON} L${W},440 L0,440 Z" fill="${P.ground}" ${ed}/>`;
  s += `<path d="M0,${HORIZON + 6} L${W},${HORIZON + 6} L${W},${HORIZON + 22} C${W - 400},${HORIZON + 14} 600,${HORIZON + 26} 0,${HORIZON + 20} Z" fill="${P.groundD}" opacity=".5"/>`;
  // winding path (lighter band) from far to near
  s += `<path d="M0,${HORIZON + 32} C240,${HORIZON + 24} 420,${HORIZON + 40} 700,${HORIZON + 30} C1000,${HORIZON + 20} 1300,${HORIZON + 40} 1700,${HORIZON + 30} C2000,${HORIZON + 22} 2300,${HORIZON + 34} ${W},${HORIZON + 30} L${W},440 L0,440 Z" fill="${P.path}" ${ed}/>`;
  s += `<path d="M0,${HORIZON + 70} C300,${HORIZON + 60} 600,${HORIZON + 78} 1000,${HORIZON + 66} C1400,${HORIZON + 56} 1900,${HORIZON + 74} ${W},${HORIZON + 62} L${W},440 L0,440 Z" fill="${P.pathD}" opacity=".55"/>`;
  // trees (non-clue)
  [[140, 205, 30], [346, 176, 24], [482, 190, 26], [796, 200, 28], [962, 186, 26], [1344, 196, 28], [1704, 190, 28]].forEach(([x, h, w], i) => {
    s += tree(x, HORIZON + 14, h, w, { crown: w * 2.4, dark: i % 2 ? P.mossD : "#586b32", light: i % 2 ? P.moss : "#6f8238" });
  });
  // clue trees (straight trunks, width 44, aligned with the clue art)
  s += tree(2 * 400 + CLUE_AT.scrape.x, HORIZON + 18, 380, 44, { straight: true, crown: 100 });
  s += tree(3 * 400 + CLUE_AT.tusk.x, HORIZON + 18, 400, 44, { straight: true, crown: 100 });
  s += tree(4 * 400 + CLUE_AT.branch.x - 50, HORIZON + 18, 380, 40, { straight: true, crown: 96 });
  // clearing: flowers and short grass (station 5)
  for (let i = 0; i < 6; i++) s += grassTuft(2000 + 30 + i * 62, HORIZON + 46 + (i % 3) * 22, 1.2, P.mossXL);
  // clue art (on the ground / trees)
  s += `<use href="#tk-art-prints" transform="translate(${400 + CLUE_AT.prints.x},${CLUE_AT.prints.y}) scale(1.3)"/>`;
  s += `<use href="#tk-art-scrape" x="${2 * 400 + CLUE_AT.scrape.x}" y="${CLUE_AT.scrape.y}"/>`;
  s += `<use href="#tk-art-tusk" x="${3 * 400 + CLUE_AT.tusk.x}" y="${CLUE_AT.tusk.y}"/>`;
  s += `<use href="#tk-art-branch" x="${4 * 400 + CLUE_AT.branch.x}" y="${CLUE_AT.branch.y}"/>`;
  // grass along the near edge
  for (let x = 20; x < W; x += 110) if (x < 600 || x > 760) s += grassTuft(x, 432 - ((x / 110) % 3) * 4, 1.1, ((x / 110) % 2) ? P.moss : P.mossL);
  // the elephant (revealed only by camera travel to station 5)
  s += `<g class="el-place" transform="translate(${2000 + ELEPHANT_AT.x},${ELEPHANT_AT.y}) scale(${ELEPHANT_AT.scale})">${elephant()}</g>`;
  return s;
}

export function fgLayer() {
  let s = "";
  for (let i = 0; i < 8; i++) {
    const x = 120 + i * 430;
    s += `<g class="sway">${leafSpray(x, -6, 70, 160 + (i % 2) * 20, i % 2 ? P.moss : P.mossD, P.mossL)}</g>`;
  }
  return s;
}

// Lens contents: the clue, enlarged, inside a paper/wood frame.
export function lensArt() {
  const frame = `<circle r="66" fill="${P.ochre}" ${ed}/><circle r="61" fill="${P.pale}" ${ed}/>`;
  const handle = `<path d="M44,44 L78,78" stroke="${P.barkD}" stroke-width="12" stroke-linecap="round"/><path d="M44,44 L78,78" stroke="${P.bark}" stroke-width="7" stroke-linecap="round"/>`;
  const art = ["prints", "scrape", "tusk", "branch"].map(id => `<g class="lens-art" data-clue="${id}"><g transform="scale(1.45)"><use href="#tk-art-${id}"/></g></g>`).join("");
  return `${handle}${frame}<g clip-path="url(#tk-lens-clip)"><rect x="-60" y="-60" width="120" height="120" fill="#f0ddb0"/>${art}</g><path d="M-38,-30 C-30,-44 -12,-52 4,-52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`;
}

// Small "or another elephant?" art for the thought bubble: two silhouettes and a question mark.
export function otherElephantsArt() {
  const qm = `<path d="M-6,-8 C-6,-14 6,-14 6,-7 C6,-3 0,-2 0,3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="8" r="1.7" fill="currentColor"/>`;
  return `<svg viewBox="-80 -118 360 124" class="tk-other" aria-hidden="true" focusable="false">
    <g transform="translate(10,0) scale(.82)" style="color:#7a6a5f">${elephantSilhouette(true)}</g>
    <g transform="translate(112,-62) scale(2.6)" style="color:#7a6a5f">${qm}</g>
    <g transform="translate(180,0) scale(.62)" style="color:#9a8c80">${elephantSilhouette(false)}</g>
  </svg>`;
}
