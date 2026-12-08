// Procedural paper-cut art for the raft stage: SVG strings + pure layout. No DOM access here.
import { PIECES, LASHINGS, STROKES, burdened } from "./raft.mjs";

export const VB = Object.freeze({ w: 360, h: 420 });
export const C = Object.freeze({
  sky: "#f0d98f", sun: "#f8edbd", cream: "#f6ecd2", straw: "#e6c867", strawDark: "#c4a043",
  ochre: "#c98f4a", ochreDark: "#a8733a", terra: "#b4573a", terraDark: "#8c3f28",
  indigo: "#2d3b6b", indigo2: "#364880", indigo3: "#40569a", indigo4: "#4b64ad",
  moss: "#7b8c4a", mossDark: "#5b6c36", mossLight: "#9aa862", skin: "#c98a62", skinDark: "#a86d4a",
  hair: "#2b2118", wood: "#8a5a34", woodDark: "#6a4226", ink: "#3a2a1c"
});

// ---- geometry (viewBox units) ----
export const GRID = Object.freeze([ // loose pieces on the near shore, same order as PIECES
  { x: 150, y: 314 }, { x: 232, y: 314 }, { x: 314, y: 314 },
  { x: 150, y: 382 }, { x: 232, y: 382 }, { x: 314, y: 382 }
]);
const BED = { x: 185, y: 230 };
const FAR = { x: 185, y: 162 };
const BAR_W = 134;
const BAR_H = 9;

const lerp = (a, b, t) => a + (b - a) * t;
export const pitchFor = lashed => 9.6 + (LASHINGS - lashed) * 1.4;
export const slotY = (k, pitch) => (k - (PIECES.length - 1) / 2) * pitch;

// Pure layout: everything on screen is derived from the game state.
export function layoutFor(g) {
  const p = g.strokes / STROKES;
  let boat, fig, pose = "stand", carried = null, walkMs = 0;
  if (g.phase === "build") {
    boat = { x: BED.x, y: BED.y, s: 1, r: 0, show: true };
    fig = { x: 62, y: 352, s: 1.42 };
  } else if (g.phase === "cross") {
    const s = 1 - 0.14 * p;
    boat = { x: FAR.x, y: lerp(BED.y, FAR.y, p), s, r: 0, show: true };
    pose = "sit";
    const fs = 1.25 * s;
    fig = { x: boat.x + 50 * s, y: boat.y + 36 * s, s: fs };
  } else {
    boat = { x: FAR.x, y: FAR.y, s: 0.86, r: 0, show: true };
    fig = { x: 120, y: 128, s: 1.14 };
    if (g.phase === "walk") {
      fig = { x: 288, y: 112, s: 1.0 };
      pose = "walk";
      walkMs = burdened(g) ? 6500 : 3000;
      if (g.choice === "carry") { carried = g.how; boat = { ...boat, show: false }; }
      else if (g.how === "shore") boat = { x: 78, y: 128, s: 0.7, r: -5, show: true };
      else boat = { x: 214, y: 178, s: 0.84, r: 5, show: true };
    }
  }
  return { boat, fig, pose, carried, walkMs, burden: g.phase === "walk" && g.choice === "carry" ? g.how : "none" };
}

// ---- svg helpers ----
const EDGE = `stroke="${C.cream}" stroke-width="1" stroke-linejoin="round"`;
function wave(x0, x1, y, amp, period, bottom) {
  let d = `M${x0} ${bottom}L${x0} ${y}`;
  for (let x = x0; x < x1; x += period) d += `q${period / 4} ${-amp} ${period / 2} 0t${period / 2} 0`;
  return d + `L${x1} ${bottom}Z`;
}
const grassTuft = (fill, dark) =>
  `<g><path d="M-12 8 L-14 -10 L-8 2 L-6 -14 L-1 0 L3 -16 L6 0 L11 -9 L10 8Z" fill="${fill}" ${EDGE}/>` +
  `<path d="M-6 8 L-6 -6 M0 8 L1 -10 M6 8 L7 -4" stroke="${dark}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
const branch = () =>
  `<g><path d="M-19 5 Q0 -1 19 -3 L19 3 Q0 9 -19 10Z" fill="${C.wood}" ${EDGE}/>` +
  `<path d="M-4 3 Q2 -8 9 -13 M7 0 Q12 -4 16 -11 M-9 6 Q-12 12 -17 14" stroke="${C.woodDark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="19" cy="0" rx="2.4" ry="3.3" fill="${C.ochreDark}"/><path d="M-12 6 Q0 3 12 1" stroke="${C.woodDark}" stroke-width=".9" fill="none"/></g>`;

function rope(x, h) {
  return `<g class="cord" data-x="${x}" style="transform-origin:${x}px 0px">` +
    `<rect x="${x - 3.4}" y="${-h / 2 - 3}" width="6.8" height="${h + 6}" rx="2.4" fill="${C.indigo}" ${EDGE}/>` +
    `<path d="M${x - 3.4} ${-h / 2} l6.8 3 M${x - 3.4} ${-h / 2 + 7} l6.8 3" stroke="${C.cream}" stroke-width=".8" opacity=".7"/></g>`;
}
function barSvg(k) {
  return `<g class="bar" data-k="${k}"><g class="bar-grass">` +
    `<rect x="${-BAR_W / 2}" y="${-BAR_H / 2}" width="${BAR_W}" height="${BAR_H}" rx="4.5" fill="${C.straw}" ${EDGE}/>` +
    `<path d="M-60 -2 h22 M-30 1.5 h26 M10 -2.5 h24 M42 1 h18" stroke="${C.strawDark}" stroke-width="1.1" stroke-linecap="round"/></g>` +
    `<g class="bar-wood"><rect x="${-BAR_W / 2}" y="${-BAR_H / 2}" width="${BAR_W}" height="${BAR_H}" rx="4.5" fill="${C.wood}" ${EDGE}/>` +
    `<ellipse cx="${BAR_W / 2 - 3}" cy="0" rx="2.4" ry="3.4" fill="${C.ochreDark}"/><path d="M-50 1 h30 M0 -2 h34 M44 1.5 h12" stroke="${C.woodDark}" stroke-width="1.1" stroke-linecap="round"/></g></g>`;
}
// A finished raft (for carrying): all bars lashed, drawn in its own small coordinate frame.
export function carriedRaftSvg() {
  let bars = "";
  const pitch = 9.6;
  for (let k = 0; k < PIECES.length; k++) {
    const kind = PIECES[k].kind;
    bars += `<g transform="translate(0 ${slotY(k, pitch)})"><rect x="${-BAR_W / 2}" y="${-BAR_H / 2}" width="${BAR_W}" height="${BAR_H}" rx="4.5" fill="${kind === "grass" ? C.straw : C.wood}" ${EDGE}/></g>`;
  }
  const h = 5 * pitch + BAR_H;
  let cords = "";
  for (const x of [-40, 0, 40]) cords += `<rect x="${x - 3.4}" y="${-h / 2 - 3}" width="6.8" height="${h + 6}" rx="2.4" fill="${C.indigo}" ${EDGE}/>`;
  return bars + cords;
}

// ---- figure (ordinary traveller, faces right, feet at origin, ~82 units tall) ----
const joint = (name, ox, oy, inner) =>
  `<g class="j j-${name}" style="transform-origin:${ox}px ${oy}px"><g class="a a-${name}" style="transform-origin:${ox}px ${oy}px">${inner}</g></g>`;
const FE = `stroke="${C.cream}" stroke-width=".85" stroke-linejoin="round"`;
export function figureSvg() {
  const tunic = "#34447a", tunicB = "#2a3866", trouser = "#b98446", trouserB = "#98693a", shoe = "#4a3322";
  const leg = (s, tr) =>
    joint("thigh" + s, 0, -32,
      `<rect x="-5.3" y="-34" width="10.6" height="19.5" rx="5" fill="${tr}" ${FE}/>` +
      joint("shin" + s, 0, -17,
        `<rect x="-4.5" y="-18" width="9" height="17.6" rx="4.2" fill="${tr}" ${FE}/>` +
        `<path d="M-4.5 -3.2 h9 q6.6 .2 7.8 3.8 h-16.8z" fill="${shoe}" ${FE}/>`));
  const arm = (s, sl, hand) =>
    joint("arm" + s, 0, -55,
      `<rect x="-4.4" y="-58" width="8.8" height="15.6" rx="4.2" fill="${sl}" ${FE}/>` +
      joint("fore" + s, 0, -43,
        `<rect x="-3.6" y="-44.5" width="7.2" height="14" rx="3.5" fill="${hand}" ${FE}/><circle cx="0" cy="-29.8" r="3.9" fill="${hand}" ${FE}/>`));
  const head = joint("head", 1, -60,
    `<rect x="-2.4" y="-64" width="5.2" height="8" fill="${C.skinDark}"/>` +
    `<path d="M-6 -70 Q-6.5 -79 2 -79.5 Q9.5 -79 10 -72.5 Q4 -75.5 -3 -66 Q-5 -62 -4.5 -60 Q-7.5 -62.5 -6 -70Z" fill="${C.hair}"/>` +
    `<circle cx="2" cy="-69.5" r="8.8" fill="${C.skin}" ${FE}/>` +
    `<path d="M-6.4 -72 Q-5.6 -80.4 3 -80 Q10.8 -79.4 10.2 -71.4 Q3.6 -75.4 -6.4 -72Z" fill="${C.terra}" ${FE}/>` +
    `<path d="M-6 -73 q-7 1.5 -8.5 7.4 q4.6 -1.4 8 -2.6z" fill="${C.terra}" ${FE}/>` +
    `<path d="M9.8 -71 q4 1.6 2 4.4 q-1.4 .7 -2.6 .1z" fill="${C.skin}" ${FE}/>` +
    `<ellipse cx="-0.6" cy="-68" rx="1.9" ry="2.7" fill="${C.skinDark}"/>` +
    `<g class="eye" style="transform-origin:6.2px -70.6px"><ellipse cx="6.2" cy="-70.6" rx="1.25" ry="1.6" fill="${C.hair}"/></g>` +
    `<path d="M4.6 -73.6 q1.8 -.9 3.6 -.2" stroke="${C.hair}" stroke-width=".8" fill="none" stroke-linecap="round"/>` +
    `<path d="M6.4 -64.4 q1.8 1 3.3 0" stroke="#7a3f2a" stroke-width=".8" fill="none" stroke-linecap="round"/>` +
    `<g class="carry carry-head" style="transform:translate(-2px,-91px) scale(.34)">${carriedRaftSvg()}</g>`);
  const torso =
    arm("B", tunicB, C.skinDark) +
    `<path d="M-9.6 -33 Q-12 -48 -6.4 -59 L7 -59 Q13.4 -47 9.8 -33Z" fill="${tunic}" ${FE}/>` +
    `<rect x="-9.8" y="-37" width="19.6" height="3.8" rx="1.6" fill="${C.terra}" ${FE}/>` +
    `<path d="M-8 -50 Q0 -45 9 -50" stroke="${C.cream}" stroke-width=".7" fill="none" opacity=".5"/>` +
    `<g class="carry carry-shoulder" style="transform:translate(-12px,-63px) rotate(-22deg) scale(.36)">${carriedRaftSvg()}</g>` +
    head +
    arm("F", tunic, C.skin);
  return `<g class="fig-wrap"><g class="a a-body"><ellipse class="fig-shadow" cx="3" cy="1" rx="14" ry="3" fill="#000" opacity=".22"/>` +
    leg("B", trouserB) + joint("torso", 0, -32, torso) + leg("F", trouser) + `</g></g>`;
}

// ---- whole scene ----
export function sceneSvg() {
  const trees = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-14" width="5" height="16" fill="${C.wood}" ${EDGE}/>` +
    `<circle cx="0" cy="-26" r="14" fill="${C.mossDark}" ${EDGE}/><circle cx="-9" cy="-19" r="9" fill="${C.moss}" ${EDGE}/><circle cx="8" cy="-20" r="8" fill="${C.moss}" ${EDGE}/></g>`;
  const reeds = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="transform-origin:0px 0px"><path d="M-8 0 Q-9 -14 -13 -22 M-3 0 Q-3 -17 -4 -28 M2 0 Q4 -15 8 -24 M7 0 Q9 -10 13 -16" stroke="${C.mossDark}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></g>`;
  let loose = "", hits = "";
  PIECES.forEach((p, i) => {
    loose += `<g class="loose" data-piece="${p.id}" data-i="${i}" style="transform:translate(${GRID[i].x}px,${GRID[i].y}px)"><g class="loose-in" style="transform:rotate(${[-8, 12, 6, 10, -6, -12][i]}deg)">${p.kind === "grass" ? grassTuft(C.straw, C.strawDark) : branch()}</g></g>`;
  });
  let ghosts = "";
  for (let k = 0; k < PIECES.length; k++) ghosts += `<rect class="ghost" data-k="${k}" x="${-BAR_W / 2}" y="${-BAR_H / 2}" width="${BAR_W}" height="${BAR_H}" rx="4.5" fill="none" stroke="${C.cream}" stroke-width="1.3" stroke-dasharray="5 4" opacity=".75"/>`;
  let bars = "";
  for (let k = 0; k < PIECES.length; k++) bars += barSvg(k);
  let cords = "";
  for (const x of [-42, 0, 42]) cords += rope(x, 60);
  return `<defs>
<filter id="raft-drop" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.8" flood-color="#1b1408" flood-opacity=".38"/></filter>
<filter id="raft-drop-s" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="1.2" stdDeviation="1" flood-color="#1b1408" flood-opacity=".4"/></filter>
</defs>
<rect width="360" height="${VB.h}" fill="${C.sky}"/>
<g class="clouds" filter="url(#raft-drop-s)"><g class="cloud" style="--cx:14px"><path d="M30 42 q4-12 18-9 q8-9 20 0 q14-3 14 9z" fill="${C.cream}" ${EDGE}/></g><g class="cloud c2" style="--cx:-12px"><path d="M205 30 q3-9 14-7 q6-7 15 0 q11-2 11 7z" fill="${C.cream}" ${EDGE}/></g></g>
<g filter="url(#raft-drop-s)"><circle cx="292" cy="50" r="24" fill="${C.sun}" ${EDGE}/></g>
<g filter="url(#raft-drop)"><path d="${wave(-20, 400, 78, 9, 150, 140)}" fill="${C.mossLight}" ${EDGE}/></g>
<g filter="url(#raft-drop)"><path d="${wave(-30, 400, 96, 7, 110, 140)}" fill="#86954f" ${EDGE}/>${trees(32, 108, .9)}${trees(334, 106, .8)}</g>
<g filter="url(#raft-drop)"><path d="${wave(-20, 400, 110, 3, 60, 146)}" fill="${C.moss}" ${EDGE}/><path d="${wave(-20, 400, 128, 2.5, 52, 146)}" fill="${C.ochre}" ${EDGE}/>
<path d="M104 128 Q190 119 300 104" stroke="#e5bd7a" stroke-width="6" fill="none" stroke-linecap="round"/>${reeds(86, 128, 1)}${reeds(244, 132, .8)}${reeds(318, 124, .9)}</g>
<g class="water"><rect y="136" width="360" height="150" fill="${C.indigo}"/>
<g class="wv wv1"><path d="${wave(-60, 420, 150, 4, 56, 290)}" fill="${C.indigo2}" ${EDGE}/></g>
<g class="wv wv2"><path d="${wave(-60, 420, 184, 4.5, 64, 290)}" fill="${C.indigo3}" ${EDGE}/></g>
<g class="wv wv3"><path d="${wave(-60, 420, 218, 5, 72, 290)}" fill="${C.indigo4}" ${EDGE}/></g>
<g class="wv wv4"><path d="${wave(-60, 420, 250, 5, 60, 290)}" fill="${C.indigo3}" ${EDGE}/></g></g>
<g filter="url(#raft-drop)"><path d="${wave(-20, 400, 276, 5, 56, VB.h)}" fill="${C.ochre}" ${EDGE}/>
<path d="${wave(-20, 400, 346, 4, 64, VB.h)}" fill="${C.terra}" ${EDGE}/>
<g fill="${C.ochreDark}"><ellipse cx="30" cy="302" rx="6" ry="3"/><ellipse cx="108" cy="352" rx="5" ry="2.5"/><ellipse cx="340" cy="348" rx="5" ry="2.5"/></g>${reeds(20, 336, 1.1)}${reeds(350, 330, 1)}
<g fill="none" stroke="${C.terraDark}" stroke-width="1.6" stroke-linecap="round" opacity=".55"><path d="M20 372 q12 -6 24 0 M60 396 q12 -6 24 0 M120 408 q12 -6 24 0 M300 402 q12 -6 24 0 M214 412 q12 -6 24 0"/></g>
<g fill="${C.ochreDark}"><ellipse cx="44" cy="392" rx="9" ry="4.5"/><ellipse cx="336" cy="384" rx="8" ry="4"/><ellipse cx="82" cy="412" rx="6" ry="3"/></g><g fill="${C.cream}" opacity=".7"><ellipse cx="42" cy="390" rx="5" ry="2"/><ellipse cx="334" cy="382" rx="4.5" ry="1.8"/></g></g>
<g class="ghosts" style="transform:translate(${BED.x}px,${BED.y}px)">${ghosts}</g>
<g class="loose-layer" filter="url(#raft-drop-s)">${loose}</g>
<g class="boat-outer" filter="url(#raft-drop-s)"><g class="boat-nudge"><g class="boat-bob">
<ellipse class="boat-shadow" cx="0" cy="6" rx="76" ry="36" fill="${C.indigo}" opacity=".5"/>
<g class="bars">${bars}</g><g class="cords">${cords}</g>
<ellipse class="ripple rip-hands" cx="82" cy="8" rx="14" ry="5" fill="none" stroke="${C.cream}" stroke-width="1.4"/>
<ellipse class="ripple rip-feet" cx="72" cy="22" rx="14" ry="5" fill="none" stroke="${C.cream}" stroke-width="1.4"/>
</g></g></g>
<g class="fig-outer" filter="url(#raft-drop-s)"><g class="fig" data-pose="stand" data-burden="none">${figureSvg()}</g></g>`;
}
export const hitPct = i => ({ x: (GRID[i].x / VB.w) * 100, y: (GRID[i].y / VB.h) * 100 });
export { BED, BAR_W, BAR_H };
