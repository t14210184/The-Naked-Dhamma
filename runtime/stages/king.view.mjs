// 國王的兩問 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Cards can also be dragged onto a track; dropping dispatches the same SEPARATE event as the
// buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/king.scene.mjs";
import { KING_CSS } from "./king.style.mjs";
import { TRACKS, bothSeparated, outcome, toneFor } from "./king.mjs";
import { CARD_H, CARD_W, PLACED_DX, REST, SVG_W, buildBackdrop, buildStageArt } from "./king.art.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";
const HEADING = { wish: text.headingWish, fruit: text.headingFruit };
const TRACK_CAPTION = { wish: text.wishCaption, fruit: text.fruitCaption };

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
  const uid = "king" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "king", "data-king": "1", "data-front": "", "data-outcome": "", "data-both": "0", "data-separated-wish": "0", "data-separated-fruit": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-king-style": "1" });
  style.textContent = KING_CSS;
  const tag = el_(doc, "p", { class: "king-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "king-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "king-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "king-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "king-act", "data-act": act }, label);
  const bWish = mk("separate-wish", text.separateWish, "king-separate");
  const bFruit = mk("separate-fruit", text.separateFruit, "king-separate");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bWish.setAttribute("aria-pressed", "false");
  bFruit.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "king-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.separateWish}、${text.separateFruit}` }, bWish, bFruit, bRetry, bReset);

  const trackBlocks = {};
  for (const track of TRACKS) {
    const entry = extras.trackCards[track];
    trackBlocks[track] = el_(doc, "div", { class: "king-track", "data-track-block": track, hidden: "" },
      el_(doc, "h4", null, HEADING[track]),
      el_(doc, "blockquote", { "data-track-quote": track }, entry.snippet, el_(doc, "cite", null, text.citeClaim(entry.field))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "king-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, trackBlocks.wish, trackBlocks.fruit,
    el_(doc, "p", { class: "king-note" }, text.trackNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "king-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "king-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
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
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-fence"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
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

  function placeCards(game) {
    for (const track of TRACKS) {
      const dx = game.separated[track] ? PLACED_DX[track] : 0;
      put(art.cards[track], `translate(${dx.toFixed(1)}px,0px)`);
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const f = game.front;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[f] : "";
      return TRACK_CAPTION[f] + sound + (bothSeparated(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.separated.wish && !game.separated.fruit) return prev && (prev.separated.wish || prev.separated.fruit) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothSeparated(game) ? "1" : "0");
    root.setAttribute("data-separated-wish", game.separated.wish ? "1" : "0");
    root.setAttribute("data-separated-fruit", game.separated.fruit ? "1" : "0");
    bWish.setAttribute("aria-pressed", String(game.front === "wish"));
    bFruit.setAttribute("aria-pressed", String(game.front === "fruit"));
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    placeCards(game);
    for (const track of TRACKS) trackBlocks[track].hidden = !game.separated[track];
    readoutEmpty.hidden = game.separated.wish || game.separated.fruit;
    const both = bothSeparated(game);
    const wasHidden = closing.hidden;
    closing.hidden = !both;
    return { closingJustShown: both && wasHidden };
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
      placeCards(before);
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [
    onNode(bWish, "click", () => act({ type: "SEPARATE", card: "wish", into: "wish" }, () => text.alreadyWish)),
    onNode(bFruit, "click", () => act({ type: "SEPARATE", card: "fruit", into: "fruit" }, () => text.alreadyFruit)),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); bWish.focus(); }),
  ];

  // ---- drag a card onto a track (the buttons above are the tap/keyboard alternative) ----
  let drag = null;
  const endDrag = (dispatchDrop) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeCards(game); return; }
    const rect = art.svg.getBoundingClientRect();
    const scale = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    const centreX = REST[d.card].x + CARD_W / 2 + d.baseDx + (d.lastX - d.startX) * scale;
    const into = centreX < SVG_W / 2 ? "wish" : "fruit";
    act({ type: "SEPARATE", card: d.card, into }, (before, ev) =>
      ev.card === ev.into ? (ev.card === "wish" ? text.alreadyWish : text.alreadyFruit) : (ev.card === "wish" ? text.crossWish : text.crossFruit));
  };
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX;
    if (Math.abs(e.clientX - drag.startX) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    const scale = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    put(art.cards[drag.card], `translate(${(drag.baseDx + (e.clientX - drag.startX) * scale).toFixed(1)}px,0px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  for (const track of TRACKS) {
    offs.push(onNode(art.cards[track], "pointerdown", (e) => {
      if (disposed || drag) return;
      if (e.preventDefault) e.preventDefault();
      const game = lastGame || ctx.getState().game;
      drag = { card: track, id: e.pointerId, startX: e.clientX, lastX: e.clientX, baseDx: game.separated[track] ? PLACED_DX[track] : 0, moved: false };
      root.setAttribute("data-dragging", "1");
      if (win) {
        win.addEventListener("pointermove", onDragMove);
        win.addEventListener("pointerup", onDragUp);
        win.addEventListener("pointercancel", onDragCancel);
      }
    }));
  }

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
