// 慈心片刻 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only step);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): a long three-segment bar for the
// repeated giving of food, and one tiny bar for a single milking-moment of loving-kindness, set side
// by side so their lengths can be compared with the eyes. The lengths are a labelled model only.
import scene, { extras, text } from "../../content/scenes/metta.scene.mjs";
import { METTA_CSS } from "./metta.style.mjs";
import { LENGTH_UNITS, VIEWS, bothSeen, lengthOf, outcome, toneFor } from "./metta.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const GIFT_TRACK = { x: 20, y: 44, w: 240, h: 24 };
const METTA_TRACK = { x: 20, y: 92, w: 240, h: 16 };
const LOOK = { gift: { x: 140, y: 56 }, metta: { x: 44, y: 100 }, rest: { x: 160, y: 120 } };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function pot(doc, x, y) {
  const g = h(doc, "g", { transform: `translate(${x} ${y})` });
  g.appendChild(h(doc, "path", { d: "M-8 -6 L8 -6 L6 5 Q0 8 -6 5 Z", fill: "#fff3d6", stroke: "#a97a3f", "stroke-width": "1.4" }));
  g.appendChild(h(doc, "path", { d: "M-6 -9 L6 -9", stroke: "#a97a3f", "stroke-width": "2", "stroke-linecap": "round" }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 5 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun (a flat disk, no glow), drifting clouds and hills
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 272, cy: 40, r: 15, fill: "#f6e9bf" }));
  const clouds = h(doc, "g", { class: "m-clouds", "data-part": "clouds" });
  for (const [x, y, rx] of [[44, 24, 22], [128, 16, 16], [206, 28, 19]]) {
    clouds.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx, ry: 6, fill: "#fffaf0", opacity: "0.85" }));
  }
  far.appendChild(clouds);
  far.appendChild(piece(path("M-10 150 Q60 108 120 138 Q180 112 240 140 Q290 122 332 146 L332 168 L-10 168 Z"), shade(palette.moss, 0.25), { shadow: false }));
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, s] of [[18, 1], [52, 0.8], [88, 1.1], [282, 0.9], [304, 1.1]]) { // reeds on the far bank
    for (let k = -1; k <= 1; k++) mid.appendChild(h(doc, "path", { d: `M${x + k * 4} 168 Q${x + k * 6 + 3} ${168 - 18 * s} ${x + k * 9} ${168 - 26 * s}`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(mid);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 164 L332 164 L330 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));

  // gift track: one long bar in three segments (morning, midday, evening), each segment with pots.
  // The segment count follows the wording (three times); the pots are illustrative marks, not a count.
  const giftTrack = h(doc, "g", { "data-part": "gift-track" });
  giftTrack.appendChild(h(doc, "rect", { x: GIFT_TRACK.x, y: GIFT_TRACK.y, width: GIFT_TRACK.w, height: GIFT_TRACK.h, rx: 10, fill: "none", stroke: "#8a6a3b", "stroke-width": "2", "stroke-dasharray": "5 4" }));
  svg.appendChild(giftTrack);
  const giftBar = h(doc, "g", { "data-part": "gift-bar" });
  const segs = [];
  const segFills = [shade(palette.terracotta, 0.12), palette.terracotta, shade(palette.terracotta, -0.12)];
  for (let i = 0; i < 3; i++) {
    const g = h(doc, "g", { class: "m-seg", "data-seg": i, opacity: "0" });
    g.appendChild(h(doc, "rect", { x: GIFT_TRACK.x + 2 + i * 80, y: GIFT_TRACK.y + 2, width: 76, height: GIFT_TRACK.h - 4, rx: 8, fill: segFills[i] }));
    for (let j = 0; j < 3; j++) g.appendChild(pot(doc, GIFT_TRACK.x + 22 + i * 80 + j * 22, GIFT_TRACK.y + GIFT_TRACK.h / 2 + 1));
    giftBar.appendChild(g);
    segs.push(g);
  }
  svg.appendChild(giftBar);

  // metta track: the same outline, but the filled bar is one tiny slice at the left end.
  const mettaTrack = h(doc, "g", { "data-part": "metta-track" });
  mettaTrack.appendChild(h(doc, "rect", { x: METTA_TRACK.x, y: METTA_TRACK.y, width: METTA_TRACK.w, height: METTA_TRACK.h, rx: 8, fill: "none", stroke: "#8a6a3b", "stroke-width": "2", "stroke-dasharray": "5 4" }));
  svg.appendChild(mettaTrack);
  const mettaBar = h(doc, "rect", { class: "m-barfill", "data-part": "metta-bar", x: METTA_TRACK.x + 2, y: METTA_TRACK.y + 2, width: Math.max(4, Math.round((LENGTH_UNITS.metta / LENGTH_UNITS.gift) * GIFT_TRACK.w)), height: METTA_TRACK.h - 4, rx: 4, fill: shade(palette.moss, -0.15), opacity: "0" });
  svg.appendChild(mettaBar);
  // tick marks along the empty metta track so the eye can travel the full length it is being compared with
  const ticks = h(doc, "g", { "data-part": "metta-ticks" });
  for (let i = 1; i < 6; i++) ticks.appendChild(h(doc, "path", { d: `M${METTA_TRACK.x + (METTA_TRACK.w / 6) * i} ${METTA_TRACK.y + 3} L${METTA_TRACK.x + (METTA_TRACK.w / 6) * i} ${METTA_TRACK.y + METTA_TRACK.h - 3}`, stroke: "#8a6a3b", "stroke-width": "1.4", opacity: "0.6" }));
  svg.appendChild(ticks);

  // a cow with a bucket at the right of the ground (the milking-moment illustration)
  const cow = h(doc, "g", { "data-part": "cow", transform: "translate(262 196)" });
  cow.appendChild(h(doc, "rect", { x: -18, y: 8, width: 6, height: 18, rx: 3, fill: "#d9c9a3" }));
  cow.appendChild(h(doc, "rect", { x: 12, y: 8, width: 6, height: 18, rx: 3, fill: "#d9c9a3" }));
  cow.appendChild(h(doc, "ellipse", { cx: 0, cy: 0, rx: 27, ry: 14, fill: "#efe6d0", stroke: "#b8a888", "stroke-width": "1.4" }));
  cow.appendChild(h(doc, "circle", { cx: -8, cy: -3, r: 5, fill: "#b08954" }));
  cow.appendChild(h(doc, "circle", { cx: 10, cy: 4, r: 4, fill: "#b08954" }));
  cow.appendChild(h(doc, "ellipse", { cx: -26, cy: -6, rx: 10, ry: 8, fill: "#efe6d0", stroke: "#b8a888", "stroke-width": "1.4" }));
  cow.appendChild(h(doc, "ellipse", { cx: 14, cy: 12, rx: 7, ry: 5, fill: "#e5b8a2" }));
  cow.appendChild(h(doc, "path", { d: "M8 18 L24 18 L21 32 Q16 34 11 32 Z", fill: "#9db8b4", stroke: "#6d8a86", "stroke-width": "1.2" }));
  cow.appendChild(h(doc, "path", { d: "M16 17 L16 8", stroke: "#e8ddc2", "stroke-width": "2", "stroke-linecap": "round" }));
  svg.appendChild(cow);

  return { svg, far, mid, segs, mettaBar };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "metta" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "metta", "data-metta": "1", "data-view": "", "data-outcome": "", "data-both": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-metta-style": "1" });
  style.textContent = METTA_CSS;
  const tag = el_(doc, "p", { class: "metta-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "metta-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "metta-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "metta-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "metta-act", "data-act": act }, label);
  const bGift = mk("show-gift", text.showGift, "metta-show");
  const bMetta = mk("show-metta", text.showMetta, "metta-show");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bGift.setAttribute("aria-pressed", "false");
  bMetta.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "metta-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.showGift}、${text.showMetta}` }, bGift, bMetta, bRetry, bReset);

  const readoutCommon = el_(doc, "p", { "data-readout-common": "1" }, text.readoutCommon);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCompare = el_(doc, "p", { "data-readout-compare": "1" });
  const readout = el_(doc, "section", { class: "metta-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutCommon, readoutEmpty, readoutList, readoutCompare,
    el_(doc, "p", { class: "metta-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, `（登錄摘要，非經文逐字）｜命題 ${scene.claim}｜證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "metta-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "metta-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.1, x: 160, y: 224, seed: hashSeed("metta"), reducedMotion: calm(), doc });
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    puppet.setReducedMotion(c);
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  const nameOf = { gift: text.giftLabel, metta: text.mettaLabel };

  function placeBars(view) {
    art.segs.forEach((g, i) => {
      if (g.style) g.style.transitionDelay = view === "gift" ? `${i * 180}ms` : "0ms";
      g.style.opacity = view === "gift" ? "1" : "0";
      put(g, "");
    });
    if (art.mettaBar.style) art.mettaBar.style.transitionDelay = "0ms";
    art.mettaBar.style.opacity = view === "metta" ? "1" : "0";
  }

  function renderReadout(game) {
    const rows = [];
    for (const v of VIEWS) {
      if (!game.seen[v]) continue;
      const pct = Math.round((lengthOf(v) / LENGTH_UNITS.gift) * 10000) / 100;
      const fill = el_(doc, "div", { class: "metta-bar-fill", "data-barfill": v, style: `width:${pct}%` });
      const track = el_(doc, "div", { class: "metta-bar-track", "aria-hidden": "true" }, fill);
      rows.push(el_(doc, "li", { "data-row": v }, text.readoutRow(nameOf[v], String(lengthOf(v))), track));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutCommon.hidden = rows.length === 0;
    readoutCompare.hidden = !bothSeen(game);
    readoutCompare.textContent = bothSeen(game) ? text.readoutCompare() : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const v = game.view;
    if (v) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[v] : "";
      return (v === "gift" ? text.giftCaption : text.mettaCaption) + sound + (bothSeen(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.seen.gift && !game.seen.metta) return prev && (prev.seen.gift || prev.seen.metta) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const v = game.view;
    root.setAttribute("data-view", v || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothSeen(game) ? "1" : "0");
    bGift.setAttribute("aria-pressed", String(v === "gift"));
    bMetta.setAttribute("aria-pressed", String(v === "metta"));
    bRetry.setAttribute("aria-disabled", String(v === null));
    placeBars(v);
    // the person: looks at the bar that is showing; no judgment, just looking
    const target = LOOK[v || "rest"];
    puppet.lookAt(target.x, target.y);
    puppet.setPose("rest");
    puppet.setExpression(v ? "curious" : "neutral");
    renderReadout(game);
    const both = bothSeen(game);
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
    if (game.view && game.view !== prev.view) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      puppet.react("curious");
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
    on(bGift, () => act({ type: "SHOW", into: "gift" }, text.alreadyGift)),
    on(bMetta, () => act({ type: "SHOW", into: "metta" }, text.alreadyMetta)),
    on(bRetry, () => act({ type: "CLEAR" }, text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bGift.focus(); }),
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
      puppet.dispose();
      root.remove();
    },
  };
}
