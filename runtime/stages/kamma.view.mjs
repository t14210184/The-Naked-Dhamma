// 四例分開看 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Tray cards can also be dragged onto an illustrated person or that person's mat; the buttons
// always do the same thing, so dragging is never the only way. Dropping hit-tests the visible
// robe / mat element itself by its own bounding box.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical
// scene. The illustrated heads are featureless plain circles with a simple hair cap: no face
// features are drawn at all.
import scene, { extras, text } from "../../content/scenes/kamma.scene.mjs";
import { KAMMA_CSS } from "./kamma.style.mjs";
import { CASES, allObserved, outcome, toneFor } from "./kamma.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const PEOPLE_X = { first: 48, second: 126, third: 204, fourth: 282 };
const MAT_Y = 178;
const tokenSpots = CASES.map((c, i) => ({
  home: { x: 136 + i * 18, y: i === 1 || i === 2 ? 200 : 204 },
  given: { x: PEOPLE_X[c], y: 170 },
}));
const OBSERVE_LABELS = { first: text.observeFirst, second: text.observeSecond, third: text.observeThird, fourth: text.observeFourth };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 21));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun and low hills (flat shapes, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 292, cy: 40, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 156 L0 156 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  // highlight rings (one per person; CSS shows only the person in front)
  const rings = {};
  for (const c of CASES) {
    const ring = h(doc, "ellipse", { class: `km-ring km-ring-${c}`, "data-part": `ring-${c}`, cx: PEOPLE_X[c], cy: 132, rx: 25, ry: 48, fill: "none", stroke: "#7a4a1c", "stroke-width": "2.5", "stroke-dasharray": "5 4" });
    rings[c] = ring;
    svg.appendChild(ring);
  }

  // mats in front of each person (visible drop targets, together with the robes)
  const mats = {};
  for (const c of CASES) {
    const matEl = h(doc, "ellipse", { class: `km-mat km-mat-${c}`, "data-part": `mat-${c}`, cx: PEOPLE_X[c], cy: MAT_Y, rx: 24, ry: 6 });
    mats[c] = matEl;
    svg.appendChild(matEl);
  }

  // four illustrated people in a row: plain robe shapes and featureless heads, nothing more.
  // The robe group itself is a visible drop target (hit-tested by its own bounding box).
  const robeColors = [palette.moss, palette.terracotta, palette.indigo, shade(palette.ochre, -0.05)];
  const robes = {};
  CASES.forEach((c, i) => {
    const x = PEOPLE_X[c];
    const fig = h(doc, "g", { transform: `translate(${x} 132)` });
    const sway = h(doc, "g", { class: "km-sway" });
    const robeG = h(doc, "g", { "data-part": `robe-${c}`, "data-drop": c });
    robeG.appendChild(piece(path("M-14 38 L-11 -18 Q0 -24 11 -18 L14 38 Z"), robeColors[i]));
    robes[c] = robeG;
    sway.appendChild(robeG);
    sway.appendChild(h(doc, "path", { d: "M-6 -14 Q0 -9 6 -14", stroke: shade(robeColors[i], -0.35), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
    // featureless head: a plain circle and a simple hair cap, with no face features drawn
    sway.appendChild(h(doc, "circle", { cx: 0, cy: -30, r: 9, fill: "#eac9a3" }));
    sway.appendChild(h(doc, "path", { d: "M-9 -32 Q0 -41 9 -32 Q4 -35 0 -35 Q-4 -35 -9 -32 Z", fill: "#4a3421" }));
    fig.appendChild(sway);
    svg.appendChild(fig);
  });

  // tray (bottom centre) holding the four observation cards
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(piece(path("M118 214 L202 214 Q196 229 160 229 Q124 229 118 214 Z"), shade(palette.terracotta, -0.08)));
  svg.appendChild(tray);

  // the four cards on the tray; card i moves in front of person i once that person is observed,
  // and any card can be dragged onto any visible robe or mat to observe that person.
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  for (let i = 0; i < CASES.length; i++) {
    const home = tokenSpots[i].home; // shapes are baked at the tray home; put() moves them by (target-home)
    const gx = h(doc, "g", { class: "km-tx km-token", "data-token": i });
    const gy = h(doc, "g", { class: "km-ty" });
    // invisible hit area: the whole card grabs reliably, wherever inside its box the pointer lands
    gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    gy.appendChild(h(doc, "rect", { x: home.x - 13, y: home.y - 10, width: 26, height: 20, rx: 4, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.6" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 8} ${home.y - 3} h16`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3", "stroke-linecap": "round" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 8} ${home.y + 3} h11`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3", "stroke-linecap": "round" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, rings, mats, robes, tokens, parts };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "kamma" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "kamma", "data-kamma": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-observed-first": "0", "data-observed-second": "0", "data-observed-third": "0", "data-observed-fourth": "0", "data-calm": "0" });
  const style = el_(doc, "style", { "data-kamma-style": "1" });
  style.textContent = KAMMA_CSS;
  const tag = el_(doc, "p", { class: "kamma-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "kamma-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "kamma-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "kamma-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "kamma-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "kamma-act", "data-act": act }, label);
  const observeButtons = {};
  for (const c of CASES) {
    observeButtons[c] = mk(`observe-${c}`, OBSERVE_LABELS[c], "kamma-observe");
    observeButtons[c].setAttribute("aria-pressed", "false");
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "kamma-actions", role: "group", "aria-label": `${scene.verbLabel}：${CASES.map((c) => OBSERVE_LABELS[c]).join("、")}` },
    observeButtons.first, observeButtons.second, observeButtons.third, observeButtons.fourth, bRetry, bReset);

  const caseBlocks = {};
  for (const c of CASES) {
    const entry = extras.caseCards[c];
    const cite = text.citeClaim(entry.sourceId, entry.field);
    caseBlocks[c] = el_(doc, "div", { class: "kamma-case", "data-case-block": c, hidden: "" },
      el_(doc, "h4", null, text.people[c]),
      el_(doc, "blockquote", { "data-case-title": c }, entry.titleSnippet, el_(doc, "cite", null, cite)),
      el_(doc, "p", { class: "kamma-note" }, text.headingAccepted),
      el_(doc, "blockquote", { "data-case-accepted": c }, entry.acceptedSnippet, el_(doc, "cite", null, cite)),
      el_(doc, "p", { class: "kamma-note" }, text.headingRejected),
      el_(doc, "blockquote", { "data-case-rejected": c }, entry.rejectedSnippet, el_(doc, "cite", null, cite)));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "kamma-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty,
    caseBlocks.first, caseBlocks.second, caseBlocks.third, caseBlocks.fourth,
    el_(doc, "p", { class: "kamma-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeEvidence(scene.claim, q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "kamma-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "kamma-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "kamma-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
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
  let dragIdx = -1;
  let dragMoved = false;
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    return game.observed[CASES[i]] ? tokenSpots[i].given : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < CASES.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 140}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function anyObserved(game) {
    return CASES.some((c) => game.observed[c]);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.observe : "";
      return text.observedCaption(text.people[game.front]) + sound + (allObserved(game) ? text.allCaption : text.tryOther);
    }
    if (!anyObserved(game)) return prev && anyObserved(prev) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allObserved(game) ? "1" : "0");
    for (const c of CASES) {
      root.setAttribute(`data-observed-${c}`, game.observed[c] ? "1" : "0");
      observeButtons[c].setAttribute("aria-pressed", String(game.front === c));
      caseBlocks[c].hidden = !game.observed[c];
    }
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    placeTokens(game);
    readoutEmpty.hidden = anyObserved(game);
    const all = allObserved(game);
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

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const observe = (c) => act({ type: "OBSERVE", person: c }, text.alreadyFront(text.people[c]));
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const c of CASES) offs.push(on(observeButtons[c], "click", () => observe(c)));
  offs.push(on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)));
  offs.push(on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)));
  offs.push(on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); observeButtons.first.focus(); }));

  // ---- drag a card (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible robe / mat itself: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and sway shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const c of CASES) if (inside(art.robes[c])) return c;
    for (const c of CASES) if (inside(art.mats[c])) return c;
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const moved = dragMoved;
    dragMoved = false;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone) observe(zone);
    else if (ev && !cancelled && moved) { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
    // snap back (also after a successful dispatch the store update re-places every card)
    placeTokens(ctx.getState().game);
  }
  function moveDrag(i, ev) {
    if (dragIdx !== i || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - dragStart.p.x, p.y - dragStart.p.y) > 4) dragMoved = true;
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
    dragMoved = false;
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
  // Forgiving grab: a stage press that lands on no card (e.g. the card is still travelling
  // back after a retry) grabs the nearest card within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < CASES.length; i++) {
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
      dragIdx = -1;
      dragStart = null;
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
