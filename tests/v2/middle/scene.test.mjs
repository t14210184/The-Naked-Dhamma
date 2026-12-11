import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/middle.scene.mjs";
import { POSITIONS } from "../../../runtime/stages/middle.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-004-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// The registry field a quote/station snippet is bound to.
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
  const { quotes, claimQuotes, stations, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Place faces are registry words (checked literally below); snippets and IDs are not adaptation prose.
  const stationLabels = (stations || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, stationLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E78-SN12.15", "E78-SA301"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "middle");
  assert.equal(scene.title, "兩端之間");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "移");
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
  const altered = q.snippet.replace("苦的生滅", "苦生苦滅");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("stations: every place word occurs in its bound snippet, and the snippet is literal registry text", () => {
  assert.deepEqual(scene.stations.map((s) => s.id), [...POSITIONS]);
  assert.deepEqual(scene.stations.map((s) => s.id), ["exists", "arises", "ceases", "nothing"]);
  const snippets = new Set();
  for (const station of scene.stations) {
    assert.ok(CLAIM_FIELDS.includes(station.field), station.field);
    const value = boundField(station.witness, station.field);
    assert.ok(value.includes(station.snippet), `${station.id} snippet not literal: ${station.snippet}`);
    assert.ok(station.snippet.includes(station.label), `${station.id} label 「${station.label}」 not in its snippet`);
    assert.ok(station.snippet.length >= 10, `${station.id} snippet is not trivial`);
    assert.ok(!snippets.has(station.snippet), `${station.id} snippet is distinct`);
    snippets.add(station.snippet);
  }
  assert.equal(scene.stations.filter((s) => s.label === "一切有").length, 1, "the exists end is exactly one place");
  assert.equal(scene.stations.filter((s) => s.label === "一切無").length, 1, "the nothing end is exactly one place");
  assert.equal(scene.stations.filter((s) => s.label === "苦聚生起").length, 1, "the arising step is exactly one place");
  assert.equal(scene.stations.filter((s) => s.label === "苦聚止息").length, 1, "the ceasing step is exactly one place");
});

test("negative: a station bound to a wrong witness must fail the literal check", () => {
  for (const station of scene.stations) {
    for (const id of scene.witnessesShown) {
      assert.ok(!evidence(id).support.includes(station.snippet), `${station.id} snippet must not occur in ${id}.support`);
    }
  }
  const ceases = scene.stations.find((s) => s.id === "ceases");
  const altered = ceases.snippet.replace("苦聚止息", "苦聚消失");
  assert.notEqual(altered, ceases.snippet);
  assert.ok(!claim.story.includes(altered), "altered ceasing snippet must not occur in claim.story");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C13-004-R9-02"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C13-004-R9-02") && cite.includes(q.field), cite);
  }
  for (const station of scene.stations) {
    const cite = text.citeClaim(scene.claim, station.field);
    assert.ok(cite.includes("C13-004-R9-02") && cite.includes(station.field), cite);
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
  const q = scene.quotes[0];
  const altered = q.snippet.replace("有無二邊", "有無兩邊");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "成就", "獎勵", "過關"];
test("modern adaptation text has no points, money, reward or ranking wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "移到那一端可以得到徽章和分數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "迦旃延", "舍衛", "那梨", "阿難"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "把標記停在中間就是正見，兩端都不要去。";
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

test("static art is present, abstract, and carries no words or face", () => {
  const art = readFileSync(new URL("../../../assets/v2/middle/track.svg", import.meta.url), "utf8");
  assert.ok(art.includes("<svg"), "svg art present");
  assert.ok(!art.includes("<text"), "no words in the art");
  assert.ok(!art.includes("佛"), "no face or figure in the art");
  assert.equal(scene.staticFrames[0].art, "track.svg");
});

test("no-JS page s/middle.html shows the full story, the differences verbatim, and both sources", () => {
  const html = readFileSync(new URL("../../../s/middle.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="middle"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of allQuotes()) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
  }
  for (const q of scene.quotes) assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  assert.ok(html.includes("C13-004-R9-02"), "claim id captioned");
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("怎樣才算正見", "怎樣算正見")), "mutated story must not be present");
});
