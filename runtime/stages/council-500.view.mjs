// 五百結集 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); cards can also be dragged onto the
// council table, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/council-500.scene.mjs";
import { COUNCIL_CSS } from "./council-500.style.mjs";
import { CARDS, allLaid, anyTried, complete, laidCount, outcome, toneFor } from "./council-500.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h, put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";

const SVG_W = 320, SVG_H = 240;
const SLOT_NAMES = ["first", "second", "third"];
const SLOT_X = [115, 160, 205];
const tokenSpots = CARDS.map((c, i) => ({
  home: { x: 84 + i * 40, y: 216 },
  onTable: { x: SLOT_X[i], y: 170 },
}));
const TRAY = { x: 124, y: 216 };
const LIMIT_CARD = { x: 284, y: 148 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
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
    const flag = h(doc, "g", { class: "c-sway" });
    flag.appendChild(h(doc, "path", { d: `M${x} 104 q${20 * flip} 3 ${28 * flip} 10 q${-12 * flip} 3 ${-28 * flip} 8 Z`, fill: palette.terracotta }));
    far.appendChild(flag);
  }
  svg.appendChild(far);

  // ground
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 240 L0 240 Z", fill: palette.ochre, filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "path", { d: "M0 138 L332 138 L332 156 L0 156 Z", fill: shade(palette.ochre, 0.14), opacity: "0.55" }));

  const mid = h(doc, "g", { "data-layer": "mid" });
  svg.appendChild(mid);

  // the council table: the visible drop target for every witness card
  const table = h(doc, "g", { "data-part": "table" });
  table.appendChild(piece(path("M86 206 L96 206 L98 182 L84 182 Z"), shade(palette.terracotta, -0.22)));
  table.appendChild(piece(path("M224 206 L234 206 L236 182 L222 182 Z"), shade(palette.terracotta, -0.22)));
  table.appendChild(piece(path("M64 164 L256 164 L248 184 L72 184 Z"), shade(palette.terracotta, -0.08)));
  table.appendChild(h(doc, "path", { d: "M64 164 L256 164 L254 170 L66 170 Z", fill: shade(palette.terracotta, 0.12), opacity: "0.8" }));
  const slots = {};
  CARDS.forEach((c, i) => {
    const slot = h(doc, "ellipse", { class: `c-slot c-slot-${SLOT_NAMES[i]}`, "data-part": `slot-${SLOT_NAMES[i]}`, cx: SLOT_X[i], cy: 176, rx: 17, ry: 4 });
    slots[c] = slot;
    table.appendChild(slot);
  });
  svg.appendChild(table);

  // the limitation card, standing at the right end of the table; it turns once every witness card is laid
  const limitCard = h(doc, "g", { class: "c-limitcard", "data-part": "limit-card" });
  limitCard.appendChild(piece(path("M268 126 L300 126 L300 166 L268 166 Z"), "#fff6dd"));
  limitCard.appendChild(h(doc, "path", { d: "M274 136 L294 136 M274 144 L294 144 M274 152 L288 152", stroke: shade(palette.terracotta, -0.1), "stroke-width": "2", fill: "none", "stroke-linecap": "round" }));
  limitCard.appendChild(piece(path("M262 166 L306 166 L302 174 L266 174 Z"), shade(palette.terracotta, -0.15)));
  svg.appendChild(limitCard);

  // tray at the front edge holding the three cards before they are laid
  const tray = h(doc, "g", { "data-part": "tray" });
  tray.appendChild(piece(() => h(doc, "path", { d: "M48 220 L204 220 Q198 234 126 234 Q54 234 48 220 Z" }), shade(palette.terracotta, -0.08)));
  svg.appendChild(tray);

  // the three witness cards; token i flies to slot i when that card is laid on the table
  const tokens = h(doc, "g", { "data-part": "tokens" });
  const parts = [];
  for (let i = 0; i < CARDS.length; i++) {
    const home = tokenSpots[i].home; // shapes are baked at the tray home, like giving's portions; put() moves them by (target-home)
    const gx = h(doc, "g", { class: "c-tx council-token", "data-token": i });
    const gy = h(doc, "g", { class: "c-ty" });
    // invisible hit area: the whole token grabs reliably, wherever inside its box the pointer lands
    gy.appendChild(h(doc, "rect", { x: home.x - 16, y: home.y - 12, width: 32, height: 26, fill: "#000000", "fill-opacity": "0", "pointer-events": "all" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 11} ${home.y - 10} L${home.x + 11} ${home.y - 10} L${home.x + 11} ${home.y + 10} L${home.x - 11} ${home.y + 10} Z`, fill: "#fff6dd", stroke: shade(palette.terracotta, -0.25), "stroke-width": "1.2" }));
    gy.appendChild(h(doc, "path", { d: `M${home.x - 7} ${home.y - 4} L${home.x + 7} ${home.y - 4} M${home.x - 7} ${home.y + 1} L${home.x + 7} ${home.y + 1} M${home.x - 7} ${home.y + 6} L${home.x + 3} ${home.y + 6}`, stroke: shade(palette.terracotta, -0.1), "stroke-width": "1.6", fill: "none", "stroke-linecap": "round" }));
    gx.appendChild(gy);
    tokens.appendChild(gx);
    parts.push({ gx, gy });
  }
  svg.appendChild(tokens);
  return { svg, far, mid, table, limitCard, tokens, parts, slots };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "council500" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "council", "data-council": "1", "data-laid-first": "0", "data-laid-second": "0", "data-laid-third": "0", "data-limit": "0", "data-all": "0", "data-complete": "0", "data-outcome": "", "data-calm": "0" });
  const style = el_(doc, "style", { "data-council-style": "1" });
  style.textContent = COUNCIL_CSS;
  const tag = el_(doc, "p", { class: "council-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "council-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "council-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "council-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "council-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "council-act", "data-act": act }, label);
  const bFirst = mk("lay-first", text.layFirst, "council-lay");
  const bSecond = mk("lay-second", text.laySecond, "council-lay");
  const bThird = mk("lay-third", text.layThird, "council-lay");
  const bTurn = mk("turn-limit", text.turnLimit, "council-lay");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const layButtons = [bFirst, bSecond, bThird];
  for (const b of [bFirst, bSecond, bThird, bTurn]) b.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "council-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.layFirst}、${text.laySecond}、${text.layThird}、${text.turnLimit}` }, bFirst, bSecond, bThird, bTurn, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readout = el_(doc, "section", { class: "council-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList,
    el_(doc, "p", { class: "council-note" }, text.readoutNote));

  const quoteOf = (witness) => scene.quotes.find((q) => q.witness === witness);
  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `${text.citeQuote(q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  said.push(el_(doc, "blockquote", { "data-quote": "claim" }, extras.limitCard.snippet,
    el_(doc, "cite", null, text.citeLimit())));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "council-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "council-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "council-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, dragHint, stage, caption, actions, readout, closing);
  el.appendChild(root);

  // ---- motion preference (reduced-motion media, comfort class, ctx flag) ----
  const mq = win && win.matchMedia ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 44, y: 210, seed: hashSeed("council-500"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.tokens); // cards in flight are drawn above the person
  const parallax = createParallax(art.svg, [{ el: art.far, depth: 0.3 }, { el: art.mid, depth: 0.6 }], { maxShift: 5, reducedMotion: calm() });
  const applyCalm = () => {
    const c = calm();
    root.setAttribute("data-calm", c ? "1" : "0");
    puppet.setReducedMotion(c);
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
    return game.laid[CARDS[i]] ? tokenSpots[i].onTable : tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < CARDS.length; i++) {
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

  function renderReadout(game) {
    const rows = [];
    CARDS.forEach((card, i) => {
      if (!game.laid[card]) return;
      const q = quoteOf(card);
      rows.push(el_(doc, "li", { "data-row": SLOT_NAMES[i] },
        `${text.cards[card]}：${q.snippet}`,
        el_(doc, "p", { class: "council-note" }, `${text.citeQuote(card, q.field)}｜${text.witnessSource(extras.witnessLabels[card])}`)));
    });
    if (game.limitTurned) {
      rows.push(el_(doc, "li", { "data-row": "limit" },
        `${text.readoutLimitTitle}：${extras.limitCard.snippet}`,
        el_(doc, "p", { class: "council-note" }, text.citeLimit())));
    }
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function newlyLaid(prev, game) {
    if (!prev) return null;
    for (const c of CARDS) if (game.laid[c] && !prev.laid[c]) return c;
    return null;
  }

  function messageFor(prev, game) {
    const audioOn = ctx.audio && ctx.audio.enabled;
    if (game.limitTurned && prev && !prev.limitTurned) {
      return text.limitCaption + (audioOn ? text.sound.turn : "");
    }
    const laid = newlyLaid(prev, game);
    if (laid) {
      const sound = audioOn ? text.sound.lay : "";
      return text.laidCaption(text.cards[laid]) + sound + (allLaid(game) ? text.allLaidCaption : text.tryNext);
    }
    if (laidCount(game) === 0 && !game.limitTurned) {
      if (!anyTried(game)) return prev && anyTried(prev) ? text.resetCaption : text.startCaption;
      return text.retryCaption;
    }
    return text.allLaidCaption;
  }

  function render(game) {
    CARDS.forEach((c, i) => {
      root.setAttribute(`data-laid-${SLOT_NAMES[i]}`, game.laid[c] ? "1" : "0");
      layButtons[i].setAttribute("aria-pressed", String(game.laid[c]));
    });
    root.setAttribute("data-limit", game.limitTurned ? "1" : "0");
    root.setAttribute("data-all", allLaid(game) ? "1" : "0");
    root.setAttribute("data-complete", complete(game) ? "1" : "0");
    root.setAttribute("data-outcome", outcome(game) || "");
    bTurn.setAttribute("aria-pressed", String(game.limitTurned));
    // bTurn and bRetry remain operable in every state (announcing why an action cannot proceed),
    // so they must not carry aria-disabled; indicate idle/completed state via data-idle instead.
    bTurn.setAttribute("data-idle", String(game.limitTurned));
    bRetry.setAttribute("data-idle", String(laidCount(game) === 0 && !game.limitTurned));
    placeTokens(game);
    // the person: looks at the table, at the limitation card once it turns, else at the tray
    let target = TRAY;
    if (game.limitTurned) target = LIMIT_CARD;
    else if (allLaid(game)) target = LIMIT_CARD;
    else {
      const c = CARDS.find((x) => game.laid[x]);
      if (c) target = tokenSpots[CARDS.indexOf(c)].onTable;
    }
    puppet.lookAt(target.x, target.y - 6);
    puppet.setPose("rest");
    puppet.setExpression(complete(game) ? "content" : laidCount(game) > 0 ? "curious" : anyTried(game) ? "curious" : "neutral");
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
    const fresh = newlyLaid(prev, game);
    const freshTurn = game.limitTurned && !prev.limitTurned;
    if ((fresh || freshTurn) && ctx.audio && ctx.audio.enabled) {
      const tone = toneFor(game);
      if (tone) ctx.audio.play(tone);
    }
    if (fresh) puppet.react("curious");
    if (freshTurn) puppet.react("content");
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const lay = (i) => act({ type: "LAY", card: CARDS[i] }, text.alreadyLaid(text.cards[CARDS[i]]));
  const turnNoop = () => (allLaid(ctx.getState().game) ? text.alreadyLimit : text.limitTooEarly);
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    on(bFirst, "click", () => lay(0)),
    on(bSecond, "click", () => lay(1)),
    on(bThird, "click", () => lay(2)),
    on(bTurn, "click", () => act({ type: "TURN_LIMIT" }, turnNoop())),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bFirst.focus(); }),
  ];

  // ---- drag a card (pointer); buttons above remain the tap / keyboard alternative ----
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
  function endDrag(ev, cancelled) {
    if (dragIdx < 0) return;
    const i = dragIdx;
    dragIdx = -1;
    for (const n of [art.parts[i].gx, art.parts[i].gy]) { if (n.style) { n.style.transition = ""; n.style.transitionDelay = ""; } }
    void dragStart; dragStart = null;
    const zone = ev && !cancelled ? zoneAt(ev) : null;
    if (zone && zone.kind === "table") lay(i);
    else if (ev && !cancelled) { setCaption(text.droppedOff); ctx.announce(text.droppedOff); }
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
  // Forgiving grab: a stage press that lands on no token (e.g. the card is still travelling
  // back after a retry) grabs the nearest card within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < CARDS.length; i++) {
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
      puppet.dispose();
      root.remove();
    },
  };
}
