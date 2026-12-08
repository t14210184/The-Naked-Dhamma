import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateScene, renderScene, buildAll, loadRegistry, checkMerged, scanForbidden, discoverScenes, DEFAULT_ROOT, FORBIDDEN_TERMS } from "../../../scripts/build-v2.mjs";
import drumScene from "../../../content/scenes/drum.scene.mjs";

const ROOT = DEFAULT_ROOT;
const reg = await loadRegistry(ROOT);
const clone = () => structuredClone(drumScene);
const ok = (scene, over = {}) => validateScene(scene, { claims: reg.claims, evidence: reg.evidence, root: ROOT, fileId: scene.id, ...over });
const rejects = (mut, re, over) => { const s = clone(); mut(s); assert.throws(() => ok(s, over), re); };

test("the real drum scene validates and uses registry CORE data", () => {
  const v = ok(clone());
  assert.equal(v.claim.id, "C02-001-R9-01");
  assert.deepEqual(v.witnesses.map((w) => w.id), ["E05-SN20.7", "E05-SA1258"]);
});

test("N-01: binding the hide line to the SN 20.7 witness is refused", () => {
  rejects((s) => { s.lines.find((l) => l.id === "hide").witness = "E05-SN20.7"; }, /same witness|does not mention/);
});
test("N-01b: a line bound to the wrong witness (material not in its text) is refused even if not duplicated", () => {
  rejects((s) => { const [a, b] = s.lines; a.witness = "E05-SA1258"; b.witness = "E05-SN20.7"; }, /does not mention/);
});

test("quote snippet that is not in the registry field is refused", () => {
  rejects((s) => { s.quotes[0].snippet = "1.2–1.5 敘述鼓與木楔，並說出了新的細節"; }, /not in the registry text/);
  rejects((s) => { s.quotes[1].field = "limitations"; }, /not in the registry text/);
});

test("quote from a registry field that is not allowed on the page is refused", () => {
  rejects((s) => { s.quotes.push({ witness: "E05-SN20.7", field: "shortReading", snippet: "x", line: "peg" }); }, /field not allowed/);
  rejects((s) => { s.quotes.push({ witness: "claim", field: "labPresentation", snippet: "x" }); }, /field not allowed/);
});

test("N-02/N-03: names that are not in the allowed registry fields are refused anywhere in the scene text", () => {
  for (const term of FORBIDDEN_TERMS) {
    rejects((s) => { s.closing.limits += `（${term}）`; }, /forbidden term/);
    rejects((s) => { s.staticFrames[0].caption += term; }, /forbidden term/);
    rejects((s) => { s.closing.sawByLine.hide += term; }, /forbidden term/);
    rejects((s) => { s.labels.push(term); }, /forbidden term/);
  }
});

test("N-04: a claim that is not CORE is refused", () => {
  const claims = reg.claims.map((c) => (c.id === "C02-001-R9-01" ? { ...c, scopeStatus: "EXCLUDED" } : c));
  assert.throws(() => ok(clone(), { claims }), /expected CORE/);
  const missing = reg.claims.filter((c) => c.id !== "C02-001-R9-01");
  assert.throws(() => ok(clone(), { claims: missing }), /not found in registry/);
});

test("a witness that is not CORE, or does not support the claim, or is not in claim.witnessIds is refused", () => {
  const evidence = reg.evidence.map((e) => (e.id === "E05-SA1258" ? { ...e, scopeStatus: "EXCLUDED" } : e));
  assert.throws(() => ok(clone(), { evidence }), /expected CORE/);
  const evidence2 = reg.evidence.map((e) => (e.id === "E05-SA1258" ? { ...e, supportedClaimIds: [] } : e));
  assert.throws(() => ok(clone(), { evidence: evidence2 }), /supportedClaimIds/);
  rejects((s) => { s.witnessesShown.push("E00-AN3.100"); }, /not in claim.witnessIds/);
  rejects((s) => { s.witnessesShown = ["E05-NOPE"]; }, /not in claim.witnessIds/);
});

test("N-05: text that turns the two repair lines into one event is refused", () => {
  for (const bad of ["先用木楔，後來改纏牛皮。", "鼓先補了木楔，然後再換成牛皮。", "木楔和牛皮是同一件事。", "木楔，接著牛皮。"]) {
    assert.throws(() => checkMerged(bad, "t"), /one event|same event/, bad);
    rejects((s) => { s.closing.limits += bad; }, /one event|same event/);
  }
  for (const fine of ["木楔線和牛皮線出自兩本不同的經，細節不同。", "不表示它們記的是同一件事。", "這是另一個版本的細節，不是同一次事件的下一步。"]) assert.doesNotThrow(() => checkMerged(fine, "t"), fine);
});

test("scene structure errors: id/file mismatch, missing fields, missing art, bad frames", () => {
  assert.throws(() => ok(clone(), { fileId: "other" }), /does not match its file name/);
  rejects((s) => { delete s.closing; }, /missing field closing/);
  rejects((s) => { s.staticFrames[0].art = "nope.svg"; }, /not found under assets\/v2\/drum/);
  rejects((s) => { s.staticFrames[0].art = "../../../package.json"; }, /not found/);
  rejects((s) => { s.invite = { cracked: "x" }; }, /invite/);
  rejects((s) => { s.quotes.push({ witness: "claim", field: "story", snippet: "古時有人有一面鼓", line: "nope" }); }, /unknown line/);
});

const html = renderScene(clone(), ok(clone()), { root: ROOT, scenesBuilt: ["drum"] });

test("the static page is complete without JavaScript", () => {
  const { claim } = ok(clone());
  assert.ok(html.includes(drumScene.invite.intact), "invite");
  assert.ok(html.includes("現代改編／示意"), "modern-design label");
  for (const f of [claim.statement, ...claim.story.split("\n"), ...claim.differences.split("\n"), ...claim.limitations.split("\n")]) assert.ok(html.includes(f), `registry text missing: ${f.slice(0, 20)}`);
  assert.equal((html.match(/<li class="frame">/g) || []).length, 4, "four labeled storyboard frames");
  assert.equal((html.match(/<svg class="drum-art static-art"/g) || []).length, 4);
  for (const id of ["E05-SN20.7", "E05-SA1258"]) {
    const w = reg.evidence.find((e) => e.id === id);
    assert.ok(html.includes(`data-source-id="${id}"`));
    assert.ok(html.includes(w.locator) && html.includes(w.url) && html.includes(w.title) && html.includes(w.support));
  }
  assert.ok(html.includes("SN 20.7:1.1–2.5") && html.includes("T02 no. 99, 345b01–23"));
  for (const col of ["你看到的", "經文說的", "模型的限制"]) assert.ok(html.includes(`<h3>${col}</h3>`), col);
  assert.ok(html.includes("木楔線的聲音沒有變——巴利本沒有說聲音，只說原來的木板全不見了。"));
  assert.ok(html.includes('href="../history.html#drum"') && html.includes('href="../history-research.html#drum-parallels"'), "legacy anchors");
  assert.ok(html.includes('<section data-stage="drum"') && html.includes('src="../runtime/boot.mjs"'));
  assert.ok(readFileSync(join(ROOT, "s/drum.html"), "utf8").includes('rel="stylesheet" href="../assets/v2/drum/drum.css"'), "scene css linked");
});

test("generated page has no forbidden names or product vocabulary, and no external script/network", () => {
  scanForbidden(html, "html");
  assert.ok(!/<script[^>]+src="https?:/.test(html));
  assert.ok(!/<link[^>]+href="https?:/.test(html));
  assert.ok(!/(fetch\(|XMLHttpRequest|sendBeacon)/.test(html));
});

test("peg and hide lines each show only their own witness quotes", () => {
  const peg = html.slice(html.indexOf('data-line="peg"'), html.indexOf('data-line="hide"'));
  const hide = html.slice(html.indexOf('data-line="hide"'), html.indexOf("</div>", html.indexOf('data-line="hide"')));
  assert.ok(peg.includes("木楔") && !peg.includes("牛皮") && peg.includes("SN 20.7"));
  assert.ok(hide.includes("牛皮") && !hide.includes("木楔") && hide.includes("T02 no. 99"));
});

test("determinism: building twice gives byte-identical files, equal to the committed s/drum.html", async () => {
  const a = mkdtempSync(join(tmpdir(), "v2a-")), b = mkdtempSync(join(tmpdir(), "v2b-"));
  const logs = [];
  await buildAll({ root: ROOT, outDir: a, log: (m) => logs.push(m) });
  await buildAll({ root: ROOT, outDir: b, log: () => {} });
  assert.deepEqual(readdirSync(a), readdirSync(b));
  for (const f of readdirSync(a)) {
    assert.deepEqual(readFileSync(join(a, f)), readFileSync(join(b, f)), f);
    assert.deepEqual(readFileSync(join(a, f)), readFileSync(join(ROOT, "s", f)), `${f} differs from the committed output: run node scripts/build-v2.mjs`);
  }
  assert.ok(logs.some((l) => /built drum\.html/.test(l)), "logs every scene it builds");
  assert.ok(logs.at(-1).includes("0 skipped"));
});

test("every scene file in content/scenes builds (builder B's scene is picked up automatically)", () => {
  const found = discoverScenes(join(ROOT, "content/scenes"));
  assert.ok(found.length >= 1);
  assert.ok(found.some((f) => f.id === "drum"));
});

async function buildMutant(mut) {
  const dir = mkdtempSync(join(tmpdir(), "v2m-")), out = mkdtempSync(join(tmpdir(), "v2o-"));
  const s = clone(); mut(s);
  writeFileSync(join(dir, "drum.scene.mjs"), `export default ${JSON.stringify(s)};\n`);
  return buildAll({ root: ROOT, scenesDir: dir, outDir: out, log: () => {} });
}

test("buildAll fails (no output) on each negative mutation of the scene file", async () => {
  await assert.rejects(buildMutant((s) => { s.lines.find((l) => l.id === "hide").witness = "E05-SN20.7"; }), /witness/);
  await assert.rejects(buildMutant((s) => { s.quotes[0].snippet = "不在登錄裡的一句話"; }), /registry/);
  await assert.rejects(buildMutant((s) => { s.closing.limits += "鼓士"; }), /forbidden/);
  await assert.rejects(buildMutant((s) => { s.closing.limits += "先用木楔，後來改纏牛皮。"; }), /one event/);
  await assert.rejects(buildMutant((s) => { s.claim = "C00-011-R9-01"; }), /witness/);
  await buildMutant(() => {}); // control: unmutated copy builds
});

test("product vocabulary (score, badge, timer...) in a scene is refused at build time", async () => {
  for (const w of ["分數", "計時", "徽章", "排行"]) await assert.rejects(buildMutant((s) => { s.closing.saw += w; }), /forbidden term/, w);
});

test("an empty scenes directory is an error, not a silent success", async () => {
  const dir = mkdtempSync(join(tmpdir(), "v2e-"));
  await assert.rejects(buildAll({ root: ROOT, scenesDir: dir, outDir: dir, log: () => {} }), /no scenes found/);
});
