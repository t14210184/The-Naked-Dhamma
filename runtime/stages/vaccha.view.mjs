// 六次追問 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: follow the successive questions one at a time. Pressing a question card opens
// only that question; dragging a card onto the path board (the visible board button itself,
// hit-tested by its own bounding box) dispatches exactly the same ASK event.
// The stage and panel are modern paper-cut illustrations （現代改編／示意）: not a reconstruction
// of any historical scene, and no person is drawn.
import scene, { extras, text } from "../../content/scenes/vaccha.scene.mjs";
import { VACCHA_CSS } from "./vaccha.style.mjs";
import { QUESTION_KEYS, allTried, isOpened, nextQuestion, openedCount, outcome, toneFor, triedCount } from "./vaccha.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
// Station positions along the winding path, in question order.
const STATIONS = {
  monks: { x: 44, y: 196 },
  nuns: { x: 96, y: 172 },
  "laymen-celibate": { x: 140, y: 196 },
  "laywomen-celibate": { x: 184, y: 168 },
  "laymen-house": { x: 230, y: 194 },
  "laywomen-house": { x: 276, y: 170 },
};

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const questionOf = (key) => extras.questions.find((q) => q.key === key);
const labelOf = (key) => (questionOf(key) ? questionOf(key).label : key);
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 20 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and sun (a flat disk, no glow), low hills
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "circle", { cx: 272, cy: 42, r: 15, fill: "#f6e9bf" }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 126 Q40 78 92 110 Q130 84 176 116 L176 140 L-10 140 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M110 130 Q180 88 250 112 Q290 96 332 122 L332 142 L110 142 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: `M0 138 L${SVG_W} 132 L${SVG_W} ${SVG_H} L0 ${SVG_H} Z`, fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: `M0 138 L${SVG_W} 132 L${SVG_W} 152 L0 158 Z`, fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  // a few flat trees at the back edge (paper shapes, no figures)
  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, s] of [[26, 1], [70, 0.8], [252, 0.95], [300, 1.1]]) {
    mid.appendChild(h(doc, "path", { d: `M${x} 150 v-14`, stroke: shade(palette.moss, -0.3), "stroke-width": "3", "stroke-linecap": "round" }));
    mid.appendChild(piece(path(`M${x - 13 * s} ${136 - 16 * s} Q${x} ${112 - 22 * s} ${x + 13 * s} ${136 - 16 * s} Q${x} ${144 - 16 * s} ${x - 13 * s} ${136 - 16 * s} Z`), shade(palette.moss, 0.05), { shadow: false }));
  }
  svg.appendChild(mid);

  // the winding path itself: one continuous band under all six stations
  svg.appendChild(h(doc, "path", { d: "M6 210 Q44 196 96 172 Q140 150 184 168 Q230 186 276 170 Q300 162 314 164", fill: "none", stroke: "#f4ecd2", "stroke-width": "17", "stroke-linecap": "round" }));
  svg.appendChild(h(doc, "path", { d: "M6 210 Q44 196 96 172 Q140 150 184 168 Q230 186 276 170 Q300 162 314 164", fill: "none", stroke: shade(palette.ochre, -0.18), "stroke-width": "2", "stroke-dasharray": "1 9", "stroke-linecap": "round" }));

  // the six stations: a flat stone with a short post at each stop along the path
  const stations = {};
  for (const key of QUESTION_KEYS) {
    const { x, y } = STATIONS[key];
    const g = h(doc, "g", { class: "v-station", "data-station": key, opacity: "0.35" });
    g.appendChild(piece(path(`M${x - 13} ${y + 7} Q${x} ${y + 1} ${x + 13} ${y + 7} Q${x} ${y + 12} ${x - 13} ${y + 7} Z`), shade(palette.terracotta, 0.08)));
    g.appendChild(h(doc, "path", { d: `M${x} ${y + 4} v-17`, stroke: shade(palette.ochre, -0.35), "stroke-width": "3.4", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "path", { d: `M${x} ${y - 13} h11 l-3 4 3 4 h-11 Z`, fill: shade(palette.moss, -0.05), stroke: shade(palette.moss, -0.3), "stroke-width": "0.8" }));
    svg.appendChild(g);
    stations[key] = g;
  }
  // a short moving dash group on the path (modern示意 only; stills under reduced motion)
  const flow = h(doc, "g", { class: "v-flow" });
  for (const [x, y] of [[70, 184], [118, 160], [206, 178], [254, 182]]) {
    flow.appendChild(h(doc, "path", { d: `M${x} ${y} q7 -3 14 0`, stroke: "#ffffff", "stroke-width": "1.6", fill: "none", "stroke-linecap": "round", opacity: "0.8" }));
  }
  svg.appendChild(flow);
  return { svg, stations };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vaccha" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vaccha", "data-vaccha": "1", "data-front": "", "data-outcome": "", "data-opened-count": "0", "data-tried-count": "0", "data-all-tried": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vaccha-style": "1" });
  style.textContent = VACCHA_CSS;
  const tag = el_(doc, "p", { class: "vaccha-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vaccha-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "vaccha-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const panelTitle = el_(doc, "p", { class: "vaccha-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "vaccha-sway", "data-sway": "1", "aria-hidden": "true" }));
  const panel = el_(doc, "section", { class: "vaccha-panel", "aria-label": text.panelLabel });
  const cardsHost = el_(doc, "div", { class: "vaccha-cards", role: "group", "aria-label": text.cardsLabel });
  // Answer summaries live below the board (one block per question), so the vertical span
  // from any card to the board stays one compact block at narrow widths.
  const answersHost = el_(doc, "div", { class: "vaccha-answers" });
  const units = new Map();
  const answerUnits = new Map();
  for (const q of extras.questions) {
    const stateSpan = el_(doc, "span", { class: "vaccha-cardstate", "data-cardstate": q.key }, text.cardInPool);
    const cardBtn = el_(doc, "button", { type: "button", class: "vaccha-card", "data-act": "ask", "data-question": q.key, "aria-pressed": "false" },
      el_(doc, "span", { class: "vaccha-cardlabel" }, q.label), stateSpan);
    const unit = el_(doc, "div", { class: "vaccha-cardunit", "data-cardunit": q.key, "data-onpath": "" }, cardBtn);
    units.set(q.key, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
    const blocks = [
      el_(doc, "h4", null, q.label),
      el_(doc, "p", { class: "vaccha-labelsrc", "data-labelsrc": q.key }, text.citeClaim(scene.claim, "dialogueHeaders.label")),
    ];
    for (const witnessId of scene.witnessesShown) {
      const entry = q.answers[witnessId];
      blocks.push(el_(doc, "blockquote", { "data-answer": witnessId, "data-question-answer": q.key }, entry.snippet,
        el_(doc, "cite", null, `${text.citeEvidenceAnswer(scene.claim, witnessId, entry.locator)}｜${text.witnessSource(extras.witnessLabels[witnessId])}`)));
    }
    const answerUnit = el_(doc, "div", { class: "vaccha-answerunit", "data-answerunit": q.key, hidden: "" }, ...blocks);
    answerUnits.set(q.key, answerUnit);
    answersHost.appendChild(answerUnit);
  }
  const boardBtn = el_(doc, "button", { type: "button", class: "vaccha-board", "data-act": "board", "data-board": "1" },
    el_(doc, "span", { class: "vaccha-boardlabel" }, text.boardLabel),
    el_(doc, "span", { class: "vaccha-boardsub" }, text.boardSub));
  const boardHost = el_(doc, "div", { class: "vaccha-boardhost", role: "group", "aria-label": text.boardLabel }, boardBtn);
  panel.append(panelTitle, el_(doc, "p", { class: "vaccha-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, boardHost, answersHost);
  const caption = el_(doc, "p", { class: "vaccha-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "vaccha-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "vaccha-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "vaccha-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vaccha-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vaccha-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading), el_(doc, "p", { "data-differences": "1" }, extras.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, panel, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => { root.setAttribute("data-calm", calm() ? "1" : "0"); };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function renderReadout(game) {
    const rows = [];
    for (const key of QUESTION_KEYS) {
      if (!game.tried[key]) continue;
      const state = game.opened[key] ? text.cardOnPath : text.cardInPool;
      rows.push(el_(doc, "li", { "data-row": key }, text.readoutRow(labelOf(key), state)));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.ask : "";
      return text.askedCaption(labelOf(game.front)) + sound + (allTried(game) ? text.allCaption : text.tryOther);
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-opened-count", String(openedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const key of QUESTION_KEYS) {
      const u = units.get(key);
      if (!u) continue;
      const onPath = isOpened(game, key);
      u.unit.setAttribute("data-onpath", onPath ? "1" : "");
      u.cardBtn.setAttribute("aria-pressed", String(onPath));
      u.stateSpan.textContent = onPath ? text.cardOnPath : text.cardInPool;
      const answerUnit = answerUnits.get(key);
      if (answerUnit) answerUnit.hidden = !onPath;
      const station = art.stations[key];
      if (station) station.setAttribute("opacity", onPath ? "1" : "0.35");
    }
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    renderReadout(game);
    const done = allTried(game);
    const wasHidden = closing.hidden;
    closing.hidden = !done;
    return { closingJustShown: done && wasHidden };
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

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function askQuestion(question) {
    const game = ctx.getState().game;
    let noop = null;
    if (game.opened[question]) noop = text.alreadyAsked(labelOf(question));
    else if (question !== nextQuestion(game)) noop = text.outOfOrder(labelOf(question), labelOf(nextQuestion(game)));
    act({ type: "ASK", question }, noop);
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible board button itself: hit-test its own bounding box.
  const overBoard = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = boardBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    boardBtn.classList.toggle("is-over", o);
    root.setAttribute("data-drag-over", o ? "1" : "");
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    d.btn.style.transform = "";
    setOver(false);
    root.setAttribute("data-dragging", "0");
  };
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function endDrag(ev, cancelled) {
    if (!drag) return;
    const d = drag;
    drag = null;
    endDragListeners();
    clearDragVisual(d);
    if (!d.active) return; // a plain tap: the click handler asks the question
    swallowClick = true;
    if (cancelled) return;
    if (overBoard(ev.clientX, ev.clientY)) askQuestion(d.card);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
  }
  function moveDrag(ev) {
    if (!drag) return;
    if (drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(overBoard(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the card's (lagging) rect mid-drag.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag && drag.kind === "pointer") moveDrag(ev); });
    add("pointerup", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag && drag.kind === "mouse") moveDrag(ev); });
    add("mouseup", (ev) => { if (drag && drag.kind === "mouse") endDrag(ev, false); });
  }
  function startDrag(cardId, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, card: cardId, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const key of QUESTION_KEYS) {
    const u = units.get(key);
    on(u.cardBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      askQuestion(key);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(key, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(key, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(boardBtn, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.boardHint);
    ctx.announce(text.boardHint);
  });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    const first = units.get(QUESTION_KEYS[0]);
    if (first) first.cardBtn.focus();
  });

  applyCalm();
  update(ctx.getState());

  return {
    update(state) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
