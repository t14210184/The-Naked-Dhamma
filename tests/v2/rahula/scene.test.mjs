import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import scene from "../../../content/scenes/rahula.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import { EXTRA_PARALLELS } from "../../../scripts/data/parallel-alignments.mjs";
import { validateScene, renderScene, SUMMARY_LABEL, scanForbidden, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";
import * as S from "../../../runtime/stages/rahula.mjs";
import * as M from "../../../runtime/stages/rahula.model.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

const claim = R9_CORE_CLAIMS.find(c => c.id === scene.claim);
const ev = id => R9_CORE_EVIDENCE.find(e => e.id === id);
const extraBlock = EXTRA_PARALLELS.find(b => b.sectionId === "rahula-reflection");
const rahulaRow = extraBlock && extraBlock.rows && extraBlock.rows[0];
const src = f => readFileSync(new URL("../../../" + f, import.meta.url), "utf8");

const FORBIDDEN = /分數|得分|積分|計分|評分|徽章|星星|星等|排名|排行|計時|倒數|連勝|成就|答對|答錯|正確答案|錯誤答案|對錯|懲罰|獎勵|解鎖|抽獎|歲|沙彌|年幼/;

// X-1 (content/reviews/x1-ma14-water-vessel.md §7, holder ruling 2026-12-09): T1442 water vessel is in 卷25.
const T1442_ERRATUM = "《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）";

test("claim exists, is CORE, and every shown witness is CORE and lists the claim", () => {
  assert.equal(scene.id, "rahula");
  assert.ok(claim, "claim in R9_CORE_CLAIMS");
  assert.equal(claim.scopeStatus, "CORE");
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  for (const id of scene.witnessesShown) {
    const e = ev(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(scene.claim), id + " supportedClaimIds");
  }
});

test("every quote snippet occurs literally in the named registry field", () => {
  assert.ok(scene.quotes.length >= 6);
  for (const q of scene.quotes) {
    assert.ok(["support", "title", "locator", "independence", "shortReading", "url"].includes(q.field), q.field);
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(ev(q.witness)[q.field].includes(q.snippet), `${q.witness}.${q.field} lacks 「${q.snippet}」`);
    assert.ok(["play", "static"].includes(q.place));
  }
  for (const q of scene.claimQuotes) {
    assert.ok(["statement", "story", "differences", "limitations", "labPresentation"].includes(q.field), q.field);
    assert.ok(claim[q.field].includes(q.snippet), `claim.${q.field} lacks 「${q.snippet}」`);
  }
});

test("witness title and locator shown on stage are exact registry copies (R-26: T1442 title exact)", () => {
  for (const [id, w] of Object.entries(scene.witnessInfo)) {
    assert.equal(w.locator, ev(id).locator, id + " locator exact");
    if (id !== "E08B-T1442") assert.equal(w.title, ev(id).title, id + " title exact registry copy");
    if (id === "E08B-T1442") {
      assert.equal(ev(id).title, "《根本說一切有部毘奈耶》卷24", "registry title still vol24 (scripts/data frozen, untouched)");
      assert.equal(w.title, T1442_ERRATUM, "T1442 displayed title is vol25 per X-1, declaring the registry vol24");
      assert.ok(w.title.includes("登錄書目作卷24") && w.title.includes("依X-1勘誤"), "erratum is declared, never a silent override");
    }
  }
  assert.deepEqual(Object.keys(scene.witnessInfo).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations text verbatim; the confession/apology limit is present", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.ok(scene.closing.limits.includes("出家規範的發露程序與現代人際道歉須分開"));
  assert.ok(scene.closing.limits.includes("不是逐字歷史實錄"));
  assert.ok(typeof scene.closing.saw === "string" && scene.closing.saw.length > 10);
});

test("step words: MN61/MA14 are EXTRA_PARALLELS originals, T1442 is the registry summary (never merged)", () => {
  const seq = (t) => t.words.join("、");
  assert.ok(extraBlock, "EXTRA_PARALLELS rahula-reflection block exists");
  assert.ok(rahulaRow && rahulaRow.w1 && rahulaRow.w2, "rahula-reflection row has w1/w2");
  assert.equal(rahulaRow.w1.sourceKind, "VERBATIM_CANON"); assert.equal(rahulaRow.w1.accessState, "PRIMARY_CHECKED");
  assert.equal(rahulaRow.w1.locator, "mn61:3.1–6.4");
  assert.equal(rahulaRow.w2.sourceKind, "VERBATIM_CANON"); assert.equal(rahulaRow.w2.accessState, "PRIMARY_CHECKED");
  assert.equal(rahulaRow.w2.locator, "T01, no. 26, 436a19–436b12");
  assert.deepEqual([...S.TRACKS.MN61.words], ["ṭhapetvā", "chaḍḍetvā", "nikkujjitvā", "ukkujjitvā"]);
  for (const word of S.TRACKS.MN61.words) assert.ok(rahulaRow.w1.original.includes(word), "MN61 word in w1.original: " + word);
  assert.deepEqual([...S.TRACKS.MA14.words], ["瀉留少水", "盡瀉棄", "覆著地", "發令仰"]);
  for (const word of S.TRACKS.MA14.words) assert.ok(rahulaRow.w2.original.includes(word), "MA14 word in w2.original: " + word);
  assert.deepEqual([...S.TRACKS.T1442.words], ["留少水", "瀉盡", "傾側", "覆地"]);
  assert.ok(ev("E08B-T1442").support.includes(seq(S.TRACKS.T1442)), "T1442 words are the E08B-T1442 support summary verbatim");
  assert.ok(claim.differences.includes("T1442 則為留少水、倒盡、傾側、覆地"), "differences summary wording for T1442 recorded (second word differs from support)");
  assert.ok(claim.differences.includes("MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰"), "differences summary wording recorded, not presented as MA14 original (see X-1 test for its label)");
  assert.ok(!JSON.stringify(S.TRACKS).includes("傾去多水餘留少許"), "no invented T1442 original wording in TRACKS");
  assert.ok(!JSON.stringify(S.TRACKS).includes("總瀉于地") && !JSON.stringify(S.TRACKS).includes("傾側至地") && !JSON.stringify(S.TRACKS).includes("覆之于地"), "no invented T1442 original wording in TRACKS");
  assert.notEqual(seq(S.TRACKS.MN61), seq(S.TRACKS.T1442));
  assert.notEqual(seq(S.TRACKS.MA14), seq(S.TRACKS.T1442));
  assert.ok(!ev("E08-MA14").support.includes(seq(S.TRACKS.MA14)), "MA 14 own support gives no order, so its order is cited from w2.original, not from support/differences");
});

test("X-1 correction and non-verbatim labelling (T52-T62, against the untouched registry)", () => {
  assert.equal(claim.differences, "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。三本身語意的展開次序及事後處置並不逐字相同。", "registry differences is the untouched summary text (scripts/data not edited)");
  assert.equal(ev("E08B-T1442").title, "《根本說一切有部毘奈耶》卷24", "registry title preserved byte-for-byte");
  assert.equal(ev("E08B-T1442").textKey, "T1442-v24", "textKey unchanged");
  assert.ok(src("scripts/data/evidence-registry.mjs").includes("義淨譯《根本說一切有部毘奈耶》卷二十四"), "R9 archived author field is preserved byte-for-byte (scope gate); the X-1 review is kept, but the displayed T1442 title is the exact registry title (R-26)");
  assert.ok(src("content/reviews/x1-ma14-water-vessel.md").includes("卷第二十五"), "X-1 review (e) grounds the vol-25 display");
  const uses = scene.claimQuotes.map(q => q.use);
  assert.equal(new Set(uses).size, uses.length, "claimQuote use keys are unique");
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel-diff" && q.field === "differences" && q.snippet === "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。"), "vessel-diff is the real registry differences sentence");
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel-ma" && q.field === "differences" && q.snippet === "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰"), "vessel-ma is the real registry summary fragment, not MA14 original wording");
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel" && q.field === "story"), "story vessel quote keeps its own key, separate from vessel-diff");
  const view = src("runtime/stages/rahula.view.mjs");
  assert.ok(view.includes('cqObj("vessel-diff")'), "view renders differences quote under vessel-diff");
  assert.ok(view.includes("登錄摘要，非經文逐字"), "view cites show non-verbatim label");
  assert.ok(view.includes("登錄摘要，非經文逐字；措辭以原文為準"), "differences summary quotes are labelled summary, wording follows the original");
  assert.ok(view.includes("登錄摘要（巴利原詞示意），非經文逐字"), "MN61 Chinese support summary labelled as Pali-indicated summary");
  assert.ok(view.includes("mn61:3.1–6.4") && view.includes("字面示意：置留、棄去、倒覆、翻起"), "MN61 original shows EXTRA locator and literal gloss label");
  assert.ok(view.includes("T01, no. 26, 436a19–436b12"), "MA14 original shows EXTRA locator");
  assert.ok(scene.staticFrames[1].caption.includes("原文") && scene.staticFrames[1].caption.includes("mn61:3.1–6.4") && scene.staticFrames[1].caption.includes("字面示意：置留、棄去、倒覆、翻起") && scene.staticFrames[1].caption.includes("ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā"), "static MN61 frame shows the Pali original with gloss label");
  assert.ok(scene.staticFrames[2].caption.includes("原文") && scene.staticFrames[2].caption.includes("T01, no. 26, 436a19–436b12") && scene.staticFrames[2].caption.includes("瀉留少水、盡瀉棄、覆著地、發令仰") && !scene.staticFrames[2].caption.includes("登錄摘要，非經文逐字"), "static MA14 frame shows the original, not the registry summary");
  assert.ok(scene.staticFrames[3].caption.includes(T1442_ERRATUM) && !scene.staticFrames[3].caption.includes("《根本說一切有部毘奈耶》卷24") && scene.staticFrames[3].caption.includes("登錄摘要，非經文逐字") && scene.staticFrames[3].caption.includes("留少水、瀉盡、傾側、覆地") && !scene.staticFrames[3].caption.includes("傾去多水餘留少許"), "static T1442 frame shows the exact registry title and the registry summary, no invented original");
  assert.ok(scene.closing.saw.includes(T1442_ERRATUM) && !scene.closing.saw.includes("《根本說一切有部毘奈耶》卷24"), "closing shows the X-1 corrected T1442 title with the registry vol24 noted");
});

test("labels and modern-adaptation marking", () => {
  assert.ok(scene.labels.includes("現代改編／示意"));
  assert.ok(scene.labels.includes("示意模型") && scene.labels.includes("藝術重建"));
  assert.ok(scene.staticFrames.length >= 5);
  for (const f of scene.staticFrames) assert.ok(f.caption.startsWith("現代改編／示意"), f.caption.slice(0, 20));
  assert.ok(M.ADAPT === "現代改編／示意");
});

test("static storyboard keeps the elephant simile and verses as literal snippets, not as play", () => {
  const all = scene.staticFrames.map(f => f.caption).join("\n");
  assert.ok(all.includes("王象護鼻／連鼻也用的比喻"));
  assert.ok(all.includes("MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。"));
  assert.ok(scene.quotes.some(q => q.place === "static" && q.snippet.includes("王象")));
  const view = src("runtime/stages/rahula.view.mjs");
  assert.ok(!view.includes("王象護鼻"), "the playable view does not operate the elephant simile");
  assert.ok(scene.related.every(r => typeof r === "string"));
});

test("T1442 origin story is only a literal snippet bound to its witness", () => {
  assert.ok(scene.quotes.some(q => q.witness === "E08B-T1442" && q.snippet === "故意指錯路的個別緣起"));
  const text = JSON.stringify(scene) + src("runtime/stages/rahula.model.mjs");
  assert.ok(!/指錯路|指錯佛陀/.test(src("runtime/stages/rahula.model.mjs")));
  assert.ok(text.includes("指錯"));
});

test("forbidden terms (scores, timers, ranks, ages, status words) absent from all scene text", () => {
  const texts = {
    scene: JSON.stringify(scene),
    model: src("runtime/stages/rahula.model.mjs"), view: src("runtime/stages/rahula.view.mjs"), reducer: src("runtime/stages/rahula.mjs"),
    art: src("runtime/stages/rahula.art.mjs"), style: src("assets/v2/rahula/rahula.style.mjs")
  };
  for (const [k, t] of Object.entries(texts)) { const m = t.match(FORBIDDEN); assert.equal(m, null, `${k} contains forbidden term ${m && m[0]}`); }
  // no network, no storage
  for (const k of ["view", "model", "reducer", "art"]) assert.ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket|setTimeout|setInterval|requestAnimationFrame/.test(texts[k].replace(/\/\/.*$/gm, "")), k);
});

test("modern captions invent no scripture: they never mention the Buddha speaking, names, numbers or places", () => {
  const strings = [M.vesselCaption, M.situationText];
  const g = S.initialGame();
  const captions = [];
  for (let w of S.WITNESSES) { let x = S.reduceGame(g, { type: "SELECT_WITNESS", witness: w }); for (let i = 0; i < 5; i++) { captions.push(M.vesselCaption(x)); x = S.reduceGame(x, { type: "TILT" }); } }
  for (const f of S.FACULTIES) for (const t of ["before", "during"]) captions.push(M.SITUATION[f][t].scene, M.SITUATION[f][t].mirror);
  for (const f of S.FACULTIES) for (const k of Object.keys(M.SITUATION[f].after)) captions.push(M.SITUATION[f].after[k].scene, M.SITUATION[f].after[k].mirror);
  assert.ok(captions.length > 40 && strings.length === 2);
  for (const c of captions) {
    assert.ok(typeof c === "string" && c.length > 3);
    assert.ok(!/佛陀|世尊|羅睺羅|說：|曰/.test(c), c);
    assert.ok(!/\d/.test(c), "no numbers in captions: " + c);
    assert.ok(!/發露|懺悔|道歉|罪/.test(c), "mirror situations never present a confession or apology step: " + c);
  }
});

test("the mirror text never claims moral grading or equates apology with confession", () => {
  const all = JSON.stringify(M.SITUATION);
  assert.ok(!/好孩子|壞|應該|必須|正確|錯誤|善惡/.test(all));
});

test("GAP 1 & 6: build-v2 validates scene and renders complete no-JS static content, published (no draft flag) with AGY-NOTE", () => {
  assert.notEqual(scene.draft, true, "rahula is published");
  assert.ok(src("s/rahula.html").includes(claim.statement), "published page committed");
  assert.ok(src("content/scenes/rahula.scene.mjs").includes("// AGY-NOTE:"));
  const validated = validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, root: ROOT, fileId: "rahula" });
  assert.equal(validated.witnesses.length, 3);
  for (const f of ["content/scenes/rahula.scene.mjs", "runtime/stages/rahula.mjs", "runtime/stages/rahula.model.mjs", "runtime/stages/rahula.view.mjs", "runtime/stages/rahula.art.mjs"]) {
    const txt = src(f);
    scanForbidden(txt, f);
    scanForbidden(txt, f + " (product)", PRODUCT_FORBIDDEN);
  }
  const html = renderScene(scene, validated, { root: ROOT });
  assert.ok(html.includes(claim.statement));
  assert.ok(html.includes(claim.story));
  assert.ok(html.includes(claim.differences));
  assert.ok(html.includes(claim.limitations));
  assert.ok(html.includes("出家規範的發露程序與現代人際道歉須分開"));
  for (const id of scene.witnessesShown) {
    const w = ev(id);
    assert.ok(html.includes(w.title), id + " title in no-JS");
    assert.ok(html.includes(w.locator), id + " locator in no-JS");
    assert.ok(html.includes(w.support), id + " support in no-JS");
    assert.ok(html.includes(w.independence), id + " independence in no-JS");
    assert.ok(html.includes(w.url), id + " url in no-JS");
  }
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), "frame in no-JS");
  const quotes = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
  assert.ok(quotes.length > 0);
  for (const q of quotes) {
    assert.match(q, /data-kind="summary"/);
    assert.ok(q.includes(SUMMARY_LABEL));
  }
});

test("GAP 2 & 7: variant separation, separateNote, verses difference, and full witness+locator citations in view", () => {
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel-t1442" && q.snippet === "T1442 則為留少水、倒盡、傾側、覆地"), "vessel-t1442 is the real registry differences summary fragment");
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel-ma" && q.snippet === "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰"), "vessel-ma is the real registry differences summary fragment");
  assert.ok(scene.claimQuotes.some(q => q.use === "origin" && q.snippet === "另有指錯佛陀住處的緣起"));
  assert.ok(scene.claimQuotes.some(q => q.use === "static" && q.snippet === "MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。"));
  const view = src("runtime/stages/rahula.view.mjs");
  assert.ok(view.includes("data-separate-note"));
  assert.ok(view.includes("SUMMARY_LABEL"));
  assert.ok(view.includes("evidenceCite"));
  assert.ok(view.includes("claimCite"));
  assert.ok(view.includes("僅見於 T1442"));
  assert.ok(view.includes('cqObj("static")'));
  assert.ok(view.includes('cqObj("vessel-t1442")'));
  assert.ok(view.includes('cqObj("vessel-ma")'));
  assert.ok(view.includes("data-closing"), "closing element declares data-closing for boot.mjs ownership");
});

test("GAP 3 & 5: view handles comfort {on} object, dark/light theme variables, non-color markers, and focus hand-off", () => {
  const view = src("runtime/stages/rahula.view.mjs");
  assert.ok(view.includes("ctx.comfort === true || ctx.comfort?.on === true"), "comfort object check");
  assert.ok(!/const\s+calm\s*=\s*!!\s*\(\s*ctx\.comfort\s*\|\|/.test(view), "must not coerce comfort object directly to boolean");
  assert.ok(view.includes("rh-comfort"), "ctx-only comfort class toggled");
  assert.ok(view.includes('html[data-theme="dark"] .rh') && view.includes("prefers-color-scheme:dark"));
  assert.ok(view.includes("var(--ink,") && view.includes("var(--surface,") && view.includes("var(--accent,") && view.includes("var(--on-accent,"));
  assert.ok(view.includes('aria-current="step"') && view.includes("aria-label=\"${STATE_LABEL[st]}：") && view.includes('::before{content:"▸ "}'));
  assert.ok(view.includes('data-el="caption" tabindex="-1"') && view.includes(".focus({ preventScroll: true })"));
  assert.ok(view.includes('aria-label="現代改編／示意：羅睺羅的紙偶'));
  assert.ok(view.includes('aria-label="現代改編／示意：杯子摔破之後的房間'));
});

test("GAP 7: nothing locked in reducer (direct jumps to any part, witness, or faculty allowed from start)", () => {
  const g0 = S.initialGame();
  assert.equal(S.reduceGame(g0, { type: "GOTO_PART", part: "closing" }).part, "closing");
  assert.equal(S.reduceGame(g0, { type: "GOTO_PART", part: "mirror" }).part, "mirror");
  assert.equal(S.reduceGame(g0, { type: "SELECT_WITNESS", witness: "T1442" }).witness, "T1442");
  assert.equal(S.reduceGame(g0, { type: "PICK_FACULTY", faculty: "body" }).faculty, "body");
});

test("R-32/X-1: static heading is neutral over three witnesses and T1442 shows vol25 with the registry vol24 declared", () => {
  const html = src("s/rahula.html");
  assert.equal(scene.witnessesShown.length, 3, "three witnesses shown (MN61, MA14, T1442)");
  assert.ok(html.includes("<h3>傳本之間的差異</h3>"), "R-32 static heading uses neutral wording over three witnesses");
  assert.ok(!html.includes("兩個版本的差異"), "R-32 static heading no longer miscounts three witnesses as two versions");
  assert.ok(html.includes(T1442_ERRATUM), "static page shows T1442 vol25 per X-1 with the registry vol24 declared");
  assert.ok(html.includes("<dt>登錄書目</dt><dd>《根本說一切有部毘奈耶》卷24</dd>"), "registry title stays visible in its own 登錄書目 row");
  assert.equal(html.replace(/<script[\s\S]*?<\/script>/g, "").split("《根本說一切有部毘奈耶》卷24").length - 1, 1, "the uncorrected vol24 title is visible only in the 登錄書目 row (the embedded registry data keeps it verbatim)");
  for (const id of scene.witnessesShown) if (id !== "E08B-T1442") assert.equal(scene.witnessInfo[id].title, ev(id).title, id + " witnessInfo title is the exact registry title");
  assert.ok(scene.staticFrames[3].caption.includes(T1442_ERRATUM) && T1442_ERRATUM.includes("登錄書目作" + ev("E08B-T1442").title.replace("《根本說一切有部毘奈耶》", "")), "X-1 static T1442 frame caption shows vol25 and declares the registry volume");
  assert.ok(scene.closing.saw.includes(T1442_ERRATUM), "X-1 closing.saw shows vol25 with the registry vol24 declared");
});
