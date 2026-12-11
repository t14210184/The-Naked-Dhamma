import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/anatta.scene.mjs";
import { AGGREGATE_IDS } from "../../../runtime/stages/anatta.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// The registry field a quote/aggregate snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allWindowQuotes() {
  return scene.aggregates.flatMap((a) => (a.witnessQuotes || []).map((q) => ({ ...q, aggregate: a.id, label: a.label })));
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
  const { quotes, aggregates, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Aggregate faces are registry words (checked literally below); snippets and IDs are not adaptation prose.
  const aggLabels = (aggregates || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, aggLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E17-SN2259", "E17-SA34", "E17-DG-VIN", "E17-MAHI-VIN", "E17-MSV-VIN"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "anatta");
  assert.equal(scene.title, "五類觀察窗");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "開");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every closing quote snippet occurs literally in the named registry field of its witness", () => {
  assert.ok(scene.quotes.length >= 2);
  const seen = new Set();
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
    const value = boundField(q.witness, q.field);
    assert.equal(typeof value, "string", `${q.witness}.${q.field}`);
    assert.ok(q.snippet.length >= 6, "snippet is not trivial");
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
    seen.add(q.witness);
  }
  assert.equal(seen.size, scene.witnessesShown.length, "every shown witness is quoted in the closing");
});

test("negative: a closing quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const id of scene.witnessesShown) {
      if (id === q.witness) continue;
      assert.ok(!evidence(id)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${id}.${q.field}`);
    }
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("色等非我", "色即是我");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("aggregates: every tile word is a registry aggregate name and its snippet is literal claim text naming it", () => {
  assert.ok(Array.isArray(scene.aggregates), "aggregates present");
  assert.deepEqual(scene.aggregates.map((a) => a.id), [...AGGREGATE_IDS]);
  assert.deepEqual(scene.aggregates.map((a) => a.id), ["form", "feeling", "perception", "formation", "consciousness"]);
  assert.deepEqual(scene.aggregates.map((a) => a.label), [...claim.aggregateNames]);
  assert.equal(scene.aggregates.map((a) => a.label).join("、"), "色、受、想、行、識");
  const snippets = new Set();
  for (const agg of scene.aggregates) {
    assert.ok(CLAIM_FIELDS.includes(agg.field), agg.field);
    const value = boundField(agg.witness, agg.field);
    assert.ok(value.includes(agg.snippet), `${agg.id} snippet not literal: ${agg.snippet}`);
    assert.ok(agg.snippet.includes(agg.label), `${agg.id} label 「${agg.label}」 not in its snippet`);
    assert.ok(agg.snippet.length >= 10, `${agg.id} snippet is not trivial`);
    assert.ok(!snippets.has(agg.snippet), `${agg.id} snippet is distinct`);
    snippets.add(agg.snippet);
  }
});

test("aggregates[1..4] snippets end on a clause or sentence boundary in the registry statement (audit-06)", () => {
  for (const agg of scene.aggregates.slice(1)) {
    const idx = claim.statement.indexOf(agg.snippet);
    assert.ok(idx >= 0, `${agg.id} snippet literal in statement: ${agg.snippet}`);
    const next = claim.statement[idx + agg.snippet.length] || "";
    assert.ok(agg.snippet.endsWith("。") || agg.snippet.endsWith("，") || next === "。" || next === "，",
      `${agg.id} snippet must end at a clause/sentence boundary, got end "${agg.snippet.slice(-6)}" next "${next}"`);
  }
  // sensitivity: the old mid-clause endings would fail the boundary check above
  const stale = "想、行、識五類身心經驗，經文共同教導以無常";
  const staleNext = claim.statement[claim.statement.indexOf(stale) + stale.length] || "";
  assert.ok(!stale.endsWith("。") && !stale.endsWith("，") && staleNext !== "。" && staleNext !== "，", "stale mid-clause snippet is mid-clause");
});

test("negative: an aggregate snippet bound to a wrong aggregate must fail", () => {
  for (const agg of scene.aggregates) {
    assert.ok(agg.snippet.startsWith(agg.label), `${agg.id} snippet must start with its own label`);
    for (const other of scene.aggregates) {
      if (other.id === agg.id) continue;
      assert.ok(!agg.snippet.startsWith(other.label), `${agg.id} snippet must not start with the ${other.id} label`);
    }
    // The claim snippet is claim-field text, not any witness support text.
    for (const id of scene.witnessesShown) {
      assert.ok(!evidence(id).support.includes(agg.snippet), `${agg.id} claim snippet must not occur in ${id}.support`);
    }
  }
});

test("window witness quotes: literal per-witness support text naming the tile, never merged", () => {
  const all = allWindowQuotes();
  assert.ok(all.length >= 5, "some window witness quotes");
  const seenWitnesses = new Set();
  for (const q of all) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.equal(q.field, "support");
    const value = evidence(q.witness).support;
    assert.equal(typeof value, "string");
    assert.ok(value.includes(q.snippet), `${q.aggregate}/${q.witness}.support lacks: ${q.snippet}`);
    assert.ok(q.snippet.includes(q.label), `${q.aggregate} window quote must name 「${q.label}」: ${q.snippet}`);
    assert.ok(q.snippet.length >= 8, "window snippet is not trivial");
    seenWitnesses.add(q.witness);
  }
  assert.equal(seenWitnesses.size, scene.witnessesShown.length, "every shown witness appears in some window");
  for (const agg of scene.aggregates) assert.ok((agg.witnessQuotes || []).length >= 1, `${agg.id} window has at least one witness quote`);
});

test("negative: a window quote bound to a wrong witness must fail the literal check", () => {
  for (const q of allWindowQuotes()) {
    for (const id of scene.witnessesShown) {
      if (id === q.witness) continue;
      assert.ok(!evidence(id).support.includes(q.snippet), `${q.aggregate}/${q.witness} snippet must not occur in ${id}.support: ${q.snippet}`);
    }
  }
  // Sensitivity in the other direction: a snippet naming a different tile cannot pass that tile's label check.
  const perceptionQuote = allWindowQuotes().find((q) => q.aggregate === "perception");
  assert.ok(perceptionQuote.snippet.includes("想"));
  assert.ok(perceptionQuote.snippet.includes("受"), "collective registry wording names the neighbouring tiles too; binding is by witness + literal text");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-002-R9-02"), cite);
  }
  for (const agg of scene.aggregates) {
    const cite = text.citeClaim(scene.claim, agg.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-002-R9-02") && cite.includes(agg.field), cite);
    for (const q of agg.witnessQuotes || []) {
      const wc = text.citeEvidence(scene.claim, q.witness, q.field);
      assert.ok(wc.includes(q.witness) && wc.includes(q.field) && wc.includes("C11-002-R9-02"), wc);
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

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[2];
  const altered = q.snippet.replace("內外時空觀", "內外時間觀");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報"];
test("modern adaptation text has no points, money, reward or cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "打開窗可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "鹿野苑", "王舍", "竹園", "居士", "國王"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "色受想行識都是恆常不變的。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts beside the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("no-JS page s/anatta.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/anatta.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="anatta"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const agg of scene.aggregates) assert.ok(html.includes(agg.snippet), `aggregate snippet present via statement text: ${agg.id}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  }
  for (const q of allWindowQuotes()) assert.ok(html.includes(q.snippet), `window quote present via source support: ${q.snippet}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("鹿野苑", "園中")), "mutated story must not be present");
});
