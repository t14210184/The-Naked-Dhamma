// 學戒與授具 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: slide the wooden marker to a position on the board. Pressing a position button slides
// the marker there; clicking a disc on the board does the same; dragging a position button onto
// the matching visible station on the board (hit-tested by that station group's own bounding
// box, the same element that listens for clicks) dispatches
// exactly the same SLIDE event. The board is a modern adaptation（現代改編／示意）: not a reconstruction
// of any historical scene, and no figure or face is drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-training.scene.mjs";
import { VINAYA_TRAINING_CSS } from "./vinaya-training.style.mjs";
import { STOPS, allTried, isStop, outcome, toneFor, triedCount } from "./vinaya-training.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const HOME = { x: 35, y: 148 };
const SPOTS = {
  elapsed: { x: 78, y: 148 },
  learned: { x: 160, y: 148 },
  ordained: { x: 242, y: 148 },
};
const DISC_FREE = "#f7ead0", DISC_ON = "#b5573a";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const labelOf = (id) => (text.stops && text.stops[id]) || id;
const stopOf = (id) => scene.stops.find((s) => s.id === id);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // ground and sky band (cut paper, modern 示意 only: no figures)
  const ground = h(doc, "g", { class: "vt-layer", "data-layer": "ground", "aria-hidden": "true" });
  ground.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: shade(palette.ochre, 0.2), filter: `url(#${fiberId})` }));
  ground.appendChild(piece(path("M-8 44 Q70 22 150 40 Q230 20 328 42 L328 66 Q220 48 140 62 Q60 50 -8 64 Z"), shade(palette.moss, 0.22), { shadow: false }));
  ground.appendChild(piece(path(`M-8 196 Q90 182 190 194 Q260 202 328 190 L328 ${SVG_H + 8} L-8 ${SVG_H + 8} Z`), shade(palette.ochre, -0.05), { shadow: false }));
  svg.appendChild(ground);

  // trees at the corners, gently swaying (cut-paper 示意)
  const trees = h(doc, "g", { class: "vt-layer", "data-layer": "trees", "aria-hidden": "true" });
  for (const [x, y] of [[26, 34], [294, 34], [292, 208], [28, 208]]) {
    const t = h(doc, "g", { class: "vt-sway" });
    t.appendChild(piece(() => h(doc, "circle", { cx: x, cy: y, r: 12 }), shade(palette.moss, 0.05), { shadow: false, edgeWidth: 1.4, grain: 0.22 }));
    t.appendChild(h(doc, "circle", { cx: x - 6, cy: y + 5, r: 7, fill: shade(palette.moss, -0.12) }));
    t.appendChild(h(doc, "circle", { cx: x + 6, cy: y + 4, r: 6, fill: shade(palette.moss, 0.18) }));
    trees.appendChild(t);
  }
  svg.appendChild(trees);

  // the wooden board with a groove the marker slides along (modern 示意 prop only)
  const board = h(doc, "g", { class: "vt-layer", "data-layer": "board", "aria-hidden": "true" });
  board.appendChild(piece(() => h(doc, "rect", { x: 14, y: 122, width: 292, height: 52, rx: 8 }), shade(palette.ochre, -0.22)));
  board.appendChild(piece(() => h(doc, "rect", { x: 14, y: 166, width: 292, height: 8, rx: 3 }), shade(palette.ochre, -0.38), { shadow: false }));
  board.appendChild(h(doc, "rect", { x: 24, y: 144, width: 272, height: 7, rx: 3.5, fill: shade(palette.ochre, -0.45), opacity: "0.85" }));
  for (const x of [24, 296]) board.appendChild(h(doc, "circle", { cx: x, cy: 130, r: 2.2, fill: "#3a2a1c" }));
  svg.appendChild(board);

  // three clay discs on the board: the visible positions the marker can rest on
  const stations = {}, discs = {}, rings = {};
  for (const id of STOPS) {
    const { x, y } = SPOTS[id];
    const g = h(doc, "g", { class: "vt-station", "data-part": `station-${id}`, "data-stop": id, "data-on": "0" });
    g.appendChild(h(doc, "ellipse", { cx: x, cy: y + 16, rx: 24, ry: 7, fill: shade(palette.ochre, -0.3), opacity: "0.7" }));
    const disc = h(doc, "circle", { class: "vt-disc", "data-part": `disc-${id}`, cx: x, cy: y, r: 24, fill: DISC_FREE, stroke: shade(palette.terracotta, -0.3), "stroke-width": "2.5" });
    g.appendChild(disc);
    const ring = h(doc, "circle", { "data-part": `ring-${id}`, cx: x, cy: y, r: 29, fill: "none", stroke: shade(palette.terracotta, -0.3), "stroke-width": "2", opacity: "0.55" });
    g.appendChild(ring);
    g.appendChild(h(doc, "circle", { cx: x, cy: y, r: 6, fill: shade(palette.terracotta, -0.15), opacity: "0.8" }));
    svg.appendChild(g);
    stations[id] = g;
    discs[id] = disc;
    rings[id] = ring;
  }

  // the wooden marker: a peg with a clay bead, built at the home spot and slid by transform
  const marker = h(doc, "g", { class: "vt-marker", "data-part": "marker", "data-marker-on": "" });
  marker.appendChild(h(doc, "ellipse", { cx: HOME.x, cy: HOME.y + 15, rx: 13, ry: 5, fill: shade(palette.ochre, -0.35) }));
  marker.appendChild(h(doc, "rect", { x: HOME.x - 5, y: HOME.y - 14, width: 10, height: 27, rx: 3, fill: "#8a6844", stroke: shade(palette.ochre, -0.4), "stroke-width": "1.2" }));
  marker.appendChild(h(doc, "circle", { cx: HOME.x, cy: HOME.y - 21, r: 9, fill: palette.terracotta, stroke: shade(palette.terracotta, -0.3), "stroke-width": "1.6" }));
  marker.appendChild(h(doc, "circle", { cx: HOME.x - 3, cy: HOME.y - 24, r: 2.6, fill: "#f4ecd8", opacity: "0.85" }));
  svg.appendChild(marker);

  return { svg, stations, discs, rings, marker };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-training" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-training", "data-vinaya-training": "1", "data-marker": "", "data-outcome": "", "data-tried-count": "0", "data-all": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-training-style": "1" });
  style.textContent = VINAYA_TRAINING_CSS;
  const tag = el_(doc, "p", { class: "vinaya-training-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-training-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "vinaya-training-stage", style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "vinaya-training-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "vinaya-training-note" }, text.dragHint);

  const stopButtons = {};
  const acts = [];
  for (const id of STOPS) {
    const b = el_(doc, "button", { type: "button", class: "vinaya-training-stop", "data-act": "slide", "data-stop": id, "aria-pressed": "false" }, text.slideTo(labelOf(id)));
    stopButtons[id] = b;
    acts.push(b);
  }
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  acts.push(bRetry, bReset);
  const actions = el_(doc, "div", { class: "vinaya-training-actions", role: "group", "aria-label": `${scene.verbLabel}：${STOPS.map((s) => labelOf(s)).join("、")}` }, ...acts);

  // readout: where the marker has rested, and for the current position one claim row plus one row
  // per witness, each bound to its own witness and field, never merged.
  const readoutCurrent = el_(doc, "p", { "data-readout-current": "1", hidden: "" });
  const triedList = el_(doc, "ul", { "data-tried-list": "1", hidden: "" });
  const stopBlocks = {};
  const stopNodes = [];
  for (const stop of scene.stops) {
    const claimBlock = el_(doc, "blockquote", { "data-stop-claim": stop.id }, stop.claimSnippet,
      el_(doc, "cite", null, sourceCaption({ witness: "claim", field: stop.claimField })));
    const rows = [];
    for (const row of stop.witnesses) {
      const cite = el_(doc, "cite", null, sourceCaption({ witness: row.witness, field: row.field }));
      const quote = el_(doc, "blockquote", { "data-witness-quote": `${stop.id}:${row.witness}` }, row.snippet, cite);
      rows.push(el_(doc, "div", { class: "vinaya-training-witness", "data-witness-row": `${stop.id}:${row.witness}` },
        el_(doc, "h4", null, extras.witnessLabels[row.witness]), quote));
    }
    const block = el_(doc, "div", { class: "vinaya-training-stopblock", "data-stop-block": stop.id, hidden: "" },
      el_(doc, "h4", null, text.stopTitle(labelOf(stop.id))), claimBlock, ...rows);
    stopBlocks[stop.id] = block;
    stopNodes.push(block);
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "vinaya-training-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutCurrent, readoutEmpty, triedList, ...stopNodes,
    el_(doc, "p", { class: "vinaya-training-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-training-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-training-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading),
    el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "p", { class: "vinaya-training-note", "data-differences-caption": "1" }, text.citeClaim(scene.claim, "differences")),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-training-note", "data-limits-caption": "1" }, text.citeClaim(scene.claim, "limitations")),
    el_(doc, "p", { class: "vinaya-training-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, dragHint, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  // ctx.comfort is the lifecycle object { on, subscribe } (runtime/core/lifecycle.mjs,
  // runtime/core/comfort.mjs); a bare boolean is tolerated. Comfort arriving only via
  // ctx.comfort.on (no html.comfort class) must calm and resize this scene too, live:
  // subscribe() drives applyCalm, and [data-comfort="1"] carries the same sizes as html.comfort.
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
  // The comfort subscription is live-update plumbing only: the initial isComfort() read above
  // and the html-class MutationObserver below already cover mount, so a subscribe that throws
  // (or returns no unsubscribe) must never fail the mount itself.
  let unsubComfort = null;
  try {
    if (ctx.comfort && typeof ctx.comfort.subscribe === "function") unsubComfort = ctx.comfort.subscribe(applyCalm);
  } catch { unsubComfort = null; }
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.marker) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.slide : "";
      return text.placedCaption(labelOf(game.marker)) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const done = allTried(game);
    root.setAttribute("data-marker", game.marker || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all", done ? "1" : "0");
    const target = game.marker && isStop(game.marker) ? SPOTS[game.marker] : HOME;
    art.marker.style.transform = `translate(${(target.x - HOME.x).toFixed(1)}px,0px)`;
    art.marker.setAttribute("data-marker-on", game.marker || "");
    for (const id of STOPS) {
      const on = game.marker === id;
      art.discs[id].setAttribute("fill", on ? DISC_ON : DISC_FREE);
      art.stations[id].setAttribute("data-on", on ? "1" : "0");
      stopButtons[id].setAttribute("aria-pressed", String(on));
      stopBlocks[id].hidden = !on;
    }
    bRetry.setAttribute("data-idle", String(game.marker === null));
    readoutCurrent.hidden = !game.marker;
    readoutCurrent.textContent = game.marker ? text.readoutCurrent(labelOf(game.marker)) : "";
    const rows = [];
    for (const id of STOPS) {
      if (!game.tried[id]) continue;
      rows.push(el_(doc, "li", { "data-row": id }, text.readoutRow(labelOf(id))));
    }
    triedList.replaceChildren(...rows);
    triedList.hidden = rows.length === 0;
    readoutEmpty.hidden = rows.length > 0;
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
    if (game.marker && (!prev || game.marker !== prev.marker)) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag and disc clicks dispatch the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function slideTo(stop) {
    act({ type: "SLIDE", to: stop }, text.alreadyThere(labelOf(stop)));
  }

  let drag = null, dragOffs = [], swallowClick = false, swallowBtn = null, swallowTimer = null, keyboardClickPending = false;
  // A drag-up swallow must only suppress the click that the same drag generates on the same
  // button. It is cleared on any new press, on an activation keydown, when consumed, and by a
  // short timer as a backstop, so it can never stay stale and swallow a later keyboard
  // (Enter/Space) or pointer activation on another control. (No focusin clear: completing a
  // drag focuses the closing heading inside the drag's own slide, before its click arrives;
  // clearing there would let that click slide again and overwrite the placed caption.)
  function clearSwallowClick() {
    swallowClick = false;
    swallowBtn = null;
    if (swallowTimer !== null) { if (win) win.clearTimeout(swallowTimer); swallowTimer = null; }
  }
  function armSwallowClick(btn) {
    clearSwallowClick();
    swallowClick = true;
    swallowBtn = btn;
    if (win && win.setTimeout) swallowTimer = win.setTimeout(() => { swallowClick = false; swallowBtn = null; swallowTimer = null; }, 350);
  }
  // The drop target is the station group on the board itself: hit-test its own bounding box.
  // This is the same element the click handler below listens on (art.stations), so the ring and
  // shadow area that accept a click also accept a drop; the inner disc alone must not define
  // only one of the two.
  const overStation = (stop, x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !art.stations[stop]) return false;
    const r = art.stations[stop].getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (stop) => {
    root.setAttribute("data-drag-over", stop || "");
    for (const id of STOPS) {
      const ring = art.rings[id];
      if (id === stop) { ring.setAttribute("stroke", "#0b57d0"); ring.setAttribute("stroke-width", "4"); ring.setAttribute("opacity", "1"); }
      else { ring.setAttribute("stroke", shade(palette.terracotta, -0.3)); ring.setAttribute("stroke-width", "2"); ring.setAttribute("opacity", "0.55"); }
    }
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    // Snap-back must not expand the page: on release the .35s transform transition animates
    // any residual +x translate back to 0, and at narrow widths the dragged button's rect
    // at the drop point (the disc sits right of the button's resting centre) already lies
    // past innerWidth, so that transition inflates documentElement.scrollWidth and the
    // closing overflow check can land inside it. If the rect is outside the viewport
    // horizontally, clear the transform without a transition (forced reflow commits it)
    // and restore the CSS transition for later; drops inside keep the animated snap-back.
    const r = d.btn.getBoundingClientRect();
    const outside = r.width > 0 && win && (r.right > win.innerWidth || r.left < 0);
    if (outside) d.btn.style.transition = "none";
    d.btn.style.transform = "";
    if (outside) { void d.btn.offsetWidth; d.btn.style.transition = ""; }
    root.removeAttribute("data-pressing"); // sway animation resumes (see style: paused while pressing)
    setOver(null);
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
    if (!d.active) return; // a plain tap: the click handler slides the marker
    armSwallowClick(d.btn);
    if (cancelled) return;
    if (overStation(d.stop, ev.clientX, ev.clientY)) slideTo(d.stop);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
  }
  function moveDrag(ev, fromMouse) {
    if (!drag) return;
    if (!fromMouse && drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(overStation(drag.stop, ev.clientX, ev.clientY) ? drag.stop : null);
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the button's (lagging) rect mid-drag.
  // Both event families are accepted while a drag is live, whichever won the press: engines
  // differ in whether a mouse drag arrives as pointer events, mouse events, or both (and in
  // their order), so locking the drag to the press's family could ignore every move and leave
  // data-dragging at "0" while lifted. A second family event for the same physical move just
  // recomputes the same transform/drop; the first up ends the drag and removes these listeners.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag) moveDrag(ev, false); });
    add("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag) moveDrag(ev, true); });
    add("mouseup", (ev) => { if (drag) endDrag(ev, false); });
  }
  function startDrag(stop, btn, ev, kind) {
    if (disposed || drag) return;
    keyboardClickPending = false;
    clearSwallowClick(); // a fresh press supersedes any stale drag-up swallow
    drag = { kind, stop, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    // Pause the decorative sway while a press is live (CSS keys on data-pressing, cleared in
    // clearDragVisual): the running SVG animation must not contend with the drag's moves.
    root.setAttribute("data-pressing", "1");
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of STOPS) {
    const btn = stopButtons[id];
    on(btn, "click", (ev) => {
      // Keyboard Enter/Space never consults the swallow flag: a keydown-made click
      // (keyboardClickPending, detail 0) proceeds and clears it. A pointer click consumes
      // a still-armed flag exactly once, and only on the button that was dragged.
      const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
      keyboardClickPending = false;
      if (fromKeyboard) clearSwallowClick();
      else if (swallowClick && swallowBtn === btn) { clearSwallowClick(); return; }
      else if (swallowClick) clearSwallowClick();
      slideTo(id);
    });
    on(btn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, btn, ev, "pointer"); });
    on(btn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, btn, ev, "mouse"); });
    on(btn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
    // Tapping the visible disc on the board itself slides the marker to the same position.
    on(art.stations[id], "click", () => slideTo(id));
  }
  // Any new press or activation keydown inside the view supersedes a stale drag-up swallow,
  // so a keyboard or pointer activation after a completed/cancelled drag is never swallowed.
  on(root, "keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { keyboardClickPending = true; clearSwallowClick(); }
  });
  on(root, "pointerdown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(root, "mousedown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    stopButtons[STOPS[0]].focus();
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
      if (typeof unsubComfort === "function") { try { unsubComfort(); } catch { /* already gone */ } }
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
