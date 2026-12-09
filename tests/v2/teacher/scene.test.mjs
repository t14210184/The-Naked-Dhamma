import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/teacher.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C03-001-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E06-MN47", "E06-MA186"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "teacher");
  assert.equal(scene.title, "調查老師");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "觀察");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.labels.includes("調查筆記"));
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

test("negative: a quote bound to the WRONG witness fails (snippets do not cross witnesses)", () => {
  // The two witnesses word the same steps differently; no snippet may be swapped between them.
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    const otherValue = evidence(other)[q.field];
    assert.equal(typeof otherValue, "string");
    assert.ok(!otherValue.includes(q.snippet), `${q.snippet} also occurs in ${other}.${q.field} -- binding would be ambiguous`);
  }
  // A fabricated swapped binding must be rejected by the literal-substring check.
  const mn = scene.quotes.find((q) => q.witness === "E06-MN47");
  const ma = scene.quotes.find((q) => q.witness === "E06-MA186");
  assert.ok(!evidence("E06-MA186")[mn.field].includes(mn.snippet), "MN snippet bound to MA186 must fail");
  assert.ok(!evidence("E06-MN47")[ma.field].includes(ma.snippet), "MA snippet bound to MN47 must fail");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("查驗", "調查");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "金錢", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "獎勵", "解鎖", "福報"];
test("modern adaptation text has no points, badges, timers, rewards or locked sources", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "記滿三段就得徽章，分數還會解鎖";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

// Wording that would claim the notebook proves an inner state (registry limitations forbid this).
const VERDICT = /(證明|證實|確認).{0,10}(內心|清淨|覺悟|解脫|無過失)|(內心|清淨|覺悟|解脫).{0,10}(證明|證實)/;
test("modern adaptation text never claims the notebook proves an inner state", () => {
  for (const s of adaptationStrings()) assert.ok(!VERDICT.test(s), `verdict wording in: ${s}`);
  assert.ok(VERDICT.test("三段都清淨就證明內心清淨了"), "verdict scan is sensitive");
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "如來", "阿難", "舍衛", "王舍", "祇樹"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations, ...scene.witnessesShown.flatMap((id) => EVIDENCE_FIELDS.map((f) => typeof evidence(id)[f] === "string" ? evidence(id)[f] : ""))];
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "三段時間都清淨，就能證明他是正等覺者。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("經文登錄摘要見下方出處"));
});

test("quote captions name the claim, evidence id and field and carry the required mark", () => {
  for (const q of scene.quotes) {
    const cap = text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]);
    assert.ok(cap.startsWith("（登錄摘要，非經文逐字）"), cap);
    assert.ok(cap.includes(scene.claim) && cap.includes(q.witness) && cap.includes(q.field) && cap.includes(extras.witnessLabels[q.witness]), cap);
  }
});

test("s/teacher.html: nd-scene JSON and static text are the registry fields, verbatim", () => {
  const html = readFileSync(new URL("../../../s/teacher.html", import.meta.url), "utf8");
  const m = html.match(/<script type="application\/json" id="nd-scene">([\s\S]*?)<\/script>/);
  assert.ok(m, "nd-scene JSON present");
  const data = JSON.parse(m[1]);
  assert.equal(data.id, "teacher");
  assert.equal(data.claim.id, claim.id);
  assert.equal(data.claim.statement, claim.statement);
  assert.equal(data.claim.differences, claim.differences);
  assert.equal(data.claim.limitations, claim.limitations);
  assert.equal(data.closing.limits, claim.limitations);
  assert.equal(data.closing.saw, scene.closing.saw);
  assert.deepEqual(data.quotes, scene.quotes);
  for (const q of scene.quotes) assert.ok(html.includes(q.snippet), `html carries quote: ${q.snippet}`);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.equal(data.witnesses[id].title, e.title, id);
    assert.equal(data.witnesses[id].locator, e.locator, id);
    assert.equal(data.witnesses[id].support, e.support, id);
    assert.equal(data.witnesses[id].url, e.url, id);
    assert.ok(html.includes(`data-source-id="${id}"`), `source card for ${id}`);
    assert.ok(html.includes(e.title), `html carries title ${id}`);
  }
  // no-JS page shows the full story and sources without any script running
  assert.ok(html.includes(claim.story), "full story verbatim");
  assert.ok(html.includes(claim.differences), "differences verbatim");
  assert.ok(html.includes(claim.limitations), "limitations verbatim");
  assert.ok(html.includes('data-stage="teacher"'), "stage host");
  assert.ok(html.includes("（登錄摘要，非經文逐字）"), "required quote mark in static page");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label in static page");
});

test("scene has no executable parts besides the notebook formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
