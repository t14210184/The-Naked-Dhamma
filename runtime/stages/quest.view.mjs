// 求道之路 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the traveller can also be dragged to a
// road stop, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and the traveller is drawn from behind, with no face.
import scene, { extras, text } from "../../content/scenes/quest.scene.mjs";
import { QUEST_CSS } from "./quest.style.mjs";
import { STOPS, allViewed, isViewed, outcome, toneFor } from "./quest.mjs";
import { SVG_H, SVG_W, START, buildBackdrop, buildStageArt, tokenSpot } from "./quest.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "quest" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "quest", "data-quest": "1", "data-drag": "idle", "data-at": "", "data-all": "0", "data-calm": "0", "data-comfort": "0" };
  for (const k of STOPS) rootAttrs[`data-viewed-${k}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-quest-style": "1" });
  style.textContent = QUEST_CSS;
  const tag = el_(doc, "p", { class: "quest-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "quest-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "quest-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "quest-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  // No <image> exists in this art today; if one is ever added it must not become a native
  // drag source that cancels the traveller drag in WebKit.
  for (const img of stage.querySelectorAll("image")) { img.setAttribute("draggable", "false"); img.setAttribute("pointer-events", "none"); }
  const caption = el_(doc, "p", { class: "quest-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "quest-act", "data-act": act }, label);
  const walkButtons = {};
  const walkEls = STOPS.map((key) => {
    const b = mk(`walk-${key}`, text.walkTo(text.stopNames[key]), "quest-walk");
    b.setAttribute("aria-pressed", "false");
    walkButtons[key] = b;
    return b;
  });
  const bReturn = mk("return-start", text.returnStart);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "quest-actions", role: "group", "aria-label": `${scene.verbLabel}：${STOPS.map((k) => text.walkTo(text.stopNames[k])).join("、")}` }, ...walkEls, bReturn, bReset);

  const stageSnippet = el_(doc, "span", { "data-stage-snippet": "1" });
  const stageCite = el_(doc, "cite", { "data-stage-cite": "1" });
  const stageCard = el_(doc, "blockquote", { class: "quest-stage-card", "data-stage-card": "1", hidden: "" }, stageSnippet, stageCite);
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1", hidden: "" }, text.allCaption);
  const readout = el_(doc, "section", { class: "quest-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, stageCard, readoutAll,
    el_(doc, "p", { class: "quest-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `${text.citeEvidence(q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "quest-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "quest-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "quest-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class/object, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="tree-line"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="riverbank"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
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
  let disposed = false;
  let dragIdx = -1;
  let currentSpot = { ...START };

  function placeToken(game) {
    if (dragIdx >= 0) return;
    const to = tokenSpot(game.at);
    currentSpot = { ...to };
    put(art.token.gx, `translate(${(to.x - START.x).toFixed(1)}px,0px)`);
    put(art.token.gy, `translate(0px,${(to.y - START.y).toFixed(1)}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    for (const k of STOPS) {
      if (!game.viewed[k]) continue;
      rows.push(el_(doc, "li", { "data-row": k }, text.readoutRow(text.stopNames[k])));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allViewed(game);
    const at = game.at;
    stageCard.hidden = !at;
    if (at) {
      const card = extras.stageCards[at];
      stageCard.setAttribute("data-current-stop", at);
      stageSnippet.textContent = card.snippet;
      stageCite.textContent = text.citeClaim(card.field);
    } else {
      stageCard.removeAttribute("data-current-stop");
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.at) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.step : "";
      const replay = !!prev && prev.viewed[game.at] && prev.at !== game.at;
      const base = replay ? text.replayCaption(text.stopNames[game.at]) : text.atCaption(text.stopNames[game.at]);
      return base + sound + (allViewed(game) ? text.allCaption : text.tryOther);
    }
    const anyViewed = (g) => STOPS.some((k) => g.viewed[k]);
    if (!anyViewed(game)) return prev && anyViewed(prev) ? text.resetCaption : text.startCaption;
    return text.returnCaption;
  }

  function render(game) {
    root.setAttribute("data-at", game.at || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allViewed(game) ? "1" : "0");
    for (const k of STOPS) {
      root.setAttribute(`data-viewed-${k}`, isViewed(game, k) ? "1" : "0");
      walkButtons[k].setAttribute("aria-pressed", String(game.at === k));
    }
    // Return-start stays operable in every state (at the start it only announces why there
    // is nothing to return from), so it must not carry aria-disabled: dim it with data-idle.
    bReturn.setAttribute("data-idle", String(game.at === null));
    placeToken(game);
    renderReadout(game);
    const all = allViewed(game);
    const wasHidden = closing.hidden;
    closing.hidden = !all;
    return { closingJustShown: all && wasHidden };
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

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const walk = (key) => act({ type: "WALK_TO", to: key }, text.alreadyHere(text.stopNames[key]));
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const key of STOPS) offs.push(on(walkButtons[key], "click", () => walk(key)));
  offs.push(
    on(bReturn, "click", () => act({ type: "RETURN_START" }, text.nothingToReturn)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); walkButtons.door.focus(); }),
  );

  // ---- drag the traveller (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible stop marker itself: hit-test the pointer (client coords)
  // against each marker element's own bounding box, so letterboxing, scaling and parallax
  // shifts cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const k of STOPS) if (inside(art.stops[k])) return { to: k };
    return null;
  }
  let dragStart = null;
  // Only the pointer that started the drag may move or end it. A mouse drag accepts any
  // mouse move/release: there is only one mouse pointer, and WebKit can present moves
  // that land outside the pressed SVG (retargeted to the page below the stage) under a
  // different pointerId than the pointerdown that started the drag, so an id-strict
  // check on mouse moves would silently drop every outside-stage step. Touch and pen
  // drags keep the strict id check, and events without a pointerId (the mousemove /
  // mouseup fallback below) are treated as the dragging pointer.
  function samePointer(ev) {
    if (!ev || !dragStart) return true;
    if (ev.pointerId == null || dragStart.id == null) return true;
    if (ev.pointerId === dragStart.id) return true;
    return dragStart.pointerType === "mouse" && (ev.pointerType === "mouse" || ev.pointerType == null);
  }
  // A mouse pointercancel in the same gesture right after the press (WebKit can fire one when
  // a native drag/selection gesture starts) must not snap the traveller home and lose the
  // press: the following mouse moves still track and pointerup/mouseup ends the drag. Touch
  // and pen keep the strict cancel-ends-drag semantics below. data-drag is display-only state
  // for diagnostics (idle | live | cancel:<event type> | end:<event type>).
  function isMouseDrag(ev) {
    const pt = (ev && ev.pointerType) || (dragStart && dragStart.pointerType) || null;
    return !pt || pt === "mouse";
  }
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    if (cancelled && isMouseDrag(ev)) {
      root.setAttribute("data-drag", `cancel:${ev && ev.type ? ev.type : "pointercancel"}`);
      return;
    }
    if (!samePointer(ev)) return;
    root.setAttribute("data-drag", cancelled ? `cancel:${ev && ev.type ? ev.type : "pointercancel"}` : `end:${ev && ev.type ? ev.type : "unknown"}`);
    dragIdx = -1;
    dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone) {
      for (const n of [art.token.gx, art.token.gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
      walk(zone.to);
      // after a successful dispatch the store update re-places the traveller
      placeToken(ctx.getState().game);
    } else {
      if (ev && !cancelled) { setCaption(text.droppedElsewhere); ctx.announce(text.droppedElsewhere); }
      // Snap back instantly (no transition): the traveller is at its home spot the moment
      // the drag ends, so an immediate next grab always finds it where state says it is.
      for (const n of [art.token.gx, art.token.gy]) { if (n.style) n.style.transition = "none"; }
      placeToken(ctx.getState().game);
      for (const n of [art.token.gx, art.token.gy]) { if (n.getBoundingClientRect) void n.getBoundingClientRect(); if (n.style) n.style.transition = ""; }
    }
  }
  function moveDrag(ev) {
    if (dragIdx < 0 || !dragStart) return;
    if (!samePointer(ev)) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    put(art.token.gx, `translate(${(nx - START.x).toFixed(1)}px,0px)`);
    put(art.token.gy, `translate(0px,${(ny - START.y).toFixed(1)}px)`);
  }
  // No pointer capture is taken for a drag. Capture state (and the lostpointercapture that
  // follows a finished drag, with the mouse pointerId reused by the next drag) can leak into
  // the NEXT drag and cancel it. Instead move/up/cancel are tracked on the window, so a drag
  // keeps tracking and still ends wherever the pointer is released, outside the SVG included;
  // the drop is decided by pointer position alone, exactly like the buttons.
  //
  // The window handlers are registered permanently at mount (removed in dispose, like the
  // fruit scene) rather than attached inside pointerdown, and a mousemove/mouseup pair rides
  // alongside the pointer handlers: in WebKit the traveller stopped tracking as soon as the
  // pointer left the stage when the only outside-stage feed was a pointermove listener added
  // mid-gesture during pointerdown, so steps over the page below the stage never reached
  // moveDrag and the token stayed at its home transform. With the handlers in place before
  // any press, and the compat mouse events carrying the same client coordinates, outside
  // steps reach moveDrag whichever event family the browser delivers for them; both feeds
  // are guarded by dragIdx/samePointer and are idempotent for the same coordinates.
  function beginDrag(ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = 0;
    dragStart = { p, spot: { ...currentSpot }, id: ev.pointerId, pointerType: ev.pointerType };
    root.setAttribute("data-drag", "live");
    for (const n of [art.token.gx, art.token.gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  offs.push(on(art.token.gx, "pointerdown", (ev) => beginDrag(ev)));
  offs.push(on(art.token.gx, "pointermove", (ev) => moveDrag(ev)));
  offs.push(on(art.token.gx, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.token.gx, "pointercancel", (ev) => endDrag(ev, true)));
  // Forgiving grab: a stage press that lands on no traveller (e.g. it is still travelling
  // back after a reset) grabs the traveller within reach instead of missing entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - currentSpot.x, p.y - currentSpot.y) < 30) beginDrag(ev);
  }));
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(ev); }));
  offs.push(on(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.svg, "pointercancel", (ev) => endDrag(ev, true)));
  // The stage has no draggable content: a native WebKit drag/selection gesture started from
  // the press must never cancel the traveller drag, so both are always prevented on the svg.
  offs.push(on(art.svg, "dragstart", (ev) => ev.preventDefault()));
  offs.push(on(art.svg, "selectstart", (ev) => ev.preventDefault()));
  // Mouse fallback: if pointerdown was missing or retargeted in WebKit, a mousedown on the
  // token/svg within reach of the traveller's current spot still starts the same drag
  // (guarded by dragIdx, so a pointerdown-started drag is untouched).
  const tryMouseDrag = (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - currentSpot.x, p.y - currentSpot.y) < 30) beginDrag(ev);
  };
  offs.push(on(art.token.gx, "mousedown", tryMouseDrag));
  offs.push(on(art.svg, "mousedown", tryMouseDrag));
  // Window tracking for steps and releases outside the SVG (see the note at beginDrag):
  // registered at mount and removed in dispose; every handler no-ops unless a drag is live.
  if (win) {
    offs.push(on(win, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(ev); }));
    offs.push(on(win, "pointerup", (ev) => { if (dragIdx >= 0) endDrag(ev, false); }));
    offs.push(on(win, "pointercancel", (ev) => { if (dragIdx >= 0) endDrag(ev, true); }));
    offs.push(on(win, "mousemove", (ev) => { if (dragIdx >= 0) moveDrag(ev); }));
    offs.push(on(win, "mouseup", (ev) => { if (dragIdx >= 0) endDrag(ev, false); }));
  }

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      dragIdx = -1;
      dragStart = null;
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
