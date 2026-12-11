// 感受的條件 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: set a condition card out on the board. Pressing a card button sets it out;
// dragging a card onto the board (the visible board button itself, hit-tested by its own
// bounding box) dispatches exactly the same SET_OUT event.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/sivaka.scene.mjs";
import { SIVAKA_CSS } from "./sivaka.style.mjs";
import { CARD_IDS, PAST_CARD, allTried, isSetOut, outcome, setOutCount, toneFor, triedCount } from "./sivaka.mjs";
import { paperBackground } from "../view2d/paper.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const cardOf = (id) => scene.cards.find((c) => c.id === id);
const labelOf = (id) => (cardOf(id) ? cardOf(id).label : id);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "sivaka" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "sivaka", "data-sivaka": "1", "data-front": "", "data-outcome": "", "data-setout-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-sivaka-style": "1" });
  style.textContent = SIVAKA_CSS;
  const tag = el_(doc, "p", { class: "sivaka-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "sivaka-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "sivaka-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "sivaka-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "sivaka-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "sivaka-cards", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the board (still inside the panel, one <p> per card), so the
  // vertical span from any card to the board stays one compact block at narrow widths.
  const srcsHost = el_(doc, "div", { class: "sivaka-srcs" });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "sivaka-cardstate", "data-cardstate": card.id }, text.cardInPool);
    const cardBtn = el_(doc, "button", { type: "button", class: "sivaka-card", "data-act": "set-out", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "sivaka-cardlabel" }, card.label), stateSpan);
    const src = el_(doc, "p", { class: "sivaka-cardsrc", "data-cardsrc": card.id }, card.snippet,
      el_(doc, "cite", null, sourceCaption(card)));
    const unit = el_(doc, "div", { class: "sivaka-cardunit", "data-cardunit": card.id, "data-onboard": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const boardBtn = el_(doc, "button", { type: "button", class: "sivaka-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "sivaka-boardlabel" }, text.boardLabel),
    el_(doc, "span", { class: "sivaka-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "sivaka-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "sivaka-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, boardHost, srcsHost);
  const caption = el_(doc, "p", { class: "sivaka-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "sivaka-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "sivaka-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "sivaka-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "sivaka-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "sivaka-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.tried[id]) continue;
      const state = game.setOut[id] ? text.cardOnBoard : text.cardInPool;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), state)));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.front) {
      const lbl = labelOf(game.front);
      const base = game.front === PAST_CARD ? text.pastCaption(lbl) : text.placedCaption(lbl);
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.setOut : "";
      return base + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-setout-count", String(setOutCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const on = isSetOut(game, id);
      u.unit.setAttribute("data-onboard", on ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(on));
      u.stateSpan.textContent = on ? text.cardOnBoard : text.cardInPool;
    }
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    return { closingJustShown: done && wasHidden };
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

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function setOutCard(card) {
    act({ type: "SET_OUT", card }, text.alreadySetOut(labelOf(card)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible board button itself: hit-test its own bounding box.
  const overBoard = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = boardBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    boardBtn.classList.toggle("is-over", o);
    root.setAttribute("data-drag-over", o ? "1" : "");
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    d.btn.style.transform = "";
    setOver(false);
    root.setAttribute("data-dragging", "0");
  };
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function endDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    endDragListeners();
    clearDragVisual(d);
    if (!d.active) return; // a plain tap: the click handler sets the card out
    swallowClick = true;
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) setOutCard(d.card);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
  }
  function moveDrag(ev) {
    if (!drag) return;
    if (drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(overBoard(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the card's (lagging) rect mid-drag.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag && drag.kind === "pointer") moveDrag(ev); });
    add("pointerup", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag && drag.kind === "mouse") moveDrag(ev); });
    add("mouseup", (ev) => { if (drag && drag.kind === "mouse") endDrag(ev, false); });
  }
  function startDrag(cardId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of CARD_IDS) {
    const u = units.get(id);
    on(u.cardBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      setOutCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(boardBtn, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.boardHint);
    ctx.announce(text.boardHint);
  });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    const first = units.get(CARD_IDS[0]);
    if (first) first.cardBtn.focus();
  });

  applyCalm();
  update(ctx.getState());

  return {
    update(state) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
