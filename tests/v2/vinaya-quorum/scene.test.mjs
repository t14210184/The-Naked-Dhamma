import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vinaya-quorum.scene.mjs";
import { MAX_SEATED, SIZES, SIZE_COUNTS } from "../../../runtime/stages/vinaya-quorum.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-010-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const WITNESSES = ["E11-QUORUM-pali", "E11-QUORUM-dharm", "E11-QUORUM-mahi", "E11-QUORUM-maha", "E11-QUORUM-mula"];

// The registry field a quote snippet is bound to.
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
  const { quotes, claimQuotes, sizes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Size labels are modern design words; size snippets are registry text checked literally below.
  const sizeLabels = (sizes || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, sizeLabels }).concat(strings(text));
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
  assert.equal(scene.id, "vinaya-quorum");
  assert.equal(scene.title, "幾個人可以決議");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "坐");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["differences", "limits", "saw"]);
  assert.deepEqual(scene.related, ["vinaya-uposatha"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("static frame art exists under assets/v2/vinaya-quorum and draws no text or face features", () => {
  const withArt = scene.staticFrames.filter((f) => f.art);
  assert.ok(withArt.length >= 1, "at least one static frame carries art");
  for (const f of withArt) {
    const p = new URL(`../../../assets/v2/vinaya-quorum/${f.art}`, import.meta.url);
    assert.ok(existsSync(p), f.art);
    const svg = readFileSync(p, "utf8");
    assert.ok(!svg.includes("<text"), "art carries no invented text");
    assert.ok(!/eye|mouth|眉|眼/.test(svg), "art draws no facial features");
  }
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
    assert.ok(q.snippet.length >= 6, "snippet is not trivial: " + q.snippet);
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
  }
  assert.deepEqual([...seen].sort(), [...WITNESSES].sort(), "every witness is quoted once or more, none merged away");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
    }
  }
  for (const cq of scene.claimQuotes || []) {
    for (const id of scene.witnessesShown) {
      assert.ok(!evidence(id).support.includes(cq.snippet), `claim snippet must not occur in ${id}.support: ${cq.snippet}`);
    }
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("排除", "除去");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("sizes: ids and counts match the reducer and the claim statement skeleton numbers", () => {
  assert.deepEqual(scene.sizes.map((s) => s.id), [...SIZES]);
  for (const size of scene.sizes) assert.equal(size.count, SIZE_COUNTS[size.id], size.id);
  assert.deepEqual({ ...SIZE_COUNTS }, { four: 4, five: 5, ten: 10, twenty: 20 });
  assert.equal(MAX_SEATED, 20);
  assert.ok(claim.statement.includes("四、五、十、二十人"), "skeleton numbers come from the claim statement");
  const snippets = new Set(scene.sizes.map((s) => s.claimSnippet));
  assert.equal(snippets.size, 1, "all sizes share the one claim skeleton row");
});

test("sizes: every witness row is literal registry text bound to its own witness only", () => {
  for (const size of scene.sizes) {
    assert.ok(CLAIM_FIELDS.includes(size.claimField), size.claimField);
    assert.ok(claim[size.claimField].includes(size.claimSnippet), `${size.id} claim snippet not literal: ${size.claimSnippet}`);
    assert.deepEqual(size.witnesses.map((w) => w.witness), WITNESSES, `${size.id} shows one row per witness, in registry order`);
    for (const row of size.witnesses) {
      assert.equal(row.field, "support", `${size.id}/${row.witness} field`);
      const value = evidence(row.witness).support;
      assert.equal(typeof value, "string");
      assert.ok(row.snippet.length >= 4, `${size.id}/${row.witness} snippet is not trivial`);
      assert.ok(value.includes(row.snippet), `${size.id}/${row.witness}.support lacks: ${row.snippet}`);
    }
  }
});

test("negative: a size row bound to a wrong witness must fail the literal check", () => {
  for (const size of scene.sizes) {
    for (const row of size.witnesses) {
      for (const other of scene.witnessesShown) {
        if (other === row.witness) continue;
        assert.ok(!evidence(other).support.includes(row.snippet), `${size.id}/${row.witness} snippet must not occur in ${other}.support: ${row.snippet}`);
      }
    }
  }
  const fourPali = scene.sizes.find((s) => s.id === "four").witnesses.find((w) => w.witness === "E11-QUORUM-pali");
  const altered = fourPali.snippet.replace("排除受具", "排除受戒");
  assert.notEqual(altered, fourPali.snippet);
  assert.ok(!evidence("E11-QUORUM-pali").support.includes(altered), "mutated four-person snippet must not occur");
});

test("per-tradition differences are shown through registry snippets, never merged or filled in", () => {
  const bySize = Object.fromEntries(scene.sizes.map((s) => [s.id, Object.fromEntries(s.witnesses.map((w) => [w.witness, w.snippet]))]));
  // Mahisasaka four-person row keeps its own caveat: the invite act is not listed there.
  assert.ok(bySize.four["E11-QUORUM-mahi"].includes("未單列自恣，不能由省略核定其全部程序"));
  // Mahasamghika five-person row lists its own acts, kept apart from the other four rows.
  assert.ok(bySize.five["E11-QUORUM-maha"].includes("五眾列受自恣"));
  assert.ok(!bySize.five["E11-QUORUM-pali"].includes("受自恣"), "the maha five-person list is not copied onto the pali row");
  // The claim statement row keeps the other-conditions caveat.
  const cq = (scene.claimQuotes || []).find((q) => q.field === "statement");
  assert.ok(cq && cq.snippet.includes("不是點到幾個人就一定依法"));
  assert.ok(claim.statement.includes(cq.snippet));
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-010-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-010-R9-01") && cite.includes(q.field), cite);
  }
  for (const size of scene.sizes) {
    const cite = text.citeClaim(scene.claim, size.claimField);
    assert.ok(cite.includes("C11-010-R9-01") && cite.includes(size.claimField), cite);
    for (const row of size.witnesses) {
      const rowCite = text.citeEvidence(scene.claim, row.witness, row.field);
      assert.ok(rowCite.includes("（登錄摘要，非經文逐字）") && rowCite.includes(row.witness) && rowCite.includes(row.field), rowCite);
    }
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

test("closing.differences and closing.limits are the registry fields, verbatim", () => {
  assert.equal(scene.closing.differences, claim.differences);
  assert.equal(scene.closing.limits, claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("排除", "除去");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "金錢", "福報", "成就"];
test("modern adaptation text has no points, badges, timers or reward wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "坐滿人數可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no Arabic numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...scene.sizes.map((s) => s.label), ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "世尊", "阿難"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "坐滿二十人，任何作法都一定有效。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts besides the readout formatters in the view text", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("no-JS page s/vinaya-quorum.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/vinaya-quorum.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vinaya-quorum"'), "stage host present");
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
  for (const id of scene.witnessesShown) assert.ok(html.includes(id), `quote witness id captioned: ${id}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  assert.ok(html.includes("命題 C11-010-R9-01"), "claim id captioned on the built page");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
    assert.ok(html.includes(e.independence), `source independence present: ${id}`);
  }
  for (const size of scene.sizes) {
    for (const row of size.witnesses) assert.ok(html.includes(row.snippet), `size row present in sources: ${size.id}/${row.witness}`);
  }
  const art = readFileSync(new URL("../../../assets/v2/vinaya-quorum/figures.svg", import.meta.url), "utf8").trim();
  assert.ok(html.includes(art), "static frame art embedded verbatim");
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("四個人到了", "五個人到了")), "mutated story must not be present");
});
