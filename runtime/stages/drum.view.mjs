// 古鼓工坊 view (DOM). The view never mutates state: it renders the store state and calls
// ctx.dispatch. Motion (squash, chips, snap-in, crack growth) is skipped when ctx.reducedMotion.
// Every sound has a caption; the caption is the shared live line (ctx.announce).
// Strike feedback: the click task only adds the squash class (no layout reads, so the first
// frame is not paying forced style/layout passes over the big SVG); ripple, shake, chips,
// the patcher reaction, the caption announcement and the sound are deferred past that frame.
import { initialGame, toneFor, audioSpec, patchSpec, MAX_PATCHES } from "./drum.mjs";
import { drumSvg, backdropSvg, patcherSvg, applyGame, look, SLOTS, W, H } from "./drum.art.mjs";
import { EARTH, PAPER, shade, mix, createParallax } from "../view2d/paper.mjs";
import {
  NAME, inviteKey, statusFor, origLabel, origPercent, strikeCaption, patchCaption, switchCaption,
  NEED_CRACK, RESET_CAPTION, START_CAPTION,
} from "./drum.text.mjs";
import { bindAction, pressFeedback } from "../core/input.mjs";

const DRUM_ART_CSS = `
.drum-ui .stage{background:${mix(PAPER.cream, EARTH.ochre, 0.16)}}
.drum-ui .pfly{margin:-19px 0 0 -17px;z-index:1;box-shadow:0 0 0 2px ${PAPER.edge},1.5px 2px 0 ${PAPER.shadow}}
.drum-ui .pfly.peg{width:30px;height:38px;border-radius:4px;background:${mix(EARTH.straw, PAPER.cream, 0.35)};border:2px solid ${shade(EARTH.ochre, -0.45)}}
.drum-ui .pfly.hide{width:38px;height:44px;border-radius:50%;background:${mix(PAPER.cream, EARTH.straw, 0.25)};border:2px solid ${shade(EARTH.terracotta, -0.35)}}
.drum-ui .chip{background:${mix(EARTH.straw, EARTH.ochre, 0.45)};border-color:${PAPER.ink}}
.drum-ui .sw-peg{background:${mix(EARTH.straw, PAPER.cream, 0.35)}}
.drum-ui .sw-hide{background:${mix(PAPER.cream, EARTH.straw, 0.25)}}
.drum-ui .tool[data-selected="true"]{background:var(--note);color:var(--ink);border-width:3px}
.drum-ui .p-leg{fill:transparent}
.drum-ui .p-apron{fill:${shade(EARTH.ochre, -0.2)}}
.drum-ui .p-strap{stroke:${shade(EARTH.ochre, -0.42)}}
.drum-ui .p-sleeve{stroke:${mix(PAPER.cream, EARTH.straw, 0.4)}}
.drum-ui .p-mallet{fill:${shade(EARTH.ochre, -0.35)}}
.drum-ui .p-band{stroke:${EARTH.terracotta}}
.drum-ui .p-eye{fill:${PAPER.ink}}
.drum-ui .p-mouth{stroke:${shade(EARTH.terracotta, -0.35)}}
.drum-ui[data-calm="1"] *,.drum-ui[data-calm="1"] *::before,.drum-ui[data-calm="1"] *::after{animation:none!important;transition:none!important}
`;

// Fixed particle table: same strike, same chips (no randomness anywhere in this product).
const CHIPS = [[-34, -26, -40], [28, -34, 55], [-18, -44, -20], [38, -18, 80], [-44, -10, -70], [14, -38, 30]];

// Keyframes mirror assets/v2/drum/drum.css (@keyframes squash/ripple/shake) so WAAPI can
// replay them on every strike without a forced layout; the CSS classes are still added.
const SQUASH_FRAMES = [
  { transform: "scale(1,1)" },
  { transform: "scale(1.06,.9)", offset: 0.25 },
  { transform: "scale(.98,1.03)", offset: 0.6 },
  { transform: "scale(1,1)" },
];
const RIPPLE_FRAMES = [
  { opacity: 0.9, transform: "scale(.5)" },
  { opacity: 0, transform: "scale(1.5)" },
];
const SHAKE_FRAMES = [
  { transform: "translateX(0px)" },
  { transform: "translateX(-2px)", offset: 0.25 },
  { transform: "translateX(2px)", offset: 0.75 },
  { transform: "translateX(0px)" },
];

/** Run fn after the next frame: scheduleFrame fires before paint, scheduleTask runs as a
 *  following task (after that paint). fn is skipped if isDisposed() at any step, so work
 *  scheduled before scope/view teardown never touches the DOM afterwards. */
export function afterFirstFrame(scheduleFrame, scheduleTask, isDisposed, fn) {
  if (isDisposed()) return;
  scheduleFrame(() => {
    if (isDisposed()) return;
    scheduleTask(() => { if (!isDisposed()) fn(); });
  });
}

const h = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

// This scene plays sound (always captioned), so the shell shows the sound toggle.
export const usesAudio = true;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const { scope } = ctx;
  const scene = ctx.scene;
  if (!scene || !scene.invite || !scene.closing) throw new Error("drum view needs the scene data (nd-scene)");

  const root = h(doc, "div", "drum-ui");
  root.innerHTML = `<h2 class="sr-only">動手玩：敲、補、再敲</h2>
<p class="invite" aria-live="polite" data-role="invite"></p>
<div class="stage" data-role="stage">${backdropSvg()}${drumSvg(initialGame(), { p: "live" })}<span class="hint-ring"></span><div class="fx" data-role="fx"></div>
<button type="button" class="hit hit-strike" data-role="strike" aria-label="敲鼓"></button>
${SLOTS.map(([x, y], s) => `<button type="button" class="hit hit-crack" data-role="crack" data-slot="${s}" aria-label="用選好的材料補這道裂縫" hidden style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%"></button>`).join("")}
</div>
<div class="orig"><span data-role="orig-label"></span><div class="bar" role="img" data-role="orig-bar"><div class="fill" data-role="orig-fill"></div></div></div>
<p class="status" data-role="status"></p>
<div class="bench">
<figure>${patcherSvg()}<figcaption>修鼓的人（現代設計）</figcaption></figure>
<div class="bench-main">
<div class="tray-wrap" data-role="tray-wrap" hidden><p class="tray-hint" id="drum-tray-hint">選一種材料來補：</p>
<div class="tray" role="group" aria-labelledby="drum-tray-hint">
<button type="button" class="tool" data-variant="peg"><span class="sw sw-peg" aria-hidden="true"></span>木楔</button>
<button type="button" class="tool" data-variant="hide"><span class="sw sw-hide" aria-hidden="true"></span>牛皮</button>
</div></div>
<div class="bench-row"><button type="button" data-role="reset">重來</button></div>
</div></div>
<p class="small">現代改編／示意：鼓圖是藝術重建，不是出土實物或古畫的複製；裂縫、補丁次數、動作與聲音都是模型設定；聲音預設關閉，開啟後是${"現代示意，非古代鼓聲重建"}。</p>
<section class="closing" data-role="closing" hidden aria-labelledby="drum-closing-h">
<h2 id="drum-closing-h" tabindex="-1">修補到了盡頭</h2>
<div class="bench-row"><button type="button" data-role="try-other"></button><button type="button" data-role="again">重來一次</button></div>
<div class="cols" data-role="cols"></div>
</section>`;
  const artStyle = h(doc, "style", "", DRUM_ART_CSS);
  artStyle.setAttribute("data-drum-art-style", "1");
  root.prepend(artStyle);
  el.appendChild(root);
  const q = (r) => root.querySelector(`[data-role="${r}"]`);
  const qa = (r) => [...root.querySelectorAll(`[data-role="${r}"]`)];
  const ui = {
    invite: q("invite"), stage: q("stage"), bg: root.querySelector("svg.scene-bg"), svg: root.querySelector("svg.drum-art"), main: root.querySelector(".drum-main"),
    ripple: root.querySelector(".ripple"), fx: q("fx"), strike: q("strike"), cracks: qa("crack"),
    origLabel: q("orig-label"), origBar: q("orig-bar"), origFill: q("orig-fill"), status: q("status"),
    tray: q("tray-wrap"), tools: [...root.querySelectorAll(".tool")], reset: q("reset"),
    closing: q("closing"), closingH: root.querySelector("#drum-closing-h"), tryOther: q("try-other"), again: q("again"), cols: q("cols"),
    patcher: root.querySelector("svg.patcher"),
  };

  // ---- comfort / reduced-motion + paper parallax ----
  const html = doc.documentElement;
  const win = doc.defaultView;
  const mq = win && typeof win.matchMedia === "function" ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isCalm = () => !!(
    ctx.reducedMotion ||
    (ctx.comfort && ctx.comfort.on) ||
    html.classList.contains("comfort") ||
    (mq && mq.matches)
  );
  const bgLayers = [
    { el: ui.bg && ui.bg.querySelector('[data-layer="wall"]'), depth: 0.2 },
    { el: ui.bg && ui.bg.querySelector('[data-layer="tools"]'), depth: 0.4 },
    { el: ui.bg && ui.bg.querySelector('[data-layer="floor"]'), depth: 0.6 },
    { el: ui.bg && ui.bg.querySelector('[data-layer="bench"]'), depth: 0.85 },
  ].filter((x) => x.el);
  const parallax = ui.bg && bgLayers.length
    ? createParallax(ui.bg, bgLayers, { maxShift: 5, reducedMotion: isCalm() })
    : null;
  const syncCalm = () => {
    const calm = isCalm();
    root.setAttribute("data-calm", calm ? "1" : "0");
    if (parallax) parallax.setReducedMotion(calm);
  };
  syncCalm();
  if (ctx.comfort && typeof ctx.comfort.subscribe === "function") scope.add(ctx.comfort.subscribe(syncCalm));
  if (mq && typeof mq.addEventListener === "function") scope.on(mq, "change", syncCalm);
  if (win && typeof win.MutationObserver === "function") {
    const mo = new win.MutationObserver(syncCalm);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    scope.add(() => mo.disconnect());
  }
  if (parallax) scope.add(() => parallax.dispose());
  const anims = new Set();
  let disposed = false;
  let reactSeq = 0; // bumped by every reacted event; a deferred strike caption/sound only plays if still latest
  let pendingPrefix = "";
  let lastInvite = null;
  const setText = (n, t) => { if (n.textContent !== t) n.textContent = t; };

  // ---- input: every action is a real <button> ----
  bindAction(scope, ui.strike, () => ctx.dispatch({ type: "STRIKE" }));
  pressFeedback(scope, ui.strike, root);
  for (const b of ui.cracks) bindAction(scope, b, () => ctx.dispatch({ type: "PATCH" }));
  for (const b of ui.tools) {
    bindAction(scope, b, () => {
      const v = b.dataset.variant;
      const g = ctx.getState().game;
      if (g.phase === "intact") { ctx.announce(NEED_CRACK); return; }
      if (g.variant !== v) {
        pendingPrefix = switchCaption(g.variant, { variant: v });
        ctx.dispatch({ type: "SWITCH_VARIANT", variant: v });
      }
      ctx.dispatch({ type: "PATCH" });
      pendingPrefix = "";
    });
  }
  bindAction(scope, ui.reset, () => ctx.dispatch({ type: "RESET" }));
  bindAction(scope, ui.again, () => ctx.dispatch({ type: "RESET" }));
  bindAction(scope, ui.tryOther, () => {
    const g = ctx.getState().game;
    const other = g.variant === "peg" ? "hide" : "peg";
    pendingPrefix = switchCaption(g.variant, { variant: other });
    ctx.dispatch({ type: "SWITCH_VARIANT", variant: other });
    ctx.announce(pendingPrefix);
    pendingPrefix = "";
  });
  scope.on(ui.patcher, "animationend", () => ui.patcher.classList.remove("react-strike", "react-patch"));

  // ---- motion (never when reduced motion / comfort) ----
  const anim = (node, frames, opts) => {
    if (typeof node.animate !== "function") return null;
    const a = node.animate(frames, opts);
    anims.add(a);
    const done = () => { anims.delete(a); };
    a.onfinish = done; a.oncancel = done;
    return a;
  };
  const restartClass = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };
  const stageBox = () => ui.stage.getBoundingClientRect();

  // Secondary strike work runs after the first frame paints. MessageChannel posts a task
  // right behind the frame task (no clock delay); scope.timeout(…, 0) is the fallback.
  // Pending frames/timeouts are cancelled by scope disposal; the disposed guards in
  // afterFirstFrame cover the queued-task case.
  const scheduleTask = (task) => {
    if (typeof MessageChannel === "function") {
      try {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => {
          ch.port1.onmessage = null;
          try { ch.port1.close(); } catch { /* ignore */ }
          try { ch.port2.close(); } catch { /* ignore */ }
          task();
        };
        ch.port2.postMessage(0);
        return;
      } catch { /* fall back to a zero-delay task through the scope */ }
    }
    scope.timeout(task, 0);
  };
  const scheduleFrame = (cb) => {
    if (typeof requestAnimationFrame === "function") scope.frame(cb);
    else scope.timeout(cb, 0);
  };
  const deferAfterFirstFrame = (fn) => afterFirstFrame(scheduleFrame, scheduleTask, () => disposed || scope.disposed, fn);
  function chips(xPct, yPct, n) {
    for (let i = 0; i < Math.min(n, CHIPS.length); i++) {
      const [dx, dy, rot] = CHIPS[i];
      const c = h(doc, "i", "chip");
      // Percentage of .fx (which fills the stage): same spot, no layout read needed.
      c.style.left = `${xPct}%`;
      c.style.top = `${yPct}%`;
      ui.fx.appendChild(c);
      const a = anim(c, [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx * 1.35}px,${dy + 46}px) rotate(${rot * 2}deg)`, opacity: 0 },
      ], { duration: 520, easing: "ease-out" });
      if (a) { a.addEventListener("finish", () => c.remove(), { once: true }); a.addEventListener("cancel", () => c.remove(), { once: true }); } else c.remove();
    }
  }
  // First-frame path, same task as the click: only mark the squash. No layout reads, so
  // the browser does not pay a forced style/layout pass over the big SVG before first paint.
  // WAAPI replays the squash on every strike even while the CSS animation is still running
  // (classList.add alone cannot restart it); the class stays as the synchronous marker and
  // is dropped on animationend below so later strikes can also replay via CSS.
  function strikeFxSync() {
    ui.main.classList.add("squash");
    anim(ui.main, SQUASH_FRAMES, { duration: 240, easing: "cubic-bezier(.2,.9,.3,1.3)" });
  }
  // Secondary feedback, deferred past the first frame: ripple, shake, chips, patcher.
  // Class adds plus WAAPI replays; no forced style/layout reads anywhere here.
  function strikeFx(g) {
    ui.ripple.classList.add("go");
    anim(ui.ripple, RIPPLE_FRAMES, { duration: 500, easing: "ease-out" });
    if (g.phase !== "intact") {
      ui.stage.classList.add("shake");
      anim(ui.stage, SHAKE_FRAMES, { duration: 220, easing: "linear" });
      chips(50, 30, g.hits > 0 ? 4 : 6);
    }
    ui.patcher.classList.remove("react-strike");
    ui.patcher.classList.add("react-strike");
  }
  // Transient CSS classes: drop each when its animation ends (guarded by animationName so
  // bubbled events from descendants cannot clear the wrong class).
  scope.on(ui.main, "animationend", (e) => { if (e.animationName === "squash") ui.main.classList.remove("squash"); });
  scope.on(ui.ripple, "animationend", (e) => { if (e.animationName === "ripple") ui.ripple.classList.remove("go"); });
  scope.on(ui.stage, "animationend", (e) => { if (e.target === ui.stage && e.animationName === "shake") ui.stage.classList.remove("shake"); });
  function patchFx(g) {
    const slot = Math.max(0, g.patches - 1);
    const [sx, sy] = SLOTS[slot];
    const box = stageBox();
    const tx = (sx / W) * box.width, ty = (sy / H) * box.height;
    const fly = h(doc, "i", `chip pfly ${g.variant}`);
    fly.style.left = `${tx}px`;
    fly.style.top = `${ty}px`;
    ui.fx.appendChild(fly);
    const from = `translate(${box.width / 2 - tx}px,${box.height + 30 - ty}px)`;
    const a = anim(fly, [
      { transform: `${from} rotate(-35deg) scale(1.2)`, opacity: 0.95 },
      { transform: "translate(0,0) rotate(8deg) scale(.92)", opacity: 1, offset: 0.7 },
      { transform: "translate(0,0) rotate(-3deg) scale(1.12)", opacity: 1, offset: 0.86 },
      { transform: "translate(0,0) rotate(0) scale(1)", opacity: 0 },
    ], { duration: 420, easing: "cubic-bezier(.3,.8,.4,1)" });
    if (a) a.addEventListener("finish", () => { fly.remove(); chips((sx / W) * 100, (sy / H) * 100, 5); }, { once: true });
    else fly.remove();
    if (a) a.addEventListener("cancel", () => fly.remove(), { once: true });
    const mark = ui.svg.querySelector(`.mark[data-slot="${slot}"]`);
    if (mark) restartClass(mark, "snap");
    ui.patcher.classList.remove("react-patch"); void ui.patcher.getBoundingClientRect(); ui.patcher.classList.add("react-patch");
  }

  // ---- closing: three columns ----
  function fillClosing(g) {
    const v = g.variant;
    const line = (scene.lines || []).find((l) => l.id === v);
    const wit = line && scene.witnesses[line.witness];
    const c1 = h(doc, "div", "col");
    c1.append(h(doc, "h3", "", "你看到的"), h(doc, "p", "small", "現代改編／示意"),
      h(doc, "p", "", (scene.closing.sawByLine && scene.closing.sawByLine[v]) || scene.closing.saw));
    const c2 = h(doc, "div", "col");
    c2.append(h(doc, "h3", "", "經文說的"), h(doc, "p", "", scene.claim.statement));
    const claimId = typeof scene.claim === "string" ? scene.claim : scene.claim && scene.claim.id;
    for (const qt of scene.quotes.filter((x) => x.line === v || x.line === "both")) {
      const bq = h(doc, "blockquote", "reg");
      bq.append(h(doc, "p", "", qt.snippet));
      const isClaim = qt.witness === "claim";
      const src = isClaim ? null : scene.witnesses[qt.witness];
      const identity = isClaim ? (claimId ? `｜命題 ${claimId}` : "") : `｜證據 ${qt.witness}`;
      const field = qt.field ? `｜登錄欄位：${qt.field}` : "";
      const from = src ? `${src.title}｜${src.locator}` : "命題說明（登錄）";
      bq.append(h(doc, "footer", "", `登錄摘要，不是經文原句${identity}${field}｜出處：${from}`));
      c2.append(bq);
    }
    if (wit) {
      const a = h(doc, "a", "btn", "開啟原典（外部網站）");
      a.href = wit.url; a.rel = "noopener"; a.lang = "en";
      c2.append(a);
    }
    const c3 = h(doc, "div", "col");
    c3.append(h(doc, "h3", "", "模型的限制"), h(doc, "p", "", scene.closing.limits), h(doc, "p", "", scene.claim.limitations));
    ui.cols.replaceChildren(c1, c2, c3);
    ui.tryOther.textContent = `試${NAME[v === "peg" ? "hide" : "peg"]}線`;
  }

  // ---- render ----
  function render(s, prev) {
    const g = s.game;
    const l = applyGame(ui.svg, g);
    root.dataset.phase = g.phase; root.dataset.variant = g.variant || ""; root.dataset.patches = String(g.patches); root.dataset.strikes = String(g.strikes);
    const key = inviteKey(g);
    const text = key ? scene.invite[key] || "" : "";
    ui.invite.hidden = !key;
    if (text !== lastInvite) { lastInvite = text; ui.invite.textContent = text; }
    ui.cracks.forEach((b) => { b.hidden = !(g.variant && l.crackSlot === +b.dataset.slot); });
    ui.tools.forEach((b) => { b.dataset.selected = String(g.variant === b.dataset.variant); });
    ui.tray.hidden = g.phase === "intact" || g.phase === "ended";
    ui.origFill.style.width = `${origPercent(g)}%`;
    const ol = origLabel(g);
    setText(ui.origLabel, ol);
    ui.origBar.setAttribute("aria-label", ol);
    setText(ui.status, statusFor(g));
    const ended = g.phase === "ended";
    if (ended && ui.closing.hidden) { fillClosing(g); ui.closing.hidden = false; ui.closingH.focus(); }
    else if (!ended && !ui.closing.hidden) {
      ui.closing.hidden = true;
      const next = !ui.tray.hidden ? ui.tools.find((b) => b.dataset.variant === g.variant) || ui.tools[0] : ui.strike;
      next.focus();
    } else if (ended) fillClosing(g);
  }

  function react(s, prev) {
    if (s.history.length === prev.history.length) return; // reading / sources events: nothing to do
    const ev = s.history[s.history.length - 1];
    const g = s.game, pg = prev.game;
    const motion = !isCalm();
    reactSeq++; // any newer event supersedes a pending deferred strike caption/sound
    switch (ev.type) {
      case "STRIKE": {
        const seq = reactSeq;
        // Pure values are computed now (cheap, no DOM); announcing/playing/scheduling the
        // sound node work waits until after the first frame. Under reduced motion the
        // deferred fx stays off exactly as before; caption/sound still arrive next task.
        const caption = strikeCaption(pg, g, ctx.audio.enabled);
        const spec = audioSpec(toneFor(g), g.strikes);
        if (motion) strikeFxSync();
        deferAfterFirstFrame(() => {
          if (seq === reactSeq) {
            ctx.announce(caption);
            ctx.audio.play(spec);
          }
          if (motion) strikeFx(g);
        });
        break;
      }
      case "PATCH": {
        ctx.announce(`${pendingPrefix}${patchCaption(g)}`);
        ctx.audio.play(patchSpec(g.variant));
        if (motion) patchFx(g);
        break;
      }
      case "RESET": ctx.announce(RESET_CAPTION); break;
      default: break; // SWITCH_VARIANT is announced together with the patch that follows it
    }
  }

  render(ctx.getState(), ctx.getState());
  ctx.announce(START_CAPTION);

  return {
    update(s, prev) { render(s, prev); if (prev && prev !== s) react(s, prev); },
    dispose() {
      disposed = true; // pending deferred work (frame/task) checks this and stands down
      for (const a of [...anims]) { try { a.cancel(); } catch { /* ignore */ } }
      anims.clear();
      root.remove();
    },
  };
}
