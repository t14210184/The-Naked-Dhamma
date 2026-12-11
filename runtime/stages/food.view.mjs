// 受食三查 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Question cards can also be dragged onto the bowl; dropping dispatches the same CHECK event
// as the buttons, so the tap buttons are a full alternative to dragging. The drop target is
// the visible bowl element itself: the drop point is tested against the bowl's own
// bounding box (getBoundingClientRect), never against the stage or a half-way line.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any
// historical scene. No person is drawn, so no face appears at all. The layered cut-paper,
// clay bowl, and wooden table are built in food.art.mjs (see there for content limits).
import scene, { extras, text } from "../../content/scenes/food.scene.mjs";
import { FOOD_CSS } from "./food.style.mjs";
import { QUESTIONS, allChecked, outcome, toneFor } from "./food.mjs";
import { SVG_H, SVG_W, buildBackdrop, buildStageArt } from "./food.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

// Checked cards drop a little toward the bowl.
const PLACED_DY = 28;
const HEADING = { seen: text.headingSeen, heard: text.headingHeard, suspected: text.headingSuspected };
const CARD_CAPTION = { seen: text.seenCaption, heard: text.heardCaption, suspected: text.suspectedCaption };
const ALREADY = { seen: text.alreadySeen, heard: text.alreadyHeard, suspected: text.alreadySuspected };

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
  const uid = "food" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "food", "data-food": "1", "data-focus": "", "data-outcome": "", "data-all": "0", "data-checked-seen": "0", "data-checked-heard": "0", "data-checked-suspected": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-food-style": "1" });
  style.textContent = FOOD_CSS;
  const tag = el_(doc, "p", { class: "food-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "food-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "food-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "food-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "food-note", "data-drag-hint": "1" }, text.dragHint);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "food-act", "data-act": act }, label);
  const bSeen = mk("check-seen", text.checkSeen, "food-check");
  const bHeard = mk("check-heard", text.checkHeard, "food-check");
  const bSuspected = mk("check-suspected", text.checkSuspected, "food-check");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const checkBtn = { seen: bSeen, heard: bHeard, suspected: bSuspected };
  for (const q of QUESTIONS) checkBtn[q].setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "food-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.checkSeen}、${text.checkHeard}、${text.checkSuspected}` }, bSeen, bHeard, bSuspected, bRetry, bReset);

  const cardBlocks = {};
  for (const q of QUESTIONS) {
    const entry = extras.checkCards[q];
    cardBlocks[q] = el_(doc, "div", { class: "food-card-block", "data-card-block": q, hidden: "" },
      el_(doc, "h4", null, HEADING[q]),
      el_(doc, "blockquote", { "data-card-quote": q }, entry.snippet, el_(doc, "cite", null, text.citeQuote(entry.sourceId, entry.field) + "｜" + text.witnessSource(extras.witnessLabels[entry.sourceId]))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "food-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, cardBlocks.seen, cardBlocks.heard, cardBlocks.suspected,
    el_(doc, "p", { class: "food-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "food-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "food-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.differencesHeading), el_(doc, "p", { class: "food-note" }, text.differencesNote),
    el_(doc, "p", { "data-differences": "1" }, extras.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { class: "food-note" }, text.limitsNote), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, actions, readout, closing);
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
    { el: artBg.querySelector('[data-layer="far-field"]'), depth: 0.42 },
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
    for (const q of QUESTIONS) {
      const dy = game.checked[q] ? PLACED_DY : 0;
      put(art.cards[q], `translate(0px,${dy.toFixed(1)}px)`);
      art.cards[q].setAttribute("data-checked", game.checked[q] ? "1" : "0");
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const f = game.focus;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[f] : "";
      return CARD_CAPTION[f] + sound + (allChecked(game) ? text.allCaption : text.tryOther);
    }
    const any = game.checked.seen || game.checked.heard || game.checked.suspected;
    if (!any) return prev && (prev.checked.seen || prev.checked.heard || prev.checked.suspected) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-focus", game.focus || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allChecked(game) ? "1" : "0");
    for (const q of QUESTIONS) {
      root.setAttribute(`data-checked-${q}`, game.checked[q] ? "1" : "0");
      checkBtn[q].setAttribute("aria-pressed", String(game.focus === q));
    }
    bRetry.setAttribute("aria-disabled", String(game.focus === null));
    placeCards(game);
    for (const q of QUESTIONS) cardBlocks[q].hidden = !game.checked[q];
    readoutEmpty.hidden = game.checked.seen || game.checked.heard || game.checked.suspected;
    const all = allChecked(game);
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
    if (game.focus && game.focus !== (prev && prev.focus)) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function act(ev, noopMsg) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopMsg) {
      placeCards(before);
      setCaption(noopMsg);
      ctx.announce(noopMsg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [
    onNode(bSeen, "click", () => act({ type: "CHECK", question: "seen" }, text.alreadySeen)),
    onNode(bHeard, "click", () => act({ type: "CHECK", question: "heard" }, text.alreadyHeard)),
    onNode(bSuspected, "click", () => act({ type: "CHECK", question: "suspected" }, text.alreadySuspected)),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bSeen.focus(); }),
  ];

  // ---- drag a card onto the bowl (the buttons above are the tap/keyboard alternative) ----
  // Drop rule: the pointer-up point must lie inside the bowl element's own bounding box.
  let drag = null;
  function overBowl(clientX, clientY) {
    const r = art.bowl.getBoundingClientRect();
    return !!r && r.width > 0 && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }
  const endDrag = (dispatchDrop) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeCards(game); return; }
    if (!overBowl(d.lastX, d.lastY)) {
      placeCards(game);
      setCaption(text.droppedNotBowl);
      ctx.announce(text.droppedNotBowl);
      return;
    }
    act({ type: "CHECK", question: d.question }, ALREADY[d.question]);
  };
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    const sx = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    const sy = rect && rect.height > 0 ? SVG_H / rect.height : 1;
    put(art.cards[drag.question], `translate(${((e.clientX - drag.startX) * sx).toFixed(1)}px,${(drag.baseDy + (e.clientY - drag.startY) * sy).toFixed(1)}px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; drag.lastY = e.clientY; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  for (const q of QUESTIONS) {
    offs.push(onNode(art.cards[q], "pointerdown", (e) => {
      if (disposed || drag) return;
      if (e.preventDefault) e.preventDefault();
      const game = lastGame || ctx.getState().game;
      drag = { question: q, id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, baseDy: game.checked[q] ? PLACED_DY : 0, moved: false };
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
      endDrag(false);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
