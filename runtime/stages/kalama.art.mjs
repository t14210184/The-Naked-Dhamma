// Original paper-cut, clay, and wood art for 伽藍面板 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no Buddha face,
// historical materials only: thatch, wood, clay, cotton, earth). Pure DOM/string builders; no clock, no randomness.
// Scene note: shows a village gathering with equal, unranked figures and historical props only;
// never ranks or mocks any teacher, never shows an identifiable Buddha face, and never implies
// all ten grounds are rejected identically across traditions.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h, put } from "../view2d/svg.mjs";
import { CARD_IDS } from "./kalama.mjs";

export const SVG_W = 320;
export const SVG_H = 204;

export const TRAY_SPOTS = Object.freeze({
  harm: Object.freeze({ x: 104, y: 162 }),
  ease: Object.freeze({ x: 216, y: 162 }),
});

export const RACK_SPOTS = Object.freeze({
  kill: Object.freeze({ x: 139, y: 155 }),
  steal: Object.freeze({ x: 153, y: 155 }),
  lie: Object.freeze({ x: 167, y: 155 }),
  kind: Object.freeze({ x: 181, y: 155 }),
});

export const TRAY_CARD_SPOTS = Object.freeze({
  harm: Object.freeze({
    kill: Object.freeze({ x: 86, y: 156 }),
    steal: Object.freeze({ x: 98, y: 158 }),
    lie: Object.freeze({ x: 110, y: 156 }),
    kind: Object.freeze({ x: 122, y: 158 }),
  }),
  ease: Object.freeze({
    kill: Object.freeze({ x: 198, y: 156 }),
    steal: Object.freeze({ x: 210, y: 158 }),
    lie: Object.freeze({ x: 222, y: 156 }),
    kind: Object.freeze({ x: 234, y: 158 }),
  }),
});

const TOKEN_ACCENT = Object.freeze({
  kill: EARTH.terracotta,
  steal: shade(EARTH.ochre, -0.22),
  lie: EARTH.indigo,
  kind: EARTH.moss,
});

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
 * Populate a <svg class="kalama-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, thatch-and-timber village shelters & shade tree, woven cotton gathering mats,
 * and rammed-earth village square.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 8 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-wgrain`;
  const clayShadeId = `${uid}-bclay`;
  defs.appendChild(grainPattern(doc, grainId, 29, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 41, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.4", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const sunFill = "#f6e9bf";
  const hillFar = shade(EARTH.moss, 0.28);
  const hillNear = shade(EARTH.moss, 0.12);
  const wallBase = mix(PAPER.cream, EARTH.ochre, 0.24);
  const brickA = mix(PAPER.cream, EARTH.terracotta, 0.22);
  const brickB = mix(PAPER.cream, EARTH.ochre, 0.34);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.28);

  // Fixed sky paper sheet behind parallax layers
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 54, fill: skyTop, opacity: "0.65" }));

  // Layer 1: flat cut-paper sun disk (no glow) and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(() => h(doc, "circle", { cx: 268, cy: 28, r: 12 }), sunFill, { shadow: false, edgeWidth: 1.5, rim: 0.4, grain: 0.12 }));
  skyHills.appendChild(piece(pathBuild(doc, "M-10 106 Q46 66 106 94 Q158 72 210 98 L210 120 L-10 120 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M124 112 Q194 74 260 98 Q296 84 334 104 L334 122 L124 122 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: modest village thatch-and-timber shelters and cut-paper shade tree
  const shelters = h(doc, "g", { class: "bg-layer", "data-layer": "village-shelters", "aria-hidden": "true" });
  // Left village shelter: mud-brick low wall, timber posts, woven cotton shade cloth, thatch overhang
  shelters.appendChild(piece(pathBuild(doc, "M-8 84 L82 84 L84 118 L-8 118 Z"), wallBase, { shadow: false, edgeWidth: 1.6, grain: 0.28 }));
  for (const [x, y, w, h0, c] of [
    [6, 90, 24, 9, brickA],
    [35, 89, 22, 9, brickB],
    [16, 102, 26, 9, brickB],
    [48, 103, 24, 9, brickA],
  ]) {
    shelters.appendChild(piece(rectBuild(doc, x, y, w, h0, 1.5), c, { shadow: false, edgeWidth: 1.1, grain: 0.22 }));
  }
  shelters.appendChild(woodPiece(rectBuild(doc, 14, 34, 6.5, 84, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelters.appendChild(woodPiece(rectBuild(doc, 68, 34, 6.5, 84, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelters.appendChild(woodPiece(rectBuild(doc, -8, 30, 96, 7.5, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelters.appendChild(piece(pathBuild(doc, "M21 38 L42 38 L40 74 Q31 77 21 73 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelters.appendChild(h(doc, "path", { d: "M21 66 H41 M21 70 H40", stroke: cottonStripe, "stroke-width": "1.4", fill: "none", opacity: "0.75" }));
  shelters.appendChild(piece(pathBuild(doc, "M-8 -4 L92 -4 L88 32 L72 26 L56 33 L40 26 L24 33 L8 27 L-8 32 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelters.appendChild(piece(pathBuild(doc, "M-8 -4 L86 -4 L82 20 L66 15 L50 21 L34 15 L18 21 L2 16 L-8 20 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [8, 24, 40, 56, 72]) {
    shelters.appendChild(h(doc, "path", { d: `M${x} 4 L${x - 2} 25`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  for (const x of [17.2, 71.2]) {
    shelters.appendChild(h(doc, "path", { d: `M${x - 3.5} 31 L${x + 3.5} 36 M${x + 3.5} 31 L${x - 3.5} 36`, stroke: EARTH.terracotta, "stroke-width": "1.4", "stroke-linecap": "round" }));
  }

  // Right village shade tree (layered cut-paper canopy + timber trunk) & far-right mud-brick edge
  shelters.appendChild(woodPiece(pathBuild(doc, "M250 118 L254 66 L263 66 L267 118 Z"), woodDark, { edgeWidth: 1.6, grain: 0.3 }));
  shelters.appendChild(piece(() => h(doc, "circle", { cx: 238, cy: 66, r: 16 }), shade(EARTH.moss, -0.14), { edgeWidth: 1.5, grain: 0.24 }));
  shelters.appendChild(piece(() => h(doc, "circle", { cx: 278, cy: 66, r: 16 }), shade(EARTH.moss, -0.1), { edgeWidth: 1.5, grain: 0.24 }));
  shelters.appendChild(piece(() => h(doc, "circle", { cx: 258, cy: 56, r: 22 }), EARTH.moss, { edgeWidth: 1.8, grain: 0.26 }));
  shelters.appendChild(piece(() => h(doc, "circle", { cx: 255, cy: 44, r: 13 }), shade(EARTH.moss, 0.14), { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
  shelters.appendChild(piece(pathBuild(doc, "M284 90 L328 90 L328 118 L282 118 Z"), wallBase, { shadow: false, edgeWidth: 1.5, grain: 0.26 }));
  shelters.appendChild(piece(rectBuild(doc, 290, 96, 26, 8, 1.5), brickA, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  svg.appendChild(shelters);

  // Layer 3: rammed-earth village square
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.24);
  const earthBase = EARTH.ochre;
  const earthDeep = shade(EARTH.ochre, -0.14);
  const earthLine = shade(EARTH.ochre, -0.26);
  const stoneColor = "#9d8c73";
  earthGround.appendChild(piece(pathBuild(doc, `M-8 112 L${SVG_W + 8} 112 L${SVG_W + 8} 136 L-8 136 Z`), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, `M-8 128 Q160 123 ${SVG_W + 8} 129 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), earthBase, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, `M-8 182 Q160 177 ${SVG_W + 8} 184 L${SVG_W + 8} ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), earthDeep, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  for (const [y, dy] of [[146, -3], [166, 3], [192, -2]]) {
    earthGround.appendChild(h(doc, "path", { d: `M14 ${y} Q160 ${y + dy} 306 ${y}`, stroke: earthLine, "stroke-width": "1.1", fill: "none", opacity: "0.45" }));
  }
  for (const [cx, cy, rx, ry] of [[24, 194, 8, 2.8], [158, 197, 9, 3], [296, 192, 8, 2.8]]) {
    earthGround.appendChild(piece(() => h(doc, "ellipse", { cx, cy, rx, ry }), stoneColor, { edgeWidth: 1.1, grain: 0.22 }));
  }
  svg.appendChild(earthGround);

  // Layer 4: woven cotton gathering mat & side clay water pitcher
  const mats = h(doc, "g", { class: "bg-layer", "data-layer": "gathering-mats", "aria-hidden": "true" });
  mats.appendChild(piece(pathBuild(doc, "M88 115 L232 115 L240 130 L80 130 Z"), cottonCloth, { edgeWidth: 1.6, grain: 0.24 }));
  mats.appendChild(h(doc, "path", { d: "M84 120 H236 M82 125 H238", stroke: EARTH.indigo, "stroke-width": "1.3", fill: "none", opacity: "0.7" }));
  mats.appendChild(h(doc, "path", { d: "M92 115 L87 130 M228 115 L233 130", stroke: EARTH.terracotta, "stroke-width": "1.4", fill: "none", opacity: "0.75" }));

  // Coiled clay water pitcher on a low wooden block on the left edge
  const clayBody = EARTH.terracotta;
  const clayDark = shade(EARTH.terracotta, -0.3);
  mats.appendChild(woodPiece(rectBuild(doc, 16, 128, 26, 6, 1.5), woodMid, { edgeWidth: 1.2, grain: 0.26 }));
  mats.appendChild(piece(pathBuild(doc, "M22 112 Q18 121 22 129 L36 129 Q40 121 36 112 Z"), clayBody, { edgeWidth: 1.4, grain: 0.3 }));
  mats.appendChild(h(doc, "path", { d: "M22 112 Q18 121 22 129 L36 129 Q40 121 36 112 Z", fill: `url(#${clayShadeId})` }));
  mats.appendChild(h(doc, "path", { d: "M21 119 Q29 121 37 119 M21 124 Q29 126 37 124", stroke: clayDark, "stroke-width": "0.8", fill: "none", opacity: "0.45" }));
  mats.appendChild(piece(rectBuild(doc, 23, 108, 12, 4, 1.5), clayDark, { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  svg.appendChild(mats);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "kalama-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "kalama-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .kalama-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "kalama-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the kalama stage:
 * - midground cut-paper village gathering (equal, unranked figures without identifiable faces)
 * - foreground carved wood examining table & two hand-coiled clay trays (harm / ease)
 * - 4 cut-paper examining slips moving between the center rack and either tray
 */
export function buildStageArt(doc, uid, palette) {
  const svg = h(doc, "svg", {
    class: "kalama-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs } = paperDefs(doc, uid, { seed: 12 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 31, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 43, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.38", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // Layer A (midground): village gathering of equal, unranked, featureless-head figures on the woven cotton mat.
  // No teacher is mocked or elevated above another, and no figure has an identifiable Buddha face.
  const gathering = h(doc, "g", { class: "kalama-layer", "data-layer": "gathering", "aria-hidden": "true" });
  const speakers = [
    { x: 112, y: 124, cloth: EARTH.ochre, wrap: mix(PAPER.cream, EARTH.straw, 0.3), skin: "#b87a4e" },
    { x: 160, y: 124, cloth: EARTH.indigo, wrap: mix(PAPER.cream, EARTH.ochre, 0.25), skin: "#c08558" },
    { x: 208, y: 124, cloth: EARTH.moss, wrap: mix(PAPER.cream, EARTH.terracotta, 0.22), skin: "#ad724a" },
  ];
  for (const sp of speakers) {
    const fig = h(doc, "g", { transform: `translate(${sp.x} ${sp.y})` });
    // Ground contact shadow on the cotton mat
    fig.appendChild(h(doc, "ellipse", { cx: 0, cy: 1, rx: 11, ry: 2.4, fill: "rgba(58,36,14,0.18)" }));
    // Seated/cross-legged plain cotton lower robe (all at identical ground elevation)
    fig.appendChild(piece(pathBuild(doc, "M-12 0 Q-13 -7 -5 -9 L5 -9 Q13 -7 12 0 Z"), sp.wrap, { shadow: false, edgeWidth: 1.2, grain: 0.22 }));
    // Plain draped torso
    fig.appendChild(piece(pathBuild(doc, "M-7 -8 L-5 -28 Q0 -30 5 -28 L7 -8 Z"), sp.cloth, { edgeWidth: 1.3, grain: 0.24 }));
    // Shoulder sash
    fig.appendChild(piece(pathBuild(doc, "M-5 -27 L-1 -27 L6 -10 L2 -10 Z"), sp.wrap, { shadow: false, edgeWidth: 1, grain: 0.18 }));
    // Calm featureless rounded head (no eyes/mouth/ushnisha/halo)
    fig.appendChild(piece(() => h(doc, "ellipse", { cx: 0, cy: -35.5, rx: 5.2, ry: 6 }), sp.skin, { edgeWidth: 1.2, grain: 0.16 }));
    fig.appendChild(piece(pathBuild(doc, "M-5.4 -36 Q-5.5 -42 0 -42.2 Q5.5 -42 5.4 -36 Q2.5 -38.5 0 -38.5 Q-2.5 -38.5 -5.4 -36 Z"), "#2b1d14", { shadow: false, edgeWidth: 1, grain: 0.14 }));
    gathering.appendChild(fig);
  }
  svg.appendChild(gathering);

  // Host group for foreground villager puppets (inserted in mount() behind the bench front)
  const villagersHost = h(doc, "g", { class: "kalama-layer", "data-layer": "villagers", "aria-hidden": "true" });
  svg.appendChild(villagersHost);

  // Layer B (foreground): low carved wooden examining table + center slip rack + two hand-coiled clay trays
  const bench = h(doc, "g", { class: "kalama-layer", "data-layer": "bench", "aria-hidden": "true" });
  const woodDark = shade(palette.ochre, -0.4);
  const woodMid = shade(palette.ochre, -0.22);
  const woodLip = shade(palette.ochre, -0.32);
  const woodRack = mix(EARTH.straw, palette.ochre, 0.34);
  const clayBody = palette.terracotta;
  const clayDark = shade(palette.terracotta, -0.3);

  // Table legs and plank top (x=64..256, y=166..198)
  bench.appendChild(woodPiece(rectBuild(doc, 76, 178, 9, 19, 2), woodDark, { edgeWidth: 1.4, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 235, 178, 9, 19, 2), woodDark, { edgeWidth: 1.4, grain: 0.28 }));
  bench.appendChild(woodPiece(rectBuild(doc, 64, 166, 192, 13, 3), woodMid, { edgeWidth: 1.8, grain: 0.36 }));
  bench.appendChild(woodPiece(rectBuild(doc, 64, 175, 192, 5.5, 1.5), woodLip, { shadow: false, edgeWidth: 1.3, grain: 0.28 }));
  bench.appendChild(h(doc, "path", { d: "M76 171 Q124 169 172 172 M118 174 Q182 175 244 171", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  for (const px of [80.5, 239.5]) bench.appendChild(h(doc, "circle", { cx: px, cy: 172.5, r: "1.4", fill: PAPER.ink }));

  // Center grooved wooden slip rack
  bench.appendChild(woodPiece(rectBuild(doc, 132, 162, 56, 5.5, 1.8), woodRack, { edgeWidth: 1.3, grain: 0.26 }));

  // Left clay tray ("harm" side, centered at x=104)
  const harmTray = h(doc, "g", { "data-part": "tray-harm" });
  harmTray.appendChild(piece(
    pathBuild(doc, `M${TRAY_SPOTS.harm.x - 28} 161 L${TRAY_SPOTS.harm.x + 28} 161 Q${TRAY_SPOTS.harm.x + 23} 171 ${TRAY_SPOTS.harm.x} 171 Q${TRAY_SPOTS.harm.x - 23} 171 ${TRAY_SPOTS.harm.x - 28} 161 Z`),
    clayBody,
    { edgeWidth: 1.7, grain: 0.32 },
  ));
  harmTray.appendChild(h(doc, "path", {
    d: `M${TRAY_SPOTS.harm.x - 28} 161 L${TRAY_SPOTS.harm.x + 28} 161 Q${TRAY_SPOTS.harm.x + 23} 171 ${TRAY_SPOTS.harm.x} 171 Q${TRAY_SPOTS.harm.x - 23} 171 ${TRAY_SPOTS.harm.x - 28} 161 Z`,
    fill: `url(#${clayShadeId})`,
  }));
  harmTray.appendChild(h(doc, "ellipse", { cx: TRAY_SPOTS.harm.x, cy: 161, rx: 24, ry: 2.8, fill: clayDark, stroke: PAPER.edge, "stroke-width": "0.8" }));
  bench.appendChild(harmTray);

  // Right clay/wood tray with woven cotton mat liner ("ease" side, centered at x=216)
  const easeTray = h(doc, "g", { "data-part": "tray-ease" });
  easeTray.appendChild(piece(
    pathBuild(doc, `M${TRAY_SPOTS.ease.x - 28} 161 L${TRAY_SPOTS.ease.x + 28} 161 Q${TRAY_SPOTS.ease.x + 23} 171 ${TRAY_SPOTS.ease.x} 171 Q${TRAY_SPOTS.ease.x - 23} 171 ${TRAY_SPOTS.ease.x - 28} 161 Z`),
    mix(EARTH.moss, EARTH.ochre, 0.35),
    { edgeWidth: 1.7, grain: 0.3 },
  ));
  easeTray.appendChild(h(doc, "ellipse", { cx: TRAY_SPOTS.ease.x, cy: 161, rx: 24, ry: 2.8, fill: PAPER.cream, stroke: EARTH.moss, "stroke-width": "1" }));
  bench.appendChild(easeTray);
  svg.appendChild(bench);

  // Layer C (foreground): 4 cut-paper examining slips moving smoothly between rack and trays
  const tokensLayer = h(doc, "g", { class: "kalama-layer", "data-layer": "tokens", "data-part": "tokens", "aria-hidden": "true" });
  const tokens = {};
  for (const id of CARD_IDS) {
    const base = RACK_SPOTS[id];
    const gx = h(doc, "g", { class: "k-tx", "data-token": id, "data-placed": "", "data-selected": "0" });
    const gy = h(doc, "g", { class: "k-ty" });
    const card = h(doc, "g", { class: "k-token-card" });
    card.appendChild(piece(rectBuild(doc, base.x - 5.5, base.y - 8, 11, 16, 2), "#fffaf0", { edgeWidth: 1.4, rim: 0.9, grain: 0.16 }));
    // Distinct earth-clay seal strip on each cut-paper slip (pure shape, no text nodes)
    card.appendChild(h(doc, "rect", { x: fmt(base.x - 3.2), y: fmt(base.y - 5.2), width: "6.4", height: "4", rx: "1", fill: TOKEN_ACCENT[id] }));
    card.appendChild(h(doc, "path", { d: `M${fmt(base.x - 3)} ${fmt(base.y + 1.5)} H${fmt(base.x + 3)} M${fmt(base.x - 3)} ${fmt(base.y + 4.2)} H${fmt(base.x + 2)}`, stroke: PAPER.ink, "stroke-width": "0.9", "stroke-linecap": "round", opacity: "0.7" }));
    gy.appendChild(card);
    gx.appendChild(gy);
    tokensLayer.appendChild(gx);
    tokens[id] = { gx, gy, card };
  }
  svg.appendChild(tokensLayer);

  return { svg, gathering, villagersHost, bench, tokensLayer, tokens };
}

/** Update the 4 cut-paper token positions and selection state from game state. */
export function updateTokens(tokens, game) {
  for (const id of CARD_IDS) {
    const tok = tokens[id];
    if (!tok) continue;
    const base = RACK_SPOTS[id];
    const tray = game.placed[id];
    const to = tray && TRAY_CARD_SPOTS[tray] ? TRAY_CARD_SPOTS[tray][id] : base;
    const sel = game.selected === id;
    tok.gx.setAttribute("data-placed", tray || "");
    tok.gx.setAttribute("data-selected", sel ? "1" : "0");
    put(tok.gx, `translate(${fmt(to.x - base.x)}px,0px)`);
    put(tok.gy, `translate(0px,${fmt(to.y - base.y)}px)`);
    put(tok.card, sel ? "translate(0px,-5px)" : "translate(0px,0px)");
  }
}
