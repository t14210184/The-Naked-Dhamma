import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/eightfold.scene.mjs";
import { CARD_IDS } from "../../../runtime/stages/eightfold.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-03");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const READING_WITNESSES = ["E17-SN458", "E17-SA784", "E17-MA189"];

// The registry field a quote snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}
// Exact registry answer of one witness for one factor key.
const segAnswer = (wid, key) => evidence(wid).pathReading?.segments.find((s) => s.key === key)?.answer;

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, claimQuotes, cards, closing, witnessesShown, claim: c, id, related, draft, ...rest } = scene;
  // Card faces are registry words (checked literally below); snippets and IDs are not adaptation prose.
  const cardWords = (cards || []).flatMap((x) => [x.label, x.gloss]);
  const modern = strings({ ...rest, saw: closing.saw, cardWords }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E17-SN458", "E17-SA783", "E17-SA784", "E17-MA189"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "eightfold");
  assert.equal(scene.title, "八張卡放在一起");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt", "sivaka"]);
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
  assert.equal(seen.size, 4, "all four witnesses are quoted");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown.filter((id) => id !== q.witness)) {
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  const claimQ = (scene.claimQuotes || [])[0];
  assert.ok(claimQ, "a claim quote is shown");
  for (const id of scene.witnessesShown) {
    assert.ok(!evidence(id).support.includes(claimQ.snippet), `claim snippet must not occur in ${id}.support`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("四諦", "四聖諦");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: labels and glosses equal the claim pathHeaders; readings are the exact registry answers per witness", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARD_IDS]);
  assert.deepEqual(scene.cards.map((c) => c.id), claim.pathHeaders.map((h) => h.key));
  const snippets = new Set();
  for (const card of scene.cards) {
    const header = claim.pathHeaders.find((h) => h.key === card.id);
    assert.ok(header, card.id + " in pathHeaders");
    assert.equal(card.label, header.label, card.id + " label");
    assert.equal(card.gloss, header.gloss, card.id + " gloss");
    assert.deepEqual(card.readings.map((r) => r.witness), READING_WITNESSES, card.id + " reading witnesses");
    for (const r of card.readings) {
      assert.equal(r.field, "pathReading", card.id + " field");
      assert.equal(r.snippet, segAnswer(r.witness, card.id), `${card.id} snippet must be the exact ${r.witness} answer`);
      assert.ok(r.snippet.length >= 6, `${card.id} snippet is not trivial`);
      assert.ok(!snippets.has(r.snippet), `${card.id} snippet is distinct`);
      snippets.add(r.snippet);
    }
  }
  assert.equal(snippets.size, 24, "eight cards times three reading witnesses");
  // The fourth shown witness lists the eight factors without per-factor definitions.
  assert.equal(evidence("E17-SA783").pathReading, undefined, "SA783 carries no per-factor reading");
});

test("negative: a reading bound to a wrong witness or a wrong factor must fail the exact check", () => {
  for (const card of scene.cards) {
    for (const r of card.readings) {
      for (const other of READING_WITNESSES.filter((id) => id !== r.witness)) {
        assert.notEqual(segAnswer(other, card.id), r.snippet, `${card.id} snippet of ${r.witness} must not be the answer of ${other}`);
      }
      for (const otherCard of scene.cards.filter((c) => c.id !== card.id)) {
        assert.notEqual(segAnswer(r.witness, otherCard.id), r.snippet, `${card.id} snippet must not be the ${otherCard.id} answer of ${r.witness}`);
      }
    }
  }
  const card = scene.cards.find((c) => c.id === "view");
  const r = card.readings[0];
  const altered = r.snippet.replace("四諦之知", "四諦之見");
  assert.notEqual(altered, r.snippet);
  assert.notEqual(segAnswer(r.witness, card.id), altered, "mutated reading must not occur either");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-002-R9-03"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-002-R9-03") && cite.includes(q.field), cite);
  }
  for (const card of scene.cards) {
    for (const r of card.readings) {
      const cite = text.citeEvidence(scene.claim, r.witness, r.field);
      assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
      assert.ok(cite.includes(r.witness) && cite.includes(r.field) && cite.includes("C11-002-R9-03"), cite);
    }
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

test("placed caption ties the readings to the placed card's highlighted block below (audit-06)", () => {
  assert.ok(text.placedCaption("正見").includes("下方出處列表中"), text.placedCaption("正見"));
  assert.ok(text.placedCaption("正見").includes("標出來"), text.placedCaption("正見"));
  assert.equal(text.seeClosing, "看收束");
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("四諦", "四聖諦");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "錢", "捐"];
test("modern adaptation text has no reward wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放對了可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "八支全部做齊，修行就完成了。";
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
    assert.ok(!s.includes("：「佛"), s);
  }
});

test("no-JS page s/eightfold.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/eightfold.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="eightfold"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(p), `${f} paragraph not verbatim: ${p.slice(0, 40)}`);
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of allQuotes()) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
  }
  for (const q of scene.quotes) assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.independence), `source independence present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("正見、正志", "正見、正意")), "mutated story must not be present");
});
