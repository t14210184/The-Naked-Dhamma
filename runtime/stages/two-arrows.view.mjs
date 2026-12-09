// 兩支箭 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (the tap/keyboard alternative to sorting the cards); the view never
// touches state, it only calls ctx.dispatch. The scene is a modern paper-cut illustration (現代改編／示意):
// not a reconstruction of any historical scene, and no medical advice.
import scene, { extras, text } from "../../content/scenes/two-arrows.scene.mjs";
import { TWO_ARROWS_CSS } from "./two-arrows.style.mjs";
import { SLOTS, TILES, bothPlaced, bothTried, outcome, sortedAsDescribed, toneFor } from "./two-arrows.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const TILE_LABEL = { body: text.tileBody, mind: text.tileMind };
const TILE_SHORT = { body: "身體苦受", mind: "心苦" };
const SLOT_LABEL = { first: text.slotFirst, second: text.slotSecond };
const ARROW_TIP = { first: { x: 184, y: 140 }, second: { x: 140, y: 116 } };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function arrowGroup(doc, part, cls, tip, tail, labelX, labelY) {
  const g = h(doc, "g", { class: `t-arrow ${cls}`, "data-part": part });
  const dx = tip.x - tail.x, dy = tip.y - tail.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const px = -uy, py = ux;
  const bx = tip.x - ux * 17, by = tip.y - uy * 17;
  const headPts = `${tip.x},${tip.y} ${(bx + px * 9).toFixed(1)},${(by + py * 9).toFixed(1)} ${(bx - px * 9).toFixed(1)},${(by - py * 9).toFixed(1)}`;
  g.appendChild(h(doc, "path", { d: `M${tail.x} ${tail.y} L${bx.toFixed(1)} ${by.toFixed(1)}`, stroke: "#8a5a33", "stroke-width": "3.4", "stroke-linecap": "round", fill: "none" }));
  g.appendChild(h(doc, "polygon", { points: headPts, fill: "#a84a3a", stroke: "#6e2f26", "stroke-width": "0.8", "stroke-linejoin": "round" }));
  // fletching at the tail
  const f1 = `${tail.x},${tail.y} ${(tail.x - ux * 13 + px * 8).toFixed(1)},${(tail.y - uy * 13 + py * 8).toFixed(1)} ${(tail.x - ux * 4 + px * 3).toFixed(1)},${(tail.y - uy * 4 + py * 3).toFixed(1)}`;
  const f2 = `${tail.x},${tail.y} ${(tail.x - ux * 13 - px * 8).toFixed(1)},${(tail.y - uy * 13 - py * 8).toFixed(1)} ${(tail.x - ux * 4 - px * 3).toFixed(1)},${(tail.y - uy * 4 - py * 3).toFixed(1)}`;
  g.appendChild(h(doc, "polygon", { points: f1, fill: "#e7dcbf", stroke: "#bba98c", "stroke-width": "0.7", "stroke-linejoin": "round" }));
  g.appendChild(h(doc, "polygon", { points: f2, fill: "#e7dcbf", stroke: "#bba98c", "stroke-width": "0.7", "stroke-linejoin": "round" }));
  const label = h(doc, "text", { x: labelX, y: labelY, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#2a2118", "data-part": part + "-label" });
  g.appendChild(label);
  return { g, label };
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 5 });
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 262, cy: 46, r: 16, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 128 Q40 76 92 112 Q130 84 176 118 L176 140 L-10 140 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M110 130 Q180 86 250 114 Q290 96 332 124 L332 142 L110 142 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid" });
  const sway = h(doc, "g", { class: "t-sway" });
  for (const [x, s] of [[20, 1], [58, 0.8], [96, 1.1], [222, 0.9], [296, 1.1]]) { // reeds on the far bank
    for (let k = -1; k <= 1; k++) sway.appendChild(h(doc, "path", { d: `M${x + k * 4} 142 Q${x + k * 6 + 3} ${142 - 20 * s} ${x + k * 9} ${142 - 28 * s}`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  mid.appendChild(sway);
  svg.appendChild(mid);

  // ground
  svg.appendChild(h(doc, "path", { d: `M0 138 L${SVG_W} 138 L${SVG_W} ${SVG_H} L0 ${SVG_H} Z`, fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L320 138 L320 156 L0 156 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  // table cards showing the two tiles waiting to be sorted (decorative; the real controls are the buttons below)
  for (const [x, label] of [[44, TILE_SHORT.body], [268, TILE_SHORT.mind]]) {
    const card = h(doc, "g", { "data-part": "table-card" });
    card.appendChild(h(doc, "rect", { x: x - 26, y: 196, width: 52, height: 26, rx: 5, fill: "#fffaf0", stroke: "#bba98c", "stroke-width": "1.4" }));
    card.appendChild(h(doc, "text", { x, y: 214, "text-anchor": "middle", "font-size": "12", "font-weight": "700", fill: "#2a2118" }, doc.createTextNode(label)));
    svg.appendChild(card);
  }

  const first = arrowGroup(doc, "arrow-first", "t-arrow-first", ARROW_TIP.first, { x: 254, y: 70 }, 236, 56);
  const second = arrowGroup(doc, "arrow-second", "t-arrow-second", ARROW_TIP.second, { x: 72, y: 52 }, 84, 40);
  return { svg, far, mid, arrowFirst: first.g, arrowFirstLabel: first.label, arrowSecond: second.g, arrowSecondLabel: second.label };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "two-arrows" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "two-arrows", "data-two-arrows": "1", "data-placed-body": "", "data-placed-mind": "", "data-first": "0", "data-second": "0", "data-both-placed": "0", "data-both-tried": "0", "data-sorted": "0", "data-outcome": "", "data-calm": "0" });
  const style = el_(doc, "style", { "data-two-arrows-style": "1" });
  style.textContent = TWO_ARROWS_CSS;
  const tag = el_(doc, "p", { class: "two-arrows-tag" }, text.tag);
  const invite = el_(doc, "p", { class: "two-arrows-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "two-arrows-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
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

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.1, x: 160, y: 207, seed: hashSeed("two-arrows"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.arrowFirst); // the arrows are drawn above the person
  art.svg.appendChild(art.arrowSecond);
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
      if (mo) mo.disconnect();
      parallax.dispose();
      puppet.dispose();
      root.remove();
    },
  };
}
