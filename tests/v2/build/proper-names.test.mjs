import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  validateScene,
  loadRegistry,
  discoverScenes,
  DEFAULT_ROOT,
  FORBIDDEN_TERMS,
  REVIEWED_TERMS,
  TRANSLIT_CHARS,
  properNameCandidates,
  checkProperNames,
} from "../../../scripts/build-v2.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const ROOT = DEFAULT_ROOT;
const reg = await loadRegistry(ROOT);
const clone = () => structuredClone(drumScene);
const ok = (scene) => validateScene(scene, { claims: reg.claims, evidence: reg.evidence, root: ROOT, fileId: scene.id });

test("exported tables are exactly the specified transliteration chars and reviewed terms", () => {
  assert.equal(TRANSLIT_CHARS, "阿訶陀舍羅迦毘闍摩婆薩梵耶尼丘伽難犍憍曇彌樓跋提耆衛祇鞞頗槃荼睺蘭鬱拘尸揵優夷那須達多波離吒奢旃檀翅鳩屠");
  assert.deepEqual(REVIEWED_TERMS, ["比丘尼", "比丘", "婆羅門", "優婆塞", "優婆夷", "波羅夷"]);
  assert.ok(Object.isFrozen(REVIEWED_TERMS));
});

test("properNameCandidates returns maximal transliteration runs of length >= 2, in first-appearance order, de-duplicated", () => {
  assert.deepEqual(properNameCandidates("舍衛城的羅睺羅"), ["舍衛", "羅睺羅"]);
  assert.deepEqual(properNameCandidates("陀"), []);
  assert.deepEqual(properNameCandidates("陀城"), []);
  assert.deepEqual(properNameCandidates("羅睺羅陀"), ["羅睺羅陀"]);
  assert.deepEqual(properNameCandidates("舍衛城的羅睺羅，羅睺羅又到舍衛"), ["舍衛", "羅睺羅"]);
});

test("properNameCandidates removes REVIEWED_TERMS (longest first) without joining neighbours", () => {
  assert.deepEqual(properNameCandidates("比丘尼與婆羅門"), []);
  for (const term of REVIEWED_TERMS) assert.deepEqual(properNameCandidates(term), [], term);
  // If removal joined the neighbours, 羅婆 / 尼婆 would appear as new runs.
  assert.deepEqual(properNameCandidates("羅比丘婆"), []);
  assert.deepEqual(properNameCandidates("羅比丘尼婆"), []);
  assert.deepEqual(properNameCandidates("婆優婆塞羅"), []);
});

test("properNameCandidates sees through zero-width characters and HTML tags", () => {
  assert.deepEqual(properNameCandidates("羅\u200B睺<b>羅</b>"), ["羅睺羅"]);
});

test("checkProperNames allows candidates that are substrings of the (normalized) allowed text, and rejects others", () => {
  assert.doesNotThrow(() => checkProperNames("舍衛的羅睺羅", "故事在舍衛城說出，羅睺羅的故事", "test"));
  assert.doesNotThrow(() => checkProperNames("鼓裂了。敲敲看？", "", "test"));
  assert.throws(
    () => checkProperNames("陀舍羅訶的鼓", "舍衛城的鼓", "test"),
    /proper name 「陀舍羅訶」 in test is not in this scene's allowed registry text/,
  );
  // The candidate must be fully contained in the allowed text, not the other way round.
  assert.throws(() => checkProperNames("羅睺羅", "羅睺", "test"), /proper name 「羅睺羅」/);
  // Normalized allowed text: zero-width / HTML in the allowed text does not hide a name.
  assert.doesNotThrow(() => checkProperNames("羅睺羅", "羅\u200B睺<b>羅</b>城", "test"));
  assert.doesNotThrow(() => checkProperNames("羅\u200B睺羅", "羅睺羅", "test"));
});

test("FORBIDDEN_TERMS with a candidate run are rejected by checkProperNames with empty allowed text; REVIEWED_TERMS pass", () => {
  // Independently known from TRANSLIT_CHARS: of the forbidden terms only this one is a transliteration run.
  assert.deepEqual(properNameCandidates("陀舍羅訶"), ["陀舍羅訶"]);
  assert.deepEqual(FORBIDDEN_TERMS.filter((t) => properNameCandidates(t).length > 0), ["陀舍羅訶"]);
  for (const term of FORBIDDEN_TERMS) {
    const candidates = properNameCandidates(term);
    if (candidates.length === 0) continue;
    assert.throws(
      () => checkProperNames(term, "", "test"),
      new RegExp(`proper name 「${candidates[0]}」`),
      term,
    );
  }
  assert.throws(() => checkProperNames("陀舍羅訶", "", "test"), /proper name 「陀舍羅訶」/);
  for (const term of REVIEWED_TERMS) {
    assert.doesNotThrow(() => checkProperNames(term, "", "test"), term);
  }
});

test("validateScene (drum): unmodified scene validates; an invented proper name is refused in limits, caption and labels, an allowed one is not", () => {
  const v = ok(clone());
  assert.equal(v.claim.id, "C02-001-R9-01");

  const rejectsInvented = (mut) => {
    const s = clone();
    mut(s);
    assert.throws(() => ok(s), /proper name 「迦樓羅陀」/);
  };
  rejectsInvented((s) => { s.closing.limits += "迦樓羅陀"; });
  rejectsInvented((s) => { s.staticFrames[0].caption += "迦樓羅陀"; });
  rejectsInvented((s) => { s.labels.push("迦樓羅陀"); });

  // 舍衛 occurs in the drum claim's allowed differences text (故事在舍衛城說出), so it must pass everywhere.
  const claim = reg.claims.find((c) => c.id === "C02-001-R9-01");
  assert.ok(String(claim.differences).includes("舍衛"));
  assert.doesNotThrow(() => { const s = clone(); s.closing.limits += "舍衛"; ok(s); });
  assert.doesNotThrow(() => { const s = clone(); s.staticFrames[0].caption += "舍衛"; ok(s); });
  assert.doesNotThrow(() => { const s = clone(); s.labels.push("舍衛"); ok(s); });
});

test("every scene file in content/scenes validates with the proper-name check", async () => {
  const found = discoverScenes(join(ROOT, "content/scenes"));
  assert.ok(found.length >= 1);
  assert.ok(found.some((f) => f.id === "drum"));
  for (const f of found) {
    const mod = await import(pathToFileURL(f.file).href);
    assert.ok(mod.default, f.id);
    assert.doesNotThrow(
      () => validateScene(mod.default, { claims: reg.claims, evidence: reg.evidence, root: ROOT, fileId: f.id }),
      f.id,
    );
  }
});

test("a name allowed only by a shown witness's own fields passes; the same name in an unshown witness does not", () => {
  const shownId = drumScene.witnessesShown[0];
  const evidence = structuredClone(reg.evidence);
  const shown = evidence.find((e) => e.id === shownId);
  assert.ok(shown, `drum witness ${shownId} is in the registry`);
  const claim = reg.claims.find((c) => c.id === "C02-001-R9-01");
  const claimText = ["statement", "story", "differences", "limitations"].map((f) => String(claim[f] ?? "")).join("\n");
  assert.ok(!claimText.includes("迦樓羅陀"), "the probe name is not in the claim's own fields");
  shown.support = `${shown.support ?? ""}迦樓羅陀`;
  const s = clone();
  s.closing.limits += "迦樓羅陀";
  assert.doesNotThrow(() => validateScene(s, { claims: reg.claims, evidence, root: ROOT, fileId: s.id }));

  const other = structuredClone(reg.evidence);
  const unshown = other.find((e) => !drumScene.witnessesShown.includes(e.id));
  unshown.support = `${unshown.support ?? ""}迦樓羅陀`;
  assert.throws(() => validateScene(s, { claims: reg.claims, evidence: other, root: ROOT, fileId: s.id }), /proper name 「迦樓羅陀」/);
});
