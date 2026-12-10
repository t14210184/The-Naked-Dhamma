// 毒箭譬喻 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only path);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and it demonstrates order only — it never shows a result being calculated.
// AGY-NOTE: tests/v2/arrow/harness/harness.mjs (outside allowed_paths) passes ctx.comfort as a bare
// boolean instead of { on: boolean } from runtime/core/lifecycle.mjs; isComfort() reads ctx.comfort.on
// when ctx.comfort is an object and falls back to ctx.comfort / html.classList.contains("comfort").
import scene, { extras, text } from "../../content/scenes/arrow.scene.mjs";
import { ARROW_CSS } from "./arrow.style.mjs";
import { CHOICES, bothTried, outcome, toneFor } from "./arrow.mjs";
import { buildArrowProp, buildBackdrop, buildStageArt } from "./arrow.art.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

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
  const uid = "arrow" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "arrow", "data-arrow": "1", "data-first": "", "data-outcome": "", "data-both": "0", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-arrow-style": "1" });
  style.textContent = ARROW_CSS;
  const tag = el_(doc, "p", { class: "arrow-tag" }, `${text.tag}　·　${text.orderTag}`);
  const invite = el_(doc, "p", { class: "arrow-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "arrow-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  // Keep each "？" glyph at full strength while its card waits dimmed (the card
  // group's opacity would wash the glyph to ~1.3:1): move the glyph into its own
  // wrapper carrying the card's transform, still inside the bobbing questions
  // group. The card paper and stage are fixed light cream in both themes, and
  // the glyph fill (#7b3b27, see .a-qmark text) reaches >= 4.5:1 on them.
  for (const card of art.questions.querySelectorAll(".a-qcard")) {
    const glyph = card.querySelector("text");
    if (!glyph) continue;
    const wrap = h(doc, "g", { class: "a-qmark", transform: card.getAttribute("transform") || "" });
    glyph.remove();
    wrap.appendChild(glyph);
    art.questions.appendChild(wrap);
  }
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "arrow-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "arrow-act", "data-act": act }, label);
  const bCare = mk("care-first", text.careFirst, "arrow-first");
  const bAsk = mk("ask-first", text.askFirst, "arrow-first");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bCare.setAttribute("aria-pressed", "false");
  bAsk.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "arrow-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.careFirst}、${text.askFirst}` }, bCare, bAsk, bRetry, bReset);

  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutBoth = el_(doc, "p", { "data-readout-both": "1" });
  const readout = el_(doc, "section", { class: "arrow-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutBoth,
    el_(doc, "p", { class: "arrow-note" }, text.readoutNote),
    el_(doc, "p", { class: "arrow-note" }, text.soundNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "arrow-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "arrow-note" }, text.saidNote), ...said,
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

  // the struck figure (centre) and the healer (right edge, waiting until called first)
  const struck = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 150, y: 212, seed: hashSeed("arrow-struck"), reducedMotion: calm(), doc });
  const healerWrap = h(doc, "g", { class: "a-healer-wrap", "data-part": "healer-wrap" });
  art.svg.appendChild(healerWrap);
  const healer = createPuppet(healerWrap, { kind: "elder", palette: {}, scale: 0.92, x: 266, y: 212, seed: hashSeed("arrow-healer"), reducedMotion: calm(), doc });
  art.svg.appendChild(buildArrowProp(doc, palette)); // the arrow stays beside the struck figure, above both puppets

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="courtyard"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });

  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    struck.setReducedMotion(c);
    healer.setReducedMotion(c);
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

  function renderReadout(game) {
    const rows = [];
    if (game.tried.care) rows.push(el_(doc, "li", { "data-row": "care" }, text.readoutCare));
    if (game.tried.ask) rows.push(el_(doc, "li", { "data-row": "ask" }, text.readoutAsk));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutBoth.hidden = !bothTried(game);
    readoutBoth.textContent = bothTried(game) ? text.readoutBoth : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const f = game.first;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[f] : "";
      return (f === "care" ? text.careCaption : text.askCaption) + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.care && !game.tried.ask) return prev && (prev.tried.care || prev.tried.ask) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const f = game.first;
    root.setAttribute("data-first", f || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    bCare.setAttribute("aria-pressed", String(f === "care"));
    bAsk.setAttribute("aria-pressed", String(f === "ask"));
    bRetry.setAttribute("aria-disabled", String(f === null));
    // healer: waits dim at the right edge, or steps in close when care comes first
    put(healerWrap, f === "care" ? "translate(-54px,0px)" : "translate(0px,0px)");
    healerWrap.style.opacity = f === "care" ? "1" : "0.45";
    healerWrap.setAttribute("data-healer", f === "care" ? "near" : "waiting");
    // the struck figure looks toward what was put first
    if (f === "care") { struck.lookAt(240, 150); struck.setExpression("content"); healer.lookAt(150, 150); }
    else if (f === "ask") { struck.lookAt(56, 84); struck.setExpression("grimace"); healer.lookAt(150, 150); }
    else { struck.lookAt(150, 190); struck.setExpression("grimace"); healer.lookAt(150, 150); }
    struck.setPose("rest");
    healer.setPose("rest");
    renderReadout(game);
    const both = bothTried(game);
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
    if (game.first && game.first !== prev.first) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      struck.react(game.first === "care" ? "content" : "grimace");
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const on = (node, fn) => { node.addEventListener("click", fn); return () => node.removeEventListener("click", fn); };
  const offs = [
    on(bCare, () => act({ type: "CHOOSE_FIRST", choice: "care" }, text.alreadyCare)),
    on(bAsk, () => act({ type: "CHOOSE_FIRST", choice: "ask" }, text.alreadyAsk)),
    on(bRetry, () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bCare.focus(); }),
  ];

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
      struck.dispose();
      healer.dispose();
      root.remove();
    },
  };
}
