import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/food.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C15-002-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E23-KD6", "E23-T1428", "E23-T1435"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "food");
  assert.equal(scene.title, "受食三查");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "查");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 3);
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
  assert.equal(seen.size, 3, "all three witnesses are quoted");
});

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown.filter((id) => id !== q.witness)) {
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("明知為己殺", "明知為人殺");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the three check cards are literal witness summaries, one per question and never merged", () => {
  const { seen, heard, suspected } = extras.checkCards;
  for (const [question, entry] of Object.entries(extras.checkCards)) {
    assert.ok(scene.witnessesShown.includes(entry.sourceId), question);
    assert.equal(entry.field, "support", question);
    assert.ok(entry.snippet.length >= 10, "card snippet is not trivial");
    assert.ok(evidence(entry.sourceId).support.includes(entry.snippet), `${question}: ${entry.sourceId}.support lacks: ${entry.snippet}`);
  }
  // each card carries exactly the closing quote for its own witness, in the same field
  for (const entry of [seen, heard, suspected]) {
    assert.ok(scene.quotes.some((q) => q.witness === entry.sourceId && q.field === entry.field && q.snippet === entry.snippet), entry.sourceId);
  }
  assert.notEqual(seen.snippet, heard.snippet);
  assert.notEqual(heard.snippet, suspected.snippet);
  assert.notEqual(seen.snippet, suspected.snippet);
});

test("negative: a check card bound to the wrong witness fails the literal-substring check", () => {
  for (const [question, entry] of Object.entries(extras.checkCards)) {
    for (const other of scene.witnessesShown.filter((id) => id !== entry.sourceId)) {
      assert.ok(!evidence(other)[entry.field].includes(entry.snippet), `${question} snippet must not occur in ${other}.${entry.field}`);
    }
  }
  const altered = extras.checkCards.seen.snippet.replace("見聞疑三項", "見聞疑二項");
  assert.notEqual(altered, extras.checkCards.seen.snippet);
  assert.ok(!evidence("E23-KD6").support.includes(altered), "altered seen snippet must not occur in E23-KD6.support");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C15-002-R9-01"), cite);
  }
  for (const question of ["seen", "heard", "suspected"]) {
    const entry = extras.checkCards[question];
    const cite = text.citeQuote(entry.sourceId, entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
  }
  assert.equal(text.tag, "現代改編／示意");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits and extras.differences are the registry fields, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.equal(extras.differences, claim.differences);
});

const FORBIDDEN = ["功德", "分數", "得分", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬"];
test("modern adaptation text has no merit points, money, rankings, timers or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "看碗裡的東西就決定去留，按功德排名得到點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry; the bowl never decides alone", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C15-002"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "將軍", "沙門"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  // the modern framing always routes through the three checks, never the bowl contents alone
  assert.ok(text.readoutNote.includes("不單獨決定") && text.readoutNote.includes("逐項看"), text.readoutNote);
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
  const invented = "碗裡沒有肉，就可以放心食用。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/food.html shows the full story, the verbatim apparatus, and every source", () => {
  const html = readFileSync(new URL("../../../s/food.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="food"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present");
  assert.ok(html.includes(claim.limitations), "limitations present");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
    assert.ok(html.includes(`登錄欄位：${q.field}`), `quote field captioned: ${q.field}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  assert.ok(html.includes("命題 C15-002-R9-01"), "claim id captioned");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${id}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("未見、未聞、未疑", "見、聞、疑")), "mutated story must not be present");
});
