// Original hand-made paper-cut, clay, and wood art for 五百結集 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no copied art).
// The picture shows only the modern model the scene text describes: a table, a tray holding three
// recitation cards, one limitation card, and a person standing by the table. It does not depict the
// historical gathering, any named person, or any spoken words. The cards are modern model cards with
// simple geometric stamps (ring / triangle / diamond) -- no books, no palm-leaf manuscripts, no writing
// or text glyphs anywhere in the art (oral recitation only). No Buddha figure or face appears; the
// generic demonstrator puppet is added by the view. Historical materials only: thatch, wood, clay,
// cotton cloth, straw, rammed earth. Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const SLOT_NAMES = Object.freeze(["first", "second", "third"]);
export const SLOT_X = Object.freeze([115, 160, 205]);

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

/**
 * Populate a <svg class="council-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (flat sun, drifting clouds, distant hills), a rustic thatch-and-timber
 * shelter edge with a plain cotton cloth, far reed tufts & low timber rails, and
 * rammed-earth ground. Generic country surroundings only -- no venue is claimed.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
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

  // Sky paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.62" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting cut-paper clouds, distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 282, cy: 34, r: 13 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "c-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[64, 40, 19, 5.5], [150, 34, 15, 4.5], [218, 42, 17, 5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 126 Q46 86 104 114 Q152 92 204 120 L204 146 L-10 146 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M128 130 Q194 92 258 116 Q296 102 334 124 L334 146 L128 146 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter eaves framing the top edge, plain cotton cloth on the left post
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 10, 26, 6.5, 124, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 304, 26, 6.5, 124, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 20, 336, 7, 2), woodMid, { edgeWidth: 1.6, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M18 27 L42 27 L40 60 Q29 63 18 59 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M18 51 H41 M18 56 H40", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 20 L296 14 L268 21 L236 13 L204 20 L172 13 L140 20 L108 13 L76 20 L44 13 L12 19 L-8 14 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 12 L300 7 L272 13 L244 6 L216 12 L188 6 L160 12 L132 6 L104 12 L76 6 L48 12 L20 6 L-8 11 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [16, 48, 80, 112, 144, 176, 208, 240, 272, 300]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 14`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [13.25, 307.25]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 23 L${x + 4} 29 M${x + 4} 23 L${x - 4} 29`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: low timber rails at the far edges & cut-paper reed tufts along the horizon
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  for (const [x, y, w] of [[6, 132, 54], [260, 132, 54], [6, 141, 54], [260, 141, 54]]) {
    farReeds.appendChild(piece(rectBuild(doc, x, y, w, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  }
  for (const px of [10, 50, 264, 304]) {
    farReeds.appendChild(piece(rectBuild(doc, px, 126, 5, 24, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[38, 0.9], [92, 0.8], [262, 0.95], [302, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4.5;
      const tx = x + k * 9 + 2;
      const ty = 146 - 24 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 146 Q${bx + k * 3} ${146 - 13 * s} ${tx} ${ty} Q${bx + k * 3 + 2.5} ${146 - 12 * s} ${bx + 2} 146 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 4: rammed-earth ground with contour lines & pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q88 136 176 140 Q256 137 332 141 L332 162 L-8 162 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 154 L332 154 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 216 Q160 212 332 218 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 178 Q94 174 176 180 M184 196 Q248 192 308 198", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[150, 228, 5, 2.8], [240, 224, 4, 2.4], [36, 232, 4.5, 2.5]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "council-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "council-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .council-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "council-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the council stage:
 * far reed tufts & cotton pennants, a woven straw mat with clay jar and wooden scoop,
 * the wooden council table (the visible drop target) with its three slots, the limitation
 * card on a clay stand, the wooden tray, and the three geometric-stamped model cards.
 * Token homes are baked at the tray spots; the view moves token i to slot i when laid.
 */
export function buildStageArt(doc, uid, palette, stageLabel, tokenSpots) {
  const svg = h(doc, "svg", {
    class: "council-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 11 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const woodDark = shade(palette.ochre, -0.38);
  const woodMid = shade(palette.ochre, -0.18);
  const woodLight = mix(EARTH.straw, palette.ochre, 0.36);
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.32);
  const lidTone = mix(palette.terracotta, PAPER.cream, 0.24);

  // Far foreground layer (kept on [data-layer="far"] for parallax): horizon reed tufts & cotton pennants
  const far = h(doc, "g", { class: "council-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M22 140 L20 130 L26 136 L29 127 L31 140 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M286 140 L284 131 L290 137 L293 129 L295 140 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  for (const [x, flip] of [[96, 1], [224, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 138, x2: x, y2: 104, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "c-sway" });
    flag.appendChild(piece(pathBuild(doc, `M${x} 104 q${20 * flip} 3 ${28 * flip} 10 q${-12 * flip} 3 ${-28 * flip} 8 Z`), palette.terracotta, { shadow: false, edgeWidth: 1.3, grain: 0.22 }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // Mid layer: woven straw mat under the table, clay water jar & wooden scoop (historical props only)
  const mid = h(doc, "g", { class: "council-layer", "data-layer": "mid", "aria-hidden": "true" });
  const mat = h(doc, "g", { "data-part": "straw-mat" });
  mat.appendChild(piece(pathBuild(doc, "M54 204 L266 204 L258 218 L62 218 Z"), mix(EARTH.straw, EARTH.ochre, 0.25), { edgeWidth: 1.4, grain: 0.28 }));
  mat.appendChild(h(doc, "path", { d: "M70 209 H250 M80 213.5 H240", stroke: shade(EARTH.ochre, -0.3), "stroke-width": "1", fill: "none", opacity: "0.5" }));
  mat.appendChild(woodPiece(rectBuild(doc, 238, 210.5, 16, 3.5, 1.5), woodLight, { edgeWidth: 1.1, grain: 0.22 }));
  mat.appendChild(woodPiece(() => h(doc, "ellipse", { cx: 258, cy: 212.5, rx: 5, ry: 2.6 }), woodLight, { edgeWidth: 1.1, grain: 0.22 }));
  mid.appendChild(mat);
  const jar = h(doc, "g", { "data-part": "clay-jar" });
  jar.appendChild(piece(pathBuild(doc, "M270 190 Q266 206 278 209 Q290 206 286 190 Z"), clayBody, { edgeWidth: 1.6, grain: 0.3 }));
  jar.appendChild(h(doc, "path", { d: "M270 190 Q266 206 278 209 Q290 206 286 190 Z", fill: `url(#${clayShadeId})` }));
  jar.appendChild(h(doc, "path", { d: "M269 198 Q278 200 287 198", stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  jar.appendChild(h(doc, "ellipse", { cx: 278, cy: 190, rx: 9, ry: 2.2, fill: clayDark }));
  jar.appendChild(piece(pathBuild(doc, "M271 189 Q278 183 285 189 Z"), lidTone, { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  jar.appendChild(piece(() => h(doc, "circle", { cx: 278, cy: 182.5, r: 1.8 }), clayDark, { shadow: false, edgeWidth: 1, grain: 0.15 }));
  mid.appendChild(jar);
  svg.appendChild(mid);

  // The council table: pegged wood top & legs, the visible drop target for every witness card
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(woodPiece(pathBuild(doc, "M86 206 L96 206 L98 182 L84 182 Z"), woodDark, { grain: 0.3 }));
  table.appendChild(woodPiece(pathBuild(doc, "M224 206 L234 206 L236 182 L222 182 Z"), woodDark, { grain: 0.3 }));
  table.appendChild(woodPiece(pathBuild(doc, "M64 164 L256 164 L248 184 L72 184 Z"), woodMid, { grain: 0.34 }));
  table.appendChild(h(doc, "path", { d: "M64 164 L256 164 L254 170 L66 170 Z", fill: shade(palette.ochre, -0.05), opacity: "0.8" }));
  table.appendChild(h(doc, "path", { d: "M84 172 Q160 170 236 173 M96 178 Q160 180 224 177", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.4" }));
  for (const px of [78, 242]) table.appendChild(h(doc, "circle", { cx: px, cy: 167.5, r: "1.3", fill: PAPER.ink }));
  const slots = {};
  SLOT_X.forEach((sx, i) => {
    const slot = h(doc, "ellipse", { class: `c-slot c-slot-${SLOT_NAMES[i]}`, "data-part": `slot-${SLOT_NAMES[i]}`, cx: sx, cy: 176, rx: 17, ry: 4 });
    slots[SLOT_NAMES[i]] = slot;
    table.appendChild(slot);
  });
  svg.appendChild(table);

  // The limitation card, standing at the right end of the table on a clay stand; it turns once every witness card is laid
  const limitCard = h(doc, "g", { class: "c-limitcard", "data-part": "limit-card" });
  limitCard.appendChild(piece(pathBuild(doc, "M268 126 L300 126 L300 166 L268 166 Z"), "#fff6dd", { edgeWidth: 1.6, grain: 0.2 }));
  limitCard.appendChild(h(doc, "circle", { cx: 284, cy: 140, r: 5, fill: "none", stroke: shade(clayBody, -0.15), "stroke-width": "2" }));
  limitCard.appendChild(h(doc, "path", { d: "M284 148 L289 158 L279 158 Z", fill: "none", stroke: shade(clayBody, -0.15), "stroke-width": "1.8", "stroke-linejoin": "round" }));
  limitCard.appendChild(piece(pathBuild(doc, "M262 166 L306 166 L302 174 L266 174 Z"), shade(clayBody, -0.15), { grain: 0.28 }));
  limitCard.appendChild(h(doc, "path", { d: "M265 170.5 Q284 172.5 303 170.5", stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  svg.appendChild(limitCard);

  // Wooden tray at the front edge holding the three cards before they are laid
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(woodPiece(pathBuild(doc, "M48 220 L204 220 Q198 234 126 234 Q54 234 48 220 Z"), shade(palette.ochre, -0.08), { grain: 0.3 }));
  tray.appendChild(h(doc, "path", { d: "M58 224 Q126 230 194 224", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  svg.appendChild(tray);

  // The three witness cards; token i flies to slot i when that card is laid on the table.
  // Each card carries one geometric stamp (ring / triangle / diamond) -- shapes only, no writing.
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  const stampColors = [shade(clayBody, -0.15), shade(palette.moss, -0.15), shade(palette.indigo, -0.05)];
  for (let i = 0; i < SLOT_X.length; i++) {
    const home = tokenSpots[i].home; // shapes are baked at the tray home; put() moves them by (target-home)
    const gx = h(doc, "g", { class: "c-tx council-token", "data-token": i });
    const gy = h(doc, "g", { class: "c-ty" });
    // invisible hit area: the whole token grabs reliably, wherever inside its box the pointer lands
    gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    gy.appendChild(piece(pathBuild(doc, `M${home.x - 11} ${home.y - 10} L${home.x + 11} ${home.y - 10} L${home.x + 11} ${home.y + 10} L${home.x - 11} ${home.y + 10} Z`), "#fff6dd", { edgeWidth: 1.4, grain: 0.18 }));
    if (i === 0) {
      gy.appendChild(h(doc, "circle", { cx: home.x, cy: home.y, r: 4.5, fill: "none", stroke: stampColors[i], "stroke-width": "1.8" }));
    } else if (i === 1) {
      gy.appendChild(h(doc, "path", { d: `M${home.x} ${home.y - 5} L${home.x + 5} ${home.y + 4} L${home.x - 5} ${home.y + 4} Z`, fill: "none", stroke: stampColors[i], "stroke-width": "1.8", "stroke-linejoin": "round" }));
    } else {
      gy.appendChild(h(doc, "rect", { x: home.x - 4, y: home.y - 4, width: 8, height: 8, rx: 1, transform: `rotate(45 ${home.x} ${home.y})`, fill: "none", stroke: stampColors[i], "stroke-width": "1.8" }));
    }
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, mid, table, limitCard, tokens, parts, slots };
}
