// Original hand-made paper-cut, clay, and wood art for 調查老師 (現代改編／示意).
// Procedural SVG layers built with the shared view2d paper helpers (no external art, no face features,
// historical materials only: thatch, wood, clay tones, cotton, earth). Pure DOM/string builders; no clock, no randomness.
// Depicts only the modern-adaptation scene already in content/scenes/teacher.scene.mjs: a teacher seated
// by a wooden desk, an observer with an investigation notebook and pencil, sun/clouds marking the three
// periods, and one notebook line per noted period. Both figures are seen from behind (back of head, no
// face), per D-5. No event, dialogue, or differing-version detail from either witness is pictured.
import { EARTH, PAPER, grainPattern, mix, paperDefs, paperPiece, shade } from "../view2d/paper.mjs";
import { PERIODS } from "./teacher.mjs";
import { fmt, h } from "../view2d/svg.mjs";

export const SVG_W = 320;
export const SVG_H = 240;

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
const ellipseBuild = (doc, cx, cy, rx, ry) => () => h(doc, "ellipse", { cx: fmt(cx), cy: fmt(cy), rx: fmt(rx), ry: fmt(ry) });
const circleBuild = (doc, cx, cy, r) => () => h(doc, "circle", { cx: fmt(cx), cy: fmt(cy), r: fmt(r) });

/**
 * Populate a <svg class="teacher-bg"> backdrop with 4 cut-paper depth planes:
 * sky-hills, a rustic thatch-and-timber shelter corner, far reeds, and rammed-earth ground.
 * Decorative environment only; it pictures no narrative claim.
 */
export function populateBackdrop(doc, svg, uid) {
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = `${uid}-grain`;
  defs.appendChild(grainPattern(doc, grainId, 17, shade(EARTH.ochre, -0.45)));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const skyMain = "#efdcae";
  const skyTop = "#f4e6bf";
  const hillFar = shade(EARTH.moss, 0.25);
  const hillNear = shade(EARTH.moss, 0.08);
  const woodDark = shade(EARTH.ochre, -0.38);
  const woodMid = shade(EARTH.ochre, -0.24);
  const thatchLight = mix(EARTH.straw, EARTH.ochre, 0.32);
  const thatchDeep = mix(EARTH.ochre, EARTH.straw, 0.45);
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);

  // Sky paper sheet (fixed behind parallax layers)
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: SVG_H + 16, fill: skyMain, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: -8, y: -8, width: SVG_W + 16, height: 62, fill: skyTop, opacity: "0.68" }));

  // Layer 1: distant cut-paper hills at the same horizon as the original single hill ridge
  const skyHills = h(doc, "g", { class: "bg-layer", "data-layer": "sky-hills", "aria-hidden": "true" });
  skyHills.appendChild(piece(pathBuild(doc, "M-10 128 Q60 84 120 112 Q180 88 240 116 Q290 100 332 124 L332 142 L-10 142 Z"), hillFar, { shadow: false, edgeWidth: 1.8, grain: 0.24 }));
  skyHills.appendChild(piece(pathBuild(doc, "M118 136 Q186 100 254 124 Q296 110 334 130 L334 150 L118 150 Z"), hillNear, { edgeWidth: 2, grain: 0.26 }));
  svg.appendChild(skyHills);

  // Layer 2: rustic thatch-and-timber shelter corner, top-left only (keeps sun, figures and desk clear)
  const shelter = h(doc, "g", { class: "bg-layer", "data-layer": "shelter", "aria-hidden": "true" });
  shelter.appendChild(piece(rectBuild(doc, 6, 20, 6.5, 132, 2), woodDark, { edgeWidth: 1.5, grain: 0.28 }));
  shelter.appendChild(piece(rectBuild(doc, -8, 17, 108, 7, 2), woodMid, { edgeWidth: 1.5, grain: 0.3 }));
  shelter.appendChild(piece(pathBuild(doc, "M-2 24 L15 24 L13 70 Q5 73 -2 69 Z"), PAPER.cream, { edgeWidth: 1.4, grain: 0.2 }));
  shelter.appendChild(h(doc, "path", { d: "M-2 60 H14 M-2 65 H13", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L106 -4 L100 22 L82 17 L66 23 L50 16 L34 23 L18 17 L-8 22 Z"), thatchDeep, { edgeWidth: 1.8, grain: 0.34 }));
  shelter.appendChild(piece(pathBuild(doc, "M-8 -4 L96 -4 L90 14 L74 10 L58 15 L42 10 L26 15 L10 10 L-8 14 Z"), thatchLight, { edgeWidth: 1.6, grain: 0.3 }));
  for (const x of [12, 28, 44, 60, 76, 90]) {
    shelter.appendChild(h(doc, "path", { d: `M${x} 2 L${x - 2} 17`, stroke: shade(EARTH.ochre, -0.42), "stroke-width": "1", "stroke-linecap": "round", opacity: "0.5" }));
  }
  shelter.appendChild(h(doc, "path", { d: "M5 17.5 L13 23.5 M13 17.5 L5 23.5", stroke: EARTH.terracotta, "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(shelter);

  // Layer 3: far cut-paper reed tufts along the horizon, clear of the two figures
  const farReeds = h(doc, "g", { class: "bg-layer", "data-layer": "far-reeds", "aria-hidden": "true" });
  const reedDark = shade(EARTH.moss, -0.22);
  for (const [x, s] of [[30, 0.9], [184, 0.95], [300, 1.05]]) {
    for (let k = -1; k <= 1; k++) {
      const bx = x + k * 4;
      const tx = x + k * 8 + 1.5;
      const ty = 146 - 22 * s + Math.abs(k) * 3;
      farReeds.appendChild(piece(pathBuild(doc, `M${bx - 1.5} 146 Q${bx + k * 2.5} ${144 - 12 * s} ${tx} ${ty} Q${bx + k * 2.5 + 2.2} ${144 - 11 * s} ${bx + 1.8} 146 Z`), k === 0 ? EARTH.moss : reedDark, { shadow: false, edgeWidth: 1.1, rim: 0.4, grain: 0.18 }));
    }
  }
  svg.appendChild(farReeds);

  // Layer 4: layered rammed-earth ground bands (the ochre ground of the original art), contours and pebbles
  const earthGround = h(doc, "g", { class: "bg-layer", "data-layer": "earth-ground", "aria-hidden": "true" });
  const earthTop = mix(EARTH.ochre, EARTH.straw, 0.22);
  const earthShade = shade(EARTH.ochre, -0.14);
  earthGround.appendChild(piece(pathBuild(doc, "M0 138 L176 138 Q190 190 240 240 L0 240 Z"), EARTH.ochre, { shadow: false, edgeWidth: 1.8, grain: 0.3 }));
  earthGround.appendChild(piece(pathBuild(doc, "M0 138 L176 138 Q182 160 190 176 L0 176 Z"), shade(EARTH.ochre, 0.14), { shadow: false, edgeWidth: 1.6, grain: 0.26 }));
  earthGround.appendChild(piece(pathBuild(doc, "M176 138 Q190 190 240 240 L320 240 L320 138 Z"), earthTop, { shadow: false, edgeWidth: 1.8, grain: 0.28 }));
  earthGround.appendChild(piece(pathBuild(doc, "M-8 214 Q160 210 332 216 L332 248 L-8 248 Z"), earthShade, { shadow: false, edgeWidth: 1.5, grain: 0.3 }));
  earthGround.appendChild(h(doc, "path", { d: "M12 186 Q74 182 138 188 M186 200 Q248 196 308 202", stroke: shade(EARTH.ochre, -0.24), "stroke-width": "1.1", fill: "none", opacity: "0.48" }));
  for (const [cx, cy, rx, ry] of [[284, 196, 5, 2.8], [292, 201, 3.6, 2.2], [168, 232, 4.5, 2.5]]) {
    earthGround.appendChild(piece(ellipseBuild(doc, cx, cy, rx, ry), "#9d8c73", { edgeWidth: 1.1, grain: 0.2 }));
  }
  svg.appendChild(earthGround);
}

/** Build the standalone decorative backdrop SVG string (aria-hidden, focusable="false"). */
export function backdropSvg({ p = "teacher-bg" } = {}) {
  const svg = h(strDoc, "svg", {
    class: "teacher-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(strDoc, svg, p);
  return String(svg);
}

/** Build the DOM backdrop SVG element for mounting inside .teacher-stage. */
export function buildBackdrop(doc, uid) {
  const svg = h(doc, "svg", {
    class: "teacher-bg",
    viewBox: `0 0 ${SVG_W} ${SVG_H}`,
    "aria-hidden": "true",
    focusable: "false",
    preserveAspectRatio: "xMidYMid slice",
  });
  populateBackdrop(doc, svg, `${uid}-bg`);
  return svg;
}

/**
 * Build the foreground interactive/state SVG for the teacher stage.
 * Keeps every original state part and geometry: .t-sun [data-part="sun"], .t-drift
 * [data-part="clouds"], [data-part="teacher-figure"], [data-part="observer-figure"],
 * [data-part="desk"], [data-part="notebook"] and the three .t-line-* notebook lines
 * (plus note-line-late-extra), so sun position and note lines still show the state.
 */
export function buildStageArt(doc, uid, palette, stageLabel) {
  const svg = h(doc, "svg", {
    class: "teacher-art",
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
  defs.appendChild(grainPattern(doc, grainId, 31, shade(EARTH.ochre, -0.45)));
  defs.appendChild(grainPattern(doc, woodGrainId, 37, shade(EARTH.ochre, -0.52)));
  defs.appendChild(h(doc, "linearGradient", { id: clayShadeId, x1: "0", x2: "1" },
    h(doc, "stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.14" }),
    h(doc, "stop", { offset: "0.35", "stop-color": "#000000", "stop-opacity": "0" }),
    h(doc, "stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.26" }),
  ));
  svg.appendChild(defs);

  const piece = (build, color, opts) => paperPiece(doc, build, color, { grainId, ...opts });
  const woodPiece = (build, color, opts) => paperPiece(doc, build, color, { grainId: woodGrainId, ...opts });
  const hair = "#2f2119";
  const skin = "#eac9a2";

  // Flat cut-paper sun disk (no glow); CSS moves .t-sun with the observed period, as before.
  const sun = h(doc, "g", { class: "t-sun", "data-part": "sun" });
  sun.appendChild(piece(circleBuild(doc, 160, 40, 16), "#f6e9bf", { shadow: false, edgeWidth: 1.6, rim: 0.4, grain: 0.12 }));
  sun.appendChild(h(doc, "circle", { cx: 160, cy: 40, r: 21, fill: "none", stroke: "#f6e9bf", "stroke-width": "2", opacity: "0.7" }));
  svg.appendChild(sun);

  // Drifting cut-paper clouds at their original positions (.t-drift animation stops under calm modes)
  const clouds = h(doc, "g", { class: "t-drift", "data-part": "clouds" });
  for (const [x, y, rx] of [[52, 52, 22], [258, 62, 26], [128, 84, 16]]) {
    clouds.appendChild(piece(ellipseBuild(doc, x, y, rx, 6), "#fff6da", { shadow: false, edgeWidth: 1.4, rim: 0.35, grain: 0.1 }));
  }
  clouds.querySelectorAll(".paper-piece").forEach((n) => n.setAttribute("opacity", "0.9"));
  svg.appendChild(clouds);

  // Far decorative layer: small cut-paper grass tufts on the horizon
  const far = h(doc, "g", { class: "teacher-layer", "data-layer": "far", "aria-hidden": "true" });
  far.appendChild(piece(pathBuild(doc, "M18 146 L15 134 L21 141 L24 131 L26 146 Z"), shade(palette.moss, -0.08), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  far.appendChild(piece(pathBuild(doc, "M292 146 L290 135 L296 141 L299 133 L301 146 Z"), shade(palette.moss, -0.14), { shadow: false, edgeWidth: 1.2, grain: 0.2 }));
  svg.appendChild(far);

  // Mid decorative layer: woven cotton mats the two seated figures rest on (surface only, no new object story)
  const mid = h(doc, "g", { class: "teacher-layer", "data-layer": "mid", "aria-hidden": "true" });
  const cottonStripe = mix(EARTH.indigo, PAPER.cream, 0.25);
  for (const [cx, cy, rx] of [[226, 214, 36], [88, 212, 32]]) {
    mid.appendChild(piece(ellipseBuild(doc, cx, cy, rx, 7), PAPER.cream, { shadow: false, edgeWidth: 1.4, grain: 0.2 }));
    mid.appendChild(h(doc, "path", { d: `M${cx - rx + 6} ${cy} H${cx + rx - 6}`, stroke: cottonStripe, "stroke-width": "1.6", fill: "none", opacity: "0.75" }));
  }
  svg.appendChild(mid);

  // The teacher figure (modern paper-cut figure, seated at right, seen from behind: back of head, no face)
  const teacherRobe = "M198 210 L214 156 Q226 146 238 156 L252 210 Q226 218 198 210 Z";
  const teacher = h(doc, "g", { "data-part": "teacher-figure" });
  teacher.appendChild(piece(pathBuild(doc, "M220 144 L232 144 L233 158 L219 158 Z"), skin, { shadow: false, edgeWidth: 1.1, grain: 0.12 }));
  teacher.appendChild(piece(pathBuild(doc, teacherRobe), palette.terracotta, { grain: 0.3 }));
  teacher.appendChild(h(doc, "path", { d: teacherRobe, fill: `url(#${clayShadeId})` }));
  teacher.appendChild(piece(pathBuild(doc, "M214 168 Q226 175 238 168 L236 179 Q226 186 216 179 Z"), PAPER.cream, { shadow: false, edgeWidth: 1.3, grain: 0.18 }));
  teacher.appendChild(h(doc, "path", { d: "M215 173.5 Q226 180 237 173.5", stroke: cottonStripe, "stroke-width": "1.5", fill: "none", opacity: "0.75" }));
  teacher.appendChild(h(doc, "path", { d: "M216 190 Q226 194 236 190", stroke: shade(palette.terracotta, -0.32), "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  teacher.appendChild(piece(circleBuild(doc, 226, 136, 12), hair, { edgeWidth: 1.6, grain: 0.16 }));
  svg.appendChild(teacher);

  // The observer figure (seated at the desk at left, seen from behind, arm reaching to the notebook)
  const observerRobe = "M62 208 L76 160 Q88 151 100 160 L112 208 Q88 215 62 208 Z";
  const observer = h(doc, "g", { "data-part": "observer-figure" });
  observer.appendChild(piece(pathBuild(doc, "M82 148 L94 148 L95 161 L81 161 Z"), skin, { shadow: false, edgeWidth: 1.1, grain: 0.12 }));
  observer.appendChild(piece(pathBuild(doc, observerRobe), palette.moss, { grain: 0.3 }));
  observer.appendChild(h(doc, "path", { d: observerRobe, fill: `url(#${clayShadeId})` }));
  observer.appendChild(h(doc, "path", { d: "M78 186 Q88 190 98 186", stroke: shade(palette.moss, -0.3), "stroke-width": "0.9", fill: "none", opacity: "0.45" }));
  observer.appendChild(piece(circleBuild(doc, 88, 142, 11), hair, { edgeWidth: 1.5, grain: 0.16 }));
  observer.appendChild(h(doc, "path", { d: "M100 168 Q118 176 130 182", stroke: shade(palette.moss, -0.25), "stroke-width": "6", fill: "none", "stroke-linecap": "round" }));
  observer.appendChild(piece(circleBuild(doc, 131, 182, 3.2), skin, { shadow: false, edgeWidth: 1, grain: 0.1 }));
  svg.appendChild(observer);

  // Wooden desk with the open investigation notebook; one ruled line appears per noted period
  const woodDark = shade(palette.ochre, -0.36);
  const woodMid = shade(palette.ochre, -0.2);
  const desk = h(doc, "g", { "data-part": "desk" });
  desk.appendChild(woodPiece(rectBuild(doc, 56, 200, 6, 22, 1.5), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
  desk.appendChild(woodPiece(rectBuild(doc, 134, 200, 6, 22, 1.5), woodDark, { edgeWidth: 1.3, grain: 0.3 }));
  desk.appendChild(woodPiece(pathBuild(doc, "M48 190 L148 190 L144 200 L52 200 Z"), woodMid, { edgeWidth: 1.8, grain: 0.36 }));
  desk.appendChild(woodPiece(pathBuild(doc, "M52 198 L144 198 L143 201 L53 201 Z"), shade(palette.ochre, -0.3), { shadow: false, edgeWidth: 1.2, grain: 0.28 }));
  desk.appendChild(h(doc, "path", { d: "M58 193.5 Q92 192 138 193.5 M70 196.5 Q104 197.5 132 196.5", stroke: woodDark, "stroke-width": "0.9", fill: "none", opacity: "0.5" }));
  desk.appendChild(h(doc, "circle", { cx: 66, cy: 195, r: "1.3", fill: PAPER.ink }));
  desk.appendChild(h(doc, "circle", { cx: 128, cy: 194, r: "1.3", fill: PAPER.ink }));

  const notebook = h(doc, "g", { "data-part": "notebook", transform: "rotate(-3 98 178)" });
  notebook.appendChild(piece(rectBuild(doc, 62, 164, 72, 30, 3), "#fffaf0", { edgeWidth: 1.4, grain: 0.14 }));
  notebook.appendChild(h(doc, "line", { x1: 98, y1: 164, x2: 98, y2: 194, stroke: "#d8c9a8", "stroke-width": "1.2" }));
  const lineD = {
    early: "M68 173 L92 173",
    middle: "M104 173 L128 173",
    late: "M68 184 L92 184",
  };
  for (const p of PERIODS) {
    notebook.appendChild(h(doc, "path", { class: `t-line t-line-${p}`, "data-part": `note-line-${p}`, d: lineD[p], stroke: "#5a4632", "stroke-width": "2", "stroke-linecap": "round", fill: "none" }));
  }
  notebook.appendChild(h(doc, "path", { class: "t-line t-line-late", "data-part": "note-line-late-extra", d: "M104 184 L128 184", stroke: "#5a4632", "stroke-width": "2", "stroke-linecap": "round", fill: "none" }));
  desk.appendChild(notebook);

  // Wooden pencil over the notebook (the 筆 of the modern-adaptation captions), tip toward the page
  const pencil = h(doc, "g", { "data-part": "pencil", transform: "rotate(24 128 180)" });
  pencil.appendChild(woodPiece(rectBuild(doc, 126, 168, 4, 20, 1.2), mix(EARTH.straw, palette.ochre, 0.3), { shadow: false, edgeWidth: 1.1, grain: 0.22 }));
  pencil.appendChild(h(doc, "path", { d: "M126 188 L130 188 L128 195 Z", fill: shade(palette.ochre, -0.42), stroke: shade(palette.ochre, -0.5), "stroke-width": "0.6", "stroke-linejoin": "round" }));
  pencil.appendChild(h(doc, "path", { d: "M126 172.5 H130", stroke: shade(palette.terracotta, -0.2), "stroke-width": "1.4", fill: "none" }));
  desk.appendChild(pencil);
  svg.appendChild(desk);

  return { svg, far, mid };
}
