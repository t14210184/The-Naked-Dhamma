import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vinaya-retreat.scene.mjs";
import { PLACES } from "../../../runtime/stages/vinaya-retreat.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-014-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const WITNESSES = ["E49-PALI", "E49-DHARM", "E49-MAHI", "E49-SARVA", "E49-MAHA", "E49-MULA"];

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
  const { quotes, claimQuotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], WITNESSES);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "vinaya-retreat");
  assert.equal(scene.title, "雨季安居");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["differences", "limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
  assert.deepEqual(Object.keys(text.places).sort(), [...PLACES].sort(), "place labels cover exactly the reducer plots");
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
  assert.deepEqual([...seen].sort(), [...WITNESSES].sort(), "all six witnesses are quoted");
});

test("per-witness cards: every snippet is literal registry text of its own witness only", () => {
  assert.deepEqual(Object.keys(extras.witnessCards).sort(), [...WITNESSES].sort());
  const quoteSnippets = new Set(scene.quotes.map((q) => q.snippet));
  for (const wid of WITNESSES) {
    const card = extras.witnessCards[wid];
    assert.equal(card.field, "support", wid);
    assert.ok(card.snippet.length >= 10, `${wid} card is not trivial`);
    assert.ok(evidence(wid).support.includes(card.snippet), `${wid} card not literal: ${card.snippet}`);
    assert.ok(!quoteSnippets.has(card.snippet), `${wid} card duplicates a closing quote`);
  }
});

test("negative: a quote or card bound to a wrong witness must fail the literal check", () => {
  const bound = [
    ...scene.quotes.map((q) => ({ from: q.witness, field: q.field, snippet: q.snippet })),
    ...WITNESSES.map((wid) => ({ from: wid, field: extras.witnessCards[wid].field, snippet: extras.witnessCards[wid].snippet })),
  ];
  for (const b of bound) {
    for (const other of WITNESSES.filter((id) => id !== b.from)) {
      assert.ok(!evidence(other)[b.field].includes(b.snippet), `${b.snippet} must not occur in ${other}.${b.field}`);
    }
    assert.ok(!claim.statement.includes(b.snippet) && !claim.differences.includes(b.snippet), `${b.snippet} must not be a claim-field snippet`);
  }
  const claimQ = (scene.claimQuotes || [])[0];
  assert.ok(claimQ, "a claim quote is shown");
  assert.equal(claimQ.field, "statement");
  assert.equal(claimQ.snippet, claim.statement, "statement quote is the full registry statement, verbatim");
  for (const id of WITNESSES) {
    assert.ok(!evidence(id).support.includes(claimQ.snippet), `claim statement must not occur in ${id}.support`);
  }
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-014-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-014-R9-01") && cite.includes(q.field), cite);
  }
  for (const wid of WITNESSES) {
    const entry = extras.witnessCards[wid];
    const cite = text.citeEvidence(scene.claim, wid, entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(wid) && cite.includes(entry.field), cite);
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits and closing.differences are the registry fields, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.equal(scene.closing.differences, claim.differences);
  assert.ok(scene.closing.differences.includes("不得合為一套共同規則"), "differences apparatus keeps its no-merge sentence");
  assert.ok(scene.closing.limits.includes("不是安居羯磨、教誡或罪責判定"), "limitations apparatus keeps its no-judgement sentence");
  // sensitivity: a reworded copy would not be equal
  assert.notEqual(scene.closing.differences.replace("不得合為", "不要合為"), claim.differences);
  assert.notEqual(scene.closing.limits.replace("不將六本故事", "不把六本故事"), claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("回答當地沒有比丘", "回答當地沒有僧眾");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
  const card = extras.witnessCards["E49-MULA"];
  const alteredCard = card.snippet.replace("制無苾芻處安居為波逸底迦", "制無苾芻處安居為波逸提");
  assert.notEqual(alteredCard, card.snippet);
  assert.ok(!evidence("E49-MULA").support.includes(alteredCard));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "福報", "贖", "成就", "排行榜"];
test("modern adaptation text has no merit points, money, rewards or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "把標記放對位置可以得到功德點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, distance units or invented person or place names beyond the registry", () => {
  const digits = /[0-9\uFF10-\uFF19]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) {
    for (const w of ["佛", "世尊", "修闍多", "鬱多羅", "吐羅難陀", "舍衛", "王舍", "祇樹", "阿難"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
    for (const w of ["由旬", "公里", "公尺", "英里"]) assert.ok(!s.includes(w), `distance unit "${w}" in: ${s}`);
  }
  // distance is labelled 示意 and carries no figure
  assert.ok(text.stageLabel.includes("示意") && text.stageLabel.includes("沒有量過的距離"), text.stageLabel);
  assert.ok(text.readoutNote.includes("示意") && text.readoutNote.includes("沒有量過的距離"), text.readoutNote);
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
  const invented = "住在離比丘遠的地方，安居就一定出問題。";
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

test("no-JS page s/vinaya-retreat.html shows the full story, the differences verbatim, and all six sources", () => {
  const html = readFileSync(new URL("../../../s/vinaya-retreat.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vinaya-retreat"'), "stage host present");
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
  assert.ok(html.includes(claimQText()), "claim statement quote present");
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("無法接受教誡或諮詢", "無法接受教導或諮詢")), "mutated story must not be present");
});

function claimQText() {
  return (scene.claimQuotes || [])[0].snippet;
}
