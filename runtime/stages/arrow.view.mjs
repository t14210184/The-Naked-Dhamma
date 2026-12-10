// 毒箭譬喻 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only path);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and it demonstrates order only — it never shows a result being calculated.
import scene, { extras, text } from "../../content/scenes/arrow.scene.mjs";
import { ARROW_CSS } from "./arrow.style.mjs";
import { CHOICES, bothTried, outcome, toneFor } from "./arrow.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 6 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 52, cy: 42, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q50 74 104 108 Q140 84 184 112 L184 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M130 126 Q210 84 272 110 Q300 96 332 118 L332 138 L130 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, s] of [[26, 1], [70, 0.85], [112, 1.1], [228, 0.9], [292, 1.05]]) { // tufts on the far bank
    for (let k = -1; k <= 1; k++) mid.appendChild(h(doc, "path", { d: `M${x + k * 4} 140 Q${x + k * 6 + 3} ${140 - 18 * s} ${x + k * 9} ${140 - 25 * s}`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(mid);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 136 L320 136 L320 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 136 L320 136 L320 158 L0 158 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));
  // a few flat stones on the ground
  for (const [x, y, rx] of [[58, 222, 13], [238, 228, 16], [150, 232, 11]]) {
    svg.appendChild(piece(path(`M${x - rx} ${y} Q${x} ${y - 5} ${x + rx} ${y} Q${x} ${y + 4} ${x - rx} ${y} Z`), shade(palette.ochre, -0.18), { shadow: false, edgeWidth: 1.2 }));
  }

  // question cards (top-left): plain paper cards with a "？" glyph, staggered in when questions come first
  const questions = h(doc, "g", { "data-part": "questions", class: "a-qbob" });
  const cardSpots = [[20, 58, -5], [30, 88, 3], [16, 118, -2]];
  cardSpots.forEach(([x, y, rot], i) => {
    const card = h(doc, "g", { class: "a-qcard", "data-card": i, transform: `rotate(${rot} ${x + 38} ${y + 13})` });
    card.style.transitionDelay = `${i * 160}ms`;
    const rect = h(doc, "rect", { x, y, width: 76, height: 26, rx: 7, fill: "#fffaf0", stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.4" });
    const mark = h(doc, "text", { x: x + 38, y: y + 19, "text-anchor": "middle", "font-size": "17", fill: shade(palette.terracotta, -0.25), "font-family": "inherit" }, doc.createTextNode("？"));
    card.appendChild(rect); card.appendChild(mark);
    questions.appendChild(card);
  });
  svg.appendChild(questions);

  // care mark near the healer (top-right): a plain plus in a paper circle, shown when care comes first
  const caremark = h(doc, "g", { "data-part": "caremark", class: "a-caremark" });
  caremark.appendChild(h(doc, "circle", { cx: 272, cy: 92, r: 15, fill: "#fffaf0", stroke: shade(palette.terracotta, -0.2), "stroke-width": "1.6" }));
  caremark.appendChild(h(doc, "path", { d: "M272 83 L272 101 M263 92 L281 92", stroke: palette.terracotta, "stroke-width": "3.4", "stroke-linecap": "round" }));
  svg.appendChild(caremark);
  return { svg, far, mid, questions, caremark };
}

// The arrow prop beside the struck figure's torso (a stylised paper shaft; no wound is drawn).
function buildArrowProp(doc, palette) {
  const g = h(doc, "g", { "data-part": "arrow-prop", class: "a-arrowprop" });
  g.appendChild(h(doc, "path", { d: "M172 134 L214 118", stroke: "#6b4a2f", "stroke-width": "3.4", "stroke-linecap": "round" }));
  g.appendChild(pieceArrowHead(doc));
  for (const [cx, cy, rot] of [[218, 115, -25], [220, 124, 15]]) {
    g.appendChild(h(doc, "ellipse", { cx, cy, rx: 10, ry: 3.6, fill: palette.terracotta, stroke: "#f4ecd8", "stroke-width": "1", transform: `rotate(${rot} ${cx} ${cy})` }));
  }
  return g;
}
function pieceArrowHead(doc) {
  return h(doc, "path", { d: "M158 132 L176 139 L160 142 Z", fill: "#8a7a63", stroke: "#f4ecd8", "stroke-width": "1", "stroke-linejoin": "round" });
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "arrow" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "arrow", "data-arrow": "1", "data-first": "", "data-outcome": "", "data-both": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-arrow-style": "1" });
  style.textContent = ARROW_CSS;
  const tag = el_(doc, "p", { class: "arrow-tag" }, `${text.tag}　·　${text.orderTag}`);
  const invite = el_(doc, "p", { class: "arrow-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "arrow-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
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

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  // the struck figure (centre) and the healer (right edge, waiting until called first)
  const struck = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 150, y: 212, seed: hashSeed("arrow-struck"), reducedMotion: calm(), doc });
  const healerWrap = h(doc, "g", { class: "a-healer-wrap", "data-part": "healer-wrap" });
  art.svg.appendChild(healerWrap);
  const healer = createPuppet(healerWrap, { kind: "elder", palette: {}, scale: 0.92, x: 266, y: 212, seed: hashSeed("arrow-healer"), reducedMotion: calm(), doc });
  art.svg.appendChild(buildArrowProp(doc, palette)); // the arrow stays beside the struck figure, above both puppets
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    struck.setReducedMotion(c);
    healer.setReducedMotion(c);
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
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
      if (mo) mo.disconnect();
      parallax.dispose();
      struck.dispose();
      healer.dispose();
      root.remove();
    },
  };
}
