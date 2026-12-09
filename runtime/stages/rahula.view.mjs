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
const ALL_WITNESSES = scene.witnessesShown;
const SUMMARY_LABEL = scene.summaryLabel || "登錄摘要，不是經文原句";
const SEPARATE_NOTE = scene.separateNote || "三本傳承在這裡的說法與次序不同，各自標在自己的書名下分開寫，不合併成同一本。";

const info = id => scene.witnessInfo[id];
const cqObj = use => scene.claimQuotes.find(q => q.use === use);
const cq = use => cqObj(use).snippet;
const wq = (witness, snippet) => scene.quotes.find(q => q.witness === witness && q.snippet === snippet).snippet;
const witnessCiteText = id => `${info(id).title}｜${info(id).locator}`;
const evidenceCite = (id, field = "support") => `出處：${id}｜${witnessCiteText(id)}｜證據欄 ${field}｜${SUMMARY_LABEL}｜登錄摘要，非經文逐字`;
const claimCite = (field, witnessIds = ALL_WITNESSES) => `出處：命題 ${scene.claim}（${field}）｜${SUMMARY_LABEL}｜登錄摘要，非經文逐字｜${witnessIds.map(witnessCiteText).join("；")}`;

function evidenceQuoteHtml(id, snippet, field = "support", markWord = null, extra = "") {
  const w = info(id);
  const full = wq(id, snippet);
  let body = esc(full);
  if (markWord) {
    const idx = full.indexOf(markWord);
    if (idx >= 0) body = esc(full.slice(0, idx)) + `<mark>${esc(markWord)}</mark>` + esc(full.slice(idx + markWord.length));
  }
  return `<figure class="rh-quote" data-witness="${esc(id)}"><blockquote data-literal="${esc(field)}">「${body}」</blockquote><figcaption><span class="rh-wtag">${esc(w.short)}</span>${esc(evidenceCite(id, field))}${esc(extra)}</figcaption></figure>`;
}

function originalNoteHtml(short, words, citeText, currentWord = null) {
  const joined = words.join("、");
  let body = esc(joined);
  if (currentWord) {
    const idx = joined.indexOf(currentWord);
    if (idx >= 0) body = esc(joined.slice(0, idx)) + `<mark>${esc(currentWord)}</mark>` + esc(joined.slice(idx + currentWord.length));
  }
  return `<p class="rh-note" data-original="${esc(short)}"><span class="rh-wtag">${esc(short)}</span>原文：「${body}」<br><span class="rh-cite">${esc(citeText)}</span></p>`;
}

function claimQuoteHtml(q, witnessIds = ALL_WITNESSES, extraTag = "", markWord = null, splitT1442 = false, extraCite = "") {
  const tag = extraTag ? `<span class="rh-wtag">${esc(extraTag)}</span>` : "";
  let body = esc(q.snippet);
  if (splitT1442) {
    // Verbatim split: wrap only the T1442 clause (from the vessel-t1442 snippet on) in E08B-T1442.
    const marker = cq("vessel-t1442");
    const idx = q.snippet.indexOf(marker);
    if (idx >= 0) body = esc(q.snippet.slice(0, idx)) + `<span data-witness="E08B-T1442">${esc(q.snippet.slice(idx))}</span>`;
  } else if (markWord) {
    const idx = q.snippet.indexOf(markWord);
    if (idx >= 0) body = esc(q.snippet.slice(0, idx)) + `<mark>${esc(markWord)}</mark>` + esc(q.snippet.slice(idx + markWord.length));
  }
  return `<figure class="rh-quote"><blockquote data-literal="${esc(q.field)}">「${body}」</blockquote><figcaption>${tag}${esc(claimCite(q.field, witnessIds))}${esc(extraCite)}</figcaption></figure>`;
}

const EXTRA_CSS = `
.rh{color:var(--ink,#2a2118);background:transparent;overflow-wrap:anywhere}
.rh-labels li,.rh-adapt{background:var(--note,#efe3cc);color:var(--ink,#2a2118);border-color:var(--accent,#7a4a1c)}
.rh-btn{color:var(--ink,#2a2118);background:var(--surface,#fff);border-color:var(--accent,#7a4a1c);box-shadow:0 3px 0 var(--accent,#7a4a1c),0 6px 10px rgba(0,0,0,.18)}
.rh-btn:hover{background:var(--note,#efe3cc)}
.rh-btn:active{box-shadow:0 1px 0 var(--accent,#7a4a1c),0 2px 6px rgba(0,0,0,.16)}
.rh-btn:focus-visible,.rh-obj:focus-visible,.rh-mirror:focus-visible{outline:4px solid var(--focus,#0b57d0);outline-offset:3px}
.rh-btn[aria-pressed="true"],.rh-btn[aria-current="true"]{background:var(--accent,#7a4a1c);color:var(--on-accent,#fff);border-color:var(--accent,#7a4a1c);text-shadow:none;box-shadow:inset 0 0 0 2px var(--on-accent,#fff),0 2px 0 var(--accent,#7a4a1c)}
.rh-btn[aria-current="true"]:not([aria-pressed="true"]){background:var(--note,#efe3cc);color:var(--ink,#2a2118);border-style:double;border-width:4px;box-shadow:0 3px 0 var(--accent,#7a4a1c)}
.rh-btn:disabled{opacity:.85;border-style:dashed;color:var(--muted,#54463a);box-shadow:none}
.rh-chip{background:#8a3a20;color:#fff;border-color:#5e2513;text-shadow:none}
.rh-stage{border-color:var(--accent,#7a4a1c)}
.rh-vessel-tag{background:var(--surface,#fff);color:var(--ink,#2a2118);border-color:var(--accent,#7a4a1c)}
.rh-order li{background:var(--surface,#fff);color:var(--ink,#2a2118);border:2px dashed var(--line,#bba98c);opacity:1;padding:2px 10px}
.rh-order li::before{content:"○ ";font-weight:700}
.rh-order li[data-state="done"]{background:var(--note,#efe3cc);color:var(--ink,#2a2118);border:2px solid var(--accent,#7a4a1c)}
.rh-order li[data-state="done"]::before{content:"✓ "}
.rh-order li[data-state="now"]{background:var(--accent,#7a4a1c);color:var(--on-accent,#fff);border:2px solid var(--accent,#7a4a1c);font-weight:700}
.rh-order li[data-state="now"]::before{content:"▸ "}
.rh-order li,.rh-vessel-tag,.rh-quote blockquote{overflow-wrap:anywhere;max-width:100%}
.rh-quote{background:var(--note,#efe3cc);color:var(--ink,#2a2118);border-left-color:var(--accent,#7a4a1c)}
.rh-quote cite,.rh-quote figcaption,.rh-cite{color:var(--muted,#54463a);opacity:1;font-size:.875em}
.rh-quote mark{background:#f0b84a;color:#2a2118}
.rh-note{opacity:1;color:var(--ink,#2a2118)}
.rh-closing h3{color:var(--accent,#7a4a1c)}
.rh-separate{font-size:.88em;color:var(--muted,#54463a);margin:8px 0 0;border-top:1px dashed var(--line,#bba98c);padding-top:6px}
.rh-wtag{display:inline-block;font-weight:700;border:1.5px solid var(--accent,#7a4a1c);border-radius:6px;padding:0 6px;margin-right:6px;background:var(--surface,#fff);color:var(--ink,#2a2118)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
html[data-theme="dark"] .rh{--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d}
html[data-theme="dark"] .rh-quote mark{background:#6b4a16;color:#efe6d8}
@media (prefers-color-scheme:dark){
  html:not([data-theme="light"]) .rh{--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;--line:#6b5b47;--accent:#e0a867;--on-accent:#1b1713;--focus:#8ab4ff;--note:#33291d}
  html:not([data-theme="light"]) .rh-quote mark{background:#6b4a16;color:#efe6d8}
}
.rh-comfort,.rh-comfort *:not(svg):not(svg *){font-size:28px!important;line-height:1.5}
.rh-comfort .rh-btn,html.comfort .rh-btn{min-height:56px!important;min-width:56px!important;padding:10px 20px}
.rh-comfort .rh-vessel-btn,html.comfort .rh-vessel-btn{min-width:56px!important;min-height:56px!important}
.rh-comfort .rh-mirror-pick,html.comfort .rh-mirror-pick{min-width:56px!important;min-height:56px!important}
.rh-comfort .rh-chip,html.comfort .rh-chip{min-width:56px!important;min-height:56px!important}
.rh-comfort .rh-primary,html.comfort .rh-primary{min-height:72px!important;min-width:112px!important}
.rh-comfort .rh-nav,.rh-comfort .rh-row{gap:16px}
.rh-comfort .rh-vessel-tag{position:static;display:inline-block;margin:6px}
.rh-comfort .rh-witnesses .rh-btn,html.comfort .rh-witnesses .rh-btn{flex:1 1 140px}
@media (max-width:420px){
  .rh-witnesses .rh-btn{flex:1 1 92px}
  .rh-comfort .rh-witnesses .rh-btn,html.comfort .rh-witnesses .rh-btn{flex:1 1 100%}
}
`;

export function mount(el, ctx) {
  const doc = el.ownerDocument;
  const styleEl = doc.createElement("style");
  styleEl.setAttribute("data-rahula-style", "");
  styleEl.textContent = css + EXTRA_CSS;
  const root = doc.createElement("div");
  root.className = "rh";
  root.setAttribute("data-rahula", "");
  const prefersReduced = () => !!(ctx.reducedMotion || (doc.defaultView && doc.defaultView.matchMedia && doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches));
  const isComfort = () => !!(ctx.comfort === true || ctx.comfort?.on === true || doc.documentElement.classList.contains("comfort"));
  const isCalm = () => prefersReduced() || isComfort();
  root.classList.toggle("rh-calm", isCalm());
  root.classList.toggle("rh-comfort", isComfort());

  root.innerHTML = `
<svg class="rh-defs" width="0" height="0" aria-hidden="true" focusable="false">${sharedDefs()}</svg>
<ul class="rh-labels" aria-label="圖像標示">${scene.labels.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
<div class="rh-nav" role="group" aria-label="三個場景">
 <button type="button" class="rh-btn" data-act="part" data-v="vessel">水器・傾</button>
 <button type="button" class="rh-btn" data-act="part" data-v="mirror">明鏡・照</button>
 <button type="button" class="rh-btn" data-act="part" data-v="closing">收束</button>
</div>
<div class="rh-stage" data-part-box="vessel">
 <svg class="rh-scene rh-vessel" viewBox="0 0 400 420" role="img" aria-label="現代改編／示意：羅睺羅的紙偶坐在水盆旁，看著一雙手持水器的雙手；畫面不畫佛陀的臉" data-stream="0" data-drips="0">${vesselScene()}</svg>
 <div class="rh-vessel-tag" data-el="vtag"></div>
 <button type="button" class="rh-obj rh-vessel-btn" data-act="tilt" data-el="vbtn" aria-label="傾：把水器再傾一步"><span class="rh-chip">傾</span></button>
</div>
<div class="rh-stage" data-part-box="mirror" hidden>
 <svg class="rh-scene rh-room" viewBox="0 0 400 420" role="img" aria-label="現代改編／示意：杯子摔破之後的房間" data-room>${roomScene()}</svg>
 <button type="button" class="rh-mirror" data-act="mirror" data-el="mirror" data-up="0" tabindex="-1" aria-hidden="true" aria-label="放下鏡子，回到自己的視角">${mirrorFrame(roomScene())}</button>
 <button type="button" class="rh-obj rh-mirror-pick" data-act="mirror" data-el="pick" aria-pressed="false" aria-label="舉起鏡子，照這個時間點"><svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><circle cx="30" cy="24" r="19" fill="#cfe3ea" stroke="#c78a2e" stroke-width="5"/><rect x="27" y="42" width="6" height="16" rx="3" fill="#b4532e"/></svg><span class="rh-chip">照</span></button>
</div>
<p class="rh-caption" data-el="caption" tabindex="-1"></p>
<div data-ctl="vessel">
 <div class="rh-row">
  <button type="button" class="rh-btn" data-act="reset-vessel">重來</button>
  <button type="button" class="rh-btn" data-act="next-part" hidden>下一幕：明鏡・照</button>
 </div>
 <p class="rh-order-head" data-el="orderhead"></p>
 <ol class="rh-order" data-el="order"></ol>
 <p class="rh-cite" data-el="ordercite"></p>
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
<div class="rh-quotes" data-el="quote"></div>
<div class="rh-note" data-el="note"></div>
<section class="rh-closing" data-el="closing" data-closing tabindex="-1" hidden></section>`;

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

  // ----- static closing text (literal registry snippets + EXTRA originals) -----
  function renderClosing(g) {
    const saw = sawSummary(g).map(s => `<li>${esc(s)}</li>`).join("");
    E("closing").innerHTML = `
<h3>你看到的</h3>
<p><span class="rh-adapt">${ADAPT}</span>${esc(scene.closing.saw)}</p><ul>${saw}</ul>
<h3>經文說的</h3>
${originalNoteHtml("MN 61", TRACKS.MN61.words, "原文｜EXTRA_PARALLELS rahula-reflection w1.original｜mn61:3.1–6.4｜字面示意：置留、棄去、倒覆、翻起")}
${evidenceQuoteHtml("E08-MN61", "留少水、瀉盡、倒覆、翻仰", "support", null, "｜登錄摘要（巴利原詞示意），非經文逐字")}
${evidenceQuoteHtml("E08-MN61", "即使戲笑也不故意妄語", "support")}
${originalNoteHtml("MA 14", TRACKS.MA14.words, "原文｜EXTRA_PARALLELS rahula-reflection w2.original｜T01, no. 26, 436a19–436b12")}
${claimQuoteHtml(cqObj("vessel-ma"), ["E08-MA14"], "MA 14", null, false, "｜登錄摘要，非經文逐字；措辭以原文為準")}
${evidenceQuoteHtml("E08-MA14", "水器、王象、戲笑妄言警告", "support")}
${evidenceQuoteHtml("E08B-T1442", "留少水、瀉盡、傾側、覆地", "support")}
${claimQuoteHtml(cqObj("vessel-t1442"), ["E08B-T1442"], "T1442", null, false, "｜登錄摘要，非經文逐字；措辭以原文為準")}
${evidenceQuoteHtml("E08B-T1442", "故意指錯路的個別緣起", "support")}
${claimQuoteHtml(cqObj("origin"), ["E08B-T1442"], "僅見於 T1442")}
${claimQuoteHtml(cqObj("static"), ALL_WITNESSES, "三本比對")}
${claimQuoteHtml(cqObj("vessel-diff"), ALL_WITNESSES, "", null, true, "｜登錄摘要，非經文逐字；措辭以原文為準")}
${claimQuoteHtml(cqObj("vessel"), ALL_WITNESSES)}
<figure class="rh-quote"><blockquote data-literal="story">「${esc(cq("before"))}」「${esc(cq("during"))}」「${esc(cq("after"))}」「${esc(cq("cultivate"))}」</blockquote><figcaption>${esc(claimCite("story", ALL_WITNESSES))}</figcaption></figure>
${claimQuoteHtml(cqObj("mirror"), ALL_WITNESSES)}
${evidenceQuoteHtml("E08-MN61", "照鏡、逐業省察三時", "support")}
${evidenceQuoteHtml("E08-MA14", "鏡喻與三業省察", "support")}
${evidenceQuoteHtml("E08B-T1442", "王象、明鏡及三時三業", "support")}
<p class="rh-separate" data-separate-note>${esc(SEPARATE_NOTE)}</p>
<h3>模型的限制</h3>
<p data-literal="limitations">${esc(scene.closing.limits)}</p>
<p class="rh-cite">${esc(claimCite("limitations", ALL_WITNESSES))}</p>
${evidenceQuoteHtml("E08-MN61", "與漢譯兩本為不同早期傳承，非同部現代譯本；共同祖源未確定。", "independence")}
${evidenceQuoteHtml("E08-MA14", "與巴利上座部為不同早期傳承；與根本說一切有部律可能有系譜關聯，保守同組。", "independence")}
${evidenceQuoteHtml("E08B-T1442", "另一部廣律文本見證，與《中阿含》可能有共同系譜，不以漢譯數量推定完全獨立。", "independence")}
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
    if (isCalm()) return;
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
    m.tabIndex = g.mirrorUp ? 0 : -1;
    if (prev && prev.part === "mirror" && prev.mTime !== g.mTime) react(youWrap);
    if (prev && prev.part === "mirror" && prev.faculty !== g.faculty) react(youWrap);

    for (const b of $$('[data-act="faculty"]')) b.setAttribute("aria-pressed", b.getAttribute("data-v") === g.faculty ? "true" : "false");
    const reached = reachedTimes(g);
    for (const b of $$('[data-act="time"]')) {
      const t = b.getAttribute("data-v");
      b.disabled = !reached.includes(t);
      b.setAttribute("aria-pressed", g.mirrorUp && vt === t ? "true" : "false");
      if (t === g.mTime) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      b.innerHTML = esc(TIME_LABEL[t]) + (t === g.mTime ? `<small class="rh-cur-tag">（目前）</small>` : "");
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
      let html = "";
      if (w === "MN61") {
        html += originalNoteHtml("MN 61", TRACKS.MN61.words, "原文｜EXTRA_PARALLELS rahula-reflection w1.original｜mn61:3.1–6.4｜字面示意：置留、棄去、倒覆、翻起", word);
        html += evidenceQuoteHtml("E08-MN61", "留少水、瀉盡、倒覆、翻仰", "support", null, "｜登錄摘要（巴利原詞示意），非經文逐字");
        html += originalNoteHtml("MA 14", TRACKS.MA14.words, "原文｜EXTRA_PARALLELS rahula-reflection w2.original｜T01, no. 26, 436a19–436b12");
      } else if (w === "MA14") {
        html += originalNoteHtml("MA 14", TRACKS.MA14.words, "原文｜EXTRA_PARALLELS rahula-reflection w2.original｜T01, no. 26, 436a19–436b12", word);
        html += claimQuoteHtml(cqObj("vessel-ma"), ["E08-MA14"], "MA 14", null, false, "｜登錄摘要，非經文逐字；措辭以原文為準");
        html += `<p class="rh-note"><span class="rh-wtag">MA 14</span>此本自己的證據欄未列四步次序，僅記：<span data-literal="support">「${esc(wq("E08-MA14", "水器、王象、戲笑妄言警告"))}」</span><br><span class="rh-cite">${esc(evidenceCite("E08-MA14", "support"))}</span></p>`;
      } else {
        html += evidenceQuoteHtml("E08B-T1442", "留少水、瀉盡、傾側、覆地", "support", word);
        html += claimQuoteHtml(cqObj("vessel-t1442"), ["E08B-T1442"], "T1442", null, false, "｜登錄摘要，非經文逐字；措辭以原文為準");
        html += `<p class="rh-note" data-witness="E08B-T1442"><span class="rh-wtag">僅見於 T1442</span>另有一個個別緣起：<span data-literal="support">「${esc(wq("E08B-T1442", "故意指錯路的個別緣起"))}」</span>（${esc(evidenceCite("E08B-T1442", "support"))}）；<span data-literal="differences">「${esc(cq("origin"))}」</span>（${esc(claimCite("differences", ["E08B-T1442"]))}）。</p>`;
      }
      if (g.step === 4) {
        html += claimQuoteHtml(cqObj("vessel-diff"), ALL_WITNESSES, "", null, true, "｜登錄摘要，非經文逐字；措辭以原文為準");
        html += claimQuoteHtml(cqObj("vessel"), ALL_WITNESSES);
        html += evidenceQuoteHtml("E08-MN61", "即使戲笑也不故意妄語", "support");
        html += evidenceQuoteHtml("E08-MA14", "水器、王象、戲笑妄言警告", "support");
        html += claimQuoteHtml(cqObj("static"), ALL_WITNESSES, "三本比對");
      }
      html += `<p class="rh-separate" data-separate-note>${esc(SEPARATE_NOTE)}</p>`;
      card.innerHTML = html;
    } else if (g.part === "mirror") {
      const t = g.viewTime || g.mTime;
      const key = g.after.cultivated ? "cultivate" : t;
      card.innerHTML = claimQuoteHtml(cqObj(key), ALL_WITNESSES)
        + evidenceQuoteHtml("E08-MN61", "照鏡、逐業省察三時", "support")
        + evidenceQuoteHtml("E08-MA14", "鏡喻與三業省察", "support")
        + evidenceQuoteHtml("E08B-T1442", "王象、明鏡及三時三業", "support")
        + `<p class="rh-separate" data-separate-note>${esc(SEPARATE_NOTE)}</p>`;
    } else {
      card.innerHTML = "";
    }
    card.hidden = g.part === "closing";
  }

  function renderOrder(g) {
    const tr = TRACKS[g.witness];
    const STATE_LABEL = { todo: "未到", now: "目前", done: "已過" };
    const srcLabel = g.witness === "MN61"
      ? "原文（巴利，mn61:3.1–6.4；字面示意：置留、棄去、倒覆、翻起）"
      : g.witness === "MA14"
        ? "原文（T01, no. 26, 436a19–436b12）"
        : "證據 E08B-T1442 support 欄登錄摘要，非經文逐字";
    E("orderhead").textContent = info(EV[g.witness]).short + ` 這一本的次序（${srcLabel}；不與其他本合併）：`;
    E("ordercite").textContent = g.witness === "MN61"
      ? `出處：EXTRA_PARALLELS rahula-reflection w1.original｜mn61:3.1–6.4｜原文｜字面示意：置留、棄去、倒覆、翻起｜${witnessCiteText("E08-MN61")}`
      : g.witness === "MA14"
        ? `出處：EXTRA_PARALLELS rahula-reflection w2.original｜T01, no. 26, 436a19–436b12｜原文｜${witnessCiteText("E08-MA14")}`
        : evidenceCite("E08B-T1442", "support");
    E("order").innerHTML = tr.words.map((x, i) => {
      const st = g.step === i + 1 ? "now" : g.step > i + 1 ? "done" : "todo";
      const cur = st === "now" ? ' aria-current="step"' : "";
      return `<li data-state="${st}"${cur} aria-label="${STATE_LABEL[st]}：${esc(x)}">${esc(x)}</li>`;
    }).join("");
  }

  let lastAnnounce = "";
  function render(g, prev) {
    const focusedBefore = doc.activeElement;
    const part = g.part;
    root.classList.toggle("rh-calm", isCalm());
    root.classList.toggle("rh-comfort", isComfort());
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
    if (part === "mirror") {
      E("note").innerHTML = claimQuoteHtml(cqObj("mirror"), ALL_WITNESSES) + claimQuoteHtml(cqObj("limits-mirror"), ALL_WITNESSES);
    } else {
      E("note").innerHTML = "";
    }
    const showClosing = part === "closing";
    E("closing").hidden = !showClosing;
    if (showClosing) {
      const key = JSON.stringify([g.seen, g.ran, g.choices, g.faculty, g.mTime]);
      if (key !== lastClosingKey) { renderClosing(g); lastClosingKey = key; }
    }
    if (focusedBefore && root.contains(focusedBefore)) {
      const lost = !focusedBefore.isConnected || focusedBefore.disabled || focusedBefore.hidden ||
        !!focusedBefore.closest("[hidden]") || focusedBefore.getAttribute("aria-hidden") === "true";
      if (lost) (showClosing ? E("closing") : E("caption")).focus({ preventScroll: true });
    }
    const announceKey = part === "vessel" ? `${g.witness}:${g.step}:${cap}` : part === "mirror" ? `${g.faculty}:${g.mTime}:${g.viewTime}:${g.mirrorUp}:${cap}` : "closing";
    if (announceKey !== lastAnnounce && prev) {
      lastAnnounce = announceKey;
      if (part === "closing") ctx.announce(ADAPT + "：已進入收束，顯示你看到的、經文說的與模型的限制。");
      else if (part === "vessel") ctx.announce(info(EV[g.witness]).short + "：" + ADAPT + "：" + cap);
      else ctx.announce(ADAPT + "：" + cap);
    }
  }

  if (ctx.comfort && typeof ctx.comfort.subscribe === "function") {
    cleanups.push(ctx.comfort.subscribe(() => {
      const g = ctx.getState().game;
      render(g, g);
    }));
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
