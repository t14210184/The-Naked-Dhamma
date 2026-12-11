// 布薩的人數骨架 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: set out one group of simple faceless figures (one, two, three or four) on the seats.
// Pressing a token button sets that group out; dragging a token onto the seat board (the visible
// board button itself, hit-tested by its own bounding box) dispatches exactly the same SET_OUT event.
// Below the board, one row per witness shows that witness's registry skeleton wording for the
// current size, captioned with claim/evidence ID and field, marked （登錄摘要，非經文逐字）; rows are
// never merged. The figures are a modern paper-cut illustration（現代改編／示意）with no facial
// features: not a reconstruction of any historical scene, and no identifiable face is drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-uposatha.scene.mjs";
import { VINAYA_UPOSATHA_CSS } from "./vinaya-uposatha.style.mjs";
import { SIZES, allTried, figureCount, outcome, toneFor, triedCount } from "./vinaya-uposatha.mjs";
import { h } from "../view2d/svg.mjs";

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
  svg.appendChild(h(doc, "path", { class: "vu-robe", d: "M5 34 L7 16 Q12 12 17 16 L19 34 Z" }));
  svg.appendChild(h(doc, "path", { d: "M8 19 Q12 23 16 19", fill: "none", stroke: "#5b3a1a", "stroke-width": "1.6", "stroke-linecap": "round" }));
  svg.appendChild(h(doc, "circle", { class: "vu-head", cx: 12, cy: 9, r: 5 }));
  svg.appendChild(h(doc, "path", { class: "vu-hair", d: "M7 8 Q12 2 17 8 Q14 5 12 5 Q10 5 7 8 Z" }));
  return svg;
}
function figuresOf(doc, count) {
  const span = el_(doc, "span", { class: "vinaya-uposatha-tokenfigures", "aria-hidden": "true" });
  for (let i = 0; i < count; i++) span.appendChild(figureSvg(doc));
  return span;
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-uposatha" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-uposatha", "data-vinaya-uposatha": "1", "data-front": "", "data-outcome": "", "data-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-uposatha-style": "1" });
  style.textContent = VINAYA_UPOSATHA_CSS;
  const tag = el_(doc, "p", { class: "vinaya-uposatha-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-uposatha-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "vinaya-uposatha-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "vinaya-uposatha-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "vinaya-uposatha-panel", "aria-label": text.panelLabel });
  const tokensHost = el_(doc, "div", { class: "vinaya-uposatha-tokens", role: "group", "aria-label": text.tokensLabel });
  // Source notes live below the board (still inside the panel, one <p> per size), so the
  // vertical span from any token to the board stays one compact block at narrow widths.
  const srcsHost = el_(doc, "div", { class: "vinaya-uposatha-srcs" });
  const units = new Map();
  for (const size of scene.sizes) {
    const stateSpan = el_(doc, "span", { class: "vinaya-uposatha-tokenstate", "data-tokenstate": size.id }, text.tokenWaiting);
    const tokenBtn = el_(doc, "button", { type: "button", class: "vinaya-uposatha-token", "data-act": "set-out", "data-size": size.id, "aria-pressed": "false" },
      figuresOf(doc, size.count),
      el_(doc, "span", { class: "vinaya-uposatha-tokenlabel" }, size.label), stateSpan);
    const src = el_(doc, "p", { class: "vinaya-uposatha-sizesrc", "data-sizesrc": size.id }, size.claimSnippet,
      el_(doc, "cite", null, text.citeClaim(scene.claim, size.claimField)));
    const unit = el_(doc, "div", { class: "vinaya-uposatha-tokenunit", "data-sizeunit": size.id, "data-onboard": "" }, tokenBtn);
    units.set(size.id, { unit, tokenBtn, stateSpan });
    tokensHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const seats = [];
  const seatsHost = el_(doc, "span", { class: "vinaya-uposatha-seats", "data-seats": "1", "aria-hidden": "true" });
  for (let i = 0; i < 4; i++) {
    const seat = el_(doc, "span", { class: "vinaya-uposatha-seat", "data-seat": String(i + 1), "data-filled": "0" }, figureSvg(doc));
    seats.push(seat);
    seatsHost.appendChild(seat);
  }
  const boardBtn = el_(doc, "button", { type: "button", class: "vinaya-uposatha-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "vinaya-uposatha-boardlabel" }, text.boardLabel),
    seatsHost,
    el_(doc, "span", { class: "vinaya-uposatha-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "vinaya-uposatha-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "vinaya-uposatha-note", "data-drag-hint": "1" }, text.dragHint), tokensHost, boardHost, srcsHost);
  const caption = el_(doc, "p", { class: "vinaya-uposatha-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vinaya-uposatha-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCurrent = el_(doc, "p", { "data-readout-current": "1", hidden: "" });
  const triedList = el_(doc, "ul", { "data-tried-list": "1", hidden: "" });
  const skeletonTitle = el_(doc, "h4", { "data-skeleton-title": "1", hidden: "" }, text.skeletonTitle);
  const skeletonList = el_(doc, "ul", { "data-skeleton-list": "1", hidden: "" });
  const readout = el_(doc, "section", { class: "vinaya-uposatha-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutCurrent, triedList, skeletonTitle, skeletonList,
    el_(doc, "p", { class: "vinaya-uposatha-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-uposatha-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-uposatha-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-uposatha-note" }, text.soundNote),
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
    const triedRows = [];
    for (const id of SIZES) {
      if (!game.tried[id]) continue;
      triedRows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), text.readoutTried)));
    }
    triedList.replaceChildren(...triedRows);
    readoutEmpty.hidden = triedRows.length > 0;
    triedList.hidden = triedRows.length === 0;
    const front = game.front;
    readoutCurrent.hidden = !front;
    readoutCurrent.textContent = front ? text.readoutCurrent(labelOf(front)) : "";
    skeletonTitle.hidden = !front;
    skeletonList.hidden = !front;
    const skeletonRows = [];
    if (front) {
      const size = sizeOf(front);
      if (size) {
        skeletonRows.push(el_(doc, "li", { "data-skeleton": "claim", "data-skeleton-size": front }, size.claimSnippet,
          el_(doc, "cite", { class: "vinaya-uposatha-skeletoncite" }, text.citeClaim(scene.claim, size.claimField))));
        for (const w of size.witnesses) {
          skeletonRows.push(el_(doc, "li", { "data-skeleton": w.witness, "data-witness": w.witness, "data-skeleton-size": front }, w.snippet,
            el_(doc, "cite", { class: "vinaya-uposatha-skeletoncite" }, sourceCaption(w))));
        }
      }
    }
    skeletonList.replaceChildren(...skeletonRows);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function messageFor(prev, game) {
    if (game.front) {
      const lbl = labelOf(game.front);
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.setOut : "";
      return text.placedCaption(lbl) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-count", String(figureCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const id of SIZES) {
      const u = units.get(id);
      if (!u) continue;
      const onBoard = game.front === id;
      u.unit.setAttribute("data-onboard", onBoard ? "1" : "");
      u.tokenBtn.setAttribute("aria-pressed", String(onBoard));
      u.stateSpan.textContent = onBoard ? text.tokenOnBoard : text.tokenWaiting;
    }
    const n = figureCount(game);
    seats.forEach((seat, i) => seat.setAttribute("data-filled", i < n ? "1" : "0"));
    // Retry stays operable in every state (with nothing set out it only announces why there is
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
  function setOutSize(size) {
    act({ type: "SET_OUT", size }, text.alreadySetOut(labelOf(size)));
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
    // Clear transform while .is-dragging (transition: none) is still active so the token
    // snaps straight back to its tray slot instead of animating back across the board
    // (the return transition left the dragged token underneath the board rect after drop).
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
    if (!d.active) return; // a plain tap: the click handler sets the group out
    swallowClick = true;
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) setOutSize(d.size);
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
  function startDrag(sizeId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, size: sizeId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of SIZES) {
    const u = units.get(id);
    on(u.tokenBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      setOutSize(id);
    });
    on(u.tokenBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tokenBtn, ev, "pointer"); });
    on(u.tokenBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tokenBtn, ev, "mouse"); });
    on(u.tokenBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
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
    const first = units.get(SIZES[0]);
    if (first) first.tokenBtn.focus();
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
