import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/dependent.scene.mjs";
import { CARD_IDS, TAKEN_CARD } from "../../../runtime/stages/dependent.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-004-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const WITNESSES = ["E17-SN122", "E17-SA298", "E33-SA296", "E33-SA299"];
const LABELS_IN_ORDER = ["無明", "行", "識", "名色", "六入", "觸", "受", "愛", "取", "有", "生", "老死"];

// The registry field a quote/card snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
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
  assert.deepEqual([...scene.witnessesShown], WITNESSES);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "dependent");
  assert.equal(scene.title, "緣起十二支");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "連");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.labels.includes("現代改編"));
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
  assert.deepEqual([...seen].sort(), [...WITNESSES].sort(), "every shown witness is quoted");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  const claimQ = (scene.claimQuotes || [])[0];
  assert.ok(claimQ, "a claim quote is shown");
  for (const id of scene.witnessesShown) {
    assert.ok(!evidence(id).support.includes(claimQ.snippet), `claim snippet must not occur in ${id}.support`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("苦聚集起", "苦聚滅起");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: one card per link, in the registry order, each snippet literal in its bound field", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARD_IDS]);
  assert.deepEqual(scene.cards.map((c) => c.label), LABELS_IN_ORDER);
  // the registry dependent presentation lists the same words in the same order
  assert.deepEqual(claim.dependentPresentation.headers.map((h) => h[0]), LABELS_IN_ORDER);
  assert.equal(scene.cards[0].id, TAKEN_CARD);
  const snippets = new Set();
  for (const card of scene.cards) {
    assert.equal(card.witness, "claim", card.id);
    assert.ok(CLAIM_FIELDS.includes(card.field), card.field);
    const value = boundField(card.witness, card.field);
    assert.ok(value.includes(card.snippet), `${card.id} snippet not literal: ${card.snippet}`);
    assert.ok(card.snippet.includes(card.label), `${card.id} label 「${card.label}」 not in its snippet`);
    assert.ok(card.snippet.length >= 10, `${card.id} snippet is not trivial`);
    assert.ok(!snippets.has(card.snippet), `${card.id} snippet is distinct`);
    snippets.add(card.snippet);
  }
});

test("cards[10..11] snippets end at the sentence boundary and do not spill into the next sentence (audit-06)", () => {
  for (const card of scene.cards.slice(10)) {
    assert.ok(!card.snippet.includes("。巴"), `${card.id} snippet spills past the sentence boundary: ${card.snippet}`);
    assert.ok(card.snippet.endsWith("說明整體苦聚的集起"), `${card.id} snippet ends at the clause before the period: ${card.snippet}`);
    const idx = claim.story.indexOf(card.snippet);
    assert.ok(idx >= 0, `${card.id} snippet literal in story`);
    assert.equal(claim.story[idx + card.snippet.length], "。", `${card.id} snippet is immediately before the sentence period in story`);
  }
  // sensitivity: the old spilling snippets cross the period into the 巴利 sentence
  assert.ok("取、有、生、老死，說明整體苦聚的集起。巴利".includes("。巴"), "old snippet spilled");
});

test("negative: a card bound to a wrong witness must fail the literal check", () => {
  for (const card of scene.cards) {
    for (const id of scene.witnessesShown) {
      assert.ok(!evidence(id).support.includes(card.snippet), `${card.id} snippet must not occur in ${id}.support`);
    }
  }
  const card = scene.cards.find((c) => c.id === TAKEN_CARD);
  const altered = card.snippet.replace("無明緣行", "無明滅行");
  assert.notEqual(altered, card.snippet);
  assert.ok(!claim.story.includes(altered), "altered first-link snippet must not occur in claim.story");
});

test("the cessation card is literal claim text and is not borrowed from any witness support", () => {
  const cease = extras.ceaseCard;
  assert.equal(cease.sourceId, "C11-004-R9-01");
  assert.equal(cease.field, "story");
  assert.ok(claim.story.includes(cease.snippet), "cease snippet literal in claim.story");
  assert.ok(cease.snippet.length >= 10);
  for (const id of scene.witnessesShown) {
    assert.ok(!evidence(id).support.includes(cease.snippet), `cease snippet must not occur in ${id}.support`);
  }
  const altered = cease.snippet.replace("無餘離貪", "無餘貪");
  assert.notEqual(altered, cease.snippet);
  assert.ok(!claim.story.includes(altered));
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-004-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-004-R9-01") && cite.includes(q.field), cite);
  }
  for (const card of scene.cards) {
    const cite = text.citeClaim(scene.claim, card.field);
    assert.ok(cite.includes("C11-004-R9-01") && cite.includes(card.field), cite);
  }
  const ceaseCite = text.citeClaim(scene.claim, extras.ceaseCard.field);
  assert.ok(ceaseCite.includes("（登錄摘要，非經文逐字）") && ceaseCite.includes(extras.ceaseCard.field), ceaseCite);
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
});

test("the model is labelled a 示意模型 and denied as a mechanical formula in the modern text", () => {
  assert.ok(text.readoutNote.includes("示意模型"), text.readoutNote);
  assert.ok(text.readoutNote.includes("不是機械式的因果公式"), text.readoutNote);
  assert.ok(scene.closing.saw.includes("示意模型"), scene.closing.saw);
  assert.ok(scene.closing.saw.includes("不是機械式的因果公式"), scene.closing.saw);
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
  const altered = q.snippet.replace("完整列十二支", "完整列十三支");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報", "診斷", "治療", "療效"];
test("modern adaptation text has no merit points, money, cancel-your-wrongs or reward wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "連對了可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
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
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "無明結束時，每個人都會立刻不再受苦。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("no-JS page s/dependent.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/dependent.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="dependent"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  assert.ok(html.includes(extras.ceaseCard.snippet), "cessation wording present in the story");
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
    assert.ok(html.includes(e.url), `source url present: ${id}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("依次是名色、六入", "依次是六入、名色")), "mutated story must not be present");
});
