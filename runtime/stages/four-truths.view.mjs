// 四項任務 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); tiles can also be dragged to a position,
// but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/four-truths.scene.mjs";
import { FOUR_TRUTHS_CSS } from "./four-truths.style.mjs";
import { TASKS, TRUTHS, allPlaced, outcome, pairStatus, placedCount, toneFor } from "./four-truths.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const MAT_X = { suffering: 44, origin: 118, cessation: 192, path: 266 };
const MAT_Y = 176;
const tokenSpots = TASKS.map((t, i) => ({
  home: { x: 118 + i * 28, y: 212 },
  mat: (truth) => ({ x: MAT_X[truth], y: MAT_Y }),
}));

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const truthOf = (key) => extras.truths.find((t) => t.key === key);

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and hills, a pole with a small pennant on each side
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 288, cy: 38, r: 14, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 126 Q70 88 140 116 Q190 94 240 118 L240 138 L-10 138 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M130 128 Q210 92 290 114 Q316 104 332 116 L332 138 L130 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  for (const [x, flip] of [[70, 1], [250, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 140, x2: x, y2: 108, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "ft-sway ", style: "transform-box:fill-box;transform-origin:left center" });
    flag.appendChild(h(doc, "path", { d: `M${x} 108 q${18 * flip} 3 ${26 * flip} 9 q${-11 * flip} 3 ${-26 * flip} 7 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 154 L0 154 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  const mid = h(doc, "g", { "data-layer": "mid" });
  // the wheel: rim, spokes and hub, turning slowly (no action is timed by it)
  const wheel = h(doc, "g", { class: "ft-wheel-spin", "data-part": "wheel" });
  wheel.appendChild(h(doc, "circle", { cx: 160, cy: 66, r: 34, fill: "none", stroke: shade(palette.terracotta, -0.1), "stroke-width": "6" }));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    wheel.appendChild(h(doc, "line", { x1: 160, y1: 66, x2: (160 + 32 * Math.cos(a)).toFixed(1), y2: (66 + 32 * Math.sin(a)).toFixed(1), stroke: shade(palette.terracotta, -0.1), "stroke-width": "3.4", "stroke-linecap": "round" }));
  }
  wheel.appendChild(h(doc, "circle", { cx: 160, cy: 66, r: 8, fill: shade(palette.terracotta, -0.25) }));
  mid.appendChild(wheel);
  mid.appendChild(piece(path("M150 100 L170 100 L166 140 L154 140 Z"), shade(palette.terracotta, -0.2), { shadow: false }));
  svg.appendChild(mid);

  // the four positions: flat plates the tiles can rest on (the visible drop targets)
  const mats = {};
  for (const t of TRUTHS) {
    const x = MAT_X[t];
    const plate = h(doc, "g", { "data-part": `mat-${t}` });
    plate.appendChild(piece(() => h(doc, "rect", { x: x - 32, y: MAT_Y - 15, width: 64, height: 30, rx: 9 }), shade(palette.moss, 0.05)));
    plate.appendChild(h(doc, "rect", { x: x - 26, y: MAT_Y - 9, width: 52, height: 18, rx: 6, fill: "none", stroke: shade(palette.moss, -0.3), "stroke-width": "1.4", "stroke-dasharray": "5 4" }));
    svg.appendChild(plate);
    mats[t] = plate;
  }

  // the shelf the four tiles start on
  const shelf = h(doc, "g", { "data-part": "shelf" });
  shelf.appendChild(piece(() => h(doc, "rect", { x: 92, y: 220, width: 136, height: 10, rx: 5 }), shade(palette.terracotta, -0.08)));
  svg.appendChild(shelf);

  // the four tiles; token i flies to a position when tile i is placed there.
  // Shapes are baked at the shelf home, like giving's portions; put() moves them by (target-home).
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  const tileColors = [palette.terracotta, palette.moss, shade(palette.terracotta, -0.18), shade(palette.moss, -0.15)];
  for (let i = 0; i < TASKS.length; i++) {
    const home = tokenSpots[i].home;
    const gx = h(doc, "g", { class: "ft-tx four-truths-token", "data-token": TASKS[i] });
    const gy = h(doc, "g", { class: "ft-ty" });
    // invisible hit area: the whole tile grabs reliably, wherever inside its box the pointer lands
    gy.appendChild(h(doc, "rect", { x: home.x - 17, y: home.y - 13, width: 38, height: 28, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    gy.appendChild(h(doc, "rect", { x: home.x - 13, y: home.y - 9, width: 26, height: 18, rx: 4, fill: tileColors[i] }));
    gy.appendChild(h(doc, "rect", { x: home.x - 8, y: home.y - 4, width: 16, height: 3, rx: 1.5, fill: "#f7ead0" }));
    gy.appendChild(h(doc, "rect", { x: home.x - 8, y: home.y + 2, width: 11, height: 3, rx: 1.5, fill: "#f7ead0" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, mid, tokens, parts, mats };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "four-truths" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "four-truths", "data-four-truths": "1", "data-outcome": "", "data-all": "0", "data-placed": "0", "data-selected": "", "data-calm": "0" });
  const style = el_(doc, "style", { "data-four-truths-style": "1" });
  style.textContent = FOUR_TRUTHS_CSS;
  const tag = el_(doc, "p", { class: "four-truths-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "four-truths-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "four-truths-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "four-truths-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "four-truths-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "four-truths-act", "data-act": act }, label);
  const citeLine = () => `登錄摘要，非經文逐字｜命題 ${extras.truthClaimId}｜登錄欄位：${extras.truthField}`;

  const selectButtons = {};
  for (const t of extras.truths) {
    const b = mk(`select-${t.key}`, text.selectTaskLabel(t.taskText), "four-truths-select");
    b.setAttribute("aria-pressed", "false");
    selectButtons[t.key] = b;
  }
  const selectGroup = el_(doc, "div", { class: "four-truths-actions", role: "group", "aria-label": "選牌" }, ...TRUTHS.map((k) => selectButtons[k]));
  const quoteNote = el_(doc, "p", { class: "four-truths-note" }, text.quoteNote + "「" + citeLine() + "」");
  const placeButtons = {};
  for (const t of extras.truths) {
    const b = mk(`place-${t.key}`, text.placeLabel(t.label), "four-truths-place");
    b.setAttribute("aria-pressed", "false");
    placeButtons[t.key] = b;
  }
  const placeGroup = el_(doc, "div", { class: "four-truths-actions", role: "group", "aria-label": "放到位置" }, ...TRUTHS.map((k) => placeButtons[k]));
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const utilGroup = el_(doc, "div", { class: "four-truths-actions", role: "group", "aria-label": "其他" }, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1" }, text.readoutAll);
  const readout = el_(doc, "section", { class: "four-truths-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutAll,
    el_(doc, "p", { class: "four-truths-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "four-truths-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "four-truths-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "four-truths-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, selectGroup, quoteNote, placeGroup, utilGroup, readout, closing);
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
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    const truth = TRUTHS.find((t) => game.placed[t] === TASKS[i]);
    return truth ? tokenSpots[i].mat(truth) : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < TASKS.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 120}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const t of TRUTHS) {
      const held = game.placed[t];
      if (!held) continue;
      const info = truthOf(t);
      const placedText = truthOf(held).taskText;
      const kids = [text.readoutRow(info.label, placedText), el_(doc, "span", { class: "four-truths-cite" }, citeLine())];
      if (pairStatus(game, t) === "other") kids.push(el_(doc, "span", { class: "four-truths-cite" }, text.readoutOwn(info.label, info.taskText) + "（" + citeLine() + "）"));
      rows.push(el_(doc, "li", { "data-row": t, "data-status": pairStatus(game, t) }, ...kids));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allPlaced(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function newlyPlaced(prev, game) {
    if (!prev) return null;
    for (const t of TRUTHS) if (game.placed[t] && game.placed[t] !== prev.placed[t]) return t;
    return null;
  }

  function messageFor(prev, game) {
    if (!prev) return text.startCaption;
    const t = newlyPlaced(prev, game);
    if (t) {
      const info = truthOf(t);
      const sound = ctx.audio && ctx.audio.enabled ? " " + text.sound.placed : "";
      const base = pairStatus(game, t) === "own"
        ? text.placedCaption(info.label, info.taskText)
        : text.mismatchedCaption(info.label, truthOf(game.placed[t]).taskText, info.taskText);
      return base + `（${citeLine()}）` + sound + (allPlaced(game) ? " " + text.allCaption : " " + text.tryOther);
    }
    if (game.selectedTask && game.selectedTask !== prev.selectedTask) return text.selectedHint;
    if (placedCount(game) === 0 && !game.selectedTask) {
      const wasReset = TRUTHS.every((k) => !game.tried[k]) && (placedCount(prev) > 0 || prev.selectedTask);
      return wasReset ? text.resetCaption : prev.selectedTask && !game.selectedTask ? text.nothingPlaced : text.retryCaption;
    }
    return text.nothingPlaced;
  }

  function render(game) {
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allPlaced(game) ? "1" : "0");
    root.setAttribute("data-placed", String(placedCount(game)));
    root.setAttribute("data-selected", game.selectedTask || "");
    root.setAttribute("data-placed-suffering", game.placed.suffering || "");
    for (const k of TRUTHS) {
      selectButtons[k].setAttribute("aria-pressed", String(game.selectedTask === k));
      placeButtons[k].setAttribute("aria-pressed", String(!!game.placed[k]));
    }
    // Retry stays operable in every state (when nothing is placed/selected it explains why),
    // so it must not carry aria-disabled. Mark it with data-idle instead.
    bRetry.setAttribute("data-idle", String(placedCount(game) === 0 && !game.selectedTask));
    placeTokens(game);
    renderReadout(game);
    const all = allPlaced(game);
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
    if (newlyPlaced(prev, game)) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function placeAt(truth) {
    const g = ctx.getState().game;
    if (!g.selectedTask) { setCaption(text.needTileFirst); ctx.announce(text.needTileFirst); return; }
    if (g.placed[truth] === g.selectedTask) { setCaption(text.alreadyThere); ctx.announce(text.alreadyThere); return; }
    act({ type: "PLACE", truth, task: g.selectedTask }, text.alreadyThere);
  }
  const dragPlace = (truth, task) => act({ type: "PLACE", truth, task }, text.alreadyThere);
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const k of TRUTHS) {
    offs.push(on(selectButtons[k], "click", () => act({ type: "SELECT_TASK", task: k }, text.selectedHint)));
    offs.push(on(placeButtons[k], "click", () => placeAt(k)));
  }
  offs.push(on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingPlaced)));
  offs.push(on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)));
  offs.push(on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); selectButtons.suffering.focus(); }));

  // ---- drag a tile (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible plate itself: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const t of TRUTHS) if (inside(art.mats[t])) return t;
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const truth = ev && !cancelled ? zoneAt(ev) : null;
    if (truth) dragPlace(truth, TASKS[i]);
    else if (ev && !cancelled) { setCaption(text.droppedOff); ctx.announce(text.droppedOff); }
    // snap back (also after a successful dispatch the store update re-places every tile)
    placeTokens(ctx.getState().game);
  }
  function moveDrag(i, ev) {
    if (dragIdx !== i || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const from = tokenSpots[i].home;
    put(art.parts[i].gx, `translate(${(nx - from.x).toFixed(1)}px,0px)`);
    put(art.parts[i].gy, `translate(0px,${(ny - from.y).toFixed(1)}px)`);
  }
  function beginDrag(i, ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = i;
    dragStart = { p, spot: { ...currentSpots[i] } };
    try { art.parts[i].gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  art.parts.forEach(({ gx }, i) => {
    offs.push(on(gx, "pointerdown", (ev) => beginDrag(i, ev)));
    offs.push(on(gx, "pointermove", (ev) => moveDrag(i, ev)));
    offs.push(on(gx, "pointerup", (ev) => endDrag(ev, false)));
    offs.push(on(gx, "pointercancel", (ev) => endDrag(ev, true)));
    offs.push(on(gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  });
  // Forgiving grab: a stage press that lands on no tile (e.g. the tile is still travelling
  // back after a retry) grabs the nearest tile within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < TASKS.length; i++) {
      const d = Math.hypot(p.x - currentSpots[i].x, p.y - currentSpots[i].y);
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
