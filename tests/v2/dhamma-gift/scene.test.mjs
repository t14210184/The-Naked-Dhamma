import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/dhamma-gift.scene.mjs";
import { CARD_IDS, POINT_IDS } from "../../../runtime/stages/dhamma-gift.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-022-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// The registry field a quote/card snippet is bound to. Cards are bound to the named witness's
// meritReading bodies (one body per point); quotes use the build-allowed fields.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function meritBodies(witnessId) {
  const rows = evidence(witnessId).meritReading.rows;
  return rows.map((r) => r.body);
}
function meritBody(witnessId, key) {
  const row = evidence(witnessId).meritReading.rows.find((r) => r.key === key);
  assert.ok(row, `${witnessId} meritReading row ${key}`);
  return row.body;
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
  const { quotes, claimQuotes, cards, points, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Card faces and point titles are registry words (checked literally below); snippets and IDs are not adaptation prose.
  const cardLabels = (cards || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, cardLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-DHAMMA-DHP354", "E00-DHAMMA-UV2631"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "dhamma-gift");
  assert.equal(scene.title, "法施與止息");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("points are the claim meritComparison rows, verbatim and in order", () => {
  assert.deepEqual(scene.points.map((p) => p.key), [...POINT_IDS]);
  assert.deepEqual(scene.points.map((p) => p.key), claim.meritComparison.rows.map((r) => r.key));
  assert.deepEqual(scene.points.map((p) => p.title), claim.meritComparison.rows.map((r) => r.title));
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
  const altered = q.snippet.replace("法味", "法樂");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: every snippet is the exact meritReading body of its bound witness and point", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARD_IDS]);
  assert.deepEqual(scene.cards.map((c) => c.id), [
    "dhp-giving", "uv-giving",
    "dhp-taste", "uv-taste",
    "dhp-delight", "uv-delight",
    "dhp-patience", "uv-patience",
    "dhp-craving", "uv-craving",
  ]);
  const snippets = new Set();
  for (const card of scene.cards) {
    assert.ok(scene.witnessesShown.includes(card.witness), card.id);
    assert.equal(card.field, "meritReading", card.id);
    assert.equal(card.snippet, meritBody(card.witness, card.point), `${card.id} snippet must be the exact registry body`);
    assert.ok(card.snippet.length >= 10, `${card.id} snippet is not trivial`);
    assert.ok(!snippets.has(card.snippet), `${card.id} snippet is distinct`);
    snippets.add(card.snippet);
    // each point has exactly one card per witness: five rows, two traditions, never merged
    assert.equal(card.id, `${card.witness === "E00-DHAMMA-DHP354" ? "dhp" : "uv"}-${card.point}`, card.id);
  }
  for (const p of POINT_IDS) {
    assert.equal(scene.cards.filter((c) => c.point === p && c.witness === "E00-DHAMMA-DHP354").length, 1, p);
    assert.equal(scene.cards.filter((c) => c.point === p && c.witness === "E00-DHAMMA-UV2631").length, 1, p);
  }
});

test("negative: a card bound to a wrong witness must fail the literal check", () => {
  for (const card of scene.cards) {
    const other = scene.witnessesShown.find((id) => id !== card.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!meritBodies(other).join("\n").includes(card.snippet), `${card.id} snippet must not occur in ${other} meritReading bodies`);
    assert.ok(!evidence(other).support.includes(card.snippet), `${card.id} snippet must not occur in ${other}.support`);
  }
  const card = scene.cards.find((c) => c.id === "dhp-craving");
  const altered = card.snippet.replace("勝過一切苦", "勝過一切樂");
  assert.notEqual(altered, card.snippet);
  assert.ok(!meritBodies(card.witness).join("\n").includes(altered), "altered craving snippet must not occur in its own witness either");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-022-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C00-022-R9-01") && cite.includes(q.field), cite);
  }
  for (const card of scene.cards) {
    const cite = text.citeEvidence(scene.claim, card.witness, card.field);
    assert.ok(cite.includes("C00-022-R9-01") && cite.includes(card.witness) && cite.includes(card.field), cite);
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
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

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("喜", "樂");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報"];
test("modern adaptation text has no merit points, money, rewards or ranking wording beyond the registry", () => {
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
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => evidence(id)[f] || "")), ...scene.witnessesShown.flatMap((id) => meritBodies(id))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "法施的功德比布施大很多。";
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

test("no-JS page s/dhamma-gift.html shows the full story, the differences verbatim, and both sources", () => {
  const html = readFileSync(new URL("../../../s/dhamma-gift.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="dhamma-gift"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  }
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${id}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("法施勝過諸施", "法施勝過諸樂")), "mutated story must not be present");
});
