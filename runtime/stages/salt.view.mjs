// 鹽與水 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/salt.scene.mjs";
import { SALT_CSS } from "./salt.style.mjs";
import { CONTAINERS, WATER_UNITS, bothTried, concentration, outcome, toneFor } from "./salt.mjs";
import {
  GRAINS, SPOTS, WATER_CLEAR, WATER_CLOUDY, buildBackdrop, buildStageArt, grainSpots,
} from "./salt.art.mjs";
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
  const uid = "salt" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "salt", "data-salt": "1", "data-container": "", "data-outcome": "", "data-both": "0", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-salt-style": "1" });
  style.textContent = SALT_CSS;
  const tag = el_(doc, "p", { class: "salt-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "salt-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "salt-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "salt-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "salt-act", "data-act": act }, label);
  const bCup = mk("pour-cup", text.pourCup, "salt-pour");
  const bRiver = mk("pour-river", text.pourRiver, "salt-pour");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  bCup.setAttribute("aria-pressed", "false");
  bRiver.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "salt-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.pourCup}、${text.pourRiver}` }, bCup, bRiver, bRetry, bReset);

  const readoutSalt = el_(doc, "p", { "data-readout-salt": "1" }, text.readoutSalt);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutCompare = el_(doc, "p", { "data-readout-compare": "1" });
  const readout = el_(doc, "section", { class: "salt-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutSalt, readoutEmpty, readoutList, readoutCompare,
    el_(doc, "p", { class: "salt-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, "登錄摘要，不是經文原句｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "salt-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "salt-note" }, text.saidNote), ...said,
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

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.1, x: 150, y: 207, seed: hashSeed("salt"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.grains); // salt in flight is drawn above the person

  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-reeds"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-terrace"]'), depth: 0.55 },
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
  const nameOf = { cup: "小杯", river: "大河" };

  function placeGrains(container) {
    for (let i = 0; i < GRAINS; i++) {
      const p = grainSpots[i];
      const to = container ? p[container] : p.pile;
      const delay = `${i * 35}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - p.pile.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - p.pile.y).toFixed(1)}px)`);
      art.parts[i].gy.style.opacity = container === "river" ? "0.6" : "1";
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const c of CONTAINERS) {
      if (!game.tried[c]) continue;
      rows.push(el_(doc, "li", { "data-row": c }, text.readoutRow(nameOf[c], WATER_UNITS[c], String(concentration(c)))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutSalt.hidden = rows.length === 0;
    readoutCompare.hidden = !bothTried(game);
    readoutCompare.textContent = bothTried(game) ? text.readoutCompare(String(concentration("cup") / concentration("river"))) : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const c = game.container;
    if (c) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[c] : "";
      return (c === "cup" ? text.cupCaption : text.riverCaption) + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.cup && !game.tried.river) return prev && (prev.tried.cup || prev.tried.river) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const c = game.container;
    root.setAttribute("data-container", c || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    bCup.setAttribute("aria-pressed", String(c === "cup"));
    bRiver.setAttribute("aria-pressed", String(c === "river"));
    bRetry.setAttribute("aria-disabled", String(c === null));
    placeGrains(c);
    art.water.setAttribute("fill", c === "cup" ? WATER_CLOUDY : WATER_CLEAR);
    // the person: looks at what is happening; tastes the water; grimaces or drinks normally
    const target = SPOTS[c || "dish"];
    puppet.lookAt(target.x, target.y - 6);
    if (c === "cup") { puppet.setPose("drink", { liquid: WATER_CLOUDY }); puppet.setExpression("grimace"); }
    else if (c === "river") { puppet.setPose("drink", { liquid: WATER_CLEAR }); puppet.setExpression("content"); }
    else { puppet.setPose("rest"); puppet.setExpression(game.tried.cup || game.tried.river ? "curious" : "neutral"); }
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
    if (game.container && game.container !== prev.container) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      puppet.react(game.container === "cup" ? "grimace" : "content");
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
    on(bCup, () => act({ type: "POUR", into: "cup" }, text.alreadyCup)),
    on(bRiver, () => act({ type: "POUR", into: "river" }, text.alreadyRiver)),
    on(bRetry, () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); bCup.focus(); }),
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
