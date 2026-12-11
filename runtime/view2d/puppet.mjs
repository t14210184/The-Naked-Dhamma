// Original procedural paper-cut puppet (adult / child / elder). Layered cut-paper pieces with visible
// pale edges and soft shadows; jointed head, torso and two-link arms. No external art, no Buddha face.
//
// createPuppet(svgParent, { kind, palette, scale, x, y, seed, scheduler, reducedMotion, doc })
//   -> { setExpression(name), lookAt(x, y), react(name), setReducedMotion(bool), dispose(),
//        setPose(name, opts), root, state() }      // setPose/root/state are additions to the base API
// Coordinates for lookAt are in the parent svg's user space. Feet stand at (x, y).
// Expression logic is the pure FSM in expression.mjs; all timing goes through the injected scheduler.
import { h, put, fmt } from "./svg.mjs";
import { EXPRESSIONS, FACE, MOUTHS, REACT_BODY, REACT_HOLD_MS, faceReduce, gazeVector, initialFace, shown } from "./expression.mjs";
import { BLINK_HOLD_MS, blinkIntervals, breathSeconds } from "./rng.mjs";
import { solveArm } from "./ik.mjs";
import { grainPattern, paperPiece, resolvePalette, shade } from "./paper.mjs";

export const KINDS = Object.freeze({
  adult: { legH: 34, torsoH: 60, shoulderW: 36, hemW: 48, headRx: 15, headRy: 17, neck: 6, armU: 29, armF: 27, armW: 7, lean: 0 },
  child: { legH: 22, torsoH: 36, shoulderW: 26, hemW: 32, headRx: 15, headRy: 16, neck: 3, armU: 18, armF: 16, armW: 6, lean: 0 },
  elder: { legH: 32, torsoH: 54, shoulderW: 34, hemW: 44, headRx: 14, headRy: 16, neck: 4, armU: 28, armF: 26, armW: 7, lean: 3 },
});

const CSS = `
.pp .pp-breath{transform-box:fill-box;transform-origin:50% 100%;animation:pp-breathe var(--pp-breath,3s) ease-in-out infinite}
.pp .pp-joint{transition:transform .35s ease}
.pp .pp-eye{transition:transform .25s ease}
.pp[data-react="hop"] .pp-react{animation:pp-hop .5s ease-out}
.pp[data-react="recoil"] .pp-react{animation:pp-recoil .6s ease-out}
.pp[data-react="tilt"] .pp-react{animation:pp-tilt .8s ease-in-out}
.pp[data-react="nod"] .pp-react{animation:pp-nod .6s ease-in-out}
.pp[data-reduced="1"] *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.pp *{animation:none!important;transition:none!important}}
@keyframes pp-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.024)}}
@keyframes pp-hop{0%,100%{transform:translateY(0)}35%{transform:translateY(-5px)}}
@keyframes pp-recoil{0%,100%{transform:translateX(0)}30%{transform:translateX(-3px) rotate(-2deg)}}
@keyframes pp-tilt{0%,100%{transform:rotate(0)}50%{transform:rotate(4deg)}}
@keyframes pp-nod{0%,100%{transform:translateY(0)}40%{transform:translateY(2px)}}
`;

let uid = 0; // only used to make element ids unique within one page; no randomness involved

export function defaultScheduler() {
  return { setTimeout: (f, ms) => globalThis.setTimeout(f, ms), clearTimeout: (id) => globalThis.clearTimeout(id) };
}

export function createPuppet(svgParent, opts = {}) {
  const kind = opts.kind || "adult";
  const K = KINDS[kind];
  if (!K) throw new TypeError("unknown puppet kind: " + kind);
  const doc = opts.doc || svgParent.ownerDocument;
  const pal = resolvePalette(kind, opts.palette);
  const scale = opts.scale > 0 ? opts.scale : 1;
  const seed = Number.isFinite(opts.seed) ? opts.seed : 1;
  const sched = opts.scheduler || defaultScheduler();
  const id = `pp${++uid}`;
  const grainId = `${id}-grain`;
  const p = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });

  // ---- geometry ----
  const hipY = -K.legH;
  const topY = -(K.legH + K.torsoH);
  const shoulderY = topY + 6;
  const sx = K.shoulderW / 2 - 1;
  const headCY = topY - K.neck - K.headRy * 0.85;
  const rx = K.headRx, ry = K.headRy;
  const mouthY = ry * 0.47;
  const eyeX = rx * 0.4, eyeY = -ry * 0.12;

  // ---- tree ----
  const root = h(doc, "g", { class: "pp", "data-kind": kind, "data-expression": "neutral", "data-pose": "rest", "data-blink": "0", "data-reduced": "0", "data-react": "", transform: `translate(${fmt(opts.x || 0)} ${fmt(opts.y || 0)}) scale(${fmt(scale)})`, style: `--pp-breath:${breathSeconds(seed)}s` });
  const style = h(doc, "style", null);
  style.textContent = CSS;
  const defs = h(doc, "defs", null, grainPattern(doc, grainId, 11 + seed));
  root.appendChild(style);
  root.appendChild(defs);
  root.appendChild(h(doc, "ellipse", { cx: 0, cy: 1, rx: K.hemW * 0.62, ry: 3.2, fill: "rgba(58,36,14,0.18)" }));

  const react = h(doc, "g", { class: "pp-react" });
  const breath = h(doc, "g", { class: "pp-breath" });
  const posture = h(doc, "g", K.lean ? { transform: `rotate(${K.lean} 0 ${hipY})` } : null);
  root.appendChild(react); react.appendChild(breath); breath.appendChild(posture);

  // legs, feet, wrap (lower cloth)
  const legX = K.hemW * 0.2;
  for (const s of [-1, 1]) {
    posture.appendChild(p(() => h(doc, "rect", { x: s * legX - 4, y: hipY - 4, width: 8, height: K.legH + 2, rx: 3.5 }), pal.skin, { shadow: false }));
    posture.appendChild(p(() => h(doc, "ellipse", { cx: s * legX + s * 1.5, cy: -1.6, rx: 6.2, ry: 2.8 }), shade(pal.skin, -0.12), { shadow: false, edgeWidth: 1.4 }));
  }
  const wTop = hipY - 10, wBot = hipY + K.legH * 0.62;
  posture.appendChild(p(() => h(doc, "path", { d: `M ${-K.hemW / 2 + 1} ${wTop} L ${K.hemW / 2 - 1} ${wTop} L ${K.hemW / 2 - 4} ${wBot} L ${-K.hemW / 2 + 4} ${wBot} Z` }), pal.wrap));
  posture.appendChild(h(doc, "path", { d: `M -2 ${wTop + 2} L ${-4} ${wBot - 1}`, stroke: shade(pal.wrap, -0.35), "stroke-width": "0.8", fill: "none", opacity: "0.7" }));

  // back arm (behind the torso), torso, sash, neck
  const arms = {};
  const makeArm = (side) => {
    const s = side === "L" ? -1 : 1;
    const pivot = h(doc, "g", { transform: `translate(${fmt(s * sx)} ${fmt(shoulderY)})` });
    const upper = h(doc, "g", { class: "pp-joint", "data-joint": "shoulder" + side });
    const elbowPos = h(doc, "g", { transform: `translate(0 ${K.armU})` });
    const elbow = h(doc, "g", { class: "pp-joint", "data-joint": "elbow" + side });
    upper.appendChild(p(() => h(doc, "rect", { x: -K.armW / 2, y: -2, width: K.armW, height: K.armU + 3, rx: K.armW / 2 }), pal.cloth, { shadow: false }));
    elbow.appendChild(p(() => h(doc, "rect", { x: -K.armW / 2 + 0.6, y: -1.5, width: K.armW - 1.2, height: K.armF + 1, rx: (K.armW - 1.2) / 2 }), pal.skin, { shadow: false }));
    elbow.appendChild(p(() => h(doc, "circle", { cx: 0, cy: K.armF + 1, r: 3.7 }), pal.skin, { shadow: false, edgeWidth: 1.6 }));
    // optional bowl held in this hand, kept upright by counter-rotation
    const bowlHold = h(doc, "g", { class: "pp-joint", transform: `translate(0 ${K.armF + 1})`, "data-joint": "bowl" + side, style: "display:none" });
    const liquid = h(doc, "ellipse", { cx: 0, cy: -3.2, rx: 7.2, ry: 1.9, fill: "#b8d6d9" });
    bowlHold.appendChild(p(() => h(doc, "path", { d: "M -8.6 -4 L 8.6 -4 Q 8 6.5 0 6.5 Q -8 6.5 -8.6 -4 Z" }), pal.terracotta, { shadow: false, edgeWidth: 1.4 }));
    bowlHold.appendChild(liquid);
    elbow.appendChild(bowlHold);
    elbowPos.appendChild(elbow);
    upper.appendChild(elbowPos);
    pivot.appendChild(upper);
    arms[side] = { pivot, upper, elbow, bowlHold, liquid, s };
    return pivot;
  };
  posture.appendChild(makeArm("L"));

  posture.appendChild(p(() => h(doc, "path", { d: `M ${-K.shoulderW / 2} ${topY + 4} Q ${-K.shoulderW / 2} ${topY} ${-K.shoulderW / 2 + 5} ${topY} L ${K.shoulderW / 2 - 5} ${topY} Q ${K.shoulderW / 2} ${topY} ${K.shoulderW / 2} ${topY + 4} L ${K.hemW / 2} ${hipY - 1} L ${-K.hemW / 2} ${hipY - 1} Z` }), pal.cloth));
  const sashTop = topY + 2, sashBot = hipY - 9;
  posture.appendChild(p(() => h(doc, "path", { d: `M ${-K.shoulderW / 2 + 3} ${sashTop} L ${-K.shoulderW / 2 + 11} ${sashTop} L ${K.hemW / 2 - 5} ${sashBot} L ${K.hemW / 2 - 13} ${sashBot} Z` }), pal.wrap, { shadow: false, edgeWidth: 1.4 }));
  if (kind === "elder") { // a plain shawl over the shoulders
    posture.appendChild(p(() => h(doc, "path", { d: `M ${-K.shoulderW / 2 - 1} ${topY + 3} Q 0 ${topY + 14} ${K.shoulderW / 2 + 1} ${topY + 3} L ${K.shoulderW / 2 - 3} ${topY + 15} Q 0 ${topY + 22} ${-K.shoulderW / 2 + 3} ${topY + 15} Z` }), shade(pal.cloth, 0.22), { shadow: false, edgeWidth: 1.4 }));
  }
  posture.appendChild(p(() => h(doc, "rect", { x: -3.6, y: topY - K.neck - 2, width: 7.2, height: K.neck + 5, rx: 2 }), shade(pal.skin, -0.1), { shadow: false, edgeWidth: 1.2 }));

  // head (jointed at the neck)
  const headPos = h(doc, "g", { transform: `translate(0 ${fmt(headCY + (kind === "elder" ? 2 : 0))})` });
  const head = h(doc, "g", { class: "pp-joint", "data-joint": "head" });
  headPos.appendChild(head);
  posture.appendChild(headPos);
  for (const s of [-1, 1]) head.appendChild(p(() => h(doc, "ellipse", { cx: s * (rx - 0.5), cy: 1, rx: 2.4, ry: 3.4 }), shade(pal.skin, -0.12), { shadow: false, edgeWidth: 1.2 }));
  head.appendChild(p(() => h(doc, "ellipse", { cx: 0, cy: 0, rx, ry }), pal.skin));
  const hairD = `M ${-rx - 0.5} -1 Q ${-rx - 1.5} ${-ry - 4} 0 ${-ry - 3} Q ${rx + 1.5} ${-ry - 4} ${rx + 0.5} -1 Q ${rx * 0.55} ${-ry * 0.62} 0 ${-ry * 0.58} Q ${-rx * 0.55} ${-ry * 0.62} ${-rx - 0.5} -1 Z`;
  if (kind === "adult") {
    head.appendChild(p(() => h(doc, "path", { d: hairD }), pal.hair, { shadow: false, edgeWidth: 1.4 }));
    head.appendChild(p(() => h(doc, "path", { d: `M ${-rx - 1} ${-ry * 0.5} Q 0 ${-ry * 0.95} ${rx + 1} ${-ry * 0.5} L ${rx + 1} ${-ry * 0.22} Q 0 ${-ry * 0.64} ${-rx - 1} ${-ry * 0.22} Z` }), pal.headwear, { shadow: false, edgeWidth: 1.4 }));
  } else if (kind === "child") {
    head.appendChild(p(() => h(doc, "path", { d: hairD }), pal.hair, { shadow: false, edgeWidth: 1.4 }));
    head.appendChild(p(() => h(doc, "circle", { cx: 0, cy: -ry - 4.2, r: 4.6 }), pal.hair, { shadow: false, edgeWidth: 1.4 }));
    head.appendChild(p(() => h(doc, "rect", { x: -3.4, y: -ry - 1.2, width: 6.8, height: 2.2, rx: 1 }), pal.headwear, { shadow: false, edgeWidth: 1 }));
  } else {
    for (const s of [-1, 1]) head.appendChild(p(() => h(doc, "path", { d: `M ${s * (rx + 0.5)} -7 Q ${s * (rx + 3.2)} 0 ${s * (rx - 1)} 6 Q ${s * (rx - 3)} -1 ${s * (rx - 4)} -9 Z` }), pal.hair, { shadow: false, edgeWidth: 1.2 }));
    head.appendChild(p(() => h(doc, "path", { d: `M ${-rx * 0.6} ${ry * 0.42} Q 0 ${ry * 1.5} ${rx * 0.6} ${ry * 0.42} Q 0 ${ry * 0.78} ${-rx * 0.6} ${ry * 0.42} Z` }), pal.hair, { shadow: false, edgeWidth: 1.2 }));
    for (const dy of [-0.62, -0.5]) head.appendChild(h(doc, "path", { d: `M ${-rx * 0.55} ${ry * dy} Q 0 ${ry * (dy - 0.08)} ${rx * 0.55} ${ry * dy}`, stroke: shade(pal.skin, -0.4), "stroke-width": "0.7", fill: "none", opacity: "0.6" }));
  }
  // nose, cheeks
  head.appendChild(h(doc, "path", { d: `M 0 ${-ry * 0.1} L ${-2.2} ${ry * 0.3} L ${2.4} ${ry * 0.3} Z`, fill: shade(pal.skin, -0.16), stroke: shade(pal.skin, -0.3), "stroke-width": "0.4", "stroke-linejoin": "round" }));
  const cheeks = h(doc, "g", { style: "display:none", "data-part": "cheeks" },
    h(doc, "circle", { cx: -rx * 0.58, cy: ry * 0.28, r: 2.6, fill: pal.terracotta, opacity: "0.35" }),
    h(doc, "circle", { cx: rx * 0.58, cy: ry * 0.28, r: 2.6, fill: pal.terracotta, opacity: "0.35" }));
  head.appendChild(cheeks);

  // eyes: white, pupil (gaze), lid (expression squint and blink)
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = h(doc, "g", { transform: `translate(${fmt(s * eyeX)} ${fmt(eyeY)})` });
    const white = h(doc, "ellipse", { cx: 0, cy: 0, rx: 3.5, ry: 3.4, fill: pal.cream, stroke: pal.ink, "stroke-width": "0.5" });
    const pupil = h(doc, "g", { class: "pp-eye", "data-part": "pupil" }, h(doc, "circle", { cx: 0, cy: 0, r: 1.75, fill: pal.ink }));
    const lid = h(doc, "g", { transform: "translate(0 -3.6)" });
    const lidShape = h(doc, "g", { "data-part": "lid", style: "display:none" }, h(doc, "rect", { x: -3.9, y: -0.4, width: 7.8, height: 7.6, rx: 2.4, fill: pal.skin, stroke: shade(pal.skin, -0.4), "stroke-width": "0.6" }));
    lid.appendChild(lidShape);
    eye.appendChild(white); eye.appendChild(pupil); eye.appendChild(lid);
    head.appendChild(eye);
    eyes.push({ eye, pupil, lidShape, s });
  }
  // brows
  const brows = [-1, 1].map((s) => {
    const b = h(doc, "g", { transform: `translate(${fmt(s * eyeX)} ${fmt(eyeY - 6.4)})` });
    const inner = h(doc, "g", { class: "pp-eye", "data-part": "brow" }, h(doc, "path", { d: "M -3.8 0 Q 0 -1.5 3.8 0", stroke: kind === "elder" ? shade(pal.hair, -0.25) : pal.ink, "stroke-width": "1.5", "stroke-linecap": "round", fill: "none" }));
    b.appendChild(inner); head.appendChild(b);
    return inner;
  });
  // mouth pieces (swapped like cut-paper parts)
  const ink = pal.ink;
  const mouthParts = {
    line: h(doc, "path", { d: `M -4 ${mouthY} Q 0 ${mouthY + 1} 4 ${mouthY}`, stroke: ink, "stroke-width": "1.3", "stroke-linecap": "round", fill: "none" }),
    smirk: h(doc, "path", { d: `M -4 ${mouthY + 1.4} Q 0 ${mouthY + 0.6} 4.6 ${mouthY - 0.8}`, stroke: ink, "stroke-width": "1.3", "stroke-linecap": "round", fill: "none" }),
    open: h(doc, "ellipse", { cx: 0, cy: mouthY + 0.5, rx: 2.7, ry: 3.4, fill: ink }),
    teeth: h(doc, "path", { d: `M -5.6 ${mouthY + 1.2} q1.9 -3 3.7 0 t3.7 0 t3.7 0`, stroke: ink, "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }),
    smile: h(doc, "path", { d: `M -5.4 ${mouthY - 1} Q 0 ${mouthY + 5} 5.4 ${mouthY - 1}`, stroke: ink, "stroke-width": "1.3", "stroke-linecap": "round", fill: "none" }),
  };
  for (const m of MOUTHS) { mouthParts[m].setAttribute("data-mouth", m); mouthParts[m].setAttribute("style", "display:none"); head.appendChild(mouthParts[m]); }

  // front arm (drawn over the torso)
  posture.appendChild(makeArm("R"));

  svgParent.appendChild(root);

  // ---- state ----
  let face = initialFace();
  let pose = "rest";
  let poseOpts = {};
  let gaze = null; // target in parent coordinates, or null
  let reduced = !!opts.reducedMotion;
  let disposed = false;
  const nextBlink = blinkIntervals(seed);
  const timers = new Set();
  let blinkTimer = null;
  let reactTimer = null;

  const later = (fn, ms) => {
    const t = sched.setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
    return t;
  };
  const cancel = (t) => { if (t !== null) { sched.clearTimeout(t); timers.delete(t); } };

  function armTargets() {
    // rest: arms hang slightly out. drink: right hand brings the bowl to the mouth.
    const out = { L: { upper: 5, elbow: 3 }, R: { upper: -5, elbow: -3 } };
    let bowl = false;
    if (pose === "drink") {
      const tx = -sx + 3; // the mouth sits at the head centre, left of the right shoulder
      const ty = headCY + mouthY + 11 - shoulderY; // bowl rim just under the lips, face stays visible
      const a = solveArm(K.armU, K.armF, tx, ty, 1);
      out.R = { upper: a.upper, elbow: a.elbow };
      bowl = true;
    }
    return { out, bowl };
  }

  function render() {
    const f = shown(face);
    const spec = FACE[f];
    root.setAttribute("data-expression", f);
    root.setAttribute("data-base", face.base);
    root.setAttribute("data-blink", face.blinking ? "1" : "0");
    root.setAttribute("data-pose", pose);
    root.setAttribute("data-react", !reduced && face.reaction ? REACT_BODY[face.reaction] || "" : "");
    for (const m of MOUTHS) mouthParts[m].setAttribute("style", m === spec.mouth ? "" : "display:none");
    cheeks.setAttribute("style", spec.cheeks ? "" : "display:none");
    put(brows[0], `translate(0px,${fmt(spec.browL.dy)}px) rotate(${fmt(spec.browL.rot)}deg)`);
    put(brows[1], `translate(0px,${fmt(spec.browR.dy)}px) rotate(${fmt(spec.browR.rot)}deg)`);
    const lidAmount = face.blinking ? 1 : spec.lid;
    for (const e of eyes) {
      e.lidShape.setAttribute("style", lidAmount > 0 ? "" : "display:none");
      put(e.lidShape, `scale(1,${fmt(lidAmount)})`);
      e.eye.setAttribute("data-eye-scale", fmt(spec.eyeScale));
    }
    // gaze: pupils slide inside the eye, head turns a touch toward the target
    let gv = { x: 0, y: 0 };
    if (gaze) {
      const hx = opts.x || 0;
      const hy = (opts.y || 0) + scale * (headCY + (kind === "elder" ? 2 : 0));
      gv = gazeVector(hx, hy, gaze.x, gaze.y);
    }
    for (const e of eyes) put(e.pupil, `translate(${fmt(gv.x * 1.5)}px,${fmt(gv.y * 1.1)}px)`);
    put(head, `translate(${fmt(gv.x * 0.9)}px,${fmt(gv.y * 0.4)}px) rotate(${fmt(gv.x * 3)}deg)`);
    root.setAttribute("data-gaze", `${fmt(gv.x)},${fmt(gv.y)}`);
    const { out, bowl } = armTargets();
    for (const side of ["L", "R"]) {
      const a = arms[side];
      put(a.upper, `rotate(${fmt(out[side].upper)}deg)`);
      put(a.elbow, `rotate(${fmt(out[side].elbow)}deg)`);
      const showBowl = bowl && side === "R";
      a.bowlHold.setAttribute("style", showBowl ? "" : "display:none");
      if (showBowl) put(a.bowlHold, `translate(0px,${K.armF + 1}px) rotate(${fmt(-(out.R.upper + out.R.elbow))}deg)`);
    }
    if (poseOpts.liquid) arms.R.liquid.setAttribute("fill", poseOpts.liquid);
  }

  function scheduleBlink() {
    cancel(blinkTimer); blinkTimer = null;
    if (disposed || reduced) return; // reduced motion: blink is off (no timers at all)
    blinkTimer = later(() => {
      face = faceReduce(face, { type: "BLINK", on: true });
      render();
      blinkTimer = later(() => {
        face = faceReduce(face, { type: "BLINK", on: false });
        render();
        scheduleBlink();
      }, BLINK_HOLD_MS);
    }, nextBlink());
  }

  function applyReducedMotion() {
    root.setAttribute("data-reduced", reduced ? "1" : "0");
    if (reduced) { // stop blinking and clear a half-done blink; leave one-shots to finish on their own timer
      cancel(blinkTimer); blinkTimer = null;
      face = faceReduce(face, { type: "BLINK", on: false });
    } else scheduleBlink();
    render();
  }

  const api = {
    root,
    kind,
    setExpression(name) {
      if (disposed) return;
      const next = faceReduce(face, { type: "SET", name });
      cancel(reactTimer); reactTimer = null;
      if (next !== face) { face = next; }
      render();
    },
    lookAt(x, y) {
      if (disposed) return;
      gaze = Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
      render();
    },
    react(name) {
      if (disposed || !EXPRESSIONS.includes(name)) return;
      cancel(reactTimer);
      face = faceReduce(face, { type: "REACT", name });
      render();
      reactTimer = later(() => {
        reactTimer = null;
        face = faceReduce(face, { type: "REACT_END" });
        render();
      }, reduced ? REACT_HOLD_MS * 2 : REACT_HOLD_MS);
    },
    setPose(name, o) {
      if (disposed) return;
      if (name !== "rest" && name !== "drink") return;
      pose = name; poseOpts = o || {};
      render();
    },
    setReducedMotion(v) {
      if (disposed) return;
      v = !!v;
      if (v === reduced) return;
      reduced = v;
      applyReducedMotion();
    },
    state() { return { face, pose, reduced, disposed, pendingTimers: timers.size }; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const t of [...timers]) sched.clearTimeout(t);
      timers.clear(); blinkTimer = null; reactTimer = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    },
  };

  applyReducedMotion();
  return api;
}
