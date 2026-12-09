import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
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
  // nothing is skipped silently: the only skipped scenes are the ones marked draft, each named
  const draftIds = [];
  for (const f of discoverScenes(join(ROOT, "content/scenes"))) {
    const m = await import(pathToFileURL(f.file).href);
    if (m.default.draft === true) draftIds.push(f.id);
  }
  const tail = logs.at(-1);
  assert.ok(tail.includes(`${draftIds.length} skipped`), tail);
  for (const id of draftIds) {
    assert.ok(tail.includes(id), `draft ${id} named in the build log`);
    assert.ok(!readdirSync(a).includes(`${id}.html`), `draft ${id} is not written`);
    assert.ok(!existsSync(join(ROOT, "s", `${id}.html`)), `draft ${id} has no committed page`);
  }
});

test("a draft scene is validated and scanned like a published one, but not written or linked", async () => {
  const dir = mkdtempSync(join(tmpdir(), "v2d-")), out = mkdtempSync(join(tmpdir(), "v2do-"));
  const pub = clone(); pub.related = ["drumdraft"];
  const noArt = (s) => { s.staticFrames = s.staticFrames.map(({ art, ...f }) => f); return s; }; // a draft has no assets/v2/<id>/ art yet
  const dr = noArt(clone()); dr.id = "drumdraft"; dr.draft = true;
  writeFileSync(join(dir, "drum.scene.mjs"), `export default ${JSON.stringify(pub)};\n`);
  writeFileSync(join(dir, "drumdraft.scene.mjs"), `export default ${JSON.stringify(dr)};\n`);
  const logs = [];
  await buildAll({ root: ROOT, scenesDir: dir, outDir: out, log: (m) => logs.push(m) });
  assert.deepEqual(readdirSync(out), ["drum.html"]);
  assert.ok(!readFileSync(join(out, "drum.html"), "utf8").includes("drumdraft.html"), "no link to a draft");
  assert.ok(logs.at(-1).includes("1 skipped (draft: drumdraft)"));
  // a draft with an ineligible claim still fails the build
  const bad = noArt(clone()); bad.id = "drumdraft"; bad.draft = true; bad.claim = "NO-SUCH-CLAIM";
  const dirbad = mkdtempSync(join(tmpdir(), "v2dbad-")); // fresh path: ESM caches a module by URL
  writeFileSync(join(dirbad, "drum.scene.mjs"), `export default ${JSON.stringify(pub)};\n`);
  writeFileSync(join(dirbad, "drumdraft.scene.mjs"), `export default ${JSON.stringify(bad)};\n`);
  await assert.rejects(buildAll({ root: ROOT, scenesDir: dirbad, outDir: mkdtempSync(join(tmpdir(), "v2dx-")), log: () => {} }), /not found in registry/);
  // draft must be a boolean
  const odd = noArt(clone()); odd.id = "drumdraft"; odd.draft = "yes";
  const dirodd = mkdtempSync(join(tmpdir(), "v2dodd-")); // fresh path: ESM caches a module by URL
  writeFileSync(join(dirodd, "drum.scene.mjs"), `export default ${JSON.stringify(pub)};\n`);
  writeFileSync(join(dirodd, "drumdraft.scene.mjs"), `export default ${JSON.stringify(odd)};\n`);
  await assert.rejects(buildAll({ root: ROOT, scenesDir: dirodd, outDir: mkdtempSync(join(tmpdir(), "v2dy-")), log: () => {} }), /draft must be true or false/);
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

test("a quote written as { claim, field, witnesses } is held to the claim, its field and the shown witnesses", async () => {
  const q = { claim: "C02-001-R9-01", field: "differences", witnesses: ["E05-SN20.7", "E05-SA1258"], snippet: "這些版本特有細節不能合併為共有。", line: "both" };
  await buildMutant((s) => { s.quotes.push({ ...q }); }); // control: the form is accepted
  await assert.rejects(buildMutant((s) => { s.quotes.push({ ...q, claim: "C00-011-R9-01" }); }), /not the scene claim/);
  await assert.rejects(buildMutant((s) => { s.quotes.push({ ...q, witnesses: ["E05-SN20.7", "E00-MN22"] }); }), /witness E00-MN22 not shown/);
  await assert.rejects(buildMutant((s) => { s.quotes.push({ ...q, witnesses: [] }); }), /must name its witnesses/);
  await assert.rejects(buildMutant((s) => { s.quotes.push({ ...q, snippet: "不在登錄裡的一句話" }); }), /registry/);
  await assert.rejects(buildMutant((s) => { s.quotes.push({ ...q, field: "labPresentation" }); }), /not allowed on page/);
});

test("product vocabulary (score, badge, timer...) in a scene is refused at build time", async () => {
  for (const w of ["分數", "計時", "徽章", "排行"]) await assert.rejects(buildMutant((s) => { s.closing.saw += w; }), /forbidden term/, w);
});

test("an empty scenes directory is an error, not a silent success", async () => {
  const dir = mkdtempSync(join(tmpdir(), "v2e-"));
  await assert.rejects(buildAll({ root: ROOT, scenesDir: dir, outDir: dir, log: () => {} }), /no scenes found/);
});

test("static registry-summary quotes name their registry field in the same footer", async () => {
  const { quoteHtml } = await import("../../../scripts/build-v2.mjs");
  const w = [{ id: "E-X", title: "標題", locator: "SN 1:1" }];
  const html = quoteHtml({ witness: "E-X", field: "support", snippet: "摘要" }, w);
  assert.match(html, /<blockquote class="reg" data-kind="summary"><p>摘要<\/p><footer>[^<]*登錄摘要[^<]*｜證據 E-X｜登錄欄位：support｜出處：標題｜SN 1:1<\/footer><\/blockquote>/);
  const claimHtml = quoteHtml({ witness: "claim", field: "differences", snippet: "差異" }, w, "C-TEST-1");
  assert.match(claimHtml, /<blockquote class="reg" data-kind="summary"><p>差異<\/p><footer>[^<]*登錄摘要[^<]*｜命題 C-TEST-1｜登錄欄位：differences｜出處：命題說明（登錄）<\/footer><\/blockquote>/);
  assert.ok(claimHtml.includes("登錄欄位：differences｜出處：命題說明（登錄）"));
  const locHtml = quoteHtml({ witness: "E-X", field: "locator", snippet: "1:1" }, w);
  assert.ok(locHtml.includes('data-kind="locator"'), "locator snippets stay citations");
  assert.match(locHtml, /data-kind="locator">段落定位：1:1｜標題｜證據 E-X<\/p>/);
  assert.ok(!locHtml.includes("<blockquote"), "locator is not a blockquote");
});

test("negative: a claim quote without claimId never renders 命題 undefined", async () => {
  const { quoteHtml } = await import("../../../scripts/build-v2.mjs");
  const w = [{ id: "E-X", title: "標題", locator: "SN 1:1" }];
  const html = quoteHtml({ witness: "claim", field: "differences", snippet: "差異" }, w);
  assert.ok(!html.includes("命題 undefined"), "missing claimId must not render 命題 undefined");
  assert.ok(!html.includes("命題 "), "missing claimId omits the 命題 segment entirely");
  assert.ok(html.includes("登錄欄位：differences｜出處：命題說明（登錄）"), "field + source wording still present without claimId");
});

test("sources card: a witnessInfo erratum title is shown alongside the registry title (X-1)", () => {
  const w = reg.evidence.find((e) => e.id === "E05-SN20.7");
  const overrideTitle = "《勘誤後的標題》卷25（登錄書目作卷24，依X-1勘誤）";
  const scene = clone();
  scene.witnessInfo = { [w.id]: { title: overrideTitle } };
  const out = renderScene(scene, ok(scene), { root: ROOT, scenesBuilt: ["drum"] });
  assert.ok(out.includes(overrideTitle), "erratum title shown");
  assert.ok(out.includes(w.title), "registry title still shown");
  assert.ok(out.includes(`<dt>登錄書目</dt><dd>${w.title}</dd>`), "registry title kept in its own 登錄書目 row");
  const cardStart = out.indexOf(`data-source-id="${w.id}"`);
  const card = out.slice(cardStart, out.indexOf("</article>", cardStart));
  assert.ok(card.includes(`<h3>${overrideTitle}</h3>`), "sources card heading is the erratum title");
  assert.ok(card.includes(`<dt>登錄書目</dt><dd>${w.title}</dd>`), "登錄書目 row is inside the same card");
  assert.ok(card.includes(`<dl><dt>登錄書目</dt><dd>${w.title}</dd><dt>定位</dt>`), "登錄書目 row is the first row of the dl");
});

test("sources card: a witnessInfo title without 登錄書目作 is refused by renderScene", () => {
  const scene = clone();
  scene.witnessInfo = { "E05-SN20.7": { title: "未經勘誤宣告的覆蓋標題" } };
  assert.throws(() => renderScene(scene, ok(scene), { root: ROOT, scenesBuilt: ["drum"] }), /登錄書目作/);
});

test("sources card: without witnessInfo the registry title is shown with no 登錄書目 row (old behaviour)", () => {
  const scene = clone();
  delete scene.witnessInfo;
  const v = ok(scene);
  const out = renderScene(scene, v, { root: ROOT, scenesBuilt: ["drum"] });
  for (const w of v.witnesses) {
    const cardStart = out.indexOf(`data-source-id="${w.id}"`);
    const card = out.slice(cardStart, out.indexOf("</article>", cardStart));
    assert.ok(card.includes(`<h3>${w.title}</h3>`), `${w.id} heading is the registry title`);
    assert.ok(card.includes(`<dl><dt>定位</dt><dd class="loc">${w.locator}</dd><dt>經文支持</dt><dd>${w.support}</dd><dt>與另一本的關係</dt><dd>${w.independence}</dd></dl>`), `${w.id} dl is the old registry-only dl`);
    assert.ok(!card.includes("<dt>登錄書目</dt>"), `${w.id} has no 登錄書目 row`);
  }
  assert.ok(!out.includes("<dt>登錄書目</dt>"), "no 登錄書目 row anywhere without an erratum override");
  // equal-to-registry witnessInfo titles are not overrides: no row, no throw
  const equal = clone();
  const w0 = reg.evidence.find((e) => e.id === "E05-SN20.7");
  equal.witnessInfo = { [w0.id]: { title: w0.title } };
  const equalOut = renderScene(equal, ok(equal), { root: ROOT, scenesBuilt: ["drum"] });
  assert.ok(!equalOut.includes("<dt>登錄書目</dt>"), "a witnessInfo title equal to the registry title adds no row");
});
