// 國王的兩問 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Cards can also be dragged onto a track; dropping dispatches the same SEPARATE event as the
// buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/king.scene.mjs";
import { KING_CSS } from "./king.style.mjs";
import { TRACKS, bothSeparated, outcome, toneFor } from "./king.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_W = 54, CARD_H = 70;
// Resting (middle of the table) top-left corner of each card, and its x-shift once separated onto its track.
const REST = { wish: { x: 118, y: 124 }, fruit: { x: 148, y: 124 } };
const PLACED_DX = { wish: -78, fruit: 78 };
const HEADING = { wish: text.headingWish, fruit: text.headingFruit };
const TRACK_CAPTION = { wish: text.wishCaption, fruit: text.fruitCaption };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildCard(doc, piece, palette, track) {
  const { x, y } = REST[track];
  const g = h(doc, "g", { class: "k-card", "data-part": `card-${track}`, "data-drag-card": track });
  const body = () => h(doc, "rect", { x, y, width: CARD_W, height: CARD_H, rx: 7, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
  g.appendChild(piece(body, "#fffaf0", { shadow: false }));
  for (let i = 0; i < 3; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 22 + i * 14} h36`, stroke: shade(palette.ochre, -0.1), "stroke-width": "4", "stroke-linecap": "round" }));
  }
  g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 10} h18`, stroke: shade(palette.moss, -0.05), "stroke-width": "4", "stroke-linecap": "round" }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 22));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and low hills (flat shapes, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 90 270 112 Q300 100 332 120 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // rain motif (modern 示意 only: the closing image in the registry summaries)
  const rain = h(doc, "g", { class: "k-rain", "data-part": "rain" });
  for (const cx of [62, 258]) {
    rain.appendChild(h(doc, "ellipse", { cx, cy: 30, rx: 34, ry: 11, fill: "#fffaf0" }));
    rain.appendChild(h(doc, "ellipse", { cx: cx - 18, cy: 36, rx: 20, ry: 8, fill: "#fffaf0" }));
    for (const lx of [cx - 22, cx - 8, cx + 6, cx + 20]) {
      rain.appendChild(h(doc, "path", { d: `M${lx} 48 l-4 12`, stroke: "#9cc3c0", "stroke-width": "2", "stroke-linecap": "round" }));
    }
  }
  svg.appendChild(rain);

  // table and the two tracks, side by side and never joined
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M8 196 L312 196 L306 216 L14 216 Z"), shade(palette.ochre, -0.05)));
  for (const [track, x] of [["wish", 14], ["fruit", 174]]) {
    const rail = h(doc, "g", { class: `k-track k-track-${track}`, "data-part": `track-${track}` });
    rail.appendChild(h(doc, "rect", { x, y: 204, width: 132, height: 12, rx: 6, fill: shade(palette.moss, 0.05), stroke: shade(palette.moss, -0.25), "stroke-width": "1.4" }));
    rail.appendChild(h(doc, "path", { d: `M${x + 10} 210 h112`, stroke: shade(palette.moss, -0.3), "stroke-width": "2.4", "stroke-linecap": "round" }));
    rail.appendChild(h(doc, "circle", { cx: x + 12, cy: 210, r: 3.4, fill: shade(palette.moss, -0.3) }));
    rail.appendChild(h(doc, "circle", { cx: x + 120, cy: 210, r: 3.4, fill: shade(palette.moss, -0.3) }));
    svg.appendChild(rail);
  }

  // the two question cards, resting in the middle until separated onto their own track
  const cards = { wish: buildCard(doc, piece, palette, "wish"), fruit: buildCard(doc, piece, palette, "fruit") };
  svg.appendChild(cards.wish);
  svg.appendChild(cards.fruit);
  return { svg, cards };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "king" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "king", "data-king": "1", "data-front": "", "data-outcome": "", "data-both": "0", "data-separated-wish": "0", "data-separated-fruit": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-king-style": "1" });
  style.textContent = KING_CSS;
  const tag = el_(doc, "p", { class: "king-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "king-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "king-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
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
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
