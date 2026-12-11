// 世間空 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Covers can also be dragged onto a window frame; the drop point must lie inside that visible
// frame element's own bounding box (getBoundingClientRect), and a drop dispatches the same OPEN
// event as the buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern hand-made paper-cut illustration (現代改編／示意) with a clay/wood material look:
// not a reconstruction of any historical scene, and it shows no person at all — only the six named
// windows with cotton curtains, clay cover plates and the abstract marks behind the curtains.
import scene, { extras, text } from "../../content/scenes/empty-world.scene.mjs";
import { EMPTY_WORLD_CSS } from "./empty-world.style.mjs";
import { WINDOWS, allOpened, outcome, toneFor } from "./empty-world.mjs";
import { SVG_W, SVG_H, CURTAIN_LIFT, COVER_CENTRE, buildBackdrop, buildStageArt } from "./empty-world.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// (Art lives in empty-world.art.mjs: layered paper-cut backdrop + wood/cotton/clay stage art.)

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "empty-world" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "empty-world", "data-empty-world": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-opened-count": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-empty-world-style": "1" });
  style.textContent = EMPTY_WORLD_CSS;
  const tag = el_(doc, "p", { class: "empty-world-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "empty-world-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "empty-world-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "empty-world-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "empty-world-note" }, text.dragHint);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "empty-world-act", "data-act": act }, label);
  const openBtns = {};
  for (const sense of WINDOWS) {
    openBtns[sense] = mk(`open-${sense}`, text.openLabel(text.windowNames[sense]), "empty-world-open");
    openBtns[sense].setAttribute("aria-pressed", "false");
  }
  const bClose = mk("close", text.closeFront);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "empty-world-actions", role: "group", "aria-label": `${scene.verbLabel}：${WINDOWS.map((w) => text.openLabel(text.windowNames[w])).join("、")}` },
    ...WINDOWS.map((w) => openBtns[w]), bClose, bReset);

  const citeFor = (entry) => entry.sourceId === scene.claim ? text.citeClaim(entry.field) : text.citeEvidence(entry.sourceId, entry.field);
  const cardBlocks = {};
  for (const sense of WINDOWS) {
    const entry = extras.windowCards[sense];
    cardBlocks[sense] = el_(doc, "div", { class: "empty-world-windowcard", "data-windowcard": sense, hidden: "" },
      el_(doc, "h4", null, text.windowNames[sense]),
      el_(doc, "blockquote", { "data-window-quote": sense }, entry.snippet, el_(doc, "cite", null, citeFor(entry))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "empty-world-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, ...WINDOWS.map((w) => cardBlocks[w]),
    el_(doc, "p", { class: "empty-world-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "empty-world-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "empty-world-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  // Parallax moves only the decorative backdrop layers (board / ledge / base), never the
  // interactive window svg, so drag hit-testing against the frame boxes cannot shift mid-drag.
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="board"]'), depth: 0.18 },
    { el: artBg.querySelector('[data-layer="ledge"]'), depth: 0.38 },
    { el: artBg.querySelector('[data-layer="base"]'), depth: 0.55 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    root.setAttribute("data-calm", calm() ? "1" : "0");
    parallax.setReducedMotion(calm());
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort === "object" && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;

  function placeCurtains(game) {
    for (const sense of WINDOWS) put(art.curtains[sense], `translate(0px,${game.front === sense ? -CURTAIN_LIFT : 0}px)`);
  }
  function placeCovers() {
    for (const sense of WINDOWS) put(art.covers[sense], "translate(0px,0px)");
  }
  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }
  function messageFor(prev, game) {
    const f = game.front;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.soundOpen : "";
      return text.openedCaption(text.windowNames[f]) + sound + (allOpened(game) ? text.bothCaption : text.tryOther);
    }
    if (!WINDOWS.some((w) => game.opened[w])) return prev && WINDOWS.some((w) => prev.opened[w]) ? text.resetCaption : text.startCaption;
    return text.closedCaption;
  }
  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allOpened(game) ? "1" : "0");
    root.setAttribute("data-opened-count", String(WINDOWS.filter((w) => game.opened[w]).length));
    for (const sense of WINDOWS) {
      openBtns[sense].setAttribute("aria-pressed", String(game.front === sense));
      cardBlocks[sense].hidden = !game.opened[sense];
    }
    bClose.setAttribute("aria-disabled", String(game.front === null));
    readoutEmpty.hidden = WINDOWS.some((w) => game.opened[w]);
    placeCurtains(game);
    placeCovers();
    const all = allOpened(game);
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
    if (game.front && game.front !== prev.front) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) {
      placeCovers();
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [];
  for (const sense of WINDOWS) {
    offs.push(onNode(openBtns[sense], "click", () => act({ type: "OPEN", into: sense }, () => text.alreadyOpen(text.windowNames[sense]))));
  }
  offs.push(
    onNode(bClose, "click", () => act({ type: "CLOSE" }, () => text.nothingToClose)),
    onNode(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); openBtns.eye.focus(); }),
  );

  // ---- drag a cover onto a window frame (the buttons above are the tap/keyboard alternative) ----
  // Drop rule: the pointer-up point must lie inside the target frame element's own bounding box.
  let drag = null;
  function frameAt(clientX, clientY) {
    for (const sense of WINDOWS) {
      const r = art.frames[sense].getBoundingClientRect();
      if (r && r.width > 0 && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) return sense;
    }
    return null;
  }
  const endDrag = (dispatchDrop) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeCovers(); return; }
    const into = frameAt(d.lastX, d.lastY);
    if (!into) {
      placeCovers();
      setCaption(text.droppedOutside);
      ctx.announce(text.droppedOutside);
      return;
    }
    if (into !== d.sense) {
      placeCovers();
      const msg = text.crossDrop(text.windowNames[d.sense]);
      setCaption(msg);
      ctx.announce(msg);
      return;
    }
    act({ type: "OPEN", into: d.sense }, () => text.alreadyOpen(text.windowNames[d.sense]));
  };
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    const sx = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    const sy = rect && rect.height > 0 ? SVG_H / rect.height : 1;
    put(art.covers[drag.sense], `translate(${((e.clientX - drag.startX) * sx).toFixed(1)}px,${((e.clientY - drag.startY) * sy).toFixed(1)}px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; drag.lastY = e.clientY; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  function svgPoint(e) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((e.clientX - r.left) * SVG_W) / r.width, y: ((e.clientY - r.top) * SVG_H) / r.height };
  }
  function beginDrag(sense, e) {
    if (disposed || drag) return;
    if (e.preventDefault) e.preventDefault();
    drag = { sense, id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
    root.setAttribute("data-dragging", "1");
    if (win) {
      win.addEventListener("pointermove", onDragMove);
      win.addEventListener("pointerup", onDragUp);
      win.addEventListener("pointercancel", onDragCancel);
    }
  }
  for (const sense of WINDOWS) {
    offs.push(onNode(art.covers[sense], "pointerdown", (e) => beginDrag(sense, e)));
  }
  // Forgiving grab (same pattern as giving/friend): a stage press that lands near a cover
  // grabs the nearest cover within reach instead of missing the small plate entirely.
  // The cover's own pointerdown runs first (bubbling), so a direct grab is unchanged.
  offs.push(onNode(art.svg, "pointerdown", (e) => {
    if (disposed || drag) return;
    const p = svgPoint(e);
    if (!p) return;
    let best = null, bestD = 30;
    for (const sense of WINDOWS) {
      const c = COVER_CENTRE[sense];
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bestD) { bestD = d; best = sense; }
    }
    if (best) beginDrag(best, e);
  }));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDrag(false);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
