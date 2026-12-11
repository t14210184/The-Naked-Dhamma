import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/salt.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-011-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E00-AN3.100", "E00-MA11"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "salt");
  assert.equal(scene.title, "鹽與水");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "倒");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["drum"]);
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
  const altered = q.snippet.replace("鹽塊", "鹽粒");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "財", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報", "羊", "欠", "債", "窮", "富", "地獄", "王臣"];
test("modern adaptation text has no merit points, money, cancel-your-wrongs or sheep/debt wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

// Wording that would present the salt as washing away, diluting or removing a wrong.
const WASH_AWAY = /(過錯|過失|罪|惡業|錯).{0,8}(沖淡|洗去|洗掉|消除|沖走|稀釋)|(沖淡|洗去|洗掉|消除|沖走|稀釋).{0,8}(過錯|過失|罪|惡業|錯)/;
test("modern adaptation text never says wrongs are washed away or diluted", () => {
  for (const s of adaptationStrings()) assert.ok(!WASH_AWAY.test(s), `wash-away wording in: ${s}`);
  assert.ok(WASH_AWAY.test("大河把過錯沖淡了") && WASH_AWAY.test("洗去過錯") && WASH_AWAY.test("過失被消除"), "wash-away scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "把鹽倒進去可以抵銷過錯，得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("÷"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "祇樹", "居士", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("only the limited registry vocabulary for 恆河 is used: modern captions say 大河", () => {
  for (const f of scene.staticFrames) assert.ok(!f.caption.includes("恆河"));
  assert.ok(scene.staticFrames.some((f) => f.caption.includes("大河")));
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
  const invented = "同樣的不善行，後果會隨身、戒、心、慧的修習而不同。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("經文原句見下方出處"));
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
