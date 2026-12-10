import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vinaya-training.scene.mjs";
import { STOPS } from "../../../runtime/stages/vinaya-training.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-017-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const WITNESSES = ["E52-PALI", "E52-DHARM", "E52-MAHI", "E52-SARVA", "E52-MAHA", "E52-MULA"];

// The registry field a quote/row snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}
function stopRows() {
  const rows = [];
  for (const stop of scene.stops) {
    rows.push({ from: "claim", field: stop.claimField, snippet: stop.claimSnippet, stop: stop.id });
    for (const row of stop.witnesses) rows.push({ from: row.witness, field: row.field, snippet: row.snippet, stop: stop.id });
  }
  return rows;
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
  const { quotes, claimQuotes, stops, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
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
  assert.equal(scene.id, "vinaya-training");
  assert.equal(scene.title, "學戒與授具");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "滑");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["differences", "limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
  assert.deepEqual(scene.stops.map((s) => s.id), [...STOPS], "scene stops cover exactly the reducer stops, in order");
  assert.deepEqual(Object.keys(text.stops).sort(), [...STOPS].sort(), "stop labels cover exactly the reducer stops");
  for (const stop of scene.stops) assert.equal(text.stops[stop.id], stop.label, `label for ${stop.id}`);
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

test("per-stop rows: every snippet is literal registry text of its own witness, one row per witness per stop", () => {
  assert.equal(scene.stops.length, 3);
  for (const stop of scene.stops) {
    assert.ok(CLAIM_FIELDS.includes(stop.claimField), stop.claimField);
    assert.ok(stop.claimSnippet.length >= 6, `${stop.id} claim snippet is not trivial`);
    assert.ok(claim[stop.claimField].includes(stop.claimSnippet), `${stop.id} claim snippet not literal in claim.${stop.claimField}`);
    assert.deepEqual(stop.witnesses.map((r) => r.witness), WITNESSES, `${stop.id} rows cover each witness exactly once, in shown order`);
    for (const row of stop.witnesses) {
      assert.equal(row.field, "support", `${stop.id}:${row.witness}`);
      assert.ok(row.snippet.length >= 6, `${stop.id}:${row.witness} row is not trivial`);
      assert.ok(evidence(row.witness).support.includes(row.snippet), `${stop.id}:${row.witness} row not literal: ${row.snippet}`);
    }
  }
});

test("negative: a quote or row bound to a wrong witness must fail the literal check", () => {
  const bound = [
    ...scene.quotes.map((q) => ({ from: q.witness, field: q.field, snippet: q.snippet })),
    ...stopRows().filter((r) => r.from !== "claim").map((r) => ({ from: r.from, field: r.field, snippet: r.snippet })),
  ];
  for (const b of bound) {
    for (const other of WITNESSES.filter((id) => id !== b.from)) {
      assert.ok(!evidence(other)[b.field].includes(b.snippet), `${b.snippet} must not occur in ${other}.${b.field}`);
    }
    for (const cf of CLAIM_FIELDS) {
      assert.ok(!claim[cf].includes(b.snippet), `${b.snippet} must not be a claim-field snippet (${cf})`);
    }
  }
  // The claim rows are claim text only: they must not occur in any witness support.
  for (const r of stopRows().filter((x) => x.from === "claim")) {
    for (const id of WITNESSES) {
      assert.ok(!evidence(id).support.includes(r.snippet), `${r.stop} claim snippet must not occur in ${id}.support`);
    }
  }
  // Sensitivity: swapping two witnesses' row snippets (the classic wrong-binding mistake) fails.
  const [first, second] = scene.stops[0].witnesses;
  assert.ok(!evidence(second.witness).support.includes(first.snippet), "swapped elapsed row must fail");
  assert.ok(!evidence(first.witness).support.includes(second.snippet), "swapped elapsed row (reverse) must fail");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-017-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-017-R9-01") && cite.includes(q.field), cite);
  }
  for (const r of stopRows().filter((x) => x.from !== "claim")) {
    const cite = text.citeEvidence(scene.claim, r.from, r.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(r.from) && cite.includes(r.field), cite);
  }
  for (const r of stopRows().filter((x) => x.from === "claim")) {
    const cite = text.citeClaim(scene.claim, r.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes("C11-017-R9-01") && cite.includes(r.field), cite);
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
  assert.ok(scene.closing.differences.includes("不得把某本的學法、年齡、罪責或程序套給其他本"), "differences apparatus keeps its no-transplant sentence");
  assert.ok(scene.closing.limits.includes("分本呈現"), "limitations apparatus keeps its per-book sentence");
  // sensitivity: a reworded copy would not be equal
  assert.notEqual(scene.closing.differences.replace("不得把", "不要把"), claim.differences);
  assert.notEqual(scene.closing.limits.replace("分本呈現", "分開呈現"), claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("先請", "先學");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
  const row = scene.stops[0].witnesses[0];
  const alteredRow = row.snippet.replace("未學滿", "已學滿");
  assert.notEqual(alteredRow, row.snippet);
  assert.ok(!evidence(row.witness).support.includes(alteredRow));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "福報", "贖", "成就", "排行榜"];
test("modern adaptation text has no merit points, money, rewards or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  // the registry-bound rows and quotes (shown under their own captions, not modern text) also carry none of it
  for (const r of [...scene.quotes, ...stopRows()]) for (const w of FORBIDDEN) assert.ok(!r.snippet.includes(w), `"${w}" in registry snippet: ${r.snippet}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "滑到這個位置可以得到功德點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "王舍", "舍衛", "祇樹"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "時間到了就算學完，學完就算已經授具。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts besides the readout formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("no-JS page s/vinaya-training.html shows the full story, the differences verbatim, and all six sources", () => {
  const html = readFileSync(new URL("../../../s/vinaya-training.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vinaya-training"'), "stage host present");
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
  for (const q of scene.claimQuotes) assert.ok(html.includes(q.snippet), `claim quote present: ${q.snippet}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("先學後授", "先授後學")), "mutated story must not be present");
});
