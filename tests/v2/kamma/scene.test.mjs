import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/kamma.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-013-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CASES = ["first", "second", "third", "fourth"];
const JUDGMENTS = claim.kammaPresentation.judgments;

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
  assert.deepEqual([...scene.witnessesShown], ["E00-MN136", "E00-MA171"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "kamma");
  assert.equal(scene.title, "四例分開看");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "觀察");
  assert.ok(scene.labels.includes("現代改編"));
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

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const q = scene.quotes[0];
  assert.ok(q.snippet.includes("四例"), q.snippet);
  const altered = q.snippet.replace("四例", "五例");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
  const q2 = scene.quotes[1];
  assert.ok(q2.snippet.includes("四例"), q2.snippet);
  assert.ok(!evidence(q2.witness)[q2.field].includes(q2.snippet.replace("四例", "五例")), "mutated second snippet must not occur either");
});

test("every case card is the exact registry judgment row for its person, in row order, never merged", () => {
  assert.equal(JUDGMENTS.length, 4, "registry records four judgment rows");
  assert.deepEqual(Object.keys(extras.caseCards), CASES);
  CASES.forEach((c, i) => {
    const entry = extras.caseCards[c];
    const [title, accepted, rejected] = JUDGMENTS[i];
    assert.equal(entry.sourceId, "C00-013-R9-01");
    assert.equal(entry.field, "kammaPresentation.judgments");
    assert.equal(entry.titleSnippet, title, `${c} title is registry row ${i}`);
    assert.equal(entry.acceptedSnippet, accepted, `${c} accepted is registry row ${i}`);
    assert.equal(entry.rejectedSnippet, rejected, `${c} rejected is registry row ${i}`);
    assert.ok(entry.titleSnippet.length >= 6 && entry.acceptedSnippet.length >= 6 && entry.rejectedSnippet.length >= 6);
  });
  const titles = CASES.map((c) => extras.caseCards[c].titleSnippet);
  assert.equal(new Set(titles).size, 4, "four separately-listed outcomes stay distinct");
});

test("negative: a case card bound to the wrong judgment row fails", () => {
  const { first, second, third, fourth } = extras.caseCards;
  // first and second accepted snippets differ: swapping them breaks the row binding.
  assert.notEqual(first.acceptedSnippet, second.acceptedSnippet);
  assert.ok(!JUDGMENTS[0].join("").includes(second.acceptedSnippet), "second row's accepted text must not occur in the first row");
  assert.ok(!JUDGMENTS[1].join("").includes(first.acceptedSnippet), "first row's accepted text must not occur in the second row");
  // Altering the fourth title towards the third title puts it on the wrong row: row equality catches it.
  const altered = fourth.titleSnippet.replace("惡趣", "善趣");
  assert.equal(altered, third.titleSnippet, "the alteration lands on the third row instead");
  assert.notEqual(altered, fourth.titleSnippet);
  assert.ok(!JUDGMENTS[3].join("").includes(altered), "altered title must not occur in the fourth row");
  // A fabricated universal claim must not occur in any row.
  for (const row of JUDGMENTS) assert.ok(!row.join("").includes("人人必然如此"), "fabricated claim must not occur in any judgment row");
});

test("every quote caption carries the claim/evidence ID, the real field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(claim.id, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(claim.id) && cite.includes(q.witness) && cite.includes(q.field), cite);
  }
  for (const c of CASES) {
    const entry = extras.caseCards[c];
    const cite = text.citeClaim(entry.sourceId, entry.field);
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

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬", "成就", "獎勵"];
test("modern adaptation text has no merit numbers, rankings, money or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "四例併成一張表，按功德排名，得到點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern adaptation text never infers a person's past from a present result (negations only)", () => {
  for (const s of adaptationStrings()) {
    if (s.includes("倒推") || s.includes("反推")) assert.ok(s.includes("不"), `reverse inference without negation in: ${s}`);
  }
  const fake = "由此結果倒推這個人過去做過惡事";
  assert.ok(fake.includes("倒推") && !fake.includes("不"), "scan is sensitive to a positive reverse inference");
  assert.ok(adaptationStrings().some((s) => s.includes("不倒推") || s.includes("不由")), "the negation is stated somewhere");
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry IDs by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C00-013"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "三彌提", "優陀夷", "大周那", "遊行者", "舍衛", "王舍", "祇樹", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "由此結果就能倒推這個人過去做過惡事。";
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

test("stage art sources carry no identifiable Buddha markers (featureless heads only)", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/kamma.view.mjs", import.meta.url), "utf8");
  const styleSrc = readFileSync(new URL("../../../runtime/stages/kamma.style.mjs", import.meta.url), "utf8");
  for (const w of ["佛", "菩薩", "如來", "世尊", "halo", "光環", "肉髻"]) {
    assert.ok(!viewSrc.toLowerCase().includes(w.toLowerCase()), `"${w}" in kamma.view.mjs`);
    assert.ok(!styleSrc.toLowerCase().includes(w.toLowerCase()), `"${w}" in kamma.style.mjs`);
  }
  assert.ok(viewSrc.includes("featureless"), "view states heads are featureless");
});

test("no-JS page s/kamma.html shows the full story, the verbatim apparatus, and both sources", () => {
  const html = readFileSync(new URL("../../../s/kamma.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="kamma"'), "stage host present");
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
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("四種善", "三種善")), "mutated story must not be present");
});
