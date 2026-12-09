import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/empty-world.scene.mjs";
import { WINDOWS } from "../../../runtime/stages/empty-world.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C13-004-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];

function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  return strings({ ...rest, saw: closing.saw }).concat(strings(text));
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E77-SN35.85", "E77-SA232"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "empty-world");
  assert.equal(scene.title, "世間空");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "開");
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

test("negative: a quote bound to the wrong witness fails the literal-substring check", () => {
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    assert.ok(other, "there is another witness to swap with");
    assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.snippet} must not occur in ${other}.${q.field}`);
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("我所", "我的");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("the six window cards are literal registry summaries, one per sense window, never merged", () => {
  assert.deepEqual(Object.keys(extras.windowCards).sort(), [...WINDOWS].sort());
  const snippets = new Set();
  for (const sense of WINDOWS) {
    const entry = extras.windowCards[sense];
    assert.ok(entry, sense);
    assert.ok(entry.snippet.length >= 6, `${sense} snippet is not trivial`);
    assert.ok(!snippets.has(entry.snippet), `${sense} snippet duplicates another window: variants must not be merged`);
    snippets.add(entry.snippet);
    if (entry.sourceId === claim.id) {
      assert.ok(CLAIM_FIELDS.includes(entry.field), `${sense} claim field ${entry.field}`);
      assert.ok(claim[entry.field].includes(entry.snippet), `${sense}: claim.${entry.field} lacks: ${entry.snippet}`);
      for (const f of CLAIM_FIELDS.filter((f) => f !== entry.field))
        assert.ok(!claim[f].includes(entry.snippet), `${sense} snippet must not also occur in claim.${f} (wrong field must fail)`);
    } else {
      assert.ok(scene.witnessesShown.includes(entry.sourceId), `${sense} source ${entry.sourceId}`);
      assert.ok(EVIDENCE_FIELDS.includes(entry.field), `${sense} evidence field ${entry.field}`);
      assert.ok(evidence(entry.sourceId)[entry.field].includes(entry.snippet), `${sense}: ${entry.sourceId}.${entry.field} lacks: ${entry.snippet}`);
      const other = scene.witnessesShown.find((id) => id !== entry.sourceId);
      assert.ok(!evidence(other)[entry.field].includes(entry.snippet), `${sense} snippet must not occur in wrong witness ${other}.${entry.field}`);
    }
  }
});

test("negative: a window card bound to the wrong source or with altered wording fails", () => {
  const eye = extras.windowCards.eye;
  const altered = eye.snippet.replace("所見的色", "所見的形");
  assert.notEqual(altered, eye.snippet);
  assert.ok(!claim[eye.field].includes(altered), "altered eye snippet must not occur in claim.story");
  const mind = extras.windowCards.mind;
  assert.ok(!evidence("E77-SA232")[mind.field].includes(mind.snippet), "mind snippet bound to SA232 must fail");
  const ear = extras.windowCards.ear;
  assert.ok(!evidence("E77-SN35.85")[ear.field].includes(ear.snippet), "ear snippet bound to SN35.85 must fail");
});

test("every quote caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C13-004-R9-01"), cite);
  }
  for (const sense of WINDOWS) {
    const entry = extras.windowCards[sense];
    const cite = entry.sourceId === claim.id ? text.citeClaim(entry.field) : text.citeEvidence(entry.sourceId, entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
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

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款", "領先", "贏得", "通關", "解鎖"];
test("modern adaptation text has no points, badges, rankings, timers or locked-source wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "打開六扇窗得到點數，按速度排名";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  const fake2 = "全部開完解鎖下一頁";
  assert.ok(FORBIDDEN.some((w) => fake2.includes(w)));
});

test("modern adaptation text never says experience or feeling does not exist", () => {
  const DENY = /(感受|經驗|色|聲).{0,6}(不存在|沒有出現|不存在的)/;
  for (const s of adaptationStrings()) assert.ok(!DENY.test(s), `existence-denying wording in: ${s}`);
  assert.ok(DENY.test("感受不存在"), "deny scan is sensitive");
});

test("modern text adds no numbers, names or places beyond the registry (citations carry the claim ID by design)", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C13-004"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "三彌離提", "舍衛", "祇園", "王舍", "沙門"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "眼耳鼻舌身意都空，所以什麼感覺都不會出現。";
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

test("no-JS page s/empty-world.html shows the full story, both witnesses, and both sources", () => {
  const html = readFileSync(new URL("../../../s/empty-world.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="empty-world"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present");
  assert.ok(html.includes(claim.limitations), "limitations present");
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
  assert.ok(!html.includes(claim.story.replace("到底什麼叫空", "到底什麼叫有")), "mutated story must not be present");
});
