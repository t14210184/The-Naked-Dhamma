// Original hand-made paper-cut, clay, and wood art for 亡者布施 (現代改編／示意).
// Depicts only the modern table scene the scene/registry already claim: one tied offering on a
// clay dish on a wooden table, set beside one plain card at a time. The cards carry abstract
// marks only — no people are drawn on them, and no destination realm, ghost, flame, or afterlife
// scenery is pictured anywhere. Historical materials only: thatch, wood, clay, cotton, earth.
// No identifiable Buddha face (there are no figures at all); no halos, lotus thrones, or temple
// architecture; no writing in the SVG. Procedural layers built with the shared view2d paper
// helpers (no external art). Pure DOM/string builders; no clock, no randomness.
import { BENEFICIARIES } from "./dead.mjs";
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;
export const CARD_X = Object.freeze({ hell: 36, animal: 94, human: 152, hungry: 210, heaven: 268 });
export const MAT_Y = 194;
export const HOME = Object.freeze({ x: 160, y: 216 });
export const tokenSpotFor = (b) => ({ x: CARD_X[b], y: 188 });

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
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", {
  cx: fmt(cx), cy: fmt(cy), rx: fmt(rx), ry: fmt(ry),
});

/**
 * Populate a <svg class="dead-bg"> backdrop with 4 cut-paper depth planes behind the table:
 * paper-wall (plain paper sheet and wall panels), shelter (thatch-and-timber eave edge with a
 * plain woven cotton cloth), far-edge (low timber rail and reed tufts behind the table),
 * and earth-floor (a rammed-earth strip behind the table edge). This is the room/paper
 * backdrop of the modern table only — it pictures no place beyond the table.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 8 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 19, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const wallMain = "#efdcae";
  const wallTop = "#f4e6bf";
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonCloth = PAPER.cream;
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // Plain paper sheet (fixed behind the parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: wallMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: wallTop, opacity: "0.65" }));

  // Layer 1: paper wall — plain panels and seams only, no scenery
  const paperWall = h(doc, "g", { class: "bg-layer", "data-layer": "paper-wall", "aria-hidden": "true" });
  paperWall.appendChild(piece(rectBuild(doc, 150, 36, 58, 74, 3), mix(PAPER.cream, EARTH.straw, 0.18), { shadow: false, edgeWidth: 1.4, grain: 0.18 }));
  paperWall.appendChild(piece(rectBuild(doc, 232, 42, 54, 66, 3), mix(PAPER.cream, EARTH.straw, 0.24), { shadow: false, edgeWidth: 1.4, grain: 0.18 }));
  paperWall.appendChild(piece(pathBuild(doc, "M-8 140 L332 140 L332 176 L-8 176 Z"), mix(PAPER.cream, EARTH.ochre, 0.16), { shadow: false, edgeWidth: 1.6, grain: 0.2 }));
  for (const x of [64, 128, 192, 256]) {
    paperWall.appendChild(h(doc, "path", { d: `M${x} -8 V140`, stroke: shade(EARTH.ochre, -0.18), "stroke-width": "1", fill: "none", opacity: "0.3" }));
  }
  svg.appendChild(paperWall);

  // Layer 2: rustic thatch-and-timber shelter edge framing the top-left of the table setting
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 16, 38, 7, 106, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, 88, 42, 7, 102, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 34, 114, 8, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  // Woven plain cotton cloth hung on the timber post
  shelter.appendChild(piece(pathBuild(doc, "M22 42 L48 42 L45 86 Q34 89 22 85 Z"), cottonCloth, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M22 76 H46 M22 81 H45", stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  // Layered thatch overhang
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L112 -4 L105 34 L88 28 L72 35 L56 27 L40 35 L24 28 L8 34 L-8 29 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L102 -4 L96 20 L80 14 L64 21 L48 14 L32 21 L16 15 L-8 20 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [10, 26, 42, 58, 74, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 4 L${x - 2} 26`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  // Cord lashings at the timber joints
  for (const x of [19.5, 91.5]) {
    shelter.appendChild(h(doc, "path", { d: `M${x - 4} 35 L${x + 4} 41 M${x + 4} 35 L${x - 4} 41`, stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  }
  svg.appendChild(shelter);

  // Layer 3: far-edge low timber rail and cut-paper reed tufts behind the table
  const farEdge = h(doc, "g", { class: "bg-layer", "data-layer": "far-edge", "aria-hidden": "true" });
  farEdge.appendChild(piece(rectBuild(doc, 196, 152, 124, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  farEdge.appendChild(piece(rectBuild(doc, 196, 162, 124, 4, 1.5), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.25 }));
  for (const px of [202, 256, 304]) {
    farEdge.appendChild(piece(rectBuild(doc, px, 146, 5, 30, 1.5), woodDark, { edgeWidth: 1.2, grain: 0.28 }));
  }
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[16, 0.9], [52, 0.8], [312, 1]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 176 - 24 * s + Math.abs(k) * 3;
      farEdge.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 176 Q${bx + k * 2.5} ${176 - 13 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${176 - 12 * s} ${bx + 1.8} 176 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farEdge);

  // Layer 4: rammed-earth strip behind the table edge
  const earthFloor = h(doc, "g", { class: "bg-layer", "data-layer": "earth-floor", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  earthFloor.appendChild(piece(pathBuild(doc, "M-8 168 L332 168 L332 184 L-8 184 Z"), earthTop, { shadow: false, edgeWidth: 1.6, grain: 0.28 }));
  earthFloor.appendChild(piece(pathBuild(doc, "M-8 178 L332 178 L332 248 L-8 248 Z"), shade(EARTH.ochre, -0.14), { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  earthFloor.appendChild(h(doc, "path", { d: "M12 172 Q160 169 308 173", stroke: shade(EARTH.ochre, -0.3), "stroke-width": "1", fill: "none", opacity: "0.45" }));
  svg.appendChild(earthFloor);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "dead-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "dead-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .dead-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "dead-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the dead stage:
 * far cut-paper hills, a wooden table with a woven cotton runner, five plain cards on wooden
 * stand feet with woven cotton mats and abstract marks only, one pinched clay dish, and the
 * one tied-cotton offering parcel. All existing geometry and selectors are preserved
 * (CARD_X, MAT_Y, HOME, token spot y=188, [data-layer="far"|"mid"], [data-part="card-*"],
 * [data-part="mat-*"], [data-part="dish"], [data-token="0"] with .d-tx/.d-ty, .d-sway sprig).
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "dead-art",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    role: "img",
    "aria-label": stageLabel,
    preserveAspectRatio: "xMidYMid meet",
    focusable: "false",
  });

  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
  const grainId = `${uid}-grain`;
  const woodGrainId = `${uid}-woodgrain`;
  const clayShadeId = `${uid}-clayshade`;
  defs.appendChild(grainPattern(doc, grainId, 21, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 33, shade(EARTH.ochre, -0.52)));
  const clayGrad = h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  );
  defs.appendChild(clayGrad);
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });

  // One cut-paper piece whose main shape carries the caller's attributes (state class / part id),
  // so CSS state fills and drag hit-testing keep using the exact same element and box as before.
  const layered = (parent, build, color, mainAttrs = {}, { edgeWidth = 2, rim = 0.6, grain = 0.3, shadow = true } = {}) => {
    const g = h(doc, "g", { class: "paper-piece" });
    if (shadow) {
      const s = build(); s.setAttribute("transform", "translate(1.2 1.8)"); s.setAttribute("fill", PAPER.shadow); s.setAttribute("stroke", "none");
      g.appendChild(s);
    }
    const e = build(); e.setAttribute("fill", PAPER.edge); e.setAttribute("stroke", PAPER.edge); e.setAttribute("stroke-width", fmt(edgeWidth)); e.setAttribute("stroke-linejoin", "round");
    g.appendChild(e);
    const m = build(); m.setAttribute("fill", color); m.setAttribute("stroke", shade(color, -0.3)); m.setAttribute("stroke-width", fmt(rim)); m.setAttribute("stroke-linejoin", "round");
    for (const k of Object.keys(mainAttrs)) m.setAttribute(k, mainAttrs[k]);
    g.appendChild(m);
    const t = build(); t.setAttribute("fill", `url(#${grainId})`); t.setAttribute("opacity", fmt(grain)); t.setAttribute("stroke", "none");
    g.appendChild(t);
    parent.appendChild(g);
    return m;
  };

  // Far foreground layer (kept on [data-layer="far"] for parallax + existing tests):
  // a flat paper sun disk (no glow) and two cut-paper hill ridges behind the cards.
  const far = h(doc, "g", { class: "dead-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(() => h(doc, "circle", { cx: 292, cy: 40, r: 15 }), "#f6e9bf", { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  far.appendChild(piece(pathBuild(doc, "M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  far.appendChild(piece(pathBuild(doc, "M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false, edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(far);

  // The wooden table the cards stand on: wood-grain plank front and lip, pegs, cotton runner.
  const woodMid = shade(palette.ochre, -0.22);
  const table = h(doc, "g", { class: "dead-layer", "data-layer": "wood-table", "aria-hidden": "true" });
  table.appendChild(woodPiece(() => h(doc, "path", { d: "M-8 176 L332 176 L332 248 L-8 248 Z", filter: `url(#${fiberId})` }), palette.ochre, { shadow: false, edgeWidth: 2, grain: 0.36 }));
  table.appendChild(woodPiece(rectBuild(doc, -8, 176, 336, 12, 2), shade(palette.ochre, 0.14), { shadow: false, edgeWidth: 1.6, grain: 0.3 }));
  table.appendChild(h(doc, "path", { d: "M8 198 Q90 194 170 198 M180 196 Q250 193 318 197 M12 206 Q110 202 200 205", stroke: shade(palette.ochre, -0.28), "stroke-width": "1.1", fill: "none", opacity: "0.45" }));
  for (const px of [16, 304]) table.appendChild(h(doc, "circle", { cx: px, cy: 182, r: "1.6", fill: PAPER.ink }));
  // Woven plain cotton runner across the table front, under the dish
  table.appendChild(piece(pathBuild(doc, "M-8 212 L332 212 L332 232 L-8 232 Z"), PAPER.cream, { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
  table.appendChild(h(doc, "path", { d: "M-8 222 H332", stroke: mix(EARTH.indigo, PAPER.cream, 0.25), "stroke-width": "2", fill: "none", opacity: "0.65" }));
  svg.appendChild(table);

  // Midground layer (kept on [data-layer="mid"] for parallax + existing tests):
  // the swaying sprig on the table edge, woven cotton mats, and the five plain cards.
  const mid = h(doc, "g", { class: "dead-layer", "data-layer": "mid", "aria-hidden": "true" });
  const sprigWrap = h(doc, "g", { transform: "translate(306 176)" });
  const sprig = h(doc, "g", { class: "d-sway" });
  sprig.appendChild(h(doc, "path", { d: "M0 0 Q-2 -14 -8 -20", stroke: palette.moss, "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }));
  sprig.appendChild(h(doc, "ellipse", { cx: -9, cy: -21, rx: 5, ry: 3, fill: palette.moss, transform: "rotate(30 -9 -21)" }));
  sprig.appendChild(h(doc, "ellipse", { cx: -2, cy: -15, rx: 4.4, ry: 2.6, fill: shade(palette.moss, 0.2), transform: "rotate(60 -2 -15)" }));
  sprigWrap.appendChild(sprig);
  mid.appendChild(sprigWrap);

  // Five plain cards on the table, each with one abstract mark only (no figures, no text);
  // a woven cotton mat lies in front of each card. Marks are plain geometric shapes.
  const cards = {}, mats = {};
  const marks = {
    hell: (x, y) => h(doc, "path", { d: `M${x - 10} ${y - 7} L${x + 10} ${y - 7} L${x} ${y + 10} Z`, fill: palette.terracotta }),
    animal: (x, y) => h(doc, "circle", { cx: x, cy: y, r: 9, fill: palette.moss }),
    human: (x, y) => h(doc, "rect", { x: x - 9, y: y - 9, width: 18, height: 18, rx: 2, fill: shade(palette.terracotta, -0.15) }),
    hungry: (x, y) => h(doc, "path", { d: `M${x - 9} ${y + 10} L${x - 9} ${y - 3} Q${x} ${y - 12} ${x + 9} ${y - 3} L${x + 9} ${y + 10} Z`, fill: "none", stroke: palette.moss, "stroke-width": "2.4" }),
    heaven: (x, y) => h(doc, "path", { d: `M${x} ${y - 11} L${x + 10} ${y} L${x} ${y + 11} L${x - 10} ${y} Z`, fill: "none", stroke: shade(palette.terracotta, -0.25), "stroke-width": "2.2" }),
  };
  for (const b of BENEFICIARIES) {
    const x = CARD_X[b];
    mats[b] = layered(mid, ellipseBuild(doc, x, MAT_Y, 21, 6), "#fff6dd",
      { class: `d-mat d-mat-${b}`, "data-part": `mat-${b}` }, { edgeWidth: 1.6, grain: 0.22 });
    // Woven stripe across the cotton mat
    mid.appendChild(h(doc, "path", { d: `M${x - 16} ${MAT_Y + 1} H${x + 16}`, stroke: mix(EARTH.indigo, PAPER.cream, 0.25), "stroke-width": "1.4", fill: "none", opacity: "0.7" }));
    const card = h(doc, "g", { "data-part": `card-${b}` });
    layered(card, rectBuild(doc, x - 22, 112, 44, 64, 5), "#fff6dd",
      { class: `d-card d-card-${b}`, "data-part": `card-face-${b}` }, { edgeWidth: 1.8, grain: 0.18 });
    card.appendChild(marks[b](x, 138));
    card.appendChild(h(doc, "rect", { x: x - 22, y: 164, width: 44, height: 5, fill: shade(palette.ochre, -0.1), opacity: "0.6" }));
    // Small wooden stand foot clamping the card to the table edge
    card.appendChild(woodPiece(rectBuild(doc, x - 24, 173, 48, 5, 2), woodMid, { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
    cards[b] = card;
    mid.appendChild(card);
  }
  svg.appendChild(mid);

  // Shallow pinched clay dish at the front of the table, holding the one offering
  const dishPath = `M${HOME.x - 24} ${HOME.y + 2} L${HOME.x + 24} ${HOME.y + 2} Q${HOME.x + 18} ${HOME.y + 13} ${HOME.x} ${HOME.y + 13} Q${HOME.x - 18} ${HOME.y + 13} ${HOME.x - 24} ${HOME.y + 2} Z`;
  const dish = h(doc, "g", { "data-part": "dish" });
  layered(dish, pathBuild(doc, dishPath), shade(palette.terracotta, -0.08), {}, { edgeWidth: 1.8, grain: 0.3 });
  dish.appendChild(h(doc, "ellipse", { cx: HOME.x, cy: HOME.y - 3, rx: 19, ry: 2.8, fill: shade(palette.terracotta, -0.28), stroke: shade(palette.terracotta, -0.42), "stroke-width": "0.8" }));
  dish.appendChild(h(doc, "path", { d: `M${HOME.x - 18} ${HOME.y + 7} Q${HOME.x} ${HOME.y + 10} ${HOME.x + 18} ${HOME.y + 7}`, stroke: shade(palette.terracotta, -0.3), "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  svg.appendChild(dish);

  // The one offering: a small tied cotton parcel, baked at its home spot like the grains in the salt scene
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const gx = h(doc, "g", { class: "d-tx dead-token", "data-token": "0" });
  const gy = h(doc, "g", { class: "d-ty" });
  // Invisible grab box, centred on the parcel (centre unchanged): 44x36 svg units so a
  // real pointer press aimed at the visible offering still lands on the token even
  // while it is travelling between spots. Still inside the stage at every spot
  // (hell x 36-22=14, heaven x 268+22=290, home y 216+18=234).
  gy.appendChild(h(doc, "rect", { x: HOME.x - 22, y: HOME.y - 18, width: 44, height: 36, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  layered(gy, rectBuild(doc, HOME.x - 11, HOME.y - 6, 22, 15, 3), palette.terracotta, {}, { edgeWidth: 1.6, grain: 0.28 });
  gy.appendChild(h(doc, "rect", { x: HOME.x - 11, y: HOME.y - 6, width: 22, height: 15, rx: 3, fill: `url(#${clayShadeId})` }));
  gy.appendChild(h(doc, "ellipse", { cx: HOME.x, cy: HOME.y - 6, rx: 10, ry: 3.4, fill: "#f7ead0" }));
  gy.appendChild(h(doc, "path", { d: `M${HOME.x} ${HOME.y - 9} L${HOME.x} ${HOME.y + 9}`, stroke: "#f7ead0", "stroke-width": "2" }));
  gy.appendChild(h(doc, "path", { d: `M${HOME.x - 11} ${HOME.y + 2} L${HOME.x + 11} ${HOME.y + 2}`, stroke: "#f7ead0", "stroke-width": "1.4" }));
  gx.appendChild(gy);
  tokens.appendChild(gx);
  svg.appendChild(tokens);
  return { svg, far, mid, table, tokens, gx, gy, mats, cards, dish };
}
