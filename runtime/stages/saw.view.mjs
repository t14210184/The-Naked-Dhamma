// 鋸喻 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Cards can also be dragged onto a panel slot; dropping dispatches the same STEP event as the
// buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
// No figures are drawn, so no face (identifiable or otherwise) appears; the saw panel shows a
// plain saw as an object on its card, never a scene of harm.
import scene, { extras, text } from "../../content/scenes/saw.scene.mjs";
import { SAW_CSS } from "./saw.style.mjs";
import { PANELS, allShown, nextPanel, outcome, toneFor } from "./saw.mjs";
import { buildBackdrop, buildStageArt, SVG_W, SVG_H } from "./saw.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";
const PLACED = { vede: { dx: 0, dy: -104 }, turn: { dx: 0, dy: -104 }, saw: { dx: 0, dy: -104 } };
const HEADING = { vede: text.headingFirst, turn: text.headingSecond, saw: text.headingThird };
const PANEL_LABEL = { vede: text.headingFirst, turn: text.headingSecond, saw: text.headingThird };
const PANEL_CAPTION = { vede: text.firstCaption, turn: text.secondCaption, saw: text.thirdCaption };
const ALREADY = { vede: text.alreadyFirst, turn: text.alreadySecond, saw: text.alreadyThird };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "saw" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "saw", "data-saw": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-shown-vede": "0", "data-shown-turn": "0", "data-shown-saw": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-saw-style": "1" });
  style.textContent = SAW_CSS;
  const tag = el_(doc, "p", { class: "saw-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "saw-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "saw-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "saw-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "saw-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "saw-act", "data-act": act }, label);
  const bFirst = mk("show-first", text.showFirst, "saw-show");
  const bSecond = mk("show-second", text.showSecond, "saw-show");
  const bThird = mk("show-third", text.showThird, "saw-show");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const showButtons = { vede: bFirst, turn: bSecond, saw: bThird };
  for (const b of [bFirst, bSecond, bThird]) b.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "saw-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.showFirst}、${text.showSecond}、${text.showThird}` }, bFirst, bSecond, bThird, bRetry, bReset);

  const panelBlocks = {};
  for (const panel of PANELS) {
    const entry = extras.panelCards[panel];
    const kids = [
      el_(doc, "h4", null, HEADING[panel]),
      el_(doc, "blockquote", { "data-panel-quote": panel }, entry.snippet, el_(doc, "cite", null, text.citeClaim(entry.field))),
    ];
    if (panel === "saw") {
      kids.push(
        el_(doc, "h4", null, text.limitsPanelHeading),
        el_(doc, "blockquote", { "data-panel-limits": "saw" }, extras.sawLimit.snippet, el_(doc, "cite", null, text.citeClaim(extras.sawLimit.field))),
      );
    }
    panelBlocks[panel] = el_(doc, "div", { class: "saw-panel", "data-panel-block": panel, hidden: "" }, ...kids);
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "saw-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, panelBlocks.vede, panelBlocks.turn, panelBlocks.saw,
    el_(doc, "p", { class: "saw-note" }, text.panelNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "saw-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "saw-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "saw-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-reeds"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;

  function placeCards(game) {
    for (const panel of PANELS) {
      const o = game.shown[panel] ? PLACED[panel] : { dx: 0, dy: 0 };
      put(art.cards[panel], `translate(${o.dx.toFixed(1)}px,${o.dy.toFixed(1)}px)`);
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const f = game.front;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[f] : "";
      return PANEL_CAPTION[f] + sound + (allShown(game) ? text.allCaption : text.tryNext);
    }
    if (!game.shown.vede && !game.shown.turn && !game.shown.saw) return prev && (prev.shown.vede || prev.shown.turn || prev.shown.saw) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allShown(game) ? "1" : "0");
    for (const panel of PANELS) {
      root.setAttribute(`data-shown-${panel}`, game.shown[panel] ? "1" : "0");
      showButtons[panel].setAttribute("aria-pressed", String(game.front === panel));
      panelBlocks[panel].hidden = !game.shown[panel];
    }
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    placeCards(game);
    readoutEmpty.hidden = game.shown.vede || game.shown.turn || game.shown.saw;
    const all = allShown(game);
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
    if (game.front && game.front !== prev.front) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function noopMessage(before, ev) {
    if (ev.card !== ev.into) return text.wrongSlot;
    if (before.shown[ev.into]) return ALREADY[ev.into];
    // Name the next panel due (the first not yet shown), not the attempted panel's
    // predecessor: from the start, trying the saw panel must say the first panel is due.
    const due = nextPanel(before);
    return text.needPrevious(PANEL_LABEL[due || ev.into]);
  }
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) {
      placeCards(before);
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const step = (panel) => act({ type: "STEP", card: panel, into: panel }, noopMessage);
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [
    onNode(bFirst, "click", () => step("vede")),
    onNode(bSecond, "click", () => step("turn")),
    onNode(bThird, "click", () => step("saw")),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); bFirst.focus(); }),
  ];

  // ---- drag a card onto a slot (the buttons above are the tap/keyboard alternative) ----
  // Drop target is the visible slot frame itself: hit-test the pointer (client coords)
  // against each slot element's own bounding box, so letterboxing, scaling and drift
  // shifts cannot move the target away from what is on screen. Dropping elsewhere snaps back.
  function slotAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    for (const panel of PANELS) {
      const b = art.slots[panel].getBoundingClientRect();
      if (b.width && b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom) return panel;
    }
    return null;
  }
  let drag = null;
  function endDrag(dispatchDrop, ev) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeCards(game); return; }
    const into = ev ? slotAt(ev) : null;
    if (!into) {
      placeCards(game);
      setCaption(text.droppedMiddle);
      ctx.announce(text.droppedMiddle);
      return;
    }
    act({ type: "STEP", card: d.card, into }, noopMessage);
  }
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const sx = SVG_W / rect.width, sy = SVG_H / rect.height;
    put(art.cards[drag.card], `translate(${(drag.baseDx + (e.clientX - drag.startX) * sx).toFixed(1)}px,${(drag.baseDy + (e.clientY - drag.startY) * sy).toFixed(1)}px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) endDrag(true, e); }
  function onDragCancel() { endDrag(false, null); }
  for (const panel of PANELS) {
    offs.push(onNode(art.cards[panel], "pointerdown", (e) => {
      if (disposed || drag) return;
      if (e.preventDefault) e.preventDefault();
      const game = lastGame || ctx.getState().game;
      const o = game.shown[panel] ? PLACED[panel] : { dx: 0, dy: 0 };
      drag = { card: panel, id: e.pointerId, startX: e.clientX, startY: e.clientY, baseDx: o.dx, baseDy: o.dy, moved: false };
      root.setAttribute("data-dragging", "1");
      if (win) {
        win.addEventListener("pointermove", onDragMove);
        win.addEventListener("pointerup", onDragUp);
        win.addEventListener("pointercancel", onDragCancel);
      }
    }));
  }
  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDrag(false, null);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
