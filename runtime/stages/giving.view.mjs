// 分給大家 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button> (tap / Enter / Space); tray portions can also be dragged to a
// person or to the own bowl, but the buttons always do the same thing. The view never touches state.
// The scene is a modern paper-cut illustration (現代改編／示意): not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/giving.scene.mjs";
import { GIVING_CSS } from "./giving.style.mjs";
import { RECIPIENTS, allGiven, bothTried, givenCount, outcome, toneFor } from "./giving.mjs";
import { PEOPLE_X, SVG_H, SVG_W, buildBackdrop, buildStageArt } from "./giving.art.mjs";
import { createPuppet } from "../view2d/puppet.mjs";
import { createParallax, paperBackground, resolvePalette } from "../view2d/paper.mjs";
import { put } from "../view2d/svg.mjs";
import { hashSeed } from "../view2d/rng.mjs";
const tokenSpots = RECIPIENTS.map((r, i) => ({
  home: { x: 176 + i * 18, y: 204 - (i === 1 ? 4 : 0) },
  given: { x: PEOPLE_X[r], y: 170 },
  hoard: { x: 260 + i * 11, y: 204 - (i === 1 ? 4 : 0) },
}));
const TRAY = { x: 194, y: 210 };
const OWN_BOWL = { x: 272, y: 208 };

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "giving" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");

  // ---- DOM ----
  const root = el_(doc, "div", { class: "giving", "data-giving": "1", "data-mode": "", "data-outcome": "", "data-both": "0", "data-all": "0", "data-given-first": "0", "data-given-second": "0", "data-given-third": "0", "data-calm": "0", "data-comfort": "0" });
  const style = el_(doc, "style", { "data-giving-style": "1" });
  style.textContent = GIVING_CSS;
  const tag = el_(doc, "p", { class: "giving-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "giving-invite" }, scene.invite);
  const dragHint = el_(doc, "p", { class: "giving-note" }, text.dragHint);
  const stage = el_(doc, "div", { class: "giving-stage", style: `background:${paperBackground()}` });
  const artBg = buildBackdrop(doc, uid);
  const art = buildStageArt(doc, uid, palette, text.stageLabel);
  stage.append(artBg, art.svg);
  const caption = el_(doc, "p", { class: "giving-caption", "data-caption": "1" }, text.startCaption);
  const mk = (act, label, cls) => el_(doc, "button", { type: "button", class: cls || "giving-act", "data-act": act }, label);
  const bFirst = mk("give-first", text.giveFirst, "giving-give");
  const bSecond = mk("give-second", text.giveSecond, "giving-give");
  const bThird = mk("give-third", text.giveThird, "giving-give");
  const bHoard = mk("hoard", text.hoard, "giving-give");
  const bRetry = mk("retry", text.retry);
  const bReset = mk("reset", text.reset);
  const giveButtons = { first: bFirst, second: bSecond, third: bThird };
  for (const b of [bFirst, bSecond, bThird, bHoard]) b.setAttribute("aria-pressed", "false");
  const actions = el_(doc, "div", { class: "giving-actions", role: "group", "aria-label": `${scene.verbLabel}：${text.giveFirst}、${text.giveSecond}、${text.giveThird}、${text.hoard}` }, bFirst, bSecond, bThird, bHoard, bRetry, bReset);

  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readoutList = el_(doc, "ul", { "data-readout-list": "1" });
  const readoutAll = el_(doc, "p", { "data-readout-all": "1" }, text.readoutAll);
  const readoutBoth = el_(doc, "p", { "data-readout-both": "1" }, text.readoutBoth);
  const readout = el_(doc, "section", { class: "giving-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty, readoutList, readoutAll, readoutBoth,
    el_(doc, "p", { class: "giving-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of scene.quotes) said.push(el_(doc, "blockquote", { "data-quote": q.witness }, q.snippet,
    el_(doc, "cite", null, `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`)));
  const bAgain = mk("again", text.reset);
  const closing = el_(doc, "section", { class: "giving-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "giving-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "giving-note" }, text.soundNote),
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

  const puppet = createPuppet(art.svg, { kind: "adult", palette: {}, scale: 1.05, x: 100, y: 210, seed: hashSeed("giving"), reducedMotion: calm(), doc });
  art.svg.appendChild(art.tokens); // portions in flight are drawn above the person
  const bgLayers = [
    { el: artBg.querySelector('[data-layer="sky-hills"]'), depth: 0.16 },
    { el: artBg.querySelector('[data-layer="shelter"]'), depth: 0.28 },
    { el: artBg.querySelector('[data-layer="far-yard"]'), depth: 0.42 },
    { el: artBg.querySelector('[data-layer="earth-ground"]'), depth: 0.55 },
    { el: art.far, depth: 0.3 },
    { el: art.mid, depth: 0.6 },
  ].filter((x) => x.el);
  const parallax = createParallax(stage, bgLayers, { maxShift: 5, reducedMotion: calm() });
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
  let dragIdx = -1;
  const currentSpots = tokenSpots.map((s) => ({ ...s.home }));

  function targetSpot(i, game) {
    if (game.gifted[RECIPIENTS[i]]) return tokenSpots[i].given;
    if (game.mode === "hoarding") return tokenSpots[i].hoard;
    return tokenSpots[i].home;
  }

  function placeTokens(game) {
    for (let i = 0; i < RECIPIENTS.length; i++) {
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
    for (const r of RECIPIENTS) {
      if (!game.gifted[r]) continue;
      rows.push(el_(doc, "li", { "data-row": r }, text.readoutRow(text.people[r])));
    }
    if (game.mode === "hoarding") rows.push(el_(doc, "li", { "data-row": "own" }, text.readoutOwn));
    readoutList.replaceChildren(...rows);
    readoutEmpty.hidden = rows.length > 0;
    readoutList.hidden = rows.length === 0;
    readoutAll.hidden = !allGiven(game);
    readoutBoth.hidden = !bothTried(game);
  }

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function newlyGifted(prev, game) {
    if (!prev) return null;
    for (const r of RECIPIENTS) if (game.gifted[r] && !prev.gifted[r]) return r;
    return null;
  }

  function messageFor(prev, game) {
    if (game.mode === "sharing") {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.give : "";
      const name = newlyGifted(prev, game);
      const base = name ? text.givenCaption(text.people[name]) : text.givenCaption(text.people[RECIPIENTS.find((r) => game.gifted[r])]);
      return base + sound + (allGiven(game) ? text.allGivenCaption : bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (game.mode === "hoarding") {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.hoard : "";
      return text.hoardCaption + sound + (bothTried(game) ? text.bothCaption : text.tryOther);
    }
    if (!game.tried.sharing && !game.tried.hoarding) return prev && (prev.tried.sharing || prev.tried.hoarding) ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    root.setAttribute("data-mode", game.mode || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-both", bothTried(game) ? "1" : "0");
    root.setAttribute("data-all", allGiven(game) ? "1" : "0");
    for (const r of RECIPIENTS) {
      root.setAttribute(`data-given-${r}`, game.gifted[r] ? "1" : "0");
      giveButtons[r].setAttribute("aria-pressed", String(game.gifted[r]));
    }
    bHoard.setAttribute("aria-pressed", String(game.mode === "hoarding"));
    bRetry.setAttribute("aria-disabled", String(game.mode === null));
    placeTokens(game);
    // the person: looks at who just received, at the own bowl when hoarding, else at the tray
    let target = TRAY;
    if (game.mode === "hoarding") target = OWN_BOWL;
    else if (game.mode === "sharing") {
      const r = RECIPIENTS.find((x) => game.gifted[x]);
      if (r) target = tokenSpots[RECIPIENTS.indexOf(r)].given;
    }
    puppet.lookAt(target.x, target.y - 6);
    puppet.setPose("rest");
    puppet.setExpression(game.mode === "sharing" ? "content" : game.mode === "hoarding" ? "curious" : game.tried.sharing || game.tried.hoarding ? "curious" : "neutral");
    renderReadout(game);
    const both = bothTried(game);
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
    if (game.mode && game.mode !== prev.mode) {
      const tone = toneFor(game);
      if (tone && ctx.audio && ctx.audio.enabled) ctx.audio.play(tone);
    }
    if (newlyGifted(prev, game)) puppet.react("content");
    if (closingJustShown) closeHead.focus();
  }

  // ---- actions (one tap / Enter / Space on a real button; drag does the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  const give = (r) => act({ type: "HAND_OUT", to: r }, text.alreadyGiven(text.people[r]));
  const hoardNoop = () => (givenCount(ctx.getState().game) > 0 ? text.hoardAfterGiven : text.alreadyHoard);
  const on = (node, evName, fn) => { node.addEventListener(evName, fn); return () => node.removeEventListener(evName, fn); };
  const offs = [
    on(bFirst, "click", () => give("first")),
    on(bSecond, "click", () => give("second")),
    on(bThird, "click", () => give("third")),
    on(bHoard, "click", () => act({ type: "HOARD" }, hoardNoop())),
    on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
    on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption)),
    on(bAgain, "click", () => { act({ type: "RESET" }, text.resetCaption); bFirst.focus(); }),
  ];

  // ---- drag a portion (pointer); buttons above remain the tap / keyboard alternative ----
  function svgPoint(ev) {
    const r = art.svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((ev.clientX - r.left) * SVG_W) / r.width, y: ((ev.clientY - r.top) * SVG_H) / r.height };
  }
  // Drop target is the visible mat / own bowl itself: hit-test the pointer (client coords)
  // against each element's own bounding box, so letterboxing, scaling and parallax shifts
  // cannot move the target away from what is on screen. Dropping elsewhere is a no-op.
  function zoneAt(ev) {
    if (!ev || typeof ev.clientX !== "number" || typeof ev.clientY !== "number") return null;
    const inside = (elx) => {
      if (!elx) return false;
      const b = elx.getBoundingClientRect();
      return !!b.width && !!b.height && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
    };
    for (const r of RECIPIENTS) if (inside(art.mats[r])) return { kind: "give", to: r };
    if (inside(art.bowl)) return { kind: "hoard" };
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
    if (zone && zone.kind === "give") give(zone.to);
    else if (zone && zone.kind === "hoard") act({ type: "HOARD" }, hoardNoop());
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
  // Forgiving grab: a stage press that lands on no token (e.g. the portion is still travelling
  // back after a retry) grabs the nearest portion within reach instead of missing it entirely.
  offs.push(on(art.svg, "pointerdown", (ev) => {
    if (disposed || dragIdx >= 0) return;
    const p = svgPoint(ev);
    if (!p) return;
    let best = -1, bestD = 30;
    for (let i = 0; i < RECIPIENTS.length; i++) {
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
      if (unsubComfort) unsubComfort();
      if (mo) mo.disconnect();
      parallax.dispose();
      puppet.dispose();
      root.remove();
    },
  };
}
