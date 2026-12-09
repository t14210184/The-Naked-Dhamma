import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildAll, DEFAULT_ROOT } from "../../../scripts/build-v2.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const DRUM_CSS_LINK = '<link rel="stylesheet" href="../assets/v2/drum/drum.css">';
const RAFT_CSS_LINK = '<link rel="stylesheet" href="../assets/v2/raft/raft.css">';

// Fresh scenesDir (and outDir) on every call: ESM caches modules by URL, so a reused
// path would hand buildAll the previously imported scene instead of this mutation.
// Only the drum scene is written into scenesDir, and nothing is written to the repo.
async function buildDrum(mutate) {
  const scenesDir = mkdtempSync(join(tmpdir(), "v2-styles-scenes-"));
  const outDir = mkdtempSync(join(tmpdir(), "v2-styles-out-"));
  const scene = structuredClone(drumScene);
  mutate(scene);
  writeFileSync(join(scenesDir, "drum.scene.mjs"), `export default ${JSON.stringify(scene)};\n`);
  await buildAll({ root: DEFAULT_ROOT, scenesDir, outDir, log: () => {} });
  return readFileSync(join(outDir, "drum.html"), "utf8");
}

test("a styles entry that does not exist under assets/v2/ rejects the build", async () => {
  await assert.rejects(
    buildDrum((scene) => {
      scene.styles = ["no-such-dir/none.css"];
    }),
    /styles entry no-such-dir\/none\.css not found under assets\/v2\//,
  );
});

test("a styles entry is linked as a stylesheet after the scene's own stylesheet", async () => {
  const html = await buildDrum((scene) => {
    scene.styles = ["raft/raft.css"];
  });
  const drumIndex = html.indexOf(DRUM_CSS_LINK);
  const raftIndex = html.indexOf(RAFT_CSS_LINK);
  assert.notEqual(drumIndex, -1, "the scene's own stylesheet link is present");
  assert.notEqual(raftIndex, -1, "the styles stylesheet link is present");
  assert.ok(raftIndex > drumIndex, "the styles stylesheet appears after the scene's own stylesheet");
});

test("without a styles field, no extra stylesheet is linked", async () => {
  const html = await buildDrum((scene) => {
    delete scene.styles;
  });
  // Control: the page really was built and its own stylesheet really is linked,
  // so the absence below cannot pass vacuously on an empty or css-free page.
  assert.notEqual(html.indexOf(DRUM_CSS_LINK), -1, "control: the scene's own stylesheet link is present");
  assert.ok(!html.includes(RAFT_CSS_LINK), "no raft stylesheet link");
  assert.ok(!html.includes("../assets/v2/raft/raft.css"), "no raft stylesheet href anywhere in the page");
});
