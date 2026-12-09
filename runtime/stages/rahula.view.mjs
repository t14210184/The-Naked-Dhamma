// DOM view for the rahula scene. mount(el, ctx) -> { update(state, prev), dispose() }.
// The view never mutates state; it only calls ctx.dispatch. No timers, no rAF: animation is
// CSS transitions/keyframes, so dispose only has to remove nodes and listeners.
import scene from "../../content/scenes/rahula.scene.mjs";
import { css } from "../../assets/v2/rahula/rahula.style.mjs";
import { TRACKS, WITNESSES, FACULTIES, TIMES, reachedTimes, nextAfterStep, runDone } from "./rahula.mjs";
import {
  ADAPT, vesselPose, vesselCaption, stepWord, puppetFaceFor, FACULTY_LABEL, TIME_LABEL, SITUATION,
  frameFor, situationText, mirrorCaption, afterStepLabel, sawSummary
} from "./rahula.model.mjs";
import { sharedDefs, vesselScene, roomScene, mirrorFrame } from "./rahula.art.mjs";
// This view plays procedural sound (ctx.audio.play), so the toolbar must offer the sound toggle.
export const usesAudio = true;

const COLLECTION = { MN61: "中部", MA14: "中阿含", T1442: "有部律" };
const ZOOM = { body: "122 176 168 168", speech: "128 92 220 220", mind: "96 70 170 170" };
const EV = { MN61: "E08-MN61", MA14: "E08-MA14", T1442: "E08B-T1442" };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const info = id => scene.witnessInfo[id];
const cq = use => scene.claimQuotes.find(q => q.use === use).snippet;
const wq = (witness, snippet) => scene.quotes.find(q => q.witness === witness && q.snippet === snippet).snippet;
const cite = id => esc(info(id).title) + "｜" + esc(info(id).locator);

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const styleEl = doc.createElement("style");
  styleEl.setAttribute("data-rahula-style", "");
  styleEl.textContent = css;
  const root = doc.createElement("div");
  root.className = "rh";
  root.setAttribute("data-rahula", "");
  const calm = !!(ctx.comfort || ctx.reducedMotion);
  if (calm) root.classList.add("rh-calm");

  root.innerHTML = `
<svg class="rh-defs" width="0" height="0" aria-hidden="true" focusable="false">${sharedDefs()}</svg>
<ul class="rh-labels" aria-label="圖像標示">${scene.labels.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
<div class="rh-nav" role="group" aria-label="三個場景">
 <button type="button" class="rh-btn" data-act="part" data-v="vessel">水器・傾</button>
 <button type="button" class="rh-btn" data-act="part" data-v="mirror">明鏡・照</button>
 <button type="button" class="rh-btn" data-act="part" data-v="closing">收束</button>
</div>
<div class="rh-stage" data-part-box="vessel">
 <svg class="rh-scene rh-vessel" viewBox="0 0 400 420" role="img" aria-label="羅睺羅的紙偶坐在水盆旁，看著一雙手持水器的雙手；畫面不畫佛陀的臉" data-stream="0" data-drips="0">${vesselScene()}</svg>
 <div class="rh-vessel-tag" data-el="vtag"></div>
 <button type="button" class="rh-obj rh-vessel-btn" data-act="tilt" data-el="vbtn" aria-label="傾：把水器再傾一步"><span class="rh-chip">傾</span></button>
</div>
<div class="rh-stage" data-part-box="mirror" hidden>
 <svg class="rh-scene rh-room" viewBox="0 0 400 420" role="img" aria-label="現代改編示意：杯子摔破之後的房間" data-room>${roomScene()}</svg>
 <button type="button" class="rh-mirror" data-act="mirror" data-el="mirror" data-up="0" aria-label="放下鏡子，回到自己的視角">${mirrorFrame(roomScene())}</button>
 <button type="button" class="rh-obj rh-mirror-pick" data-act="mirror" data-el="pick" aria-pressed="false" aria-label="舉起鏡子，照這個時間點"><svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><circle cx="30" cy="24" r="19" fill="#cfe3ea" stroke="#c78a2e" stroke-width="5"/><rect x="27" y="42" width="6" height="16" rx="3" fill="#b4532e"/></svg><span class="rh-chip">照</span></button>
</div>
<p class="rh-caption" data-el="caption"></p>
<div data-ctl="vessel">
 <div class="rh-row">
  <button type="button" class="rh-btn" data-act="reset-vessel">重來</button>
  <button type="button" class="rh-btn" data-act="next-part" hidden>下一幕：明鏡・照</button>
 </div>
 <p class="rh-order-head" data-el="orderhead"></p>
 <ol class="rh-order" data-el="order"></ol>
 <div class="rh-row rh-witnesses" role="group" aria-label="選擇哪一本的水器">
  ${WITNESSES.map(w => `<button type="button" class="rh-btn" data-act="witness" data-v="${w}" aria-pressed="false">${esc(info(EV[w]).short)}<small>《${COLLECTION[w]}》</small></button>`).join("")}
 </div>
</div>
<div data-ctl="mirror" hidden>
 <div class="rh-row" role="group" aria-label="照哪一個：身、語、意">
  ${FACULTIES.map(f => `<button type="button" class="rh-btn" data-act="faculty" data-v="${f}" aria-pressed="false">${FACULTY_LABEL[f]}</button>`).join("")}
 </div>
 <div class="rh-row" role="group" aria-label="照哪一個時間">
  ${TIMES.map(t => `<button type="button" class="rh-btn" data-act="time" data-v="${t}" aria-pressed="false">${TIME_LABEL[t]}</button>`).join("")}
 </div>
 <div class="rh-row">
  <span data-el="choices" class="rh-row" style="margin:0"></span>
  <button type="button" class="rh-btn" data-act="reset-mirror">重來</button>
 </div>
</div>
<div data-ctl="closing" hidden></div>
<figure class="rh-quote" data-el="quote"></figure>
<p class="rh-note" data-el="note"></p>
<section class="rh-closing" data-el="closing" hidden></section>`;

  const $ = s => root.querySelector(s);
  const $$ = s => [...root.querySelectorAll(s)];
  const E = n => $(`[data-el="${n}"]`);
  const svgV = $(".rh-vessel");
  const room = $(".rh-room");
  const mirrorRoom = $(".rh-mirror-room");
  const q = c => svgV.querySelector(c);
  const vPos = q(".v-pos"), vRot = q(".v-rot"), vW = q(".v-wframe"), vWs = q(".v-water-slide"), vHandsPos = q(".v-hands-pos"), vHands = q(".v-hands"), bWater = q(".v-bwater");
  const dripA = q(".v-drip-a"), dripB = q(".v-drip-b"), pp = q(".pp");
  const youWrap = room.querySelector(".yo");

  mirrorRoom.setAttribute("data-room", "");

  const cleanups = [];
  const on = (t, type, fn, opts) => { t.addEventListener(type, fn, opts); cleanups.push(() => t.removeEventListener(type, fn, opts)); };

  // ----- actions (real buttons: click covers tap, Enter and Space) -----
  on(root, "click", ev => {
    const b = ev.target.closest && ev.target.closest("button[data-act]");
    if (!b || !root.contains(b) || b.disabled) return;
    if (swallow && b === vbtn) { swallow = false; return; }
    const v = b.getAttribute("data-v");
    switch (b.getAttribute("data-act")) {
      case "part": ctx.dispatch({ type: "GOTO_PART", part: v }); break;
      case "next-part": ctx.dispatch({ type: "GOTO_PART", part: "mirror" }); break;
      case "witness": ctx.dispatch({ type: "SELECT_WITNESS", witness: v }); break;
      case "tilt": ctx.dispatch({ type: "TILT" }); break;
      case "reset-vessel": ctx.dispatch({ type: "RESET_VESSEL" }); break;
      case "faculty": ctx.dispatch({ type: "PICK_FACULTY", faculty: v }); break;
      case "time": ctx.dispatch({ type: "MIRROR_VIEW", time: v }); break;
      case "mirror": ctx.dispatch({ type: "MIRROR_TOGGLE" }); break;
      case "choose": ctx.dispatch({ type: "CHOOSE", time: b.getAttribute("data-time"), choice: v }); break;
      case "after": ctx.dispatch({ type: "AFTER_STEP", step: v }); break;
      case "reset-mirror": ctx.dispatch({ type: "RESET_MIRROR" }); break;
      case "closing": ctx.dispatch({ type: "GOTO_PART", part: "closing" }); break;
    }
  });

  // Optional accelerator only: a horizontal drag on the vessel tilts one step. Buttons stay the
  // primary, complete way to play.
  let drag = null, swallow = false;
  const vbtn = E("vbtn");
  on(vbtn, "pointerdown", ev => { drag = { x: ev.clientX, done: false }; swallow = false; });
  on(vbtn, "pointermove", ev => {
    if (!drag || drag.done) return;
    if (Math.abs(ev.clientX - drag.x) > 44) { drag.done = true; swallow = true; ctx.dispatch({ type: "TILT" }); }
  });
  const endDrag = () => { drag = null; };
  on(vbtn, "pointerup", endDrag); on(vbtn, "pointercancel", endDrag); on(vbtn, "pointerleave", endDrag);

  // ----- static closing text (literal registry snippets) -----
  const playQuote = (w, snip) => `<figure class="rh-quote"><blockquote>「${esc(wq(EV[w] || w, snip))}」</blockquote><figcaption>${cite(EV[w] || w)}</figcaption></figure>`;
  function renderClosing(g) {
    const saw = sawSummary(g).map(s => `<li>${esc(s)}</li>`).join("");
    E("closing").innerHTML = `
<h3>你看到的</h3>
<p><span class="rh-adapt">${ADAPT}</span>${esc(scene.closing.saw)}</p><ul>${saw}</ul>
<h3>經文說的</h3>
${playQuote("MN61", "留少水、瀉盡、倒覆、翻仰")}
${playQuote("T1442", "留少水、瀉盡、傾側、覆地")}
<figure class="rh-quote"><blockquote>「${esc(cq("vessel-ma"))}」</blockquote><figcaption>命題差異欄（含《中阿含經》第14經）</figcaption></figure>
<figure class="rh-quote"><blockquote>「${esc(cq("vessel"))}」</blockquote><figcaption>命題 story 欄（三本摘要）</figcaption></figure>
${playQuote("MN61", "即使戲笑也不故意妄語")}
<figure class="rh-quote"><blockquote>「${esc(cq("before"))}」「${esc(cq("during"))}」「${esc(cq("after"))}」「${esc(cq("cultivate"))}」</blockquote><figcaption>命題 story 欄（三本摘要）</figcaption></figure>
<figure class="rh-quote"><blockquote>「${esc(cq("mirror"))}」</blockquote><figcaption>命題差異欄</figcaption></figure>
<h3>模型的限制</h3>
<p>${esc(scene.closing.limits)}</p>
<p class="rh-note"><span class="rh-adapt">${ADAPT}</span>這裡的杯子情境只是日常示意，不是出家人的發露程序，也不是現代人際道歉；畫面沒有輸贏，也不做評判。</p>`;
  }

  // ----- render helpers -----
  let lastClosingKey = "";
  function instant(fn) {
    root.classList.add("rh-instant");
    fn();
    void svgV.getBoundingClientRect();
    root.classList.remove("rh-instant");
  }
  function lipWorld(p, sx) {
    const a = (p.angle % 360) * Math.PI / 180, x = sx * 22, y = -44;
    return { x: p.x + x * Math.cos(a) - y * Math.sin(a), y: p.y + x * Math.sin(a) + y * Math.cos(a) };
  }
  function renderVessel(g, prev) {
    const p = vesselPose(g);
    const apply = () => {
      vPos.style.transform = `translate(${p.x}px,${p.y}px)`;
      vRot.style.transform = `rotate(${p.angle}deg)`;
      vW.style.transform = `rotate(${-p.angle}deg)`;
      vWs.style.transform = `translateY(${50 - p.level * 94}px)`;
      const rel = p.hands === "hold" ? [p.x, p.y, 1] : [p.x - 14, p.y - 150, 0];
      vHandsPos.style.transform = `translate(${rel[0]}px,${rel[1]}px)`;
      vHands.style.opacity = String(rel[2] ? 1 : 0.0);
      bWater.style.transform = `translateY(${(1 - p.basin) * 8}px)`;
      const la = lipWorld(p, 1), lb = lipWorld(p, -1);
      const set = (d, l) => { d.style.setProperty("--dx", l.x.toFixed(1) + "px"); d.style.setProperty("--dy", l.y.toFixed(1) + "px"); d.style.setProperty("--fall", Math.min(120, Math.max(10, 322 - l.y)).toFixed(0) + "px"); d.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`; };
      set(dripA, la); set(dripB, lb);
      svgV.setAttribute("data-stream", p.stream ? "1" : "0");
      svgV.setAttribute("data-drips", p.drips ? "1" : "0");
      pp.setAttribute("data-face", puppetFaceFor(g));
    };
    const jump = !prev || prev.part !== "vessel" || g.step < prev.step || g.witness !== prev.witness;
    if (jump) instant(apply); else apply();
    const vb = E("vbtn");
    vb.style.left = ((p.x - 62) / 4).toFixed(1) + "%"; vb.style.top = ((p.y - 66) / 4.2).toFixed(1) + "%";
    vb.hidden = g.step >= 4;
    E("vtag").textContent = info(EV[g.witness]).short + "　" + (stepWord(g) || "水器擺好了");
    if (prev && prev.part === "vessel" && (g.step !== prev.step || g.witness !== prev.witness)) react(pp);
  }
  function react(node) {
    if (calm) return;
    node.classList.remove("rh-react");
    void node.getBoundingClientRect();
    node.classList.add("rh-react");
  }
  function setRoomAttrs(r, f) {
    r.setAttribute("data-shards", f.shardsTable ? "1" : "0");
    r.setAttribute("data-pocket", f.pocket);
    r.setAttribute("data-hand", f.hand === "rest" && f.pocket === "full" ? "pocket" : f.hand);
    r.setAttribute("data-bubble", f.bubble);
    r.setAttribute("data-bubble2", f.bubble2 ? "1" : "0");
    r.setAttribute("data-other", f.other);
    r.setAttribute("data-thought", f.thought);
    r.setAttribute("data-thought2", f.thought2 ? "1" : "0");
    r.setAttribute("data-reminder", f.reminder ? "1" : "0");
    r.setAttribute("data-dustpan", String(f.dustpan));
    r.setAttribute("data-mouth", f.bubble === "half" && f.time === "during" ? "open" : "closed");
  }
  function renderMirror(g, prev) {
    setRoomAttrs(room, frameFor(g, g.mTime));
    // The mirror shows the frame at the viewed time; the room behind always shows now.
    const vt = g.viewTime || g.mTime;
    setRoomAttrs(mirrorRoom, frameFor(g, vt));
    mirrorRoom.setAttribute("viewBox", ZOOM[g.faculty]);
    const m = E("mirror");
    m.setAttribute("data-up", g.mirrorUp ? "1" : "0");
    m.setAttribute("aria-hidden", g.mirrorUp ? "false" : "true");
    if (prev && prev.part === "mirror" && prev.mTime !== g.mTime) react(youWrap);
    if (prev && prev.part === "mirror" && prev.faculty !== g.faculty) react(youWrap);

    for (const b of $$('[data-act="faculty"]')) b.setAttribute("aria-pressed", b.getAttribute("data-v") === g.faculty ? "true" : "false");
    const reached = reachedTimes(g);
    for (const b of $$('[data-act="time"]')) {
      const t = b.getAttribute("data-v");
      b.disabled = !reached.includes(t);
      b.setAttribute("aria-pressed", g.mirrorUp && vt === t ? "true" : "false");
      if (t === g.mTime) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    }
    const pick = E("pick");
    pick.hidden = g.mirrorUp;
    pick.setAttribute("aria-pressed", "false");

    // choice buttons for the present moment only; earlier choices stay recorded and unreachable
    const S = SITUATION[g.faculty];
    const ch = E("choices");
    const nxt = nextAfterStep(g);
    let html = "";
    if (g.mTime === "before") {
      html = `<button type="button" class="rh-btn" data-act="choose" data-time="before" data-v="go">${esc(S.before.go)}</button><button type="button" class="rh-btn" data-act="choose" data-time="before" data-v="avoid">${esc(S.before.avoid)}</button>`;
    } else if (g.mTime === "during" && g.choices.during === null) {
      html = `<button type="button" class="rh-btn" data-act="choose" data-time="during" data-v="continue">${esc(S.during.continue)}</button><button type="button" class="rh-btn" data-act="choose" data-time="during" data-v="stop">${esc(S.during.stop)}</button>`;
    } else if (nxt) {
      html = `<button type="button" class="rh-btn" data-act="after" data-v="${nxt}">${esc(afterStepLabel(g, nxt))}</button>`;
    } else if (runDone(g)) {
      html = `<button type="button" class="rh-btn" data-act="closing">看收束</button>`;
    }
    if (ch.getAttribute("data-key") !== html) { ch.innerHTML = html; ch.setAttribute("data-key", html); }
  }

  function quoteCard(g) {
    const card = E("quote");
    if (g.part === "vessel") {
      const w = g.witness, tr = TRACKS[w], word = stepWord(g);
      const snippet = w === "MA14" ? cq("vessel-ma") : wq(EV[w], tr.words.join("、"));
      const idx = snippet.indexOf(tr.words.join("、"));
      const head = snippet.slice(0, idx), seq = tr.words.map((x, i) => (g.step === i + 1 ? `<mark>${esc(x)}</mark>` : esc(x))).join("、");
      const label = w === "MA14" ? "命題差異欄（水器次序；此本自己的證據欄沒有列出次序）" : "證據欄 support";
      let extra = "";
      if (w === "T1442") extra = `<br><span class="rh-note">另有一個個別緣起：「${esc(wq("E08B-T1442", "故意指錯路的個別緣起"))}」；命題差異欄：「${esc(cq("origin"))}」。</span>`;
      if (g.step === 2 && w !== "MA14") extra += `<br><span class="rh-note">命題差異欄對這一步寫作「倒盡」。</span>`;
      if (g.step === 4) extra += `<br><span class="rh-note">「${esc(cq("vessel"))}」（命題 story 欄）；「${esc(wq("E08-MN61", "即使戲笑也不故意妄語"))}」（${esc(info("E08-MN61").short)}）。</span>`;
      card.innerHTML = `<blockquote>「${esc(head)}${seq}」</blockquote><figcaption>${cite(EV[w])}｜${label}${extra}</figcaption>`;
    } else if (g.part === "mirror") {
      const t = g.viewTime || g.mTime;
      const key = g.after.cultivated ? "cultivate" : t;
      card.innerHTML = `<blockquote>「${esc(cq(key))}」</blockquote><figcaption>命題 story 欄（三本摘要）｜三本各自的說法：<br>`
        + [["E08-MN61", "照鏡、逐業省察三時"], ["E08-MA14", "鏡喻與三業省察"], ["E08B-T1442", "王象、明鏡及三時三業"]].map(([id, s]) => `「${esc(wq(id, s))}」— ${esc(info(id).short)}｜${esc(info(id).locator)}`).join("<br>") + `</figcaption>`;
    } else {
      card.innerHTML = "";
    }
    card.hidden = g.part === "closing";
  }

  function renderOrder(g) {
    const tr = TRACKS[g.witness];
    E("orderhead").textContent = info(EV[g.witness]).short + " 這一本的次序（不與其他本合併）：";
    E("order").innerHTML = tr.words.map((x, i) => `<li data-state="${g.step === i + 1 ? "now" : g.step > i + 1 ? "done" : "todo"}">${esc(x)}</li>`).join("");
  }

  let lastAnnounce = "";
  function render(g, prev) {
    const part = g.part;
    $$("[data-part-box]").forEach(b => { b.hidden = b.getAttribute("data-part-box") !== part; });
    $$("[data-ctl]").forEach(b => { b.hidden = b.getAttribute("data-ctl") !== part; });
    for (const b of $$('[data-act="part"]')) b.setAttribute("aria-pressed", b.getAttribute("data-v") === part ? "true" : "false");
    let cap = "";
    if (part === "vessel") {
      renderVessel(g, prev);
      renderOrder(g);
      for (const b of $$('[data-act="witness"]')) b.setAttribute("aria-pressed", b.getAttribute("data-v") === g.witness ? "true" : "false");
      $('[data-act="reset-vessel"]').hidden = g.step === 0;
      $('[data-act="next-part"]').hidden = g.step < 4;
      cap = vesselCaption(g);
    } else if (part === "mirror") {
      renderMirror(g, prev);
      cap = mirrorCaption(g);
    }
    E("caption").innerHTML = part === "closing" ? "" : `<span class="rh-adapt">${ADAPT}</span>${esc(cap)}`;
    quoteCard(g);
    E("note").hidden = part !== "mirror";
    if (part === "mirror") E("note").innerHTML = `「${esc(cq("mirror"))}」「${esc(cq("limits-mirror"))}」`;
    const showClosing = part === "closing";
    E("closing").hidden = !showClosing;
    if (showClosing) {
      const key = JSON.stringify([g.seen, g.ran, g.choices, g.faculty, g.mTime]);
      if (key !== lastClosingKey) { renderClosing(g); lastClosingKey = key; }
    }
    if (cap && cap !== lastAnnounce && prev) { lastAnnounce = cap; ctx.announce(ADAPT + "：" + cap); }
  }

  el.appendChild(styleEl);
  el.appendChild(root);

  function audioFor(g, prev) {
    if (!prev || !ctx.audio || !ctx.audio.enabled) return;
    if (g.part === "vessel" && g.step > prev.step) ctx.audio.play({ kind: "water", pour: g.step === 2, level: g.step / 4 });
    if (g.part === "mirror" && g.mirrorUp && !prev.mirrorUp) ctx.audio.play({ kind: "glass", pour: false, level: 0.5 });
  }

  let prevG = null;
  function update(state, prev) {
    const g = state.game;
    const p = prev ? prev.game : prevG;
    render(g, p);
    audioFor(g, p);
    prevG = g;
  }
  update(ctx.getState(), null);

  return {
    update,
    dispose() {
      for (const fn of cleanups.splice(0)) fn();
      root.remove();
      styleEl.remove();
    }
  };
}
