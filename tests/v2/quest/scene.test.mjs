import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateScene, renderScene } from "../../../scripts/build-v2.mjs";
import scene, { extras, text } from "../../../content/scenes/quest.scene.mjs";
import { STOPS } from "../../../runtime/stages/quest.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-003-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E74-MN26", "E74-MA204"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "quest");
  assert.equal(scene.title, "求道之路");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "走");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.labels.includes("路徑示意"));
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
  const altered = q.snippet.replace("兩次學習", "兩次聽聞");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the road-stop cards are literal claim-story summaries, in road order and never merged", () => {
  assert.deepEqual(Object.keys(extras.stageCards), [...STOPS], "one card per recorded road stop, in order");
  let lastIndex = -1;
  for (const key of STOPS) {
    const entry = extras.stageCards[key];
    assert.equal(entry.sourceId, "C13-003-R9-01", key);
    assert.equal(entry.field, "story", key);
    assert.ok(entry.snippet.length >= 10, `${key} snippet is not trivial`);
    assert.ok(claim.story.includes(entry.snippet), `claim.story lacks ${key}: ${entry.snippet}`);
    const idx = claim.story.indexOf(entry.snippet);
    assert.ok(idx > lastIndex, `${key} summary must follow the previous stop in the story`);
    lastIndex = idx;
  }
});

test("negative: a stop card bound to the wrong field or with altered wording fails", () => {
  for (const key of STOPS) {
    const entry = extras.stageCards[key];
    assert.ok(!claim.statement.includes(entry.snippet), `${key} snippet must not pass as a statement quote`);
  }
  const door = extras.stageCards.door.snippet;
  const altered = door.replace("門外", "門內");
  assert.notEqual(altered, door);
  assert.ok(!claim.story.includes(altered), "altered door snippet must not occur in claim.story");
  // a card swapped between stops breaks the story-order check
  assert.ok(!(claim.story.indexOf(extras.stageCards.deer.snippet) < claim.story.indexOf(extras.stageCards.door.snippet)), "swapped order must fail");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field), cite);
  }
  for (const key of STOPS) {
    const entry = extras.stageCards[key];
    const cite = text.citeClaim(entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
  }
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

const FORBIDDEN = ["功德", "分數", "積分", "得分", "點數", "星等", "星星", "徽章", "成就", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬", "獎勵", "過關"];
test("modern adaptation text has no points, badges, scores, rankings, timers or rewards wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "走到終點得到功德點數，排名上升";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  const fake2 = "按計時走到下一處得到徽章";
  assert.ok(FORBIDDEN.some((w) => fake2.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C13-003"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "波羅奈", "鹿野園", "菩薩", "沙門", "婆羅門", "國王", "村子"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "畫中的人走完這條路，就已經證悟了。";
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

test("rendered no-JS output shows the full story, apparatus verbatim, and both sources", () => {
  // The quest scene is published: the builder's product scan exempts only verbatim claim.story paragraphs
  // inside the single story section (scrubRegistryStory); assert the complete no-JS content here too.
  assert.notEqual(scene.draft, true, "quest is published now that the builder exempts verbatim story text only");
  const v = validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, fileId: "quest" });
  const html = renderScene(scene, v, { scenesBuilt: ["salt"] });
  assert.ok(html.includes('data-stage="quest"'), "stage host present");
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
  for (const key of STOPS) assert.ok(html.includes(extras.stageCards[key].snippet), `stop summary present in the full story: ${key}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("佛陀站在門外", "佛陀站在門內")), "mutated story must not be present");
});
