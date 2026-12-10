// 雙樹之間 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: lay out one kind at a time between the trees. Pressing a kind button lays it out;
// dragging a kind button onto the ground (the visible ground button itself, hit-tested by its own
// bounding box) dispatches exactly the same LAY_OUT event, so the buttons are a full alternative.
// The scene is a modern paper-cut illustration (現代改編／示意): two trees and an empty clearing,
// with no human figure drawn at all. Not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/twin-sala.scene.mjs";
import { TWIN_SALA_CSS } from "./twin-sala.style.mjs";
import { KINDS, bothLaidOut, outcome, toneFor } from "./twin-sala.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const HEADING = { flowers: text.headingFlowers, teaching: text.headingTeaching };
const KIND_CAPTION = { flowers: text.flowersCaption, teaching: text.teachingCaption };
const LAY_LABEL = { flowers: text.layFlowers, teaching: text.layTeaching };
const LAY_ACT = { flowers: "lay-flowers", teaching: "lay-teaching" };

function buildTree(doc, piece, palette, trunkX, lean, flip) {
  const g = h(doc, "g", { "data-part": flip ? "tree-right" : "tree-left" });
  const trunk = () => h(doc, "path", { d: `M${trunkX - 7} 196 Q${trunkX - 3 + lean} 150 ${trunkX - 2 + lean * 2} 108 L${trunkX + 6 + lean * 2} 106 Q${trunkX + 3 + lean} 152 ${trunkX + 8} 196 Z` });
  g.appendChild(piece(trunk, shade(palette.ochre, -0.35), { shadow: false }));
  for (const [bx, by, ex, ey] of [[-2, 132, -26, 112], [2, 124, 22, 102], [0, 142, 14, 164]]) {
    g.appendChild(h(doc, "path", { d: `M${trunkX + bx + lean} ${by} Q${trunkX + bx + ex / 2} ${by - 8} ${trunkX + bx + ex + lean * 2} ${ey}`, stroke: shade(palette.ochre, -0.35), "stroke-width": "3.4", fill: "none", "stroke-linecap": "round" }));
  }
  const canopy = (cx, cy, rx, ry, tone) => () => h(doc, "ellipse", { cx, cy, rx, ry });
  g.appendChild(piece(canopy(trunkX - 14 + lean * 2, 86, 34, 20), shade(palette.moss, 0.18)));
  g.appendChild(piece(canopy(trunkX + 16 + lean * 2, 78, 36, 22), shade(palette.moss, 0.02), { shadow: false }));
  g.appendChild(piece(canopy(trunkX + lean * 2, 66, 28, 16), shade(palette.moss, -0.12), { shadow: false }));
  return g;
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky and low hills (flat shapes, no glow)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 124 Q50 84 110 110 Q150 90 200 114 L200 138 L-10 138 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M140 128 Q210 92 270 114 Q300 102 332 122 L332 140 L140 140 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // ground and the clearing between the trees
  svg.appendChild(h(doc, "rect", { x: 0, y: 150, width: SVG_W, height: SVG_H - 150, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(h(doc, "ellipse", { cx: 160, cy: 208, rx: 62, ry: 14, fill: shade(palette.ochre, 0.34) }));

  // the twin trees; no human figure is drawn anywhere in this scene
  svg.appendChild(buildTree(doc, piece, palette, 76, -4, false));
  svg.appendChild(buildTree(doc, piece, palette, 244, 4, true));

  // flowers-and-music kind (modern marks only): petals on the clearing + music notes by the left tree
  const flowersArt = h(doc, "g", { class: "t-flowers-art", "data-part": "flowers-art" });
  const petals = h(doc, "g", { class: "t-petals", "data-part": "petals" });
  for (const [x, y, rx, ry, rot] of [[118, 200, 9, 4.5, 20], [140, 210, 10, 5, -15], [162, 202, 9, 4.5, 35], [184, 212, 10, 5, -25], [202, 201, 9, 4.5, 10], [128, 216, 8, 4, -30], [152, 219, 9, 4.5, 18], [176, 220, 8, 4, 42], [196, 218, 9, 4.5, -8], [160, 195, 7, 3.5, 25]]) {
    petals.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx, ry, fill: "#f6e9bf", stroke: shade(palette.ochre, -0.2), "stroke-width": "0.8", transform: `rotate(${rot} ${x} ${y})` }));
  }
  flowersArt.appendChild(petals);
  for (const [x, y] of [[52, 92], [66, 104], [40, 108]]) {
    const note = h(doc, "g", { class: "t-note" });
    note.appendChild(h(doc, "ellipse", { cx: x, cy: y, rx: 5, ry: 3.6, fill: shade(palette.moss, -0.3), transform: `rotate(-18 ${x} ${y})` }));
    note.appendChild(h(doc, "path", { d: `M${x + 4.6} ${y - 0.8} L${x + 4.6} ${y - 17}`, stroke: shade(palette.moss, -0.3), "stroke-width": "1.8", "stroke-linecap": "round" }));
    note.appendChild(h(doc, "path", { d: `M${x + 4.6} ${y - 17} q7 2 6 9`, stroke: shade(palette.moss, -0.3), "stroke-width": "1.8", fill: "none", "stroke-linecap": "round" }));
    flowersArt.appendChild(note);
  }
  svg.appendChild(flowersArt);

  // living-by-the-teaching kind (modern mark only): an open book on the clearing
  const teachingArt = h(doc, "g", { class: "t-teaching-art", "data-part": "teaching-art" });
  const book = h(doc, "g", { "data-part": "book" });
  book.appendChild(h(doc, "path", { d: "M160 188 L160 216 L124 210 L124 184 Z", fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.6" }));
  book.appendChild(h(doc, "path", { d: "M160 188 L160 216 L196 210 L196 184 Z", fill: "#fffaf0", stroke: shade(palette.ochre, -0.3), "stroke-width": "1.6" }));
  for (const y of [194, 202]) {
    book.appendChild(h(doc, "path", { d: `M132 ${y} h20`, stroke: shade(palette.moss, 0.05), "stroke-width": "2.2", "stroke-linecap": "round" }));
    book.appendChild(h(doc, "path", { d: `M168 ${y} h20`, stroke: shade(palette.moss, 0.05), "stroke-width": "2.2", "stroke-linecap": "round" }));
  }
  teachingArt.appendChild(book);
  svg.appendChild(teachingArt);
  return { svg };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "twin-sala" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "twin-sala", "data-twin-sala": "1", "data-front": "", "data-outcome": "", "data-both": "0", "data-laid-flowers": "0", "data-laid-teaching": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-twin-sala-style": "1" });
  style.textContent = TWIN_SALA_CSS;
  const tag = el_(doc, "p", { class: "twin-sala-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "twin-sala-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "twin-sala-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);

  const panelTitle = el_(doc, "p", { class: "twin-sala-paneltitle" }, text.panelLabel);
  const cardsHost = el_(doc, "div", { class: "twin-sala-cards", role: "group", "aria-label": text.cardsLabel });
  const units = new Map();
  for (const kind of KINDS) {
    const stateSpan = el_(doc, "span", { class: "twin-sala-cardstate", "data-cardstate": kind }, text.cardTodo);
    const cardBtn = el_(doc, "button", { type: "button", class: "twin-sala-card", "data-act": LAY_ACT[kind], "data-kind": kind, "aria-pressed": "false" },
      el_(doc, "span", { class: "twin-sala-cardlabel" }, LAY_LABEL[kind]), stateSpan);
    const unit = el_(doc, "div", { class: "twin-sala-cardunit", "data-cardunit": kind }, cardBtn);
    units.set(kind, { unit, cardBtn, stateSpan });
    cardsHost.appendChild(unit);
  }
  const groundBtn = el_(doc, "button", { type: "button", class: "twin-sala-ground", "data-act": "ground", "data-ground": "1" },
    el_(doc, "span", { class: "twin-sala-groundlabel" }, text.groundLabel),
    el_(doc, "span", { class: "twin-sala-groundsub" }, text.groundSub));
  const groundHost = el_(doc, "div", { class: "twin-sala-groundhost", role: "group", "aria-label": text.groundLabel }, groundBtn);
  const panel = el_(doc, "section", { class: "twin-sala-panel", "aria-label": text.panelLabel, style: `background:${paperBackground("var(--note,#f1e6cc)")}` },
    panelTitle, el_(doc, "p", { class: "twin-sala-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, groundHost);

  const caption = el_(doc, "p", { class: "twin-sala-caption", "data-caption": "1" }, text.startCaption);
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  const actions = el_(doc, "div", { class: "twin-sala-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.retry}、${text.reset}` }, bRetry, bReset);

  const kindBlocks = {};
  for (const kind of KINDS) {
    const entry = extras.kindCards[kind];
    kindBlocks[kind] = el_(doc, "div", { class: "twin-sala-kind", "data-kind-block": kind, hidden: "" },
      el_(doc, "h4", null, HEADING[kind]),
      el_(doc, "blockquote", { "data-kind-quote": kind }, entry.snippet, el_(doc, "cite", null, text.citeClaim(entry.field))));
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "twin-sala-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, kindBlocks.flowers, kindBlocks.teaching,
    el_(doc, "p", { class: "twin-sala-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness, "data-field": q.field }, q.snippet, el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "twin-sala-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "twin-sala-note" }, text.saidNote), ...said,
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

  const stateText = (game, kind) => (game.front === kind ? text.cardFront : game.laidOut[kind] ? text.cardLaid : text.cardTodo);

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound[game.front] : "";
      return KIND_CAPTION[game.front] + sound + (bothLaidOut(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.laidOut.flowers && !game.laidOut.teaching) return prev && (prev.laidOut.flowers || prev.laidOut.teaching) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothLaidOut(game) ? "1" : "0");
    root.setAttribute("data-laid-flowers", game.laidOut.flowers ? "1" : "0");
    root.setAttribute("data-laid-teaching", game.laidOut.teaching ? "1" : "0");
    for (const kind of KINDS) {
      const u = units.get(kind);
      if (!u) continue;
      u.cardBtn.setAttribute("aria-pressed", String(game.front === kind));
      u.stateSpan.textContent = stateText(game, kind);
      kindBlocks[kind].hidden = !game.laidOut[kind];
    }
    // Retry stays operable in every state (with nothing in front it only announces why there is
    // nothing to take back), so it must not carry aria-disabled: that state is treated as
    // disabled for clicking. Dim it with data-idle instead.
    bRetry.setAttribute("data-idle", String(game.front === null));
    readoutEmpty.hidden = game.laidOut.flowers || game.laidOut.teaching;
    const both = bothLaidOut(game);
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

  // ---- actions (one tap / Enter / Space on a real button; drag dispatches the same event) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function layOut(kind) {
    act({ type: "LAY_OUT", kind }, kind === "flowers" ? text.alreadyFlowers : text.alreadyTeaching);
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible ground button itself: hit-test its own bounding box.
  const overGround = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = groundBtn.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (o) => {
    groundBtn.classList.toggle("is-over", o);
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
    if (!d.active) return; // a plain tap: the click handler lays the kind out
    swallowClick = true;
    if (cancelled) return;
    if (overGround(ev.clientX, ev.clientY)) layOut(d.card);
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
    setOver(overGround(ev.clientX, ev.clientY));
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

  for (const kind of KINDS) {
    const u = units.get(kind);
    on(u.cardBtn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      layOut(kind);
    });
    on(u.cardBtn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(kind, u.cardBtn, ev, "pointer"); });
    on(u.cardBtn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(kind, u.cardBtn, ev, "mouse"); });
    on(u.cardBtn, "lostpointercapture", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
  }
  on(groundBtn, "click", () => {
    if (swallowClick) { swallowClick = false; return; }
    setCaption(text.groundHint);
    ctx.announce(text.groundHint);
  });
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    const first = units.get(KINDS[0]);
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
