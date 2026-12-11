import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/leaks.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-024-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const methodOf = (key) => claim.leaksMethods.find((m) => m.key === key);

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-LEAKS-MN2", "E00-LEAKS-MA10"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "leaks");
  assert.equal(scene.title, "七種方法");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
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
  assert.equal(seen.size, 2, "both witnesses are quoted");
});

test("negative: a quote bound to the WRONG witness must fail the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    const otherValue = evidence(other)[q.field];
    assert.equal(typeof otherValue, "string");
    assert.ok(!otherValue.includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
  }
  const mn = scene.quotes.find((q) => q.witness === "E00-LEAKS-MN2");
  assert.ok(!evidence("E00-LEAKS-MA10").support.includes(mn.snippet), "MN snippet wrongly bound to MA10 would pass");
});

test("negative: a quote bound to the WRONG FIELD of its own witness must fail", () => {
  for (const q of scene.quotes) {
    for (const field of ["title", "locator", "independence"]) {
      const value = evidence(q.witness)[field];
      assert.equal(typeof value, "string");
      assert.ok(!value.includes(q.snippet), `${q.witness}.${field} must not contain the support snippet: ${q.snippet}`);
    }
  }
});

test("every tool card is the verbatim registry leaksMethods entry for its own method", () => {
  assert.deepEqual(Object.keys(extras.toolCards).sort(), claim.leaksMethods.map((m) => m.key).sort());
  assert.equal(claim.leaksMethods.length, 7, "seven methods in the registry");
  for (const m of claim.leaksMethods) {
    const card = extras.toolCards[m.key];
    assert.ok(card, m.key);
    assert.equal(card.sourceId, "C00-024-R9-01", m.key);
    assert.equal(card.key, m.key);
    assert.equal(card.labelField, "leaksMethods.label", m.key);
    assert.equal(card.bodyField, "leaksMethods.body", m.key);
    assert.equal(card.diffField, "leaksMethods.diff", m.key);
    assert.equal(card.label, m.label, `${m.key} label verbatim`);
    assert.equal(card.body, m.body, `${m.key} body verbatim`);
    assert.equal(card.diff, m.diff, `${m.key} diff verbatim`);
  }
});

test("negative: a tool card bound to the WRONG method must fail (bodies and diffs are method-specific)", () => {
  const cards = Object.values(extras.toolCards);
  for (const card of cards) {
    for (const other of claim.leaksMethods) {
      if (other.key === card.key) continue;
      assert.ok(!other.body.includes(card.body), `${card.key} body must not occur in ${other.key}.body`);
      assert.ok(!other.diff.includes(card.diff), `${card.key} diff must not occur in ${other.key}.diff`);
      assert.notEqual(extras.toolCards[other.key].body, card.body);
    }
  }
  // swapping the body/diff fields of one card would put a diff where a body belongs: neither equals the registry body
  const see = extras.toolCards.see;
  assert.notEqual(see.body, methodOf("see").diff);
  assert.ok(!methodOf("see").body.includes(see.diff), "see diff must not pass as see body");
});

test("the factor note card is the verbatim registry leaksFactorNote field, bound to its real field", () => {
  assert.equal(extras.factorNote.sourceId, "C00-024-R9-01");
  assert.equal(extras.factorNote.field, "leaksFactorNote");
  assert.equal(extras.factorNote.snippet, claim.leaksFactorNote);
  // negative: the same words under a different claim field name must fail
  assert.ok(!claim.leaksIntro.includes(extras.factorNote.snippet), "factor note must not pass as leaksIntro");
  assert.ok(!claim.story.includes(extras.factorNote.snippet), "factor note must not pass as story");
});

test("every quote caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-024-R9-01"), cite);
  }
  for (const card of Object.values(extras.toolCards)) {
    for (const field of [card.bodyField, card.diffField]) {
      const cite = text.citeTool(field);
      assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
      assert.ok(cite.includes(card.sourceId) && cite.includes(field), cite);
      assert.ok(field.startsWith("leaksMethods."), `real field name expected, got ${field}`);
    }
  }
  const fcite = text.citeClaim(extras.factorNote.field);
  assert.ok(fcite.includes("（登錄摘要，非經文逐字）") && fcite.includes("C00-024-R9-01") && fcite.includes("leaksFactorNote"), fcite);
  assert.equal(text.tag, "現代改編／示意");
});

test("the view carries no copy of the claim story or differences; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
  const src = readFileSync(new URL("../../../content/scenes/leaks.scene.mjs", import.meta.url), "utf8");
  assert.ok(!src.includes(claim.differences), "claim.differences must not be copied into the scene (the build renders it)");
  assert.ok(!src.includes(claim.story), "claim.story must not be copied into the scene (the build renders it)");
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("逐類", "分類");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
  const card = extras.toolCards.guard;
  assert.ok(!methodOf("guard").body.includes(card.body.replace("防護", "保護")), "altered guard body must not pass");
});

const FORBIDDEN = ["功德", "分數", "得分", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬", "獎勵", "過關", "答對", "答錯", "正確答案", "正確", "錯誤", "成功", "挑戰", "成就"];
test("modern adaptation text has no scores, rankings, timers, rewards, verdicts or locked-source wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放對位置得到點數，答對了";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(FORBIDDEN.includes("點數") && fake.includes("點數"));
});

test("modern situations are labelled modern examples, shown on the board in their own group", () => {
  assert.deepEqual(Object.keys(text.situations).sort(), ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]);
  for (const [id, s] of Object.entries(text.situations)) {
    assert.ok(s.length > 8, `${id} situation is not trivial`);
    // a situation is a modern example, never presented as a registry quotation
    assert.ok(!claim.story.includes(s) && !claim.statement.includes(s), `${id} situation must not masquerade as registry text`);
  }
  assert.ok(text.sitNote.includes("現代改編"), "situations carry the modern-adaptation label in their note");
  assert.ok(text.sitNote.includes("示意"), "situations carry the 示意 mark");
  assert.equal(text.tag, "現代改編／示意");
});

test("modern text adds no numbers or names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C00-024"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, claim.leaksIntro, claim.leaksFactorNote,
    ...claim.leaksMethods.flatMap((m) => [m.label, m.body, m.diff]),
    ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => evidence(id)[f] || ""))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "把工具放對位置就能斷除煩惱。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the registry summaries instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts besides the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/leaks.html shows the full story, the tool summaries' sources, and both sources", () => {
  const html = readFileSync(new URL("../../../s/leaks.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="leaks"'), "stage host present");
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
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("七類", "八類")), "mutated story must not be present");
});
