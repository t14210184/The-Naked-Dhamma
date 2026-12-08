// Procedural paper-cut SVG for the rahula scene (strings only; no DOM, no clock, no random).
// Palette: ochre, terracotta, straw yellow, indigo cloth, moss green. Every shape has a
// visible dark paper edge (stroke) and a soft drop shadow. The Buddha is never drawn with a
// face: only a sleeve and two hands appear.
export const C = Object.freeze({
  cream: "#f2e4bf", straw: "#e4c15f", ochre: "#c78a2e", ochreDark: "#a56d1e", terra: "#b4532e", terraDark: "#8a3a20",
  indigo: "#2f3f73", indigoDark: "#232e57", moss: "#5b7b3a", mossDark: "#3f5a29", skin: "#d8a174", skinShade: "#c48a5e",
  water: "#6fa0b8", waterLight: "#b9dbe6", edge: "rgba(58,34,14,.5)", ink: "#3a2a1c"
});
const E = `stroke="${C.edge}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`;

export function sharedDefs() {
  return `<defs>
<filter id="rh-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="2" flood-color="#3a220e" flood-opacity=".38"/></filter>
<filter id="rh-sh-soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#3a220e" flood-opacity=".28"/></filter>
<linearGradient id="rh-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ebcb"/><stop offset="1" stop-color="#ead49a"/></linearGradient>
<linearGradient id="rh-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf9540"/><stop offset="1" stop-color="#a8702a"/></linearGradient>
<linearGradient id="rh-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></linearGradient>
<radialGradient id="rh-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f7dc7e"/><stop offset=".6" stop-color="#f1cf68" stop-opacity=".7"/><stop offset="1" stop-color="#f1cf68" stop-opacity="0"/></radialGradient>
<clipPath id="rh-vclip"><path d="${VESSEL_OUTLINE()}"/></clipPath>
<clipPath id="rh-mclip"><circle cx="130" cy="128" r="106"/></clipPath>
</defs>`;
}
function VESSEL_OUTLINE() {
  return "M -22 -44 C -22 -34 -24 -28 -34 -20 C -52 -4 -50 40 -20 50 C -8 54 8 54 20 50 C 50 40 52 -4 34 -20 C 24 -28 22 -34 22 -44 Z";
}

// ---------------------------------------------------------------- faces
function pupilFace(hr, cy, k) {
  // Shared face builder: eyes with lids (blink), brows, mouth variants. k = class prefix.
  const ex = hr * 0.4, er = hr * 0.19;
  return `<g class="${k}-face">
<ellipse cx="${-ex}" cy="${cy}" rx="${er}" ry="${er * 1.1}" fill="#fbf6ea"/><ellipse cx="${ex}" cy="${cy}" rx="${er}" ry="${er * 1.1}" fill="#fbf6ea"/>
<circle class="${k}-pupil" cx="${-ex}" cy="${cy}" r="${er * 0.62}" fill="${C.ink}"/><circle class="${k}-pupil" cx="${ex}" cy="${cy}" r="${er * 0.62}" fill="${C.ink}"/>
<rect class="${k}-lid" x="${-ex - er - 0.6}" y="${cy - er * 1.15}" width="${er * 2 + 1.2}" height="${er * 2.3}" rx="${er}" fill="${C.skin}"/>
<rect class="${k}-lid" x="${ex - er - 0.6}" y="${cy - er * 1.15}" width="${er * 2 + 1.2}" height="${er * 2.3}" rx="${er}" fill="${C.skin}"/>
<path class="${k}-brow ${k}-brow-l" d="M ${-ex - er} ${cy - er * 1.9} Q ${-ex} ${cy - er * 2.4} ${-ex + er} ${cy - er * 1.9}" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>
<path class="${k}-brow ${k}-brow-r" d="M ${ex - er} ${cy - er * 1.9} Q ${ex} ${cy - er * 2.4} ${ex + er} ${cy - er * 1.9}" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>
<path d="M 0 ${cy + er * 0.6} q -1.3 ${er * 1.2} 0.8 ${er * 1.5}" fill="none" stroke="${C.skinShade}" stroke-width="1.2" stroke-linecap="round"/>
<path class="${k}-m ${k}-m-flat" d="M ${-hr * 0.26} ${cy + hr * 0.62} L ${hr * 0.26} ${cy + hr * 0.62}" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
<path class="${k}-m ${k}-m-smile" d="M ${-hr * 0.3} ${cy + hr * 0.56} Q 0 ${cy + hr * 0.86} ${hr * 0.3} ${cy + hr * 0.56}" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
<ellipse class="${k}-m ${k}-m-open" cx="0" cy="${cy + hr * 0.66}" rx="${hr * 0.22}" ry="${hr * 0.28}" fill="#6a2a1e"/>
<path class="${k}-m ${k}-m-frown" d="M ${-hr * 0.28} ${cy + hr * 0.74} Q 0 ${cy + hr * 0.5} ${hr * 0.28} ${cy + hr * 0.74}" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
</g>`;
}

// ---------------------------------------------------------------- Rahula puppet (seated, front)
// Local origin: ground contact at (0,0). Total height about 105 units, head r=17 (child proportions:
// head about one third of seated height, short neck, narrow shoulders, short arms).
export function puppet() {
  const hr = 17, hy = -86;
  return `<g class="pp" data-face="look" filter="url(#rh-sh)">
<ellipse cx="0" cy="2" rx="62" ry="9" fill="${C.indigo}" ${E}/>
<g class="pp-body">
 <path d="M -44 -2 Q -48 -22 -30 -26 L 30 -26 Q 48 -22 44 -2 Q 0 8 -44 -2 Z" fill="${C.terra}" ${E}/>
 <path d="M -30 -22 Q 0 -14 30 -22" fill="none" stroke="${C.terraDark}" stroke-width="1.4" opacity=".6"/>
 <path d="M -20 -26 L -22 -66 Q -22 -70 -17 -71 L 17 -71 Q 22 -70 22 -66 L 24 -26 Z" fill="${C.ochre}" ${E}/>
 <path d="M -22 -66 Q -21 -70 -16 -71 L -4 -71 L 12 -34 L 24 -30 L 24 -26 L -20 -26 Z" fill="${C.skin}" ${E}/>
 <path d="M -6 -71 L 17 -71 Q 22 -70 22 -66 L 24 -26 L 2 -26 Z" fill="${C.terra}" ${E}/>
 <path d="M 4 -68 L 16 -30 M 9 -69 L 20 -34" stroke="${C.terraDark}" stroke-width="1" opacity=".5" fill="none"/>
 <rect x="-5" y="-77" width="10" height="9" rx="3" fill="${C.skinShade}" ${E}/>
</g>
<g class="pp-arm pp-arm-l" style="transform-origin:-19px -66px"><rect x="-26" y="-68" width="10" height="34" rx="5" fill="${C.skin}" ${E}/><circle cx="-21" cy="-33" r="5.2" fill="${C.skin}" ${E}/></g>
<g class="pp-arm pp-arm-r" style="transform-origin:19px -66px"><rect x="16" y="-68" width="11" height="34" rx="5.5" fill="${C.terra}" ${E}/><circle cx="21" cy="-33" r="5.2" fill="${C.skin}" ${E}/></g>
<g class="pp-head" style="transform-origin:0px -76px">
 <circle cx="-${hr}" cy="${hy + 2}" r="4.2" fill="${C.skin}" ${E}/><circle cx="${hr}" cy="${hy + 2}" r="4.2" fill="${C.skin}" ${E}/>
 <circle cx="0" cy="${hy}" r="${hr}" fill="${C.skin}" ${E}/>
 <path d="M ${-hr + 2} ${hy - 6} Q 0 ${hy - hr - 4} ${hr - 2} ${hy - 6}" fill="none" stroke="${C.skinShade}" stroke-width="1" opacity=".55"/>
 ${pupilFace(hr, hy + 2, "pp")}
</g>
</g>`;
}

// ---------------------------------------------------------------- standing modern figure
// o: {H, hr, sw, shirt, pants, hair, kind, cls}. Origin = feet centre.
export function standing(o) {
  const { H, hr, shirt, pants, hair, cls } = o;
  const adult = o.adult;
  const neckY = -H + 2 * hr, shY = neckY + hr * 0.55, hipY = -H * 0.47;
  const sw = hr * (adult ? 2.1 : 1.8), hw = sw * 0.8, armL = H * (adult ? 0.4 : 0.36), headY = -H + hr;
  const armW = hr * 0.5;
  const arm = (side) => {
    const sx = side * (sw - 1);
    return `<g class="${cls}-arm ${cls}-arm-${side < 0 ? "far" : "near"}" style="transform-origin:${sx}px ${shY + 3}px"><rect x="${sx - armW / 2}" y="${shY + 1}" width="${armW}" height="${armL}" rx="${armW / 2}" fill="${shirt}" ${E}/><circle cx="${sx}" cy="${shY + armL + 2}" r="${armW * 0.62}" fill="${C.skin}" ${E}/></g>`;
  };
  return `<g class="${cls}" filter="url(#rh-sh)">
<ellipse cx="0" cy="1" rx="${hw + 12}" ry="4" fill="rgba(58,34,14,.22)"/>
<rect x="${-hw}" y="${hipY}" width="${hw - 1.5}" height="${-hipY - 5}" rx="4" fill="${pants}" ${E}/><rect x="1.5" y="${hipY}" width="${hw - 1.5}" height="${-hipY - 5}" rx="4" fill="${pants}" ${E}/>
<ellipse cx="${-hw / 2 - 1}" cy="-3" rx="${hw / 2 + 3}" ry="4" fill="${C.ink}"/><ellipse cx="${hw / 2 + 1}" cy="-3" rx="${hw / 2 + 3}" ry="4" fill="${C.ink}"/>
${arm(-1)}
<path d="M ${-sw} ${shY + 2} Q ${-sw} ${shY - 3} ${-sw + 6} ${shY - 3} L ${sw - 6} ${shY - 3} Q ${sw} ${shY - 3} ${sw} ${shY + 2} L ${hw + 1} ${hipY + 2} L ${-hw - 1} ${hipY + 2} Z" fill="${shirt}" ${E}/>
<rect x="${-hr * 0.32}" y="${neckY - 3}" width="${hr * 0.64}" height="${hr * 0.7}" rx="3" fill="${C.skinShade}" ${E}/>
${arm(1)}
<g class="${cls}-head" style="transform-origin:0px ${neckY}px">
 <circle cx="${-hr}" cy="${headY + 1}" r="${hr * 0.22}" fill="${C.skin}" ${E}/><circle cx="${hr}" cy="${headY + 1}" r="${hr * 0.22}" fill="${C.skin}" ${E}/>
 <circle cx="0" cy="${headY}" r="${hr}" fill="${C.skin}" ${E}/>
 <path d="M ${-hr - 0.5} ${headY - 1} Q ${-hr} ${headY - hr - 3} 0 ${headY - hr - 3} Q ${hr} ${headY - hr - 3} ${hr + 0.5} ${headY - 1} Q ${hr * 0.6} ${headY - hr * 0.55} 0 ${headY - hr * 0.6} Q ${-hr * 0.6} ${headY - hr * 0.55} ${-hr - 0.5} ${headY - 1} Z" fill="${hair}" ${E}/>
 ${pupilFace(hr, headY + hr * 0.12, cls)}
</g>
</g>`;
}

// ---------------------------------------------------------------- vessel scene (part 1)
export function vesselScene() {
  const hand = (y) => `<g>
<path d="M -48 ${y} q 6 -9 20 -7 l 6 0" fill="none" stroke="${C.skinShade}" stroke-width="0"/>
<ellipse cx="-47" cy="${y}" rx="13" ry="8.5" fill="${C.skin}" ${E}/>
<path d="M -38 ${y - 5} q 11 -3 21 0 M -38 ${y} q 12 -1 22 1 M -38 ${y + 5} q 11 1 20 3" fill="none" stroke="${C.skin}" stroke-width="5.2" stroke-linecap="round"/>
<path d="M -38 ${y - 5} q 11 -3 21 0 M -38 ${y} q 12 -1 22 1 M -38 ${y + 5} q 11 1 20 3" fill="none" stroke="${C.edge}" stroke-width=".7" stroke-linecap="round" opacity=".5"/>
</g>`;
  return `
<rect x="0" y="0" width="400" height="420" fill="url(#rh-wall)"/>
<circle cx="318" cy="92" r="64" fill="url(#rh-sun)"/><circle cx="318" cy="92" r="28" fill="${C.straw}" ${E}/>
<path d="M0 250 Q60 196 130 236 T250 226 T400 240 L400 346 L0 346 Z" fill="${C.moss}" ${E} filter="url(#rh-sh-soft)"/>
<path d="M0 286 Q90 244 170 280 T400 270 L400 346 L0 346 Z" fill="${C.mossDark}" ${E} filter="url(#rh-sh)"/>
<g class="v-sway"><path d="M372 20 C340 38 352 82 372 96 C392 80 404 40 372 20 Z" fill="${C.moss}" ${E} filter="url(#rh-sh)"/><path d="M30 12 C8 34 18 74 40 82 C62 66 62 28 30 12 Z" fill="${C.mossDark}" ${E} filter="url(#rh-sh)"/></g>
<rect x="0" y="342" width="400" height="78" fill="url(#rh-floor)" ${E}/>
<path d="M0 364 H400 M0 386 H400 M0 408 H400" stroke="${C.ochreDark}" stroke-width="1.2" opacity=".5"/>
<g filter="url(#rh-sh)">
 <path d="M 120 324 Q 124 362 210 366 Q 296 362 300 324 Z" fill="${C.terra}" ${E}/>
 <path d="M 130 338 Q 210 352 290 338" fill="none" stroke="${C.terraDark}" stroke-width="2" opacity=".55"/>
 <ellipse cx="210" cy="324" rx="90" ry="17" fill="${C.terraDark}" ${E}/>
 <ellipse class="v-bwater" cx="210" cy="326" rx="80" ry="13" fill="${C.water}" ${E}/>
 <ellipse class="v-bshine" cx="196" cy="323" rx="30" ry="3.5" fill="${C.waterLight}" opacity=".7"/>
 <g class="v-ripples" fill="none" stroke="${C.waterLight}" stroke-width="1.6"><ellipse cx="182" cy="327" rx="8" ry="2.4"/><ellipse cx="182" cy="327" rx="16" ry="4.6"/></g>
</g>
<g transform="translate(338 344)">${puppet()}</g>
<path class="v-stream" d="M 173 224 C 176 255 180 288 182 324" fill="none" stroke="${C.waterLight}" stroke-width="6" stroke-linecap="round" stroke-dasharray="9 5"/>
<g class="v-drips" fill="${C.waterLight}" stroke="${C.water}" stroke-width=".8"><path class="v-drip v-drip-a" d="M0 0 q-3.6 6 0 8.4 q3.6 -2.4 0 -8.4z"/><path class="v-drip v-drip-b" d="M0 0 q-3.6 6 0 8.4 q3.6 -2.4 0 -8.4z"/></g>
<g class="v-pos"><g class="v-rot">
 <path d="${VESSEL_OUTLINE()}" fill="${C.terra}" ${E} filter="url(#rh-sh)"/>
 <g clip-path="url(#rh-vclip)"><g class="v-wframe"><g class="v-water-slide"><rect x="-90" y="0" width="180" height="220" fill="${C.water}"/><rect x="-90" y="0" width="180" height="3.5" fill="${C.waterLight}"/></g></g></g>
 <path d="M -33 -19 Q 0 -10 33 -19" fill="none" stroke="${C.straw}" stroke-width="3.2" opacity=".85"/><path d="M -41 10 Q 0 22 41 10" fill="none" stroke="${C.indigo}" stroke-width="3.2" opacity=".8"/>
 <ellipse cx="0" cy="-44" rx="24" ry="5.5" fill="${C.terraDark}" ${E}/><ellipse class="v-mouth" cx="0" cy="-44" rx="19" ry="3.6" fill="#3d1a10"/>
 <path d="${VESSEL_OUTLINE()}" fill="none" ${E}/>
</g></g>
<g class="v-hands"><g class="v-hands-pos">
 <path d="M -210 -128 L -64 -34 L -58 6 L -210 -62 Z" fill="${C.ochre}" ${E}/><path d="M -150 -86 L -62 -26 M -178 -78 L -64 -6" stroke="${C.ochreDark}" stroke-width="1.4" opacity=".6" fill="none"/>
 <path d="M -64 -34 L -52 -28 L -50 4 L -58 6 Z" fill="${C.ochreDark}" ${E}/>
 ${hand(-12)}${hand(14)}
</g></g>`;
}

// ---------------------------------------------------------------- situation room (part 2)
export function roomScene() {
  const shard = (x, y, r, k) => `<path class="r-shard ${k}" transform="translate(${x} ${y}) rotate(${r})" d="M0 0 L9 -3 L11 2 L3 6 Z" fill="#f6f0df" stroke="${C.indigo}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return `
<rect x="0" y="0" width="400" height="420" fill="url(#rh-wall)"/>
<rect x="0" y="0" width="400" height="120" fill="${C.indigo}" opacity=".16"/>
<g filter="url(#rh-sh)"><rect x="230" y="40" width="110" height="96" rx="4" fill="#cfe3ea" ${E}/><path d="M285 40 V136 M230 88 H340" stroke="${C.ochreDark}" stroke-width="5"/><rect x="226" y="36" width="118" height="104" rx="6" fill="none" stroke="${C.ochre}" stroke-width="6"/></g>
<path d="M0 340 L400 340 L400 420 L0 420 Z" fill="url(#rh-floor)" ${E}/>
<path d="M0 366 H400 M0 392 H400" stroke="${C.ochreDark}" stroke-width="1.2" opacity=".5"/>
<g filter="url(#rh-sh)"><rect x="14" y="232" width="92" height="94" rx="10" fill="${C.indigo}" ${E}/><rect x="6" y="276" width="108" height="56" rx="10" fill="${C.indigoDark}" ${E}/><rect x="16" y="330" width="8" height="10" fill="${C.ink}"/><rect x="96" y="330" width="8" height="10" fill="${C.ink}"/></g>
<g class="r-table" filter="url(#rh-sh)"><rect x="190" y="268" width="104" height="9" rx="2" fill="${C.ochre}" ${E}/><rect x="198" y="277" width="8" height="63" fill="${C.ochreDark}" ${E}/><rect x="278" y="277" width="8" height="63" fill="${C.ochreDark}" ${E}/></g>
<g class="r-shards">${shard(206, 262, -8, "s1")}${shard(222, 261, 24, "s2")}${shard(238, 262, -30, "s3")}${shard(252, 260, 12, "s4")}${shard(268, 262, 40, "s5")}</g>
<g class="r-dustpan" filter="url(#rh-sh)"><path d="M214 268 L216 258 L262 258 L264 268 Z" fill="${C.straw}" ${E}/><path class="r-dp-shards" d="M222 258 l8 -3 l5 3 M242 258 l9 -2 l6 3" stroke="${C.indigo}" fill="#f6f0df" stroke-width="1.3"/></g>
<g class="r-reminder" filter="url(#rh-sh)"><circle cx="278" cy="252" r="10" fill="#cfe3ea" stroke="${C.ochre}" stroke-width="3.4"/><rect x="276" y="262" width="4" height="8" rx="1.5" fill="${C.terra}"/></g>
<g class="r-you-wrap" transform="translate(140 340)">${standing({ H: 150, hr: 13.5, shirt: C.terra, pants: C.indigoDark, hair: "#3a2412", cls: "yo" })}
 <g class="r-pocket"><path class="r-pocket-bulge" d="M 11 -66 q 7 0 8 7 q -1 5 -9 5 z" fill="${C.indigoDark}" ${E}/><path class="r-pocket-tip" d="M 13 -63 l 3 -7 l 3 7 z" fill="#f6f0df" stroke="${C.indigo}" stroke-width="1.2"/><path class="r-pocket-tip2" d="M 17 -62 l 4 -6 l 2 6 z" fill="#f6f0df" stroke="${C.indigo}" stroke-width="1.2"/></g>
</g>
<g transform="translate(332 340) scale(-1 1)">${standing({ H: 205, hr: 13.5, shirt: C.moss, pants: "#4a3a2a", hair: "#2a1d12", cls: "ot", adult: true })}</g>
<g class="r-bubbles">
 <g class="r-bub r-bub-ghost"><path d="M 160 98 h 78 a 10 10 0 0 1 10 10 v 28 a 10 10 0 0 1 -10 10 h -52 l -14 14 v -14 h -12 a 10 10 0 0 1 -10 -10 v -28 a 10 10 0 0 1 10 -10 z" fill="#fff8e6" stroke="${C.edge}" stroke-width="1.6" stroke-dasharray="5 4"/></g>
 <g class="r-bub r-bub-half"><path d="M 160 98 h 36 l 6 8 l -6 8 l 8 8 l -8 8 l 6 8 h -36 a 10 10 0 0 1 -10 -10 v -28 a 10 10 0 0 1 10 -10 z M 170 140 l -4 14 l 14 -8 z" fill="#fff8e6" ${E}/><circle cx="174" cy="122" r="4.2" fill="${C.ink}"/></g>
 <g class="r-bub r-bub-full"><path d="M 160 98 h 78 a 10 10 0 0 1 10 10 v 28 a 10 10 0 0 1 -10 10 h -52 l -14 14 v -14 h -12 a 10 10 0 0 1 -10 -10 v -28 a 10 10 0 0 1 10 -10 z" fill="#fff8e6" ${E}/><g fill="${C.ink}"><circle cx="186" cy="122" r="4.2"/><circle cx="204" cy="122" r="4.2"/><circle cx="222" cy="122" r="4.2"/></g></g>
 <g class="r-bub r-bub-2"><path d="M 168 52 h 60 a 9 9 0 0 1 9 9 v 18 a 9 9 0 0 1 -9 9 h -60 a 9 9 0 0 1 -9 -9 v -18 a 9 9 0 0 1 9 -9 z" fill="#e6f0d2" stroke="${C.mossDark}" stroke-width="1.6"/><g fill="${C.mossDark}"><circle cx="186" cy="70" r="3.6"/><circle cx="198" cy="70" r="3.6"/><circle cx="210" cy="70" r="3.6"/></g></g>
</g>
<g class="r-thoughts">
 <g class="r-th r-th-main"><circle cx="150" cy="176" r="3.2" fill="#fff8e6" ${E}/><circle cx="154" cy="162" r="5" fill="#fff8e6" ${E}/><g class="r-cloud"><circle cx="128" cy="130" r="20" fill="#fff8e6" ${E}/><circle cx="154" cy="120" r="24" fill="#fff8e6" ${E}/><circle cx="182" cy="132" r="19" fill="#fff8e6" ${E}/><rect x="130" y="128" width="50" height="22" rx="10" fill="#fff8e6"/><path class="r-arrow" d="M 138 134 H 176 M 166 124 L 178 134 L 166 144" fill="none" stroke="${C.terraDark}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>
 <g class="r-th r-th-2"><circle cx="120" cy="82" r="14" fill="#e6f0d2" stroke="${C.mossDark}" stroke-width="1.6"/><circle cx="142" cy="76" r="17" fill="#e6f0d2" stroke="${C.mossDark}" stroke-width="1.6"/><circle cx="164" cy="84" r="13" fill="#e6f0d2" stroke="${C.mossDark}" stroke-width="1.6"/><circle cx="142" cy="82" r="6" fill="none" stroke="${C.mossDark}" stroke-width="3"/></g>
</g>`;
}

// ---------------------------------------------------------------- hand mirror (part 2 overlay)
export function mirrorFrame(innerRoom) {
  return `<svg class="rh-mirror-svg" viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<g filter="url(#rh-sh-soft)">
 <rect x="118" y="228" width="24" height="96" rx="12" fill="${C.terra}" ${E}/>
 <circle cx="130" cy="128" r="116" fill="${C.ochre}" ${E}/><circle cx="130" cy="128" r="106" fill="${C.cream}" ${E}/>
 <circle cx="130" cy="128" r="116" fill="none" stroke="${C.straw}" stroke-width="4" stroke-dasharray="3 9" opacity=".8"/>
</g>
<g clip-path="url(#rh-mclip)"><g class="rh-mirror-flip"><svg class="rh-mirror-room" x="24" y="22" width="212" height="212" viewBox="125 185 160 160" preserveAspectRatio="xMidYMid slice">${innerRoom}</svg></g>
<circle cx="130" cy="128" r="106" fill="url(#rh-glass)"/></g>
<path d="M 100 316 Q 130 304 160 316 L 166 352 L 94 352 Z" fill="${C.skin}" ${E}/>
<path d="M 108 312 q 22 -12 44 0 M 106 324 q 24 -12 48 0 M 104 336 q 26 -12 52 0" fill="none" stroke="${C.skin}" stroke-width="9" stroke-linecap="round"/>
<path d="M 108 312 q 22 -12 44 0 M 106 324 q 24 -12 48 0 M 104 336 q 26 -12 52 0" fill="none" stroke="${C.edge}" stroke-width=".8" stroke-linecap="round" opacity=".5"/>
</svg>`;
}
