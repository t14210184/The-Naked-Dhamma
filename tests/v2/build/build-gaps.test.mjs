import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BuildError, DEFAULT_ROOT, buildAll, discoverScenes, renderScene, validateScene } from "../../../scripts/build-v2.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const ROOT = DEFAULT_ROOT;
const clone = () => structuredClone(drumScene);
const cloneClaims = () => structuredClone(R9_CORE_CLAIMS);
const cloneEvidence = () => structuredClone(R9_CORE_EVIDENCE);

function validate(scene, claims = R9_CORE_CLAIMS, evidence = R9_CORE_EVIDENCE) {
  return validateScene(scene, { claims, evidence, root: ROOT, fileId: "drum" });
}

function assertExactBuildError(fn, expectedMessage, expectedSceneId = "drum") {
  assert.throws(fn, (err) => {
    assert.ok(
      err instanceof BuildError,
      "expected BuildError, got " + (err && err.constructor ? err.constructor.name : typeof err) + ": " + (err && err.message),
    );
    assert.equal(err.sceneId, expectedSceneId);
    assert.equal(err.message, expectedMessage);
    return true;
  });
}

function remove(dir) {
  if (dir) rmSync(dir, { recursive: true, force: true });
}

test('a: validateScene with a scene lacking an id and no fileId labels the error "?"', () => {
  const scene = clone();
  delete scene.id;
  assertExactBuildError(
    () => validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, root: ROOT }),
    "[build-v2] ?: missing field id",
    "?",
  );
  // Same "?" label when the scene itself is not an object and no fileId is supplied.
  assertExactBuildError(
    () => validateScene(null, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, root: ROOT }),
    "[build-v2] ?: scene is not an object",
    "?",
  );
});

test("b: a witness whose supportedClaimIds is missing entirely is refused", () => {
  const evidence = cloneEvidence();
  const witness = evidence.find((e) => e.id === "E05-SN20.7");
  delete witness.supportedClaimIds;
  assert.equal(witness.supportedClaimIds, undefined);
  assert.ok(!("supportedClaimIds" in witness));
  assertExactBuildError(
    () => validate(clone(), R9_CORE_CLAIMS, evidence),
    "[build-v2] drum: witness E05-SN20.7 does not list C02-001-R9-01 in supportedClaimIds",
  );
  assert.deepEqual(R9_CORE_EVIDENCE.find((e) => e.id === "E05-SN20.7").supportedClaimIds, ["C02-001-R9-01"]);
});

test('c: null/undefined claim and witness fields are treated as "" by the proper-name scan (no throw from the null itself)', () => {
  const claims = cloneClaims();
  const claim = claims.find((c) => c.id === "C02-001-R9-01");
  claim.limitations = null;
  delete claim.story;

  const evidence = cloneEvidence();
  const sn = evidence.find((e) => e.id === "E05-SN20.7");
  const sa = evidence.find((e) => e.id === "E05-SA1258");
  sn.independence = null;
  delete sa.locator;

  const v = validate(clone(), claims, evidence);
  assert.equal(v.claim.id, "C02-001-R9-01");
  assert.equal(v.claim.limitations, null);
  assert.equal(v.claim.story, undefined);
  assert.deepEqual(v.witnesses.map((w) => w.id), ["E05-SN20.7", "E05-SA1258"]);
  assert.equal(v.witnesses[0].independence, null);
  assert.equal(v.witnesses[1].locator, undefined);
  assert.ok(!("locator" in sa));
  assert.ok(typeof R9_CORE_CLAIMS.find((c) => c.id === "C02-001-R9-01").limitations === "string");
  assert.ok(typeof R9_CORE_CLAIMS.find((c) => c.id === "C02-001-R9-01").story === "string");
  assert.ok(typeof R9_CORE_EVIDENCE.find((e) => e.id === "E05-SN20.7").independence === "string");
  assert.ok(typeof R9_CORE_EVIDENCE.find((e) => e.id === "E05-SA1258").locator === "string");
});

// The probe proper name 迦毘 occurs in no drum claim/witness registry field, so in the
// controls below it is allowed only by the single field under test. Emptying that field
// (null or deleted) must therefore make the scan refuse it -- as a proper-name error
// about scene text #0 (the title), not as a TypeError caused by the null itself.
const probeScene = () => {
  const s = clone();
  s.title += "迦毘";
  return s;
};
const PROBE_MESSAGE = "proper name 「迦毘」 in scene text #0 is not in this scene's allowed registry text";

function assertProbeRefused(fn) {
  assert.throws(fn, (err) => {
    assert.ok(!(err instanceof BuildError), "probe refusal must be the proper-name Error, not a BuildError");
    assert.equal(err.message, PROBE_MESSAGE);
    return true;
  });
}

test('c: a claim field that is null/undefined contributes "" to the allowed text (claim branch)', () => {
  const claimsControl = cloneClaims();
  claimsControl.find((c) => c.id === "C02-001-R9-01").limitations = "迦毘";
  assert.doesNotThrow(() => validate(probeScene(), claimsControl, R9_CORE_EVIDENCE));

  const claimsNull = cloneClaims();
  claimsNull.find((c) => c.id === "C02-001-R9-01").limitations = null;
  assertProbeRefused(() => validate(probeScene(), claimsNull, R9_CORE_EVIDENCE));

  const claimsUndefined = cloneClaims();
  delete claimsUndefined.find((c) => c.id === "C02-001-R9-01").limitations;
  assertProbeRefused(() => validate(probeScene(), claimsUndefined, R9_CORE_EVIDENCE));
});

test('c: a witness field that is null/undefined contributes "" to the allowed text (witness branch)', () => {
  const evidenceControl = cloneEvidence();
  evidenceControl.find((e) => e.id === "E05-SN20.7").independence = "迦毘";
  assert.doesNotThrow(() => validate(probeScene(), R9_CORE_CLAIMS, evidenceControl));

  const evidenceNull = cloneEvidence();
  evidenceNull.find((e) => e.id === "E05-SN20.7").independence = null;
  assertProbeRefused(() => validate(probeScene(), R9_CORE_CLAIMS, evidenceNull));

  const evidenceUndefined = cloneEvidence();
  delete evidenceUndefined.find((e) => e.id === "E05-SN20.7").independence;
  assertProbeRefused(() => validate(probeScene(), R9_CORE_CLAIMS, evidenceUndefined));
});

test("d: a closing line whose saw text is missing renders an empty paragraph section instead of throwing", () => {
  const scene = clone();
  delete scene.closing.sawByLine.hide;
  assert.ok(!("hide" in scene.closing.sawByLine));
  const v = validate(scene);
  const html = renderScene(scene, v, { root: ROOT, scenesBuilt: ["drum"] });
  assert.ok(html.includes("<h4>牛皮線</h4><p></p>"));
  assert.ok(html.includes("<h4>木楔線</h4><p>你選了木楔線。每補一處，原來的木板就換成一排木楔，「原來的木頭」那條也一格格變短；補到最後，鼓只剩木楔的組合。木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。</p>"));
  assert.ok(!html.includes("<p>undefined</p>"));
  assert.ok(!html.includes("你選了牛皮線"));
});

test("e: a scene without a related array renders with legacy nav only; with no nav entries the page has no 相關頁面 nav", () => {
  const control = clone();
  const controlHtml = renderScene(control, validate(control), { root: ROOT, scenesBuilt: ["drum", "salt"] });
  assert.ok(controlHtml.includes('<nav aria-label="相關頁面"><h2>相關頁面</h2><ul class="plain navlist">'));
  assert.ok(controlHtml.includes('<li><a class="btn" href="salt.html">另一個故事：salt</a></li>'));

  const noRelated = clone();
  delete noRelated.related;
  assert.ok(!("related" in noRelated));
  const noRelatedHtml = renderScene(noRelated, validate(noRelated), { root: ROOT, scenesBuilt: ["drum", "salt"] });
  assert.ok(noRelatedHtml.includes('<nav aria-label="相關頁面"><h2>相關頁面</h2><ul class="plain navlist">'));
  assert.ok(noRelatedHtml.includes('<li><a class="btn" href="../history.html#drum">舊版頁面：古鼓譬喻（history.html#drum）</a></li>'));
  assert.ok(!noRelatedHtml.includes("另一個故事：salt"));
  assert.ok(!noRelatedHtml.includes('href="salt.html"'));

  const bare = clone();
  delete bare.related;
  delete bare.legacy;
  assert.ok(!("related" in bare));
  assert.ok(!("legacy" in bare));
  const bareHtml = renderScene(bare, validate(bare), { root: ROOT, scenesBuilt: ["drum", "salt"] });
  assert.ok(!bareHtml.includes("相關頁面"));
  assert.ok(!bareHtml.includes('<nav aria-label="相關頁面">'));
});

test("f: a staticFrames count not present in FRAME_COUNT falls back to the numeric count in the modern-label sentence", () => {
  const control = clone();
  const controlHtml = renderScene(control, validate(control), { root: ROOT, scenesBuilt: ["drum"] });
  assert.ok(controlHtml.includes('<p class="modern-label">現代改編／示意：以下四格是示意的分鏡，不是經文，也不是歷史重建。</p>'));

  const scene = clone();
  scene.staticFrames = Array.from({ length: 11 }, () => ({ caption: "完好的古鼓（藝術重建）。" }));
  assert.equal(scene.staticFrames.length, 11);
  const html = renderScene(scene, validate(scene), { root: ROOT, scenesBuilt: ["drum"] });
  assert.ok(html.includes('<p class="modern-label">現代改編／示意：以下11格是示意的分鏡，不是經文，也不是歷史重建。</p>'));
  assert.equal((html.match(/<li class="frame">/g) || []).length, 11);
  assert.ok(!html.includes("以下undefined格"));
});

test("g: loading scenes from a scenes directory that does not exist yields no scene files", () => {
  const parent = mkdtempSync(join(tmpdir(), "v2-gaps-missing-parent-"));
  try {
    const missing = join(parent, "no-such-scenes-dir");
    assert.equal(existsSync(missing), false);
    assert.deepEqual(discoverScenes(missing), []);
  } finally {
    remove(parent);
  }
});

test("g: buildAll with a root lacking runtime/stages yields no stage source files for a scene (only the scene file is scanned)", async () => {
  const root = mkdtempSync(join(tmpdir(), "v2-gaps-root-"));
  const scenesDir = mkdtempSync(join(tmpdir(), "v2-gaps-scenes-"));
  const outDir = mkdtempSync(join(tmpdir(), "v2-gaps-out-"));
  try {
    assert.equal(existsSync(join(root, "runtime", "stages")), false);
    const scene = clone();
    scene.staticFrames = scene.staticFrames.map(({ art, ...frame }) => frame);
    writeFileSync(join(scenesDir, "drum.scene.mjs"), `export default ${JSON.stringify(scene)};\n`);
    const out = await buildAll({
      root,
      scenesDir,
      outDir,
      log: () => {},
      registry: { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE },
    });
    assert.equal(out.length, 1);
    assert.equal(out[0].id, "drum");
    assert.equal(out[0].scanned, 1);
    assert.equal(out[0].css, 0);
    const html = readFileSync(join(outDir, "drum.html"), "utf8");
    assert.ok(html.includes('<section data-stage="drum"'));
    assert.ok(html.includes("古鼓工坊"));
  } finally {
    remove(root);
    remove(scenesDir);
    remove(outDir);
  }
});

test('g: a scene file with no default export is refused with "scene file has no default export"', async () => {
  const scenesDir = mkdtempSync(join(tmpdir(), "v2-gaps-nodefault-scenes-"));
  const outDir = mkdtempSync(join(tmpdir(), "v2-gaps-nodefault-out-"));
  try {
    writeFileSync(join(scenesDir, "nodefault.scene.mjs"), 'export const notDefault = { id: "nodefault" };\n');
    await assert.rejects(
      buildAll({ root: ROOT, scenesDir, outDir, log: () => {} }),
      (err) => {
        assert.ok(
          err instanceof BuildError,
          "expected BuildError, got " + (err && err.constructor ? err.constructor.name : typeof err) + ": " + (err && err.message),
        );
        assert.equal(err.sceneId, "nodefault");
        assert.equal(err.message, "[build-v2] nodefault: scene file has no default export");
        return true;
      },
    );
    assert.equal(existsSync(join(outDir, "nodefault.html")), false);
  } finally {
    remove(scenesDir);
    remove(outDir);
  }
});

test("h: CLI entry builds drum.html byte-identical to the committed s/drum.html, and exits 1 on a scene file without a default export", () => {
  const script = join(ROOT, "scripts/build-v2.mjs");
  const outDir = mkdtempSync(join(tmpdir(), "v2-gaps-cli-out-"));
  const scenesDir = mkdtempSync(join(tmpdir(), "v2-gaps-cli-scenes-"));
  const badOutDir = mkdtempSync(join(tmpdir(), "v2-gaps-cli-bad-out-"));
  try {
    const okRun = spawnSync(process.execPath, [script, "--out", outDir], { encoding: "utf8", cwd: ROOT });
    assert.ok(!okRun.error, okRun.error ? String(okRun.error) : "");
    assert.equal(okRun.status, 0, okRun.stderr);
    assert.deepEqual(readFileSync(join(outDir, "drum.html")), readFileSync(join(ROOT, "s", "drum.html")));

    writeFileSync(join(scenesDir, "broken.scene.mjs"), "export const notDefault = 1;\n");
    const badRun = spawnSync(process.execPath, [script, "--scenes", scenesDir, "--out", badOutDir], { encoding: "utf8", cwd: ROOT });
    assert.ok(!badRun.error, badRun.error ? String(badRun.error) : "");
    assert.equal(badRun.status, 1, badRun.stderr);
    assert.ok(badRun.stderr.includes("[build-v2] broken: scene file has no default export"));
    assert.ok(badRun.stderr.includes("scene file has no default export"));
  } finally {
    remove(outDir);
    remove(scenesDir);
    remove(badOutDir);
  }
});

test("a: without fileId, validateScene defaults the label and the file-name check to scene.id", () => {
  // Default fileId = scene.id: the unmodified drum scene validates with no fileId at all
  // (the id/file-name check compares scene.id with itself) ...
  const v = validateScene(clone(), { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, root: ROOT });
  assert.equal(v.claim.id, "C02-001-R9-01");
  // ... and a later failure is labelled with the scene's own id, not "?".
  const scene = clone();
  delete scene.title;
  assertExactBuildError(
    () => validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, root: ROOT }),
    "[build-v2] drum: missing field title",
    "drum",
  );
});
