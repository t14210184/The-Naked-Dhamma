// 受食三查 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Question cards can also be dragged onto the bowl; dropping dispatches the same CHECK event
// as the buttons, so the tap buttons are a full alternative to dragging. The drop target is
// the visible bowl element itself: the drop point is tested against the bowl's own
// bounding box (getBoundingClientRect), never against the stage or a half-way line.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any
// historical scene. No person is drawn, so no face appears at all.
import scene, { extras, text } from "../../content/scenes/food.scene.mjs";
import { FOOD_CSS } from "./food.style.mjs";
import { QUESTIONS, allChecked, outcome, toneFor } from "./food.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_W = 54, CARD_H = 66;
// Resting top-left corner of each question card. Checked cards drop a little toward the bowl.
const REST = { seen: { x: 22, y: 44 }, heard: { x: 133, y: 24 }, suspected: { x: 244, y: 44 } };
const PLACED_DY = 28;
const HEADING = { seen: text.headingSeen, heard: text.headingHeard, suspected: text.headingSuspected };
const CARD_CAPTION = { seen: text.seenCaption, heard: text.heardCaption, suspected: text.suspectedCaption };
const ALREADY = { seen: text.alreadySeen, heard: text.alreadyHeard, suspected: text.alreadySuspected };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function cardIcon(doc, piece, palette, question, x, y) {
  const g = h(doc, "g", { "data-part": `icon-${question}` });
  if (question === "seen") {
    // a single eye motif drawn on the card (abstract mark, not a person)
    g.appendChild(h(doc, "ellipse", { cx: x + 27, cy: y + 22, rx: 16, ry: 9, fill: "#fffaf0", stroke: shade(palette.ochre, -0.35), "stroke-width": "2" }));
    g.appendChild(h(doc, "circle", { cx: x + 27, cy: y + 22, r: 4.5, fill: shade(palette.ochre, -0.3) }));
  } else if (question === "heard") {
    // sound waves drawn on the card
    for (let i = 0; i < 3; i++) {
      g.appendChild(h(doc, "path", { d: `M${x + 14 + i * 6} ${y + 30 - i * 6} q6 -8 0 -16`, fill: "none", stroke: shade(palette.ochre, -0.3), "stroke-width": "2.2", "stroke-linecap": "round" }));
    }
    g.appendChild(h(doc, "circle", { cx: x + 12, cy: y + 22, r: 3.2, fill: shade(palette.ochre, -0.3) }));
  } else {
    // a question mark drawn on the card: arc, stem and dot
    g.appendChild(h(doc, "path", { d: `M${x + 19} ${y + 16} q1 -7 8 -7 q8 0 8 7 q0 6 -8 8 l0 4`, fill: "none", stroke: shade(palette.ochre, -0.3), "stroke-width": "2.6", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "circle", { cx: x + 27, cy: y + 34, r: 2.6, fill: shade(palette.ochre, -0.3) }));
  }
  return g;
}

function buildCard(doc, piece, palette, question) {
  const { x, y } = REST[question];
  const g = h(doc, "g", { class: "f-card", "data-part": `card-${question}`, "data-drag-card": question });
  const body = () => h(doc, "rect", { x, y, width: CARD_W, height: CARD_H, rx: 7, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
  g.appendChild(piece(body, "#fffaf0", { shadow: false }));
  g.appendChild(cardIcon(doc, piece, palette, question, x, y));
  for (let i = 0; i < 2; i++) {
    g.appendChild(h(doc, "path", { d: `M${x + 9} ${y + 46 + i * 9} h36`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3.4", "stroke-linecap": "round" }));
  }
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

  // fixed back: sky and low hills (flat shapes, no glow), then the table
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 90 270 112 Q300 100 332 120 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M8 196 L312 196 L306 216 L14 216 Z"), shade(palette.ochre, -0.05)));

  // the bowl: the visible drop target. Its contents never change in any state.
  const bowl = h(doc, "g", { "data-part": "bowl", "data-drop": "bowl" });
  bowl.appendChild(piece(path("M104 184 L216 184 Q210 220 160 224 Q110 220 104 184 Z"), palette.terracotta));
  bowl.appendChild(h(doc, "ellipse", { cx: 160, cy: 184, rx: 56, ry: 9, fill: shade(palette.cream, 0.05), stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.6" }));
  const mound = h(doc, "g", { "data-part": "bowl-food" });
  mound.appendChild(h(doc, "ellipse", { cx: 160, cy: 180, rx: 40, ry: 11, fill: "#f4ecd2" }));
  mound.appendChild(h(doc, "ellipse", { cx: 138, cy: 176, rx: 13, ry: 5, fill: shade(palette.moss, 0.25) }));
  mound.appendChild(h(doc, "ellipse", { cx: 176, cy: 177, rx: 12, ry: 5, fill: shade(palette.moss, 0.1) }));
  mound.appendChild(h(doc, "circle", { cx: 152, cy: 173, r: 3.4, fill: palette.terracotta }));
  mound.appendChild(h(doc, "circle", { cx: 170, cy: 174, r: 3, fill: palette.straw }));
  bowl.appendChild(mound);
  svg.appendChild(bowl);

  const steam = h(doc, "g", { class: "f-steam", "data-part": "steam" });
  for (const sx of [146, 160, 174]) {
    steam.appendChild(h(doc, "path", { d: `M${sx} 168 q5 -8 0 -16 q-5 -8 0 -14`, fill: "none", stroke: "#ffffff", "stroke-width": "2.2", "stroke-linecap": "round", opacity: "0.85" }));
  }
  svg.appendChild(steam);

  // the three question cards, resting above the bowl until checked
  const cards = {};
  for (const q of QUESTIONS) cards[q] = buildCard(doc, piece, palette, q);
  for (const q of QUESTIONS) svg.appendChild(cards[q]);
  return { svg, bowl, cards };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "food" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "food", "data-food": "1", "data-focus": "", "data-outcome": "", "data-all": "0", "data-checked-seen": "0", "data-checked-heard": "0", "data-checked-suspected": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-food-style": "1" });
  style.textContent = FOOD_CSS;
  const tag = el_(doc, "p", { class: "food-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "food-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "food-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "food-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "food-note", "data-drag-hint": "1" }, text.dragHint);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "food-act", "data-act": act }, label);
  const bSeen = mk("check-seen", text.checkSeen, "food-check");
  const bHeard = mk("check-heard", text.checkHeard, "food-check");
  const bSuspected = mk("check-suspected", text.checkSuspected, "food-check");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const checkBtn = { seen: bSeen, heard: bHeard, suspected: bSuspected };
  for (const q of QUESTIONS) checkBtn[q].setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "food-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.checkSeen}、${text.checkHeard}、${text.checkSuspected}` }, bSeen, bHeard, bSuspected, bRetry, bReset);

  const cardBlocks = {};
  for (const q of QUESTIONS) {
    const entry = extras.checkCards[q];
    cardBlocks[q] = el_(doc, "div", { class: "food-card-block", "data-card-block": q, hidden: "" },
      el_(doc, "h4", null, HEADING[q]),
      el_(doc, "blockquote", { "data-card-quote": q }, entry.snippet, el_(doc, "cite", null, text.citeQuote(entry.sourceId, entry.field) + "｜" + text.witnessSource(extras.witnessLabels[entry.sourceId]))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "food-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, cardBlocks.seen, cardBlocks.heard, cardBlocks.suspected,
    el_(doc, "p", { class: "food-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "food-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "food-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.differencesHeading), el_(doc, "p", { class: "food-note" }, text.differencesNote),
    el_(doc, "p", { "data-differences": "1" }, extras.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { class: "food-note" }, text.limitsNote), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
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

  function placeCards(game) {
    for (const q of QUESTIONS) {
      const dy = game.checked[q] ? PLACED_DY : 0;
      put(art.cards[q], `translate(0px,${dy.toFixed(1)}px)`);
      art.cards[q].setAttribute("data-checked", game.checked[q] ? "1" : "0");
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const f = game.focus;
    if (f) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[f] : "";
      return CARD_CAPTION[f] + sound + (allChecked(game) ? text.allCaption : text.tryOther);
    }
    const any = game.checked.seen || game.checked.heard || game.checked.suspected;
    if (!any) return prev && (prev.checked.seen || prev.checked.heard || prev.checked.suspected) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-focus", game.focus || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allChecked(game) ? "1" : "0");
    for (const q of QUESTIONS) {
      root.setAttribute(`data-checked-${q}`, game.checked[q] ? "1" : "0");
      checkBtn[q].setAttribute("aria-pressed", String(game.focus === q));
    }
    bRetry.setAttribute("aria-disabled", String(game.focus === null));
    placeCards(game);
    for (const q of QUESTIONS) cardBlocks[q].hidden = !game.checked[q];
    readoutEmpty.hidden = game.checked.seen || game.checked.heard || game.checked.suspected;
    const all = allChecked(game);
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
    if (game.focus && game.focus !== (prev && prev.focus)) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag dispatch is identical) ----
  function act(ev, noopMsg) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noopMsg) {
      placeCards(before);
      setCaption(noopMsg);
      ctx.announce(noopMsg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [
    onNode(bSeen, "click", () => act({ type: "CHECK", question: "seen" }, text.alreadySeen)),
    onNode(bHeard, "click", () => act({ type: "CHECK", question: "heard" }, text.alreadyHeard)),
    onNode(bSuspected, "click", () => act({ type: "CHECK", question: "suspected" }, text.alreadySuspected)),
    onNode(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    onNode(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    onNode(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bSeen.focus(); }),
  ];

  // ---- drag a card onto the bowl (the buttons above are the tap/keyboard alternative) ----
  // Drop rule: the pointer-up point must lie inside the bowl element's own bounding box.
  let drag = null;
  function overBowl(clientX, clientY) {
    const r = art.bowl.getBoundingClientRect();
    return !!r && r.width > 0 && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }
  const endDrag = (dispatchDrop) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (win) { win.removeEventListener("pointermove", onDragMove); win.removeEventListener("pointerup", onDragUp); win.removeEventListener("pointercancel", onDragCancel); }
    root.setAttribute("data-dragging", "0");
    const game = lastGame || ctx.getState().game;
    if (!dispatchDrop || !d.moved) { placeCards(game); return; }
    if (!overBowl(d.lastX, d.lastY)) {
      placeCards(game);
      setCaption(text.droppedNotBowl);
      ctx.announce(text.droppedNotBowl);
      return;
    }
    act({ type: "CHECK", question: d.question }, ALREADY[d.question]);
  };
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    if (Math.abs(e.clientX - drag.startX) > 2 || Math.abs(e.clientY - drag.startY) > 2) drag.moved = true;
    const rect = art.svg.getBoundingClientRect();
    const sx = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    const sy = rect && rect.height > 0 ? SVG_H / rect.height : 1;
    put(art.cards[drag.question], `translate(${((e.clientX - drag.startX) * sx).toFixed(1)}px,${(drag.baseDy + (e.clientY - drag.startY) * sy).toFixed(1)}px)`);
  }
  function onDragUp(e) { if (drag && e.pointerId === drag.id) { drag.lastX = e.clientX; drag.lastY = e.clientY; endDrag(true); } }
  function onDragCancel() { endDrag(false); }
  for (const q of QUESTIONS) {
    offs.push(onNode(art.cards[q], "pointerdown", (e) => {
      if (disposed || drag) return;
      if (e.preventDefault) e.preventDefault();
      const game = lastGame || ctx.getState().game;
      drag = { question: q, id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, baseDy: game.checked[q] ? PLACED_DY : 0, moved: false };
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
