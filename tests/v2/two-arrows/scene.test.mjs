import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/two-arrows.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-023-R9-01");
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
// every string value anywhere in the claim/evidence registry entries (for traceability checks)
function registryStrings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => registryStrings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => registryStrings(x, out));
  return out;
}
const registryText = [...registryStrings(claim), ...scene.witnessesShown.flatMap((id) => registryStrings(evidence(id)))];

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-ARROWS-SN366", "E00-ARROWS-SA470"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "two-arrows");
  assert.equal(scene.title, "兩支箭");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "分");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt", "arrow"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("every quote snippet occurs literally in the named registry field of a shown witness", () => {
  assert.ok(scene.quotes.length >= 2);
  const seen = new Set();
  for (const q of scene.quotes) {
    assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
    assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
    assert.equal(q.field, "support", q.witness + " quotes come from the support field");
    const value = evidence(q.witness)[q.field];
    assert.equal(typeof value, "string");
    assert.ok(q.snippet.length >= 6, "snippet is not trivial");
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
    seen.add(q.witness);
  }
  assert.equal(seen.size, 2, "both witnesses are quoted");
});

test("NEGATIVE: a quote bound to the wrong witness must fail the literal-substring check", () => {
  const [first, second] = scene.quotes;
  // each witness's snippet must NOT occur in the other witness's support field,
  // so swapping the witness binding is caught by the check above
  const otherField = (w) => evidence(w)[scene.quotes.find((q) => q.witness === w).field];
  assert.ok(!otherField(second.witness).includes(first.snippet), "first snippet wrongly bound to second witness would pass");
  assert.ok(!otherField(first.witness).includes(second.snippet), "second snippet wrongly bound to first witness would pass");
  // and each snippet really does occur under its own witness (sanity: the negative above is meaningful)
  assert.ok(otherField(first.witness).includes(first.snippet));
  assert.ok(otherField(second.witness).includes(second.snippet));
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
  const altered = q.snippet.replace("瞋恚", "嗔恨");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "功德", "金錢", "抵銷", "抵消", "消除", "消業", "贖", "福報", "歸咎", "責怪", "做錯", "你的錯", "忍痛", "取代醫療", "診斷", "治好", "療效"];
test("modern adaptation text has no points, badges, timers, money, blame or medical-advice wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "分得好就得點數和徽章，還能治好疼痛";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  const fakeBlame = "痛是你的錯，要忍痛";
  assert.ok(FORBIDDEN.some((w) => fakeBlame.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry (no invented speech or scenery)", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("→"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text (no Buddha speech, no dialogue)
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "舍衛", "王舍", "竹園", "祇樹", "居士", "國王", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("tile and slot labels are literal registry substrings (the sort follows the registry, nothing merged)", () => {
  for (const label of [text.tileBody, text.tileMind, text.slotFirst, text.slotSecond]) {
    assert.ok(registryText.some((t) => t.includes(label)), `label not found in registry: ${label}`);
  }
  // sensitivity: an invented pain label would not be found
  const invented = "心理創傷造成的疼痛";
  assert.ok(!registryText.some((t) => t.includes(invented)), "invented label sanity check");
});

test("the first/second arrow assignment in adaptation text matches the registry description", () => {
  // registry: 身體苦受 first (先中一箭 / 一毒箭 身受), the added mental pain second (又中第二箭 / 雙毒箭 心受)
  assert.ok(claim.story.includes("身體苦受") && claim.story.includes("不再增加那一層心苦"), "claim story carries the two layers");
  const saw = scene.closing.saw;
  assert.ok(saw.includes("第一箭是身體苦受"), "saw assigns body pain to the first arrow: " + saw);
  assert.ok(saw.includes("第二箭是隨之增加"), "saw assigns the added pain to the second arrow: " + saw);
  assert.ok(saw.includes("身體苦受仍在"), "saw keeps the first arrow present in the other description: " + saw);
});

test("every static caption is either a literal registry substring or is labelled 示意", () => {
  for (const { caption } of scene.staticFrames) {
    const literal = registryText.some((t) => t.includes(caption));
    assert.ok(literal || caption.includes("示意"), "unlabelled non-registry caption: " + caption);
  }
  assert.ok(scene.labels.includes("現代改編"));
  assert.equal(text.tag, "現代改編／示意");
});

test("caption check is sensitive: an unlabelled invented sentence would fail it", () => {
  const invented = "身體的疼痛是修行不夠造成的。";
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources and marks registry text as 登錄摘要，非經文逐字", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("見下方出處"), last);
  assert.ok(last.includes("登錄摘要，非經文逐字"), last);
  // every quote caption carries claim id, evidence id, field and the 登錄摘要 marker
  for (const q of scene.quotes) {
    const cap = text.quoteCaption(scene.claim, q.witness, q.field, extras.witnessLabels[q.witness]);
    assert.ok(cap.includes("（登錄摘要，非經文逐字）"), cap);
    assert.ok(cap.includes(scene.claim) && cap.includes(q.witness) && cap.includes(q.field), cap);
  }
});

test("no executable parts besides readout/format helpers in the text export", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/two-arrows.html carries the full story, sources and verbatim limits", () => {
  const html = readFileSync(new URL("../../../s/two-arrows.html", import.meta.url), "utf8");
  assert.ok(html.includes(claim.statement), "page shows the claim statement");
  assert.ok(html.includes(claim.story), "page shows the full story without JS");
  assert.ok(html.includes(claim.differences), "page shows the differences without JS");
  assert.ok(html.includes(claim.limitations), "page shows the limitations without JS");
  for (const q of scene.quotes) {
    assert.ok(html.includes(q.snippet), "page shows quote snippet " + q.witness);
    assert.ok(html.includes("（登錄摘要，非經文逐字）"), "page marks registry summaries");
    assert.ok(html.includes(q.witness) && html.includes("登錄欄位"), "page captions quote with witness id and field");
  }
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title) && html.includes(e.support) && html.includes(e.locator), id + " source card complete");
    assert.ok(html.includes(e.url), id + " source link present");
  }
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), "static frame present: " + f.caption);
  assert.ok(html.includes(scene.closing.saw), "closing saw present");
  assert.ok(!/<script type="module" src="\.\.\/runtime\/stages\/two-arrows/.test(html), "page does not hard-load the stage view");
  // embedded scene JSON agrees with the scene module
  const m = html.match(/<script type="application\/json" id="nd-scene">([\s\S]*?)<\/script>/);
  assert.ok(m, "nd-scene JSON present");
  const embedded = JSON.parse(m[1]);
  assert.equal(embedded.id, scene.id);
  assert.deepEqual(embedded.quotes, scene.quotes);
  assert.deepEqual(embedded.closing, scene.closing);
  assert.equal(embedded.claim.id, claim.id);
  assert.equal(embedded.claim.limitations, claim.limitations);
  assert.equal(embedded.witnesses["E00-ARROWS-SN366"].support, evidence("E00-ARROWS-SN366").support);
  assert.equal(embedded.witnesses["E00-ARROWS-SA470"].support, evidence("E00-ARROWS-SA470").support);
});
