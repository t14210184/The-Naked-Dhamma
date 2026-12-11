// 畫出界域 view (DOM). Contract: mount(el, ctx) -> { update(state, prev), dispose() }.
// Every action is a real <button>; the view never touches state, it only calls ctx.dispatch.
// One verb: mark a corner post of the plan. Pressing a post button marks it; clicking a post
// on the plan does the same; dragging a post button onto the matching visible post on the
// plan (hit-tested by that post's own bounding box) dispatches exactly the same MARK event.
// The plan is a modern adaptation（現代改編／示意）: not a reconstruction of any historical scene.
import scene, { extras, text } from "../../content/scenes/vinaya-sima.scene.mjs";
import { VINAYA_SIMA_CSS } from "./vinaya-sima.style.mjs";
import { EDGES, POSTS, allMarked, edgeJoined, isMarked, markedCount, outcome, toneFor, triedCount } from "./vinaya-sima.mjs";
import { grainPattern, paperBackground, paperDefs, paperPiece, resolvePalette, shade } from "../view2d/paper.mjs";
import { h } from "../view2d/svg.mjs";

const SVG_W = 320, SVG_H = 240;
const CORNERS = {
  nw: { x: 58, y: 50 },
  ne: { x: 262, y: 50 },
  se: { x: 262, y: 190 },
  sw: { x: 58, y: 190 },
};
const CAP_FREE = "#f7ead0", CAP_MARKED = "#7a4a1c";

const el_ = (doc, tag, attrs, ...kids) => {
  const n = doc.createElement(tag);
  if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
  for (const k of kids.flat()) if (k) n.appendChild(typeof k === "string" ? doc.createTextNode(k) : k);
  return n;
};

const labelOf = (id) => (text.posts && text.posts[id]) || id;
const sourceCaption = (q) =>
  q.witness === "claim" || !q.witness
    ? text.citeClaim(scene.claim, q.field)
    : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;

function buildArt(doc, uid, palette) {
  const svg = h(doc, "svg", { viewBox: `0 0 ${SVG_W} ${SVG_H}`, role: "img", "aria-label": text.stageLabel, preserveAspectRatio: "xMidYMid meet", focusable: "false" });
  const { defs, fiberId } = paperDefs(doc, uid, { seed: 11 });
  const grainId = uid + "-grain";
  defs.appendChild(grainPattern(doc, grainId, 22));
  svg.appendChild(defs);
  const piece = (build, color, o) => paperPiece(doc, build, color, { grainId, ...o });
  const path = (d) => () => h(doc, "path", { d });

  // ground and the simple monastery plan (top view, modern 示意 only: roofs, a path, trees; no figures)
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: SVG_H, fill: shade(palette.ochre, 0.18), filter: `url(#${fiberId})` }));
  svg.appendChild(h(doc, "rect", { x: 0, y: 0, width: SVG_W, height: 26, fill: shade(palette.moss, 0.22), opacity: "0.7" }));
  const inner = piece(path("M58 50 L262 50 L262 190 L58 190 Z"), "#f3e6c8", { shadow: false });
  svg.appendChild(inner);
  const fill = h(doc, "rect", { "data-part": "boundary-fill", x: 58, y: 50, width: 204, height: 140, fill: palette.terracotta, opacity: "0" });
  svg.appendChild(fill);

  // roofs seen from above: two halls inside the frame, none aligned as a claim about any real place
  const roof = (x, y, w, hh, color) => {
    const g = h(doc, "g", { "data-part": "roof" });
    g.appendChild(piece(path(`M${x} ${y} L${x + w} ${y} L${x + w - 7} ${y + hh} L${x + 7} ${y + hh} Z`), color));
    g.appendChild(h(doc, "path", { d: `M${x + w / 2} ${y + 2} L${x + w / 2} ${y + hh - 2}`, stroke: shade(color, -0.35), "stroke-width": "2", "stroke-linecap": "round" }));
    return g;
  };
  svg.appendChild(roof(88, 68, 56, 30, palette.terracotta));
  svg.appendChild(roof(192, 86, 46, 26, palette.moss));
  svg.appendChild(roof(120, 148, 40, 24, shade(palette.terracotta, 0.12)));
  // path from the bottom edge to the middle of the frame
  svg.appendChild(h(doc, "path", { d: "M150 190 L158 128 L172 128 L180 190 Z", fill: shade(palette.ochre, 0.3), opacity: "0.8" }));

  // trees outside the frame, gently swaying (paper-cut 示意)
  for (const [x, y] of [[26, 34], [294, 34], [292, 210], [28, 210]]) {
    const t = h(doc, "g", { class: "vs-sway" });
    t.appendChild(h(doc, "circle", { cx: x, cy: y, r: 12, fill: shade(palette.moss, 0.05) }));
    t.appendChild(h(doc, "circle", { cx: x - 6, cy: y + 5, r: 7, fill: shade(palette.moss, -0.12) }));
    t.appendChild(h(doc, "circle", { cx: x + 6, cy: y + 4, r: 6, fill: shade(palette.moss, 0.18) }));
    svg.appendChild(t);
  }

  // boundary edges between neighbouring corner posts (shown once both ends are marked)
  const edges = {};
  for (const [a, b] of EDGES) {
    const line = h(doc, "line", { class: "vs-edge", "data-edge": `${a}-${b}`, x1: CORNERS[a].x, y1: CORNERS[a].y, x2: CORNERS[b].x, y2: CORNERS[b].y, stroke: shade(palette.terracotta, -0.25), "stroke-width": "4", "stroke-linecap": "round", opacity: "0" });
    edges[`${a}-${b}`] = line;
    svg.appendChild(line);
  }

  // the four visible corner posts themselves: wooden post, stone base, round cap
  const posts = {}, caps = {};
  for (const id of POSTS) {
    const { x, y } = CORNERS[id];
    const g = h(doc, "g", { class: "vs-post", "data-part": `post-${id}`, "data-post": id });
    g.appendChild(h(doc, "ellipse", { cx: x, cy: y + 14, rx: 14, ry: 6, fill: shade(palette.ochre, -0.2) }));
    g.appendChild(h(doc, "rect", { x: x - 5, y: y - 8, width: 10, height: 22, rx: 2, fill: "#8a6844" }));
    const cap = h(doc, "circle", { class: "vs-postcap", cx: x, cy: y - 12, r: 10, fill: CAP_FREE, stroke: shade(palette.terracotta, -0.3), "stroke-width": "2" });
    g.appendChild(cap);
    svg.appendChild(g);
    posts[id] = g;
    caps[id] = cap;
  }
  return { svg, posts, caps, edges, fill };
}

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const win = doc.defaultView;
  const html = doc.documentElement;
  const uid = "vinaya-sima" + (mount.count = (mount.count || 0) + 1);
  const palette = resolvePalette("adult");
  const offs = [];
  const on = (node, type, fn) => { node.addEventListener(type, fn); offs.push(() => node.removeEventListener(type, fn)); };

  // ---- DOM ----
  const root = el_(doc, "div", { class: "vinaya-sima", "data-vinaya-sima": "1", "data-front": "", "data-outcome": "", "data-marked-count": "0", "data-tried-count": "0", "data-all": "0", "data-calm": "0", "data-dragging": "0", "data-drag-over": "" });
  const style = el_(doc, "style", { "data-vinaya-sima-style": "1" });
  style.textContent = VINAYA_SIMA_CSS;
  const tag = el_(doc, "p", { class: "vinaya-sima-tag" }, `${text.tag}　·　${text.modelTag}`);
  const invite = el_(doc, "p", { class: "vinaya-sima-invite" }, scene.invite);
  const stage = el_(doc, "div", { class: "vinaya-sima-stage", style: `background:${paperBackground()}` });
  const art = buildArt(doc, uid, palette);
  stage.appendChild(art.svg);
  const caption = el_(doc, "p", { class: "vinaya-sima-caption", "data-caption": "1" }, text.startCaption);
  const dragHint = el_(doc, "p", { class: "vinaya-sima-note" }, text.dragHint);

  const postButtons = {};
  const acts = [];
  for (const id of POSTS) {
    const b = el_(doc, "button", { type: "button", class: "vinaya-sima-post", "data-act": "mark", "data-post": id, "aria-pressed": "false" }, text.markPost(labelOf(id)));
    postButtons[id] = b;
    acts.push(b);
  }
  const bRetry = el_(doc, "button", { type: "button", "data-act": "retry" }, text.retry);
  const bReset = el_(doc, "button", { type: "button", "data-act": "reset" }, text.reset);
  acts.push(bRetry, bReset);
  const actions = el_(doc, "div", { class: "vinaya-sima-actions", role: "group", "aria-label": `${scene.verbLabel}：${POSTS.map((p) => labelOf(p)).join("、")}` }, ...acts);

  // readout: only once the frame is complete — the statement, then one block per witness, never merged.
  const statementQuote = (scene.claimQuotes || [])[0];
  const statementBlock = statementQuote
    ? el_(doc, "div", { class: "vinaya-sima-statement", "data-statement-block": "1", hidden: "" },
        el_(doc, "h4", null, text.statementHeading),
        el_(doc, "blockquote", { "data-statement-quote": "1" }, statementQuote.snippet,
          el_(doc, "cite", null, sourceCaption({ witness: "claim", field: statementQuote.field }))))
    : null;
  const witnessBlocks = {};
  const witnessNodes = [];
  for (const wid of scene.witnessesShown) {
    const entry = extras.witnessCards[wid];
    const block = el_(doc, "div", { class: "vinaya-sima-witness", "data-witness-block": wid, hidden: "" },
      el_(doc, "h4", null, text.witnessHeading(extras.witnessLabels[wid])),
      el_(doc, "blockquote", { "data-witness-quote": wid }, entry.snippet,
        el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))));
    witnessBlocks[wid] = block;
    witnessNodes.push(block);
  }
  const readoutEmpty = el_(doc, "p", { "data-readout-empty": "1" }, text.readoutEmpty);
  const readout = el_(doc, "section", { class: "vinaya-sima-readout", "aria-label": text.readoutTitle, "data-readout": "1" },
    el_(doc, "h3", null, text.readoutTitle), readoutEmpty,
    ...(statementBlock ? [statementBlock] : []), ...witnessNodes,
    el_(doc, "p", { class: "vinaya-sima-note" }, text.readoutNote));

  const closeHead = el_(doc, "h2", { tabindex: "-1", "data-closing-title": "1" }, text.closingTitle);
  const said = [];
  for (const q of [...scene.quotes, ...(scene.claimQuotes || [])]) {
    said.push(el_(doc, "blockquote", { "data-quote": q.witness || "claim", "data-field": q.field }, q.snippet,
      el_(doc, "cite", null, sourceCaption(q))));
  }
  const bAgain = el_(doc, "button", { type: "button", "data-act": "again" }, text.reset);
  const closing = el_(doc, "section", { class: "vinaya-sima-closing", hidden: "", "data-closing": "1", "aria-labelledby": uid + "-ct" },
    closeHead,
    el_(doc, "h3", null, text.sawHeading), el_(doc, "p", { "data-saw": "1" }, scene.closing.saw),
    el_(doc, "h3", null, text.saidHeading), el_(doc, "p", { class: "vinaya-sima-note" }, text.saidNote), ...said,
    el_(doc, "h3", null, text.diffHeading),
    el_(doc, "p", { "data-differences": "1" }, scene.closing.differences),
    el_(doc, "p", { class: "vinaya-sima-note" }, text.citeClaim(scene.claim, "differences")),
    el_(doc, "h3", null, text.limitsHeading), el_(doc, "p", { "data-limits": "1" }, scene.closing.limits),
    el_(doc, "p", { class: "vinaya-sima-note" }, text.soundNote),
    el_(doc, "p", null, bAgain));
  closeHead.setAttribute("id", uid + "-ct");
  root.append(style, tag, invite, stage, dragHint, caption, actions, readout, closing);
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

  function setCaption(msg) {
    if (caption.textContent !== msg) caption.textContent = msg;
    art.svg.setAttribute("aria-label", `${text.stageLabel}${msg}`);
  }

  function messageFor(prev, game) {
    if (game.front) {
      const sound = ctx.audio && ctx.audio.enabled ? text.sound.mark : "";
      if (allMarked(game)) return text.completeCaption + sound;
      return text.markedCaption(labelOf(game.front)) + sound + text.tryOther;
    }
    if (triedCount(game) === 0) return prev && triedCount(prev) > 0 ? text.resetCaption : text.startCaption;
    return text.retryCaption;
  }

  function render(game) {
    const done = allMarked(game);
    root.setAttribute("data-front", game.front || "");
    root.setAttribute("data-outcome", outcome(game) || "");
    root.setAttribute("data-marked-count", String(markedCount(game)));
    root.setAttribute("data-tried-count", String(triedCount(game)));
    root.setAttribute("data-all", done ? "1" : "0");
    for (const id of POSTS) {
      const marked = isMarked(game, id);
      art.caps[id].setAttribute("fill", marked ? CAP_MARKED : CAP_FREE);
      art.posts[id].setAttribute("data-marked", marked ? "1" : "0");
      postButtons[id].setAttribute("aria-pressed", String(marked));
    }
    for (const [a, b] of EDGES) art.edges[`${a}-${b}`].setAttribute("opacity", edgeJoined(game, a, b) ? "1" : "0");
    art.fill.setAttribute("opacity", done ? "0.16" : "0");
    // Retry stays operable in every state (with no front post it only explains why).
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

  // ---- actions (one tap / Enter / Space on a real button; drag and plan-post clicks dispatch the same) ----
  function act(ev, noop) {
    const before = ctx.getState().game;
    ctx.dispatch(ev);
    if (ctx.getState().game === before && noop) { setCaption(noop); ctx.announce(noop); }
  }
  function markPost(post) {
    act({ type: "MARK", post }, text.alreadyMarked(labelOf(post)));
  }

  let drag = null, dragOffs = [], swallowClick = false;
  // The drop target is the visible post on the plan itself: hit-test its own bounding box.
  const overPost = (post, x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !art.posts[post]) return false;
    const r = art.posts[post].getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const setOver = (post) => {
    root.setAttribute("data-drag-over", post || "");
    for (const id of POSTS) {
      const cap = art.caps[id];
      if (id === post) { cap.setAttribute("stroke", "#0b57d0"); cap.setAttribute("stroke-width", "3.5"); }
      else { cap.setAttribute("stroke", shade(palette.terracotta, -0.3)); cap.setAttribute("stroke-width", "2"); }
    }
  };
  const clearDragVisual = (d) => {
    d.btn.classList.remove("is-dragging");
    // Snap-back must not expand the page: while the .35s transform transition runs after a
    // drop, any residual +x translate (the se post sits right of the se button's resting
    // centre — by ~94px at 320px wide and ~211px at 390px, putting the dragged button's
    // right edge at ~401px in both cases) pushes its rect past innerWidth and inflates
    // document.documentElement.scrollWidth, seen as a horizontal overflow at closing on
    // WebKit when that check runs inside the transition window (the middle-scene fix).
    // If the dragged rect is already outside the viewport horizontally, clear the
    // transform without a transition (forced reflow commits it) and restore the CSS
    // transition for later.
    const r = d.btn.getBoundingClientRect();
    const outside = r.width > 0 && win && (r.right > win.innerWidth || r.left < 0);
    if (outside) d.btn.style.transition = "none";
    d.btn.style.transform = "";
    if (outside) { void d.btn.offsetWidth; d.btn.style.transition = ""; }
    setOver(null);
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
    if (!d.active) return; // a plain tap: the click handler marks the post
    swallowClick = true;
    if (cancelled) return;
    if (overPost(d.post, ev.clientX, ev.clientY)) markPost(d.post);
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
    setOver(overPost(drag.post, ev.clientX, ev.clientY) ? drag.post : null);
  }
  // Move/up are tracked on the window while a drag is live, so the drop is still seen if
  // pointer capture is unavailable or the pointer leaves the button's (lagging) rect mid-drag.
  // Both event families are accepted while a drag is live, whichever won the press: engines
  // differ in whether a mouse drag arrives as pointer events, mouse events, or both (and in
  // their order), so locking the drag to the press's family could ignore every move and leave
  // data-dragging at "0" while lifted (the kalama/mindfulness normal-motion WebKit fix). A
  // second family event for the same physical move just recomputes the same transform/drop;
  // the first up ends the drag and removes these listeners.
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
  function startDrag(post, btn, ev, kind) {
    if (disposed || drag) return;
    swallowClick = false; // a fresh press supersedes any stale drag-up swallow
    drag = { kind, post, btn, id: kind === "pointer" ? ev.pointerId : null, sx: ev.clientX, sy: ev.clientY, active: false };
    if (kind === "pointer") { try { btn.setPointerCapture(ev.pointerId); } catch { /* synthetic events may lack an active pointer */ } }
    attachDragListeners();
  }

  for (const id of POSTS) {
    const btn = postButtons[id];
    on(btn, "click", () => {
      if (swallowClick) { swallowClick = false; return; }
      markPost(id);
    });
    on(btn, "pointerdown", (ev) => { if (ev.button > 0) return; startDrag(id, btn, ev, "pointer"); });
    on(btn, "mousedown", (ev) => { if (ev.button > 0) return; startDrag(id, btn, ev, "mouse"); });
    on(btn, "lostpointercapture", (ev) => {
      if (!drag || drag.kind !== "pointer" || ev.pointerId !== drag.id) return;
      // Capture loss alone is not a release: while a button is still pressed the window
      // move/up tracking above still owns the drag, so a mid-press lostpointercapture
      // (WebKit can fire one without an up) must not cancel a live lift and reset
      // data-dragging to "0". With no button pressed the up was missed; cancel then.
      if (ev.buttons) return;
      endDrag(ev, true);
    });
    // Tapping the visible post on the plan itself marks the same post.
    on(art.posts[id], "click", () => markPost(id));
  }
  on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry));
  on(bReset, "click", () => act({ type: "RESET" }, text.resetCaption));
  on(bAgain, "click", () => {
    act({ type: "RESET" }, text.resetCaption);
    postButtons[POSTS[0]].focus();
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
