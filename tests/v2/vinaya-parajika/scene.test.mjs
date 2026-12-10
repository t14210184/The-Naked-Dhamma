import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vinaya-parajika.scene.mjs";
import { WITNESSES } from "../../../runtime/stages/vinaya-parajika.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-006-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const W = ["E11-PM-pali", "E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha", "E11-PM-mula"];

// The registry field a quote snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, claimQuotes, cards, sharedRows, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Card labels are modern design words; card snippets are registry text checked literally below.
  const cardLabels = (cards || []).map((x) => x.label);
  const modern = strings({ ...rest, saw: closing.saw, cardLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], W);
  assert.deepEqual([...WITNESSES], W);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "vinaya-parajika");
  assert.equal(scene.title, "四重戒的對讀桌");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "放");
  assert.ok(scene.labels.includes("示意模型"));
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["vinaya-uposatha", "salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("static frame art exists under assets/v2/vinaya-parajika and draws no text or face features", () => {
  const withArt = scene.staticFrames.filter((f) => f.art);
  assert.ok(withArt.length >= 1, "at least one static frame carries art");
  for (const f of withArt) {
    const p = new URL(`../../../assets/v2/vinaya-parajika/${f.art}`, import.meta.url);
    assert.ok(existsSync(p), f.art);
    const svg = readFileSync(p, "utf8");
    assert.ok(!svg.includes("<text"), "art carries no invented text");
    assert.ok(!/eye|mouth|眉|眼/.test(svg), "art draws no facial features");
  }
});

test("every quote snippet occurs literally in the named registry field of its witness", () => {
  assert.ok(scene.quotes.length >= 2);
  const seen = new Set();
  for (const q of allQuotes()) {
    if (q.witness === "claim") {
      assert.ok(CLAIM_FIELDS.includes(q.field), q.field);
    } else {
      assert.ok(scene.witnessesShown.includes(q.witness), q.witness);
      assert.ok(EVIDENCE_FIELDS.includes(q.field), q.field);
      seen.add(q.witness);
    }
    const value = boundField(q.witness, q.field);
    assert.equal(typeof value, "string", `${q.witness}.${q.field}`);
    assert.ok(q.snippet.length >= 6, "snippet is not trivial: " + q.snippet);
    assert.ok(value.includes(q.snippet), `${q.witness}.${q.field} lacks: ${q.snippet}`);
  }
  assert.deepEqual([...seen].sort(), [...W].sort(), "every witness is quoted once or more, none merged away");
});

test("negative: a quote bound to a wrong witness must fail the literal check", () => {
  for (const q of scene.quotes) {
    for (const other of scene.witnessesShown) {
      if (other === q.witness) continue;
      assert.ok(!evidence(other)[q.field].includes(q.snippet), `${q.witness} snippet must not occur in ${other}.${q.field}: ${q.snippet}`);
    }
  }
  for (const cq of scene.claimQuotes || []) {
    for (const id of scene.witnessesShown) {
      assert.ok(!evidence(id).support.includes(cq.snippet), `claim snippet must not occur in ${id}.support: ${cq.snippet}`);
    }
  }
  const q = scene.quotes[0];
  const altered = q.snippet.replace("未證而自稱上人法", "未證而自稱聖人法");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: one card per witness, in claim order, with four literal rule rows bound to its own witness", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), W);
  for (const card of scene.cards) {
    assert.equal(card.rules.length, 4, `${card.id} shows four rules`);
    for (const row of card.rules) {
      assert.equal(row.field, "support", `${card.id} field`);
      const value = evidence(card.id).support;
      assert.equal(typeof value, "string");
      assert.ok(row.snippet.length >= 4, `${card.id} snippet is not trivial`);
      assert.ok(value.includes(row.snippet), `${card.id}.support lacks: ${row.snippet}`);
    }
  }
});

test("negative: a card row bound to a wrong witness must fail the literal check", () => {
  // Distinctive rows are unique to their own book; binding any of them elsewhere must fail.
  const distinctive = [
    ["E11-PM-pali", "未捨學處而行性交，乃至畜生"],
    ["E11-PM-dharm", "村落或閑靜處不與、盜心取；以王及大臣處置的程度描述"],
    ["E11-PM-mahi-a", "同學戒法，戒羸不捨而行婬法"],
    ["E11-PM-mahi-b", "不與取名盜物；另列輸金罪等王法後果"],
    ["E11-PM-sarva", "空無所有而自稱過人法；不應共事；除增上慢"],
    ["E11-PM-maha", "未知未見自稱過人聖法；除增上慢；不共住"],
    ["E11-PM-mula", "此本明列人或人胎，故意斷命或勸死，彼因死者"],
  ];
  for (const [owner, snippet] of distinctive) {
    const card = scene.cards.find((c) => c.id === owner);
    assert.ok(card.rules.some((r) => r.snippet === snippet), `${owner} carries its distinctive row`);
    assert.ok(evidence(owner).support.includes(snippet), `${owner} contains its row`);
    for (const other of scene.witnessesShown) {
      if (other === owner) continue;
      assert.ok(!evidence(other).support.includes(snippet), `${owner} snippet must not occur in ${other}.support`);
    }
  }
  const card = scene.cards.find((c) => c.id === "E11-PM-pali");
  const altered = card.rules[0].snippet.replace("乃至畜生", "乃至禽獸");
  assert.notEqual(altered, card.rules[0].snippet);
  assert.ok(!evidence("E11-PM-pali").support.includes(altered), "mutated card row must not occur");
});

test("shared rows are literal claim story text, kept apart from every single book", () => {
  assert.equal(scene.sharedRows.length, 4);
  for (const row of scene.sharedRows) {
    assert.equal(row.field, "story");
    assert.ok(claim.story.includes(row.snippet), `shared snippet literal in story: ${row.snippet}`);
    assert.ok(row.snippet.length >= 6, "shared snippet is not trivial");
  }
  assert.ok(scene.sharedRows[0].snippet.includes("未捨戒而行性交"));
  assert.ok(scene.sharedRows[3].snippet.includes("虛稱自己具備"));
  for (const row of scene.sharedRows) {
    const card = scene.cards.find((c) => c.id === "E11-PM-mula");
    assert.ok(!card.rules.some((r) => r.snippet === row.snippet), "shared row is not copied into a card row");
  }
});

test("the fourth rule keeps the shared exclusion wording only through registry snippets", () => {
  for (const card of scene.cards) {
    assert.ok(card.rules[3].snippet.includes("除增"), `${card.id} fourth row carries its own exclusion wording`);
    assert.ok(evidence(card.id).support.includes(card.rules[3].snippet));
  }
  const cq = (scene.claimQuotes || []).find((q) => q.field === "story");
  assert.ok(cq && cq.snippet.includes("排除增上慢"));
  assert.ok(claim.story.includes(cq.snippet));
  const dq = (scene.claimQuotes || []).find((q) => q.field === "differences");
  assert.ok(dq && dq.snippet.includes("不算兩個獨立部派"));
  assert.ok(claim.differences.includes(dq.snippet), "differences snippet is verbatim apparatus");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-006-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-006-R9-01") && cite.includes(q.field), cite);
  }
  for (const row of scene.sharedRows) {
    const cite = text.citeClaim(scene.claim, row.field);
    assert.ok(cite.includes("C11-006-R9-01") && cite.includes(row.field), cite);
  }
  for (const card of scene.cards) {
    for (const row of card.rules) {
      const cite = text.citeEvidence(scene.claim, card.id, row.field);
      assert.ok(cite.includes("（登錄摘要，非經文逐字）") && cite.includes(card.id) && cite.includes(row.field), cite);
    }
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "示意模型");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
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
  const altered = q.snippet.replace("上人法", "聖人法");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered));
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "金錢", "福報", "成就"];
test("modern adaptation text has no points, badges, timers or reward wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "放對卡片可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no Arabic numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...scene.cards.map((c) => c.label), ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "世尊", "阿難"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "虛稱證悟的人一律不得進入僧團共住。";
  const registryText = [claim.statement, claim.story, claim.differences, claim.limitations];
  assert.ok(!registryText.some((t) => t.includes(invented)) && !invented.includes("示意"));
});

test("the last static caption points to the sources instead of paraphrasing doctrine", () => {
  const last = scene.staticFrames[scene.staticFrames.length - 1].caption;
  assert.ok(last.includes("登錄摘要（非經文逐字）見下方出處"));
});

test("scene has no executable parts besides the readout formatters in the view text", () => {
  for (const v of Object.values(scene)) assert.notEqual(typeof v, "function");
});

test("no invented dialogue: adaptation strings contain no quotation attribution", () => {
  for (const s of adaptationStrings()) {
    assert.ok(!/佛陀(說|道|告訴|回答)/.test(s), s);
    assert.ok(!s.includes("：『") && !s.includes("「佛"), s);
  }
});

test("no-JS page s/vinaya-parajika.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/vinaya-parajika.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vinaya-parajika"'), "stage host present");
  assert.ok(html.includes("現代改編／示意"), "modern-adaptation label present");
  assert.ok(html.includes(claim.statement), "statement present");
  assert.ok(html.includes(claim.story), "full story present");
  assert.ok(html.includes(claim.differences), "differences present verbatim");
  assert.ok(html.includes(claim.limitations), "limitations present verbatim");
  assert.ok(html.includes(scene.closing.saw), "what-you-saw present");
  for (const f of scene.staticFrames) assert.ok(html.includes(f.caption), `frame caption present: ${f.caption}`);
  for (const q of allQuotes()) {
    assert.ok(html.includes(q.snippet), `quote present: ${q.snippet}`);
  }
  for (const id of scene.witnessesShown) assert.ok(html.includes(id), `quote witness id captioned: ${id}`);
  assert.ok(html.includes("登錄摘要，不是經文原句"), "quote captions carry the 登錄摘要 mark");
  assert.ok(html.includes("命題 C11-006-R9-01"), "claim id captioned on the built page");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
    assert.ok(html.includes(e.independence), `source independence present: ${id}`);
  }
  for (const card of scene.cards) {
    for (const row of card.rules) assert.ok(html.includes(row.snippet), `card row present in sources: ${card.id}`);
  }
  for (const row of scene.sharedRows) assert.ok(html.includes(row.snippet), `shared row present: ${row.snippet}`);
  const art = readFileSync(new URL("../../../assets/v2/vinaya-parajika/cards.svg", import.meta.url), "utf8").trim();
  assert.ok(html.includes(art), "static frame art embedded verbatim");
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("未捨戒而行性交", "未捨戒而行不淨行")), "mutated story must not be present");
});
