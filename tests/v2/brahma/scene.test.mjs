import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/brahma.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-017-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const STEP_ORDER = ["first", "wish", "creator", "followers", "memory", "net", "release"];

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
  assert.deepEqual([...scene.witnessesShown], ["E00-BRAHMA-DN1", "E00-BRAHMA-DA21"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "brahma");
  assert.equal(scene.title, "先到不等於創造");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "重播");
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

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("造物者", "創造者");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the seven step cards are literal claim-story summaries, in story order and never merged", () => {
  assert.deepEqual(Object.keys(extras.stepCards), STEP_ORDER);
  const indexes = [];
  for (const step of STEP_ORDER) {
    const entry = extras.stepCards[step];
    assert.equal(entry.sourceId, "C00-017-R9-01", step);
    assert.equal(entry.field, "story", step);
    assert.ok(entry.snippet.length >= 10, `step snippet is not trivial: ${step}`);
    assert.ok(claim.story.includes(entry.snippet), `claim.story lacks ${step}: ${entry.snippet}`);
    indexes.push(claim.story.indexOf(entry.snippet));
  }
  for (let i = 1; i < indexes.length; i++) assert.ok(indexes[i] > indexes[i - 1], `step ${STEP_ORDER[i]} must follow ${STEP_ORDER[i - 1]} in the story`);
  assert.equal(new Set(STEP_ORDER.map((s) => extras.stepCards[s].snippet)).size, STEP_ORDER.length, "step snippets are distinct");
  // the creator step keeps the registry framing: it records the firstcomer's own thought, not narration
  assert.ok(extras.stepCards.creator.snippet.startsWith("他心想"), "creator snippet keeps the registry thought framing");
});

test("negative: a step card bound to the wrong step or with altered wording fails", () => {
  const { creator, followers } = extras.stepCards;
  // Swapping the bindings would invert the story order: the order check catches it.
  assert.ok(!(claim.story.indexOf(followers.snippet) < claim.story.indexOf(creator.snippet)), "swapped order must fail");
  const altered = creator.snippet.replace("創造", "製造");
  assert.notEqual(altered, creator.snippet);
  assert.ok(!claim.story.includes(altered), "altered creator snippet must not occur in claim.story");
  const wrongField = followers.snippet.replace("所造", "所作");
  assert.notEqual(wrongField, followers.snippet);
  assert.ok(!claim.story.includes(wrongField), "altered followers snippet must not occur in claim.story");
  // a step snippet bound to another step's position is caught by the increasing-index check
  const swapped = [...STEP_ORDER];
  [swapped[2], swapped[3]] = [swapped[3], swapped[2]];
  const swappedIndexes = swapped.map((s) => claim.story.indexOf(extras.stepCards[s].snippet));
  assert.ok(swappedIndexes.some((v, i) => i > 0 && v < swappedIndexes[i - 1]), "swapped step order must not be increasing");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-017-R9-01"), cite);
  }
  for (const step of STEP_ORDER) {
    const entry = extras.stepCards[step];
    const cite = text.citeClaim(entry.field);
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

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬"];
test("modern adaptation text has no merit numbers, rankings, money or cancel-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "先到的人創造後來者就拿到點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C00-017"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "梵天", "大梵", "舍衛", "王舍"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "先到者親手創造了後來者的身體。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts besides the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/brahma.html shows the full story, the verbatim apparatus, and both sources", () => {
  const html = readFileSync(new URL("../../../s/brahma.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="brahma"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences verbatim");
  assert.ok(html.includes(claim.limitations), "limitations verbatim");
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
  assert.ok(!html.includes(claim.story.replace("兩個早期經典", "三個早期經典")), "mutated story must not be present");
});

test("scene source does not import or mutate the registry", () => {
  const src = readFileSync(new URL("../../../content/scenes/brahma.scene.mjs", import.meta.url), "utf8");
  assert.ok(!/claims-registry|R9_CORE_CLAIMS/.test(src), "brahma.scene.mjs must not touch the registry");
});
