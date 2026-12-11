import test from "node:test";
import assert from "node:assert/strict";
import { validateScene, renderScene, loadRegistry, DEFAULT_ROOT } from "../../../scripts/build-v2.mjs";
import drum from "../../../content/scenes/drum.scene.mjs";

const reg = await loadRegistry(DEFAULT_ROOT);
const opts = { claims: reg.claims, evidence: reg.evidence, root: DEFAULT_ROOT, fileId: "drum" };

test("extra keys, related:[] and a missing quotes list are allowed; claimQuotes are checked literally", () => {
  const s = structuredClone(drum);
  s.related = []; s.extras = { anything: 1 }; delete s.quotes; delete s.lines;
  s.claimQuotes = [{ field: "differences", snippet: "這些版本特有細節不能合併為共有。" }];
  const v = validateScene(s, opts);
  const html = renderScene(s, v, { root: DEFAULT_ROOT });
  assert.ok(html.includes("這些版本特有細節不能合併為共有。"));
  s.claimQuotes = [{ field: "differences", snippet: "登錄裡沒有的句子" }];
  assert.throws(() => validateScene(s, opts), /not in the registry text/);
  s.claimQuotes = [{ field: "shortReading", snippet: "x" }];
  assert.throws(() => validateScene(s, opts), /not allowed/);
});

test("labels vocabulary is open (示意模型, 現代改編, 藝術重建, 原典短引 all accepted)", () => {
  const s = structuredClone(drum);
  s.labels = ["示意模型", "現代改編", "藝術重建", "原典短引"];
  assert.doesNotThrow(() => validateScene(s, opts));
});
