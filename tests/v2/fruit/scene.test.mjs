import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/fruit.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C00-018-R9-01");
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
  assert.deepEqual([...scene.witnessesShown], ["E00-FRUIT-DN2", "E00-FRUIT-DA27"]);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "fruit");
  assert.equal(scene.title, "國王問修行成果");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "問");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["king"]);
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
  const altered = q.snippet.replace("納稅務農居士", "耕田居士");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
  // the two witnesses' second-person readings are different occupations and must never be merged into one quote
  assert.ok(!scene.quotes[0].snippet.includes("客民") && !scene.quotes[1].snippet.includes("居士"), "each quote stays with its own witness reading");
});

test("the four step cards are literal claim-story summaries, in story order and never merged", () => {
  const order = ["servant", "dependent", "deeper", "confession"];
  const entries = order.map((k) => extras.stepCards[k]);
  for (const entry of entries) {
    assert.equal(entry.sourceId, "C00-018-R9-01");
    assert.equal(entry.field, "story");
    assert.ok(entry.snippet.length >= 10, "step snippet is not trivial");
    assert.ok(claim.story.includes(entry.snippet), `claim.story lacks: ${entry.snippet}`);
  }
  const at = order.map((k) => claim.story.indexOf(extras.stepCards[k].snippet));
  for (let i = 1; i < at.length; i++) assert.ok(at[i - 1] < at[i], `${order[i - 1]} precedes ${order[i]} in the story`);
  assert.equal(new Set(entries.map((e) => e.snippet)).size, 4, "no two steps share a snippet");
  assert.ok(!extras.stepCards.servant.snippet.includes("漏盡"), "the servant step must not carry the deeper answer");
  assert.ok(!extras.stepCards.servant.snippet.includes("客民") && !extras.stepCards.servant.snippet.includes("居士"), "the servant step merges no variant occupation");
  assert.ok(!extras.stepCards.confession.snippet.includes("漏盡智證"), "the confession step carries only the confession");
});

test("the confession step keeps regret from erasing consequences, in the registry's own words", () => {
  const confession = extras.stepCards.confession.snippet;
  assert.ok(confession.includes("承認過錯與改變今後的行為很重要"), confession);
  assert.ok(confession.includes("但不等於已造成的傷害及障礙從未發生"), confession);
  assert.ok(confession.includes("本可當場得法眼淨"), confession);
});

test("negative: a step card bound to the wrong step or with altered wording fails", () => {
  const { servant, confession } = extras.stepCards;
  // Swapping the bindings would put the story's last summary first: the order check catches it.
  assert.ok(!(claim.story.indexOf(confession.snippet) < claim.story.indexOf(servant.snippet)), "swapped order must fail");
  const altered = servant.snippet.replace("禮敬", "供養");
  assert.notEqual(altered, servant.snippet);
  assert.ok(!claim.story.includes(altered), "altered servant snippet must not occur in claim.story");
  const erased = confession.snippet.replace("但不等於已造成的傷害及障礙從未發生", "已造成的傷害從未發生");
  assert.ok(!claim.story.includes(erased), "an erasure rewrite must not occur in claim.story");
});

test("every quote caption carries the claim/evidence ID, the actual field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeQuote(q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C00-018-R9-01"), cite);
  }
  for (const step of ["servant", "dependent", "deeper", "confession"]) {
    const entry = extras.stepCards[step];
    const cite = text.citeClaim(entry.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(entry.sourceId) && cite.includes(entry.field), cite);
  }
  // the field in the caption is the real field, not a fixed label: another field renders as itself
  assert.ok(text.citeClaim("differences").includes("differences") && !text.citeClaim("differences").includes("欄位：story"), "citeClaim renders the field it is given");
  assert.ok(text.citeQuote("E00-FRUIT-DN2", "support").includes("欄位：support"), "citeQuote renders the field it is given");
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

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "消除", "贖", "福報", "金錢", "捐款"];
test("modern adaptation text has no merit numbers, rankings, money or cancel-wrongs wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

const ERASES = /(悔過|承認過錯).{0,12}(消除|抹去|抹除|取消|從未發生)/;
test("modern adaptation text never says regret erases the consequences", () => {
  for (const s of adaptationStrings()) assert.ok(!ERASES.test(s), `erasure wording in: ${s}`);
  assert.ok(ERASES.test("悔過就把傷害消除了"), "erasure scan is sensitive");
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "問完得到功德點數，還能抵銷過錯";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no numbers, names or places beyond the registry, and invents no speech", () => {
  const digits = /[0-9０-９]/;
  // citation strings carry the claim ID (with digits) by design; they are citations, not invented numbers
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...strings(text).filter((s) => !s.includes("C00-018"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "世尊", "阿難", "耆婆", "摩竭陀", "阿闍世", "比丘"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "國王問完之後，悔過就把殺父的後果全部消除。";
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

test("no-JS page s/fruit.html shows the full story, all four steps in the story, and both sources", () => {
  const html = readFileSync(new URL("../../../s/fruit.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="fruit"'), "stage host present");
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
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("四個", "三個").replace("月圓之夜", "一個夜晚")), "mutated story must not be present");
});
