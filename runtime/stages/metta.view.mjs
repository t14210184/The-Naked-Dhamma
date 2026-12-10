// 慈心片刻 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap, Enter and Space all work; there is no drag-only step);
// the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): a long three-segment bar with clay cooking pots
// for the repeated giving of food, and one tiny bar beside a milking moment for loving-kindness, set side
// by side so their lengths can be compared with the eyes. The lengths are a labelled model only.
import scene, { extras, text } from "../../content/scenes/metta.scene.mjs";
import { METTA_CSS } from "./metta.style.mjs";
import { LENGTH_UNITS, VIEWS, bothSeen, lengthOf, outcome, toneFor } from "./metta.mjs";
import { LOOK, buildBackdrop, buildStageArt } from "./metta.art.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";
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
  const uid = "metta" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "metta", "data-metta": "1", "data-view": "", "data-outcome": "", "data-both": "0", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-metta-style": "1" });
  style.textContent = METTA_CSS;
  const tag = el_(doc, "p", { class: "metta-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "metta-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "metta-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel, LENGTH_UNITS);
  stage.append(artBg, art.svg);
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

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 0.96, x: 156, y: 226, seed: hashSeed("metta"), reducedMotion: calm(), doc });
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-pasture"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });

  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    puppet.setReducedMotion(c);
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
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      puppet.dispose();
      root.remove();
    },
  };
}
