import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/three-merits.scene.mjs";
import { CARD_IDS } from "../../../runtime/stages/three-merits.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-021-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// The registry field a quote/card snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}
function allCardSources() {
  return scene.cards.flatMap((card) => card.sources.map((s) => ({ card: card.id, label: card.label, ...s })));
}

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, claimQuotes, cards, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Card faces are registry words (checked literally below); snippets and IDs are not adaptation prose.
  const cardLabels = (cards || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, cardLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-THREE-AN836", "E00-THREE-DA9"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
  // The registry claim itself lists exactly these three kinds, in this order, with no other rows.
  assert.deepEqual(claim.meritComparison.rows.map((r) => r.key), ["giving", "conduct", "cultivation"]);
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "three-merits");
  assert.equal(scene.title, "三種福業事");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of its witness", () => {
  assert.ok(scene.quotes.length >= 2);
  const seen = new Set();
  for (const q of allQuotes()) {
    if (q.witness === "claim") {
      assert.ok(CLAIM_FIELDS.includes(q.field), q.field);
    } else {
      assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
      assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
      seen.add(q.witness);
    }
    const value = boundField(q.witness, q.field);
    assert.equal(typeof value, "string", `${q.witness}.${q.field}`);
    assert.ok(q.snippet.length >= 6, "snippet is not trivial");
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
  }
  assert.equal(seen.size, 2, "both witnesses are quoted");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const claimQ = (scene.claimQuotes || [])[0];
  assert.ok(claimQ, "a claim quote is shown");
  for (const id of scene.witnessesShown) {
    assert.ok(!evidence(id).support.includes(claimQ.snippet), `claim snippet must not occur in ${id}.support`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("布施所成", "布施所得");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: three cards matching the claim rows; each label is a literal word of the claim story", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARD_IDS]);
  assert.deepEqual(scene.cards.map((c) => c.id), ["giving", "conduct", "cultivation"]);
  assert.deepEqual(scene.cards.map((c) => c.label), ["布施", "持戒", "修習"]);
  for (const card of scene.cards) {
    assert.ok(claim.story.includes(card.label), `${card.id} label 「${card.label}」 not in claim.story`);
    assert.equal(card.sources.length, 2, `${card.id} shows both witnesses separately`);
  }
});

test("cards: every card snippet is literal registry text in its bound support field, and names its kind", () => {
  // The kind word each witness's snippet must contain, taken from that witness's own support wording.
  const kindWord = {
    giving: { "E00-THREE-AN836": "布施所成", "E00-THREE-DA9": "施業" },
    conduct: { "E00-THREE-AN836": "戒所成", "E00-THREE-DA9": "平等業" },
    cultivation: { "E00-THREE-AN836": "修習所成", "E00-THREE-DA9": "思惟業" },
  };
  const seen = new Set();
  for (const s of allCardSources()) {
    assert.ok(EVIDENCE_FIELDS.includes(s.field), s.field);
    assert.ok(scene.witnessesShown.includes(s.witness), s.witness);
    const value = boundField(s.witness, s.field);
    assert.ok(value.includes(s.snippet), `${s.card}/${s.witness}.${s.field} lacks: ${s.snippet}`);
    assert.ok(s.snippet.includes(kindWord[s.card][s.witness]), `${s.card} snippet must name its kind in ${s.witness} wording: ${s.snippet}`);
    assert.ok(s.snippet.length >= 6, "snippet is not trivial");
    const key = s.witness + "|" + s.snippet;
    assert.ok(!seen.has(key), "distinct snippet per witness: " + key);
    seen.add(key);
  }
  assert.equal(allCardSources().length, 6, "two witnesses x three cards");
});

test("negative: a card snippet bound to a wrong witness must fail the literal check", () => {
  for (const s of allCardSources()) {
    const other = scene.witnessesShown.find((id) => id !== s.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[s.field].includes(s.snippet), `${s.card} snippet for ${s.witness} must not occur in ${other}.${s.field}: ${s.snippet}`);
  }
  // Sensitivity: merging the two wordings into one invented phrase must not sneak through either.
  const merged = "布施所成（施業）";
  for (const id of scene.witnessesShown) assert.ok(!evidence(id).support.includes(merged), "merged wording must not occur in " + id);
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-021-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C00-021-R9-01") && cite.includes(q.field), cite);
  }
  for (const s of allCardSources()) {
    const cite = text.citeEvidence(scene.claim, s.witness, s.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(s.witness) && cite.includes(s.field) && cite.includes("C00-021-R9-01"), cite);
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim (differences are rendered by the build verbatim)", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.ok(claim.differences.includes("平等業") && claim.differences.includes("思惟業"), "differences field keeps the Han wording apart");
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("修習所成", "修習所得");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "分數", "得分", "積分", "點數", "星等", "星星", "徽章", "成就", "排名", "排行", "計時", "倒數", "限時", "金額", "多少錢", "金錢", "抵銷", "抵消", "消除", "消業", "贖", "福報", "等級", "高下"];
test("modern adaptation text has no merit points, amounts, rankings or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放對了可以得到功德點數，排第一名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no arabic numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "村子", "諸天", "天界"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => evidence(id)[f] || ""))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "布施最多，持戒其次，修習最少。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
  assert.ok(FORBIDDEN.some((w) => "修習最少".includes(w)) || /最少|最多|其次/.test(invented), "ranking wording is detectable");
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/three-merits.html shows the full story, the differences verbatim, and both sources", () => {
  const html = readFileSync(new URL("../../../s/three-merits.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="three-merits"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of allQuotes()) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    if (q.witness !== "claim") assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  assert.ok(html.includes("登錄欄位：support"), "quote captions carry the actual registry field");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("平等業", "一般業")), "mutated story must not be present");
});
