// 古鼓工坊 view (DOM). The view never mutates state: it renders the store state and calls
// ctx.dispatch. Motion (squash, chips, snap-in, crack growth) is skipped when ctx.reducedMotion.
// Every sound has a caption; the caption is the shared live line (ctx.announce).
import { initialGame, toneFor, audioSpec, patchSpec, MAX_PATCHES } from "./drum.mjs";
import { drumSvg, backdropSvg, patcherSvg, applyGame, look, SLOTS, W, H } from "./drum.art.mjs";
import {
  NAME, inviteKey, statusFor, origLabel, origPercent, strikeCaption, patchCaption, switchCaption,
  NEED_CRACK, RESET_CAPTION, START_CAPTION,
} from "./drum.text.mjs";
import { bindAction, pressFeedback } from "../core/input.mjs";

// Fixed particle table: same strike, same chips (no randomness anywhere in this product).
const CHIPS = [[-34, -26, -40], [28, -34, 55], [-18, -44, -20], [38, -18, 80], [-44, -10, -70], [14, -38, 30]];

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
  el.appendChild(root);
  const q = (r) => root.querySelector(`[data-role="${r}"]`);
  const qa = (r) => [...root.querySelectorAll(`[data-role="${r}"]`)];
  const ui = {
    invite: q("invite"), stage: q("stage"), svg: root.querySelector("svg.drum-art"), main: root.querySelector(".drum-main"),
    ripple: root.querySelector(".ripple"), fx: q("fx"), strike: q("strike"), cracks: qa("crack"),
    origLabel: q("orig-label"), origBar: q("orig-bar"), origFill: q("orig-fill"), status: q("status"),
    tray: q("tray-wrap"), tools: [...root.querySelectorAll(".tool")], reset: q("reset"),
    closing: q("closing"), closingH: root.querySelector("#drum-closing-h"), tryOther: q("try-other"), again: q("again"), cols: q("cols"),
    patcher: root.querySelector("svg.patcher"),
  };
  const anims = new Set();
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
  function chips(xPct, yPct, n) {
    const box = stageBox();
    for (let i = 0; i < Math.min(n, CHIPS.length); i++) {
      const [dx, dy, rot] = CHIPS[i];
      const c = h(doc, "i", "chip");
      c.style.left = `${(xPct / 100) * box.width}px`;
      c.style.top = `${(yPct / 100) * box.height}px`;
      ui.fx.appendChild(c);
      const a = anim(c, [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx * 1.35}px,${dy + 46}px) rotate(${rot * 2}deg)`, opacity: 0 },
      ], { duration: 520, easing: "ease-out" });
      if (a) { a.addEventListener("finish", () => c.remove(), { once: true }); a.addEventListener("cancel", () => c.remove(), { once: true }); } else c.remove();
    }
  }
  function strikeFx(g) {
    restartClass(ui.main, "squash");
    restartClass(ui.ripple, "go");
    if (g.phase !== "intact") { restartClass(ui.stage, "shake"); chips(50, 30, g.hits > 0 ? 4 : 6); }
    ui.patcher.classList.remove("react-strike"); void ui.patcher.getBoundingClientRect(); ui.patcher.classList.add("react-strike");
  }
  function patchFx(g) {
    const slot = Math.max(0, g.patches - 1);
    const [sx, sy] = SLOTS[slot];
    const box = stageBox();
    const tx = (sx / W) * box.width, ty = (sy / H) * box.height;
    const fly = h(doc, "i", `chip pfly ${g.variant}`);
    fly.style.cssText = `left:${tx}px;top:${ty}px;width:${g.variant === "peg" ? 30 : 38}px;height:${g.variant === "peg" ? 38 : 44}px;margin:-19px 0 0 -17px;border-radius:${g.variant === "peg" ? 4 : 50}%;background:${g.variant === "peg" ? "#e6cb92" : "#ecd8ad"};z-index:1`;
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
    for (const qt of scene.quotes.filter((x) => x.line === v || x.line === "both")) {
      const bq = h(doc, "blockquote", "reg");
      bq.append(h(doc, "p", "", qt.snippet));
      const src = qt.witness === "claim" ? wit : scene.witnesses[qt.witness];
      bq.append(h(doc, "footer", "", `登錄摘要，不是經文原句｜出處：${src ? `${src.title}｜${src.locator}` : "命題說明（登錄）"}`));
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
    const motion = !ctx.reducedMotion;
    switch (ev.type) {
      case "STRIKE": {
        ctx.announce(strikeCaption(pg, g, ctx.audio.enabled));
        ctx.audio.play(audioSpec(toneFor(g), g.strikes));
        if (motion) strikeFx(g);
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
      for (const a of [...anims]) { try { a.cancel(); } catch { /* ignore */ } }
      anims.clear();
      root.remove();
    },
  };
}
