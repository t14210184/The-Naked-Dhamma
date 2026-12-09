import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/saw.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-005-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];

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
  assert.deepEqual([...scene.witnessesShown], ["E81-MN21", "E81-MA193"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "saw");
  assert.equal(scene.title, "鋸喻");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "翻");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.labels.includes("面板示意"));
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

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("溫和", "溫柔");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
  const wrongField = scene.quotes[1].snippet;
  assert.ok(!evidence(scene.quotes[1].witness).title.includes(wrongField), "a support snippet bound to the title field must fail");
});

test("the panel cards are literal claim-story summaries, in story order and never merged", () => {
  const { vede, turn, saw } = extras.panelCards;
  for (const entry of [vede, turn, saw]) {
    assert.equal(entry.sourceId, "C13-005-R9-01");
    assert.equal(entry.field, "story");
    assert.ok(entry.snippet.length >= 10, "panel snippet is not trivial");
    assert.ok(claim.story.includes(entry.snippet), `claim.story lacks: ${entry.snippet}`);
  }
  assert.ok(claim.story.indexOf(vede.snippet) < claim.story.indexOf(turn.snippet), "the story opening precedes its turn");
  assert.ok(claim.story.indexOf(turn.snippet) < claim.story.indexOf(saw.snippet), "the turn precedes the saw summary");
  assert.ok(claim.story.indexOf(vede.snippet) < claim.story.indexOf(saw.snippet), "the story opening precedes the saw summary");
  assert.equal(new Set([vede.snippet, turn.snippet, saw.snippet]).size, 3, "panels never share one merged snippet");
  assert.ok(!vede.snippet.includes("鋸") && !vede.snippet.includes("打傷"), "the opening panel carries no saw or injury wording");
  assert.ok(!turn.snippet.includes("鋸"), "the turn panel carries no saw wording");
  assert.ok(!saw.snippet.includes("鞞陀提"), "the saw panel carries no story-opening wording");
  assert.ok(saw.snippet.includes("這不是叫人重演傷害"), "the saw snippet keeps the registry's own guard sentence");
});

test("negative: a panel card bound to the wrong panel, field or wording fails", () => {
  const { vede, turn, saw } = extras.panelCards;
  // Swapping bindings would reverse the story order: the order check catches it.
  assert.ok(!(claim.story.indexOf(saw.snippet) < claim.story.indexOf(vede.snippet)), "swapped order must fail");
  const altered = vede.snippet.replace("溫和", "溫柔");
  assert.notEqual(altered, vede.snippet);
  assert.ok(!claim.story.includes(altered), "altered opening snippet must not occur in claim.story");
  const wrongField = saw.snippet.replace("重演傷害", "留在危險");
  assert.ok(!claim.story.includes(wrongField), "altered saw snippet must not occur in claim.story");
  assert.ok(!claim.limitations.includes(saw.snippet), "a story snippet bound to the limitations field must fail");
});

test("the limitations snippet beside the saw panel is verbatim registry text, bound to its real field", () => {
  const { sawLimit } = extras;
  assert.equal(sawLimit.sourceId, "C13-005-R9-01");
  assert.equal(sawLimit.field, "limitations");
  assert.ok(sawLimit.snippet.length >= 10, "limitations snippet is not trivial");
  assert.ok(claim.limitations.includes(sawLimit.snippet), `claim.limitations lacks: ${sawLimit.snippet}`);
  assert.ok(sawLimit.snippet.includes("絕非要求受害者忍受暴力"), "the verbatim guard wording is kept");
  // negative: the same words bound to the wrong field, or reworded, fail
  assert.ok(!claim.story.includes(sawLimit.snippet), "a limitations snippet bound to the story field must fail");
  const reworded = sawLimit.snippet.replace("忍受暴力", "承受暴力");
  assert.notEqual(reworded, sawLimit.snippet);
  assert.ok(!claim.limitations.includes(reworded), "a reworded limitations snippet must fail");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C13-005-R9-01"), cite);
  }
  for (const panel of ["vede", "turn", "saw"]) {
    const entry = extras.panelCards[panel];
    const cite = text.citeClaim(entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
  }
  const limitCite = text.citeClaim(extras.sawLimit.field);
  assert.ok(limitCite.includes("（登錄摘要，非經文逐字）") && limitCite.includes("C13-005-R9-01") && limitCite.includes("limitations"), limitCite);
  assert.equal(text.tag, "現代改編／示意");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢"];
test("modern adaptation text has no merit numbers, rankings, money or cancel-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "忍受傷害是修行，應留在危險中，得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(fake.includes("必須忍受") === false && fake.includes("忍受傷害是"));
});

const DUTY_WORDING = ["必須忍受", "應該忍受", "要忍受傷害", "忍受暴力是", "留在危險中是", "應留在危險", "不能逃離", "不能求援", "認命承受", "忍受傷害是"];
test("modern adaptation text never presents enduring harm as a duty", () => {
  for (const s of adaptationStrings()) {
    for (const w of DUTY_WORDING) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
    assert.ok(!s.includes("忍受"), `bare 忍受 in modern text: ${s}`);
  }
  assert.ok(DUTY_WORDING.some((w) => "應留在危險中忍受傷害".includes(w) || "必須忍受傷害".includes(w)), "duty-wording scan is sensitive");
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C13-005"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "祇樹", "鞞陀提", "牟犁", "盜賊"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "受害者應該留在危險中忍受傷害，藉此修行。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/saw.html shows the full story, the panels in the story, and both sources", () => {
  const html = readFileSync(new URL("../../../s/saw.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="saw"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present");
  assert.ok(html.includes(claim.limitations), "limitations present");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  assert.ok(html.includes("欄位：support"), "quote captions carry the real field name");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${id}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("鞞陀提", "鞞陀梨")), "mutated story must not be present");
});
