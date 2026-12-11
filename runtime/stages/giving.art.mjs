// Original hand-made paper-cut, clay, and wood art for 分給大家 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no added face for any
// figure, historical materials only: thatch, wood, clay, cotton, earth). Pure DOM/string builders; no clock,
// no randomness. The picture shows only the labelled modern model the scene text describes: a tray with
// portions, the person standing behind the tray, and three people in front, each with a mat. It adds no
// event, place, name, or differing detail from either witness, and nothing is counted or measured.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const PEOPLE_X = Object.freeze({ first: 44, second: 160, third: 276 });
const MAT_Y = 176;
const RECIPIENT_ORDER = ["first", "second", "third"];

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
 * Populate a <svg class="giving-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (flat sun disk, drifting clouds, layered hills), a thatch-and-timber shelter eave
 * across the top edge, a far yard (timber rail and reed tufts at the margins), and rammed earth.
 * Decorative setting only; it carries no event and never covers the tray, mats, or people.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 26, shade(EARTH.ochre, -0.45)));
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
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 66, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 292, cy: 42, r: 14 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "g-clouds", "data-part": "clouds" });
  for (const [cx, cy, rx, ry] of [[58, 38, 20, 6], [148, 31, 16, 5], [226, 40, 18, 5.5]]) {
    clouds.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 128 Q54 88 112 116 Q160 94 212 120 L212 152 L-10 152 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M120 134 Q190 94 254 120 Q296 104 334 128 L334 152 L120 152 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: layered thatch eave on timber posts across the top edge, plain cotton cloth at the left post
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 24, 7, 124, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 307, 24, 7, 124, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 20, 336, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M14 27 L39 27 L37 70 Q25 73 14 69 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M14 60 H38 M14 65 H37", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 18 L302 12 L276 19 L250 11 L224 18 L198 11 L172 18 L146 11 L120 18 L94 11 L68 18 L42 11 L16 18 L-8 12 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L328 -4 L328 10 L304 5 L280 11 L256 4 L232 10 L208 4 L184 10 L160 4 L136 10 L112 4 L88 10 L64 4 L40 10 L16 4 L-8 9 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [28, 64, 100, 136, 172, 208, 244, 280, 308]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 1 L${x - 2} 13`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [9.5, 310.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 21 L${x + 4} 27 M${x + 4} 21 L${x - 4} 27`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: far yard: low timber rail at the right margin and reed tufts at the left margins
  const farYard = h(doc, "g", { class: "bg-layer", "data-layer": "far-yard", "aria-hidden": "true" });
  farYard.appendChild(piece(rectBuild(doc, 238, 132, 84, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farYard.appendChild(piece(rectBuild(doc, 238, 141, 84, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [244, 278, 310]) {
    farYard.appendChild(piece(rectBuild(doc, px, 126, 5, 26, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[24, 1], [128, 0.85]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 152 - 24 * s + Math.abs(k) * 3;
      farYard.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 152 Q${bx + k * 2.5} ${152 - 13 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${152 - 12 * s} ${bx + 1.8} 152 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farYard);

  // Layer 4: rammed-earth ground with contour strokes and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, "M-8 140 Q88 136 176 140 Q256 137 332 141 L332 162 L-8 162 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 154 L332 154 L332 248 L-8 248 Z"), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 218 Q160 214 332 220 L332 248 L-8 248 Z"), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 184 Q90 180 168 186 M190 200 Q252 196 308 202", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[28, 230, 5, 2.8], [116, 226, 4.5, 2.5], [300, 188, 4, 2.4]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "giving-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "giving-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .giving-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "giving-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the giving stage:
 * far reed tufts and a mid wooden serving board with a folded cotton cloth (decorative, aria-hidden),
 * then the state pieces the view drives: three faceless people on woven mats, the wooden tray,
 * the clay own bowl, and the three clay portion dishes on the tray (baked at their tray homes).
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "giving-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 7 });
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
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);

  // Far decorative layer: small reed tufts at the margins of the earth horizon
  const far = h(doc, "g", { class: "giving-layer", "data-layer": "far", "aria-hidden": "true" });
  const reedDark = shade(palette.moss, -0.18);
  for (const x of [16, 304]) {
    far.appendChild(piece(pathBuild(doc, `M${x - 4} 154 Q${x - 3} 142 ${x - 6} 135 Q${x - 1} 141 ${x} 154 Z`), reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    far.appendChild(piece(pathBuild(doc, `M${x} 154 Q${x + 1} 140 ${x + 3} 132 Q${x + 4} 142 ${x + 4} 154 Z`), palette.moss, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    far.appendChild(piece(pathBuild(doc, `M${x + 5} 154 Q${x + 7} 144 ${x + 9} 138 Q${x + 9} 147 ${x + 8} 154 Z`), reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
  }
  svg.appendChild(far);

  // Mid decorative layer: low wooden serving board the tray and bowl rest on, folded cotton cloth beside the tray
  const mid = h(doc, "g", { class: "giving-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(woodPiece(rectBuild(doc, 146, 226, 164, 7, 3), woodMid, { edgeWidth: 1.7, grain: 0.34 }));
  mid.appendChild(woodPiece(rectBuild(doc, 146, 231, 164, 4, 2), woodLip, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  mid.appendChild(h(doc, "path", { d: "M156 229.5 Q228 228 300 229.5", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [154, 302]) mid.appendChild(h(doc, "circle", { cx: px, cy: 229.5, r: "1.3", fill: PAPER.ink }));
  mid.appendChild(piece(pathBuild(doc, "M232 222 L250 222 L251 228 L231 228 Z"), PAPER.cream, { edgeWidth: 1.3, grain: 0.2 }));
  mid.appendChild(h(doc, "path", { d: "M232 225.2 H250", stroke: EARTH.indigo, "stroke-width": "1.4", fill: "none", opacity: "0.7" }));
  svg.appendChild(mid);

  // The three people in a row, each with a woven straw mat in front; gentle sway on each figure
  const people = h(doc, "g", { "data-part": "people" });
  const robeColors = [palette.terracotta, palette.moss, shade(palette.terracotta, -0.18)];
  const mats = {};
  RECIPIENT_ORDER.forEach((r, i) => {
    const x = PEOPLE_X[r];
    const matEl = h(doc, "ellipse", { class: `g-mat g-mat-${r}`, "data-part": `mat-${r}`, cx: x, cy: MAT_Y, rx: 21, ry: 5.5 });
    mats[r] = matEl;
    people.appendChild(matEl);
    const weave = shade(EARTH.straw, -0.35);
    people.appendChild(h(doc, "ellipse", { cx: x, cy: MAT_Y, rx: 14, ry: 3.2, fill: "none", stroke: weave, "stroke-width": "0.9", opacity: "0.55" }));
    people.appendChild(h(doc, "ellipse", { cx: x, cy: MAT_Y, rx: 7, ry: 1.7, fill: "none", stroke: weave, "stroke-width": "0.8", opacity: "0.5" }));
    const fig = h(doc, "g", { transform: `translate(${x} 158)` });
    const sway = h(doc, "g", { class: "g-sway" });
    sway.appendChild(piece(pathBuild(doc, "M-11 0 L-8 -30 Q0 -37 8 -30 L11 0 Z"), robeColors[i]));
    sway.appendChild(h(doc, "path", { d: "M-7 -26 Q0 -20 7 -26", stroke: shade(robeColors[i], -0.35), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
    sway.appendChild(h(doc, "path", { d: "M-5 -27 V-5 M0 -29 V-4 M5 -27 V-5", stroke: shade(robeColors[i], -0.3), "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
    sway.appendChild(h(doc, "path", { d: "M-8 -25 L6 -11", stroke: shade(robeColors[i], -0.35), "stroke-width": "1.6", fill: "none", opacity: "0.6", "stroke-linecap": "round" }));
    sway.appendChild(h(doc, "circle", { cx: 0, cy: -43, r: 8, fill: "#eac9a3" }));
    sway.appendChild(h(doc, "path", { d: "M-8 -46 Q0 -54 8 -46 Q4 -50 0 -50 Q-4 -50 -8 -46 Z", fill: "#4a3421" }));
    fig.appendChild(sway);
    people.appendChild(fig);
  });
  svg.appendChild(people);

  // Wooden tray (centre-front) with a carved rim and plank line
  const tray = h(doc, "g", { "data-part": "tray" });
  const trayBody = "M158 212 L230 212 Q224 226 194 226 Q164 226 158 212 Z";
  tray.appendChild(woodPiece(pathBuild(doc, trayBody), shade(palette.ochre, -0.12)));
  tray.appendChild(h(doc, "ellipse", { cx: 194, cy: 212, rx: 36, ry: 4, fill: shade(palette.ochre, -0.38), stroke: shade(palette.ochre, -0.5), "stroke-width": "0.8" }));
  tray.appendChild(h(doc, "ellipse", { cx: 194, cy: 211.5, rx: 30, ry: 2.8, fill: shade(palette.ochre, 0.18) }));
  tray.appendChild(h(doc, "path", { d: "M166 219 Q194 222 222 219", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.5" }));
  svg.appendChild(tray);

  // Clay own bowl (right) with foot ring, throwing rings, and a shaded rim
  const bowl = h(doc, "g", { "data-part": "own-bowl" });
  const bowlBody = "M252 206 L292 206 L286 222 Q272 228 258 222 Z";
  bowl.appendChild(piece(() => h(doc, "ellipse", { cx: 272, cy: 226.5, rx: 11, ry: 2.6 }), shade(palette.terracotta, -0.3), { edgeWidth: 1.2, grain: 0.25 }));
  bowl.appendChild(piece(pathBuild(doc, bowlBody), palette.terracotta, { edgeWidth: 1.8, grain: 0.3 }));
  bowl.appendChild(h(doc, "path", { d: bowlBody, fill: `url(#${clayShadeId})` }));
  bowl.appendChild(h(doc, "path", { d: "M256 213 Q272 215.5 288 213 M259 219 Q272 221 285 219", stroke: shade(palette.terracotta, -0.32), "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  bowl.appendChild(h(doc, "ellipse", { cx: 272, cy: 206, rx: 20, ry: 3, fill: shade(palette.terracotta, -0.3), stroke: shade(palette.terracotta, -0.45), "stroke-width": "0.8" }));
  bowl.appendChild(h(doc, "ellipse", { cx: 272, cy: 206, rx: 15.5, ry: 2, fill: shade(palette.terracotta, -0.44) }));
  svg.appendChild(bowl);

  // The three portions on the tray; token i flies to recipient i when that person is given a portion.
  // Each portion is a small pinched clay dish (shapes baked at the tray home; the view moves them).
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  const homes = [{ x: 176, y: 204 }, { x: 194, y: 200 }, { x: 212, y: 204 }];
  for (let i = 0; i < RECIPIENT_ORDER.length; i++) {
    const home = homes[i];
    const gx = h(doc, "g", { class: "g-tx giving-token", "data-token": i });
    const gy = h(doc, "g", { class: "g-ty" });
    gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    const dish = `M${home.x - 9} ${home.y + 2} L${home.x + 9} ${home.y + 2} Q${home.x + 7} ${home.y + 8} ${home.x} ${home.y + 8} Q${home.x - 7} ${home.y + 8} ${home.x - 9} ${home.y + 2} Z`;
    gy.appendChild(h(doc, "path", { d: dish, fill: palette.terracotta, stroke: shade(palette.terracotta, -0.3), "stroke-width": "0.8", "stroke-linejoin": "round" }));
    gy.appendChild(h(doc, "path", { d: dish, fill: `url(#${clayShadeId})` }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 7} ${home.y + 4.5} Q${home.x} ${home.y + 6.2} ${home.x + 7} ${home.y + 4.5}`, stroke: shade(palette.terracotta, -0.32), "stroke-width": "0.7", fill: "none", opacity: "0.45" }));
    gy.appendChild(h(doc, "ellipse", { cx: home.x, cy: home.y - 1, rx: 8, ry: 4, fill: "#f7ead0" }));
    gy.appendChild(h(doc, "circle", { cx: home.x - 3, cy: home.y - 3, r: 1.4, fill: "#a97a3f" }));
    gy.appendChild(h(doc, "circle", { cx: home.x + 3, cy: home.y - 2, r: 1.4, fill: "#a97a3f" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, mid, tray, bowl, tokens, parts, mats, people };
}
