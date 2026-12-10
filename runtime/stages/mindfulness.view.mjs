// 身受心法 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: turn a foundation card. Pressing a card button turns it; dragging a card onto the
// reading panel (the visible panel element itself, hit-tested by its own bounding box)
// dispatches exactly the same TURN event, so the buttons are a full tap/keyboard alternative.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene,
// and it claims no meditative attainment. Per-card source notes sit below the reading panel
// (like sivaka), so turning a card never pushes the panel down and the card-to-panel span stays compact.
import scene, { extras, text } from "../../content/scenes/mindfulness.scene.mjs";
import { MINDFULNESS_CSS } from "./mindfulness.style.mjs";
import { CARD_IDS, allTurned, isTurned, outcome, toneFor, turnedCount } from "./mindfulness.mjs";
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
  const uid = "mindfulness" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "mindfulness", "data-mindfulness": "1", "data-front": "", "data-outcome": "", "data-turned-count": "0", "data-all-turned": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-mindfulness-style": "1" });
  style.textContent = MINDFULNESS_CSS;
  const tag = el_(doc, "p", { class: "mindfulness-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "mindfulness-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "mindfulness-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "mindfulness-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "mindfulness-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "mindfulness-cards", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the reading panel (still inside the panel, one <p> per card), so the
  // vertical span from any card to the panel stays one compact block and turning a card cannot
  // push the panel (the drop target) down.
  const srcsHost = el_(doc, "div", { class: "mindfulness-srcs" });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "mindfulness-cardstate", "data-cardstate": card.id }, text.cardUnopened);
    const cardBtn = el_(doc, "button", { type: "button", class: "mindfulness-card", "data-act": "turn", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "mindfulness-cardlabel" }, card.label), stateSpan);
    const src = el_(doc, "p", { class: "mindfulness-cardsrc", "data-cardsrc": card.id, hidden: "" }, card.snippet,
      el_(doc, "cite", null, sourceCaption(card)));
    const unit = el_(doc, "div", { class: "mindfulness-cardunit", "data-cardunit": card.id, "data-faceup": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan, src });
    cardsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const readLabel = el_(doc, "p", { class: "mindfulness-readlabel" }, text.readLabel);
  const readEmpty = el_(doc, "p", { class: "mindfulness-readempty", "data-read-empty": "1" }, text.readEmpty);
  const readText = el_(doc, "p", { "data-read-text": "1" });
  const readCite = el_(doc, "cite", { "data-read-cite": "1" });
  const readBody = el_(doc, "div", { "data-read-body": "1", hidden: "" }, readText, readCite);
  const readpanel = el_(doc, "div", { class: "mindfulness-readpanel", "data-readpanel": "1", "data-act-panel": "read" }, readLabel, readEmpty, readBody);
  const readHost = el_(doc, "div", { class: "mindfulness-readhost", role: "group", "aria-label": text.readLabel }, readpanel);
  panel.append(panelTitle, el_(doc, "p", { class: "mindfulness-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, readHost, srcsHost);
  const caption = el_(doc, "p", { class: "mindfulness-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "mindfulness-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "mindfulness-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "mindfulness-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "mindfulness-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "mindfulness-note" }, text.saidNote), ...said,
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

  function stateText(game, id) {
    if (game.front === id) return text.cardReading;
    return isTurned(game, id) ? text.cardSeen : text.cardUnopened;
  }

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.turned[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), stateText(game, id))));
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
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.turn : "";
      return text.turnedCaption(labelOf(game.front)) + sound + (allTurned(game) ? text.allCaption : text.tryOther);
    }
    if (turnedCount(game) === 0) return prev && turnedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-turned-count", String(turnedCount(game)));
    root.setAttribute("data-all-turned", allTurned(game) ? "1" : "0");
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const faceup = game.front === id;
      u.unit.setAttribute("data-faceup", faceup ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(faceup));
      u.stateSpan.textContent = stateText(game, id);
      u.src.hidden = !faceup;
    }
    if (game.front) {
      const card = cardOf(game.front);
      readText.textContent = card ? card.snippet : "";
      readCite.textContent = card ? sourceCaption(card) : "";
    }
    readEmpty.hidden = !!game.front;
    readBody.hidden = !game.front;
    // Retry stays operable in every state (with nothing face-up it only announces why there
    // is nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTurned(game);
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
  function turnCard(card) {
    act({ type: "TURN", card }, text.alreadyTurned(labelOf(card)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible reading panel itself: hit-test its own bounding box.
  const overPanel = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = readpanel.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    readpanel.classList.toggle("is-over", o);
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
    if (!d.active) return; // a plain tap: the click handler turns the card
    swallowClick = true;
    if (cancelled) return;
    if (overPanel(ev.clientX, ev.clientY)) turnCard(d.card);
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
    setOver(overPanel(ev.clientX, ev.clientY));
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
      turnCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(readpanel, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.readHint);
    ctx.announce(text.readHint);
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
