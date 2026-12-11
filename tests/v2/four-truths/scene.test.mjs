import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/four-truths.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];

function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  return strings({ ...rest, saw: closing.saw }).concat(strings(text));
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E17-SN5611", "E17-SA379"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "four-truths");
  assert.equal(scene.title, "四項任務");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "配");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 2);
  const seen = new Set();
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
    const value = evidence(q.witness)[q.field];
    assert.equal(typeof value, "string");
    assert.ok(q.snippet.length >= 6, "snippet is not trivial");
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
    seen.add(q.witness);
  }
  assert.equal(seen.size, 2, "both witnesses are quoted");
});

test("negative: a quote bound to the wrong witness fails the literal check", () => {
  const [a, b] = scene.quotes;
  assert.ok(!evidence(b.witness)[b.field].includes(a.snippet), "the first witness snippet must not occur in the second witness text");
  assert.ok(!evidence(a.witness)[a.field].includes(b.snippet), "the second witness snippet must not occur in the first witness text");
  const altered = a.snippet.replace("知、應知", "知、應修");
  assert.notEqual(altered, a.snippet);
  assert.ok(!evidence(a.witness)[a.field].includes(altered));
});

test("tile and position texts are literal substrings of the named claim field, captioned with its id and field name", () => {
  assert.equal(extras.truthClaimId, claim.id);
  assert.equal(extras.truthField, "story");
  assert.equal(typeof claim[extras.truthField], "string");
  assert.equal(extras.truths.length, 4);
  const keys = new Set();
  for (const t of extras.truths) {
    assert.ok(!keys.has(t.key), "distinct keys");
    keys.add(t.key);
    assert.ok(claim.story.includes(t.label), `label not in story: ${t.label}`);
    assert.ok(claim.story.includes(t.taskText), `task text not in story: ${t.taskText}`);
    assert.ok(t.taskText.includes(t.label) || t.label === "苦", `task text names its position: ${t.taskText}`);
  }
  // the four registry pairings, as the story states them
  assert.deepEqual(extras.truths.map((t) => t.taskText), ["苦應充分認識", "苦的集起應斷除", "苦的止息應親自證知", "走向止息的道路應修習"]);
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim (differences stay apparatus, never reworded)", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "財", "分數", "得分", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報", "欠", "債"];
test("modern adaptation text has no merit points, money, cancel-your-wrongs or debt wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "配對答錯要扣分數，還有排名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "憍陳如", "諸天", "波羅奈", "鹿野苑"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => evidence(id)[f] || ""))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "苦要先認識清楚，集起要斷除乾淨。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
