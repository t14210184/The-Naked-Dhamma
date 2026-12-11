// R11 stage view "raft": mount(el, ctx) -> { update(state, prev), dispose() }.
// The view never mutates state; it only calls ctx.dispatch. No timers, no rAF, no global listeners:
// all motion is CSS (transitions/keyframes) and the only listeners live on nodes that dispose() removes.
import { PIECES, LASHINGS, STROKES, limbFor, raftReady, allGathered, toneFor } from "./raft.mjs";
import { sceneSvg, layoutFor, hitPct, slotY, pitchFor, BED, BAR_H } from "./raft.art.mjs";
import { BUTTONS, GROUPS, ARIA, captionFor, sawFor, itemName } from "./raft.text.mjs";
import scene from "../../content/scenes/raft.scene.mjs";
// This view plays procedural sound (ctx.audio.play), so the toolbar must offer the sound toggle.
export const usesAudio = true;

const SUMMARY = "登錄摘要，不是經文原句";
// ctx.comfort may be a boolean or a lifecycle object {on: bool}; an object means !!on.
export const normaliseComfort = v => (v && typeof v === "object" ? !!v.on : !!v);
export const LOCATOR_PENDING = "段落定位待核";
export const locatorOrPending = loc => (loc ? String(loc) : LOCATOR_PENDING);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const gameOf = s => (s && s.game ? s.game : s) || null;
const quote = role => scene.quotes.find(q => q.role === role);
const card = id => scene.witnessCards.find(c => c.id === id);

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const html = doc.documentElement;

  // Keep the static (no-JS) content until our DOM is complete; dispose() puts it back.
  const stash = doc.createDocumentFragment();
  const root = doc.createElement("div");
  root.className = "raft-root";
  root.setAttribute("data-raft", "");
  const comfortOn = () => normaliseComfort(ctx.comfort) || html.classList.contains("comfort");
  if (comfortOn()) root.classList.add("raft-comfort");
  if (ctx.reducedMotion) root.classList.add("raft-reduced");

  const link = doc.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("../../assets/v2/raft/raft.css", import.meta.url).href;
  link.setAttribute("data-raft-css", "");
  const styled = () => root.classList.add("is-styled");
  link.addEventListener("load", styled);
  link.addEventListener("error", styled);
  // Comfort from ctx (boolean or {on}) must enlarge controls and stop motion even
  // without the html.comfort class, so it cannot rely on the external stylesheet alone.
  const comfortStyle = doc.createElement("style");
  comfortStyle.setAttribute("data-raft-comfort-css", "");
  comfortStyle.textContent = `
.raft-root.raft-comfort,.raft-root.raft-comfort *{font-size:28px!important;line-height:1.55!important}
.raft-root.raft-comfort .raft-svg *{font-size:inherit!important}
.raft-root.raft-comfort,.raft-root.raft-comfort *,.raft-root.raft-comfort *::before,.raft-root.raft-comfort *::after{animation:none!important;transition:none!important}
.raft-root.raft-comfort{max-width:640px}
.raft-root.raft-comfort .raft-btn{min-height:56px;min-width:56px;padding:10px 20px}
.raft-root.raft-comfort .raft-hit{width:64px;height:56px;min-width:56px;min-height:56px}
.raft-root.raft-comfort .raft-chips li{padding:4px 12px}
.raft-root.raft-comfort .raft-snake-more summary{min-height:56px;box-sizing:border-box}
`;

  const hitsHtml = PIECES.map((p, i) => {
    const { x, y } = hitPct(i);
    return `<button type="button" class="raft-hit" data-hit="${p.id}" style="--x:${x.toFixed(3)};--y:${y.toFixed(3)}" aria-label="${esc(ARIA.hit(p.id))}"></button>`;
  }).join("");
  const btn = (cls, act, label, extra = "") => `<button type="button" class="raft-btn ${cls}" data-act="${act}" ${extra}>${esc(label)}</button>`;
  const q = {
    setup: quote("setup"), question: quote("question"), answer: quote("answer"), differs: quote("differs"), limit: quote("limit"),
    snake: quote("snake"), snakePoint: quote("snakePoint"), snakeAsk: quote("snakeAsk"), snakeDiffers: quote("snakeDiffers"), snakeLimit: quote("snakeLimit")
  };
  const sup = id => scene.quotes.find(x => x.witness === id);
  const mn = card("E00-MN22"), ma = card("E00-MA200");
  // Every cite shows the precise witness locators from witnessCards (registry literals);
  // a missing locator is shown as 段落定位待核, never invented.
  const citeBoth = () => `${SUMMARY}｜${esc(mn.title)}，${esc(locatorOrPending(mn.locator))}；${esc(ma.title)}，${esc(locatorOrPending(ma.locator))}`;
  const snakeQ = role => `<blockquote class="raft-snake-quote" data-kind="summary" data-role="${role}">${esc(quote(role).snippet)}<cite>${citeBoth()}｜${esc(quote(role).claim)}｜${esc(quote(role).field)}（登錄摘要，非經文逐字）</cite></blockquote>`;
  const snakeHtml = ["snake", "snakePoint", "snakeAsk"].map(snakeQ).join("") +
    `<details class="raft-snake-more"><summary>兩本的差異與這個譬喻的限制</summary>${["snakeDiffers", "snakeLimit"].map(snakeQ).join("")}</details>` +
    `<p class="raft-snake-loc">出處：${esc(mn.title)}，${esc(locatorOrPending(mn.locator))}；${esc(ma.title)}，${esc(locatorOrPending(ma.locator))}</p>`;
  root.innerHTML = `
<p class="raft-invite" data-role="invite">${esc(scene.invite)}</p>
<ul class="raft-chips" aria-label="標示">${scene.labels.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
<section class="raft-segment raft-segment-snake" data-segment="snake" aria-labelledby="raft-snake-h">
  <h2 id="raft-snake-h">第一個譬喻：捉蛇</h2>
  <svg class="raft-snake-svg" viewBox="0 0 360 150" role="img" aria-label="示意圖分兩格：左格一人方法不對，蛇形圖案在旁；右格一人懂得方法，站著看圖示。圖案只是示意，沒有受傷畫面，也不是操作說明。" focusable="false">
    <rect x="6" y="6" width="168" height="138" rx="12" fill="#f3ead0"/>
    <rect x="186" y="6" width="168" height="138" rx="12" fill="#f3ead0"/>
    <circle cx="62" cy="40" r="12" fill="#f6ecd2" stroke="#3a2a1c" stroke-width="3"/>
    <path d="M62 52 V94" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M62 64 L96 84" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M62 94 L46 122 M62 94 L78 122" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M104 124 Q118 104 134 124 T164 124" fill="none" stroke="#5b6c36" stroke-width="6" stroke-linecap="round"/>
    <circle cx="164" cy="118" r="6" fill="#5b6c36"/>
    <path d="M142 58 L164 80 M164 58 L142 80" stroke="#b4573a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="238" cy="40" r="12" fill="#f6ecd2" stroke="#3a2a1c" stroke-width="3"/>
    <path d="M238 52 V94" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M238 64 L256 80 M238 64 L254 92" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M238 94 L222 122 M238 94 L254 122" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>
    <rect x="252" y="70" width="34" height="46" rx="4" fill="#f6ecd2" stroke="#3a2a1c" stroke-width="3"/>
    <path d="M260 84 H278 M260 96 H278 M260 108 H274" stroke="#6a5030" stroke-width="3" stroke-linecap="round"/>
    <path d="M300 128 Q312 112 326 128 T344 128" fill="none" stroke="#5b6c36" stroke-width="6" stroke-linecap="round"/>
    <circle cx="344" cy="122" r="6" fill="#5b6c36"/>
  </svg>
  ${snakeHtml}
</section>
<section class="raft-segment raft-segment-raft" data-segment="raft" aria-labelledby="raft-raft-h">
  <h2 id="raft-raft-h">第二個譬喻：筏</h2>
<div class="raft-stage" data-role="stage">
  <svg class="raft-svg" viewBox="0 0 360 420" role="img" aria-label="${esc(ARIA.stage)}" focusable="false">${sceneSvg()}</svg>
  ${hitsHtml}
</div>
<p class="raft-caption" data-role="caption"></p>
<p class="raft-sound" data-role="sound"></p>
<p class="raft-paddle-note" data-role="paddle-note" hidden>現代改編／示意：手腳划水取自中部本的說法，漢譯本的渡水描述不同，這裡沒有把兩者合成同一件事。</p>
<blockquote class="raft-snake-quote" data-kind="summary" data-role="paddle-differs" hidden><q>${esc(q.differs.snippet)}</q><cite>${citeBoth()}｜${esc(q.differs.claim)}｜${esc(q.differs.field)}（登錄摘要，非經文逐字）</cite></blockquote>
<blockquote class="raft-quote" data-kind="summary" data-role="shore-quote" hidden><q>${esc(q.question.snippet)}</q><cite>${citeBoth()}｜${esc(q.question.claim)}｜${esc(q.question.field)}（登錄摘要，非經文逐字）</cite></blockquote>
<div class="raft-actions" data-role="actions">
  ${btn("is-primary", "gather", BUTTONS.gather)}
  ${btn("is-primary", "bind", BUTTONS.bind)}
  ${btn("is-primary", "push", BUTTONS.push)}
  ${btn("is-primary", "paddle", BUTTONS.paddleHands)}
  ${btn("is-primary", "repick", BUTTONS.repick)}
</div>
<div class="raft-choice" data-role="choice" role="group" aria-label="${esc(GROUPS.choiceAria)}" hidden>
  <div class="raft-choice-row"><span class="raft-choice-label">${esc(GROUPS.carry)}</span>${btn("", "carry-head", BUTTONS.head)}${btn("", "carry-shoulder", BUTTONS.shoulder)}</div>
  <div class="raft-choice-row"><span class="raft-choice-label">${esc(GROUPS.setdown)}</span>${btn("", "setdown-shore", BUTTONS.shore)}${btn("", "setdown-water", BUTTONS.water)}</div>
</div>
<div class="raft-tools">
  ${btn("is-quiet", "reset", BUTTONS.reset)}
  ${btn("is-quiet", "sources", BUTTONS.sources, 'aria-expanded="false" aria-controls="raft-sources"')}
</div>
<section class="raft-sources" id="raft-sources" data-role="sources" aria-label="${esc(BUTTONS.sources)}" hidden>
  <h3>${esc(BUTTONS.sources)}</h3>
  ${scene.witnessCards.map(c => `<dl class="raft-source"><dt>${esc(c.title)}</dt><dd>${esc(locatorOrPending(c.locator))}</dd><dd>${esc(c.independence)}</dd><dd><a class="raft-btn is-quiet" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">原典連結：${esc(c.title)}</a></dd></dl>`).join("")}
  <p class="raft-cite">${esc(scene.closing.limits)}</p>
</section>
<section class="raft-closing" data-role="closing" aria-label="結果" hidden>
  <div class="raft-col" data-col="saw"><h3>你看到的</h3><p class="raft-cite">現代改編／示意</p><p data-role="saw"></p></div>
  <div class="raft-col" data-col="said"><h3>經文說的</h3>
    <blockquote data-kind="summary">${esc(q.snakePoint.snippet)}<cite>${citeBoth()}｜${esc(q.snakePoint.claim)}｜${esc(q.snakePoint.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <blockquote data-kind="summary">${esc(q.question.snippet)}<cite>${citeBoth()}｜${esc(q.question.claim)}｜${esc(q.question.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <blockquote data-kind="summary">${esc(q.answer.snippet)}<cite>${citeBoth()}｜${esc(q.answer.claim)}｜${esc(q.answer.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <blockquote data-kind="summary">${esc(q.differs.snippet)}<cite>${citeBoth()}｜${esc(q.differs.claim)}｜${esc(q.differs.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <p class="raft-cite">登錄摘要，不是經文原句｜登錄摘要，非經文逐字（證據欄 support）｜${esc(sup("E00-MN22").witness)}｜${esc(sup("E00-MN22").field)}（登錄摘要，非經文逐字）｜${esc(mn.title)}：${esc(sup("E00-MN22").snippet)}（${esc(locatorOrPending(mn.locator))}）；${esc(sup("E00-MA200").witness)}｜${esc(sup("E00-MA200").field)}（登錄摘要，非經文逐字）｜${esc(ma.title)}：${esc(sup("E00-MA200").snippet)}（${esc(locatorOrPending(ma.locator))}）</p>
  </div>
  <div class="raft-col" data-col="limits"><h3>模型的限制</h3>
    <blockquote data-kind="summary">${esc(q.snakeLimit.snippet)}<cite>${citeBoth()}｜${esc(q.snakeLimit.claim)}｜${esc(q.snakeLimit.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <blockquote data-kind="summary">${esc(q.limit.snippet)}<cite>${citeBoth()}｜${esc(q.limit.claim)}｜${esc(q.limit.field)}（登錄摘要，非經文逐字）</cite></blockquote>
    <p>${esc(scene.closing.limits)}</p></div>
</section>
</section>`;

  const $ = s => root.querySelector(s);
  const $$ = s => [...root.querySelectorAll(s)];
  const svg = $(".raft-svg");
  const figOuter = $(".fig-outer"), fig = $(".fig");
  const boatOuter = $(".boat-outer"), boatNudge = $(".boat-nudge");
  const ghosts = $(".ghosts");
  const loose = Object.fromEntries($$(".loose").map(n => [n.dataset.piece, n]));
  const hits = Object.fromEntries($$(".raft-hit").map(n => [n.dataset.hit, n]));
  const bars = $$(".bar");
  const cords = $$(".cord");
  const captionEl = $('[data-role="caption"]'), soundEl = $('[data-role="sound"]');
  const sourcesBtn = $('[data-act="sources"]'), sourcesEl = $('[data-role="sources"]');
  const act = n => $(`[data-act="${n}"]`);

  const noMotion = () => ctx.reducedMotion || comfortOn() || html.classList.contains("comfort") ||
    (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const retrigger = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };
  const clearReact = () => ["react-gather", "react-bind", "react-hands", "react-feet"].forEach(c => fig.classList.remove(c));
  const react = cls => { if (noMotion()) return; clearReact(); retrigger(fig, cls); };

  let moving = false, lastCaption = "", cur = null, disposed = false;

  fig.addEventListener("animationend", e => { if (e.target.closest && e.target.closest(".fig")) clearReact(); });
  const settle = () => { moving = false; applyPose(); };
  figOuter.addEventListener("transitionend", e => { if (e.target === figOuter && e.propertyName === "transform") settle(); });
  boatNudge.addEventListener("animationend", () => boatNudge.classList.remove("go"));
  $$(".ripple").forEach(n => n.addEventListener("animationend", () => n.classList.remove("go")));

  const dispatch = e => ctx.dispatch(e);
  const onClick = ev => {
    const hit = ev.target.closest && ev.target.closest(".raft-hit");
    if (hit) { dispatch({ type: "GATHER", piece: hit.dataset.hit }); return; }
    const b = ev.target.closest && ev.target.closest("button[data-act]");
    if (!b) return;
    switch (b.dataset.act) {
      case "gather": dispatch({ type: "GATHER" }); break;
      case "bind": dispatch({ type: "BIND" }); break;
      case "push": dispatch({ type: "PUSH_OFF" }); break;
      case "paddle": dispatch({ type: "PADDLE" }); break;
      case "carry-head": dispatch({ type: "CARRY", how: "head" }); break;
      case "carry-shoulder": dispatch({ type: "CARRY", how: "shoulder" }); break;
      case "setdown-shore": dispatch({ type: "SETDOWN", where: "shore" }); break;
      case "setdown-water": dispatch({ type: "SETDOWN", where: "water" }); break;
      case "repick": dispatch({ type: "REPICK" }); break;
      case "reset": dispatch({ type: "RESET" }); break;
      case "sources": toggleSources(); break;
      default: break;
    }
  };
  root.addEventListener("click", onClick);

  function toggleSources() {
    const open = sourcesEl.hidden;
    sourcesEl.hidden = !open;
    sourcesBtn.setAttribute("aria-expanded", String(open));
    sourcesBtn.textContent = open ? BUTTONS.sourcesClose : BUTTONS.sources;
    if (open) for (const c of scene.witnessCards) dispatch({ type: "SOURCE_VIEW", id: c.id });
  }

  function applyPose() {
    if (!cur) return;
    const L = layoutFor(cur);
    const walking = L.pose === "walk" && moving && !noMotion();
    fig.dataset.pose = walking ? "walk" : L.pose === "sit" ? "sit" : "stand";
    fig.dataset.burden = L.burden;
  }

  function render(g, pg) {
    root.classList.toggle("raft-comfort", comfortOn());
    root.classList.toggle("raft-reduced", !!ctx.reducedMotion);
    const focused = doc.activeElement && root.contains(doc.activeElement) ? doc.activeElement : null;
    const L = layoutFor(g);
    const was = pg ? layoutFor(pg) : null;
    const dx = was ? Math.abs(was.fig.x - L.fig.x) + Math.abs(was.fig.y - L.fig.y) : 0;
    figOuter.style.setProperty("--move", (L.walkMs && dx > 0 ? L.walkMs : 900) + "ms");
    figOuter.style.transform = `translate(${L.fig.x}px,${L.fig.y}px) scale(${L.fig.s})`;
    boatOuter.style.transform = `translate(${L.boat.x}px,${L.boat.y}px) scale(${L.boat.s}) rotate(${L.boat.r}deg)`;
    boatOuter.style.opacity = L.boat.show ? "1" : "0";
    moving = dx > 0.5 && !noMotion();
    cur = g;
    applyPose();

    // bed: ghosts, bars, cords
    const pitch = pitchFor(g.lashed);
    ghosts.classList.toggle("is-off", g.phase !== "build" || allGathered(g));
    $$(".ghost").forEach((n, k) => { n.style.transform = `translateY(${slotY(k, pitch)}px)`; });
    bars.forEach((b, k) => {
      const have = k < g.gathered.length;
      b.classList.toggle("on", have);
      if (have) b.dataset.kind = PIECES.find(p => p.id === g.gathered[k]).kind;
      b.style.transform = `translateY(${slotY(k, pitch)}px)`;
    });
    const h = 5 * pitch + BAR_H;
    cords.forEach((c, i) => {
      c.classList.toggle("on", i < g.lashed);
      const r = c.querySelector("rect");
      r.setAttribute("y", String(-h / 2 - 3)); r.setAttribute("height", String(h + 6));
    });
    // loose pieces fly to their slot once picked up, and back on reset
    PIECES.forEach((p, i) => {
      const k = g.gathered.indexOf(p.id), n = loose[p.id];
      const grid = hitPct(i);
      if (k >= 0) {
        n.style.transform = `translate(${BED.x}px,${BED.y + slotY(k, pitchFor(0))}px)`;
        n.classList.add("is-in");
      } else {
        n.style.transform = `translate(${(grid.x / 100) * 360}px,${(grid.y / 100) * 420}px)`;
        n.classList.remove("is-in");
      }
      hits[p.id].hidden = !(g.phase === "build" && k < 0);
    });

    // reactions to what just happened
    if (pg) {
      if (g.gathered.length > pg.gathered.length) react("react-gather");
      else if (g.lashed > pg.lashed) react("react-bind");
      else if (g.strokes > pg.strokes) {
        const hands = limbFor(pg.strokes) === "hands";
        react(hands ? "react-hands" : "react-feet");
        if (!noMotion()) retrigger($(hands ? ".rip-hands" : ".rip-feet"), "go");
      } else if (g.notice && (!pg.notice || g.notice.n !== pg.notice.n || g.notice.kind !== pg.notice.kind) && g.notice.kind === "gaps" && !noMotion()) {
        retrigger(boatNudge, "go");
      }
    }

    // text + controls
    const caption = captionFor(g);
    captionEl.textContent = caption;
    $('[data-role="paddle-note"]').hidden = g.phase !== "cross";
    $('[data-role="paddle-differs"]').hidden = g.phase !== "cross";
    $('[data-role="shore-quote"]').hidden = g.phase !== "shore";
    const closing = $('[data-role="closing"]');
    closing.hidden = g.phase !== "walk";
    $('[data-role="saw"]').textContent = sawFor(g);
    act("gather").hidden = !(g.phase === "build" && !allGathered(g));
    act("bind").hidden = !(g.phase === "build" && allGathered(g) && g.lashed < LASHINGS);
    const push = act("push");
    push.hidden = g.phase !== "build";
    push.dataset.ready = String(raftReady(g));
    push.classList.toggle("is-primary", raftReady(g));
    push.classList.toggle("is-quiet", !raftReady(g));
    const paddle = act("paddle");
    paddle.hidden = g.phase !== "cross";
    paddle.textContent = limbFor(g.strokes) === "hands" ? BUTTONS.paddleHands : BUTTONS.paddleFeet;
    act("repick").hidden = g.phase !== "walk";
    $('[data-role="choice"]').hidden = g.phase !== "shore";
    if (caption !== lastCaption) { lastCaption = caption; ctx.announce(caption); }
    if (pg && g !== pg) sound(g, pg);
    keepFocus(g, focused);
  }

  function sound(g, pg) {
    let ev = null;
    if (g.gathered.length > pg.gathered.length) ev = "GATHER";
    else if (g.lashed > pg.lashed) ev = "BIND";
    else if (g.phase === "cross" && pg.phase === "build") ev = "PUSH_OFF";
    else if (g.notice && g.notice.kind === "gaps" && (!pg.notice || g.notice.n !== pg.notice.n)) ev = "PUSH_OFF";
    else if (g.strokes > pg.strokes) ev = "PADDLE";
    else if (g.phase === "walk" && pg.phase === "shore") ev = g.choice === "carry" ? "CARRY" : "SETDOWN";
    const spec = ev && toneFor(g, ev);
    if (!spec) { soundText(""); return; }
    if (ctx.audio && ctx.audio.enabled) { ctx.audio.play(spec); const cap = spec.caption.startsWith("現代改編／示意") ? spec.caption : "現代改編／示意：" + spec.caption; soundText("（聲音：" + cap + "）"); } else soundText("");
  }
  const soundText = t => { soundEl.textContent = t; };

  // Keyboard users: if the focused control was just hidden, move focus to the next sensible one.
  function keepFocus(g, a) {
    if (!a) return;
    const gone = a.hidden || (a.closest && a.closest("[hidden]"));
    if (!gone) return;
    const order = g.phase === "build" ? [...PIECES.map(p => hits[p.id]), act("gather"), act("bind"), act("push")]
      : g.phase === "cross" ? [act("paddle")]
      : g.phase === "shore" ? [$('[data-act="carry-head"]')]
      : [act("repick")];
    const target = order.find(n => n && !n.hidden);
    if (target) target.focus();
  }

  // Replace the static host content only after our DOM is complete.
  while (el.firstChild) stash.appendChild(el.firstChild);
  el.appendChild(link);
  el.appendChild(comfortStyle);
  el.appendChild(root);

  const first = gameOf(ctx.getState && ctx.getState());
  if (first) render(first, null);
  moving = false; applyPose();

  return {
    update(state, prev) {
      if (disposed) return;
      const g = gameOf(state), pg = gameOf(prev);
      if (!g) return;
      if (cur === g && pg === g) return;
      render(g, pg && pg !== g ? pg : cur && cur !== g ? cur : null);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      root.removeEventListener("click", onClick);
      link.remove();
      comfortStyle.remove();
      root.remove();
      while (el.firstChild) el.firstChild.remove();
      el.appendChild(stash);
    }
  };
}
