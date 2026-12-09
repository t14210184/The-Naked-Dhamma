import test from "node:test";
import assert from "node:assert/strict";
import scene, { extras, text } from "../../../content/scenes/arrow.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-003-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙", "丁"));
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
  assert.deepEqual([...scene.witnessesShown], ["E00-MN63", "E00-MA221"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "arrow");
  assert.equal(scene.title, "毒箭譬喻");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "先處理");
  assert.ok(scene.labels.includes("現代改編"));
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

test("negative case: a quote bound to the WRONG witness must fail the literal check", () => {
  const [mn, ma] = scene.quotes;
  // each snippet is literal in its own witness, and NOT literal in the other witness
  assert.ok(evidence(mn.witness)[mn.field].includes(mn.snippet));
  assert.ok(evidence(ma.witness)[ma.field].includes(ma.snippet));
  assert.ok(!evidence(ma.witness)[mn.field].includes(mn.snippet), "MN63 snippet must not pass under MA221");
  assert.ok(!evidence(mn.witness)[ma.field].includes(ma.snippet), "MA221 snippet must not pass under MN63");
  // and the two support fields genuinely differ at exactly the quoted spans
  assert.ok(!evidence(mn.witness).support.includes("反問未曾約定"));
  assert.ok(!evidence(ma.witness).support.includes("鬘童子十問"));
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
  const altered = q.snippet.replace("毒箭延誤", "毒箭延遲");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

test("every quote caption carries claim ID, evidence ID and field, marked 登錄摘要，非經文逐字", () => {
  for (const q of scene.quotes) {
    const cap = text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]);
    assert.ok(cap.includes("（登錄摘要，非經文逐字）"), cap);
    assert.ok(cap.includes(scene.claim), cap);
    assert.ok(cap.includes(q.witness), cap);
    assert.ok(cap.includes(q.field), cap);
    assert.ok(cap.includes(extras.witnessLabels[q.witness]), cap);
  }
  // sensitivity: a caption missing the mark would fail
  assert.ok(!"證據登錄：某經".includes("（登錄摘要，非經文逐字）"));
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "獎勵", "治好", "痊癒", "救回", "活下來", "命終", "死亡", "金錢", "抵銷", "福報"];
test("modern adaptation text has no points, badges, timers, rewards, cure/death outcome wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "先回答問題就得獎勵分數，答對可以治好";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text (no Buddha speech, no invented dialogue names)
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "鬘童子", "舍衛", "給孤獨", "阿難", "如來"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern text never merges the two transmissions' differing detail lists", () => {
  // differing details stay in the registry story/differences (shown verbatim on the page), never in adaptation text
  for (const s of adaptationStrings()) for (const w of ["弓弦", "弓色", "箭頭", "箭羽", "纏束", "造箭", "身高", "膚色"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  assert.ok(claim.differences.includes("弓色"), "the differing detail lives in the verbatim differences field");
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
  const invented = "佛陀說先拔箭再問射手是誰。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("見下方出處"));
});

test("no-JS page s/arrow.html carries the full registry story, verbatim limits, captioned quotes and matching nd-scene JSON", async () => {
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../../../s/arrow.html", import.meta.url), "utf8");
  assert.ok(html.includes(claim.story), "full story verbatim (no-JS)");
  assert.ok(html.includes(claim.differences), "differences verbatim, not merged (no-JS)");
  assert.ok(html.includes(claim.limitations), "limitations verbatim (no-JS)");
  assert.ok(html.includes(claim.statement), "statement verbatim (no-JS)");
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), "quote snippet: " + q.snippet);
    assert.ok(html.includes("（登錄摘要，非經文逐字）"), "quote mark present");
    assert.ok(html.includes(q.witness) && html.includes(q.field), "caption id/field: " + q.witness);
    assert.ok(html.includes(evidence(q.witness).url), "source link: " + q.witness);
    assert.ok(html.includes(evidence(q.witness).support), "support verbatim: " + q.witness);
    assert.ok(html.includes(evidence(q.witness).independence), "independence verbatim: " + q.witness);
  }
  const m = html.match(/<script type="application\/json" id="nd-scene">([\s\S]*?)<\/script>/);
  assert.ok(m, "nd-scene JSON present");
  const data = JSON.parse(m[1]);
  assert.equal(data.id, "arrow");
  assert.equal(data.claim.id, claim.id);
  assert.equal(data.claim.statement, claim.statement);
  assert.equal(data.claim.differences, claim.differences);
  assert.equal(data.claim.limitations, claim.limitations);
  assert.equal(data.closing.limits, claim.limitations);
  assert.equal(data.closing.saw, scene.closing.saw);
  assert.deepEqual(data.quotes, scene.quotes);
  for (const id of scene.witnessesShown) {
    assert.equal(data.witnesses[id].title, evidence(id).title, id);
    assert.equal(data.witnesses[id].locator, evidence(id).locator, id);
    assert.equal(data.witnesses[id].support, evidence(id).support, id);
    assert.equal(data.witnesses[id].url, evidence(id).url, id);
  }
  // static frames on the no-JS page match the scene data exactly
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), "frame caption: " + f.caption);
  assert.ok(html.includes(scene.invite), "invite verbatim");
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});
