// 七百結集 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the check token can also be dragged
// onto the council table, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
// The limitation card and the comparison warning stay readable from the first paint, never gated.
import scene, { extras, text } from "../../content/scenes/council-700.scene.mjs";
import { COUNCIL700_CSS } from "./council-700.style.mjs";
import { CARDS, POINT_COUNT, complete, outcome, toneFor } from "./council-700.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const SLOT_X = Array.from({ length: POINT_COUNT }, (_, i) => 76 + i * 17);
const NUM = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const tokenHome = { x: 160, y: 216 };
const slotSpot = (i) => ({ x: SLOT_X[i], y: 168 });
const LIMIT_CARD = { x: 288, y: 148 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, sun, hills and two small pennants that sway gently
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(h(doc, "circle", { cx: 292, cy: 40, r: 15, fill: "#f6e9bf" }));
  far.appendChild(piece(path("M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  for (const [x, flip] of [[96, 1], [224, -1]]) {
    far.appendChild(h(doc, "line", { x1: x, y1: 138, x2: x, y2: 104, stroke: "#6b4a2a", "stroke-width": "2.4", "stroke-linecap": "round" }));
    const flag = h(doc, "g", { class: "c7-sway" });
    flag.appendChild(h(doc, "path", { d: `M${x} 104 q${20 * flip} 3 ${28 * flip} 10 q${-12 * flip} 3 ${-28 * flip} 8 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 156 L0 156 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  const mid = h(doc, "g", { "data-layer": "mid" });
  svg.appendChild(mid);

  // the council table: the visible drop target for the check token, with ten spaces for the ten points
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(piece(path("M64 206 L74 206 L76 182 L62 182 Z"), shade(palette.terracotta, -0.22)));
  table.appendChild(piece(path("M216 206 L226 206 L228 182 L214 182 Z"), shade(palette.terracotta, -0.22)));
  table.appendChild(piece(path("M48 164 L264 164 L256 184 L56 184 Z"), shade(palette.terracotta, -0.08)));
  table.appendChild(h(doc, "path", { d: "M48 164 L264 164 L262 170 L50 170 Z", fill: shade(palette.terracotta, 0.12), opacity: "0.8" }));
  const slots = SLOT_X.map((x, i) => {
    const slot = h(doc, "ellipse", { class: "c7-slot", "data-part": `slot-${i}`, cx: x, cy: 178, rx: 6, ry: 3.4, fill: "#fff6dd" });
    table.appendChild(slot);
    return slot;
  });
  svg.appendChild(table);

  // the limitation card, standing at the right end of the table; readable all along
  const limitCard = h(doc, "g", { class: "c7-limitcard", "data-part": "limit-card" });
  limitCard.appendChild(piece(path("M272 126 L304 126 L304 166 L272 166 Z"), "#fff6dd"));
  limitCard.appendChild(h(doc, "path", { d: "M278 136 L298 136 M278 144 L298 144 M278 152 L292 152", stroke: shade(palette.terracotta, -0.1), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  limitCard.appendChild(piece(path("M266 166 L310 166 L306 174 L270 174 Z"), shade(palette.terracotta, -0.15)));
  svg.appendChild(limitCard);

  // tray at the front edge holding the check token before the first point is checked
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(piece(() => h(doc, "path", { d: "M128 220 L192 220 Q186 234 160 234 Q134 234 128 220 Z" }), shade(palette.terracotta, -0.08)));
  svg.appendChild(tray);

  // the check token; it travels to the space of the point just checked
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const gx = h(doc, "g", { class: "c7-tx council700-token", "data-token": 0 });
  const gy = h(doc, "g", { class: "c7-ty" });
  gy.appendChild(h(doc, "rect", { x: tokenHome.x - 16, y: tokenHome.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(h(doc, "path", { d: `M${tokenHome.x - 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y - 10} L${tokenHome.x + 11} ${tokenHome.y + 10} L${tokenHome.x - 11} ${tokenHome.y + 10} Z`, fill: "#fff6dd", stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.2" }));
  gy.appendChild(h(doc, "path", { d: `M${tokenHome.x - 7} ${tokenHome.y - 4} L${tokenHome.x + 7} ${tokenHome.y - 4} M${tokenHome.x - 7} ${tokenHome.y + 1} L${tokenHome.x + 7} ${tokenHome.y + 1} M${tokenHome.x - 7} ${tokenHome.y + 6} L${tokenHome.x + 3} ${tokenHome.y + 6}`, stroke: shade(palette.terracotta, -0.1), "stroke-width": "1.6", fill: "none", "stroke-linecap": "round" }));
  gx.appendChild(gy);
  tokens.appendChild(gx);
  svg.appendChild(tokens);
  return { svg, far, mid, table, limitCard, tokens, parts: [{ gx, gy }], slots };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "council700" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "council700", "data-council700": "1", "data-step": "0", "data-tried": "0", "data-complete": "0", "data-outcome": "", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-council700-style": "1" });
  style.textContent = COUNCIL700_CSS;
  const tag = el_(doc, "p", { class: "council700-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "council700-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "council700-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "council700-stage", style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "council700-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "council700-act", "data-act": act }, label);
  const bNext = mk("check-next", text.checkNext, "council700-next");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "council700-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.checkNext}、${text.retry}、${text.reset}` }, bNext, bRetry, bReset);

  // Always readable, whatever the progress: the comparison warning and the limitation card.
  const alwaysBlock = (key, title, snippet, cite) => el_(doc, "div", { class: "council700-always", "data-always": key },
    el_(doc, "p", { class: "council700-col-title" }, title),
    el_(doc, "p", null, snippet),
    el_(doc, "p", { class: "council700-note" }, cite));
  const diffBlock = alwaysBlock("diff", text.diffTitle, extras.diffNote.snippet, text.citeClaim(extras.diffNote.field));
  const limitBlock = alwaysBlock("limit", text.limitTitle, extras.limitCard.snippet, text.citeClaim(extras.limitCard.field));

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "council700-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), diffBlock, limitBlock, readoutEmpty, readoutList,
    el_(doc, "p", { class: "council700-note" }, text.readoutNote));

  const quoteOf = (witness) => scene.quotes.find((q) => q.witness === witness);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `${text.citeQuote(q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  said.push(el_(doc, "blockquote", { "data-quote": "claim-diff" }, extras.diffNote.snippet,
    el_(doc, "cite", null, text.citeClaim(extras.diffNote.field))));
  said.push(el_(doc, "blockquote", { "data-quote": "claim-limit" }, extras.limitCard.snippet,
    el_(doc, "cite", null, text.citeClaim(extras.limitCard.field))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "council700-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "council700-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "council700-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 44, y: 210, seed: hashSeed("council-700"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.tokens); // the token in flight is drawn above the person
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
    puppet.setReducedMotion(c);
    parallax.setReducedMotion(c);
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;
  let disposed = false;
  let dragging = false;
  let currentSpot = { ...tokenHome };

  function targetSpot(game) {
    return game.step > 0 ? slotSpot(game.step - 1) : tokenHome;
  }

  function placeToken(game) {
    if (dragging) return;
    const to = targetSpot(game);
    currentSpot = { ...to };
    const { gx, gy } = art.parts[0];
    for (const n of [gx, gy]) { if (n.style) n.style.transitionDelay = ""; }
    put(gx, `translate(${(to.x - tokenHome.x).toFixed(1)}px,0px)`);
    put(gy, `translate(0px,${(to.y - tokenHome.y).toFixed(1)}px)`);
  }

  function renderReadout(game) {
    const rows = [];
    for (let i = 0; i < game.step; i++) {
      const point = extras.points[i];
      const cols = CARDS.map((id) => {
        return el_(doc, "div", { class: "council700-col", "data-col-witness": id },
          el_(doc, "p", { class: "council700-col-title" }, text.cards[id]),
          el_(doc, "p", null, point[id]),
          el_(doc, "p", { class: "council700-note" }, `${text.citeQuote(id, "support")}｜${text.witnessSource(extras.witnessLabels[id])}`));
      });
      rows.push(el_(doc, "li", { "data-row": `point-${i + 1}` },
        el_(doc, "p", { class: "council700-col-title" }, text.pointHeading(NUM[i + 1])),
        el_(doc, "div", { class: "council700-cols" }, cols)));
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
    if (prev && game.step > prev.step) {
      const sound = ctx.audio && ctx.audio.enabled ? (complete(game) ? text.sound.finish : text.sound.check) : "";
      return text.checkedCaption(NUM[game.step]) + sound + (complete(game) ? text.completeCaption : text.tryNext);
    }
    if (game.step === 0) {
      if (!game.tried) return prev ? text.resetCaption : text.startCaption;
      return text.retryCaption;
    }
    return text.completeCaption;
  }

  function render(game) {
    root.setAttribute("data-step", String(game.step));
    root.setAttribute("data-tried", game.tried ? "1" : "0");
    root.setAttribute("data-complete", complete(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    art.slots.forEach((slot, i) => slot.setAttribute("fill", i < game.step ? "#e9d9ae" : "#fff6dd"));
    // Both buttons stay operable in every state (an eleventh check / an empty retry only
    // announces why nothing changed), so they must not carry aria-disabled: that state is
    // treated as disabled for clicking. Dim them with data-idle instead (the sivaka pattern).
    bNext.setAttribute("data-idle", String(complete(game)));
    bRetry.setAttribute("data-idle", String(game.step === 0));
    placeToken(game);
    // the person: looks at the token's space, at the limitation card once all ten are checked
    const target = complete(game) ? LIMIT_CARD : targetSpot(game);
    puppet.lookAt(target.x, target.y - 6);
    puppet.setPose("rest");
    puppet.setExpression(complete(game) ? "content" : game.step > 0 || game.tried ? "curious" : "neutral");
    renderReadout(game);
    const done = complete(game);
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
    const fresh = game.step > prev.step;
    if (fresh && ctx.audio && ctx.audio.enabled) {
      const tone = toneFor(game);
      if (tone) ctx.audio.play(tone);
    }
    if (fresh) puppet.react(complete(game) ? "content" : "curious");
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const checkNoop = () => text.alreadyComplete;
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    on(bNext, "click", () => act({ type: "CHECK" }, complete(ctx.getState().game) ? checkNoop() : null)),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bNext.focus(); }),
  ];

  // ---- drag the check token (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible council table itself: hit-test the pointer (client coords)
  // against the table element's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const b = art.table.getBoundingClientRect();
    const inside = !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    return inside ? { kind: "table" } : null;
  }
  let dragStart = null;
  let dragPointerId = null;
  let dragOffs = [];
  // Only the pointer that started the drag may move or end it; a synthetic event without a
  // pointerId (or before any id was recorded) is treated as that pointer, never as another one.
  const samePointer = (ev) => !ev || dragPointerId == null || typeof ev.pointerId !== "number" || ev.pointerId === dragPointerId;
  function endDragListeners() {
    for (const off of dragOffs) off();
    dragOffs = [];
  }
  function endDrag(ev, cancelled) {
    if (!dragging) return;
    dragging = false;
    dragPointerId = null;
    endDragListeners();
    const { gx, gy } = art.parts[0];
    for (const n of [gx, gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone && zone.kind === "table") act({ type: "CHECK" }, complete(ctx.getState().game) ? checkNoop() : null);
    else if (ev && !cancelled) { setCaption(text.droppedOff); ctx.announce(text.droppedOff); }
    placeToken(ctx.getState().game);
  }
  // Capture loss alone is not a release (the vinaya-money guard): while a button is still
  // pressed the window move/up tracking below still owns the drag, so a mid-press
  // lostpointercapture (WebKit can fire one without an up) must not cancel a live lift.
  // With no button pressed the up was missed; cancel then.
  function onLostPointerCapture(ev) {
    if (!dragging || !samePointer(ev)) return;
    if (ev && ev.buttons) return;
    endDrag(ev, true);
  }
  // Move/up/cancel are also tracked on the window while a drag is live, so the drop is still
  // seen if pointer capture is unavailable or the pointer is released outside the svg.
  // Removed in endDrag and dispose.
  function attachDragListeners() {
    if (!win || typeof win.addEventListener !== "function") return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (dragging && samePointer(ev)) moveDrag(ev); });
    add("pointerup", (ev) => { if (dragging && samePointer(ev)) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (dragging && samePointer(ev)) endDrag(ev, true); });
  }
  function moveDrag(ev) {
    if (!dragging || !dragStart) return;
    const p = svgPoint(ev);
    if (!p) return;
    const nx = dragStart.spot.x + (p.x - dragStart.p.x);
    const ny = dragStart.spot.y + (p.y - dragStart.p.y);
    const { gx, gy } = art.parts[0];
    put(gx, `translate(${(nx - tokenHome.x).toFixed(1)}px,0px)`);
    put(gy, `translate(0px,${(ny - tokenHome.y).toFixed(1)}px)`);
  }
  function beginDrag(ev) {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    dragging = true;
    dragPointerId = ev && typeof ev.pointerId === "number" ? ev.pointerId : null;
    dragStart = { p, spot: { ...currentSpot } };
    attachDragListeners();
    try { art.parts[0].gx.setPointerCapture(ev.pointerId); } catch { /* capture is best-effort; the window tracking above still finishes the drag */ }
    for (const n of [art.parts[0].gx, art.parts[0].gy]) { if (n.style) n.style.transition = "none"; }
    ev.preventDefault();
  }
  const gx = art.parts[0].gx;
  offs.push(on(gx, "pointerdown", (ev) => beginDrag(ev)));
  offs.push(on(gx, "pointermove", (ev) => { if (samePointer(ev)) moveDrag(ev); }));
  offs.push(on(gx, "pointerup", (ev) => { if (samePointer(ev)) endDrag(ev, false); }));
  offs.push(on(gx, "pointercancel", (ev) => { if (samePointer(ev)) endDrag(ev, true); }));
  offs.push(on(gx, "lostpointercapture", (ev) => onLostPointerCapture(ev)));
  // Forgiving grab: a stage press that lands on no token (e.g. the token is still travelling
  // back after a retry) grabs the token when it is within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragging) return;
    const p = svgPoint(ev);
    if (!p) return;
    if (Math.hypot(p.x - currentSpot.x, p.y - currentSpot.y) < 30) beginDrag(ev);
  }));
  offs.push(on(art.svg, "pointermove", (ev) => { if (samePointer(ev)) moveDrag(ev); }));
  offs.push(on(art.svg, "pointerup", (ev) => { if (samePointer(ev)) endDrag(ev, false); }));
  offs.push(on(art.svg, "pointercancel", (ev) => { if (samePointer(ev)) endDrag(ev, true); }));
  offs.push(on(art.svg, "lostpointercapture", (ev) => onLostPointerCapture(ev)));

  applyCalm();
  update(ctx.getState());

  return {
    update(state, _prev) { update(state); },
    dispose() {
      if (disposed) return;
      disposed = true;
      dragging = false;
      dragPointerId = null;
      endDragListeners();
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      puppet.dispose();
      root.remove();
    },
  };
}
