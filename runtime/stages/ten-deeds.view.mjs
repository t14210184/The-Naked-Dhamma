// 十善業 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Cards can also be dragged onto a tray; dropping dispatches the same PLACE event as the
// buttons, so the tap buttons are a full alternative to dragging. A drop on another tray is
// rejected by the reducer and only shows the registry text for that card.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/ten-deeds.scene.mjs";
import { TEN_DEEDS_CSS } from "./ten-deeds.style.mjs";
import { COURSE_KEYS, GROUPS, GROUP_LABEL, GROUP_OF, allPlaced, anyPlaced, outcome, toneFor } from "./ten-deeds.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CARD_W = 44, CARD_H = 34;
// Resting spots on the two shelves, in a shuffled modern order (the shelf order is design, not text).
const HOME_ORDER = ["covet", "kill", "idle", "steal", "view", "divide", "illwill", "sexual", "harsh", "lie"];
const TRAY_X = { body: 10, speech: 112, mind: 214 };
const TRAY_Y = 192, TRAY_W = 96, TRAY_H = 30;
const COURSES = extras.courses;
const courseByKey = Object.fromEntries(COURSES.map((c) => [c.key, c]));

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// Card centres (the shapes are baked at the home centre, like the salt grains; put() moves by target-home).
function homeSpot(key) {
  const pos = HOME_ORDER.indexOf(key);
  const col = pos % 5;
  const row = Math.floor(pos / 5);
  return { x: 32 + col * 58, y: 113 + row * 38 };
}
function placedSpot(key) {
  const group = GROUP_OF[key];
  const inGroup = COURSE_KEYS.filter((k) => GROUP_OF[k] === group);
  const slot = inGroup.indexOf(key);
  const offset = (slot - (inGroup.length - 1) / 2) * 16;
  return { x: TRAY_X[group] + TRAY_W / 2 + offset, y: 181 };
}

function buildCard(doc, piece, palette, key, index) {
  const c = homeSpot(key);
  const gx = h(doc, "g", { class: "td-tx td-token", "data-token": index, "data-course": key });
  const gy = h(doc, "g", { class: "td-ty" });
  // invisible hit area: the whole card grabs reliably, wherever inside its box the pointer lands
  gy.appendChild(h(doc, "rect", { x: c.x - 26, y: c.y - 19, width: 52, height: 38, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  const body = () => h(doc, "rect", { x: c.x - CARD_W / 2, y: c.y - CARD_H / 2, width: CARD_W, height: CARD_H, rx: 5, fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "2" });
  gy.appendChild(piece(body, "#fffaf0", { shadow: false }));
  gy.appendChild(h(doc, "path", { d: `M${c.x - 13} ${c.y - 10} h13`, stroke: shade(palette.moss, -0.05), "stroke-width": "3.5", "stroke-linecap": "round" }));
  gy.appendChild(h(doc, "path", { d: `M${c.x - 13} ${c.y - 2} h26`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3", "stroke-linecap": "round" }));
  gy.appendChild(h(doc, "path", { d: `M${c.x - 13} ${c.y + 6} h26`, stroke: shade(palette.ochre, -0.1), "stroke-width": "3", "stroke-linecap": "round" }));
  gx.appendChild(gy);
  return { key, gx, gy };
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and low hills (flat shapes, no glow), two pennants that sway gently
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 122 Q50 82 110 108 Q150 88 200 112 L200 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 126 Q210 90 270 112 Q300 100 332 120 L332 138 L140 138 Z"), shade(palette.moss, 0.1), { shadow: false }));
  for (const [x, flip] of [[70, 1], [250, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 138, x2: x, y2: 106, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "td-sway" });
    flag.appendChild(h(doc, "path", { d: `M${x} 106 q${18 * flip} 3 ${26 * flip} 9 q${-11 * flip} 3 ${-26 * flip} 7 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // table, two card shelves (bottoms of the two card rows), and the three trays side by side
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  for (const sy of [130, 168]) {
    svg.appendChild(h(doc, "rect", { x: 6, y: sy, width: SVG_W - 12, height: 5, rx: 2, fill: shade(palette.ochre, -0.12) }));
  }
  const trays = {};
  for (const group of GROUPS) {
    const x = TRAY_X[group];
    const tray = h(doc, "g", { class: `td-tray td-tray-${group}`, "data-part": `tray-${group}` });
    tray.appendChild(h(doc, "rect", { class: "td-tray-box", x, y: TRAY_Y, width: TRAY_W, height: TRAY_H, rx: 6, fill: "#fff6dd", stroke: shade(palette.moss, -0.25), "stroke-width": "1.4" }));
    tray.appendChild(h(doc, "path", { d: `M${x + 10} ${TRAY_Y + 15} h76`, stroke: shade(palette.moss, -0.3), "stroke-width": "2.4", "stroke-linecap": "round" }));
    tray.appendChild(h(doc, "circle", { cx: x + 12, cy: TRAY_Y + 15, r: 3.4, fill: shade(palette.moss, -0.3) }));
    tray.appendChild(h(doc, "circle", { cx: x + 84, cy: TRAY_Y + 15, r: 3.4, fill: shade(palette.moss, -0.3) }));
    svg.appendChild(tray);
    trays[group] = tray;
  }

  // the ten cards on the shelves until they are placed on their tray
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  COURSE_KEYS.forEach((key, i) => {
    const part = buildCard(doc, piece, palette, key, i);
    tokens.appendChild(part.gx);
    parts.push(part);
  });
  svg.appendChild(tokens);
  return { svg, parts, trays };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "ten-deeds" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "ten-deeds", "data-ten-deeds": "1", "data-front": "", "data-outcome": "", "data-all": "0", "data-calm": "0", "data-dragging": "0" };
  for (const k of COURSE_KEYS) rootAttrs[`data-placed-${k}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-ten-deeds-style": "1" });
  style.textContent = TEN_DEEDS_CSS;
  const tag = el_(doc, "p", { class: "ten-deeds-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "ten-deeds-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "ten-deeds-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "ten-deeds-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "ten-deeds-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "ten-deeds-act", "data-act": act }, label);
  const placeButtons = {};
  const placeList = [];
  for (const course of COURSES) {
    const b = mk(`place-${course.key}`, text.placeCourse(course.label, course.group), "ten-deeds-place");
    b.setAttribute("aria-pressed", "false");
    placeButtons[course.key] = b;
    placeList.push(b);
  }
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "ten-deeds-actions", role: "group", "aria-label": text.actionsLabel }, ...placeList, bRetry, bReset);

  function courseBlock(course, rowId) {
    const head = el_(doc, "h4", null, `${course.label}｜${course.group}`);
    head.appendChild(el_(doc, "cite", null, text.citeCourse("tenCourseRows.label")));
    const bqU = el_(doc, "blockquote", { "data-course-unwholesome": course.key }, course.unwholesome,
      el_(doc, "cite", null, text.citeCourse("tenCourseRows.unwholesome")));
    const bqW = el_(doc, "blockquote", { "data-course-wholesome": course.key }, course.wholesome,
      el_(doc, "cite", null, text.citeCourse("tenCourseRows.wholesome")));
    return el_(doc, "div", { class: "ten-deeds-row", "data-row": rowId }, head, bqU, bqW);
  }
  const feedbackBody = el_(doc, "div", { "data-feedback-body": "1" });
  const feedback = el_(doc, "section", { class: "ten-deeds-feedback", "data-feedback": "1", "aria-label": text.feedbackTitle, hidden: "" },
    el_(doc, "h4", null, text.feedbackTitle),
    el_(doc, "p", { class: "ten-deeds-note" }, text.feedbackNote),
    feedbackBody);
  function showFeedback(key) {
    feedbackBody.replaceChildren(courseBlock(courseByKey[key], `feedback-${key}`));
    feedback.hidden = false;
  }
  function hideFeedback() {
    feedback.hidden = true;
  }

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "div", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "ten-deeds-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "ten-deeds-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "ten-deeds-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "ten-deeds-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "ten-deeds-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, feedback, readout, closing);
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
  let dragKey = null;
  let dragStart = null;
  const partByKey = Object.fromEntries(art.parts.map((p) => [p.key, p]));
  const currentSpots = Object.fromEntries(COURSE_KEYS.map((k) => [k, { ...homeSpot(k) }]));

  function targetSpot(key, game) {
    return game.placed[key] ? placedSpot(key) : homeSpot(key);
  }
  function placeCards(game) {
    for (const key of COURSE_KEYS) {
      if (key === dragKey) continue;
      const from = homeSpot(key);
      const to = targetSpot(key, game);
      currentSpots[key] = { ...to };
      const part = partByKey[key];
      const delay = `${COURSE_KEYS.indexOf(key) * 60}ms`;
      for (const n of [part.gx, part.gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(part.gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(part.gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }
  function renderReadout(game) {
    const rows = COURSES.filter((c) => game.placed[c.key]).map((c) => courseBlock(c, c.key));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }
  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }
  function messageFor(prev, game) {
    const f = game.front;
    if (f) {
      const course = courseByKey[f];
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[GROUP_OF[f]] : "";
      return text.placedCaption(course.label, course.group) + sound + (allPlaced(game) ? text.allPlacedCaption : text.tryOther);
    }
    if (!anyPlaced(game)) return prev && anyPlaced(prev) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }
  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-all", allPlaced(game) ? "1" : "0");
    for (const k of COURSE_KEYS) {
      root.setAttribute(`data-placed-${k}`, game.placed[k] ? "1" : "0");
      placeButtons[k].setAttribute("aria-pressed", String(game.front === k));
    }
    bRetry.setAttribute("aria-disabled", String(game.front === null));
    placeCards(game);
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
    if ((game.front && game.front !== prev.front) || (!anyPlaced(game) && !game.front)) hideFeedback();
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
      if (ev.type === "RESET") hideFeedback();
      placeCards(before);
      if (ev.type === "PLACE" && COURSE_KEYS.includes(ev.card) && GROUPS.includes(ev.into) && GROUP_OF[ev.card] !== ev.into) showFeedback(ev.card);
      const msg = noopFor(before, ev);
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const onNode = (node, type, fn) => { node.addEventListener(type, fn); return () => node.removeEventListener(type, fn); };
  const offs = [];
  for (const course of COURSES) {
    const key = course.key;
    offs.push(onNode(placeButtons[key], "click", () => act({ type: "PLACE", card: key, into: GROUP_OF[key] }, () => text.alreadyPlaced(course.label))));
  }
  offs.push(onNode(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingToRetry)));
  offs.push(onNode(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)));
  offs.push(onNode(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); placeButtons[COURSE_KEYS[0]].focus(); }));

  // ---- drag a card onto a tray (the buttons above are the tap/keyboard alternative) ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible tray itself: hit-test the pointer (client coords)
  // against each tray element's own bounding box, so letterboxing, scaling and
  // shelf shifts cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const g of GROUPS) if (inside(art.trays[g])) return { into: g };
    return null;
  }
  function endDrag(ev, cancelled) {
    if (!dragKey) return;
    const key = dragKey;
    dragKey = null;
    root.setAttribute("data-dragging", "0");
    const part = partByKey[key];
    for (const n of [part.gx, part.gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    const course = courseByKey[key];
    if (zone) {
      act({ type: "PLACE", card: key, into: zone.into }, (before, e) =>
        GROUP_OF[e.card] === e.into ? text.alreadyPlaced(course.label) : text.crossPlaced(course.label));
    } else if (ev && !cancelled) {
      setCaption(text.droppedMiddle);
      ctx.announce(text.droppedMiddle);
    }
    // snap back (also after a successful dispatch the store update re-places every card)
    placeCards(ctx.getState().game);
  }
  function moveDrag(key, ev) {
    if (dragKey !== key || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const from = homeSpot(key);
    const part = partByKey[key];
    put(part.gx, `translate(${(nx - from.x).toFixed(1)}px,0px)`);
    put(part.gy, `translate(0px,${(ny - from.y).toFixed(1)}px)`);
  }
  function beginDrag(key, ev) {
    if (disposed || dragKey) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragKey = key;
    dragStart = { p, spot: { ...currentSpots[key] } };
    root.setAttribute("data-dragging", "1");
    try { partByKey[key].gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the svg-level handlers below still finish the drag */ }
    for (const n of [partByKey[key].gx, partByKey[key].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  for (const part of art.parts) {
    offs.push(onNode(part.gx, "pointerdown", (ev) => beginDrag(part.key, ev)));
    offs.push(onNode(part.gx, "pointermove", (ev) => moveDrag(part.key, ev)));
    offs.push(onNode(part.gx, "pointerup", (ev) => endDrag(ev, false)));
    offs.push(onNode(part.gx, "pointercancel", (ev) => endDrag(ev, true)));
    offs.push(onNode(part.gx, "lostpointercapture", (ev) => endDrag(ev, true)));
  }
  // Forgiving grab: a stage press that lands on no card grabs the nearest card within reach.
  offs.push(onNode(art.svg, "pointerdown", (ev) => {
    if (disposed || dragKey) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = null, bestD = 30;
    for (const k of COURSE_KEYS) {
      const d = Math.hypot(p.x - currentSpots[k].x, p.y - currentSpots[k].y);
      if (d < bestD) { bestD = d; best = k; }
    }
    if (best) beginDrag(best, ev);
  }));
  offs.push(onNode(art.svg, "pointermove", (ev) => { if (dragKey) moveDrag(dragKey, ev); }));
  offs.push(onNode(art.svg, "pointerup", (ev) => endDrag(ev, false)));
  offs.push(onNode(art.svg, "pointercancel", (ev) => endDrag(ev, true)));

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
