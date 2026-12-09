import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/giving.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-008-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E00-AN3.57", "E00-SA95"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "giving");
  assert.equal(scene.title, "分給大家");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "分");
  assert.ok(scene.labels.includes("示意模型"));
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

test("negative: a quote bound to the WRONG witness must fail the literal-substring check", () => {
  // The two witnesses differ precisely here: the AN field says 三障, the SA field says 二障.
  // Binding either snippet to the other witness must NOT pass.
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    const otherValue = evidence(other)[q.field];
    assert.equal(typeof otherValue, "string");
    assert.ok(!otherValue.includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
  }
  const an = scene.quotes.find((q) => q.witness === "E00-AN3.57");
  const sa = scene.quotes.find((q) => q.witness === "E00-SA95");
  assert.ok(!evidence("E00-SA95").support.includes(an.snippet), "AN snippet wrongly bound to E00-SA95 would pass");
  assert.ok(!evidence("E00-AN3.57").support.includes(sa.snippet), "SA snippet wrongly bound to E00-AN3.57 would pass");
  assert.notEqual(an.snippet, sa.snippet, "the two witnesses carry different snippets");
});

test("negative: a quote bound to the WRONG FIELD of its own witness must fail", () => {
  for (const q of scene.quotes) {
    for (const field of ["title", "locator", "independence"]) {
      const value = evidence(q.witness)[field];
      assert.equal(typeof value, "string");
      assert.ok(!value.includes(q.snippet), `${q.witness}.${field} must not contain the support snippet: ${q.snippet}`);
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
  const q = scene.quotes[0];
  const altered = q.snippet.replace("三障", "二障");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "the altered snippet must not pass for its own witness");
  assert.ok(evidence("E00-SA95").support.includes(altered), "the altered wording belongs to the other witness, not this one");
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "金錢", "欠款", "利息", "抽獎", "鎖定"];
test("modern adaptation text has no merit points, money, scores, timers, rewards or locked sources", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

// Wording that would present giving as earning, cancelling or buying one's way out of a wrong.
const MERIT_EARN = /(給|分|布施|分享|施).{0,10}(換來|得到|獲得|賺得|抵銷|取消).{0,8}(功德|福報|福|過錯|過失|罪|惡業)/;
test("modern adaptation text never frames giving as earning merit or cancelling a wrong", () => {
  for (const s of adaptationStrings()) assert.ok(!MERIT_EARN.test(s), `merit-earn wording in: ${s}`);
  assert.ok(MERIT_EARN.test("分出去可以抵銷過錯") && MERIT_EARN.test("布施換來功德"), "merit-earn scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "分出去可以抵銷過錯，得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(MERIT_EARN.test(fake));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text (illustrated people stay generic)
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "婆蹉", "生聞", "舍衛", "王舍", "祇樹", "居士", "國王", "婆羅門", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern captions stay an illustration: registry doctrine terms belong only in quotes and the story", () => {
  for (const f of scene.staticFrames) {
    for (const w of ["排他", "三障", "二障", "持戒", "犯戒", "戒行", "牛", "五蓋"]) assert.ok(!f.caption.includes(w), `"${w}" in: ${f.caption}`);
  }
  assert.ok(scene.staticFrames.some((f) => f.caption.includes("托盤")));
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
  const invented = "分出去一份，施者便得大福報。";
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
