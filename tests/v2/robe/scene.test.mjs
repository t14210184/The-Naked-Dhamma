import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/robe.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-006-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// strings from the scene, split into registry-copied text and modern adaptation text.
// extras hold registry quotations (witness titles, gratitude passages) and are not modern text.
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  // The title is a literal substring of the claim statement, so it is registry text, not adaptation.
  const { quotes, closing, witnessesShown, claim: c, id, related, title, ...rest } = scene;
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-MN142", "E00-MA180"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "robe");
  assert.equal(scene.title, "瞿曇彌贈衣");
  assert.ok(claim.statement.includes(scene.title), "title is a literal substring of the claim statement");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "施");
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
  const fake = "新衣三求與法恩的功德價格";
  for (const id of scene.witnessesShown) assert.ok(!evidence(id).support.includes(fake), fake);
});

test("gratitude passages are literal registry text, kept separate per witness", () => {
  assert.deepEqual(Object.keys(extras.gratitude).sort(), ["ma", "pali"]);
  for (const [side, entry] of Object.entries(extras.gratitude)) {
    assert.equal(entry.sourceId, "C00-006-R9-01", side);
    assert.ok(CLAIM_FIELDS.includes(entry.field), `${side}.${entry.field}`);
    const value = claim[entry.field];
    assert.equal(typeof value, "string");
    assert.ok(value.includes(entry.snippet), `${side} snippet lacks: ${entry.snippet}`);
    assert.ok(entry.snippet.length >= 6, "snippet is not trivial");
  }
  // the two witnesses are not merged: the pali passage names the MN locator and Ananda speaking,
  // the ma passage keeps the Buddha himself responding; registry order is preserved.
  assert.ok(extras.gratitude.pali.snippet.startsWith("MN 142"), "pali entry is the MN passage: " + extras.gratitude.pali.snippet);
  assert.ok(extras.gratitude.pali.snippet.includes("由阿難陳述"), "pali entry: Ananda speaks");
  assert.ok(extras.gratitude.ma.snippet.includes("親自回應"), "ma entry: the Buddha responds himself");
  assert.ok(claim.differences.indexOf(extras.gratitude.pali.snippet) < claim.differences.indexOf(extras.gratitude.ma.snippet), "registry order preserved");
  assert.notEqual(extras.gratitude.pali.snippet, extras.gratitude.ma.snippet);
});

test("a gratitude passage bound to the wrong side fails (negative case)", () => {
  // swapping the labels must be caught: the MN snippet carries the MN locator and Ananda speaking,
  // the MA snippet carries the Buddha responding himself.
  assert.ok(!extras.gratitude.ma.snippet.startsWith("MN 142"), "ma entry must not carry the MN passage");
  assert.ok(!extras.gratitude.pali.snippet.includes("親自回應"), "pali entry must not carry the MA responding passage");
  assert.ok(!extras.gratitude.ma.snippet.includes("由阿難陳述"), "ma entry must not carry the MN Ananda-speaking passage");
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
  const altered = q.snippet.replace("三求", "三請");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
  const g = extras.gratitude.ma;
  const alteredGratitude = g.snippet.replace("親自回應", "親自回答");
  assert.notEqual(alteredGratitude, g.snippet);
  assert.ok(!claim[g.field].includes(alteredGratitude));
});

const FORBIDDEN = ["功德", "金錢", "錢", "財", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "消除", "贖", "福報", "捐", "羊", "欠", "債", "保證", "價格"];
test("modern adaptation text has no merit numbers, money, scores or ranking wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "施出新衣可以得到功德點數，還能排名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  for (const s of adaptationStrings()) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text;
  // 佛陀 and 僧眾 are the two registry destination words the interaction is built on.
  for (const s of adaptationStrings()) for (const w of ["瞿曇彌", "阿難", "大生主", "比丘", "世尊", "舍衛", "王舍", "祇樹", "居士", "國王"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  assert.ok(claim.story.includes("佛陀") && claim.story.includes("施給僧眾"), "destination words are registry words");
});

test("modern text invents no dialogue: no quotation speech is put in anyone's mouth", () => {
  for (const s of adaptationStrings()) {
    // 「再試一次」is a button label being pointed at, not speech put in anyone's mouth.
    assert.ok(!s.replaceAll("「再試一次」", "").includes("「"), "bracketed invented speech in: " + s);
    assert.ok(!/佛陀說|佛陀答|阿難說|她說|他說/.test(s), "attributed invented speech in: " + s);
  }
  // sensitivity: a fabricated Buddha-speech line would be caught
  assert.ok(/佛陀說/.test("佛陀說：把衣裳施給僧眾。"));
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
  assert.ok(text.citeQuote("E00-MN142", "support").includes("（登錄摘要，非經文逐字）"));
  assert.ok(text.citeQuote("E00-MN142", "support").includes("E00-MN142"));
  assert.ok(text.citeQuote("E00-MN142", "support").includes("support"));
  assert.ok(text.citeQuote("E00-MA180", "support").includes("E00-MA180"));
  assert.ok(text.citeQuote("C00-006-R9-01", "differences").includes("C00-006-R9-01"));
  assert.ok(text.citeQuote("C00-006-R9-01", "differences").includes("differences"));
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "瞿曇彌把親手做的新衣送給佛陀，所以得到最大的功德。";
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
