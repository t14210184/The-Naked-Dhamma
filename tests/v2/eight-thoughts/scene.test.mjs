import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/eight-thoughts.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C06-002-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E06-THOUGHTS-AN830", "E06-THOUGHTS-MA74"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "eight-thoughts");
  assert.equal(scene.title, "八念行囊");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "裝");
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
  for (const q of scene.quotes) {
    const other = scene.witnessesShown.find((id) => id !== q.witness);
    const otherValue = evidence(other)[q.field];
    assert.equal(typeof otherValue, "string");
    assert.ok(!otherValue.includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
  }
  const an = scene.quotes.find((q) => q.witness === "E06-THOUGHTS-AN830");
  const ma = scene.quotes.find((q) => q.witness === "E06-THOUGHTS-MA74");
  assert.ok(!evidence("E06-THOUGHTS-MA74").support.includes(an.snippet), "AN snippet wrongly bound to E06-THOUGHTS-MA74 would pass");
  assert.ok(!evidence("E06-THOUGHTS-AN830").support.includes(ma.snippet), "MA snippet wrongly bound to E06-THOUGHTS-AN830 would pass");
  assert.notEqual(an.snippet, ma.snippet, "the two witnesses carry different snippets");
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

test("each thought card is the literal eightThoughtsRows label of its own key, in registry order", () => {
  const rows = claim.eightThoughtsRows;
  assert.equal(rows.length, 8);
  assert.deepEqual(Object.keys(extras.thoughtCards), rows.map((r) => r.key), "one card per registry row, in order");
  for (const row of rows) {
    const entry = extras.thoughtCards[row.key];
    assert.equal(entry.sourceId, "C06-002-R9-01", row.key);
    assert.equal(entry.field, "eightThoughtsRows", row.key);
    assert.equal(entry.snippet, row.label, `${row.key} card must equal its registry row label`);
  }
});

test("negative: a thought label bound to the WRONG key (or altered) must fail", () => {
  const rows = claim.eightThoughtsRows;
  for (const row of rows) {
    for (const other of rows) {
      if (other.key === row.key) continue;
      assert.notEqual(extras.thoughtCards[row.key].snippet, other.label, `${row.key} card must not carry ${other.key} label`);
    }
  }
  const altered = extras.thoughtCards.few.snippet.replace("少欲", "多欲");
  assert.notEqual(altered, extras.thoughtCards.few.snippet);
  assert.ok(!rows.some((r) => r.label === altered), "altered label must not be any registry row label");
  const swapped = extras.thoughtCards.wisdom.snippet;
  assert.notEqual(swapped, claim.eightThoughtsRows.find((r) => r.key === "few").label, "wisdom label bound to few must fail the key check");
});

test("every quote caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field), cite);
    assert.ok(cite.includes("欄位：" + q.field), cite);
  }
  for (const entry of Object.values(extras.thoughtCards)) {
    const cite = text.citeClaim(entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
    assert.ok(cite.includes("欄位：" + entry.field), cite);
  }
  assert.equal(text.tag, "現代改編／示意");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits and extras.differences are the registry fields, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.equal(extras.differences, claim.differences);
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "金錢", "捐款", "報酬", "成就", "鎖定", "抽獎", "獎勵"];
test("modern adaptation text has no merit points, money, scores, timers, rewards or locked sources", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

// Wording that would present packing as earning something, or unpacking as cancelling a wrong.
const SCORE_EARN = /(放進|裝進|放|裝).{0,10}(換來|得到|獲得|抵銷|取消).{0,8}(功德|福報|過錯|過失|罪|惡業)/;
const UNDO_WRONG = /(取出|拿出來|取回).{0,10}(消除|洗去|抵銷|取消).{0,8}(過錯|過失|罪|惡業|錯)/;
test("modern adaptation text never frames packing as earning or unpacking as cancelling a wrong", () => {
  for (const s of adaptationStrings()) { assert.ok(!SCORE_EARN.test(s), `score-earn wording in: ${s}`); assert.ok(!UNDO_WRONG.test(s), `undo-wrong wording in: ${s}`); }
  assert.ok(SCORE_EARN.test("把小物裝進去可以抵銷過錯") && SCORE_EARN.test("放進背包換來功德"), "score-earn scan is sensitive");
  assert.ok(UNDO_WRONG.test("取出來便能消除過錯"), "undo-wrong scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "裝滿八件可以抵銷過錯，得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
  assert.ok(SCORE_EARN.test(fake));
});

test("modern text adds no numbers, names or places beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes(claim.id))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "阿那律", "舍衛", "王舍", "祇樹", "居士", "國王", "婆羅門", "村"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("modern captions stay an illustration: registry doctrine terms belong only in quotes, cards and the story", () => {
  for (const f of scene.staticFrames) {
    for (const w of ["少欲", "知足", "遠離", "精勤", "正念", "定意", "智慧", "不戲論", "四禪", "戲論"]) assert.ok(!f.caption.includes(w), `"${w}" in: ${f.caption}`);
  }
  assert.ok(scene.staticFrames.some((f) => f.caption.includes("背包")));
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
  const invented = "把八念裝進背包便能證悟。";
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

test("no-JS page s/eight-thoughts.html shows the full story, the differences, and both sources", () => {
  const html = readFileSync(new URL("../../../s/eight-thoughts.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="eight-thoughts"'), "stage host present");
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
  assert.ok(!html.includes(claim.story.replace("獨自思惟七種方向", "獨自思惟八種方向")), "mutated story must not be present");
});
