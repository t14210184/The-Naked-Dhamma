import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vaccha.scene.mjs";
import { QUESTION_KEYS } from "../../../runtime/stages/vaccha.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C20-003-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];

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
  // Question labels/answers, witness titles and the verbatim differences copy are registry
  // text or apparatus (checked literally below), so they do not count as adaptation prose.
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}
const segmentAnswer = (witnessId, group) => {
  const seg = (evidence(witnessId).segmentReadings || []).find((s) => s.group === group);
  assert.ok(seg, `${witnessId} segmentReadings has group ${group}`);
  return seg;
};

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E64-MN73", "E64-SA964"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "vaccha");
  assert.equal(scene.title, "六次追問");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "問");
  assert.ok(scene.labels.includes("示意模型"));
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
  for (const q of scene.claimQuotes || []) {
    assert.ok(["statement", "story", "differences", "limitations"].includes(q.field), q.field);
    assert.ok(claim[q.field].includes(q.snippet), `claim.${q.field} lacks: ${q.snippet}`);
  }
});

test("negative: a quote bound to a wrong witness must fail the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("慧解脫", "智解脫");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("questions follow the claim dialogueHeaders order, labels verbatim from dialogueHeaders.label", () => {
  assert.ok(Array.isArray(claim.dialogueHeaders), "claim carries dialogueHeaders");
  assert.deepEqual(extras.questions.map((q) => q.key), claim.dialogueHeaders.map((h) => h.key));
  assert.deepEqual(extras.questions.map((q) => q.key), [...QUESTION_KEYS]);
  for (const q of extras.questions) {
    const header = claim.dialogueHeaders.find((h) => h.key === q.key);
    assert.ok(header, q.key);
    assert.equal(q.label, header.label, `${q.key} label is dialogueHeaders.label verbatim`);
    assert.ok(typeof header.question === "string" && header.question.length > 0, `${q.key} question exists in the registry`);
  }
});

test("every answer snippet is the verbatim segmentReadings answer of its own witness for that group", () => {
  for (const q of extras.questions) {
    assert.deepEqual(Object.keys(q.answers).sort(), [...scene.witnessesShown].sort(), `${q.key} answers for both witnesses`);
    const snippets = new Set();
    for (const witnessId of scene.witnessesShown) {
      const seg = segmentAnswer(witnessId, q.key);
      const entry = q.answers[witnessId];
      assert.equal(entry.snippet, seg.answer, `${q.key} ${witnessId} snippet is segmentReadings.answer verbatim`);
      assert.equal(entry.locator, seg.locator, `${q.key} ${witnessId} locator is segmentReadings.locator verbatim`);
      assert.ok(entry.snippet.length >= 10, `${q.key} ${witnessId} snippet is not trivial`);
      assert.ok(!snippets.has(entry.snippet), `${q.key} answers are distinct per witness`);
      snippets.add(entry.snippet);
    }
  }
});

test("negative: an answer bound to a wrong witness or a wrong group must fail", () => {
  for (const q of extras.questions) {
    for (const witnessId of scene.witnessesShown) {
      const other = scene.witnessesShown.find((id) => id !== witnessId);
      const own = segmentAnswer(witnessId, q.key).answer;
      const wrongWitness = segmentAnswer(other, q.key).answer;
      assert.notEqual(wrongWitness, own, `${q.key}: the other witness answer differs`);
      assert.ok(!wrongWitness.includes(own), `${q.key}: own answer must not occur in ${other} for the same group`);
      for (const otherGroup of QUESTION_KEYS.filter((k) => k !== q.key)) {
        assert.notEqual(segmentAnswer(witnessId, otherGroup).answer, own, `${q.key}: another group's answer differs`);
      }
    }
    const altered = q.answers["E64-MN73"].snippet.replace("眾多", "許多").replace("不只", "不僅").replace("不是只有", "不只是");
    assert.notEqual(altered, q.answers["E64-MN73"].snippet, `${q.key} alteration changes the snippet`);
    assert.ok(!segmentAnswer("E64-MN73", q.key).answer.includes(altered), `${q.key}: altered snippet must not occur`);
  }
});

test("every quote caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C20-003-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes("C20-003-R9-01") && cite.includes(q.field), cite);
  }
  for (const q of extras.questions) {
    const labelCite = text.citeClaim(scene.claim, "dialogueHeaders.label");
    assert.ok(labelCite.includes("（登錄摘要，非經文逐字）") && labelCite.includes("C20-003-R9-01") && labelCite.includes("dialogueHeaders.label"), labelCite);
    for (const witnessId of scene.witnessesShown) {
      const cite = text.citeEvidenceAnswer(scene.claim, witnessId, q.answers[witnessId].locator);
      assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
      assert.ok(cite.includes(witnessId) && cite.includes("segmentReadings[].answer") && cite.includes("C20-003-R9-01") && cite.includes(q.answers[witnessId].locator), cite);
    }
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  assert.ok(!JSON.stringify(extras.witnessLabels).includes(claim.story.slice(0, 20)), "no story copy in witness labels");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("registry apparatus: differences and limitations are verbatim in the descriptor and on the static page", () => {
  // Published scene: the builder scrubs exact registry apparatus copies from the product-term scan,
  // so the descriptor and the static page both carry the verbatim limitations text.
  assert.notEqual(scene.draft, true, "vaccha is published (no draft flag)");
  assert.equal(extras.differences, claim.differences);
  assert.equal(scene.closing.limits, claim.limitations, "closing.limits is the verbatim registry limitations copy");
  const html = readFileSync(new URL("../../../s/vaccha.html", import.meta.url), "utf8");
  assert.ok(html.includes(claim.limitations), "limitations verbatim on the static page");
  const mutated = claim.differences.replace("巴利先問", "漢譯先問");
  assert.notEqual(mutated, extras.differences, "mutation check is sensitive");
  assert.ok(!html.includes(claim.limitations.replace("性別門檻", "性別限制")), "mutated limitations must not be on the page");
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("漏盡", "滅盡");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報", "成就"];
test("modern adaptation text has no points, badges, rankings, timers, rewards or attainment wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "答對六問可以得到功德點數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(FORBIDDEN.some((w) => "走完六站得到徽章".includes(w)));
});

test("modern text adds no numbers or invented person or place names beyond the registry", () => {
  const digitRe = /[0-9０-９]/;
  assert.ok(digitRe.test("1") && digitRe.test("９"), "digit scan is sensitive");
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digitRe.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "世尊", "阿難", "王舍", "舍衛", "婆蹉"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "佛陀親口保證六種弟子全部漏盡。";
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

test("no-JS page s/vaccha.html shows the full story, the differences verbatim, and both sources", () => {
  const html = readFileSync(new URL("../../../s/vaccha.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vaccha"'), "stage host present");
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
  assert.ok(!html.includes(claim.story.replace("王舍城", "城中")), "mutated story must not be present");
});
