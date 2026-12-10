// 金銀戒條 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: place a handling case on the table. Pressing a case button places it; clicking a
// tray slip on the stage does the same; dragging a case button onto the visible table slip
// (hit-tested by that slip's own bounding box) dispatches exactly the same PLACE event.
// The table and tray are a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/vinaya-money.scene.mjs";
import { VINAYA_MONEY_CSS } from "./vinaya-money.style.mjs";
import { CASES, allTried, isTried, outcome, toneFor, triedCount } from "./vinaya-money.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CAP_FREE = "#f7ead0", CAP_TRIED = "#9c7c4c", CAP_FRONT = "#7a4a1c";
const SLIP_FREE = "#f7ead0", SLIP_FRONT = "#e8d5ae";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const labelOf = (key) => (text.cases && text.cases[key]) || key;
const witnessOf = (key) => scene.witnessesShown[CASES.indexOf(key)];
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 13 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // ground and the top strip (modern 示意 only: tray, table, trees; no figures)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: shade(palette.ochre, 0.18), filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: 26, fill: shade(palette.moss, 0.22), opacity: "0.7" }));

  // woven tray on the left holding the six case slips
  svg.appendChild(piece(() => h(doc, "rect", { x: 10, y: 54, width: 132, height: 162, rx: 8 }), shade(palette.ochre, -0.05)));
  svg.appendChild(h(doc, "rect", { x: 18, y: 62, width: 116, height: 146, rx: 6, fill: shade(palette.straw, 0.25), opacity: "0.85" }));

  // the six visible tray slips (clicking one places that case, like its button)
  const slips = {}, caps = {};
  CASES.forEach((key, i) => {
    const y = 72 + i * 23;
    const g = h(doc, "g", { class: "vm-caseslip", "data-part": `case-${key}`, "data-case": key, "data-tried": "0" });
    g.appendChild(piece(() => h(doc, "rect", { x: 26, y, width: 100, height: 16, rx: 3 }), "#f3e6c8", { shadow: false }));
    const cap = h(doc, "circle", { class: "vm-slip", cx: 38, cy: y + 8, r: 5, fill: CAP_FREE, stroke: shade(palette.terracotta, -0.3), "stroke-width": "1.5" });
    g.appendChild(cap);
    svg.appendChild(g);
    slips[key] = g;
    caps[key] = cap;
  });

  // wooden table on the right (top view)
  svg.appendChild(piece(() => h(doc, "rect", { x: 158, y: 54, width: 152, height: 162, rx: 8 }), shade(palette.ochre, -0.18)));
  svg.appendChild(h(doc, "rect", { x: 166, y: 62, width: 136, height: 146, rx: 6, fill: shade(palette.ochre, 0.02), opacity: "0.9" }));
  svg.appendChild(h(doc, "path", { d: "M174 84 H294 M174 186 H294", stroke: shade(palette.ochre, -0.35), "stroke-width": "1.6", opacity: "0.6" }));

  // trees outside the table, gently swaying (paper-cut 示意)
  for (const [x, y] of [[26, 34], [294, 34]]) {
    const t = h(doc, "g", { class: "vs-sway" });
    t.appendChild(h(doc, "circle", { cx: x, cy: y, r: 12, fill: shade(palette.moss, 0.05) }));
    t.appendChild(h(doc, "circle", { cx: x - 6, cy: y + 5, r: 7, fill: shade(palette.moss, -0.12) }));
    t.appendChild(h(doc, "circle", { cx: x + 6, cy: y + 4, r: 6, fill: shade(palette.moss, 0.18) }));
    svg.appendChild(t);
  }

  // the visible table slip: the drop target itself, hit-tested by its own bounding box.
  // Drawn last so nothing covers its centre.
  const slot = h(doc, "g", { "data-part": "table-slot" });
  const slipRect = h(doc, "rect", { class: "vm-slip", "data-part": "table-slip", x: 192, y: 98, width: 84, height: 74, rx: 4, fill: SLIP_FREE, stroke: shade(palette.terracotta, -0.25), "stroke-width": "2", "stroke-dasharray": "6 4" });
  slot.appendChild(slipRect);
  const lines = h(doc, "g", { class: "vm-slip", "data-part": "table-lines", opacity: "0" });
  for (const yy of [120, 136, 152]) {
    lines.appendChild(h(doc, "path", { d: `M204 ${yy} H256`, stroke: shade(palette.ochre, -0.45), "stroke-width": "3", "stroke-linecap": "round" }));
  }
  slot.appendChild(lines);
  svg.appendChild(slot);

  return { svg, slips, caps, slot, slipRect, lines };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-money" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-money", "data-vinaya-money": "1", "data-front": "", "data-outcome": "", "data-tried-count": "0", "data-all": "0", "data-calm": "0", "data-comfort": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-money-style": "1" });
  style.textContent = VINAYA_MONEY_CSS;
  const tag = el_(doc, "p", { class: "vinaya-money-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-money-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "vinaya-money-stage", style: `background:${paperBackground("var(--note,#f1e6cc)")}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "vinaya-money-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "vinaya-money-note" }, text.dragHint);

  // the case currently on the table: one block per case, only the front block shows.
  const tableCard = el_(doc, "section", { class: "vinaya-money-tablecard", "data-table-card": "1", hidden: "", "aria-label": text.tableTitle });
  tableCard.appendChild(el_(doc, "h3", null, text.tableTitle));
  const tableBlocks = {};
  for (const key of CASES) {
    const wid = witnessOf(key);
    const entry = extras.witnessCards[wid];
    const block = el_(doc, "div", { "data-table-block": key, hidden: "" },
      el_(doc, "h4", null, text.witnessHeading(extras.witnessLabels[wid])),
      el_(doc, "blockquote", { "data-table-quote": key }, entry.snippet,
        el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))));
    tableBlocks[key] = block;
    tableCard.appendChild(block);
  }

  const caseButtons = {};
  const acts = [];
  for (const key of CASES) {
    const b = el_(doc, "button", { type: "button", class: "vinaya-money-case", "data-act": "place", "data-case": key, "aria-pressed": "false" }, text.placeCase(labelOf(key)));
    caseButtons[key] = b;
    acts.push(b);
  }
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  acts.push(bRetry, bReset);
  const actions = el_(doc, "div", { class: "vinaya-money-actions", role: "group", "aria-label": `${scene.verbLabel}：${CASES.map((c) => labelOf(c)).join("、")}` }, ...acts);

  // readout: only once every case has been read — the statement, then one block per witness, never merged.
  const statementQuote = (scene.claimQuotes || [])[0];
  const statementBlock = statementQuote
    ? el_(doc, "div", { class: "vinaya-money-statement", "data-statement-block": "1", hidden: "" },
        el_(doc, "h4", null, text.statementHeading),
        el_(doc, "blockquote", { "data-statement-quote": "1" }, statementQuote.snippet,
          el_(doc, "cite", null, sourceCaption({ witness: "claim", field: statementQuote.field }))))
    : null;
  const witnessBlocks = {};
  const witnessNodes = [];
  for (const wid of scene.witnessesShown) {
    const entry = extras.witnessCards[wid];
    const block = el_(doc, "div", { class: "vinaya-money-witness", "data-witness-block": wid, hidden: "" },
      el_(doc, "h4", null, text.witnessHeading(extras.witnessLabels[wid])),
      el_(doc, "blockquote", { "data-witness-quote": wid }, entry.snippet,
        el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))));
    witnessBlocks[wid] = block;
    witnessNodes.push(block);
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "vinaya-money-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty,
    ...(statementBlock ? [statementBlock] : []), ...witnessNodes,
    el_(doc, "p", { class: "vinaya-money-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-money-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-money-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading),
    el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "p", { class: "vinaya-money-note" }, text.citeClaim(scene.claim, "differences")),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-money-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  // The table card (the front case's registry wording) goes below the actions, like sivaka's
  // source notes below the board: keeping the buttons directly under the stage keeps the
  // vertical span from any button to the visible table slip compact, so a drag from button
  // to slip stays within one viewport at 320px even with the card showing.
  // (Buttons must not sit below the card: at 320px the card plus caption pushed the mahi
  // button centre ~823px from the slip centre, past the source bar.)
  root.append(style, tag, invite, stage, dragHint, caption, actions, tableCard, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort object/class, ctx flag) ----
  // ctx.comfort is the lifecycle object { on, subscribe } (runtime/core/lifecycle.mjs,
  // runtime/core/comfort.mjs); a bare boolean is tolerated. Comfort arriving only via
  // ctx.comfort.on (no html.comfort class) must calm and resize this scene too, live:
  // subscribe() drives applyCalm, and [data-comfort="1"] carries the same sizes as html.comfort.
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isComfort = () => !!(
    (ctx.comfort && typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort) ||
    html.classList.contains("comfort")
  );
  const calm = () => !!(ctx.reducedMotion || isComfort() || (mq && mq.matches));
  let disposed = false;
  const applyCalm = () => {
    root.setAttribute("data-calm", calm() ? "1" : "0");
    root.setAttribute("data-comfort", isComfort() ? "1" : "0");
  };
  const onMq = () => applyCalm();
  if (mq && mq.addEventListener) mq.addEventListener("change", onMq);
  const unsubComfort = ctx.comfort && typeof ctx.comfort.subscribe === "function" ? ctx.comfort.subscribe(applyCalm) : null;
  const mo = win && win.MutationObserver ? new win.MutationObserver(applyCalm) : null;
  if (mo) mo.observe(html, { attributes: true, attributeFilter: ["class"] });

  // ---- rendering from game state ----
  let lastGame = null;

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.place : "";
      if (allTried(game)) return text.completeCaption + sound;
      return text.placedCaption(labelOf(game.front)) + sound + text.tryOther;
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const done = allTried(game);
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all", done ? "1" : "0");
    for (const key of CASES) {
      const front = game.front === key;
      const tried = isTried(game, key);
      art.caps[key].setAttribute("fill", front ? CAP_FRONT : tried ? CAP_TRIED : CAP_FREE);
      art.slips[key].setAttribute("data-tried", tried ? "1" : "0");
      caseButtons[key].setAttribute("aria-pressed", String(front));
      tableBlocks[key].hidden = !front;
    }
    tableCard.hidden = !game.front;
    art.slipRect.setAttribute("fill", game.front ? SLIP_FRONT : SLIP_FREE);
    art.slipRect.setAttribute("stroke-dasharray", game.front ? "none" : "6 4");
    art.lines.setAttribute("opacity", game.front ? "1" : "0");
    // Retry stays operable in every state (with nothing on the table it only explains why).
    bRetry.setAttribute("data-idle", String(game.front === null));
    if (statementBlock) statementBlock.hidden = !done;
    for (const wid of scene.witnessesShown) witnessBlocks[wid].hidden = !done;
    readoutEmpty.hidden = done;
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

  // ---- actions (one tap / Enter / Space on a real button; drag and tray-slip clicks dispatch the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function placeCase(c) {
    act({ type: "PLACE", case: c }, text.alreadyPlaced(labelOf(c)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible table slip itself: hit-test its own bounding box.
  const overTable = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const r = art.slot.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (onTable) => {
    root.setAttribute("data-drag-over", onTable ? "table" : "");
    art.slipRect.setAttribute("stroke", onTable ? "#0b57d0" : shade(palette.terracotta, -0.25));
    art.slipRect.setAttribute("stroke-width", onTable ? "3.5" : "2");
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    // Snap-back must not expand the page: at narrow widths a case button is a full-width
    // flex row, so while the .35s transform transition runs after a drop, any residual +x
    // translate (the visible table slip sits right of the button's resting centre) pushes
    // its rect past innerWidth and inflates document.documentElement.scrollWidth — seen as
    // a horizontal overflow at closing when the check runs inside that window. If the
    // dragged rect is already outside the viewport horizontally, clear the transform
    // without a transition (forced reflow commits it) and restore the CSS transition.
    const r = d.btn.getBoundingClientRect();
    const outside = r.width > 0 && win && (r.right > win.innerWidth || r.left < 0);
    if (outside) d.btn.style.transition = "none";
    d.btn.style.transform = "";
    if (outside) { void d.btn.offsetWidth; d.btn.style.transition = ""; }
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
    if (!d.active) return; // a plain tap: the click handler places the case
    swallowClick = true;
    if (cancelled) return;
    if (overTable(ev.clientX, ev.clientY)) placeCase(d.case);
    else { setCaption(text.droppedAway); ctx.announce(text.droppedAway); }
  }
  function moveDrag(ev, fromMouse) {
    if (!drag) return;
    if (!fromMouse && drag.kind === "pointer" && ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      drag.btn.classList.add("is-dragging");
      root.setAttribute("data-dragging", "1");
    }
    drag.btn.style.transform = `translate(${dx}px, ${dy}px)`;
    setOver(overTable(ev.clientX, ev.clientY));
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the button's (lagging) rect mid-drag.
  // Both event families are accepted while a drag is live, whichever won the press: engines
  // differ in whether a mouse drag arrives as pointer events, mouse events, or both (and in
  // their order), so locking the drag to the press's family could ignore every move and leave
  // data-dragging at "0" while lifted. A second family event for the same physical move just
  // recomputes the same transform/drop; the first up ends the drag and removes these listeners.
  function attachDragListeners() {
    if (!win) return;
    endDragListeners();
    const add = (type, fn) => { win.addEventListener(type, fn); dragOffs.push(() => win.removeEventListener(type, fn)); };
    add("pointermove", (ev) => { if (drag) moveDrag(ev, false); });
    add("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) endDrag(ev, false); });
    add("pointercancel", (ev) => { if (drag && drag.kind === "pointer" && ev.pointerId === drag.id) endDrag(ev, true); });
    add("mousemove", (ev) => { if (drag) moveDrag(ev, true); });
    add("mouseup", (ev) => { if (drag) endDrag(ev, false); });
  }
  function startDrag(c, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, case: c, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const key of CASES) {
    const btn = caseButtons[key];
    on(btn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      placeCase(key);
    });
    on(btn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(key, btn, ev, "pointer"); });
    on(btn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(key, btn, ev, "mouse"); });
    on(btn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
    // Tapping the visible tray slip on the stage itself places the same case.
    on(art.slips[key], "click", () => placeCase(key));
  }
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    caseButtons[CASES[0]].focus();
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
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
