// 善友同行 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the friend figure can also be dragged onto
// the stone beside the learner, but the buttons always do the same thing. The view never touches state.
// The learner takes every step: STEP is the only way anyone moves forward, and the friend, once beside
// the learner, only points the way and follows the learner's own steps.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and no figure has facial features.
import scene, { extras, text } from "../../content/scenes/friend.scene.mjs";
import { FRIEND_CSS } from "./friend.style.mjs";
import { STEP_COUNT, bothTried, friendSteps, outcome, toneFor } from "./friend.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const FEET_Y = 208;
const STATION_X = [52, 124, 196, 268];
const BESIDE_DX = 32, BESIDE_DY = 10;
const WAITING = { x: 34, y: 214 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// A plain paper figure standing at (ox, oy) feet point: robe, head, hair cap, one resting arm.
// No facial features. The friend gets an extra pointing arm (class f-point), shown only when joined.
function buildFigure(doc, piece, ox, oy, robe, pointing) {
  const g = h(doc, "g", {});
  g.appendChild(h(doc, "ellipse", { cx: ox, cy: oy + 3, rx: 17, ry: 3.6, fill: "rgba(58,36,14,0.18)" }));
  g.appendChild(piece(() => h(doc, "path", { d: `M${ox - 12} ${oy} L${ox - 8} ${oy - 32} Q${ox} ${oy - 38} ${ox + 8} ${oy - 32} L${ox + 12} ${oy} Z` }), robe));
  g.appendChild(h(doc, "path", { d: `M${ox - 8} ${oy - 30} Q${ox} ${oy - 24} ${ox + 8} ${oy - 30}`, stroke: "#4a3421", "stroke-width": "2", fill: "none", "stroke-linecap": "round", opacity: "0.6" }));
  g.appendChild(h(doc, "path", { d: `M${ox - 9} ${oy - 34} Q${ox - 12} ${oy - 18} ${ox - 11} ${oy - 6}`, stroke: robe, "stroke-width": "4", fill: "none", "stroke-linecap": "round" }));
  g.appendChild(h(doc, "circle", { cx: ox, cy: oy - 47, r: 9, fill: "#eac9a3" }));
  g.appendChild(h(doc, "path", { d: `M${ox - 9} ${oy - 49} Q${ox} ${oy - 59} ${ox + 9} ${oy - 49} Q${ox + 4} ${oy - 54} ${ox} ${oy - 54} Q${ox - 4} ${oy - 54} ${ox - 9} ${oy - 49} Z`, fill: "#4a3421" }));
  if (pointing) {
    const arm = h(doc, "g", { class: "f-point", "data-part": "pointing-arm" });
    arm.appendChild(h(doc, "path", { d: `M${ox + 8} ${oy - 30} Q${ox + 22} ${oy - 36} ${ox + 29} ${oy - 41}`, stroke: robe, "stroke-width": "4.5", fill: "none", "stroke-linecap": "round" }));
    arm.appendChild(h(doc, "circle", { cx: ox + 30, cy: oy - 42, r: 3.4, fill: "#eac9a3" }));
    g.appendChild(arm);
  } else {
    g.appendChild(h(doc, "path", { d: `M${ox + 9} ${oy - 32} Q${ox + 12} ${oy - 18} ${ox + 11} ${oy - 6}`, stroke: robe, "stroke-width": "4", fill: "none", "stroke-linecap": "round" }));
  }
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 12 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 21));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun, hills and drifting clouds (modern 示意 only)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 272, cy: 42, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 126 Q50 90 110 114 Q160 94 210 118 L210 138 L-10 138 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 128 Q220 96 282 116 Q310 104 332 120 L332 140 L150 140 Z"), shade(palette.moss, 0.1), { shadow: false }));
  const drift = h(doc, "g", { class: "f-drift", "data-part": "clouds" });
  for (const cx of [70, 230]) {
    drift.appendChild(h(doc, "ellipse", { cx, cy: 34, rx: 30, ry: 10, fill: "#fffaf0" }));
    drift.appendChild(h(doc, "ellipse", { cx: cx - 16, cy: 39, rx: 18, ry: 7, fill: "#fffaf0" }));
  }
  far.appendChild(drift);
  svg.appendChild(far);

  // ground and the path band running left to right
  svg.appendChild(h(doc, "path", { d: "M0 140 L332 140 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M-6 196 Q90 182 180 192 Q250 200 326 190 L326 222 Q240 232 160 224 Q70 216 -6 226 Z", fill: shade(palette.ochre, 0.22), opacity: "0.8" }));

  // stepping stones along the path, one per station
  const stones = [];
  STATION_X.forEach((x, i) => {
    const s = h(doc, "ellipse", { class: "f-stone", "data-part": `station-${i}`, cx: x, cy: FEET_Y + 6, rx: 21, ry: 5.5, fill: "#efe3cc", stroke: shade(palette.ochre, -0.2), "stroke-width": "1" });
    stones.push(s);
    svg.appendChild(s);
  });
  // the visible beside stone: the friend's place next to the learner; the drag drop target.
  const beside = h(doc, "ellipse", { class: "f-beside", "data-part": "beside-spot", cx: STATION_X[0] + BESIDE_DX, cy: FEET_Y + BESIDE_DY, rx: 22, ry: 6, fill: "#e9d9ae", stroke: shade(palette.moss, -0.1), "stroke-width": "1.4" });
  svg.appendChild(beside);

  // the learner, baked at the first station; put() moves the group by station delta
  const learner = h(doc, "g", { class: "f-mover f-learner", "data-part": "learner" });
  learner.appendChild(buildFigure(doc, piece, STATION_X[0], FEET_Y, palette.terracotta, false));
  svg.appendChild(learner);

  // the good friend, baked at the waiting spot by the path; draggable, with a generous hit area
  const friend = h(doc, "g", { class: "f-mover f-friend", "data-part": "friend" });
  friend.appendChild(h(doc, "rect", { x: WAITING.x - 28, y: WAITING.y - 62, width: 58, height: 72, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  friend.appendChild(buildFigure(doc, piece, WAITING.x, WAITING.y, palette.moss, true));
  svg.appendChild(friend);

  return { svg, far, stones, beside, learner, friend };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "friend" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "friend", "data-friend": "1", "data-steps": "0", "data-joined": "0", "data-outcome": "", "data-both": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-friend-style": "1" });
  style.textContent = FRIEND_CSS;
  const tag = el_(doc, "p", { class: "friend-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "friend-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "friend-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "friend-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "friend-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "friend-act", "data-act": act }, label);
  const bJoin = mk("join", text.join, "friend-walk");
  const bStep = mk("step", text.step, "friend-walk");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bJoin.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "friend-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.join}、${text.step}` }, bJoin, bStep, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "friend-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "friend-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "friend-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "friend-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "friend-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.4 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  let dragging = false;
  let friendSpot = { ...WAITING };
  const besideSpotFor = (steps) => ({ x: STATION_X[steps] + BESIDE_DX, y: FEET_Y + BESIDE_DY + 4 });

  function placeFigures(game) {
    const lx = STATION_X[game.steps];
    put(art.learner, `translate(${(lx - STATION_X[0]).toFixed(1)}px,0px)`);
    const spot = game.joined ? besideSpotFor(game.steps) : WAITING;
    friendSpot = { ...spot };
    put(art.friend, `translate(${(spot.x - WAITING.x).toFixed(1)}px,${(spot.y - WAITING.y).toFixed(1)}px)`);
    const b = besideSpotFor(game.steps);
    art.beside.setAttribute("cx", String(b.x));
    art.beside.setAttribute("cy", String(b.y));
    art.stones.forEach((s, i) => s.setAttribute("fill", i <= game.steps ? "#e9d9ae" : "#efe3cc"));
  }

  function renderReadout(game) {
    const rows = [];
    if (game.tried.alone) rows.push(el_(doc, "li", { "data-row": "alone" }, text.readoutAlone));
    if (game.tried.together) rows.push(el_(doc, "li", { "data-row": "together" }, text.readoutTogether));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.steps !== prev.steps) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[game.joined ? "together" : "alone"] : "";
      let msg = (game.joined ? text.togetherCaption : text.aloneCaption) + sound;
      if (game.steps >= STEP_COUNT) msg += " " + text.endCaption;
      msg += " " + (bothTried(game) ? text.bothCaption : game.joined ? text.tryOtherAlone : text.tryOtherTogether);
      return msg;
    }
    if (game.steps === 0 && !game.joined) {
      if (!game.tried.alone && !game.tried.together) return prev.steps > 0 || prev.joined || prev.tried.alone || prev.tried.together ? text.resetCaption : text.startCaption;
      return text.retryCaption;
    }
    if (game.joined !== prev.joined) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.join : "";
      return text.joinedCaption + sound + (bothTried(game) ? " " + text.bothCaption : "");
    }
    return text.startCaption;
  }

  function render(game) {
    root.setAttribute("data-steps", String(game.steps));
    root.setAttribute("data-joined", game.joined ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    root.setAttribute("data-friend-steps", friendSteps(game) === null ? "" : String(friendSteps(game)));
    bJoin.setAttribute("aria-pressed", String(game.joined));
    // Step at the last stone and Retry at the start stay operable (they announce why nothing moves),
    // so they must not carry aria-disabled: that state is treated as disabled for clicking. Dim with data-idle instead.
    bStep.setAttribute("data-idle", String(game.steps >= STEP_COUNT));
    bRetry.setAttribute("data-idle", String(game.steps === 0 && !game.joined));
    placeFigures(game);
    renderReadout(game);
    const both = bothTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !both;
    return { closingJustShown: both && wasHidden };
  }

  function update(state) {
    if (disposed) return;
    const game = state.game;
    if (game === lastGame) return;
    const prev = lastGame;
    lastGame = game;
    const { closingJustShown } = render(game);
    if (prev === null) { setCaption(text.startCaption); return; } // first paint: no announcement, no sound
    const msg = messageFor(prev, game);
    setCaption(msg);
    ctx.announce(msg);
    if (game.steps !== prev.steps || game.joined !== prev.joined) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [
    onNode(bJoin, "click", () => act({ type: "JOIN" }, text.alreadyJoined)),
    onNode(bStep, "click", () => act({ type: "STEP" }, text.alreadyEnd)),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bJoin.focus(); }),
  ];

  // ---- drag the friend onto the beside stone (the buttons above are the tap / keyboard alternative) ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible beside stone itself: hit-test the pointer (client coords)
  // against that element's own bounding box, so letterboxing and scaling cannot move the
  // target away from what is on screen. Dropping elsewhere is a no-op.
  function overBeside(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return false;
    const b = art.beside.getBoundingClientRect();
    return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (!dragging) return;
    dragging = false;
    root.setAttribute("data-dragging", "0");
    dragStart = null;
    if (ev && !cancelled && overBeside(ev)) act({ type: "JOIN" }, text.alreadyJoined);
    else if (ev && !cancelled) { setCaption(text.droppedElsewhere); ctx.announce(text.droppedElsewhere); }
    placeFigures(ctx.getState().game); // snap back to the (possibly just-joined) resting spot
  }
  function moveDrag(ev) {
    if (!dragging || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    friendSpot = { x: nx, y: ny };
    put(art.friend, `translate(${(nx - WAITING.x).toFixed(1)}px,${(ny - WAITING.y).toFixed(1)}px)`);
  }
  function beginDrag(ev) {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragging = true;
    dragStart = { p, spot: { ...friendSpot } };
    root.setAttribute("data-dragging", "1");
    try { art.friend.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    if (ev.preventDefault) ev.preventDefault();
  }
  offs.push(onNode(art.friend, "pointerdown", (ev) => beginDrag(ev)));
  offs.push(onNode(art.friend, "pointermove", (ev) => moveDrag(ev)));
  offs.push(onNode(art.friend, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(onNode(art.friend, "pointercancel", (ev) => endDrag(ev, true)));
  offs.push(onNode(art.friend, "lostpointercapture", (ev) => endDrag(ev, true)));
  // Forgiving grab: a stage press that lands on no part of the friend (e.g. it is still travelling
  // back after a retry) grabs the friend within reach instead of missing it entirely.
  offs.push(onNode(art.svg, "pointerdown", (ev) => {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - friendSpot.x, p.y - friendSpot.y) < 34) beginDrag(ev);
  }));
  offs.push(onNode(art.svg, "pointermove", (ev) => { if (dragging) moveDrag(ev); }));
  offs.push(onNode(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(onNode(art.svg, "pointercancel", (ev) => endDrag(ev, true)));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      dragging = false;
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
