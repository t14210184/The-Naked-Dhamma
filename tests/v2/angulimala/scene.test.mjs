import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/angulimala.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-015-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E00-MN86", "E00-SA1077"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "angulimala");
  assert.equal(scene.title, "真正的停下");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "停");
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

test("negative: a quote bound to the wrong witness must fail", () => {
  assert.ok(scene.quotes.length >= 2);
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      const wrong = evidence(other)[q.field];
      assert.equal(typeof wrong, "string");
      assert.ok(!wrong.includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field} (wrong-witness binding would pass)`);
    }
  }
  // sensitivity: swapping the first quote to the other witness breaks the literal check
  const first = scene.quotes[0];
  const otherId = scene.witnessesShown.find((id) => id !== first.witness);
  assert.ok(!evidence(otherId)[first.field].includes(first.snippet));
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
  const altered = q.snippet.replace("出家", "出走");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "捐", "金錢", "錢", "財", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "抵銷", "抵消", "消除", "消業", "取消", "贖", "福報", "免責", "原諒"];
test("modern adaptation text has no merit points, money, cancel-your-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

const VIOLENT = ["流血", "鮮血", "砍", "劈", "屍", "劍"];
test("modern adaptation text and view carry no violent imagery wording", async () => {
  for (const s of adaptationStrings()) for (const w of VIOLENT) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
  const view = readFileSync(new URL("../../../runtime/stages/angulimala.view.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of VIOLENT) assert.ok(!view.includes(w), `"${w}" in view`);
});

// Wording that would present stopping now as undoing past harm.
const UNDO = /(取消|抵銷|抵消|洗去|抹去|沖淡|一筆勾銷).{0,8}(傷害|過去|已經|責任)|(傷害|過去|已經|責任).{0,8}(取消|抵銷|抵消|洗去|抹去|沖淡|一筆勾銷)/;
test("modern adaptation text never says past harm is undone or cancelled", () => {
  for (const s of adaptationStrings()) assert.ok(!UNDO.test(s), `undo wording in: ${s}`);
  assert.ok(UNDO.test("停下就把傷害取消了") && UNDO.test("過去的傷害被抵銷"), "undo scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "走到就得到功德點，還能抵銷傷害";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  // person / place names from the texts must not be invented in adaptation text (the figure is 畫中的人)
  for (const s of adaptationStrings()) for (const w of ["佛陀", "指鬘", "世尊", "阿難", "比丘", "國王", "舍衛", "王舍"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "佛陀告訴指鬘，他自己已經停住，是指鬘沒有停住。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("見下方出處"));
});

test("scene separates stopping the walk from stopping harm in its own wording", () => {
  const all = adaptationStrings().join("\n");
  assert.ok(all.includes("腳印停在路中"), "walk-stop wording present");
  assert.ok(all.includes("不再做出傷害的動作"), "harm-stop wording present");
  assert.ok(all.includes("不會倒回去"), "past harm is never undone wording present");
});

test("scene has no executable parts besides the readout formatter", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page shows the full story and sources with captioned registry quotes", () => {
  const html = readFileSync(new URL("../../../s/angulimala.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="angulimala"'), "stage host");
  assert.ok(html.includes(claim.story), "full story verbatim");
  assert.ok(html.includes(claim.differences), "differences verbatim");
  assert.ok(html.includes(claim.limitations), "limitations verbatim");
  assert.ok(html.includes("（登錄摘要，非經文逐字）"), "quote caption marker");
  for (const q of scene.quotes) assert.ok(html.includes(q.snippet), `quote ${q.snippet}`);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), id + " title");
    assert.ok(html.includes(e.locator), id + " locator");
    assert.ok(html.includes(e.support), id + " support");
    assert.ok(html.includes(e.url), id + " url");
  }
  const m = html.match(/<script type="application\/json" id="nd-scene">([\s\S]*?)<\/script>/);
  assert.ok(m, "nd-scene JSON present");
  const data = JSON.parse(m[1]);
  assert.equal(data.id, "angulimala");
  assert.equal(data.claim.id, claim.id);
  assert.deepEqual(data.quotes, scene.quotes);
  assert.equal(data.closing.saw, scene.closing.saw);
  assert.equal(data.closing.limits, claim.limitations);
});
