import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/council-700.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C10-003-R9-02");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const WITNESSES = ["E56-KD22", "E56-T1428-SECOND", "E56-T1421-SECOND"];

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
  assert.deepEqual([...scene.witnessesShown], WITNESSES);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "council-700");
  assert.equal(scene.title, "七百結集");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "查");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["council-500"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 3);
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
  assert.equal(seen.size, 3, "all three witnesses are quoted, one card each");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      assert.ok(!evidence(other)[q.field].includes(q.snippet),
        `${q.witness} snippet must not appear in ${other}.${q.field}: ${q.snippet}`);
    }
    // and a snippet bound to a wrong field of its own witness must also fail
    for (const f of EVIDENCE_FIELDS) {
      if (f === q.field) continue;
      const v = evidence(q.witness)[f];
      if (typeof v === "string") assert.ok(!v.includes(q.snippet), `${q.witness}.${f} must not contain the snippet`);
    }
  }
  const fake = { witness: "E56-T1421-SECOND", field: "support", snippet: "存鹽首項、金銀末項" };
  assert.ok(!evidence(fake.witness)[fake.field].includes(fake.snippet), "sensitive: wrong-witness binding is rejected");
  const altered = scene.quotes[0].snippet.replace("存鹽", "存薑");
  assert.notEqual(altered, scene.quotes[0].snippet);
  assert.ok(!evidence(scene.quotes[0].witness)[scene.quotes[0].field].includes(altered), "sensitive: a changed snippet is rejected");
});

test("every one of the ten points carries one literal support snippet per witness, bound to its own witness", () => {
  assert.equal(extras.points.length, 10, "ten disputed points are gone through one at a time");
  for (const [i, point] of extras.points.entries()) {
    assert.deepEqual(Object.keys(point).sort(), [...WITNESSES].sort(), `point ${i + 1} names every witness`);
    for (const id of WITNESSES) {
      const snippet = point[id];
      assert.equal(typeof snippet, "string", `point ${i + 1} ${id}`);
      assert.ok(snippet.length >= 4, `point ${i + 1} ${id} snippet is not trivial`);
      assert.ok(evidence(id).support.includes(snippet), `point ${i + 1} ${id}.support lacks: ${snippet}`);
      // bound to a wrong witness it must fail (never merged into another witness's column)
      for (const other of WITNESSES) {
        if (other === id) continue;
        assert.ok(!evidence(other).support.includes(snippet),
          `point ${i + 1} ${id} snippet must not appear in ${other}.support: ${snippet}`);
      }
    }
  }
});

test("the comparison warning snippet occurs literally in the claim differences field", () => {
  const dn = extras.diffNote;
  assert.equal(dn.sourceId, "C10-003-R9-02");
  assert.equal(dn.field, "differences");
  assert.equal(typeof claim[dn.field], "string");
  assert.ok(claim[dn.field].includes(dn.snippet), "warning snippet is a literal substring of claim.differences");
  for (const id of scene.witnessesShown) assert.ok(!evidence(id).support.includes(dn.snippet), `${id}.support must not contain the warning snippet`);
});

test("the limitation card snippet occurs literally in the claim limitations field", () => {
  const lc = extras.limitCard;
  assert.equal(lc.sourceId, "C10-003-R9-02");
  assert.equal(lc.field, "limitations");
  assert.equal(typeof claim[lc.field], "string");
  assert.ok(claim[lc.field].includes(lc.snippet), "limit snippet is a literal substring of claim.limitations");
  for (const id of scene.witnessesShown) {
    for (const f of ["support", "title", "locator", "independence"]) {
      const v = evidence(id)[f];
      if (typeof v === "string") assert.ok(!v.includes(lc.snippet), `${id}.${f} must not contain the limit snippet`);
    }
  }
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
  const q = scene.quotes[1];
  const altered = q.snippet.replace("抄食", "抄飯");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "金銀", "財", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "成就", "限時"];
test("modern adaptation text has no points, money, rewards or timed mechanics wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "查完十項得到徽章，還有分數";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern adaptation text never claims the three records match word for word", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!s.includes("逐字對應"), `forced-correspondence wording in: ${s}`);
    assert.ok(!s.includes("完全相同"), `forced-correspondence wording in: ${s}`);
    assert.ok(!s.includes("強拼"), `forced-correspondence wording in: ${s}`);
  }
  // sensitivity: affirmative forced-correspondence wording would be caught
  assert.ok("三本的十項逐字對應".includes("逐字對應") && "把三本強拼在一起".includes("強拼"));
  // the registry differences itself keeps the negated form, bound to its field:
  assert.ok(claim.differences.includes("不將三本強拼為十個逐字對應的現代規則"));
});

test("modern text adds no numbers or names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw,
    ...strings(text).filter((s) => !s.includes("登錄欄位") && !s.includes("證據登錄"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "耶舍", "離婆多", "一切去", "毘舍離", "王舍城", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "三本的十項內容逐字相同，可以併成一份完整清單。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
