// 七種方法 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// Tools can also be dragged onto a situation position; dropping dispatches the same PLACE event
// as the buttons, so the tap buttons are a full alternative to dragging.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/leaks.scene.mjs";
import { LEAKS_CSS } from "./leaks.style.mjs";
import { METHODS, SITUATIONS, allTried, outcome, placedCount, toneFor } from "./leaks.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const XS = METHODS.map((_, i) => 34 + i * 42);
const SHELF_Y = 86;
const MAT_Y = 184;
// token home (on the shelf) and placed (above its situation mat) centres, baked like giving/salt
const tokenSpots = METHODS.map((m, i) => ({
  home: { x: XS[i], y: SHELF_Y },
  spots: Object.fromEntries(SITUATIONS.map((s, j) => [s, { x: XS[j], y: MAT_Y - 22 }])),
}));
const TOKEN_COLORS = ["#7a4a1c", "#5c6e46", "#8c5a3c", "#6b7f5e", "#94502e", "#77683f", "#4f6e6a"];

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 23));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 112 Q50 74 110 100 Q160 80 210 104 L210 126 L-10 126 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 116 Q220 82 280 102 Q310 92 332 110 L332 128 L150 128 Z"), shade(palette.moss, 0.1), { shadow: false }));
  svg.appendChild(far);

  // table: shelf band for tools, mats for situations
  svg.appendChild(h(doc, "rect", { x: 0, y: 126, width: SVG_W, height: SVG_H - 126, fill: shade(palette.ochre, 0.16) }));
  svg.appendChild(piece(path("M8 108 L312 108 L306 122 L14 122 Z"), shade(palette.ochre, -0.05)));
  svg.appendChild(h(doc, "rect", { x: 8, y: 206, width: 304, height: 10, rx: 5, fill: shade(palette.ochre, -0.05) }));

  const mats = {};
  SITUATIONS.forEach((s, j) => {
    const x = XS[j];
    // The visible ellipse itself is the drop target (hit-tested by its own bounding box),
    // as in giving: a single SVG graphics element, not a <g> wrapper.
    const mat = h(doc, "ellipse", { class: `l-mat l-mat-${s}`, "data-part": `mat-${s}`, "data-sit": s, cx: x, cy: MAT_Y, rx: 19, ry: 7, fill: shade(palette.terracotta, 0.22), stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.4" });
    svg.appendChild(mat);
    svg.appendChild(h(doc, "circle", { cx: x, cy: MAT_Y - 3, r: 2.2, fill: shade(palette.terracotta, -0.3) }));
    mats[s] = mat;
  });

  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  METHODS.forEach((m, i) => {
    const home = tokenSpots[i].home;
    const gx = h(doc, "g", { class: "l-tx l-token", "data-token": m, "data-part": `token-${m}` });
    const gy = h(doc, "g", { class: "l-ty" });
    gy.appendChild(h(doc, "rect", { x: home.x - 20, y: home.y - 16, width: 40, height: 34, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    const body = () => h(doc, "rect", { x: home.x - 17, y: home.y - 12, width: 34, height: 25, rx: 6, fill: TOKEN_COLORS[i], stroke: shade(TOKEN_COLORS[i], -0.3), "stroke-width": "1.6" });
    gy.appendChild(piece(body, TOKEN_COLORS[i], { shadow: false }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 9} ${home.y - 2} h18`, stroke: "#fffaf0", "stroke-width": "3", "stroke-linecap": "round" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 9} ${home.y + 5} h12`, stroke: "#fffaf0", "stroke-width": "3", "stroke-linecap": "round" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  });
  svg.appendChild(tokens);
  return { svg, mats, parts };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "leaks" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "leaks", "data-leaks": "1", "data-selected": "", "data-outcome": "", "data-count": "0", "data-all-tried": "0", "data-calm": "0", "data-dragging": "0" });
  const style = el_(doc, "style", { "data-leaks-style": "1" });
  style.textContent = LEAKS_CSS;
  const tag = el_(doc, "p", { class: "leaks-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "leaks-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "leaks-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "leaks-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "leaks-note" }, text.dragHint);

  const mk = (actName, label, cls) => el_(doc, "button", { type: "button", class: cls || "leaks-act", "data-act": actName }, label);
  const toolButtons = {};
  for (const m of METHODS) {
    toolButtons[m] = mk(`select-${m}`, extras.toolCards[m].label, "leaks-tool");
    toolButtons[m].setAttribute("aria-pressed", "false");
  }
  const toolsGroup = el_(doc, "div", { class: "leaks-board", role: "group", "aria-label": text.toolHeading },
    el_(doc, "h3", null, text.toolHeading), ...METHODS.map((m) => toolButtons[m]));
  const sitButtons = {};
  for (const s of SITUATIONS) {
    sitButtons[s] = mk(`put-${s}`, text.putOn(text.situations[s]), "leaks-sit");
    sitButtons[s].setAttribute("aria-pressed", "false");
  }
  const sitsGroup = el_(doc, "div", { class: "leaks-board", role: "group", "aria-label": text.sitHeading },
    el_(doc, "h3", null, text.sitHeading), ...SITUATIONS.map((s) => sitButtons[s]));
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "leaks-actions", role: "group", "aria-label": `${text.retry}、${text.reset}` }, bRetry, bReset);

  const toolInfo = el_(doc, "div", { "data-tool-info": "1" });
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const placedBlocks = el_(doc, "div", { "data-placed-blocks": "1" });
  const factorBlock = el_(doc, "blockquote", { "data-factor-note": "1" }, extras.factorNote.snippet,
    el_(doc, "cite", null, text.citeClaim(extras.factorNote.field)));
  const readout = el_(doc, "section", { class: "leaks-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, toolInfo, readoutList, placedBlocks, factorBlock,
    el_(doc, "p", { class: "leaks-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "leaks-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "leaks-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, caption, dragHint, toolsGroup, sitsGroup, actions, readout,
    el_(doc, "p", { class: "leaks-note" }, text.sitNote), closing);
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
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    const on = game.placed[METHODS[i]];
    return on ? tokenSpots[i].spots[on] : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < METHODS.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function toolBlock(m) {
    const card = extras.toolCards[m];
    return el_(doc, "div", { class: "leaks-toolinfo", "data-tool-card": m },
      el_(doc, "h4", null, card.label),
      el_(doc, "blockquote", { "data-tool-body": m }, card.body, el_(doc, "cite", null, text.citeTool(card.bodyField))),
      el_(doc, "blockquote", { "data-tool-diff": m }, card.diff, el_(doc, "cite", null, text.citeTool(card.diffField))));
  }

  function renderReadout(game) {
    // summary for the selected tool (placed or not)
    if (game.selected) {
      const block = el_(doc, "div", { "data-tool-info-inner": "1" },
        el_(doc, "p", { "data-readout-selected": "1" }, text.readoutSelected(extras.toolCards[game.selected].label)),
        toolBlock(game.selected));
      toolInfo.replaceChildren(block);
    } else {
      toolInfo.replaceChildren();
    }
    const rows = [];
    const blocks = [];
    for (const m of METHODS) {
      const on = game.placed[m];
      if (!on) continue;
      rows.push(el_(doc, "li", { "data-row": m }, text.readoutPlaced(extras.toolCards[m].label, text.situations[on])));
      const pickupBtn = mk(`pickup-${m}`, text.pickup);
      pickupBtn.addEventListener("click", () => {
        act({ type: "PICK_UP", tool: m }, () => text.nothingPlaced);
        toolButtons[m].focus();
      });
      blocks.push(el_(doc, "div", { class: "leaks-placed-block", "data-placed-block": m },
        el_(doc, "p", null, text.readoutPlaced(extras.toolCards[m].label, text.situations[on])),
        el_(doc, "p", null, pickupBtn)));
    }
    readoutList.replaceChildren(...rows);
    placedBlocks.replaceChildren(...blocks);
    const hasAny = !!game.selected || rows.length > 0;
    readoutEmpty.hidden = hasAny;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const sel = game.selected;
    if (sel && game.placed[sel]) {
      const label = extras.toolCards[sel].label;
      const sitLabel = text.situations[game.placed[sel]];
      const sound = prev && ctx.audio && ctx.audio.enabled && prev.placed[sel] !== game.placed[sel] ? text.sound.place : "";
      return text.placedCaption(label, sitLabel) + sound + (allTried(game) ? text.allTriedCaption : text.tryAnother);
    }
    if (sel) {
      if (prev && prev.placed[sel]) {
        const sound = ctx.audio && ctx.audio.enabled ? text.sound.pickup : "";
        return text.pickedUpCaption(extras.toolCards[sel].label) + sound;
      }
      return text.selectedCaption(extras.toolCards[sel].label);
    }
    const anyNow = METHODS.some((m) => game.tried[m]);
    const anyPrev = prev ? METHODS.some((m) => prev.tried[m]) : false;
    if (!anyNow && anyPrev) return text.resetCaption;
    if (prev && prev.selected !== null) return text.retryCaption;
    if (!anyNow) return text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-selected", game.selected || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-count", String(placedCount(game)));
    root.setAttribute("data-all-tried", allTried(game) ? "1" : "0");
    for (const m of METHODS) {
      root.setAttribute(`data-placed-${m}`, game.placed[m] || "");
      toolButtons[m].setAttribute("aria-pressed", String(game.selected === m));
    }
    for (const s of SITUATIONS) {
      sitButtons[s].setAttribute("aria-pressed", String(game.selected !== null && game.placed[game.selected] === s));
    }
    bRetry.setAttribute("aria-disabled", String(game.selected === null));
    placeTokens(game);
    renderReadout(game);
    const all = allTried(game);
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
    if (game.selected && game.placed[game.selected] && prev.placed[game.selected] !== game.placed[game.selected]) {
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
      placeTokens(before);
      const msg = typeof noopFor === "function" ? noopFor(before, ev) : noopFor;
      setCaption(msg);
      ctx.announce(msg);
    }
  }
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const m of METHODS) {
    offs.push(on(toolButtons[m], "click", () => act({ type: "SELECT", tool: m }, () => text.alreadySelected)));
  }
  for (const s of SITUATIONS) {
    offs.push(on(sitButtons[s], "click", () => {
      const sel = ctx.getState().game.selected;
      if (!sel) { setCaption(text.nothingSelected); ctx.announce(text.nothingSelected); return; }
      act({ type: "PLACE", tool: sel, on: s }, () => text.alreadyPlacedHere);
    }));
  }
  offs.push(
    on(bRetry, "click", () => act({ type: "RETRY" }, () => text.nothingSelected)),
    on(bReset, "click", () => act({ type: "RESET" }, () => text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, () => text.resetCaption); toolButtons.see.focus(); }),
  );

  // ---- drag a tool (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible situation mat itself: hit-test the pointer (client coords)
  // against each mat element's own bounding box, so scaling and letterboxing cannot move
  // the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    for (const s of SITUATIONS) {
      const b = art.mats[s].getBoundingClientRect();
      if (!!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom) return s;
    }
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; } }
    dragStart = null;
    root.setAttribute("data-dragging", "0");
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone) {
      act({ type: "PLACE", tool: METHODS[i], on: zone }, () => text.alreadyPlacedHere);
    } else if (ev && !cancelled) {
      setCaption(text.droppedElsewhere);
      ctx.announce(text.droppedElsewhere);
    }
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
    root.setAttribute("data-dragging", "1");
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
  // Forgiving grab: a stage press that lands on no tool (e.g. the tool is still travelling
  // back after a retry) grabs the nearest tool within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < METHODS.length; i++) {
      const d = Math.hypot(p.x - currentSpots[i].x, p.y - currentSpots[i].y);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) beginDrag(best, ev);
  }));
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
      endDrag(null, true);
      for (const off of offs) off();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", onMq);
      if (mo) mo.disconnect();
      root.remove();
    },
  };
}
