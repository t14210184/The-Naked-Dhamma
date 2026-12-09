import test from "node:test";
import assert from "node:assert/strict";
import scene, { beneficiaryRows, extras, text } from "../../../content/scenes/dead.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-009-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, claimQuotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  return strings({ ...rest, saw: closing.saw }).concat(strings(text));
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-AN10.177", "E00-SA1041"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "dead");
  assert.equal(scene.title, "亡者布施");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "擺");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["giving", "salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every witness quote snippet occurs literally in the named registry field of a shown witness", () => {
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

test("every claim quote snippet occurs literally in the named claim field", () => {
  assert.ok((scene.claimQuotes || []).length >= 1);
  for (const q of scene.claimQuotes) {
    assert.equal(q.claim, claim.id);
    assert.ok(CLAIM_FIELDS.includes(q.field), q.field);
    assert.ok(q.snippet.length >= 6);
    assert.ok(claim[q.field].includes(q.snippet), `claim.${q.field} lacks: ${q.snippet}`);
    for (const w of q.witnesses) assert.ok(scene.witnessesShown.includes(w), w);
  }
});

test("every beneficiary row snippet occurs literally in its named claim field", () => {
  assert.deepEqual(Object.keys(beneficiaryRows).sort(), ["animal", "heaven", "hell", "human", "hungry"]);
  for (const [b, rows] of Object.entries(beneficiaryRows)) {
    assert.ok(rows.length >= 1, b);
    for (const q of rows) {
      assert.ok(CLAIM_FIELDS.includes(q.field), `${b}.${q.field}`);
      assert.ok(q.snippet.length >= 6, `${b} snippet is not trivial`);
      assert.ok(claim[q.field].includes(q.snippet), `${b}: claim.${q.field} lacks: ${q.snippet}`);
    }
  }
  // the three cards the AN wording names together carry that same AN snippet, nothing stronger
  const shared = "AN10.177:3–5明列地獄、畜生、人不適合";
  for (const b of ["hell", "animal", "human"]) assert.ok(beneficiaryRows[b].some((q) => q.snippet === shared), b);
  // the hungry-ghost card carries both wordings side by side, each in its own field
  assert.ok(beneficiaryRows.hungry.some((q) => q.snippet.includes("餓鬼境界可受用")), "hungry carries the AN wording");
  assert.ok(beneficiaryRows.hungry.some((q) => q.snippet.includes("入處餓鬼")), "hungry carries the SA wording");
});

test("negative: a quote bound to the WRONG witness must fail the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    const otherValue = evidence(other)[q.field];
    assert.equal(typeof otherValue, "string");
    assert.ok(!otherValue.includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
  }
  const an = scene.quotes.find((q) => q.witness === "E00-AN10.177");
  const sa = scene.quotes.find((q) => q.witness === "E00-SA1041");
  assert.ok(!evidence("E00-SA1041").support.includes(an.snippet), "AN snippet wrongly bound to E00-SA1041 would pass");
  assert.ok(!evidence("E00-AN10.177").support.includes(sa.snippet), "SA snippet wrongly bound to E00-AN10.177 would pass");
  assert.notEqual(an.snippet, sa.snippet, "the two witnesses carry different snippets");
});

test("negative: a quote bound to the WRONG FIELD must fail", () => {
  for (const q of scene.quotes) {
    for (const field of ["title", "locator", "independence"]) {
      const value = evidence(q.witness)[field];
      assert.equal(typeof value, "string");
      assert.ok(!value.includes(q.snippet), `${q.witness}.${field} must not contain the support snippet`);
    }
  }
  // a differences-only snippet bound to story (and vice versa) must fail
  const diffSnippet = beneficiaryRows.hungry[1].snippet;
  assert.ok(claim.differences.includes(diffSnippet));
  assert.ok(!claim.story.includes(diffSnippet), "differences snippet must not pass as story");
  const storySnippet = "兩本都說施者施果不失，但回答的條件不同";
  assert.ok(claim.story.includes(storySnippet));
  assert.ok(!claim.differences.includes(storySnippet), "story snippet must not pass as differences");
});

test("negative: heaven is never bound to a settled can/cannot wording alone", () => {
  const rows = beneficiaryRows.heaven;
  assert.ok(rows.some((q) => q.snippet.includes("未明列天界")), "heaven row names the SA non-listing");
  assert.ok(rows.some((q) => q.snippet.includes("na upakappati")), "heaven row names the variant wording");
  assert.ok(rows.some((q) => q.field === "story" && q.snippet.includes("不把它列為已確定的共同答案")), "heaven row refuses a settled common answer");
  // the hungry-ghost wording, if wrongly bound to heaven, would wrongly settle it: it must not be there
  assert.ok(!rows.some((q) => q.snippet.includes("餓鬼境界可受用")), "heaven row must not carry the settled hungry-ghost wording");
  assert.ok(!claim.story.includes("餓鬼境界可受用") || beneficiaryRows.hungry.some((q) => q.field === "differences"), "settled wording stays in differences");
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
  const altered = q.snippet.replace("亡者受用條件", "亡者受用成例");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "金錢", "付費", "抽獎", "鎖定", "每日任務"];
test("modern adaptation text has no points, money, scores, timers, rewards or locked sources", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern adaptation text carries no merit-transfer wording of its own", () => {
  // 功德 may appear only inside verbatim registry apparatus (limits / quotes), never in adaptation text.
  for (const s of adaptationStrings()) assert.ok(!s.includes("功德"), `功德 in adaptation text: ${s}`);
});

const MERIT_EARN = /(擺|布施|施).{0,10}(換來|得到|獲得|賺得|抵銷|取消|轉移).{0,8}(功德|福報|福|過錯|過失|罪|惡業)/;
test("modern adaptation text never frames setting out an offering as earning or transferring merit", () => {
  for (const s of adaptationStrings()) assert.ok(!MERIT_EARN.test(s), `merit wording in: ${s}`);
  assert.ok(MERIT_EARN.test("擺出去可以轉移功德") && MERIT_EARN.test("布施換來功德"), "merit scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "擺出去可以抵銷過錯，得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(MERIT_EARN.test(fake));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "婆羅門", "生聞", "舍衛", "王舍", "祇樹", "居士", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern captions stay a table illustration: outcome wording belongs only in the captioned quotes", () => {
  for (const f of scene.staticFrames) {
    for (const w of ["可受用", "不適合", "不受益", "天界段", "版本"]) assert.ok(!f.caption.includes(w), `"${w}" in: ${f.caption}`);
  }
  for (const s of strings(text)) {
    for (const w of ["可受用", "不適合", "不受益"]) assert.ok(!s.includes(w), `"${w}" in modern view text: ${s}`);
  }
  assert.ok(scene.staticFrames.some((f) => f.caption.includes("卡")));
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
  const invented = "把東西擺到卡旁，亡者便能受用。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the registry summaries instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("見下方"));
  assert.ok(last.includes("登錄摘要"));
});

test("scene has no executable parts besides the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("beneficiary labels are registry words, and no modern text invents a recipient figure", () => {
  for (const label of Object.values(text.beneficiaries)) {
    const inRegistry = [claim.story, claim.differences, claim.statement].some((t) => t.includes(label));
    assert.ok(inRegistry, `label ${label} not a registry word`);
  }
  for (const s of adaptationStrings()) for (const w of ["餓鬼道眾生", "天人", "鬼魂"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});
