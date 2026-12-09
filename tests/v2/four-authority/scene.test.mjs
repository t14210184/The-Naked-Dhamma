import test from "node:test";
import assert from "node:assert/strict";
import scene from "../../../content/scenes/four-authority.scene.mjs";
import * as data from "../../../runtime/stages/four-authority.data.mjs";
import { SCROLLS, SOURCES } from "../../../runtime/stages/four-authority.data.mjs";
import * as claimsMod from "../../../scripts/data/claims-registry.mjs";
import * as evMod from "../../../scripts/data/evidence-registry.mjs";
import { readFileSync } from "node:fs";
import { validateScene, renderScene, loadRegistry, DEFAULT_ROOT, SUMMARY_LABEL } from "../../../scripts/build-v2.mjs";

const buildReg = await loadRegistry(DEFAULT_ROOT);

const claim = Object.values(claimsMod).filter(Array.isArray).flat().find((c) => c && c.id === "C01-001-R9-01");
const evid = (id) => Object.values(evMod).filter(Array.isArray).flat().find((e) => e && e.id === id);
const textOf = (v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(textOf) : v && typeof v === "object" ? Object.values(v).flatMap(textOf) : []);

test("scene shape and claim binding", () => {
  assert.equal(scene.id, "four-authority");
  assert.equal(scene.claim, "C01-001-R9-01");
  assert.ok(claim, "claim exists in registry");
  assert.equal(claim.scopeStatus, "CORE");
  for (const k of ["title", "invite", "verbLabel"]) assert.equal(typeof scene[k], "string");
  assert.equal(scene.verbLabel, "對照");
  assert.ok(Array.isArray(scene.labels) && scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => f.caption.includes("現代改編／示意")));
  assert.ok(scene.closing.saw && scene.closing.limits);
  assert.ok(Array.isArray(scene.related));
});

test("witnesses are CORE and list the claim", () => {
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  for (const id of scene.witnessesShown) {
    const e = evid(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes("C01-001-R9-01"), id);
  }
});

test("every quote snippet is literally in the named registry field", () => {
  assert.ok(scene.quotes.length >= 4);
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    const field = evid(q.witness)[q.field];
    assert.equal(typeof field, "string", q.field);
    assert.ok(field.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
  }
  for (const q of scene.claimQuotes) assert.ok(claim[q.field].includes(q.snippet), `claim.${q.field} lacks: ${q.snippet}`);
});

test("closing.limits is the registry limitations text verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

test("data module scripture strings are literal registry snippets", () => {
  for (const label of Object.values(data.SOURCE_LABEL)) assert.ok(claim.story.includes(label), label);
  for (const w of Object.values(data.SOURCE_NOTE)) for (const note of Object.values(w)) assert.ok(claim.differences.includes(note), note);
  assert.ok(claim.limitations.includes(data.TRAY_LIMIT));
  assert.equal(data.TRAY_LABEL, "暫存（本作品設計）");
  for (const w of data.WITNESSES) {
    const spec = data.WITNESS[w];
    for (const ev of spec.evidence) {
      const e = evid(ev.id);
      assert.equal(e.title, ev.title);
      assert.equal(e.locator, ev.locator);
    }
    assert.ok(spec.evidence.some((ev) => evid(ev.id).independence.includes(spec.independence)), w);
  }
  const joined = data.WITNESS.pali.evidence.map((e) => e.locator).join("\n");
  for (const part of data.LOCATOR_SHORT.pali.split(" ／ ")) assert.ok(joined.includes(part), part);
  assert.ok(data.WITNESS.da2.evidence[0].locator.includes(data.LOCATOR_SHORT.da2));
  // The Pali family is one family: both evidence items share one arrangement.
  assert.deepEqual(data.WITNESS.pali.evidence.map((e) => e.id), ["E01-DN16-F", "E01-AN4.180-F"]);
  assert.deepEqual([...data.WITNESS.da2.shelves], ["jing", "lu", "fa"]);
  assert.equal(data.SHELF_LABEL.fa, "法");
});

test("forbidden product terms are absent from all scene and data text", () => {
  const all = [...textOf(scene), ...textOf(data.SOURCE_LABEL), ...textOf(data.SOURCE_NOTE), ...textOf(data.WITNESS), data.TRAY_LABEL, data.TRAY_LIMIT].join("\n");
  const banned = /分數|得分|積分|點數|排行|排名|徽章|星星|連勝|連續|計時|倒數|限時|成就|獎勵|過關|挑戰成功|score|streak|badge|ranking|timer|points?\b|讚同|贊成|斥責|反對|答對|答錯|正確答案/;
  // Registry quotes may legitimately contain 讚同／斥責 / 贊成或反對; check the modern text only.
  const modern = [scene.invite, scene.verbLabel, ...scene.labels, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, scene.title].join("\n");
  assert.doesNotMatch(modern, banned);
  assert.doesNotMatch(all.replace(/不先讚同／斥責|贊成或反對/g, ""), banned);
});

test("modern text invents no names, numbers or places", () => {
  const modern = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw].join("");
  assert.doesNotMatch(modern, /[0-9０-９]/, "no numerals in modern text");
  assert.doesNotMatch(modern, /阿難|舍利弗|拘尸那羅|波婆|純陀|佛陀說：|「世尊/);
});

test("traveller count in scene text matches the five scrolls; sources stay four", () => {
  assert.equal(SCROLLS.length, 5);
  assert.equal(SOURCES.length, 4);
  assert.ok(!textOf(scene).join("\n").includes("四位旅人"), "no scene string says 四位旅人");
  assert.ok(scene.closing.saw.includes("五位旅人"), "closing.saw says 五位旅人");
  assert.ok(scene.closing.saw.startsWith("五位旅人各自說了聽自四類來源中的哪一類。"), "closing.saw opening counts five travellers against the four source types");
});

test("T36-T44/T46: interactive view labels registry summaries at the quote, never as original wording", () => {
  const src = readFileSync(new URL("../../../runtime/stages/four-authority.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes("登錄摘要，非經文逐字"), "view carries the non-verbatim disclaimer at the quotes");
  assert.ok(!src.includes("原文稱呼"), "SOURCE_NOTE (claim differences) is no longer presented as original wording (T46)");
  assert.ok(src.includes("locatorOf(c.witness)"), "evidence cites attach the witness locator at the quote (T36-T40)");
  assert.ok(src.includes("esc(scene.claim)"), "claim cites attach the claim ID at the quote (T41-T44)");
});

test("static (no-JS) path: quote blockquotes carry the summary label; evidence blocks also carry title+locator (renderScene)", () => {
  const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const v = validateScene(scene, { claims: buildReg.claims, evidence: buildReg.evidence, root: DEFAULT_ROOT, fileId: scene.id });
  const html = renderScene(scene, v, { root: DEFAULT_ROOT });
  const blockquotes = html.match(/<blockquote class="reg"[\s\S]*?<\/blockquote>/g) || [];
  for (const q of scene.quotes) {
    const bq = blockquotes.find((b) => b.includes(escH(q.snippet)));
    assert.ok(bq, `${q.witness}.${q.field} snippet in a static blockquote`);
    assert.ok(bq.includes(SUMMARY_LABEL), `${q.witness}.${q.field} static blockquote states summary-not-scripture`);
    const w = evid(q.witness);
    assert.ok(bq.includes(escH(w.title)) && bq.includes(escH(w.locator)), `${q.witness}.${q.field} static blockquote carries title+locator in the same block`);
  }
  for (const q of scene.claimQuotes) {
    const bq = blockquotes.find((b) => b.includes(escH(q.snippet)));
    assert.ok(bq, `claim.${q.field} snippet in a static blockquote`);
    assert.ok(bq.includes(SUMMARY_LABEL), `claim.${q.field} static blockquote states summary-not-scripture`);
  }
});

test("pali witness (DN16 + AN4.180) counts as ONE tradition, not two", () => {
  const traditionOf = (id) => data.WITNESSES.find((w) => data.WITNESS[w].evidence.some((e) => e.id === id));
  assert.equal(traditionOf("E01-DN16-F"), "pali");
  assert.equal(traditionOf("E01-AN4.180-F"), traditionOf("E01-DN16-F"), "DN16 and AN4.180 share the single pali tradition");
  assert.equal(new Set(scene.witnessesShown.map(traditionOf)).size, 2, "distinct traditions among witnessesShown: pali (once) + da2, not 3");
});
