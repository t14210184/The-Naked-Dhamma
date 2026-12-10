// 意向 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: open, one at a time, the five points. Pressing a point button opens that
// point; dragging a point button onto the board (the visible board button itself,
// hit-tested by its own bounding box) dispatches exactly the same OPEN event, so the
// buttons are a full tap/keyboard alternative to dragging.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/intention.scene.mjs";
import { INTENTION_CSS } from "./intention.style.mjs";
import { POINT_IDS, allOpened, isOpened, openedCount, outcome, toneFor } from "./intention.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const pointOf = (id) => scene.points.find((p) => p.id === id);
const labelOf = (id) => (pointOf(id) ? pointOf(id).label : id);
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
  const uid = "intention" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "intention", "data-intention": "1", "data-front": "", "data-outcome": "", "data-opened-count": "0", "data-all-opened": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-intention-style": "1" });
  style.textContent = INTENTION_CSS;
  const tag = el_(doc, "p", { class: "intention-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "intention-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "intention-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "intention-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "intention-panel", "aria-label": text.panelLabel });
  const pointsHost = el_(doc, "div", { class: "intention-points", role: "group", "aria-label": text.cardsLabel });
  // The open point's registry text sits below the board. Only the point open in front is
  // shown; every other point's text stays hidden until that point is opened.
  const srcsHost = el_(doc, "div", { class: "intention-srcs" });
  const nothingOpen = el_(doc, "p", { class: "intention-nothingopen", "data-nothing-open": "1" }, text.nothingOpen);
  srcsHost.appendChild(nothingOpen);
  const units = new Map();
  for (const point of scene.points) {
    const stateSpan = el_(doc, "span", { class: "intention-pointstate", "data-pointstate": point.id }, text.pointNotOpened);
    const pointBtn = el_(doc, "button", { type: "button", class: "intention-point", "data-act": "open", "data-point": point.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "intention-pointlabel" }, point.label), stateSpan);
    const src = el_(doc, "blockquote", { class: "intention-pointsrc", "data-pointsrc": point.id, hidden: "" }, point.snippet,
      el_(doc, "cite", null, sourceCaption(point)));
    const unit = el_(doc, "div", { class: "intention-pointunit", "data-pointunit": point.id, "data-open-now": "" }, pointBtn);
    units.set(point.id, { unit, pointBtn, stateSpan, src });
    pointsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  const boardBtn = el_(doc, "button", { type: "button", class: "intention-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "intention-boardlabel" }, text.boardLabel),
    el_(doc, "span", { class: "intention-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "intention-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "intention-note", "data-drag-hint": "1" }, text.dragHint), pointsHost, boardHost, srcsHost);
  const caption = el_(doc, "p", { class: "intention-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "intention-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const differencesQuote = el_(doc, "blockquote", { "data-differences": "1" }, extras.differences,
    el_(doc, "cite", null, text.citeClaim(scene.claim, "differences")));
  const readout = el_(doc, "section", { class: "intention-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "h4", null, text.differencesHeading), differencesQuote,
    el_(doc, "p", { class: "intention-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const limitsQuote = el_(doc, "blockquote", { "data-limits": "1" }, scene.closing.limits,
    el_(doc, "cite", null, text.citeClaim(scene.claim, "limitations")));
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "intention-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "intention-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), limitsQuote,
    el_(doc, "p", { class: "intention-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || (ctx.comfort && ctx.comfort.on) || html.classList.contains("comfort") || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  const stateTextFor = (game, id) =>
    game.front === id ? text.pointOpenNow : isOpened(game, id) ? text.pointOpenedBefore : text.pointNotOpened;

  function renderReadout(game) {
    const rows = [];
    for (const id of POINT_IDS) {
      if (!game.opened[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), stateTextFor(game, id))));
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
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.open : "";
      return text.openedCaption(labelOf(game.front)) + sound + (allOpened(game) ? text.allCaption : text.tryOther);
    }
    if (openedCount(game) === 0) return prev && openedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-opened-count", String(openedCount(game)));
    root.setAttribute("data-all-opened", allOpened(game) ? "1" : "0");
    for (const id of POINT_IDS) {
      const u = units.get(id);
      if (!u) continue;
      const now = game.front === id;
      u.unit.setAttribute("data-open-now", now ? "1" : "");
      u.pointBtn.setAttribute("aria-pressed", String(now));
      u.stateSpan.textContent = stateTextFor(game, id);
      u.src.hidden = !now;
    }
    nothingOpen.hidden = game.front !== null;
    // Retry stays operable in every state (with nothing open it only announces why there
    // is nothing to put back), so it must not carry aria-disabled: dim it with data-idle.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allOpened(game);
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
  function openPoint(point) {
    act({ type: "OPEN", point }, text.alreadyOpened(labelOf(point)));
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
    if (!d.active) return; // a plain tap: the click handler opens the point
    swallowClick = true;
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) openPoint(d.point);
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
  function startDrag(pointId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, point: pointId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of POINT_IDS) {
    const u = units.get(id);
    on(u.pointBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      openPoint(id);
    });
    on(u.pointBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, u.pointBtn, ev, "pointer"); });
    on(u.pointBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, u.pointBtn, ev, "mouse"); });
    on(u.pointBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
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
    const first = units.get(POINT_IDS[0]);
    if (first) first.pointBtn.focus();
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
