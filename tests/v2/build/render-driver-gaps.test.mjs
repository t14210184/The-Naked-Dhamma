import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BuildError, DEFAULT_ROOT, buildAll, renderScene, validateScene } from "../../../scripts/build-v2.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const cloneScene = () => structuredClone(drumScene);

function assertExactBuildError(fn, expectedSceneId, expectedMessage) {
  assert.throws(fn, (err) => {
    assert.ok(
      err instanceof BuildError,
      `expected BuildError, got ${err && err.constructor ? err.constructor.name : typeof err}: ${err && err.message}`,
    );
    assert.equal(err.sceneId, expectedSceneId);
    assert.equal(err.message, expectedMessage);
    return true;
  });
}

async function assertRejectsWithExactMessage(promise, expectedMessage) {
  await assert.rejects(promise, (err) => {
    assert.ok(err instanceof Error, `expected an Error, got ${typeof err}: ${err && err.message}`);
    assert.equal(err.message, expectedMessage);
    return true;
  });
}

function freshScenesDir(prefix) {
  return mkdtempSync(join(tmpdir(), prefix));
}

test('a: an id starting with a digit is refused as a bad id', () => {
  const scene = cloneScene();
  scene.id = "1drum";
  assertExactBuildError(
    () => validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, fileId: "1drum" }),
    "1drum",
    "[build-v2] 1drum: bad id 1drum",
  );
});

test("b: a repair line without a label is refused", () => {
  const scene = cloneScene();
  delete scene.lines[0].label;
  const thatLine = scene.lines[0];
  assertExactBuildError(
    () => validateScene(scene, { claims: R9_CORE_CLAIMS, evidence: R9_CORE_EVIDENCE, fileId: "drum" }),
    "drum",
    "[build-v2] drum: line needs id, label, witness, material: " + JSON.stringify(thatLine),
  );
});

test("c: a frame's art may not escape assets/v2/<id>/", () => {
  const tmpRoot = mkdtempSync(join(tmpdir(), "v2art-"));
  mkdirSync(join(tmpRoot, "assets/v2/drumx"), { recursive: true });
  mkdirSync(join(tmpRoot, "assets/v2/drum"), { recursive: true });
  writeFileSync(join(tmpRoot, "assets/v2/drumx/a.svg"), "<svg></svg>");

  const scene = cloneScene();
  for (const frame of scene.staticFrames) delete frame.art;
  scene.staticFrames[0].art = "../drumx/a.svg";

  assertExactBuildError(
    () =>
      validateScene(scene, {
        claims: R9_CORE_CLAIMS,
        evidence: R9_CORE_EVIDENCE,
        root: tmpRoot,
        fileId: "drum",
      }),
    "drum",
    "[build-v2] drum: staticFrames art ../drumx/a.svg not found under assets/v2/drum/",
  );

  // Control: the same art placed under assets/v2/drum/ itself validates.
  writeFileSync(join(tmpRoot, "assets/v2/drum/a.svg"), "<svg></svg>");
  scene.staticFrames[0].art = "a.svg";
  const validated = validateScene(scene, {
    claims: R9_CORE_CLAIMS,
    evidence: R9_CORE_EVIDENCE,
    root: tmpRoot,
    fileId: "drum",
  });
  assert.equal(validated.claim.id, "C02-001-R9-01");
});

test('d: renderScene escapes " and & in the title', () => {
  const scene = cloneScene();
  const validated = validateScene(scene, {
    claims: R9_CORE_CLAIMS,
    evidence: R9_CORE_EVIDENCE,
    fileId: "drum",
  });
  scene.title = 'A "B" & C';
  const html = renderScene(scene, validated, { related: [], scenesBuilt: [], cssLinks: [] });
  assert.ok(
    html.includes("<title>A &quot;B&quot; &amp; C｜R11 重建原型</title>"),
    "title element must contain the escaped title exactly",
  );
  assert.ok(!html.includes('A "B"'), "the raw double-quoted title must not appear");
});

test("e: the embedded JSON is safe inside a script element", () => {
  const scene = cloneScene();
  const validated = validateScene(scene, {
    claims: R9_CORE_CLAIMS,
    evidence: R9_CORE_EVIDENCE,
    fileId: "drum",
  });
  const originalTitle = "x</script>y\u2028z\u2029w";
  scene.title = originalTitle;
  const html = renderScene(scene, validated, { related: [], scenesBuilt: [], cssLinks: [] });

  const marker = '<script type="application/json" id="nd-scene">';
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, "embedded JSON script element must be present");
  const textStart = start + marker.length;
  const end = html.indexOf("</script>", textStart);
  assert.notEqual(end, -1, "closing script tag after the embedded JSON must be present");
  const embedded = html.slice(textStart, end);

  assert.ok(embedded.includes("\\u003c/script>y"), "embedded JSON must escape < as \\u003c");
  assert.ok(embedded.includes("\\u2028"), "embedded JSON must escape U+2028 as \\u2028");
  assert.ok(embedded.includes("\\u2029"), "embedded JSON must escape U+2029 as \\u2029");
  assert.ok(!embedded.includes("<"), "embedded JSON must contain no raw <");
  assert.ok(!embedded.includes("\u2028"), "embedded JSON must contain no raw U+2028");
  assert.ok(!embedded.includes("\u2029"), "embedded JSON must contain no raw U+2029");

  const parsed = JSON.parse(embedded);
  assert.equal(parsed.title, originalTitle);
});

test("f: buildAll scans the rendered html with the default forbidden terms", async () => {
  const registry = {
    claims: structuredClone(R9_CORE_CLAIMS),
    evidence: structuredClone(R9_CORE_EVIDENCE),
  };
  registry.claims.find((c) => c.id === "C02-001-R9-01").statement += "四十里";
  assert.ok(
    !R9_CORE_CLAIMS.find((c) => c.id === "C02-001-R9-01").statement.includes("四十里"),
    "the original registry must not be mutated",
  );

  const scenesDir = freshScenesDir("v2f-");
  const outDir = freshScenesDir("v2fo-");
  const scene = cloneScene();
  writeFileSync(join(scenesDir, "drum.scene.mjs"), `export default ${JSON.stringify(scene)};\n`);

  await assertRejectsWithExactMessage(
    buildAll({ scenesDir, outDir, log: () => {}, registry }),
    "forbidden term 「四十里」 in drum.html",
  );
});

test("g: buildAll scans the rendered html with the product forbidden terms", async () => {
  const registry = {
    claims: structuredClone(R9_CORE_CLAIMS),
    evidence: structuredClone(R9_CORE_EVIDENCE),
  };
  registry.claims.find((c) => c.id === "C02-001-R9-01").statement += "分數";
  assert.ok(
    !R9_CORE_CLAIMS.find((c) => c.id === "C02-001-R9-01").statement.includes("分數"),
    "the original registry must not be mutated",
  );

  const scenesDir = freshScenesDir("v2g-");
  const outDir = freshScenesDir("v2go-");
  const scene = cloneScene();
  writeFileSync(join(scenesDir, "drum.scene.mjs"), `export default ${JSON.stringify(scene)};\n`);

  await assertRejectsWithExactMessage(
    buildAll({ scenesDir, outDir, log: () => {}, registry }),
    "forbidden term 「分數」 in drum.html (product)",
  );
});

test("h: draft sources get the product scan too", async () => {
  const scenesDir = freshScenesDir("v2h-");
  const outDir = freshScenesDir("v2ho-");
  const scene = cloneScene();
  scene.draft = true;
  writeFileSync(
    join(scenesDir, "drum.scene.mjs"),
    "// 排行\n" + `export default ${JSON.stringify(scene)};\n`,
  );

  await assert.rejects(buildAll({ scenesDir, outDir, log: () => {} }), (err) => {
    assert.ok(err instanceof Error, `expected an Error, got ${typeof err}: ${err && err.message}`);
    assert.ok(
      err.message.startsWith("forbidden term 「排行」 in "),
      `expected message to start with the product-term prefix, got: ${err.message}`,
    );
    assert.ok(
      err.message.endsWith(" (product)"),
      `expected message to end with " (product)", got: ${err.message}`,
    );
    return true;
  });

  // Control: the same draft scene without the comment line builds.
  const controlScenesDir = freshScenesDir("v2hc-");
  const controlOutDir = freshScenesDir("v2hco-");
  const controlScene = cloneScene();
  controlScene.draft = true;
  writeFileSync(
    join(controlScenesDir, "drum.scene.mjs"),
    `export default ${JSON.stringify(controlScene)};\n`,
  );
  const built = await buildAll({ scenesDir: controlScenesDir, outDir: controlOutDir, log: () => {} });
  assert.deepEqual(built, []);
});

test("i: the scanned count is one scene file plus the drum stage files", async () => {
  const stagesDir = join(DEFAULT_ROOT, "runtime/stages");
  const count = readdirSync(stagesDir).filter(
    (name) => name === "drum.mjs" || (name.startsWith("drum.") && name.endsWith(".mjs")),
  ).length;
  assert.ok(count >= 2, `expected at least 2 drum stage files, got ${count}`);

  const scenesDir = freshScenesDir("v2i-");
  const outDir = freshScenesDir("v2io-");
  const scene = cloneScene();
  writeFileSync(join(scenesDir, "drum.scene.mjs"), `export default ${JSON.stringify(scene)};\n`);

  const built = await buildAll({ scenesDir, outDir, log: () => {} });
  const entry = built.find((e) => e.id === "drum");
  assert.ok(entry, "expected a built entry for drum");
  assert.equal(entry.scanned, 1 + count);
});
