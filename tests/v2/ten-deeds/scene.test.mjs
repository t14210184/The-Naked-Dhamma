import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/ten-deeds.scene.mjs";
import { COURSE_KEYS, GROUP_LABEL, GROUP_OF } from "../../../runtime/stages/ten-deeds.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-016-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E00-AN10.176", "E00-SA1039", "E00-MN41", "E00-SA1042"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "ten-deeds");
  assert.equal(scene.title, "十善業");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 4);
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
  assert.equal(seen.size, 4, "all four witnesses are quoted");
});

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown.filter((id) => id !== q.witness)) {
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
    }
  }
  const q = scene.quotes[0];
  assert.equal(q.witness, "E00-AN10.176");
  const altered = q.snippet.replace("牛糞", "牛便");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the ten course cards are verbatim registry rows, in registry order, bound to their own keys", () => {
  assert.ok(Array.isArray(claim.tenCourseRows), "claim carries tenCourseRows");
  assert.equal(claim.tenCourseRows.length, 10);
  assert.equal(extras.courses.length, 10);
  assert.deepEqual(extras.courses.map((c) => c.key), claim.tenCourseRows.map((r) => r.key));
  assert.deepEqual([...COURSE_KEYS], claim.tenCourseRows.map((r) => r.key));
  for (let i = 0; i < 10; i++) {
    const card = extras.courses[i];
    const row = claim.tenCourseRows[i];
    assert.equal(card.key, row.key, `row ${i} key`);
    assert.equal(card.group, row.group, `${row.key} group`);
    assert.equal(card.label, row.label, `${row.key} label`);
    assert.equal(card.unwholesome, row.unwholesome, `${row.key} unwholesome`);
    assert.equal(card.wholesome, row.wholesome, `${row.key} wholesome`);
    assert.equal(GROUP_LABEL[GROUP_OF[row.key]], row.group, `${row.key} tray matches the registry group`);
  }
  const counts = {};
  for (const r of claim.tenCourseRows) counts[r.group] = (counts[r.group] || 0) + 1;
  assert.deepEqual(counts, { "身": 3, "語": 4, "意": 3 });
});

test("negative: a course card bound to another row or with altered wording fails", () => {
  const first = extras.courses[0];
  const second = claim.tenCourseRows[1];
  assert.notEqual(first.wholesome, second.wholesome, "rows carry distinct wholesome text");
  assert.notEqual(first.wholesome, claim.tenCourseRows[1].wholesome, "swapped wholesome binding must not match the kill row");
  assert.notEqual(first.unwholesome, claim.tenCourseRows[9].unwholesome, "swapped unwholesome binding must not match the kill row");
  const alteredLabel = first.label.replace("殺", "傷");
  assert.notEqual(alteredLabel, first.label);
  assert.ok(!claim.tenCourseRows.some((r) => r.label === alteredLabel), "mutated label must not occur in the registry rows");
  const altered = first.wholesome.replace("遠離", "避開");
  assert.notEqual(altered, first.wholesome);
  assert.ok(!claim.tenCourseRows[0].wholesome.includes(altered), "altered wholesome must not occur in the kill row");
});

test("every quote and course caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-016-R9-01"), cite);
  }
  for (const field of ["label", "group", "unwholesome", "wholesome"]) {
    const cite = text.citeCourse(`tenCourseRows.${field}`);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C00-016-R9-01") && cite.includes(`tenCourseRows.${field}`), cite);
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

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "報酬", "清淨", "計量", "評分", "答對", "答錯", "獎勵"];
test("modern adaptation text has no merit numbers, rankings, money or scoring wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放好十張卡得到功德點，再按分數排名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry, and no tally", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C00-016"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) {
    for (const w of ["佛", "比丘", "世尊", "阿難", "淳陀", "婆羅門", "長者", "居士", "國王", "村", "舍衛", "祇樹"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
    assert.ok(!/\d+\s*\/\s*\d+/.test(s), `tally wording in: ${s}`);
  }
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
  const invented = "把卡放到對的托盤就能得到好處。";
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

test("no-JS page s/ten-deeds.html shows the full story, both apparatus fields, and all sources", () => {
  const html = readFileSync(new URL("../../../s/ten-deeds.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="ten-deeds"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences (verbatim apparatus) present");
  assert.ok(html.includes(claim.limitations), "limitations (verbatim apparatus) present");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("淳陀", "富樓那")), "mutated story must not be present");
});
