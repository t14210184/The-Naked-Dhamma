// 兩支箭 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (the tap/keyboard alternative to sorting the cards); the view never
// touches state, it only calls ctx.dispatch. The scene is a modern paper-cut illustration (現代改編／示意):
// not a reconstruction of any historical scene, and no medical advice.
import scene, { extras, text } from "../../content/scenes/two-arrows.scene.mjs";
import { TWO_ARROWS_CSS } from "./two-arrows.style.mjs";
import { SLOTS, TILES, bothPlaced, bothTried, outcome, sortedAsDescribed, toneFor } from "./two-arrows.mjs";
import { ARROW_TIP, buildBackdrop, buildStageArt } from "./two-arrows.art.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const TILE_LABEL = { body: text.tileBody, mind: text.tileMind };
const TILE_SHORT = { body: "身體苦受", mind: "心苦" };
const SLOT_LABEL = { first: text.slotFirst, second: text.slotSecond };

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
  const uid = "two-arrows" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "two-arrows", "data-two-arrows": "1", "data-placed-body": "", "data-placed-mind": "", "data-first": "0", "data-second": "0", "data-both-placed": "0", "data-both-tried": "0", "data-sorted": "0", "data-outcome": "", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-two-arrows-style": "1" });
  style.textContent = TWO_ARROWS_CSS;
  const tag = el_(doc, "p", { class: "two-arrows-tag" }, text.tag);
  const invite = el_(doc, "p", { class: "two-arrows-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "two-arrows-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel, [
    { x: 44, label: TILE_SHORT.body },
    { x: 268, label: TILE_SHORT.mind },
  ]);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "two-arrows-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "two-arrows-act", "data-act": act }, label);
  const placeButtons = {};
  const tileRows = [];
  for (const tile of TILES) {
    const btns = [];
    for (const slot of SLOTS) {
      // Visible label is the short slot name (the tile label heading the row gives the context);
      // the full place instruction is the accessible name, so the button stays unambiguous to AT.
      // Short visible text also keeps each control's intrinsic height on one line, so the 56px
      // comfort minimum is genuinely load-bearing rather than masked by wrapped long labels.
      const b = mk(`place-${tile}-${slot}`, SLOT_LABEL[slot], "two-arrows-place");
      b.setAttribute("aria-label", text.placeInto(TILE_LABEL[tile], SLOT_LABEL[slot]));
      b.setAttribute("aria-pressed", "false");
      placeButtons[`${tile}-${slot}`] = b;
      btns.push(b);
    }
    tileRows.push(el_(doc, "div", { class: "two-arrows-tile", "data-tile-row": tile },
      el_(doc, "span", { class: "two-arrows-tile-label", "data-tile-label": tile }, TILE_LABEL[tile]), ...btns));
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "two-arrows-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.tileBody}、${text.tileMind}` },
    ...tileRows,
    el_(doc, "div", { class: "two-arrows-row" }, bRetry, bReset));

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutCompare = el_(doc, "p", { "data-readout-compare": "1" });
  const readout = el_(doc, "section", { class: "two-arrows-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutCompare,
    el_(doc, "p", { class: "two-arrows-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "two-arrows-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "two-arrows-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  // ctx.comfort is an object with a live .on in the product shell and a bare boolean in the
  // test harness; the boolean form is stale after mount, so it is not read here — the
  // html.comfort class (toggled by both) plus the object form cover every live path.
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : false) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.1, x: 160, y: 207, seed: hashSeed("two-arrows"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.arrowFirst); // the arrows are drawn above the person
  art.svg.appendChild(art.arrowSecond);
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-reeds"]'), depth: 0.42 },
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
  const tileInSlot = (game, slot) => TILES.find((t) => game.placed[t] === slot) || null;
  const anyPlaced = (game) => game.placed.body !== null || game.placed.mind !== null;
  const placedChanged = (prev, game) => !prev || prev.placed.body !== game.placed.body || prev.placed.mind !== game.placed.mind;

  function renderReadout(game) {
    const rows = [];
    for (const t of TILES) {
      if (!game.placed[t]) continue;
      rows.push(el_(doc, "li", { "data-row": t }, text.readoutRow(TILE_LABEL[t], SLOT_LABEL[game.placed[t]])));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    const both = bothPlaced(game);
    readoutCompare.hidden = !both;
    readoutCompare.textContent = both ? (sortedAsDescribed(game) ? text.readoutSorted : text.readoutUnsorted) : "";
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const sound = prev && placedChanged(prev, game) && anyPlaced(game) && ctx.audio && ctx.audio.enabled ? text.sound.place : "";
    if (bothPlaced(game)) return (sortedAsDescribed(game) ? text.sortedCaption : text.unsortedCaption) + sound;
    if (anyPlaced(game)) {
      if (prev) {
        for (const t of TILES) if (prev.placed[t] !== game.placed[t] && game.placed[t]) return text.placedCaption(TILE_LABEL[t], SLOT_LABEL[game.placed[t]]) + sound;
      }
      const t = game.placed.body ? "body" : "mind";
      return text.placedCaption(TILE_LABEL[t], SLOT_LABEL[game.placed[t]]) + sound;
    }
    if (!game.tried.body && !game.tried.mind) return prev && (prev.tried.body || prev.tried.mind) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const firstTile = tileInSlot(game, "first");
    const secondTile = tileInSlot(game, "second");
    root.setAttribute("data-placed-body", game.placed.body || "");
    root.setAttribute("data-placed-mind", game.placed.mind || "");
    root.setAttribute("data-first", firstTile ? "1" : "0");
    root.setAttribute("data-second", secondTile ? "1" : "0");
    root.setAttribute("data-both-placed", bothPlaced(game) ? "1" : "0");
    root.setAttribute("data-both-tried", bothTried(game) ? "1" : "0");
    root.setAttribute("data-sorted", sortedAsDescribed(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    art.arrowFirstLabel.textContent = firstTile ? `${SLOT_LABEL.first}：${TILE_SHORT[firstTile]}` : "";
    art.arrowSecondLabel.textContent = secondTile ? `${SLOT_LABEL.second}：${TILE_SHORT[secondTile]}` : "";
    for (const t of TILES) for (const s of SLOTS) placeButtons[`${t}-${s}`].setAttribute("aria-pressed", String(game.placed[t] === s));
    bRetry.setAttribute("aria-disabled", String(!anyPlaced(game)));
    // the person: looks at the arrows; the added mental pain is what the face answers to
    const target = secondTile ? ARROW_TIP.second : firstTile ? ARROW_TIP.first : { x: 160, y: 120 };
    puppet.lookAt(target.x, target.y);
    puppet.setPose("rest");
    puppet.setExpression(game.placed.mind ? "grimace" : game.placed.body ? "content" : (game.tried.body || game.tried.mind ? "curious" : "neutral"));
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
    if (placedChanged(prev, game) && anyPlaced(game)) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
      puppet.react(game.placed.mind ? "grimace" : "content");
    }
    // Move focus to the closing heading when it first appears, and again when the described sort is completed
    // (the two can be different actions when each card was tried in separate tries).
    if (closingJustShown || (sortedAsDescribed(game) && !sortedAsDescribed(prev))) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const on = (node, fn) => { node.addEventListener("click", fn); return () => node.removeEventListener("click", fn); };
  const offs = [];
  for (const t of TILES) for (const s of SLOTS) {
    offs.push(on(placeButtons[`${t}-${s}`], () => act({ type: "PLACE", tile: t, slot: s }, text.alreadyPlaced(TILE_LABEL[t], SLOT_LABEL[s]))));
  }
  offs.push(on(bRetry, () => act({ type: "RETRY" }, text.nothingToRetry)));
  offs.push(on(bReset, () => act({ type: "RESET" }, text.resetCaption)));
  offs.push(on(bAgain, () => { act({ type: "RESET" }, text.resetCaption); placeButtons["body-first"].focus(); }));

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
