// 人生差異 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); a card can also be dragged onto the
// visible observation tray, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): abstract cards only,
// not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/life.scene.mjs";
import { LIFE_CSS } from "./life.style.mjs";
import { CARDS, allSeen, outcome, toneFor } from "./life.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_W = 38, CARD_H = 54;
const REST = Object.fromEntries(CARDS.map((key, i) => [key, { x: 16 + i * 42, y: 100 }]));
// Seen cards fan into the tray in their own fixed slots, in registry order, whatever order they were opened.
const SLOT = Object.fromEntries(CARDS.map((key, i) => [key, { x: 87 + i * 18, y: 178 }]));
const LABEL = Object.fromEntries(extras.cards.map((c) => [c.key, c.label]));

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildCard(doc, piece, palette, key) {
  const { x, y } = REST[key];
  const g = h(doc, "g", { class: `life-card l-tx l-card-${key}`, "data-part": `card-${key}`, "data-drag-card": key });
  const gy = h(doc, "g", { class: "l-ty" });
  // invisible hit area covering the whole visible card, so a grab anywhere on the card works
  gy.appendChild(h(doc, "rect", { x: x - 2, y: y - 2, width: CARD_W + 4, height: CARD_H + 4, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  const body = () => h(doc, "rect", { class: "l-card-body", x, y, width: CARD_W, height: CARD_H, rx: 5 });
  gy.appendChild(piece(body, "#fffaf0", { shadow: false }));
  for (let i = 0; i < 3; i++) {
    gy.appendChild(h(doc, "path", { d: `M${x + 8} ${y + 20 + i * 11} h22`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3.4", "stroke-linecap": "round" }));
  }
  gy.appendChild(h(doc, "path", { d: `M${x + 8} ${y + 10} h14`, stroke: shade(palette.moss, -0.05), "stroke-width": "3.4", "stroke-linecap": "round" }));
  g.appendChild(gy);
  return { g, gy };
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 22));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and low hills (flat shapes, no glow), with a gentle sway group for motion checks
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 282, cy: 42, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 90 270 112 Q320 100 332 120 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  const mid = h(doc, "g", { "data-layer": "mid", class: "l-sway" });
  for (const x of [24, 64, 246, 286]) {
    mid.appendChild(h(doc, "path", { d: `M${x} 138 Q${x + 3} 122 ${x + 7} 112`, stroke: palette.moss, "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(mid);

  // table surface
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M8 158 L312 158 L306 174 L14 174 Z"), shade(palette.ochre, -0.05)));

  // the observation tray: the visible drop target itself (hit-tested by its own bounding box in zoneAt)
  const tray = h(doc, "rect", { class: "l-tray", "data-part": "tray", x: 28, y: 176, width: 264, height: 56, rx: 10 });
  svg.appendChild(tray);
  svg.appendChild(piece(path("M28 176 L292 176 L292 182 L28 182 Z"), shade(palette.ochre, -0.12), { shadow: false }));

  // the seven observation cards on the table, abstract lines only
  const parts = [];
  const cards = {};
  for (const key of CARDS) {
    const built = buildCard(doc, piece, palette, key);
    cards[key] = built.g;
    parts.push(built);
    svg.appendChild(built.g);
  }
  return { svg, far, mid, tray, cards, parts };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "life" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", {
    class: "life", "data-life": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-calm": "0", "data-dragging": "0",
    ...Object.fromEntries(CARDS.map((k) => [`data-seen-${k}`, "0"])),
  });
  const style = el_(doc, "style", { "data-life-style": "1" });
  style.textContent = LIFE_CSS;
  const tag = el_(doc, "p", { class: "life-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "life-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "life-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "life-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "life-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "life-act", "data-act": act }, label);
  const cardButtons = {};
  for (const key of CARDS) {
    const b = mk(`open-${key}`, text.viewCard(LABEL[key]), "life-view");
    b.setAttribute("aria-pressed", "false");
    cardButtons[key] = b;
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "life-actions", role: "group", "aria-label": `${scene.verbLabel}：${CARDS.map((k) => LABEL[k]).join("、")}` },
    ...CARDS.map((k) => cardButtons[k]), bRetry, bReset);

  // observation readout: one block per card, shown once that card has been seen; snippets stay separate
  const cardBlocks = {};
  for (const card of extras.cards) {
    const quotes = card.snippets.map((entry) => {
      const citeText = entry.field === "pairedReadingRows"
        ? text.citeCard(entry.sourceId, entry.field, entry.rowKey)
        : text.citeClaim(entry.sourceId, entry.field);
      return el_(doc, "blockquote", { "data-card-quote": card.key, "data-field": entry.field }, entry.snippet,
        el_(doc, "cite", null, citeText));
    });
    cardBlocks[card.key] = el_(doc, "div", { class: "life-card-block", "data-card-block": card.key, hidden: "" },
      el_(doc, "h4", null, card.label), ...quotes);
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "life-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, ...CARDS.map((k) => cardBlocks[k]),
    el_(doc, "p", { class: "life-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeQuote(scene.claim, q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  for (const q of scene.claimQuotes || []) said.push(el_(doc, "blockquote", { "data-quote-claim": q.field }, q.snippet,
    el_(doc, "cite", null, text.citeClaim(scene.claim, q.field))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "life-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "life-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "life-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  let dragIdx = -1;
  const currentSpots = CARDS.map((k) => ({ ...REST[k] }));

  function targetSpot(key, game) {
    return game.seen[key] ? SLOT[key] : REST[key];
  }

  function placeCards(game) {
    CARDS.forEach((key, i) => {
      if (i === dragIdx) return;
      const from = REST[key];
      const to = targetSpot(key, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 60}ms`;
      for (const n of [art.parts[i].g, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].g, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    });
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.open : "";
      return text.openedCaption(LABEL[game.front]) + sound + (allSeen(game) ? text.allCaption : text.tryOther);
    }
    if (!CARDS.some((k) => game.seen[k])) return prev && CARDS.some((k) => prev.seen[k]) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allSeen(game) ? "1" : "0");
    for (const key of CARDS) {
      root.setAttribute(`data-seen-${key}`, game.seen[key] ? "1" : "0");
      cardButtons[key].setAttribute("aria-pressed", String(game.front === key));
      cardBlocks[key].hidden = !game.seen[key];
    }
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    readoutEmpty.hidden = CARDS.some((k) => game.seen[k]);
    placeCards(game);
    const all = allSeen(game);
    const wasHidden = closing.hidden;
    closing.hidden = !all;
    return { closingJustShown: all && wasHidden };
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
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const openCard = (key) => act({ type: "OPEN", card: key }, text.alreadyFront(LABEL[key]));
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    ...CARDS.map((key) => on(cardButtons[key], "click", () => openCard(key))),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); cardButtons.life.focus(); }),
  ];

  // ---- drag a card onto the observation tray (the buttons above are the tap / keyboard alternative) ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible tray element itself: hit-test the pointer (client coords)
  // against the tray's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const b = art.tray.getBoundingClientRect();
    const inside = !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    return inside ? { kind: "tray" } : null;
  }
  let dragStart = null;
  let dragMoved = false;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    const key = CARDS[i];
    const moved = dragMoved;
    dragIdx = -1;
    dragMoved = false;
    root.setAttribute("data-dragging", "0");
    for (const n of [art.parts[i].g, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone && zone.kind === "tray") {
      openCard(key);
    } else if (!cancelled && moved) {
      setCaption(text.droppedOutside);
      ctx.announce(text.droppedOutside);
    }
    // snap back (also after a successful dispatch the store update re-places every card)
    placeCards(ctx.getState().game);
  }
  function moveDrag(i, ev) {
    if (dragIdx !== i || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - dragStart.p.x, p.y - dragStart.p.y) > 2) dragMoved = true;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const from = REST[CARDS[i]];
    put(art.parts[i].g, `translate(${(nx - from.x).toFixed(1)}px,0px)`);
    put(art.parts[i].gy, `translate(0px,${(ny - from.y).toFixed(1)}px)`);
  }
  function beginDrag(i, ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = i;
    dragMoved = false;
    root.setAttribute("data-dragging", "1");
    dragStart = { p, spot: { ...currentSpots[i] } };
    try { art.parts[i].g.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [art.parts[i].g, art.parts[i].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  art.parts.forEach(({ g }, i) => {
    offs.push(on(g, "pointerdown", (ev) => beginDrag(i, ev)));
    offs.push(on(g, "pointermove", (ev) => moveDrag(i, ev)));
    offs.push(on(g, "pointerup", (ev) => endDrag(ev, false)));
    offs.push(on(g, "pointercancel", (ev) => endDrag(ev, true)));
    offs.push(on(g, "lostpointercapture", (ev) => endDrag(ev, true)));
  });
  // Forgiving grab: a stage press that lands on no card (e.g. the card is still travelling
  // back after a retry) grabs the nearest card within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < CARDS.length; i++) {
      const d = Math.hypot(p.x - (currentSpots[i].x + CARD_W / 2), p.y - (currentSpots[i].y + CARD_H / 2));
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) beginDrag(best, ev);
  }));
  // The drag also finishes when pointerup lands anywhere on the stage (not only with capture):
  // endDrag is guarded by dragIdx, so whichever handler runs first ends it, the rest no-op.
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(dragIdx, ev); }));
  offs.push(on(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.svg, "pointercancel", (ev) => endDrag(ev, true)));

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
      root.remove();
    },
  };
}
