import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import scene from "../../../content/scenes/rahula.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import { validateScene, renderScene, SUMMARY_LABEL, scanForbidden, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";
import * as S from "../../../runtime/stages/rahula.mjs";
import * as M from "../../../runtime/stages/rahula.model.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

const claim = R9_CORE_CLAIMS.find(c => c.id === scene.claim);
const ev = id => R9_CORE_EVIDENCE.find(e => e.id === id);
const src = f => readFileSync(new URL("../../../" + f, import.meta.url), "utf8");

const FORBIDDEN = /分數|得分|積分|計分|評分|徽章|星星|星等|排名|排行|計時|倒數|連勝|成就|答對|答錯|正確答案|錯誤答案|對錯|懲罰|獎勵|解鎖|抽獎|歲|沙彌|年幼/;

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

test("witness title and locator shown on stage are exact registry copies", () => {
  for (const [id, w] of Object.entries(scene.witnessInfo)) {
    assert.equal(w.title, ev(id).title); assert.equal(w.locator, ev(id).locator);
  }
  assert.deepEqual(Object.keys(scene.witnessInfo).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations text verbatim; the confession/apology limit is present", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.ok(scene.closing.limits.includes("出家規範的發露程序與現代人際道歉須分開"));
  assert.ok(scene.closing.limits.includes("不是逐字歷史實錄"));
  assert.ok(typeof scene.closing.saw === "string" && scene.closing.saw.length > 10);
});

test("step words in the reducer are exact registry wording of the field they cite (never merged)", () => {
  const seq = (t) => t.words.join("、");
  assert.ok(ev("E08-MN61").support.includes(seq(S.TRACKS.MN61)));
  assert.ok(ev("E08B-T1442").support.includes(seq(S.TRACKS.T1442)));
  assert.ok(claim.differences.includes("MN 61、MA 14 水器次序為" + seq(S.TRACKS.MA14)));
  assert.ok(claim.differences.includes("T1442 則為留少水、倒盡、傾側、覆地"), "differences wording for T1442 recorded");
  assert.notEqual(seq(S.TRACKS.MN61), seq(S.TRACKS.T1442));
  assert.ok(!ev("E08-MA14").support.includes(seq(S.TRACKS.MA14)), "MA 14 own support gives no order, so its order is cited from differences");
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

test("GAP 1 & 6: build-v2 validates scene and renders complete no-JS static content with draft:true and AGY-NOTE", () => {
  assert.equal(scene.draft, true);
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
  assert.ok(scene.claimQuotes.some(q => q.use === "vessel-t1442" && q.snippet === "T1442 則為留少水、倒盡、傾側、覆地"));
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
