// 先到不等於創造 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The viewpoint marker can also be dragged onto a timeline node; dropping dispatches the same
// VIEW event as the buttons, so the tap buttons are a full alternative to dragging. Replay
// only moves the viewpoint: it never rewrites the words beside a node.
// The scene is a modern paper-cut illustration (現代改編／示意) with no faces: not a reconstruction.
import scene, { extras, text } from "../../content/scenes/brahma.scene.mjs";
import { BRAHMA_CSS } from "./brahma.style.mjs";
import { STEPS, allSeen, outcome, toneFor } from "./brahma.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const HOME = { x: 40, y: 96 };
const NODE_Y = 190;
const NODE_X = Object.freeze({ first: 40, wish: 80, creator: 120, followers: 160, memory: 200, net: 240, release: 280 });
const NODE_LABEL = {
  first: text.viewFirst, wish: text.viewWish, creator: text.viewCreator, followers: text.viewFollowers,
  memory: text.viewMemory, net: text.viewNet, release: text.viewRelease,
};
const STEP_CAPTION = {
  first: text.firstCaption, wish: text.wishCaption, creator: text.creatorCaption, followers: text.followersCaption,
  memory: text.memoryCaption, net: text.netCaption, release: text.releaseCaption,
};
const NODE_CLEAR = "#fffaf0", NODE_SEEN = "#e8d9b0", NODE_FRONT = "#7a4a1c";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 17 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and low hills (flat shapes, no glow), an empty open shelter at the left
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 90 270 112 Q300 100 332 120 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  const shelter = h(doc, "g", { "data-part": "shelter" });
  shelter.appendChild(piece(path("M18 108 L78 108 L72 142 L24 142 Z"), shade(palette.ochre, -0.05), { shadow: false }));
  shelter.appendChild(h(doc, "path", { d: "M14 106 Q48 92 82 106", stroke: shade(palette.ochre, -0.35), "stroke-width": "3", fill: "none", "stroke-linecap": "round" }));
  shelter.appendChild(h(doc, "rect", { x: 40, y: 116, width: 16, height: 26, fill: shade(palette.ochre, 0.3), opacity: "0.7" }));
  svg.appendChild(shelter);

  // the fixed timeline axis and its seven step nodes, in arrival order, never joined to words
  svg.appendChild(h(doc, "path", { d: `M24 ${NODE_Y + 28} L296 ${NODE_Y + 28}`, stroke: shade(palette.moss, -0.25), "stroke-width": "2", "stroke-dasharray": "5 4", "stroke-linecap": "round" }));
  const axis = h(doc, "g", { "data-part": "axis" });
  axis.appendChild(h(doc, "path", { d: `M24 ${NODE_Y} L296 ${NODE_Y}`, stroke: shade(palette.moss, -0.15), "stroke-width": "4", "stroke-linecap": "round" }));
  for (const step of STEPS) {
    axis.appendChild(h(doc, "path", { d: `M${NODE_X[step]} ${NODE_Y + 6} v10`, stroke: shade(palette.moss, -0.3), "stroke-width": "2.4", "stroke-linecap": "round" }));
  }
  svg.appendChild(axis);
  const nodes = {};
  const dots = {};
  for (const step of STEPS) {
    const g = h(doc, "g", { class: "b-node", "data-part": `node-${step}`, "data-step-node": step });
    const dot = h(doc, "circle", { class: "b-node-dot", "data-part": `node-dot-${step}`, cx: NODE_X[step], cy: NODE_Y, r: 16, fill: NODE_CLEAR, stroke: shade(palette.ochre, -0.35), "stroke-width": "2.4" });
    g.appendChild(dot);
    g.appendChild(h(doc, "circle", { cx: NODE_X[step], cy: NODE_Y, r: 5, fill: shade(palette.moss, -0.2) }));
    svg.appendChild(g);
    nodes[step] = g;
    dots[step] = dot;
  }

  // fine net motif near the later nodes (變化 only; modern 示意, not a reconstruction)
  const net = h(doc, "g", { class: "b-net", "data-part": "net" });
  for (let i = 0; i < 5; i++) {
    net.appendChild(h(doc, "path", { d: `M${206 + i * 14} 138 q7 10 0 20`, stroke: shade(palette.moss, -0.1), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
  }
  net.appendChild(h(doc, "path", { d: "M204 148 q34 10 68 0", stroke: shade(palette.moss, -0.1), "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(net);

  // the viewpoint marker, resting beside the axis until it is moved onto a node
  const marker = h(doc, "g", { class: "b-marker", "data-part": "marker", "data-drag-marker": "1" });
  marker.appendChild(piece(() => h(doc, "rect", { x: HOME.x - 17, y: HOME.y - 17, width: 34, height: 34, rx: 8, fill: "#fffaf0", stroke: shade(palette.ochre, -0.35), "stroke-width": "2.2" }), "#fffaf0", { shadow: false }));
  marker.appendChild(h(doc, "path", { d: `M${HOME.x - 10} ${HOME.y + 24} L${HOME.x} ${HOME.y + 36} L${HOME.x + 10} ${HOME.y + 24} Z`, fill: shade(palette.ochre, -0.2) }));
  marker.appendChild(h(doc, "circle", { cx: HOME.x, cy: HOME.y, r: 6, fill: shade(palette.moss, -0.2) }));
  svg.appendChild(marker);
  return { svg, nodes, dots, marker };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "brahma" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "brahma", "data-brahma": "1", "data-viewing": "", "data-outcome": "", "data-all": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-brahma-style": "1" });
  style.textContent = BRAHMA_CSS;
  const tag = el_(doc, "p", { class: "brahma-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "brahma-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "brahma-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "brahma-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "brahma-note" }, text.dragHint);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "brahma-act", "data-act": act }, label);
  const stepButtons = {};
  for (const step of STEPS) {
    stepButtons[step] = mk(`view-${step}`, NODE_LABEL[step], "brahma-view");
    stepButtons[step].setAttribute("aria-pressed", "false");
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "brahma-actions", role: "group", "aria-label": `${scene.verbLabel}：${STEPS.map((s) => NODE_LABEL[s]).join("、")}` },
    ...STEPS.map((s) => stepButtons[s]), bRetry, bReset);

  const stepBlocks = {};
  for (const step of STEPS) {
    const entry = extras.stepCards[step];
    stepBlocks[step] = el_(doc, "div", { class: "brahma-step", "data-step-block": step, hidden: "" },
      el_(doc, "h4", null, text.stepLabels[step]),
      el_(doc, "blockquote", { "data-step-quote": step }, entry.snippet, el_(doc, "cite", null, text.citeClaim(entry.field))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "brahma-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, ...STEPS.map((s) => stepBlocks[s]),
    el_(doc, "p", { class: "brahma-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "brahma-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "brahma-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;

  function placeMarker(game) {
    const step = game.viewing;
    const tx = step ? NODE_X[step] : HOME.x;
    const ty = step ? NODE_Y : HOME.y;
    put(art.marker, `translate(${(tx - HOME.x).toFixed(1)}px,${(ty - HOME.y).toFixed(1)}px)`);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const v = game.viewing;
    if (v) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.view : "";
      return STEP_CAPTION[v] + sound + (allSeen(game) ? text.allCaption : text.tryOther);
    }
    if (!STEPS.some((s) => game.seen[s])) return prev && STEPS.some((s) => prev.seen[s]) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-viewing", game.viewing || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allSeen(game) ? "1" : "0");
    for (const step of STEPS) {
      stepButtons[step].setAttribute("aria-pressed", String(game.viewing === step));
      stepBlocks[step].hidden = !game.seen[step];
      art.dots[step].setAttribute("fill", game.viewing === step ? NODE_FRONT : game.seen[step] ? NODE_SEEN : NODE_CLEAR);
    }
    bRetry.setAttribute("aria-disabled", String(game.viewing === null));
    placeMarker(game);
    readoutEmpty.hidden = STEPS.some((s) => game.seen[s]);
    const all = allSeen(game);
    const wasHidden = closing.hidden;
    closing.hidden = !all;
    return { closingJustShown: all && wasHidden };
  }

  function update(state) {
    if (disposed) return;
    const game = state.game;
    if (game === lastGame) return;
    const prev = lastGame;
    lastGame = game;
    const { closingJustShown } = render(game);
    if (prev === null) { setCaption(messageFor(null, game)); return; } // first paint: no announcement, no sound
    const msg = messageFor(prev, game);
    setCaption(msg);
    ctx.announce(msg);
    if (game.viewing && game.viewing !== prev.viewing) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) {
      placeMarker(before);
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [];
  for (const step of STEPS) {
    offs.push(onNode(stepButtons[step], "click", () => act({ type: "VIEW", step }, () => text.alreadyViewing(text.stepLabels[step]))));
  }
  offs.push(
    onNode(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); stepButtons.first.focus(); }),
  );

  // ---- drag the marker onto a timeline node (the buttons above are the tap/keyboard alternative) ----
  // The drop target is the visible node element itself: the pointer must land inside that
  // node's own bounding box (hit-tested against getBoundingClientRect), never a region guess.
  let drag = null;
  function stepAtPoint(clientX, clientY) {
    for (const step of STEPS) {
      const r = art.nodes[step].getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) return step;
    }
    return null;
  }
  const endDrag = (dispatchDrop) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    const game = lastGame || ctx.getState().game;
    const step = dispatchDrop && d.moved ? stepAtPoint(d.lastX, d.lastY) : null;
    // Place the marker while data-dragging="1" (transition:none), then flush styles so the
    // snap is committed before the transition is restored; otherwise the two changes coalesce
    // into one transition and the marker keeps travelling when the next drag tries to grab it.
    placeMarker(step ? { ...game, viewing: step } : game);
    void art.marker.getBoundingClientRect();
    root.setAttribute("data-dragging", "0");
    if (!dispatchDrop || !d.moved) return;
    if (!step) {
      setCaption(text.droppedOutside);
      ctx.announce(text.droppedOutside);
      return;
    }
    act({ type: "VIEW", step }, () => text.alreadyViewing(text.stepLabels[step]));
  };
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    const scale = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    put(art.marker, `translate(${(drag.baseDx + (e.clientX - drag.startX) * scale).toFixed(1)}px,${(drag.baseDy + (e.clientY - drag.startY) * scale).toFixed(1)}px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; drag.lastY = e.clientY; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  function beginDrag(e) {
    if (disposed || drag) return;
    if (e.preventDefault) e.preventDefault();
    const game = lastGame || ctx.getState().game;
    const cur = game.viewing ? { x: NODE_X[game.viewing], y: NODE_Y } : HOME;
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, baseDx: cur.x - HOME.x, baseDy: cur.y - HOME.y, moved: false };
    root.setAttribute("data-dragging", "1");
    if (win) {
      win.addEventListener("pointermove", onDragMove);
      win.addEventListener("pointerup", onDragUp);
      win.addEventListener("pointercancel", onDragCancel);
    }
  }
  offs.push(onNode(art.marker, "pointerdown", beginDrag));
  // Forgiving grab: a press just beside the marker (e.g. while it is still travelling
  // there after a button press moved it) still picks it up, instead of missing the drag.
  // The marker's own pointerdown runs first (bubbling), so a direct grab is unchanged.
  offs.push(onNode(art.svg, "pointerdown", (e) => {
    if (disposed || drag) return;
    const r = art.marker.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && e.clientX >= r.left - 12 && e.clientX <= r.right + 12 && e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12) { beginDrag(e); return; }
    // The marker may be travelling toward its resting node after a button press, so its
    // painted box has moved away from where it will settle; a press near that resting
    // spot (its logical position) also grabs it.
    const game = lastGame || ctx.getState().game;
    const sr = art.svg.getBoundingClientRect();
    if (sr.width > 0 && sr.height > 0) {
      const s = Math.min(sr.width / SVG_W, sr.height / SVG_H);
      const lx = game.viewing ? NODE_X[game.viewing] : HOME.x;
      const ly = game.viewing ? NODE_Y : HOME.y;
      const cx = sr.left + (sr.width - SVG_W * s) / 2 + lx * s;
      const cy = sr.top + (sr.height - SVG_H * s) / 2 + ly * s;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) <= 32 * s + 4) beginDrag(e);
    }
  }));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDrag(false);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
