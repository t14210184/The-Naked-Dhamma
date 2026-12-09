// 八念行囊 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); the small items can also be dragged
// into the bag or back onto the table, but the buttons always do the same thing. The view
// never touches state, it only calls ctx.dispatch.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
// There is no person in the picture at all: only a table, eight small items and a travel bag.
import scene, { extras, text } from "../../content/scenes/eight-thoughts.scene.mjs";
import { EIGHT_THOUGHTS_CSS } from "./eight-thoughts.style.mjs";
import { THOUGHTS, allPackedEver, isFull, outcome, packedCount, toneFor } from "./eight-thoughts.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const HOME_COLS = [38, 84, 130, 176];
const HOME_ROWS = [158, 190];
const BAG_COLS = [222, 247, 272, 297];
const BAG_ROWS = [145, 170];
const TOKEN_COLORS = ["#a6533a", "#6f7f4f", "#8a5a33", "#5b7a8c", "#8c5b6e", "#4f7a6a", "#9c6b3c", "#77743f"];
const tokenSpots = THOUGHTS.map((k, i) => ({
  key: k,
  home: { x: HOME_COLS[i % 4], y: HOME_ROWS[i < 4 ? 0 : 1] },
  packed: { x: BAG_COLS[i % 4], y: BAG_ROWS[i < 4 ? 0 : 1] },
}));
const labelOf = (key) => extras.thoughtCards[key].snippet;

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildToken(doc, i, color) {
  const home = tokenSpots[i].home;
  const gx = h(doc, "g", { class: "et-tx et-token", "data-token": tokenSpots[i].key, "data-token-index": i });
  const gy = h(doc, "g", { class: "et-ty" });
  // invisible hit area at the home spot: the whole token grabs reliably, wherever inside its box the pointer lands
  gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 13, width: 32, height: 27, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
  gy.appendChild(h(doc, "path", { d: `M${home.x - 9} ${home.y - 1} L${home.x + 9} ${home.y - 1} Q${home.x + 7} ${home.y + 8} ${home.x} ${home.y + 9} Q${home.x - 7} ${home.y + 8} ${home.x - 9} ${home.y - 1} Z`, fill: color }));
  gy.appendChild(h(doc, "ellipse", { cx: home.x, cy: home.y - 3, rx: 7, ry: 3.6, fill: "#f7ead0" }));
  gy.appendChild(h(doc, "circle", { cx: home.x, cy: home.y - 6, r: 2.2, fill: color }));
  // small abstract mark: shapes differ per item, they carry no meaning on their own
  const my = home.y + 3;
  if (i % 4 === 0) gy.appendChild(h(doc, "circle", { cx: home.x, cy: my, r: 2.4, fill: "#fff6dd" }));
  else if (i % 4 === 1) gy.appendChild(h(doc, "path", { d: `M${home.x - 4} ${my} h8`, stroke: "#fff6dd", "stroke-width": "2", "stroke-linecap": "round" }));
  else if (i % 4 === 2) gy.appendChild(h(doc, "path", { d: `M${home.x} ${my - 3} l3 3 l-3 3 l-3 -3 Z`, fill: "#fff6dd" }));
  else gy.appendChild(h(doc, "path", { d: `M${home.x - 3} ${my + 2} l3 -5 l3 5 Z`, fill: "#fff6dd" }));
  gx.appendChild(gy);
  return { gx, gy };
}

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  defs.appendChild(grainPattern(doc, uid + "-grain", 21));
  svg.appendChild(defs);
  const grainId = uid + "-grain";
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // fixed back: sky, low hills, one small hanging tassel that sways gently
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: "#efdcae", filter: `url(#${fiberId})` }));
  const far = h(doc, "g", { "data-layer": "far" });
  far.appendChild(piece(path("M-10 122 Q60 84 120 114 Q170 90 230 116 L230 136 L-10 136 Z"), shade(palette.moss, 0.25), { shadow: false }));
  far.appendChild(piece(path("M150 124 Q220 88 290 112 Q320 100 332 116 L332 136 L150 136 Z"), shade(palette.moss, 0.1), { shadow: false }));
  const tassel = h(doc, "g", { class: "et-sway", "data-part": "tassel" });
  tassel.appendChild(h(doc, "line", { x1: 28, y1: 0, x2: 28, y2: 26, stroke: "#6b4a2a", "stroke-width": "2", "stroke-linecap": "round" }));
  tassel.appendChild(h(doc, "path", { d: "M28 26 l-8 14 h16 Z", fill: "#a6533a" }));
  far.appendChild(tassel);
  svg.appendChild(far);

  // ground strip behind the table
  svg.appendChild(h(doc, "path", { d: "M0 136 L332 136 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));

  // the table the items start on (also the drop target for unpacking)
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(h(doc, "rect", { x: 0, y: 198, width: SVG_W, height: SVG_H - 198, fill: shade(palette.ochre, 0.12) }));
  table.appendChild(piece(path("M0 198 L332 198 L332 206 L0 206 Z"), shade(palette.ochre, -0.12), { shadow: false }));
  svg.appendChild(table);

  // the travel bag (the drop target for packing)
  const bag = h(doc, "g", { "data-part": "bag" });
  bag.appendChild(h(doc, "path", { d: "M224 126 Q256 82 288 126", fill: "none", stroke: shade(palette.terracotta, -0.35), "stroke-width": "5", "stroke-linecap": "round" }));
  bag.appendChild(piece(() => h(doc, "path", { class: "et-bag-body", d: "M202 128 L310 128 L304 210 Q256 220 208 210 Z", fill: "#b0764a" }), "#b0764a", { shadow: false }));
  bag.appendChild(h(doc, "path", { d: "M202 128 L310 128 L308 146 L204 146 Z", fill: shade("#b0764a", -0.18) }));
  bag.appendChild(h(doc, "path", { d: "M228 176 L284 176 L282 200 Q256 206 230 200 Z", fill: "none", stroke: shade("#b0764a", -0.3), "stroke-width": "2" }));
  svg.appendChild(bag);

  // the eight small items, resting on the table until packed into the bag
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = tokenSpots.map((s, i) => buildToken(doc, i, TOKEN_COLORS[i]));
  for (const p of parts) tokens.appendChild(p.gx);
  svg.appendChild(tokens);
  return { svg, far, bag, table, tokens, parts };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "eight-thoughts" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const rootAttrs = { class: "eight-thoughts", "data-eight-thoughts": "1", "data-count": "0", "data-full": "0", "data-ever": "0", "data-outcome": "", "data-last": "", "data-calm": "0" };
  for (const k of THOUGHTS) rootAttrs[`data-packed-${k}`] = "0";
  const root = el_(doc, "div", rootAttrs);
  const style = el_(doc, "style", { "data-eight-thoughts-style": "1" });
  style.textContent = EIGHT_THOUGHTS_CSS;
  const tag = el_(doc, "p", { class: "eight-thoughts-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "eight-thoughts-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "eight-thoughts-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "eight-thoughts-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "eight-thoughts-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "eight-thoughts-act", "data-act": act }, label);
  const packButtons = {};
  for (const k of THOUGHTS) {
    const b = mk(`pack-${k}`, text.packLabel(labelOf(k)), "eight-thoughts-pack");
    b.setAttribute("aria-pressed", "false");
    packButtons[k] = b;
  }
  const bUnpackAll = mk("unpack-all", text.unpackAll, "eight-thoughts-pack");
  const bReset = mk("reset", text.reset);
  const actions = el_(doc, "div", { class: "eight-thoughts-actions", role: "group", "aria-label": `${scene.verbLabel}：${THOUGHTS.map(labelOf).join("、")}` },
    ...THOUGHTS.map((k) => packButtons[k]), bUnpackAll, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutFull = el_(doc, "p", { "data-readout-full": "1" }, text.readoutFull);
  const readout = el_(doc, "section", { class: "eight-thoughts-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutFull,
    el_(doc, "p", { class: "eight-thoughts-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, text.citeQuote(q.witness, q.field) + "｜" + text.witnessSource(extras.witnessLabels[q.witness]))));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "eight-thoughts-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.citeClaim("differences")),
    el_(doc, "p", { "data-differences": "1" }, extras.differences),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { class: "eight-thoughts-note" }, text.citeClaim("limitations")),
    el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "eight-thoughts-note" }, text.soundNote),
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
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    return game.inBag[tokenSpots[i].key] ? tokenSpots[i].packed : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < THOUGHTS.length; i++) {
      if (i === dragIdx) continue;
      const from = tokenSpots[i].home;
      const to = targetSpot(i, game);
      currentSpots[i] = { ...to };
      const delay = `${i * 45}ms`;
      for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) n.style.transitionDelay = delay; }
      put(art.parts[i].gx, `translate(${(to.x - from.x).toFixed(1)}px,0px)`);
      put(art.parts[i].gy, `translate(0px,${(to.y - from.y).toFixed(1)}px)`);
    }
  }

  function renderReadout(game) {
    const rows = [];
    for (const k of THOUGHTS) {
      if (!game.inBag[k]) continue;
      const entry = extras.thoughtCards[k];
      rows.push(el_(doc, "li", { "data-row": k }, entry.snippet,
        el_(doc, "span", { class: "eight-thoughts-row-cite" }, text.citeClaim(entry.field))));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutFull.hidden = !isFull(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    const soundOn = ctx.audio && ctx.audio.enabled;
    if (game.lastAction === "pack" && game.last) {
      const sound = soundOn ? text.sound.pack : "";
      return text.packedCaption(labelOf(game.last)) + sound + (isFull(game) ? text.fullCaption : text.stillMore);
    }
    if (game.lastAction === "unpack" && game.last) {
      const sound = soundOn ? text.sound.unpack : "";
      return text.unpackedCaption(labelOf(game.last)) + sound + text.stillMore;
    }
    if (game.lastAction === "unpackAll") {
      const sound = soundOn ? text.sound.unpackAll : "";
      return text.unpackAllCaption + sound;
    }
    if (packedCount(game) === 0 && THOUGHTS.every((k) => !game.packedEver[k]))
      return prev && THOUGHTS.some((k) => prev.packedEver[k]) ? text.resetCaption : text.startCaption;
    return text.startCaption;
  }

  function render(game) {
    const count = packedCount(game);
    const full = isFull(game);
    root.setAttribute("data-count", String(count));
    root.setAttribute("data-full", full ? "1" : "0");
    root.setAttribute("data-ever", allPackedEver(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-last", game.last || "");
    for (const k of THOUGHTS) {
      root.setAttribute(`data-packed-${k}`, game.inBag[k] ? "1" : "0");
      packButtons[k].setAttribute("aria-pressed", String(game.inBag[k]));
      packButtons[k].textContent = game.inBag[k] ? text.unpackLabel(labelOf(k)) : text.packLabel(labelOf(k));
    }
    // Unpack-all stays operable when the bag is empty (it announces why there is nothing to do), so it
    // must not carry aria-disabled: that state is treated as disabled for clicking. Dim it with data-idle instead.
    bUnpackAll.setAttribute("data-idle", String(count === 0));
    placeTokens(game);
    renderReadout(game);
    const ever = allPackedEver(game);
    const wasHidden = closing.hidden;
    closing.hidden = !ever;
    return { closingJustShown: ever && wasHidden };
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
    if (game.lastAction && (game.lastAction !== prev.lastAction || game.last !== prev.last)) {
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
  const toggle = (k) => {
    if (ctx.getState().game.inBag[k]) act({ type: "UNPACK", thought: k }, text.alreadyUnpacked(labelOf(k)));
    else act({ type: "PACK", thought: k }, text.alreadyPacked(labelOf(k)));
  };
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [];
  for (const k of THOUGHTS) offs.push(on(packButtons[k], "click", () => toggle(k)));
  offs.push(
    on(bUnpackAll, "click", () => act({ type: "UNPACK_ALL" }, text.nothingToUnpackAll)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); packButtons[THOUGHTS[0]].focus(); }),
  );

  // ---- drag an item (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop targets are the visible bag / table themselves: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    if (inside(art.bag)) return { kind: "pack" };
    if (inside(art.table)) return { kind: "unpack" };
    return null;
  }
  let dragStart = null;
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    const key = tokenSpots[i].key;
    if (zone && zone.kind === "pack") act({ type: "PACK", thought: key }, text.alreadyPacked(labelOf(key)));
    else if (zone && zone.kind === "unpack") act({ type: "UNPACK", thought: key }, text.alreadyUnpacked(labelOf(key)));
    else if (zone === null && ev && !cancelled) { setCaption(text.droppedMiddle); ctx.announce(text.droppedMiddle); }
    // snap back (also after a successful dispatch the store update re-places every token)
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
  // Forgiving grab: a stage press that lands on no token (e.g. the item is still travelling
  // back after an unpack-all) grabs the nearest item within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < THOUGHTS.length; i++) {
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
      root.remove();
    },
  };
}
