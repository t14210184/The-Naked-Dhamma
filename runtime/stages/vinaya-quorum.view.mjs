// 幾個人可以決議 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: seat simple faceless figures on the mat one at a time. Pressing the next-figure
// button seats one figure; dragging that button onto the mat board (the visible board button
// itself, hit-tested by its own bounding box) dispatches exactly the same SEAT event.
// When the seated count equals a skeleton size (four, five, ten, twenty), the readout shows
// one row per witness with that witness's registry wording for the size, captioned with
// claim/evidence ID and field, marked （登錄摘要，非經文逐字）; rows are never merged, and
// between skeleton sizes no verdict row is shown. The mat and figures are a modern paper-cut
// illustration（現代改編／示意）with no facial features: not a reconstruction of any historical
// scene, and no identifiable face is drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-quorum.scene.mjs";
import { VINAYA_QUORUM_CSS } from "./vinaya-quorum.style.mjs";
import { MAX_SEATED, SIZES, allTried, figureCount, outcome, toneFor, triedCount } from "./vinaya-quorum.mjs";
import { h } from "../view2d/svg.mjs";
import { paperBackground } from "../view2d/paper.mjs";

const COUNT_WORDS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"];
const wordOf = (n) => COUNT_WORDS[n] || String(n);

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const sizeOf = (id) => scene.sizes.find((s) => s.id === id);
const labelOf = (id) => (sizeOf(id) ? sizeOf(id).label : id);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

// One simple faceless paper-cut figure: a robe shape and a plain head disc, with no facial
// features at all, so no identifiable face (and no Buddha figure) is drawn.
function figureSvg(doc) {
  const svg = h(doc, "svg", { viewBox: "0 0 24 36", role: "img", "aria-hidden": "true", focusable: "false" });
  svg.appendChild(h(doc, "path", { class: "vq-robe", d: "M5 34 L7 16 Q12 12 17 16 L19 34 Z" }));
  svg.appendChild(h(doc, "path", { d: "M8 19 Q12 23 16 19", fill: "none", stroke: "#5b3a1a", "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(h(doc, "circle", { class: "vq-head", cx: 12, cy: 9, r: 5 }));
  svg.appendChild(h(doc, "path", { class: "vq-hair", d: "M7 8 Q12 2 17 8 Q14 5 12 5 Q10 5 7 8 Z" }));
  return svg;
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-quorum" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-quorum", "data-vinaya-quorum": "1", "data-seated": "0", "data-outcome": "", "data-skeleton": "", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-quorum-style": "1" });
  style.textContent = VINAYA_QUORUM_CSS;
  const tag = el_(doc, "p", { class: "vinaya-quorum-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-quorum-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "vinaya-quorum-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "vinaya-quorum-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "vinaya-quorum-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const tokenState = el_(doc, "span", { class: "vinaya-quorum-tokenstate", "data-tokenstate": "1" }, text.tokenWaiting);
  const tokenFigure = el_(doc, "span", { class: "vinaya-quorum-tokenfigure", "aria-hidden": "true" }, figureSvg(doc));
  const seatBtn = el_(doc, "button", { type: "button", class: "vinaya-quorum-token", "data-act": "seat" },
    tokenFigure, el_(doc, "span", { class: "vinaya-quorum-tokenlabel" }, text.seatNext), tokenState);
  const tokenHost = el_(doc, "div", { class: "vinaya-quorum-tokenhost", role: "group", "aria-label": text.seatNext }, seatBtn);
  const seats = [];
  const seatsHost = el_(doc, "span", { class: "vinaya-quorum-seats", "data-seats": "1", "aria-hidden": "true" });
  for (let i = 0; i < MAX_SEATED; i++) {
    const seat = el_(doc, "span", { class: "vinaya-quorum-seat", "data-seat": String(i + 1), "data-filled": "0" }, figureSvg(doc));
    seats.push(seat);
    seatsHost.appendChild(seat);
  }
  const boardBtn = el_(doc, "button", { type: "button", class: "vinaya-quorum-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "vinaya-quorum-boardlabel" }, text.boardLabel),
    seatsHost,
    el_(doc, "span", { class: "vinaya-quorum-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "vinaya-quorum-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "vinaya-quorum-note", "data-drag-hint": "1" }, text.dragHint), tokenHost, boardHost);
  const caption = el_(doc, "p", { class: "vinaya-quorum-caption", "data-caption": "1" }, text.startCaption);
  const bUnseat = el_(doc, "button", { type: "button", "data-act": "unseat" }, text.unseat);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vinaya-quorum-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.unseat}、${text.reset}` }, bUnseat, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCurrent = el_(doc, "p", { "data-readout-current": "1", hidden: "" });
  const readoutBetween = el_(doc, "p", { "data-readout-between": "1", hidden: "" }, text.readoutBetween);
  const triedList = el_(doc, "ul", { "data-tried-list": "1", hidden: "" });
  const skeletonTitle = el_(doc, "h4", { "data-skeleton-title": "1", hidden: "" }, text.skeletonTitle);
  const skeletonList = el_(doc, "ul", { "data-skeleton-list": "1", hidden: "" });
  const readout = el_(doc, "section", { class: "vinaya-quorum-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutCurrent, readoutBetween, triedList, skeletonTitle, skeletonList,
    el_(doc, "p", { class: "vinaya-quorum-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-quorum-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-quorum-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading), el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-quorum-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => {
    root.setAttribute("data-calm", calm() ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const triedRows = [];
    for (const id of SIZES) {
      if (!game.tried[id]) continue;
      triedRows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), text.readoutTried)));
    }
    triedList.replaceChildren(...triedRows);
    triedList.hidden = triedRows.length === 0;
    const n = game.seated;
    const size = outcome(game);
    readoutEmpty.hidden = n > 0 || triedRows.length > 0;
    readoutCurrent.hidden = n === 0;
    readoutCurrent.textContent = n > 0 ? text.readoutCurrent(wordOf(n)) : "";
    readoutBetween.hidden = !(n > 0 && !size);
    skeletonTitle.hidden = !size;
    skeletonList.hidden = !size;
    const skeletonRows = [];
    if (size) {
      const entry = sizeOf(size);
      if (entry) {
        skeletonRows.push(el_(doc, "li", { "data-skeleton": "claim", "data-skeleton-size": size }, entry.claimSnippet,
          el_(doc, "cite", { class: "vinaya-quorum-skeletoncite" }, text.citeClaim(scene.claim, entry.claimField))));
        for (const w of entry.witnesses) {
          skeletonRows.push(el_(doc, "li", { "data-skeleton": w.witness, "data-witness": w.witness, "data-skeleton-size": size }, w.snippet,
            el_(doc, "cite", { class: "vinaya-quorum-skeletoncite" }, sourceCaption(w))));
        }
      }
    }
    skeletonList.replaceChildren(...skeletonRows);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    const n = game.seated;
    const size = outcome(game);
    if (n > 0) {
      const wentDown = prev !== null && n < prev.seated;
      const sound = ctx.audio && ctx.audio.enabled ? (wentDown ? text.sound.unseat : text.sound.seat) : "";
      const base = wentDown ? text.unseatedCaption(wordOf(n)) : text.seatedCaption(wordOf(n));
      if (size) return base + sound + text.skeletonCaption(labelOf(size)) + (allTried(game) ? text.allCaption : text.tryOther);
      if (n >= MAX_SEATED) return base + sound + text.fullCaption;
      return base + sound + text.betweenCaption;
    }
    if (triedCount(game) === 0) return prev && (prev.seated > 0 || triedCount(prev) > 0) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const n = figureCount(game);
    const size = outcome(game);
    root.setAttribute("data-seated", String(n));
    root.setAttribute("data-outcome", size || "");
    root.setAttribute("data-skeleton", size || "");
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    tokenState.textContent = n >= MAX_SEATED ? text.tokenFull : text.tokenWaiting;
    // Seat/unseat stay operable in every state (at the bounds they only announce why nothing
    // changed), so they must not carry aria-disabled: that state is treated as disabled for
    // clicking. Dim them with data-idle instead.
    seatBtn.setAttribute("data-idle", String(n >= MAX_SEATED));
    bUnseat.setAttribute("data-idle", String(n <= 0));
    seats.forEach((seat, i) => seat.setAttribute("data-filled", i < n ? "1" : "0"));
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
    if (game.seated !== prev.seated) {
      const tone = toneFor(game, game.seated > prev.seated ? "seat" : "unseat");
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
  function seatOne() {
    act({ type: "SEAT" }, text.alreadyFull);
  }

  let drag = null, dragOffs = [], swallowClick = false, swallowTimer = null, keyboardClickPending = false;
  // A drag-up swallow must only suppress the click that same drag generates. It is armed in
  // endDrag and cleared on any new press, on keydown, on focus change, when consumed by a
  // pointer click, and by a short timer backstop, so a drag released off seatBtn (no click
  // reaches seatBtn/boardBtn) or cancelled can never leave it stale to swallow a later
  // keyboard or pointer activation on another control.
  function clearSwallowClick() {
    swallowClick = false;
    if (swallowTimer !== null) { if (win) win.clearTimeout(swallowTimer); swallowTimer = null; }
  }
  function armSwallowClick() {
    clearSwallowClick();
    swallowClick = true;
    if (win && win.setTimeout) swallowTimer = win.setTimeout(() => { swallowClick = false; swallowTimer = null; }, 350);
  }
  function consumeSwallow(ev) {
    // A keyboard-made click (Enter/Space: keydown seen on this view, detail 0) never
    // consults the flag. A pointer click consumes a still-armed flag exactly once.
    const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
    keyboardClickPending = false;
    if (fromKeyboard) { clearSwallowClick(); return false; }
    if (swallowClick) { clearSwallowClick(); return true; }
    return false;
  }
  // The drop target is the visible mat board button itself: hit-test its own bounding box.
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
    d.btn.style.transform = "";
    void d.btn.offsetWidth;
    d.btn.classList.remove("is-dragging");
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
    if (!d.active) return; // a plain tap: the click handler seats the figure
    armSwallowClick();
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) seatOne();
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
  // pointer capture is unavailable or the pointer leaves the token's (lagging) rect mid-drag.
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
  function startDrag(ev, kind) {
    if (disposed || drag) return;
    clearSwallowClick(); // a fresh press supersedes any stale drag-up swallow
    drag = { kind, btn: seatBtn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { seatBtn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  on(seatBtn, "click", (ev) => {
    if (consumeSwallow(ev)) return;
    seatOne();
  });
  on(seatBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(ev, "pointer"); });
  on(seatBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(ev, "mouse"); });
  on(seatBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  on(boardBtn, "click", (ev) => {
    if (consumeSwallow(ev)) return;
    setCaption(text.boardHint);
    ctx.announce(text.boardHint);
  });
  // Any new press, keydown or focus change inside the view supersedes a stale drag-up
  // swallow, so a keyboard or pointer activation after a completed, cancelled or
  // off-target drag is never swallowed.
  on(root, "keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { keyboardClickPending = true; clearSwallowClick(); }
  });
  on(root, "focusin", () => clearSwallowClick());
  on(root, "pointerdown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(root, "mousedown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(bUnseat, "click", () => act({ type: "UNSEAT" }, text.nothingToUnseat));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    seatBtn.focus();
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
      root.remove();
    },
  };
}
