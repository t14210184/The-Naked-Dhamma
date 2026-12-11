// 八念行囊 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the small items can also be dragged
// into the bag or back onto the table, but the buttons always do the same thing. The view
// never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): hand-made paper-cut layers with a
// clay-and-wood material look, not a reconstruction of any historical scene.
// There is no person in the picture at all: only a table, eight small items and a travel bag.
import scene, { extras, text } from "../../content/scenes/eight-thoughts.scene.mjs";
import { EIGHT_THOUGHTS_CSS } from "./eight-thoughts.style.mjs";
import { THOUGHTS, allPackedEver, isFull, outcome, packedCount, toneFor } from "./eight-thoughts.mjs";
import { SVG_W, SVG_H, buildBackdrop, buildStageArt, tokenSpots } from "./eight-thoughts.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

const labelOf = (key) => extras.thoughtCards[key].snippet;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// (Art lives in eight-thoughts.art.mjs: layered paper-cut backdrop + clay/wood stage art.)

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "eight-thoughts" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "eight-thoughts", "data-eight-thoughts": "1", "data-count": "0", "data-full": "0", "data-ever": "0", "data-outcome": "", "data-last": "", "data-calm": "0" };
  for (const k of THOUGHTS) rootAttrs[`data-packed-${k}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-eight-thoughts-style": "1" });
  style.textContent = EIGHT_THOUGHTS_CSS;
  const tag = el_(doc, "p", { class: "eight-thoughts-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "eight-thoughts-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "eight-thoughts-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "eight-thoughts-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "eight-thoughts-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "eight-thoughts-act", "data-act": act }, label);
  const packButtons = {};
  for (const k of THOUGHTS) {
    const b = mk(`pack-${k}`, text.packLabel(labelOf(k)), "eight-thoughts-pack");
    b.setAttribute("aria-pressed", "false");
    packButtons[k] = b;
  }
  const bUnpackAll = mk("unpack-all", text.unpackAll, "eight-thoughts-pack");
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "eight-thoughts-actions", role: "group", "aria-label": `${scene.verbLabel}：${THOUGHTS.map(labelOf).join("、")}` },
    ...THOUGHTS.map((k) => packButtons[k]), bUnpackAll, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutFull = el_(doc, "p", { "data-readout-full": "1" }, text.readoutFull);
  const readout = el_(doc, "section", { class: "eight-thoughts-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutFull,
    el_(doc, "p", { class: "eight-thoughts-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "eight-thoughts-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.citeClaim("differences")),
    el_(doc, "p", { "data-differences": "1" }, extras.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.citeClaim("limitations")),
    el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "eight-thoughts-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="far-reeds"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });

  const applyCalm = () => {
    root.setAttribute("data-calm", calm() ? "1" : "0");
    parallax.setReducedMotion(calm());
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
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    return game.inBag[tokenSpots[i].key] ? tokenSpots[i].packed : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < THOUGHTS.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 45}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const k of THOUGHTS) {
      if (!game.inBag[k]) continue;
      const entry = extras.thoughtCards[k];
      rows.push(el_(doc, "li", { "data-row": k }, entry.snippet,
        el_(doc, "span", { class: "eight-thoughts-row-cite" }, text.citeClaim(entry.field))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutFull.hidden = !isFull(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const soundOn = ctx.audio && ctx.audio.enabled;
    if (game.lastAction === "pack" && game.last) {
      const sound = soundOn ? text.sound.pack : "";
      return text.packedCaption(labelOf(game.last)) + sound + (isFull(game) ? text.fullCaption : text.stillMore);
    }
    if (game.lastAction === "unpack" && game.last) {
      const sound = soundOn ? text.sound.unpack : "";
      return text.unpackedCaption(labelOf(game.last)) + sound + text.stillMore;
    }
    if (game.lastAction === "unpackAll") {
      const sound = soundOn ? text.sound.unpackAll : "";
      return text.unpackAllCaption + sound;
    }
    if (packedCount(game) === 0 && THOUGHTS.every((k) => !game.packedEver[k]))
      return prev && THOUGHTS.some((k) => prev.packedEver[k]) ? text.resetCaption : text.startCaption;
    return text.startCaption;
  }

  function render(game) {
    const count = packedCount(game);
    const full = isFull(game);
    root.setAttribute("data-count", String(count));
    root.setAttribute("data-full", full ? "1" : "0");
    root.setAttribute("data-ever", allPackedEver(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-last", game.last || "");
    for (const k of THOUGHTS) {
      root.setAttribute(`data-packed-${k}`, game.inBag[k] ? "1" : "0");
      packButtons[k].setAttribute("aria-pressed", String(game.inBag[k]));
      packButtons[k].textContent = game.inBag[k] ? text.unpackLabel(labelOf(k)) : text.packLabel(labelOf(k));
    }
    // Unpack-all stays operable when the bag is empty (it announces why there is nothing to do), so it
    // must not carry aria-disabled: that state is treated as disabled for clicking. Dim it with data-idle instead.
    bUnpackAll.setAttribute("data-idle", String(count === 0));
    placeTokens(game);
    renderReadout(game);
    const ever = allPackedEver(game);
    const wasHidden = closing.hidden;
    closing.hidden = !ever;
    return { closingJustShown: ever && wasHidden };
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
    if (game.lastAction && (game.lastAction !== prev.lastAction || game.last !== prev.last)) {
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
  const toggle = (k) => {
    if (ctx.getState().game.inBag[k]) act({ type: "UNPACK", thought: k }, text.alreadyUnpacked(labelOf(k)));
    else act({ type: "PACK", thought: k }, text.alreadyPacked(labelOf(k)));
  };
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const k of THOUGHTS) offs.push(on(packButtons[k], "click", () => toggle(k)));
  offs.push(
    on(bUnpackAll, "click", () => act({ type: "UNPACK_ALL" }, text.nothingToUnpackAll)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); packButtons[THOUGHTS[0]].focus(); }),
  );

  // ---- drag an item (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop targets are the visible bag / table themselves: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    if (inside(art.bag)) return { kind: "pack" };
    if (inside(art.table)) return { kind: "unpack" };
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    const key = tokenSpots[i].key;
    if (zone && zone.kind === "pack") act({ type: "PACK", thought: key }, text.alreadyPacked(labelOf(key)));
    else if (zone && zone.kind === "unpack") act({ type: "UNPACK", thought: key }, text.alreadyUnpacked(labelOf(key)));
    else if (zone === null && ev && !cancelled) { setCaption(text.droppedMiddle); ctx.announce(text.droppedMiddle); }
    // snap back (also after a successful dispatch the store update re-places every token)
    placeTokens(ctx.getState().game);
  }
  function moveDrag(i, ev) {
    if (dragIdx !== i || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const from = tokenSpots[i].home;
    put(art.parts[i].gx, `translate(${(nx - from.x).toFixed(1)}px,0px)`);
    put(art.parts[i].gy, `translate(0px,${(ny - from.y).toFixed(1)}px)`);
  }
  function beginDrag(i, ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = i;
    dragStart = { p, spot: { ...currentSpots[i] } };
    try { art.parts[i].gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  art.parts.forEach(({ gx }, i) => {
    offs.push(on(gx, "pointerdown", (ev) => beginDrag(i, ev)));
    offs.push(on(gx, "pointermove", (ev) => moveDrag(i, ev)));
    offs.push(on(gx, "pointerup", (ev) => endDrag(ev, false)));
    offs.push(on(gx, "pointercancel", (ev) => endDrag(ev, true)));
    offs.push(on(gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  });
  // Forgiving grab: a stage press that lands on no token (e.g. the item is still travelling
  // back after an unpack-all) grabs the nearest item within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < THOUGHTS.length; i++) {
      const d = Math.hypot(p.x - currentSpots[i].x, p.y - currentSpots[i].y);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) beginDrag(best, ev);
  }));
  // The drag also finishes when pointerup lands anywhere on the stage (not only with capture):
  // endDrag is guarded by dragIdx, so whichever handler runs first ends it, the rest no-op.
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(dragIdx, ev); }));
  offs.push(on(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.svg, "pointercancel", (ev) => endDrag(ev, true)));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
