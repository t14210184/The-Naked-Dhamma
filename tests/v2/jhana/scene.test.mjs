import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/jhana.scene.mjs";
import { CARD_IDS, CARD_SHELF } from "../../../runtime/stages/jhana.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-003-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// strings from the scene, split into registry-copied text and modern adaptation text.
// Card snippets are registry quotations (checked separately); card labels are modern labels.
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, cards, ...rest } = scene;
  const cardLabels = cards.map((card) => card.label);
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text), cardLabels);
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E17-MN39-JHANA", "E17-MA98-JHANA", "E17-DN33-JHANA", "E17-DA9-JHANA", "E17-SN458-JHANA"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "jhana");
  assert.equal(scene.title, "四禪");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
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
  assert.equal(seen.size, 5, "all five witnesses are quoted");
});

test("negative: a quote bound to a wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown.filter((id) => id !== q.witness)) {
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("澡豆", "澡粉");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the eight cards are literal claim-story summaries on their own shelf layers", () => {
  assert.equal(scene.cards.length, 8);
  assert.equal(scene.cards.filter((c) => c.shelf === "formula").length, 4, "four formula cards");
  assert.equal(scene.cards.filter((c) => c.shelf === "simile").length, 4, "four simile cards");
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARD_IDS], "scene cards match the reducer card list");
  for (const card of scene.cards) {
    assert.equal(card.witness, "claim", card.id);
    assert.equal(card.field, "story", card.id);
    assert.ok(card.snippet.length >= 6, card.id + " snippet is not trivial");
    assert.ok(claim.story.includes(card.snippet), `claim.story lacks ${card.id}: ${card.snippet}`);
    assert.equal(CARD_SHELF[card.id], card.shelf, `${card.id} shelf must match the reducer CARD_SHELF`);
  }
  // The two layers carry different summaries and are never merged into one card.
  const snippets = scene.cards.map((c) => c.snippet);
  assert.equal(new Set(snippets).size, 8, "no two cards share a snippet");
  const formulaSnippets = scene.cards.filter((c) => c.shelf === "formula").map((c) => c.snippet).join("");
  const simileSnippets = scene.cards.filter((c) => c.shelf === "simile").map((c) => c.snippet).join("");
  assert.ok(!formulaSnippets.includes("澡豆") && !formulaSnippets.includes("蓮花"), "formula layer carries no simile text");
  assert.ok(!simileSnippets.includes("尋伺") && !simileSnippets.includes("離生喜樂"), "simile layer carries no formula text");
});

test("negative: a card snippet bound to the wrong field or altered wording fails", () => {
  const card = scene.cards[0];
  assert.ok(!claim.differences.includes(card.snippet), "formula snippet must not be mis-bound to differences");
  assert.ok(!claim.limitations.includes(card.snippet), "formula snippet must not be mis-bound to limitations");
  const altered = scene.cards[4].snippet.replace("澡豆", "香豆");
  assert.notEqual(altered, scene.cards[4].snippet);
  assert.ok(!claim.story.includes(altered), "altered simile snippet must not occur in claim.story");
  // Swapping a binding across shelves would put a formula summary on the simile shelf: the
  // reducer shelf map catches it because the two layers list different card ids.
  assert.ok(CARD_IDS.filter((id) => CARD_SHELF[id] === "formula").length === 4);
  assert.ok(CARD_IDS.filter((id) => CARD_SHELF[id] === "simile").length === 4);
});

test("every quote and card caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-003-R9-02"), cite);
  }
  for (const card of scene.cards) {
    const cite = text.citeClaim(scene.claim, card.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(card.witness === "claim" ? "C11-003-R9-02" : card.witness) && cite.includes(card.field), cite);
    assert.ok(CLAIM_FIELDS.includes(card.field), card.id + " field is a real claim field");
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "星星", "徽章", "成就", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "評級"];
test("modern adaptation text has no points, badges, rankings, timers or merit wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern adaptation text never presents shelf placement as attainment or a measurement", () => {
  const CLAIM_WORDS = ["證得", "修成", "入禪", "開悟", "測量", "達到了"];
  for (const s of adaptationStrings()) for (const w of CLAIM_WORDS) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  assert.ok(CLAIM_WORDS.some((w) => `把卡放上架就算證得`.includes(w)), "claim-word scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放上架得到功德點數，排名第一";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C11"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "把四張譬喻卡全放上架就進入第四禪了。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts besides caption formatters in the view text", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/jhana.html shows the full story, both layers in the story, and all sources", () => {
  const html = readFileSync(new URL("../../../s/jhana.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="jhana"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present");
  assert.ok(html.includes(claim.limitations), "limitations present");
  assert.ok(html.includes(scene.closing.limits), "scene limits present");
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
  assert.ok(!html.includes(claim.story.replace("未明列初至四禪或尋伺", "明列初至四禪與尋伺")), "mutated story must not be present");
});
