import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/velama.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// strings from the scene, split into registry-copied text and modern adaptation text.
// extras hold registry quotations (gift lists, comparisons, witness titles) and are not modern text.
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙"));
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
  assert.deepEqual([...scene.witnessesShown], ["E00-AN9.20", "E00-MA155"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "velama");
  assert.equal(scene.title, "大施的清單");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "擺");
  assert.ok(scene.labels.includes("現代改編"));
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

test("a quote bound to the wrong witness fails the literal-substring check (negative case)", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is a second witness to confuse with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  // sensitivity of the check itself: a fabricated snippet occurs in neither witness
  const fake = "隨藍大施與過去世的功德價格";
  for (const id of scene.witnessesShown) assert.ok(!evidence(id).support.includes(fake), fake);
});

test("gift lists and comparison cards are literal registry text, kept separate per witness", () => {
  for (const group of [extras.giftLists, extras.comparisons]) {
    assert.deepEqual(Object.keys(group).sort(), ["ma", "pali"]);
    for (const [side, entry] of Object.entries(group)) {
      assert.equal(entry.sourceId, "C00-002-R9-01", side);
      assert.ok(CLAIM_FIELDS.includes(entry.field), `${side}.${entry.field}`);
      const value = claim[entry.field];
      assert.equal(typeof value, "string");
      assert.ok(value.includes(entry.snippet), `${side} snippet lacks: ${entry.snippet}`);
      assert.ok(entry.snippet.length >= 6, "snippet is not trivial");
    }
    // the two witnesses are not merged: the pali entry names AN, the ma entry names MA,
    // and in the registry text the pali passage comes before the ma passage.
    assert.ok(group.pali.snippet.startsWith("AN"), "pali entry is the AN passage: " + group.pali.snippet);
    assert.ok(group.ma.snippet.startsWith("MA155"), "ma entry is the MA passage: " + group.ma.snippet);
    assert.ok(claim.differences.indexOf(group.pali.snippet) < claim.differences.indexOf(group.ma.snippet), "registry order preserved");
    assert.notEqual(group.pali.snippet, group.ma.snippet);
  }
});

test("a gift-list snippet bound to the wrong side fails (negative case)", () => {
  // swapping the labels must be caught: the AN snippet does not start with the MA marker and vice versa
  assert.ok(!extras.giftLists.ma.snippet.startsWith("AN 9.20"), "ma entry must not carry the AN list");
  assert.ok(!extras.giftLists.pali.snippet.startsWith("MA155"), "pali entry must not carry the MA list");
  assert.ok(!extras.comparisons.ma.snippet.startsWith("AN9.20"), "ma entry must not carry the AN comparison");
  assert.ok(!extras.comparisons.pali.snippet.startsWith("MA155"), "pali entry must not carry the MA comparison");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("隨藍", "隨蘭");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
  const g = extras.giftLists.pali;
  const alteredGift = g.snippet.replace("金盤", "金盂");
  assert.notEqual(alteredGift, g.snippet);
  assert.ok(!claim[g.field].includes(alteredGift));
});

const FORBIDDEN = ["功德", "金錢", "錢", "財", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "價格", "保證", "福報"];
test("modern adaptation text has no merit numbers, money, scores or ranking wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "擺出清單可以得到功德點數，還能排名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  for (const s of adaptationStrings()) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "隨藍", "給孤獨", "長者", "梵志", "舍衛", "王舍"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("no person is turned into a tappable gift frame in the modern text (negative check)", () => {
  // the registry summary lists a person among the ancient gifts; that stays as quoted text only.
  for (const s of adaptationStrings()) assert.ok(!s.includes("女子"), s);
  assert.ok(FORBIDDEN.length > 0 && adaptationStrings().some((s) => s.includes("不做成可以點選的格子")), "the note separating quoted text from frames is present");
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

test("every registry quote is captioned as a register summary with its source id and field", () => {
  assert.ok(text.citeQuote("E00-AN9.20", "support").includes("（登錄摘要，非經文逐字）"));
  assert.ok(text.citeQuote("E00-AN9.20", "support").includes("E00-AN9.20"));
  assert.ok(text.citeQuote("E00-AN9.20", "support").includes("support"));
  assert.ok(text.citeQuote("C00-002-R9-01", "differences").includes("C00-002-R9-01"));
  assert.ok(text.citeQuote("C00-002-R9-01", "differences").includes("differences"));
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "隨藍把八萬四千件寶物全部送給有德行的人，所以果報最大。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("經文原句見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
