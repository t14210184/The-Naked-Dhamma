// 八張卡放在一起 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: place the eight factor cards together on one ring. Pressing a card sets it on the
// ring; dragging a card onto the ring (the visible ring button itself, hit-tested by its own
// bounding box) dispatches exactly the same PLACE event.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
// Above the panel sits the hand-made paper-cut stage (eightfold.art.mjs): cut-paper backdrop layers,
// a wooden table with a cotton mat, eight equal card tiles, cotton threads, and the empty ring loop.
// The stage is decorative and aria-hidden; it mirrors placed state onto the tiles in render() and
// never replaces the buttons, the readout, or the captions, which stay the visible source of state.
import scene, { extras, text } from "../../content/scenes/eightfold.scene.mjs";
import { EIGHTFOLD_CSS } from "./eightfold.style.mjs";
import { CARD_IDS, allTried, isPlaced, outcome, placedCount, toneFor, triedCount } from "./eightfold.mjs";
import { applyGame as applyArtGame, buildBackdrop, buildStageArt } from "./eightfold.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";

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
  const uid = "eightfold" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "eightfold", "data-eightfold": "1", "data-front": "", "data-outcome": "", "data-placed-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-eightfold-style": "1" });
  style.textContent = EIGHTFOLD_CSS;
  const tag = el_(doc, "p", { class: "eightfold-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "eightfold-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "eightfold-stage", "aria-hidden": "true", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel, CARD_IDS);
  stage.append(artBg, art.svg);
  const panelTitle = el_(doc, "p", { class: "eightfold-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "eightfold-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "eightfold-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "eightfold-cards", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the ring (still inside the panel, one block per card), so the
  // vertical span from any card to the ring stays one compact block at narrow widths.
  // Each card shows every shown witness reading for that factor, kept on its own witness.
  const srcsHost = el_(doc, "div", { class: "eightfold-srcs" });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "eightfold-cardstate", "data-cardstate": card.id }, text.cardInPool);
    const cardBtn = el_(doc, "button", { type: "button", class: "eightfold-card", "data-act": "place", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "eightfold-cardlabel" }, card.label),
      el_(doc, "span", { class: "eightfold-cardgloss" }, card.gloss),
      stateSpan);
    const readingBlocks = card.readings.map((r) =>
      el_(doc, "blockquote", { class: "eightfold-reading", "data-reading": r.witness, "data-field": r.field }, r.snippet,
        el_(doc, "cite", null, sourceCaption(r))));
    const readings = el_(doc, "div", { class: "eightfold-cardreadings", "data-cardreadings": card.id, "data-active": "" },
      el_(doc, "h4", null, card.label), ...readingBlocks);
    const unit = el_(doc, "div", { class: "eightfold-cardunit", "data-cardunit": card.id, "data-onboard": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan, readings });
    cardsHost.appendChild(unit);
    srcsHost.appendChild(readings);
  }
  const ringBtn = el_(doc, "button", { type: "button", class: "eightfold-ring", "data-act": "ring", "data-ring": "1" },
    el_(doc, "span", { class: "eightfold-ringlabel" }, text.ringLabel),
    el_(doc, "span", { class: "eightfold-ringsub" }, text.ringSub));
  const ringHost = el_(doc, "div", { class: "eightfold-ringhost", role: "group", "aria-label": text.ringLabel }, ringBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "eightfold-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, ringHost, srcsHost);
  const caption = el_(doc, "p", { class: "eightfold-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "eightfold-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "eightfold-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "eightfold-note" }, text.readoutNote));

  const bSeeClosing = el_(doc, "button", { type: "button", "data-act": "see-closing", hidden: "" }, text.seeClosing);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "eightfold-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "eightfold-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, panel, caption, actions, readout, bSeeClosing, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class/object, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  let disposed = false;
  // Paper-cut parallax across the backdrop planes plus the far/mid depth layers only; the
  // tiles, threads, and ring loop stay fixed so the state echo never drifts from the buttons.
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.45 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.tried[id]) continue;
      const state = game.placed[id] ? text.cardOnRing : text.cardInPool;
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
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.place : "";
      return text.placedCaption(lbl) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-placed-count", String(placedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const on = isPlaced(game, id);
      u.unit.setAttribute("data-onboard", on ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(on));
      u.stateSpan.textContent = on ? text.cardOnRing : text.cardInPool;
      // Tie the per-card witness readings to the active (most recently placed, still on the
      // ring) card: its readings block is highlighted in the list below the ring (audit-06).
      if (u.readings) u.readings.setAttribute("data-active", game.front === id ? "1" : "");
    }
    // Mirror the same state onto the decorative stage tiles and threads (state stays in the buttons).
    applyArtGame(art.tiles, game);
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    bSeeClosing.hidden = !done;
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
    let msg = messageFor(prev, game);
    if (closingJustShown) msg += `可以按「${text.seeClosing}」看收束。`;
    setCaption(msg);
    ctx.announce(msg);
    if (game.front && game.front !== prev.front) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    // Completion must not jump focus away from the activated control (audit-06). Focus moves
    // to the closing heading only when the user activates bSeeClosing, or when focus would
    // otherwise be lost (nowhere / body), in which case it lands on bSeeClosing instead.
    if (closingJustShown) {
      const ae = doc.activeElement;
      if (!ae || ae === doc.body || ae === html || !ae.isConnected) bSeeClosing.focus();
    }
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function placeCard(card) {
    act({ type: "PLACE", card }, text.alreadyPlaced(labelOf(card)));
  }

  let drag = null, dragOffs = [], swallowClick = false, swallowTimer = null, keyboardClickPending = false;
  // A drag-up swallow must only suppress the click that the same drag generates. It is armed in
  // endDrag and cleared on any new press, on keydown, on focus change, when consumed by a
  // pointer click, and by a short timer as a backstop, so it can never stay stale and swallow a
  // later keyboard (Enter/Space) or pointer activation on another control (audit-06).
  function clearSwallowClick() {
    swallowClick = false;
    if (swallowTimer !== null) { if (win) win.clearTimeout(swallowTimer); swallowTimer = null; }
  }
  function armSwallowClick() {
    clearSwallowClick();
    swallowClick = true;
    if (win && win.setTimeout) swallowTimer = win.setTimeout(() => { swallowClick = false; swallowTimer = null; }, 350);
  }
  // The drop target is the visible ring button itself: hit-test its own bounding box.
  const overRing = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = ringBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    ringBtn.classList.toggle("is-over", o);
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
    if (!d.active) return; // a plain tap: the click handler places the card
    armSwallowClick();
    if (cancelled) return;
    if (overRing(ev.clientX, ev.clientY)) placeCard(d.card);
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
    setOver(overRing(ev.clientX, ev.clientY));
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
    clearSwallowClick(); // a fresh press supersedes any stale drag-up swallow
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of CARD_IDS) {
    const u = units.get(id);
    on(u.cardBtn, "click", (ev) => {
      // Keyboard Enter/Space never consults the swallow flag: a keydown-made click
      // (keyboardClickPending, detail 0) proceeds and clears it. A pointer click consumes
      // a still-armed flag exactly once.
      const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
      keyboardClickPending = false;
      if (fromKeyboard) clearSwallowClick();
      else if (swallowClick) { clearSwallowClick(); return; }
      placeCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(ringBtn, "click", (ev) => {
    const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
    keyboardClickPending = false;
    if (fromKeyboard) clearSwallowClick();
    else if (swallowClick) { clearSwallowClick(); return; }
    setCaption(text.ringHint);
    ctx.announce(text.ringHint);
  });
  // Any new press, keydown or focus change inside the view supersedes a stale drag-up swallow,
  // so a keyboard or pointer activation after a completed/cancelled drag is never swallowed.
  on(root, "keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { keyboardClickPending = true; clearSwallowClick(); }
  });
  on(root, "focusin", () => clearSwallowClick());
  on(root, "pointerdown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(root, "mousedown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(bSeeClosing, "click", () => { closeHead.focus(); });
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
      clearSwallowClick();
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
