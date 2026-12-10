// 求道之路 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the traveller can also be dragged to a
// road stop, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene,
// and the traveller is drawn from behind, with no face.
import scene, { extras, text } from "../../content/scenes/quest.scene.mjs";
import { QUEST_CSS } from "./quest.style.mjs";
import { STOPS, allViewed, isViewed, outcome, toneFor } from "./quest.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const START = { x: 26, y: 216 };
// Road stops in story order; the token stands just below each marker disc.
const SPOTS = {
  door: { x: 44, y: 190 },
  first: { x: 100, y: 142 },
  second: { x: 152, y: 182 },
  forest: { x: 204, y: 132 },
  five: { x: 252, y: 178 },
  deer: { x: 292, y: 126 },
};
const tokenSpot = (key) => (key ? { x: SPOTS[key].x, y: SPOTS[key].y + 24 } : { ...START });
const WATER = "#9cc3c0";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function tree(doc, x, y, s, color, sway) {
  const g = h(doc, "g", sway ? { class: "q-sway" } : null);
  g.appendChild(h(doc, "path", { d: `M${x} ${y} L${x} ${y - 12 * s}`, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
  g.appendChild(h(doc, "circle", { cx: x, cy: y - 18 * s, r: 8 * s, fill: color }));
  g.appendChild(h(doc, "circle", { cx: x - 6 * s, cy: y - 12 * s, r: 5.5 * s, fill: color }));
  g.appendChild(h(doc, "circle", { cx: x + 6 * s, cy: y - 12 * s, r: 5.5 * s, fill: color }));
  return g;
}

function stopIcon(doc, key, x, y, palette) {
  const g = h(doc, "g", { "pointer-events": "none" });
  if (key === "door") { // a gate: two posts and a lintel
    g.appendChild(h(doc, "rect", { x: x - 10, y: y - 4, width: 4, height: 12, fill: "#6b4a2a" }));
    g.appendChild(h(doc, "rect", { x: x + 6, y: y - 4, width: 4, height: 12, fill: "#6b4a2a" }));
    g.appendChild(h(doc, "rect", { x: x - 13, y: y - 9, width: 26, height: 4, fill: palette.terracotta }));
  } else if (key === "first" || key === "second") { // a hut roof over a small house
    const tall = key === "second" ? 4 : 0;
    g.appendChild(h(doc, "rect", { x: x - 7, y: y - 1, width: 14, height: 9 + tall, fill: palette.terracotta }));
    g.appendChild(h(doc, "path", { d: `M${x - 11} ${y - 1} L${x} ${y - 10 - tall} L${x + 11} ${y - 1} Z`, fill: shade(palette.terracotta, -0.25) }));
  } else if (key === "forest") { // trees and a wave of river
    g.appendChild(tree(doc, x - 7, y + 8, 0.55, palette.moss, false));
    g.appendChild(tree(doc, x + 6, y + 8, 0.7, shade(palette.moss, 0.15), false));
    g.appendChild(h(doc, "path", { d: `M${x - 12} ${y + 6} q6 -4 12 0 t12 0`, stroke: shade(WATER, -0.3), "stroke-width": "1.8", fill: "none", "stroke-linecap": "round" }));
  } else if (key === "five") { // five small robe shapes in a row, faceless
    for (let i = -2; i <= 2; i++) {
      g.appendChild(h(doc, "path", { d: `M${x + i * 7 - 3} ${y + 8} L${x + i * 7} ${y - 4} L${x + i * 7 + 3} ${y + 8} Z`, fill: shade(palette.terracotta, i * 0.06) }));
      g.appendChild(h(doc, "circle", { cx: x + i * 7, cy: y - 6, r: 2.2, fill: "#eac9a3" }));
    }
  } else { // deer: a simple silhouette, no face detail
    g.appendChild(h(doc, "ellipse", { cx: x - 2, cy: y + 2, rx: 9, ry: 5, fill: "#a97a3f" }));
    g.appendChild(h(doc, "path", { d: `M${x + 5} ${y} Q${x + 9} ${y - 6} ${x + 11} ${y - 8}`, stroke: "#a97a3f", "stroke-width": "4", fill: "none", "stroke-linecap": "round" }));
    g.appendChild(h(doc, "circle", { cx: x + 11, cy: y - 8, r: 3.2, fill: "#a97a3f" }));
    g.appendChild(h(doc, "path", { d: `M${x + 11} ${y - 11} l-3 -5 M${x + 12} ${y - 11} l1 -6`, stroke: "#6b4a2a", "stroke-width": "1.4", fill: "none", "stroke-linecap": "round" }));
    for (const lx of [x - 8, x - 5, x + 3, x + 6]) g.appendChild(h(doc, "path", { d: `M${lx} ${y + 6} L${lx} ${y + 11}`, stroke: "#a97a3f", "stroke-width": "2", "stroke-linecap": "round" }));
  }
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 9 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId: uid + "-grain", ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun and hills
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 262, cy: 42, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 124 Q50 82 110 110 Q160 88 220 112 L220 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 92 280 112 Q310 100 332 118 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  const mid = h(doc, "g", { "data-layer": "mid" });
  for (const [x, y, s] of [[30, 138, 0.9], [66, 132, 0.7], [180, 134, 0.8], [302, 140, 0.9]]) mid.appendChild(tree(doc, x, y, s, shade(palette.moss, 0.2), true));
  svg.appendChild(mid);

  // ground, then the river on the right under the road
  svg.appendChild(h(doc, "path", { d: "M0 140 L332 140 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 140 L332 140 L332 158 L0 158 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));
  const river = h(doc, "g", { "data-part": "river" });
  river.appendChild(h(doc, "path", { d: `M176 ${SVG_H} Q196 158 238 122 L${SVG_W} 104 L${SVG_W} ${SVG_H} Z`, fill: WATER, opacity: "0.75" }));
  for (const [x, y, w] of [[222, 168, 34], [258, 196, 38], [236, 224, 32], [282, 150, 30]]) {
    river.appendChild(h(doc, "path", { d: `M${x} ${y} q${w / 4} -4 ${w / 2} 0 t${w / 2} 0`, stroke: shade(WATER, 0.45), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  }
  svg.appendChild(river);

  // the road through every stop, then the start pad
  const roadD = `M${START.x} ${START.y} ${STOPS.map((k) => `L${SPOTS[k].x} ${SPOTS[k].y}`).join(" ")}`;
  svg.appendChild(h(doc, "path", { d: roadD, fill: "none", stroke: "#e8d9b0", "stroke-width": "13", "stroke-linejoin": "round", "stroke-linecap": "round" }));
  svg.appendChild(h(doc, "path", { d: roadD, fill: "none", stroke: shade(palette.ochre, -0.2), "stroke-width": "1.6", "stroke-dasharray": "5 6", "stroke-linejoin": "round", "stroke-linecap": "round", opacity: "0.7" }));
  svg.appendChild(h(doc, "ellipse", { "data-part": "start-pad", cx: START.x, cy: START.y + 2, rx: 16, ry: 5, fill: "#fff6dd", stroke: "#bba98c", "stroke-width": "1" }));

  // road-stop markers: the visible disc (and its icon) is the drop target itself
  const stops = {};
  for (const key of STOPS) {
    const p = SPOTS[key];
    const g = h(doc, "g", { class: `q-stop q-stop-${key}`, "data-stop": key, "data-part": `stop-${key}` });
    g.appendChild(h(doc, "circle", { class: "q-stop-ring", cx: p.x, cy: p.y, r: 22 }));
    const disc = h(doc, "circle", { class: "q-stop-disc", cx: p.x, cy: p.y, r: 17 });
    g.appendChild(disc);
    g.appendChild(stopIcon(doc, key, p.x, p.y, palette));
    svg.appendChild(g);
    stops[key] = disc;
  }

  // the traveller, drawn from behind (cloak, back of head, staff, bundle): no face at all
  const gx = h(doc, "g", { class: "q-tx q-token", "data-part": "token" });
  const gy = h(doc, "g", { class: "q-ty" });
  gy.appendChild(h(doc, "rect", { x: START.x - 18, y: START.y - 36, width: 36, height: 42, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(h(doc, "path", { d: `M${START.x - 9} ${START.y} L${START.x + 9} ${START.y} L${START.x + 6} ${START.y - 23} Q${START.x} ${START.y - 27} ${START.x - 6} ${START.y - 23} Z`, fill: palette.terracotta }));
  gy.appendChild(h(doc, "circle", { cx: START.x, cy: START.y - 31, r: 6.5, fill: "#2b1d14" }));
  gy.appendChild(h(doc, "ellipse", { cx: START.x - 8, cy: START.y - 17, rx: 5, ry: 7, fill: palette.straw }));
  gy.appendChild(h(doc, "line", { x1: START.x + 11, y1: START.y - 30, x2: START.x + 12, y2: START.y, stroke: "#6b4a2a", "stroke-width": "2", "stroke-linecap": "round" }));
  gx.appendChild(gy);
  svg.appendChild(gx);
  return { svg, far, mid, stops, token: { gx, gy } };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "quest" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "quest", "data-quest": "1", "data-at": "", "data-all": "0", "data-calm": "0" };
  for (const k of STOPS) rootAttrs[`data-viewed-${k}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-quest-style": "1" });
  style.textContent = QUEST_CSS;
  const tag = el_(doc, "p", { class: "quest-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "quest-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "quest-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "quest-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "quest-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "quest-act", "data-act": act }, label);
  const walkButtons = {};
  const walkEls = STOPS.map((key) => {
    const b = mk(`walk-${key}`, text.walkTo(text.stopNames[key]), "quest-walk");
    b.setAttribute("aria-pressed", "false");
    walkButtons[key] = b;
    return b;
  });
  const bReturn = mk("return-start", text.returnStart);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "quest-actions", role: "group", "aria-label": `${scene.verbLabel}：${STOPS.map((k) => text.walkTo(text.stopNames[k])).join("、")}` }, ...walkEls, bReturn, bReset);

  const stageSnippet = el_(doc, "span", { "data-stage-snippet": "1" });
  const stageCite = el_(doc, "cite", { "data-stage-cite": "1" });
  const stageCard = el_(doc, "blockquote", { class: "quest-stage-card", "data-stage-card": "1", hidden: "" }, stageSnippet, stageCite);
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1", hidden: "" }, text.allCaption);
  const readout = el_(doc, "section", { class: "quest-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, stageCard, readoutAll,
    el_(doc, "p", { class: "quest-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `${text.citeEvidence(q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "quest-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "quest-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "quest-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || (ctx.comfort && ctx.comfort.on) || html.classList.contains("comfort") || (mq && mq.matches));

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
  let currentSpot = { ...START };

  function placeToken(game) {
    if (dragIdx >= 0) return;
    const to = tokenSpot(game.at);
    currentSpot = { ...to };
    put(art.token.gx, `translate(${(to.x - START.x).toFixed(1)}px,0px)`);
    put(art.token.gy, `translate(0px,${(to.y - START.y).toFixed(1)}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    for (const k of STOPS) {
      if (!game.viewed[k]) continue;
      rows.push(el_(doc, "li", { "data-row": k }, text.readoutRow(text.stopNames[k])));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allViewed(game);
    const at = game.at;
    stageCard.hidden = !at;
    if (at) {
      const card = extras.stageCards[at];
      stageCard.setAttribute("data-current-stop", at);
      stageSnippet.textContent = card.snippet;
      stageCite.textContent = text.citeClaim(card.field);
    } else {
      stageCard.removeAttribute("data-current-stop");
    }
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.at) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.step : "";
      const replay = !!prev && prev.viewed[game.at] && prev.at !== game.at;
      const base = replay ? text.replayCaption(text.stopNames[game.at]) : text.atCaption(text.stopNames[game.at]);
      return base + sound + (allViewed(game) ? text.allCaption : text.tryOther);
    }
    const anyViewed = (g) => STOPS.some((k) => g.viewed[k]);
    if (!anyViewed(game)) return prev && anyViewed(prev) ? text.resetCaption : text.startCaption;
    return text.returnCaption;
  }

  function render(game) {
    root.setAttribute("data-at", game.at || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allViewed(game) ? "1" : "0");
    for (const k of STOPS) {
      root.setAttribute(`data-viewed-${k}`, isViewed(game, k) ? "1" : "0");
      walkButtons[k].setAttribute("aria-pressed", String(game.at === k));
    }
    // Return-start stays operable in every state (at the start it only announces why there
    // is nothing to return from), so it must not carry aria-disabled: dim it with data-idle.
    bReturn.setAttribute("data-idle", String(game.at === null));
    placeToken(game);
    renderReadout(game);
    const all = allViewed(game);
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
    if (game.at && game.at !== prev.at) {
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
  const walk = (key) => act({ type: "WALK_TO", to: key }, text.alreadyHere(text.stopNames[key]));
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const key of STOPS) offs.push(on(walkButtons[key], "click", () => walk(key)));
  offs.push(
    on(bReturn, "click", () => act({ type: "RETURN_START" }, text.nothingToReturn)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); walkButtons.door.focus(); }),
  );

  // ---- drag the traveller (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible stop marker itself: hit-test the pointer (client coords)
  // against each marker element's own bounding box, so letterboxing, scaling and parallax
  // shifts cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const k of STOPS) if (inside(art.stops[k])) return { to: k };
    return null;
  }
  let dragStart = null;
  let dragOffs = [];
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    if (dragStart && dragStart.id != null && ev && ev.pointerId != null && ev.pointerId !== dragStart.id) return;
    dragIdx = -1;
    endDragListeners();
    for (const n of [art.token.gx, art.token.gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone) walk(zone.to);
    else if (ev && !cancelled) { setCaption(text.droppedElsewhere); ctx.announce(text.droppedElsewhere); }
    // snap back (also after a successful dispatch the store update re-places the traveller)
    placeToken(ctx.getState().game);
  }
  function moveDrag(ev) {
    if (dragIdx < 0 || !dragStart) return;
    if (dragStart.id != null && ev.pointerId != null && ev.pointerId !== dragStart.id) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    put(art.token.gx, `translate(${(nx - START.x).toFixed(1)}px,0px)`);
    put(art.token.gy, `translate(0px,${(ny - START.y).toFixed(1)}px)`);
  }
  // Track move/up/cancel on window while a drag is live so release outside the SVG still
  // finishes the drag if setPointerCapture is unavailable or fails.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (dragIdx >= 0) moveDrag(ev); });
    add("pointerup", (ev) => { if (dragIdx >= 0) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (dragIdx >= 0) endDrag(ev, true); });
  }
  function beginDrag(ev) {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragIdx = 0;
    dragStart = { p, spot: { ...currentSpot }, id: ev.pointerId };
    try { art.token.gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; window and svg handlers still finish the drag */ }
    attachDragListeners();
    for (const n of [art.token.gx, art.token.gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  offs.push(on(art.token.gx, "pointerdown", (ev) => beginDrag(ev)));
  offs.push(on(art.token.gx, "pointermove", (ev) => moveDrag(ev)));
  offs.push(on(art.token.gx, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(on(art.token.gx, "pointercancel", (ev) => endDrag(ev, true)));
  offs.push(on(art.token.gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  // Forgiving grab: a stage press that lands on no traveller (e.g. it is still travelling
  // back after a reset) grabs the traveller within reach instead of missing entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - currentSpot.x, p.y - currentSpot.y) < 30) beginDrag(ev);
  }));
  offs.push(on(art.svg, "pointermove", (ev) => { if (dragIdx >= 0) moveDrag(ev); }));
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
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      parallax.dispose();
      root.remove();
    },
  };
}
