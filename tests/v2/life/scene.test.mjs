import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/life.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-014-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence", "shortReading"];
const pairedRows = (claim.pairedReadingRows || []).filter((r) => ["life", "illness", "appearance", "influence", "wealth", "family", "wisdom"].includes(r.key));
const pairedRow = (key) => claim.pairedReadingRows.find((r) => r.key === key);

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
  const modern = strings({ ...rest, saw: closing.saw }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], ["E00-MN135", "E00-MA170"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "life");
  assert.equal(scene.title, "人生差異");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "看");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.labels.includes("觀察卡"));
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
  const mn = scene.quotes.find((q) => q.witness === "E00-MN135");
  const ma = scene.quotes.find((q) => q.witness === "E00-MA170");
  assert.ok(!evidence("E00-MA170").support.includes(mn.snippet), "MN135 snippet wrongly bound to E00-MA170 would pass");
  assert.ok(!evidence("E00-MN135").support.includes(ma.snippet), "MA170 snippet wrongly bound to E00-MN135 would pass");
  assert.notEqual(mn.snippet, ma.snippet, "the two witnesses carry different snippets");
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

test("mutation check: the literal-substring test really rejects a changed snippet", () => {
  const q = scene.quotes[0];
  const altered = q.snippet.replace("慳惜", "貪吝");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

test("the claim quote is a literal statement-field substring, captioned with the real field name", () => {
  assert.ok(Array.isArray(scene.claimQuotes) && scene.claimQuotes.length >= 1);
  for (const q of scene.claimQuotes) {
    assert.equal(q.field, "statement", "claim quote uses the real registry field name");
    assert.ok(claim.statement.includes(q.snippet), `claim.statement lacks: ${q.snippet}`);
    for (const wrong of ["story", "differences", "limitations"]) {
      assert.ok(!claim[wrong].includes(q.snippet), `${q.snippet} must not also occur in claim.${wrong} (wrong-field binding must fail)`);
    }
  }
});

test("the seven observation cards match the claim paired rows in order, keys and labels", () => {
  assert.equal(pairedRows.length, 7, "registry carries seven paired rows for this scene");
  assert.deepEqual(extras.cards.map((c) => c.key), pairedRows.map((r) => r.key), "card order equals registry paired-row order");
  assert.deepEqual(extras.cards.map((c) => c.key), ["life", "illness", "appearance", "influence", "wealth", "family", "wisdom"]);
  for (const card of extras.cards) {
    assert.equal(card.label, pairedRow(card.key).label, `${card.key} label must equal the registry row label`);
  }
});

test("every card snippet is a literal substring of its named claim field (story, or pairedReadingRows body of its own row)", () => {
  for (const card of extras.cards) {
    assert.ok(card.snippets.length >= 1, card.key);
    for (const entry of card.snippets) {
      assert.equal(entry.sourceId, "C00-014-R9-01", `${card.key} snippet source`);
      assert.ok(entry.snippet.length >= 6, `${card.key} snippet is not trivial: ${entry.snippet}`);
      if (entry.field === "pairedReadingRows") {
        assert.equal(entry.rowKey, card.key, `${card.key} paired snippet must name its own row`);
        assert.ok(pairedRow(entry.rowKey).body.includes(entry.snippet), `pairedReadingRows.${entry.rowKey} body lacks: ${entry.snippet}`);
      } else if (entry.field === "story") {
        assert.ok(claim.story.includes(entry.snippet), `claim.story lacks: ${entry.snippet}`);
      } else {
        assert.fail(`${card.key} snippet uses unexpected field ${entry.field}`);
      }
    }
  }
});

test("negative: a card snippet bound to the WRONG paired row (or wrong field) must fail", () => {
  for (const card of extras.cards) {
    for (const entry of card.snippets.filter((s) => s.field === "pairedReadingRows")) {
      for (const row of pairedRows.filter((r) => r.key !== entry.rowKey)) {
        assert.ok(!row.body.includes(entry.snippet), `${entry.snippet} must not occur in pairedReadingRows.${row.key} body`);
      }
    }
    for (const entry of card.snippets.filter((s) => s.field === "story")) {
      for (const wrong of ["statement", "differences", "limitations"]) {
        assert.ok(!claim[wrong].includes(entry.snippet), `${entry.snippet} must not occur in claim.${wrong}`);
      }
    }
  }
  // sensitivity of the scan itself: a fabricated snippet occurs in no field
  const fake = "疾病都是前世做惡的報應。";
  assert.ok(!claim.story.includes(fake) && pairedRows.every((r) => !r.body.includes(fake)));
});

test("negative: a card snippet with altered wording must fail its named field", () => {
  const entry = extras.cards[0].snippets.find((s) => s.field === "pairedReadingRows");
  const altered = entry.snippet.replace("殺害", "殺生");
  assert.notEqual(altered, entry.snippet);
  assert.ok(!pairedRow(entry.rowKey).body.includes(altered), "altered life snippet must not occur");
  const storyEntry = extras.cards[0].snippets.find((s) => s.field === "story");
  assert.ok(!claim.story.includes(storyEntry.snippet.replace("長壽", "長命")));
});

test("every snippet caption carries the claim/evidence ID, the real field name, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(scene.claim) && cite.includes(q.witness) && cite.includes(q.field), cite);
  }
  for (const q of scene.claimQuotes) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(scene.claim) && cite.includes(q.field), cite);
  }
  for (const card of extras.cards) {
    for (const entry of card.snippets) {
      const cite = entry.field === "pairedReadingRows"
        ? text.citeCard(entry.sourceId, entry.field, entry.rowKey)
        : text.citeClaim(entry.sourceId, entry.field);
      assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
      assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
      if (entry.field === "pairedReadingRows") assert.ok(cite.includes(entry.rowKey), cite);
    }
  }
  assert.equal(text.tag, "現代改編／示意");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "claim quotes live on the scene, not duplicated in extras");
  assert.ok(!extras.cards.some((c) => c.snippets.some((s) => s.snippet === claim.story)), "no full-story copy in cards");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits is the registry limitations field, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "金錢", "福報", "對錯", "答對", "答錯", "活該", "咎由自取"];
test("modern adaptation text has no points, badges, rankings, timers, right/wrong scoring or blame wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

const BLAME = /(受苦|病人|多病|短壽|遭遇).{0,12}(活該|咎由自取|必然是.{0,6}做過|一定是.{0,6}做過|前世做惡)/;
test("modern adaptation text never blames anyone for suffering", () => {
  for (const s of adaptationStrings()) assert.ok(!BLAME.test(s), `blame wording in: ${s}`);
  assert.ok(BLAME.test("受苦者活該，多病必然是前世做過惡事"), "blame scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "看對卡得到功德分數，答錯扣點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers or real names beyond the registry (illustrated cards stay abstract)", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text)];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "比丘", "世尊", "阿難", "須婆", "鸚鵡", "都提", "舍衛", "王舍", "沙門", "婆羅門"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("no identifiable Buddha face or puppet is built by the view", () => {
  const viewSrc = readFileSync(new URL("../../../runtime/stages/life.view.mjs", import.meta.url), "utf8");
  assert.ok(!viewSrc.includes("createPuppet"), "view must not build a puppet figure");
  assert.ok(!viewSrc.includes("佛"), "view source names no Buddha figure");
  assert.ok(!/data-face|<face|face-builder|\bface\b/.test(viewSrc), "view builds no face element");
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
  const invented = "多病是因為前世做惡，活該受報。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the registry summaries instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要見下方出處"));
});

test("scene has no executable parts beside the view text formatters", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no-JS page s/life.html shows the full story, verbatim apparatus, quotes and both sources", () => {
  const html = readFileSync(new URL("../../../s/life.html", import.meta.url), "utf8");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  assert.ok(html.includes('data-stage="life"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(esc(claim.statement)), "statement present");
  assert.ok(html.includes(esc(claim.story)), "full story present");
  for (const f of ["differences", "limitations"]) for (const p of String(claim[f]).split(/\n+/).filter((x) => x.trim()))
    assert.ok(html.includes(esc(p)), `${f} paragraph not verbatim on the no-JS page`);
  assert.ok(html.includes(esc(scene.closing.saw)), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(esc(f.caption)), `frame caption present: ${f.caption}`);
  for (const q of scene.quotes) {
    assert.ok(html.includes(esc(q.snippet)), `quote present: ${q.snippet}`);
    assert.ok(html.includes(q.witness), `quote witness id captioned: ${q.witness}`);
    assert.ok(html.includes(`登錄欄位：${esc(q.field)}`), `quote field captioned: ${q.field}`);
  }
  for (const q of scene.claimQuotes) {
    assert.ok(html.includes(esc(q.snippet)), `claim quote present: ${q.snippet}`);
    assert.ok(html.includes(`登錄欄位：${esc(q.field)}`), `claim quote field captioned: ${q.field}`);
  }
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(esc(e.title)), `source title present: ${e.title}`);
    assert.ok(html.includes(esc(e.locator)), `source locator present: ${e.locator}`);
    assert.ok(html.includes(esc(e.support)), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
  }
  // claim.story contains 逐組對照殺害 (七組 occurs only in claim.statement / evidence supports), so the
  // mutation must target a substring the story actually carries, otherwise it would be a no-op.
  const mutatedStory = claim.story.replace("逐組對照殺害", "八組對照殺害");
  assert.notEqual(mutatedStory, claim.story, "mutation must actually change the story");
  assert.ok(!html.includes(esc(mutatedStory)), "mutated story must not be present");
});
