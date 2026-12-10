// 五類觀察窗 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: open an observation window on one aggregate tile at a time. Pressing a tile
// button opens its window; dragging a tile onto the window (the visible window button
// itself, hit-tested by its own bounding box) dispatches exactly the same OPEN event.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
// Above the panel, a decorative paper-cut/clay/wood miniature of the same modern model (wooden
// board, five blank tile slabs, one timber window) mirrors the open window: aria-hidden, carrying
// no text of its own, so all state stays in the real buttons, captions, and lists below it.
import scene, { extras, text } from "../../content/scenes/anatta.scene.mjs";
import { ANATTA_CSS } from "./anatta.style.mjs";
import { AGGREGATE_IDS, allViewed, isViewed, outcome, toneFor, viewedCount } from "./anatta.mjs";
import { buildBackdrop, buildStageArt, miniDelta } from "./anatta.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const aggOf = (id) => scene.aggregates.find((a) => a.id === id);
const labelOf = (id) => (aggOf(id) ? aggOf(id).label : id);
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
  const uid = "anatta" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "anatta", "data-anatta": "1", "data-front": "", "data-outcome": "", "data-viewed-count": "0", "data-all-viewed": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-anatta-style": "1" });
  style.textContent = ANATTA_CSS;
  const tag = el_(doc, "p", { class: "anatta-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "anatta-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "anatta-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette);
  stage.append(artBg, art.svg);
  const panelTitle = el_(doc, "p", { class: "anatta-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "anatta-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "anatta-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const tilesHost = el_(doc, "div", { class: "anatta-tiles", role: "group", "aria-label": text.tilesLabel });
  const units = new Map();
  for (const agg of scene.aggregates) {
    const stateSpan = el_(doc, "span", { class: "anatta-tilestate", "data-tilestate": agg.id }, text.tileClosed);
    const tileBtn = el_(doc, "button", { type: "button", class: "anatta-tile", "data-act": "open", "data-aggregate": agg.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "anatta-tilelabel" }, agg.label), stateSpan);
    const unit = el_(doc, "div", { class: "anatta-tileunit", "data-tileunit": agg.id, "data-onwindow": "" }, tileBtn);
    units.set(agg.id, { unit, tileBtn, stateSpan });
    tilesHost.appendChild(unit);
  }
  const windowBtn = el_(doc, "button", { type: "button", class: "anatta-windowbtn", "data-act": "window", "data-window": "1" },
    el_(doc, "span", { class: "anatta-windowlabel" }, text.windowLabel),
    el_(doc, "span", { class: "anatta-windowsub" }, text.windowSub));
  const windowHost = el_(doc, "div", { class: "anatta-windowhost", role: "group", "aria-label": text.windowLabel }, windowBtn);
  // One window block per aggregate, built once and shown only while that tile is in front.
  // Inside a block the claim summary and each witness summary stay in their own blockquote,
  // captioned with the claim/evidence ID and the registry field; readings are never merged.
  const windowsHost = el_(doc, "div", { class: "anatta-windows" });
  const windowEmpty = el_(doc, "p", { class: "anatta-windowempty", "data-window-empty": "1" }, text.windowEmpty);
  windowsHost.appendChild(windowEmpty);
  const blocks = new Map();
  for (const agg of scene.aggregates) {
    const kids = [
      el_(doc, "h4", null, text.windowHeading(agg.label)),
      el_(doc, "blockquote", { "data-window-claim": agg.id, "data-quote": "claim", "data-field": agg.field }, agg.snippet,
        el_(doc, "cite", null, sourceCaption(agg))),
    ];
    for (const q of agg.witnessQuotes || []) {
      kids.push(el_(doc, "blockquote", { "data-window-quote": q.witness, "data-quote": q.witness, "data-field": q.field }, q.snippet,
        el_(doc, "cite", null, sourceCaption(q))));
    }
    kids.push(el_(doc, "p", { class: "anatta-note" }, text.windowNote));
    const block = el_(doc, "div", { class: "anatta-windowblock", "data-windowblock": agg.id, hidden: "" }, ...kids);
    blocks.set(agg.id, block);
    windowsHost.appendChild(block);
  }
  panel.append(panelTitle, el_(doc, "p", { class: "anatta-note", "data-drag-hint": "1" }, text.dragHint), tilesHost, windowHost, windowsHost);
  const caption = el_(doc, "p", { class: "anatta-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "anatta-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "anatta-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "anatta-note" }, text.readoutNote));

  const bSeeClosing = el_(doc, "button", { type: "button", "data-act": "see-closing", hidden: "" }, text.seeClosing);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness, "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "anatta-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "anatta-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, panel, caption, actions, readout, bSeeClosing, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  let disposed = false;

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="paper-back"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="wood-planks"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="clay-ledge"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="cotton-runner"]'), depth: 0.55 },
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

  const tileStateOf = (game, id) => (game.front === id ? text.tileOpen : isViewed(game, id) ? text.tileSeen : text.tileClosed);

  function renderReadout(game) {
    const rows = [];
    for (const id of AGGREGATE_IDS) {
      if (!game.viewed[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), tileStateOf(game, id))));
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
      const base = prev && prev.viewed[game.front] ? text.reopenedCaption(lbl) : text.openedCaption(lbl);
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.open : "";
      return base + sound + (allViewed(game) ? text.allCaption : text.tryOther);
    }
    if (viewedCount(game) === 0) return prev && viewedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  // The miniature slabs mirror the real tiles: the slab in front slides into the window.
  function placeMinis(front) {
    for (const m of art.minis) {
      const d = front === m.id ? miniDelta(m) : { dx: 0, dy: 0 };
      put(m.node, `translate(${d.dx}px,${d.dy}px)`);
    }
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    placeMinis(game.front);
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-viewed-count", String(viewedCount(game)));
    root.setAttribute("data-all-viewed", allViewed(game) ? "1" : "0");
    for (const id of AGGREGATE_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const onWin = game.front === id;
      u.unit.setAttribute("data-onwindow", onWin ? "1" : "");
      u.tileBtn.setAttribute("aria-pressed", String(onWin));
      u.stateSpan.textContent = tileStateOf(game, id);
      const block = blocks.get(id);
      if (block) block.hidden = !onWin;
    }
    windowEmpty.hidden = !!game.front;
    // Retry stays operable in every state (with no window open it only announces why there is
    // nothing to close), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allViewed(game);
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
  function openTile(agg) {
    act({ type: "OPEN", aggregate: agg }, text.alreadyOpen(labelOf(agg)));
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
  // The drop target is the visible window button itself: hit-test its own bounding box.
  const overWindow = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = windowBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    windowBtn.classList.toggle("is-over", o);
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
    if (!d.active) return; // a plain tap: the click handler opens the window
    armSwallowClick();
    if (cancelled) return;
    if (overWindow(ev.clientX, ev.clientY)) openTile(d.aggregate);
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
    setOver(overWindow(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the tile's (lagging) rect mid-drag.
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
  function startDrag(aggId, btn, ev, kind) {
    if (disposed || drag) return;
    clearSwallowClick(); // a fresh press supersedes any stale drag-up swallow
    drag = { kind, aggregate: aggId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of AGGREGATE_IDS) {
    const u = units.get(id);
    on(u.tileBtn, "click", (ev) => {
      // Keyboard Enter/Space never consults the swallow flag: a keydown-made click
      // (keyboardClickPending, detail 0) proceeds and clears it. A pointer click consumes
      // a still-armed flag exactly once.
      const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
      keyboardClickPending = false;
      if (fromKeyboard) clearSwallowClick();
      else if (swallowClick) { clearSwallowClick(); return; }
      openTile(id);
    });
    on(u.tileBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tileBtn, ev, "pointer"); });
    on(u.tileBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.tileBtn, ev, "mouse"); });
    on(u.tileBtn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
  }
  on(windowBtn, "click", (ev) => {
    const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
    keyboardClickPending = false;
    if (fromKeyboard) clearSwallowClick();
    else if (swallowClick) { clearSwallowClick(); return; }
    setCaption(text.windowHint);
    ctx.announce(text.windowHint);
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
    const first = units.get(AGGREGATE_IDS[0]);
    if (first) first.tileBtn.focus();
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
