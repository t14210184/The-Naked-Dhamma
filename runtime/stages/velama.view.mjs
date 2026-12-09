// 大施的清單 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): gifts are laid out on two
// separate seats (one per witness record) and each comparison card is placed beside its own list.
import scene, { extras, text } from "../../content/scenes/velama.scene.mjs";
import { VELAMA_CSS } from "./velama.style.mjs";
import { bothLaid, complete, toneFor } from "./velama.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const SIDE_EVIDENCE = { pali: "E00-AN9.20", ma: "E00-MA155" };
const SEAT_CX = { pali: 88, ma: 232 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function giftCluster(doc, piece, palette, cx) {
  const g = h(doc, "g", {});
  const ink = shade(palette.moss, -0.12);
  // a stack of bowls (示意輪廓)
  for (let i = 0; i < 3; i++) {
    g.appendChild(h(doc, "ellipse", { cx: cx - 42, cy: 132 - i * 8, rx: 15, ry: 4.6, fill: "#fffdf4", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.4" }));
  }
  g.appendChild(h(doc, "rect", { x: cx - 46, y: 131, width: 8, height: 5, fill: shade(palette.ochre, -0.3) }));
  // a generic quadruped silhouette (示意輪廓, not a reconstruction of any one animal)
  g.appendChild(piece(() => h(doc, "ellipse", { cx, cy: 117, rx: 19, ry: 10 }), ink, { shadow: false }));
  g.appendChild(h(doc, "circle", { cx: cx + 20, cy: 107, r: 7.5, fill: ink }));
  g.appendChild(h(doc, "circle", { cx: cx + 15, cy: 109, r: 3.2, fill: shade(ink, -0.25) }));
  for (const lx of [cx - 15, cx - 5, cx + 8, cx + 15]) {
    g.appendChild(h(doc, "rect", { x: lx, y: 124, width: 4, height: 10, rx: 1.6, fill: ink }));
  }
  g.appendChild(h(doc, "path", { d: `M${cx - 18} 113 q-6 6 -3 13`, stroke: ink, "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }));
  // a basket of provisions (示意輪廓)
  g.appendChild(piece(() => h(doc, "path", { d: `M${cx + 26} 136 L${cx + 54} 136 L${cx + 49} 120 L${cx + 31} 120 Z` }), palette.terracotta, { shadow: false }));
  g.appendChild(h(doc, "ellipse", { cx: cx + 40, cy: 120, rx: 11, ry: 3.2, fill: shade(palette.terracotta, 0.22) }));
  g.appendChild(h(doc, "circle", { cx: cx + 34, cy: 117, r: 3.4, fill: palette.ochre }));
  g.appendChild(h(doc, "circle", { cx: cx + 44, cy: 116, r: 3, fill: "#fffdf4" }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 7 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 118 Q50 74 104 106 Q140 82 188 110 L188 134 L-10 134 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M130 122 Q200 80 262 108 Q300 92 332 118 L332 136 L130 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // hanging ribbons (the only continuous motion in the scene; calmed down for reduced motion)
  const banner = h(doc, "g", { class: "v-banner" });
  banner.appendChild(h(doc, "path", { d: "M112 16 Q160 30 208 16", stroke: shade(palette.ochre, -0.35), "stroke-width": "1.6", fill: "none" }));
  banner.appendChild(h(doc, "rect", { x: 144, y: 22, width: 13, height: 28, rx: 2, fill: palette.terracotta }));
  banner.appendChild(h(doc, "rect", { x: 163, y: 24, width: 13, height: 24, rx: 2, fill: shade(palette.terracotta, 0.18) }));
  svg.appendChild(banner);

  // ground and the long table
  svg.appendChild(h(doc, "rect", { x: 0, y: 198, width: SVG_W, height: SVG_H - 198, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M14 150 L306 150 L301 164 L19 164 Z"), shade(palette.ochre, -0.16)));
  svg.appendChild(h(doc, "rect", { x: 38, y: 164, width: 9, height: 36, fill: shade(palette.ochre, -0.32) }));
  svg.appendChild(h(doc, "rect", { x: 273, y: 164, width: 9, height: 36, fill: shade(palette.ochre, -0.32) }));

  for (const side of ["pali", "ma"]) {
    const cx = SEAT_CX[side];
    const seat = h(doc, "g", { class: `v-seat v-seat-${side}` });
    seat.appendChild(h(doc, "rect", { x: cx - 58, y: 139, width: 116, height: 10, rx: 4, fill: shade(palette.ochre, 0.1), stroke: shade(palette.ochre, -0.25), "stroke-width": "1.2" }));
    svg.appendChild(seat);
    const gifts = h(doc, "g", { class: `v-gifts v-gifts-${side}`, "data-part": `gifts-${side}` });
    gifts.appendChild(giftCluster(doc, piece, palette, cx));
    svg.appendChild(gifts);
    // the comparison card standing beside the seat; shown once placed
    const cardX = side === "pali" ? 16 : 250;
    const card = h(doc, "g", { class: `v-card v-card-${side}`, "data-part": `card-${side}` });
    const tilt = side === "pali" ? -4 : 4;
    card.appendChild(h(doc, "rect", { x: cardX, y: 60, width: 54, height: 62, rx: 6, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2", transform: `rotate(${tilt} ${cardX + 27} 91)` }));
    for (let i = 0; i < 3; i++) {
      card.appendChild(h(doc, "path", { d: `M${cardX + 10} ${80 + i * 13} h34`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3", "stroke-linecap": "round", transform: `rotate(${tilt} ${cardX + 27} 91)` }));
    }
    svg.appendChild(card);
  }
  return { svg };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "velama" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "velama", "data-velama": "1", "data-table": "", "data-laid-pali": "0", "data-laid-ma": "0", "data-placed-pali": "0", "data-placed-ma": "0", "data-complete": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-velama-style": "1" });
  style.textContent = VELAMA_CSS;
  const tag = el_(doc, "p", { class: "velama-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "velama-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "velama-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "velama-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "velama-act", "data-act": act }, label);
  const bLayPali = mk("lay-pali", text.layPali, "velama-lay");
  const bLayMa = mk("lay-ma", text.layMa, "velama-lay");
  const bPlacePali = mk("place-pali", text.placePali, "velama-place");
  const bPlaceMa = mk("place-ma", text.placeMa, "velama-place");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  for (const b of [bLayPali, bLayMa, bPlacePali, bPlaceMa]) b.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "velama-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.layPali}、${text.layMa}、${text.placePali}、${text.placeMa}` }, bLayPali, bLayMa, bPlacePali, bPlaceMa, bRetry, bReset);

  const quoteBlock = (entry, attr, attrVal) => el_(doc, "blockquote", { [attr]: attrVal }, entry.snippet, el_(doc, "cite", null, text.citeQuote(entry.sourceId, entry.field)));
  const sideBlocks = {};
  for (const side of ["pali", "ma"]) {
    const compareBlock = el_(doc, "div", { "data-compare-block": side, hidden: "" },
      el_(doc, "p", null, text.compareHeading),
      quoteBlock(extras.comparisons[side], "data-compare-quote", side));
    const block = el_(doc, "div", { class: "velama-side", "data-side-block": side, hidden: "" },
      el_(doc, "h4", null, extras.witnessLabels[SIDE_EVIDENCE[side]]),
      el_(doc, "p", null, text.listHeading),
      quoteBlock(extras.giftLists[side], "data-list-quote", side),
      compareBlock);
    sideBlocks[side] = { block, compareBlock };
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "velama-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, sideBlocks.pali.block, sideBlocks.ma.block,
    el_(doc, "p", { class: "velama-note" }, text.listNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + extras.witnessLabels[q.witness])));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "velama-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "velama-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  const laidCaption = { pali: text.laidPaliCaption, ma: text.laidMaCaption };
  const placedCaption = { pali: text.placedPaliCaption, ma: text.placedMaCaption };

  function render(game) {
    root.setAttribute("data-table", game.onTable || "");
    root.setAttribute("data-laid-pali", game.laid.pali ? "1" : "0");
    root.setAttribute("data-laid-ma", game.laid.ma ? "1" : "0");
    root.setAttribute("data-placed-pali", game.placed.pali ? "1" : "0");
    root.setAttribute("data-placed-ma", game.placed.ma ? "1" : "0");
    const done = complete(game);
    root.setAttribute("data-complete", done ? "1" : "0");
    bLayPali.setAttribute("aria-pressed", String(game.onTable === "pali"));
    bLayMa.setAttribute("aria-pressed", String(game.onTable === "ma"));
    bPlacePali.setAttribute("aria-pressed", String(game.cardUp === "pali"));
    bPlaceMa.setAttribute("aria-pressed", String(game.cardUp === "ma"));
    bRetry.setAttribute("aria-disabled", String(game.onTable === null && game.cardUp === null));
    for (const side of ["pali", "ma"]) {
      sideBlocks[side].block.hidden = !game.laid[side];
      sideBlocks[side].compareBlock.hidden = !game.placed[side];
    }
    readoutEmpty.hidden = game.laid.pali || game.laid.ma;
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    return { closingJustShown: done && wasHidden };
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (complete(game)) return text.completeCaption;
    if (game.cardUp) return placedCaption[game.cardUp] + text.hintAfterPlace;
    if (game.onTable) return laidCaption[game.onTable] + text.hintAfterLay + (bothLaid(game) ? text.hintAfterPlace : "");
    if (!game.laid.pali && !game.laid.ma) return prev && (prev.laid.pali || prev.laid.ma) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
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
    if ((game.onTable !== prev.onTable || game.cardUp !== prev.cardUp) && ctx.audio && ctx.audio.enabled) {
      const tone = toneFor(game);
      if (tone) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button) ----
  function act(ev, noopFor) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopFor) { const msg = noopFor(before); setCaption(msg); ctx.announce(msg); }
  }
  const on = (node, fn) => { node.addEventListener("click", fn); return () => node.removeEventListener("click", fn); };
  const offs = [
    on(bLayPali, () => act({ type: "LAY", into: "pali" }, () => text.alreadyLaidPali)),
    on(bLayMa, () => act({ type: "LAY", into: "ma" }, () => text.alreadyLaidMa)),
    on(bPlacePali, () => act({ type: "PLACE", beside: "pali" }, (g) => (g.laid.pali ? text.alreadyPlacedPali : text.placeFirstPali))),
    on(bPlaceMa, () => act({ type: "PLACE", beside: "ma" }, (g) => (g.laid.ma ? text.alreadyPlacedMa : text.placeFirstMa))),
    on(bRetry, () => act({ type: "RETRY" }, () => text.nothingToRetry)),
    on(bReset, () => act({ type: "RESET" }, () => text.resetCaption)),
    on(bAgain, () => { act({ type: "RESET" }, () => text.resetCaption); bLayPali.focus(); }),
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
      root.remove();
    },
  };
}
