// 兩端之間 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: move the marker. Pressing a place button moves the marker there; dragging the
// marker onto a place button (the visible button itself, hit-tested by its own bounding box)
// dispatches exactly the same MOVE event. The lamp is a modern illustrative model（示意模型）:
// it only shows appearing and disappearing, it is not a proof.
// The panel is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/middle.scene.mjs";
import { MIDDLE_CSS } from "./middle.style.mjs";
import { POSITIONS, allVisited, bothEndsTried, chainDone, outcome, toneFor, visitedCount } from "./middle.mjs";
import { paperBackground } from "../view2d/paper.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const stationOf = (id) => scene.stations.find((s) => s.id === id);
const labelOf = (id) => (stationOf(id) ? stationOf(id).label : id);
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
  const uid = "middle" + (mount.count = (mount.count || 0) + 1);
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "middle", "data-middle": "1", "data-at": "", "data-outcome": "", "data-lamp": "idle", "data-visited-count": "0", "data-both-ends": "0", "data-chain-done": "0", "data-done": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-middle-style": "1" });
  style.textContent = MIDDLE_CSS;
  const tag = el_(doc, "p", { class: "middle-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "middle-invite" }, scene.invite);
  const panelTitle = el_(doc, "p", { class: "middle-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "middle-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "middle-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const lampText = el_(doc, "span", { class: "middle-lamptext", "data-lamp-text": "1" }, text.lampIdle);
  const lamp = el_(doc, "p", { class: "middle-lamp", "data-lamp-box": "1" },
    el_(doc, "span", { class: "middle-lampdot", "aria-hidden": "true" }), lampText);
  const markerState = el_(doc, "span", { class: "middle-markerstate", "data-markerstate": "1" }, text.markerCentre);
  const markerBtn = el_(doc, "button", { type: "button", class: "middle-marker", "data-act": "marker" },
    el_(doc, "span", { class: "middle-markerlabel" }, text.markerLabel), markerState);
  const markerHost = el_(doc, "div", { class: "middle-markerhost", role: "group", "aria-label": text.stationsLabel }, markerBtn);
  const stationsHost = el_(doc, "div", { class: "middle-stations", role: "group", "aria-label": text.stationsLabel });
  // Source notes live below the places (still inside the panel, one <p> per place), so the
  // vertical span from the marker to any place button stays one compact block at narrow widths.
  const srcsHost = el_(doc, "div", { class: "middle-srcs" });
  const units = new Map();
  for (const station of scene.stations) {
    const stateSpan = el_(doc, "span", { class: "middle-stationstate", "data-stationstate": station.id }, text.stationAway);
    const stationBtn = el_(doc, "button", { type: "button", class: "middle-stationbtn", "data-act": "move", "data-to": station.id, "aria-pressed": "false" },
      el_(doc, "span", { class: "middle-stationlabel" }, station.label), stateSpan);
    const src = el_(doc, "p", { class: "middle-stationsrc", "data-stationsrc": station.id }, station.snippet,
      el_(doc, "cite", null, sourceCaption(station)));
    const unit = el_(doc, "div", { class: "middle-stationunit", "data-stationunit": station.id }, stationBtn);
    units.set(station.id, { unit, stationBtn, stateSpan });
    stationsHost.appendChild(unit);
    srcsHost.appendChild(src);
  }
  panel.append(panelTitle, lamp, el_(doc, "p", { class: "middle-note", "data-drag-hint": "1" }, text.dragHint), markerHost, stationsHost, srcsHost);
  const caption = el_(doc, "p", { class: "middle-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "middle-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "middle-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "middle-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "middle-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "middle-note" }, text.saidNote), ...said,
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

  function lampStateOf(game) {
    if (game.at === "arises") return "arises";
    if (game.at === "ceases") return "ceases";
    return "idle";
  }
  function stateTextFor(game, id) {
    if (game.at === id) return text.stationHere;
    return game.visited[id] ? text.stationVisited : text.stationAway;
  }

  function renderReadout(game) {
    const rows = [];
    for (const id of POSITIONS) {
      if (!game.visited[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id), stateTextFor(game, id))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
  }

  function captionForAt(at) {
    if (at === "exists") return text.existsCaption;
    if (at === "nothing") return text.nothingCaption;
    if (at === "arises") return text.arisesCaption;
    if (at === "ceases") return text.ceasesCaption;
    return "";
  }

  function messageFor(prev, game) {
    if (game.at) {
      const sound = ctx.audio && ctx.audio.enabled ? (text.sound[game.at] || "") : "";
      const suffix = allVisited(game) ? text.doneCaption : bothEndsTried(game) ? text.bothEndsCaption : chainDone(game) ? text.chainCaption : text.tryOther;
      return captionForAt(game.at) + sound + suffix;
    }
    if (visitedCount(game) === 0) return prev && visitedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-at", game.at || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-lamp", lampStateOf(game));
    root.setAttribute("data-visited-count", String(visitedCount(game)));
    root.setAttribute("data-both-ends", bothEndsTried(game) ? "1" : "0");
    root.setAttribute("data-chain-done", chainDone(game) ? "1" : "0");
    root.setAttribute("data-done", allVisited(game) ? "1" : "0");
    lampText.textContent = game.at === "arises" ? text.lampArises : game.at === "ceases" ? text.lampCeases : text.lampIdle;
    markerState.textContent = game.at ? text.markerAt(labelOf(game.at)) : text.markerCentre;
    for (const id of POSITIONS) {
      const u = units.get(id);
      if (!u) continue;
      u.stationBtn.setAttribute("aria-pressed", String(game.at === id));
      u.stateSpan.textContent = stateTextFor(game, id);
    }
    // Retry stays operable in every state (with the marker in the middle it only announces why
    // there is nothing to take back), so it must not carry aria-disabled: that state is treated
    // as disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.at === null));
    renderReadout(game);
    const done = allVisited(game);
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
    if (game.at && game.at !== prev.at) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; dragging the marker dispatches the same MOVE) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function moveMarker(to) {
    act({ type: "MOVE", to }, text.alreadyThere(labelOf(to)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop targets are the visible place buttons themselves: hit-test each button by its own bounding box.
  const overStation = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
    for (const id of POSITIONS) {
      const u = units.get(id);
      if (!u) continue;
      const r = u.stationBtn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id;
    }
    return "";
  };
  const setOver = (to) => {
    for (const id of POSITIONS) {
      const u = units.get(id);
      if (u) u.stationBtn.classList.toggle("is-over", u.stationBtn.dataset.to === to && to !== "");
    }
    root.setAttribute("data-drag-over", to || "");
  };
  const clearDragVisual = () => {
    markerBtn.classList.remove("is-dragging");
    // Snap-back must not expand the page: the marker bar is width:100%, so while the
    // .35s transform transition runs after a drop, any residual +x translate (the drag
    // target sits right of the marker's resting centre, by an amount that grows with
    // viewport width) pushes its rect past innerWidth and inflates
    // document.documentElement.scrollWidth — seen as a horizontal overflow at narrow
    // widths when the closing check runs inside that window. If the dragged rect is
    // already outside the viewport horizontally, clear the transform without a
    // transition (forced reflow commits it) and restore the CSS transition for later.
    const r = markerBtn.getBoundingClientRect();
    const outside = r.width > 0 && win && (r.right > win.innerWidth || r.left < 0);
    if (outside) markerBtn.style.transition = "none";
    markerBtn.style.transform = "";
    if (outside) { void markerBtn.offsetWidth; markerBtn.style.transition = ""; }
    setOver("");
    root.setAttribute("data-dragging", "0");
  };
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function finishDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    endDragListeners();
    clearDragVisual();
    if (!d.active) return; // a plain tap: the click handler moves or explains
    swallowClick = true;
    if (cancelled) return;
    const to = overStation(ev.clientX, ev.clientY);
    if (to) moveMarker(to);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
  }
  function moveDrag(ev) {
    if (!drag) return;
    if (drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      markerBtn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    markerBtn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(overStation(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the marker's (lagging) rect mid-drag.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag && drag.kind === "pointer") moveDrag(ev); });
    add("pointerup", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) finishDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) finishDrag(ev, true); });
    add("mousemove", (ev) => { if (drag && drag.kind === "mouse") moveDrag(ev); });
    add("mouseup", (ev) => { if (drag && drag.kind === "mouse") finishDrag(ev, false); });
  }
  function startDrag(ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { markerBtn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  on(markerBtn, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.markerTap);
    ctx.announce(text.markerTap);
  });
  on(markerBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(ev, "pointer"); });
  on(markerBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(ev, "mouse"); });
  on(markerBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) finishDrag(ev, true); });
  for (const id of POSITIONS) {
    const u = units.get(id);
    on(u.stationBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      moveMarker(id);
    });
  }
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    markerBtn.focus();
  });

  applyCalm();
  update(ctx.getState());

  return {
    update(state) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      drag = null;
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
