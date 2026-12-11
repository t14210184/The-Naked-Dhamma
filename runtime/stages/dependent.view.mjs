// 緣起十二支 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: link the condition cards in the listed order. Pressing a card button links it;
// dragging a card onto the board (the visible board button itself, hit-tested by its own
// bounding box) dispatches exactly the same LINK event. Taking the first link away dispatches
// UNLINK and reveals the cessation wording recorded in the registry.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/dependent.scene.mjs";
import { DEPENDENT_CSS } from "./dependent.style.mjs";
import { CARD_IDS, TAKEN_CARD, allLinked, expectedCard, isDone, isLinked, linkedCount, outcome, toneFor, triedCount } from "./dependent.mjs";
import { applyGame, buildBackdrop, buildStageArt } from "./dependent.art.mjs";
import { createParallax, paperBackground } from "../view2d/paper.mjs";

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
  const uid = "dependent" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "dependent", "data-dependent": "1", "data-front": "", "data-outcome": "", "data-linked-count": "0", "data-tried-count": "0", "data-ceased": "0", "data-done": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-dependent-style": "1" });
  style.textContent = DEPENDENT_CSS;
  const tag = el_(doc, "p", { class: "dependent-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "dependent-invite" }, scene.invite);
  // Decorative paper-cut stage above the panel: a simplified illustration of the board and the
  // linked row of tags (現代改編／示意模型). aria-hidden throughout — the cards and board buttons
  // below carry every label and state, so the art never hides or replaces state.
  const stage = el_(doc, "div", { class: "dependent-stage", "data-art-stage": "1", style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid);
  stage.append(artBg, art.svg);
  const panelTitle = el_(doc, "p", { class: "dependent-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "dependent-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "dependent-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const cardsHost = el_(doc, "div", { class: "dependent-cards", role: "group", "aria-label": text.cardsLabel });
  // Source notes live below the board (still inside the panel, one <p> per card), so the
  // vertical span from any card to the board stays one compact block at narrow widths.
  const srcsHost = el_(doc, "div", { class: "dependent-srcs" });
  const units = new Map();
  for (const card of scene.cards) {
    const stateSpan = el_(doc, "span", { class: "dependent-cardstate", "data-cardstate": card.id }, text.cardInPool);
    const cardBtn = el_(doc, "button", { type: "button", class: "dependent-card", "data-act": "link", "data-card": card.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "dependent-cardlabel" }, card.label), stateSpan);
    const src = el_(doc, "p", { class: "dependent-cardsrc", "data-cardsrc": card.id }, card.snippet,
      el_(doc, "cite", null, sourceCaption(card)));
    const unit = el_(doc, "div", { class: "dependent-cardunit", "data-cardunit": card.id, "data-linked": "" }, cardBtn);
    units.set(card.id, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const chainSpan = el_(doc, "span", { class: "dependent-chain", "data-chain": "1", "aria-hidden": "true" }, text.chainEmpty);
  const boardBtn = el_(doc, "button", { type: "button", class: "dependent-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "dependent-boardlabel" }, text.boardLabel),
    el_(doc, "span", { class: "dependent-boardsub" }, text.boardSub),
    chainSpan);
  const boardHost = el_(doc, "div", { class: "dependent-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "dependent-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, boardHost, srcsHost);
  const caption = el_(doc, "p", { class: "dependent-caption", "data-caption": "1" }, text.startCaption);
  const bUnlink = el_(doc, "button", { type: "button", "data-act": "unlink" }, text.unlink);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "dependent-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.unlink}、${text.reset}` }, bUnlink, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const ceaseBlock = el_(doc, "div", { class: "dependent-cease", "data-cease-block": "1", hidden: "" },
    el_(doc, "h4", null, text.ceaseHeading),
    el_(doc, "blockquote", { "data-cease-quote": "1" }, extras.ceaseCard.snippet,
      el_(doc, "cite", null, text.citeClaim(scene.claim, extras.ceaseCard.field))));
  const readout = el_(doc, "section", { class: "dependent-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, ceaseBlock,
    el_(doc, "p", { class: "dependent-note" }, text.readoutNote));

  const bSeeClosing = el_(doc, "button", { type: "button", "data-act": "see-closing", hidden: "" }, text.seeClosing);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "dependent-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "dependent-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, panel, caption, actions, readout, bSeeClosing, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  let disposed = false;
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.3 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="floor-front"]'), depth: 0.55 },
    { el: art.board, depth: 0.5 },
    { el: art.bench, depth: 0.68 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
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

  const cardStateText = (game, id) =>
    isLinked(game, id) ? text.cardLinked : game.ceased && id === TAKEN_CARD ? text.cardTakenAway : text.cardInPool;

  function chainText(game) {
    const parts = [];
    if (game.ceased) parts.push(text.takenPrefix(labelOf(TAKEN_CARD)));
    for (const id of CARD_IDS) if (game.linked[id]) parts.push(labelOf(id));
    return parts.length > 0 ? parts.join(" → ") : text.chainEmpty;
  }

  function renderReadout(game) {
    const rows = [];
    for (const id of CARD_IDS) {
      if (!game.tried[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), cardStateText(game, id))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    ceaseBlock.hidden = !game.ceased;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.ceased) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.unlink : "";
      return text.ceasedCaption + sound;
    }
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.link : "";
      if (allLinked(game)) return text.linkedCaption(labelOf(game.front)) + sound + text.completeCaption;
      const next = expectedCard(game);
      return text.linkedCaption(labelOf(game.front)) + sound + (next ? text.tryNext(labelOf(next)) : "");
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.startCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-linked-count", String(linkedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-ceased", game.ceased ? "1" : "0");
    root.setAttribute("data-done", isDone(game) ? "1" : "0");
    for (const id of CARD_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const on = isLinked(game, id);
      u.unit.setAttribute("data-linked", on ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(on));
      u.stateSpan.textContent = cardStateText(game, id);
    }
    chainSpan.textContent = chainText(game);
    applyGame(art.svg, game); // decorative mirror only: tags/cord follow the linked state
    // The take-away button stays operable in every state (pressing it early only announces
    // why), so it must not carry aria-disabled: that state is treated as disabled for clicking.
    // Dim it with data-idle instead.
    bUnlink.setAttribute("data-idle", String(!allLinked(game) || game.ceased));
    renderReadout(game);
    const done = isDone(game);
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
    if (game.front !== prev.front || game.ceased !== prev.ceased) {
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
  function linkCard(card) {
    const before = ctx.getState().game;
    ctx.dispatch({ type: "LINK", card });
    if (ctx.getState().game === before) {
      const expected = expectedCard(before);
      let msg;
      if (isLinked(before, card)) {
        msg = expected ? text.alreadyLinked(labelOf(card), labelOf(expected)) : text.alreadyComplete(labelOf(card));
      } else {
        msg = text.notYet(labelOf(card), labelOf(expected || card));
      }
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  function takeAway() {
    const before = ctx.getState().game;
    ctx.dispatch({ type: "UNLINK" });
    if (ctx.getState().game === before) {
      const msg = before.ceased
        ? text.alreadyTaken(labelOf(TAKEN_CARD))
        : text.nothingToUnlink(labelOf(expectedCard(before) || TAKEN_CARD));
      setCaption(msg);
      ctx.announce(msg);
    }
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
    if (!d.active) return; // a plain tap: the click handler links the card
    armSwallowClick();
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) linkCard(d.card);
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
      linkCard(id);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(boardBtn, "click", (ev) => {
    const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
    keyboardClickPending = false;
    if (fromKeyboard) clearSwallowClick();
    else if (swallowClick) { clearSwallowClick(); return; }
    setCaption(text.boardHint);
    ctx.announce(text.boardHint);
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
  on(bUnlink, "click", () => takeAway());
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
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
