// 國王問修行成果 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Question cards can also be dragged onto their position on the table; a drop is hit-tested
// against the visible position element's own bounding box and dispatches the same ASK event
// as the buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and it shows no faces.
import scene, { extras, text } from "../../content/scenes/fruit.scene.mjs";
import { FRUIT_CSS } from "./fruit.style.mjs";
import { STEPS, isComplete, nextStep, outcome, toneFor } from "./fruit.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_W = 56, CARD_H = 70;
// Resting (in a row on the table, above the positions) top-left corner of each card.
const REST = { servant: { x: 21, y: 64 }, dependent: { x: 95, y: 64 }, deeper: { x: 169, y: 64 }, confession: { x: 243, y: 64 } };
// Placed top-left corner of each card, on its own position among the four positions on the table.
const PLACED = { servant: { x: 21, y: 156 }, dependent: { x: 95, y: 156 }, deeper: { x: 169, y: 156 }, confession: { x: 243, y: 156 } };
// The four visible positions (drop targets), left to right in asking order.
const SLOT_X = { servant: 12, dependent: 86, deeper: 160, confession: 234 };
const SLOT_W = 74, SLOT_Y = 152, SLOT_H = 78;
const HEADING = { servant: text.headingServant, dependent: text.headingDependent, deeper: text.headingDeeper, confession: text.headingConfession };
const STEP_CAPTION = { servant: text.servantCaption, dependent: text.dependentCaption, deeper: text.deeperCaption, confession: text.confessionCaption };
const ALREADY = { servant: text.alreadyServant, dependent: text.alreadyDependent, deeper: text.alreadyDeeper, confession: text.alreadyConfession };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildCard(doc, piece, palette, step) {
  const { x, y } = REST[step];
  const g = h(doc, "g", { class: "f-card", "data-part": `card-${step}`, "data-drag-card": step });
  const body = () => h(doc, "rect", { x, y, width: CARD_W, height: CARD_H, rx: 7, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
  g.appendChild(piece(body, "#fffaf0", { shadow: false }));
  for (let i = 0; i < 3; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 24 + i * 14} h38`, stroke: shade(palette.ochre, -0.1), "stroke-width": "4", "stroke-linecap": "round" }));
  }
  g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 11} h18`, stroke: shade(palette.moss, -0.05), "stroke-width": "4", "stroke-linecap": "round" }));
  // invisible hit area: the whole card grabs reliably, wherever inside its box the pointer lands
  g.appendChild(h(doc, "rect", { x, y, width: CARD_W, height: CARD_H, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 12 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: night sky, a flat moon disk (no face), low hills, and a mango tree (flat shapes, no figures)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#e7dbc0", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 282, cy: 38, r: 17, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 126 Q50 88 110 112 Q150 94 200 116 L200 140 L-10 140 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 130 Q210 96 270 114 Q300 102 332 122 L332 142 L140 142 Z"), shade(palette.moss, 0.1), { shadow: false }));
  const tree = h(doc, "g", { class: "f-sway", "data-part": "tree" });
  tree.appendChild(h(doc, "path", { d: "M38 150 Q40 118 44 96", stroke: shade(palette.ochre, -0.35), "stroke-width": "6", fill: "none", "stroke-linecap": "round" }));
  for (const [cx, cy, rx, ry] of [[44, 82, 30, 18], [22, 92, 20, 13], [66, 90, 22, 14]]) {
    tree.appendChild(h(doc, "ellipse", { cx, cy, rx, ry, fill: shade(palette.moss, 0.05) }));
  }
  far.appendChild(tree);
  svg.appendChild(far);

  // table with the four positions, side by side in asking order
  svg.appendChild(h(doc, "rect", { x: 0, y: 148, width: SVG_W, height: SVG_H - 148, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M4 150 L316 150 L310 166 L10 166 Z"), shade(palette.ochre, -0.05)));
  const slots = {};
  for (const step of STEPS) {
    const slot = h(doc, "rect", { class: `f-slot f-slot-${step}`, "data-part": `slot-${step}`, "data-slot": step, x: SLOT_X[step], y: SLOT_Y, width: SLOT_W, height: SLOT_H, rx: 8 });
    svg.appendChild(slot);
    slots[step] = slot;
  }

  // the four question cards, resting in a row until asked onto their own position below.
  const cards = {};
  for (const step of [...STEPS].reverse()) {
    cards[step] = buildCard(doc, piece, palette, step);
    svg.appendChild(cards[step]);
  }
  return { svg, slots, cards };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "fruit" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "fruit", "data-fruit": "1", "data-front": "", "data-outcome": "", "data-complete": "0", "data-revealed-servant": "0", "data-revealed-dependent": "0", "data-revealed-deeper": "0", "data-revealed-confession": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-fruit-style": "1" });
  style.textContent = FRUIT_CSS;
  const tag = el_(doc, "p", { class: "fruit-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "fruit-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "fruit-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "fruit-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "fruit-note" }, text.dragHint);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "fruit-act", "data-act": act }, label);
  const bAsk = {
    servant: mk("ask-servant", text.askServant, "fruit-ask"),
    dependent: mk("ask-dependent", text.askDependent, "fruit-ask"),
    deeper: mk("ask-deeper", text.askDeeper, "fruit-ask"),
    confession: mk("ask-confession", text.askConfession, "fruit-ask"),
  };
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  for (const step of STEPS) bAsk[step].setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "fruit-actions", role: "group", "aria-label": `${scene.verbLabel}：${STEPS.map((s) => bAsk[s].textContent).join("、")}` },
    bAsk.servant, bAsk.dependent, bAsk.deeper, bAsk.confession, bRetry, bReset);

  const stepBlocks = {};
  for (const step of STEPS) {
    const entry = extras.stepCards[step];
    stepBlocks[step] = el_(doc, "div", { class: "fruit-step", "data-step-block": step, hidden: "" },
      el_(doc, "h4", null, HEADING[step]),
      el_(doc, "blockquote", { "data-step-quote": step }, entry.snippet, el_(doc, "cite", null, text.citeClaim(entry.field))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "fruit-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, stepBlocks.servant, stepBlocks.dependent, stepBlocks.deeper, stepBlocks.confession,
    el_(doc, "p", { class: "fruit-note" }, text.trackNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "fruit-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "fruit-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, actions, readout, closing);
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

  function offsetsFor(step, game) {
    if (!game.revealed[step]) return { dx: 0, dy: 0 };
    return { dx: PLACED[step].x - REST[step].x, dy: PLACED[step].y - REST[step].y };
  }

  function placeCards(game) {
    for (const step of STEPS) {
      const { dx, dy } = offsetsFor(step, game);
      put(art.cards[step], `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`);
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
      return STEP_CAPTION[f] + sound + (isComplete(game) ? text.allCaption : text.tryNext);
    }
    if (STEPS.every((s) => !game.revealed[s])) return prev && STEPS.some((s) => prev.revealed[s]) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-complete", isComplete(game) ? "1" : "0");
    for (const step of STEPS) {
      root.setAttribute(`data-revealed-${step}`, game.revealed[step] ? "1" : "0");
      bAsk[step].setAttribute("aria-pressed", String(game.front === step));
      stepBlocks[step].hidden = !game.revealed[step];
    }
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    placeCards(game);
    readoutEmpty.hidden = STEPS.some((s) => game.revealed[s]);
    const complete = isComplete(game);
    const wasHidden = closing.hidden;
    closing.hidden = !complete;
    return { closingJustShown: complete && wasHidden };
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
  function noopMessage(before, ev) {
    if (ev && ev.type === "ASK") {
      if (ev.into !== undefined && ev.into !== ev.step) return text.crossSlot;
      if (before.revealed[ev.step]) return ALREADY[ev.step];
      return text.outOfOrder;
    }
    if (ev && ev.type === "RETRY") return text.nothingToRetry;
    return text.resetCaption;
  }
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
    onNode(bAsk.servant, "click", () => act({ type: "ASK", step: "servant" }, noopMessage)),
    onNode(bAsk.dependent, "click", () => act({ type: "ASK", step: "dependent" }, noopMessage)),
    onNode(bAsk.deeper, "click", () => act({ type: "ASK", step: "deeper" }, noopMessage)),
    onNode(bAsk.confession, "click", () => act({ type: "ASK", step: "confession" }, noopMessage)),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, noopMessage)),
    onNode(bReset, "click", () => act({ type: "RESET" }, noopMessage)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, noopMessage); bAsk.servant.focus(); }),
  ];

  // ---- drag a card onto a position (the buttons above are the tap/keyboard alternative) ----
  // The drop target is the visible position element itself: hit-test the pointer (client coords)
  // against each position's own bounding box, so letterboxing, scaling and card travel cannot
  // move the target away from what is on screen. Dropping elsewhere snaps the card back.
  // No pointer capture is taken for a drag. Capture state (and the lostpointercapture that
  // follows a finished drag, with the mouse pointerId reused by the next drag) can leak into
  // the NEXT drag and cancel it — exactly what happened after an outside drop here. Instead
  // the drag is tracked by pointer position alone: handlers on the card, on the svg, and on
  // the window (removed in dispose) all feed the same guarded moveDrag/endDrag, so whichever
  // runs first ends the drag and the rest no-op, wherever the pointer is released. The drop
  // is decided by the pointer position alone, exactly like the buttons.
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  function slotAtPoint(clientX, clientY) {
    for (const step of STEPS) {
      const r = art.slots[step].getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) return step;
    }
    return null;
  }
  let dragStep = null;
  let dragStart = null; // { p, dx, dy, moved, id }
  let lastSnap = null; // { step, from, to } centres (svg units) of the latest snap-back travel, for the forgiving grab below
  function endDrag(ev, cancelled) {
    if (!dragStep) return;
    const step = dragStep;
    const start = dragStart;
    dragStep = null;
    dragStart = null;
    const card = art.cards[step];
    // Restore the card transition first (like the giving/kamma scenes), then dispatch and
    // re-place: a rejected or outside drop animates back and a landed card animates on.
    // The next grab freezes the card at its logical spot in beginDrag, so a card still
    // travelling back can never skew the next drag's outcome.
    if (card.style) card.style.transition = "";
    root.setAttribute("data-dragging", "0");
    // Commit the restored transition (with the card still at its drag transform)
    // before re-placing it. Restoring the transition and changing the transform
    // in the same style update can coalesce with the drag's last move, so no
    // transition ever runs and the card stays painted at the drop point — off
    // the stage, where the next grab's pointerdown hits nothing. The flush makes
    // the browser take the drag transform as the transition's start value, so a
    // rejected or outside drop visibly animates back to its logical home (the
    // same transform render() gives it); a landed card animates on likewise.
    void card.getBoundingClientRect();
    const into = ev && !cancelled ? slotAtPoint(ev.clientX, ev.clientY) : null;
    let landed = false;
    if (into) {
      const before = ctx.getState().game;
      act({ type: "ASK", step, into }, noopMessage);
      landed = ctx.getState().game !== before;
    } else if (ev && !cancelled && start && start.moved) {
      setCaption(text.droppedOutside);
      ctx.announce(text.droppedOutside);
    }
    if (!landed) {
      // No successful ASK (outside drop, rejected/no-op drop, or cancel): put the
      // dragged card straight back at its logical home — the same transform the
      // normal render gives it — instead of relying on a store change to trigger
      // that re-render (a rejected drop changes no state, so update/render would
      // never fire and the card would stay painted at the drop point, off-stage).
      const { dx, dy } = offsetsFor(step, ctx.getState().game);
      const endP = ev ? svgPoint(ev) : null;
      const dragDx = endP && start ? start.dx + (endP.x - start.p.x) : dx;
      const dragDy = endP && start ? start.dy + (endP.y - start.p.y) : dy;
      lastSnap = {
        step,
        from: { x: REST[step].x + CARD_W / 2 + dragDx, y: REST[step].y + CARD_H / 2 + dragDy },
        to: { x: REST[step].x + CARD_W / 2 + dx, y: REST[step].y + CARD_H / 2 + dy },
      };
      // Snap back instantly (no transition): the card is at its home spot, on the stage,
      // the moment the drag ends, so an immediate next grab always finds it.
      if (card.style) card.style.transition = "none";
      put(card, `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`);
      void card.getBoundingClientRect();
      if (card.style) card.style.transition = "";
    } else {
      lastSnap = null;
    }
    // Unconditional: re-place every card from the current state as the final word.
    placeCards(ctx.getState().game);
  }
  function moveDrag(ev) {
    if (!dragStep || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - (dragStart.press || dragStart.p).x, p.y - (dragStart.press || dragStart.p).y) > 2) dragStart.moved = true;
    put(art.cards[dragStep], `translate(${(dragStart.dx + (p.x - dragStart.p.x)).toFixed(1)}px,${(dragStart.dy + (p.y - dragStart.p.y)).toFixed(1)}px)`);
  }
  function beginDrag(step, ev) {
    if (disposed || dragStep) return;
    const p = svgPoint(ev);
    if (!p) return;
    const card = art.cards[step];
    // Start from the card's logical spot (its rest offset, or its placed offset once
    // revealed), like the giving/kamma scenes track their token spots. Freezing the
    // transition here stops any snap-back travel still in flight, and the drop itself is
    // decided by the pointer position alone, so where the card was painted when grabbed
    // cannot skew the outcome. No pointer capture is taken (see the note above).
    const game = lastGame || ctx.getState().game;
    const { dx, dy } = offsetsFor(step, game);
    if (lastSnap && lastSnap.step === step) lastSnap = null;
    dragStep = step;
    // Anchor at the card's logical centre, not the press point: the painted centre then
    // follows the pointer, so a drop leaves the card at the pointer (on the stage for
    // on-stage drops). Anchoring at a mid-flight press point far from home instead
    // painted the card far off-stage at the drop, where the next grab's press missed
    // the stage entirely and no drag started. `press` keeps the real grab point for
    // the moved threshold above.
    const at = game.revealed[step] ? PLACED[step] : REST[step];
    dragStart = { p: { x: at.x + CARD_W / 2, y: at.y + CARD_H / 2 }, press: p, dx, dy, moved: false, id: ev.pointerId };
    if (card.style) card.style.transition = "none";
    root.setAttribute("data-dragging", "1");
    put(card, `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`);
    if (ev.preventDefault) ev.preventDefault();
  }
  for (const step of STEPS) {
    const card = art.cards[step];
    offs.push(onNode(card, "pointerdown", (e) => beginDrag(step, e)));
    offs.push(onNode(card, "pointermove", (e) => moveDrag(e)));
    offs.push(onNode(card, "pointerup", (e) => endDrag(e, false)));
    offs.push(onNode(card, "pointercancel", (e) => endDrag(e, true)));
  }
  // The drag also finishes when pointerup lands anywhere on the stage: endDrag is guarded
  // by dragStep, so whichever handler runs first ends it, the rest no-op. Window handlers
  // (removed in dispose) finish a drag released outside the stage, replacing pointer
  // capture: with no capture taken there is no capture state to stick after a rejected or
  // outside drop, and no finished drag can cancel the next one.
  offs.push(onNode(art.svg, "pointermove", (e) => moveDrag(e)));
  offs.push(onNode(art.svg, "pointerup", (e) => endDrag(e, false)));
  offs.push(onNode(art.svg, "pointercancel", (e) => endDrag(e, true)));
  if (win && win.addEventListener) {
    offs.push(onNode(win, "pointermove", (e) => moveDrag(e)));
    offs.push(onNode(win, "pointerup", (e) => endDrag(e, false)));
    offs.push(onNode(win, "pointercancel", (e) => endDrag(e, true)));
  }
  // Forgiving grab: a press aimed at a card still travelling (e.g. a card animating back after
  // a rejected/outside drop, or on after a button press) can miss the painted card by the time
  // the press lands, because the card has moved on. A card's own pointerdown runs first
  // (bubbling), so a direct grab is unchanged. Distances are measured in SVG units (not client
  // px, whose reach would shrink as the stage grows) and the reach covers a card's full travel
  // back from a far corner (~105 units) plus the grab offset. A travelling card moves in a
  // straight line to its logical centre, so such a press lies on the line from that centre
  // through the card's current painted centre, beyond painted (or on the remembered snap-back
  // segment once it has arrived home); measuring to that line/segment, not only to the current
  // centres, keeps the grab on the travelling card even when another card's home centre is now
  // nearer the press (a dependent card travelling back from the deeper slot passes nearer the
  // deeper home centre than its own).
  offs.push(onNode(art.svg, "pointerdown", (e) => {
    if (disposed || dragStep) return;
    const game = lastGame || ctx.getState().game;
    const sr = art.svg.getBoundingClientRect();
    if (!sr.width || !sr.height) return;
    const press = svgPoint(e);
    if (!press) return;
    const scaleX = sr.width / SVG_W, scaleY = sr.height / SVG_H;
    const distTo = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const distToSeg = (p, a, b) => {
      const vx = b.x - a.x, vy = b.y - a.y;
      const len2 = vx * vx + vy * vy;
      const t = len2 ? Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / len2)) : 0;
      return distTo(p, { x: a.x + vx * t, y: a.y + vy * t });
    };
    let best = null, bestDist = Infinity;
    for (const step of STEPS) {
      const paintedRect = art.cards[step].getBoundingClientRect();
      if (!paintedRect.width || !paintedRect.height) continue;
      const painted = { x: (paintedRect.left + paintedRect.width / 2 - sr.left) / scaleX, y: (paintedRect.top + paintedRect.height / 2 - sr.top) / scaleY };
      const at = game.revealed[step] ? PLACED[step] : REST[step];
      const logical = { x: at.x + CARD_W / 2, y: at.y + CARD_H / 2 };
      let dist = Math.min(distTo(press, painted), distTo(press, logical));
      const vx = painted.x - logical.x, vy = painted.y - logical.y;
      const len = Math.hypot(vx, vy);
      if (len > 1) {
        const t = ((press.x - logical.x) * vx + (press.y - logical.y) * vy) / (len * len);
        if (t >= 0) {
          const tc = Math.min(t, 1 + 180 / len);
          dist = Math.min(dist, distTo(press, { x: logical.x + vx * tc, y: logical.y + vy * tc }));
        }
      }
      if (lastSnap && lastSnap.step === step) dist = Math.min(dist, distToSeg(press, lastSnap.from, lastSnap.to));
      if (dist < bestDist) { bestDist = dist; best = step; }
    }
    if (best && bestDist <= 170) beginDrag(best, e);
  }));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDrag(null, true);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
