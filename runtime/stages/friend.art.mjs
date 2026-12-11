// Original hand-made paper-cut art for 善友同行 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no traced image).
// The picture shows only what the scene text names: a small path with stepping stones, the person in
// the picture walking the stones, and a good friend standing off to the side who, once beside the
// walker, points the way ahead. No buildings or named places are drawn (the witnesses place the
// conversation in different locations, so no single place is shown). Both figures are seen from
// behind, with no facial features. Materials are plain paper, clay tones and woven cotton hems.
// Pure DOM/string builders; no clock, no randomness.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const FEET_Y = 208;
export const STATION_X = Object.freeze([52, 124, 196, 268]);
export const BESIDE_DX = 32;
export const BESIDE_DY = 10;
export const WAITING = Object.freeze({ x: 34, y: 214 });

export const besideSpotFor = (steps) => ({ x: STATION_X[steps] + BESIDE_DX, y: FEET_Y + BESIDE_DY + 4 });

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
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", { cx: fmt(cx), cy: fmt(cy), rx: fmt(rx), ry: fmt(ry) });

// Deterministic irregular stepping-stone outline: a flattened blob around (cx, cy).
const STONE_WOBBLE = [
  [1, 0.96, 1.03, 0.92, 1.05, 0.98, 1.02, 0.95],
  [0.97, 1.04, 0.94, 1.02, 0.96, 1.05, 0.93, 1.01],
  [1.03, 0.93, 1.01, 0.97, 1.04, 0.95, 1.0, 0.99],
  [0.95, 1.02, 0.98, 1.05, 0.93, 1.01, 0.97, 1.03],
  [1.01, 0.98, 1.04, 0.95, 1.0, 0.96, 1.05, 0.94],
];
function stonePath(cx, cy, rx, ry, w) {
  return `M${fmt(cx - rx * w[0])} ${fmt(cy)}`
    + ` Q${fmt(cx - rx * 0.6 * w[1])} ${fmt(cy - ry * 1.18)} ${fmt(cx - rx * 0.22 * w[2])} ${fmt(cy - ry * w[3])}`
    + ` Q${fmt(cx + rx * 0.32 * w[4])} ${fmt(cy - ry * 1.12)} ${fmt(cx + rx * w[5])} ${fmt(cy - ry * 0.12)}`
    + ` Q${fmt(cx + rx * 1.04 * w[6])} ${fmt(cy + ry * 0.55)} ${fmt(cx + rx * 0.34 * w[7])} ${fmt(cy + ry)}`
    + ` Q${fmt(cx - rx * 0.2 * w[1])} ${fmt(cy + ry * 1.1)} ${fmt(cx - rx * w[2])} ${fmt(cy + ry * 0.22)}`
    + ` Q${fmt(cx - rx * 1.03 * w[4])} ${fmt(cy - ry * 0.42)} ${fmt(cx - rx * w[0])} ${fmt(cy)} Z`;
}

function tuft(doc, piece, x, baseY, s, dark) {
  const g = h(doc, "g", {});
  for (let k = -1; k <= 1; k++) {
    const bx = x + k * 3.4;
    const tx = x + k * 7 + 1.2;
    const ty = baseY - 17 * s + Math.abs(k) * 2.5;
    g.appendChild(piece(
      pathBuild(doc, `M${fmt(bx - 1.4)} ${fmt(baseY)} Q${fmt(bx + k * 2.2)} ${fmt(baseY - 10 * s)} ${fmt(tx)} ${fmt(ty)} Q${fmt(bx + k * 2.2 + 2)} ${fmt(baseY - 9 * s)} ${fmt(bx + 1.6)} ${fmt(baseY)} Z`),
      k === 0 ? EARTH.moss : dark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 },
    ));
  }
  return g;
}

/**
 * Populate a <svg class="friend-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills (flat sun, drifting clouds, distant hills), horizon grass verge,
 * rammed-earth ground, and a foreground earth strip. No buildings are drawn.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 12 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });

  // Sky paper sheet (fixed behind parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: "#efdcae", filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: "#f4e6bf", opacity: "0.68" }));

  // Layer 1: flat cut-paper sun disk (no glow), drifting clouds, and distant hills
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(ellipseBuild(doc, 272, 42, 15, 15), "#f6e9bf", { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  const clouds = h(doc, "g", { class: "f-drift", "data-part": "clouds" });
  for (const [cx, cy, rx, ry, ox2, rx2] of [[62, 32, 26, 8, -14, 15], [150, 24, 20, 6, -11, 12], [224, 34, 22, 7, -12, 13]]) {
    clouds.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
    clouds.appendChild(piece(ellipseBuild(doc, cx + ox2, cy + 4, rx2, ry * 0.75), "#fffaf0", { shadow: false, edgeWidth: 1.2, rim: 0.35, grain: 0.1 }));
  }
  skyHills.appendChild(clouds);
  skyHills.appendChild(piece(pathBuild(doc, "M-10 126 Q50 90 110 114 Q160 94 210 118 L210 138 L-10 138 Z"), shade(EARTH.moss, 0.25), { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M150 128 Q220 96 282 116 Q310 104 332 120 L332 140 L150 140 Z"), shade(EARTH.moss, 0.1), { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: grass tufts along the horizon line (the far side of the path)
  const verge = h(doc, "g", { class: "bg-layer", "data-layer": "verge-grass", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[30, 0.9], [104, 1.05], [178, 0.85], [248, 1.1], [306, 0.95]]) {
    verge.appendChild(tuft(doc, piece, x, 150, s, reedDark));
  }
  for (const [cx, cy, rx, ry] of [[72, 148, 4.6, 2.6], [214, 150, 4, 2.3], [282, 146, 5, 2.8]]) {
    verge.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(verge);

  // Layer 3: rammed-earth ground with contour lines
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  earthGround.appendChild(piece(pathBuild(doc, "M-8 138 Q88 134 176 138 Q256 135 332 139 L332 162 L-8 162 Z"), mix(EARTH.ochre, EARTH.straw, 0.22), { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 156 L332 156 L332 248 L-8 248 Z"), EARTH.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.32 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 222 Q160 218 332 224 L332 248 L-8 248 Z"), shade(EARTH.ochre, -0.14), { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 176 Q94 172 176 178 M184 192 Q248 188 308 194", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  svg.appendChild(earthGround);

  // Layer 4: darker foreground earth strip along the bottom edge
  const foreground = h(doc, "g", { class: "bg-layer", "data-layer": "foreground-verge", "aria-hidden": "true" });
  foreground.appendChild(piece(pathBuild(doc, "M-8 228 Q120 224 332 230 L332 248 L-8 248 Z"), shade(EARTH.ochre, -0.22), { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  foreground.appendChild(tuft(doc, piece, 16, 242, 0.8, reedDark));
  foreground.appendChild(tuft(doc, piece, 306, 242, 0.85, reedDark));
  for (const [cx, cy, rx, ry] of [[58, 238, 4.5, 2.4], [262, 240, 5, 2.6]]) {
    foreground.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(foreground);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "friend-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "friend-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .friend-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "friend-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

// One stepping stone: soft shadow, pale cut edge, clay-shaded face (its fill is inherited from the
// group so the view can mark stones already walked past by changing the group fill), fibre grain, specks.
function buildStone(doc, piece, uid, cx, cy, rx, ry, wobble, rimColor) {
  const d = stonePath(cx, cy, rx, ry, wobble);
  const g = h(doc, "g", {});
  g.appendChild(h(doc, "path", { d, transform: "translate(1.2 1.8)", fill: PAPER.shadow, stroke: "none" }));
  g.appendChild(h(doc, "path", { d, fill: PAPER.edge, stroke: PAPER.edge, "stroke-width": "1.6", "stroke-linejoin": "round" }));
  // Face carries no fill of its own: it inherits the group fill set by the view / here.
  g.appendChild(h(doc, "path", { class: "f-stone-face", d, stroke: rimColor, "stroke-width": "0.8", "stroke-linejoin": "round" }));
  g.appendChild(h(doc, "path", { d, fill: `url(#${uid}-clayshade)`, stroke: "none" }));
  g.appendChild(h(doc, "path", { d, fill: `url(#${uid}-grain)`, opacity: "0.3", stroke: "none" }));
  return g;
}

/**
 * A plain paper-cut person seen from behind, standing at (ox, oy) feet point: hair-covered back of
 * the head (no facial features), woven cotton robe with a hem band, arms at the sides, bare feet.
 * The learner gets a stepping pose. The friend additionally gets a raised pointing arm (class
 * f-point, shown only when joined) over a resting right arm, and standing feet that swap for
 * stepping feet while joined.
 */
function buildFigure(doc, piece, ox, oy, robe, skin, hair, mode) {
  const g = h(doc, "g", {});
  const skinDark = shade(skin, -0.28);
  const robeDark = shade(robe, -0.3);

  g.appendChild(h(doc, "ellipse", { cx: ox, cy: oy + 3, rx: 17, ry: 3.6, fill: "rgba(58,36,14,0.18)" }));

  // Feet and lower legs (below the robe hem). Friend: standing set and stepping set, cross-faded by CSS.
  const feet = (cls, forward) => {
    const fg = h(doc, "g", { class: cls });
    const fy = forward ? oy - 2 : oy - 1;
    fg.appendChild(h(doc, "rect", { x: ox - 8.5, y: oy - 14, width: 5.5, height: 13, rx: 2.5, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
    fg.appendChild(h(doc, "ellipse", { cx: ox - 6, cy: oy - 1.5, rx: 5.5, ry: 2.4, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
    fg.appendChild(h(doc, "rect", { x: ox + 3, y: oy - 15, width: 5.5, height: 14, rx: 2.5, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
    fg.appendChild(h(doc, "ellipse", { cx: forward ? ox + 9 : ox + 6, cy: fy, rx: forward ? 6 : 5.5, ry: 2.5, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
    return fg;
  };
  if (mode === "friend") {
    g.appendChild(feet("f-feet-stand", false));
    g.appendChild(feet("f-feet-step", true));
  } else {
    g.appendChild(feet("f-feet-step", true));
  }

  // Robe, seen from the back: body sheet, centre back seam, shoulder yoke, woven hem band.
  const robeD = `M${fmt(ox - 12)} ${fmt(oy - 13)} L${fmt(ox - 10)} ${fmt(oy - 40)} Q${fmt(ox - 6)} ${fmt(oy - 45)} ${fmt(ox)} ${fmt(oy - 45)} Q${fmt(ox + 6)} ${fmt(oy - 45)} ${fmt(ox + 10)} ${fmt(oy - 40)} L${fmt(ox + 12)} ${fmt(oy - 13)} Q${fmt(ox)} ${fmt(oy - 9)} ${fmt(ox - 12)} ${fmt(oy - 13)} Z`;
  g.appendChild(piece(pathBuild(doc, robeD), robe, { edgeWidth: 1.8, grain: 0.26 }));
  g.appendChild(h(doc, "path", { d: `M${fmt(ox)} ${fmt(oy - 44)} L${fmt(ox)} ${fmt(oy - 15)}`, stroke: robeDark, "stroke-width": "1.2", "stroke-dasharray": "3 3", fill: "none", "stroke-linecap": "round", opacity: "0.6" }));
  g.appendChild(h(doc, "path", { d: `M${fmt(ox - 10)} ${fmt(oy - 39)} Q${fmt(ox)} ${fmt(oy - 34)} ${fmt(ox + 10)} ${fmt(oy - 39)}`, stroke: robeDark, "stroke-width": "2", fill: "none", "stroke-linecap": "round", opacity: "0.5" }));
  g.appendChild(h(doc, "path", {
    d: `M${fmt(ox - 11.4)} ${fmt(oy - 19)} L${fmt(ox + 11.4)} ${fmt(oy - 19)} L${fmt(ox + 12)} ${fmt(oy - 13.4)} Q${fmt(ox)} ${fmt(oy - 9.6)} ${fmt(ox - 12)} ${fmt(oy - 13.4)} Z`,
    fill: shade(robe, 0.18), stroke: robeDark, "stroke-width": "0.7", "stroke-linejoin": "round",
  }));
  g.appendChild(h(doc, "path", {
    d: `M${fmt(ox - 11)} ${fmt(oy - 16.6)} Q${fmt(ox)} ${fmt(oy - 14.6)} ${fmt(ox + 11)} ${fmt(oy - 16.6)} M${fmt(ox - 11.1)} ${fmt(oy - 14.8)} Q${fmt(ox)} ${fmt(oy - 12.9)} ${fmt(ox + 11.1)} ${fmt(oy - 14.8)}`,
    stroke: PAPER.cream, "stroke-width": "0.9", fill: "none", opacity: "0.65",
  }));

  // Left arm at the side (sleeve + hand).
  g.appendChild(h(doc, "path", { d: `M${fmt(ox - 10)} ${fmt(oy - 38)} Q${fmt(ox - 16)} ${fmt(oy - 28)} ${fmt(ox - 15)} ${fmt(oy - 18)}`, stroke: robe, "stroke-width": "5.5", fill: "none", "stroke-linecap": "round" }));
  g.appendChild(h(doc, "circle", { cx: ox - 15, cy: oy - 15.5, r: 3.2, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));

  // Right arm: resting at the side, except the friend's raised pointing arm while joined.
  const restArm = h(doc, "g", mode === "friend" ? { class: "f-restright" } : {});
  restArm.appendChild(h(doc, "path", { d: `M${fmt(ox + 10)} ${fmt(oy - 38)} Q${fmt(ox + 16)} ${fmt(oy - 30)} ${fmt(ox + 15)} ${fmt(oy - 19)}`, stroke: robe, "stroke-width": "5.5", fill: "none", "stroke-linecap": "round" }));
  restArm.appendChild(h(doc, "circle", { cx: ox + 15, cy: oy - 16.5, r: 3.2, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
  g.appendChild(restArm);

  if (mode === "friend") {
    const arm = h(doc, "g", { class: "f-point", "data-part": "pointing-arm" });
    arm.appendChild(h(doc, "path", { d: `M${fmt(ox + 10)} ${fmt(oy - 38)} Q${fmt(ox + 18)} ${fmt(oy - 42)} ${fmt(ox + 22)} ${fmt(oy - 43)}`, stroke: robe, "stroke-width": "5.5", fill: "none", "stroke-linecap": "round" }));
    arm.appendChild(h(doc, "circle", { cx: ox + 24, cy: oy - 43.5, r: 3.3, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
    arm.appendChild(h(doc, "path", { d: `M${fmt(ox + 26)} ${fmt(oy - 44.5)} L${fmt(ox + 31)} ${fmt(oy - 46.5)}`, stroke: skin, "stroke-width": "1.8", fill: "none", "stroke-linecap": "round" }));
    g.appendChild(arm);
  }

  // Neck, ears, and the back of the head covered by a hair cap and bun (no face is shown).
  g.appendChild(h(doc, "rect", { x: ox - 3, y: oy - 51, width: 6, height: 8, rx: 2.5, fill: skin, stroke: skinDark, "stroke-width": "0.7" }));
  g.appendChild(h(doc, "circle", { cx: ox - 9, cy: oy - 53, r: 2.4, fill: skin, stroke: skinDark, "stroke-width": "0.6" }));
  g.appendChild(h(doc, "circle", { cx: ox + 9, cy: oy - 53, r: 2.4, fill: skin, stroke: skinDark, "stroke-width": "0.6" }));
  g.appendChild(h(doc, "circle", { cx: ox, cy: oy - 54, r: 9.5, fill: skin, stroke: skinDark, "stroke-width": "0.8" }));
  g.appendChild(h(doc, "path", {
    class: "f-hair",
    d: `M${fmt(ox - 9.5)} ${fmt(oy - 52)} Q${fmt(ox - 10)} ${fmt(oy - 64)} ${fmt(ox)} ${fmt(oy - 64.5)} Q${fmt(ox + 10)} ${fmt(oy - 64)} ${fmt(ox + 9.5)} ${fmt(oy - 52)} Q${fmt(ox + 5)} ${fmt(oy - 57)} ${fmt(ox)} ${fmt(oy - 56.5)} Q${fmt(ox - 5)} ${fmt(oy - 57)} ${fmt(ox - 9.5)} ${fmt(oy - 52)} Z`,
    fill: hair, stroke: "#4a3421", "stroke-width": "0.8", "stroke-linejoin": "round",
  }));
  g.appendChild(h(doc, "circle", { class: "f-hair", cx: ox, cy: oy - 65, r: 3.6, fill: hair, stroke: "#4a3421", "stroke-width": "0.8" }));
  g.appendChild(h(doc, "path", { d: `M${fmt(ox - 3.4)} ${fmt(oy - 63.4)} Q${fmt(ox)} ${fmt(oy - 61.4)} ${fmt(ox + 3.4)} ${fmt(oy - 63.4)}`, stroke: shade(robe, 0.35), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  return g;
}

/**
 * Build the foreground interactive SVG for the friend stage: a far grass layer, the named path
 * (layered earth band with clay shading) and its stepping stones, a foreground corner layer, the
 * walker, and the good friend baked at the waiting spot by the path (draggable).
 * Returns the svg plus the parts the view moves or recolours.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "friend-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });
  const { defs } = paperDefs(doc, uid, { seed: 12 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 31, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const stoneRim = shade(palette.ochre, -0.25);

  // Far foreground layer: grass tufts along the back edge of the path (parallax depth kept for tests)
  const far = h(doc, "g", { class: "friend-layer", "data-layer": "far", "aria-hidden": "true" });
  const farDark = shade(palette.moss, -0.18);
  for (const [x, s] of [[20, 0.85], [150, 0.95], [240, 0.8], [308, 1.0]]) {
    far.appendChild(tuft(doc, (b, c, o) => piece(b, c, o), x, 190, s, farDark));
  }
  svg.appendChild(far);

  // The named path: a layered rammed-clay band running left to right, with a worn lighter centre,
  // fine grain strokes and small pebbles between the stepping stones.
  const pathGroup = h(doc, "g", { "data-part": "path", "aria-hidden": "true" });
  const bandD = "M-8 196 Q90 182 180 192 Q250 200 332 190 L332 224 Q240 234 160 226 Q70 218 -8 228 Z";
  pathGroup.appendChild(piece(pathBuild(doc, bandD), mix(palette.ochre, EARTH.straw, 0.2), { edgeWidth: 2, grain: 0.3 }));
  pathGroup.appendChild(h(doc, "path", { d: bandD, fill: `url(#${clayShadeId})`, stroke: "none" }));
  pathGroup.appendChild(h(doc, "path", { d: bandD, fill: `url(#${woodGrainId})`, opacity: "0.16", stroke: "none" }));
  pathGroup.appendChild(piece(pathBuild(doc, "M-8 204 Q100 192 190 200 Q260 206 332 198 L332 216 Q250 224 160 218 Q70 212 -8 220 Z"), mix(PAPER.cream, palette.ochre, 0.35), { shadow: false, edgeWidth: 1.4, grain: 0.22 }));
  pathGroup.appendChild(h(doc, "path", { d: "M4 200 Q96 188 186 197 M16 222 Q110 214 200 220", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.1", fill: "none", opacity: "0.45" }));
  for (const [cx, cy, rx, ry] of [[88, 215, 5, 2.7], [160, 207, 4.2, 2.3], [232, 219, 5.4, 2.9], [300, 209, 4.4, 2.4], [30, 220, 3.8, 2.1]]) {
    pathGroup.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(pathGroup);

  // Stepping stones along the path, one per station (the view recolours the group as they are walked past)
  const stones = [];
  STATION_X.forEach((x, i) => {
    const s = buildStone(doc, piece, uid, x, FEET_Y + 6, 21, 5.5, STONE_WOBBLE[i], stoneRim);
    s.setAttribute("class", "f-stone");
    s.setAttribute("data-part", `station-${i}`);
    s.setAttribute("fill", "#efe3cc");
    for (const [dx, dy] of [[-8, -1], [6, 1.2]]) {
      s.appendChild(h(doc, "circle", { cx: x + dx + (i % 2) * 2, cy: FEET_Y + 6 + dy, r: 0.9, fill: shade(palette.ochre, -0.35), opacity: "0.5", stroke: "none" }));
    }
    stones.push(s);
    svg.appendChild(s);
  });

  // The beside stone: the friend's place next to the walker; also the drag drop target.
  const b0 = besideSpotFor(0);
  const beside = buildStone(doc, piece, uid, b0.x, b0.y, 22, 6, STONE_WOBBLE[4], shade(palette.moss, -0.1));
  beside.setAttribute("class", "f-beside");
  beside.setAttribute("data-part", "beside-spot");
  beside.setAttribute("fill", "#e9d9ae");
  svg.appendChild(beside);

  // The walker, baked at the first station; the view moves the group by station delta.
  const learner = h(doc, "g", { class: "f-mover f-learner", "data-part": "learner" });
  learner.appendChild(buildFigure(doc, piece, STATION_X[0], FEET_Y, palette.terracotta, palette.skin, palette.hair, "learner"));
  svg.appendChild(learner);

  // The good friend, baked at the waiting spot by the path; draggable, with a generous hit area.
  const friend = h(doc, "g", { class: "f-mover f-friend", "data-part": "friend" });
  friend.appendChild(h(doc, "rect", { x: WAITING.x - 28, y: WAITING.y - 72, width: 58, height: 82, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  friend.appendChild(buildFigure(doc, piece, WAITING.x, WAITING.y, palette.moss, palette.skin, palette.hair, "friend"));
  svg.appendChild(friend);

  // Near foreground layer: corner tufts and pebbles along the bottom edge (below the path, never over the figures)
  const mid = h(doc, "g", { class: "friend-layer", "data-layer": "mid", "aria-hidden": "true" });
  mid.appendChild(tuft(doc, (b, c, o) => piece(b, c, o), 8, 240, 0.9, farDark));
  mid.appendChild(tuft(doc, (b, c, o) => piece(b, c, o), 314, 240, 0.95, farDark));
  for (const [cx, cy, rx, ry] of [[44, 235, 5, 2.6], [284, 237, 4.4, 2.4]]) {
    mid.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { shadow: false, edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(mid);

  return { svg, far, mid, stones, beside, learner, friend };
}
