// 雨季安居 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: place the residence marker on a plot of a simple map. Pressing a place button
// places the marker; dragging that button onto the matching visible plot on the map
// (hit-tested by that plot's own bounding box) dispatches exactly the same PLACE event;
// clicking a plot on the map itself does the same. The map is a modern adaptation
// （現代改編／示意）: the near/far plots are 示意 only, with no measured distance, and it is
// not a reconstruction of any historical scene. No figures are drawn.
import scene, { extras, text } from "../../content/scenes/vinaya-retreat.scene.mjs";
import { VINAYA_RETREAT_CSS } from "./vinaya-retreat.style.mjs";
import { PLACES, bothTried, outcome, toneFor } from "./vinaya-retreat.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { fmt, h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
// Marker rests at the start spot (bottom centre) until placed on a plot.
const SPOTS = {
  start: { x: 160, y: 208 },
  near: { x: 248, y: 150 },
  far: { x: 72, y: 158 },
};

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const labelOf = (id) => (text.places && text.places[id]) || id;
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

function svgText(doc, x, y, str) {
  const t = h(doc, "text", { x, y, "text-anchor": "middle", "font-size": "11", fill: "#3a2a1c" });
  t.appendChild(doc.createTextNode(str));
  return t;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // ground of the simple map (現代改編／示意）: far strip, earth field, a winding path
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: shade(palette.ochre, 0.18), filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: 26, fill: shade(palette.moss, 0.22), opacity: "0.7" }));
  svg.appendChild(h(doc, "path", { d: "M96 164 Q150 150 196 142 Q232 136 252 104", stroke: shade(palette.cream, 0.02), "stroke-width": "11", fill: "none", "stroke-linecap": "round", opacity: "0.85" }));
  svg.appendChild(h(doc, "path", { d: "M96 164 Q150 150 196 142 Q232 136 252 104", stroke: shade(palette.ochre, -0.18), "stroke-width": "1.4", fill: "none", "stroke-dasharray": "5 5", opacity: "0.55" }));

  // the two empty residence plots: near the monks' residence (right) and far from it (left).
  // Distances on this map are 示意 only; no figure is attached to either plot.
  const zones = {}, patches = {};
  const plot = (place, x, y, w, hh, label) => {
    const g = h(doc, "g", { class: "vr-zone", "data-part": `zone-${place}`, "data-zone": place, "data-occupied": "0" });
    const patch = h(doc, "rect", { class: "vr-zonepatch", "data-part": `zonepatch-${place}`, x, y, width: w, height: hh, rx: 9, fill: "#f3e6c8", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
    g.appendChild(patch);
    g.appendChild(svgText(doc, x + w / 2, y + hh + 15, label));
    svg.appendChild(g);
    zones[place] = g;
    patches[place] = patch;
  };
  plot("near", 200, 108, 96, 58, "靠近的空地（示意）");
  plot("far", 24, 118, 96, 58, "離得遠的空地（示意）");

  // the monks' residence the near plot sits beside (roof seen from above, modern 示意 only)
  const house = h(doc, "g", { "data-part": "monks-residence", "aria-hidden": "true" });
  house.appendChild(piece(path("M228 44 L298 44 L290 66 L236 66 Z"), palette.terracotta));
  house.appendChild(piece(path("M236 66 L290 66 L286 92 L240 92 Z"), shade(palette.cream, 0.02)));
  house.appendChild(h(doc, "path", { d: "M263 48 L263 88", stroke: shade(palette.terracotta, -0.3), "stroke-width": "2", "stroke-linecap": "round" }));
  house.appendChild(svgText(doc, 263, 36, "比丘住處（示意）"));
  svg.appendChild(house);

  // trees at the corners, gently swaying (paper-cut 示意）
  for (const [x, y] of [[26, 34], [294, 34], [292, 210], [28, 210]]) {
    const t = h(doc, "g", { class: "vr-sway", "aria-hidden": "true" });
    t.appendChild(h(doc, "circle", { cx: x, cy: y, r: 12, fill: shade(palette.moss, 0.05) }));
    t.appendChild(h(doc, "circle", { cx: x - 6, cy: y + 5, r: 7, fill: shade(palette.moss, -0.12) }));
    t.appendChild(h(doc, "circle", { cx: x + 6, cy: y + 4, r: 6, fill: shade(palette.moss, 0.18) }));
    svg.appendChild(t);
  }

  // woven mat at the start spot, where the marker rests before it is placed
  const mat = h(doc, "g", { "data-part": "start-mat", "aria-hidden": "true" });
  mat.appendChild(piece(path("M128 200 L192 200 L196 218 L124 218 Z"), palette.cream));
  mat.appendChild(h(doc, "path", { d: "M128 209 H194", stroke: shade(palette.ochre, -0.25), "stroke-width": "1.6", fill: "none", opacity: "0.7" }));
  svg.appendChild(mat);

  // the residence marker itself: a wooden pin, built at the start spot and moved by put()
  const gx = h(doc, "g", { class: "vr-marker-gx", "data-part": "marker", "aria-hidden": "true", "pointer-events": "none" });
  const gy = h(doc, "g", { class: "vr-marker-gy" });
  const s0 = SPOTS.start;
  gy.appendChild(h(doc, "ellipse", { cx: s0.x, cy: s0.y + 2, rx: 10, ry: 3.6, fill: shade(palette.ochre, -0.3) }));
  gy.appendChild(h(doc, "rect", { x: s0.x - 2.6, y: s0.y - 12, width: 5.2, height: 13, rx: 2, fill: "#8a6844" }));
  gy.appendChild(h(doc, "circle", { cx: s0.x, cy: s0.y - 17, r: 8, fill: palette.terracotta, stroke: shade(palette.terracotta, -0.3), "stroke-width": "2" }));
  gy.appendChild(h(doc, "circle", { cx: s0.x - 2.5, cy: s0.y - 19.5, r: 2.2, fill: "#f7ead0" }));
  gx.appendChild(gy);
  svg.appendChild(gx);

  return { svg, zones, patches, markerGx: gx, markerGy: gy };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-retreat" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-retreat", "data-vinaya-retreat": "1", "data-place": "", "data-outcome": "", "data-both": "0", "data-tried-near": "0", "data-tried-far": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-retreat-style": "1" });
  style.textContent = VINAYA_RETREAT_CSS;
  const tag = el_(doc, "p", { class: "vinaya-retreat-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-retreat-invite" }, scene.invite);
  // The map art is fixed light paper in both themes, so the stage paper stays cream:
  // the dark SVG label ink (#3a2a1c) then keeps >= 4.5:1 against it in light and dark.
  const stage = el_(doc, "div", { class: "vinaya-retreat-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "vinaya-retreat-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "vinaya-retreat-note" }, text.dragHint);

  const placeButtons = {};
  const mkPlace = (place, label) => {
    const b = el_(doc, "button", { type: "button", class: "vinaya-retreat-place", "data-act": "place", "data-place": place, "aria-pressed": "false" }, label);
    placeButtons[place] = b;
    return b;
  };
  const bNear = mkPlace("near", text.placeNear);
  const bFar = mkPlace("far", text.placeFar);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vinaya-retreat-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.placeNear}、${text.placeFar}` }, bNear, bFar, bRetry, bReset);

  // readout: tried plots at once; once both plots have been tried, the statement and one
  // block per witness, never merged.
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const statementQuote = (scene.claimQuotes || [])[0];
  const statementBlock = statementQuote
    ? el_(doc, "div", { class: "vinaya-retreat-statement", "data-statement-block": "1", hidden: "" },
        el_(doc, "h4", null, text.statementHeading),
        el_(doc, "blockquote", { "data-statement-quote": "1" }, statementQuote.snippet,
          el_(doc, "cite", null, sourceCaption({ witness: "claim", field: statementQuote.field }))))
    : null;
  const witnessBlocks = {};
  const witnessNodes = [];
  for (const wid of scene.witnessesShown) {
    const entry = extras.witnessCards[wid];
    const block = el_(doc, "div", { class: "vinaya-retreat-witness", "data-witness-block": wid, hidden: "" },
      el_(doc, "h4", null, text.witnessHeading(extras.witnessLabels[wid])),
      el_(doc, "blockquote", { "data-witness-quote": wid }, entry.snippet,
        el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))));
    witnessBlocks[wid] = block;
    witnessNodes.push(block);
  }
  const readout = el_(doc, "section", { class: "vinaya-retreat-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    ...(statementBlock ? [statementBlock] : []), ...witnessNodes,
    el_(doc, "p", { class: "vinaya-retreat-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-retreat-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-retreat-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading),
    el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "p", { class: "vinaya-retreat-note" }, text.citeClaim(scene.claim, "differences")),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-retreat-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, dragHint, caption, actions, readout, closing);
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
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  const spotFor = (place) => SPOTS[place || "start"];
  function placeMarker(place) {
    const from = SPOTS.start;
    const to = spotFor(place);
    put(art.markerGx, `translate(${fmt(to.x - from.x)}px,0px)`);
    put(art.markerGy, `translate(0px,${fmt(to.y - from.y)}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    if (game.tried.near) rows.push(el_(doc, "li", { "data-row": "near" }, text.readoutNear));
    if (game.tried.far) rows.push(el_(doc, "li", { "data-row": "far" }, text.readoutFar));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.place) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.place : "";
      const base = game.place === "near" ? text.nearCaption : text.farCaption;
      return base + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.near && !game.tried.far) return prev && (prev.tried.near || prev.tried.far) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const done = bothTried(game);
    root.setAttribute("data-place", game.place || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", done ? "1" : "0");
    root.setAttribute("data-tried-near", game.tried.near ? "1" : "0");
    root.setAttribute("data-tried-far", game.tried.far ? "1" : "0");
    for (const place of PLACES) {
      placeButtons[place].setAttribute("aria-pressed", String(game.place === place));
      art.zones[place].setAttribute("data-occupied", game.place === place ? "1" : "0");
    }
    placeMarker(game.place);
    // Retry stays operable in every state (with no marker placed it only explains why).
    bRetry.setAttribute("data-idle", String(game.place === null));
    renderReadout(game);
    if (statementBlock) statementBlock.hidden = !done;
    for (const wid of scene.witnessesShown) witnessBlocks[wid].hidden = !done;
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
    if (game.place && game.place !== prev.place) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag and plot clicks dispatch the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function placeAt(place) {
    act({ type: "PLACE", into: place }, place === "near" ? text.alreadyNear : text.alreadyFar);
  }

  let drag = null, dragOffs = [], swallowClick = false, swallowBtn = null, swallowTimer = null, keyboardClickPending = false;
  // A drag-up swallow must only suppress the click that the same drag generates on the same
  // button. It is cleared on any new press, on an activation keydown, when consumed, on a
  // cancelled (non-click) completion, and by a short timer as a backstop, so it can never stay
  // stale and swallow a later keyboard (Enter/Space) or pointer activation on another control.
  // (No focusin clear: completing a drag can focus the closing heading inside the drag's own
  // place, before its trailing click arrives; clearing there would let that click place again
  // and overwrite the placed caption -- the vinaya-training pattern.)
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
  // Returns true when this click is the dragged button's own trailing click and must be
  // suppressed. A keyboard-made click (keydown seen on this view, detail 0) never consults
  // the flag: it proceeds and clears it. A pointer click on another control supersedes a
  // stale flag (clears it and proceeds) instead of being swallowed by it.
  function consumeSwallow(ev, btn) {
    const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
    keyboardClickPending = false;
    if (fromKeyboard) { clearSwallowClick(); return false; }
    if (swallowClick && swallowBtn === btn) { clearSwallowClick(); return true; }
    if (swallowClick) clearSwallowClick();
    return false;
  }
  // The drop target is the visible plot on the map itself: hit-test its own bounding box.
  const overZone = (place, x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !art.zones[place]) return false;
    const r = art.zones[place].getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const zoneAt = (x, y) => {
    for (const place of PLACES) if (overZone(place, x, y)) return place;
    return null;
  };
  const setOver = (place) => {
    root.setAttribute("data-drag-over", place || "");
    for (const id of PLACES) {
      const patch = art.patches[id];
      if (id === place) { patch.setAttribute("stroke", "#0b57d0"); patch.setAttribute("stroke-width", "3.5"); }
      else { patch.setAttribute("stroke", shade(palette.ochre, -0.3)); patch.setAttribute("stroke-width", "2"); }
    }
  };
  const clearDragVisual = (d) => {
    // Clear the transform while .is-dragging (transition: none) is still active, then
    // commit it with a forced reflow before removing the class -- the middle/uposatha
    // pattern. Removing the class first would let the .35s snap-back transition run
    // from the drop point: while it runs, a residual +x translate can push the button
    // past the viewport and widen the document at the closing check (middle.view), and
    // the gliding button can sit over a plot the next drag must hit-test. Clearing
    // without a transition covers the outside-viewport case and keeps the settled
    // layout the very next assertion measures.
    d.btn.style.transform = "";
    void d.btn.offsetWidth;
    d.btn.classList.remove("is-dragging");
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
    if (!d.active) { clearSwallowClick(); return; } // a plain tap: the click handler places the marker
    // A cancelled completion (pointercancel / lost-capture cancel) generates no click, so
    // there is nothing to swallow: reset the flag instead of arming it, lest it swallow the
    // next real keyboard or pointer activation.
    if (cancelled) { clearSwallowClick(); return; }
    armSwallowClick(d.btn);
    if (overZone(d.place, ev.clientX, ev.clientY)) placeAt(d.place);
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
    setOver(zoneAt(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the button's (lagging) rect mid-drag.
  // Both event families are accepted while a drag is live, whichever won the press: engines
  // differ in whether a mouse drag arrives as pointer events, mouse events, or both (and in
  // their order), so locking the drag to the press's family could ignore every move and leave
  // data-dragging at "0" while lifted (kalama/mindfulness WebKit pattern). A second family
  // event for the same physical move just recomputes the same transform/drop; the first up
  // ends the drag and removes these listeners.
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
  function startDrag(place, btn, ev, kind) {
    if (disposed || drag) return;
    keyboardClickPending = false;
    clearSwallowClick(); // a fresh press supersedes any stale drag-up swallow
    drag = { kind, place, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const place of PLACES) {
    const btn = placeButtons[place];
    on(btn, "click", (ev) => {
      if (consumeSwallow(ev, btn)) return;
      placeAt(place);
    });
    on(btn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(place, btn, ev, "pointer"); });
    on(btn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(place, btn, ev, "mouse"); });
    on(btn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift, clear the
      // highlighted plot and reset data-dragging to "0". With no button pressed the
      // up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
    // Tapping the visible plot on the map itself places the marker on that plot. A plot
    // click is never keyboard-made (the plot is not focusable), but it still consumes a
    // still-armed drag-up swallow exactly once if the drag's trailing click lands here
    // instead of on the button; every other path (keydown, new press, timer) has already
    // cleared a stale flag by the time a real tap on the plot arrives.
    on(art.zones[place], "click", (ev) => {
      const fromKeyboard = keyboardClickPending && ev && ev.detail === 0;
      keyboardClickPending = false;
      if (fromKeyboard) clearSwallowClick();
      else if (swallowClick) { clearSwallowClick(); return; }
      placeAt(place);
    });
  }
  // Any new press or activation keydown inside the view supersedes a stale drag-up swallow,
  // so a keyboard or pointer activation after a completed or cancelled drag (including a
  // drag-up that generated no click on either target) is never swallowed. The keydown also
  // marks the click it is about to produce (detail 0) as keyboard-made.
  on(root, "keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { keyboardClickPending = true; clearSwallowClick(); }
  });
  on(root, "pointerdown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(root, "mousedown", () => { keyboardClickPending = false; clearSwallowClick(); });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    placeButtons[PLACES[0]].focus();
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
