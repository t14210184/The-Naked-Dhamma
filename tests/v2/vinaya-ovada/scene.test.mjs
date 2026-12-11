import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import scene, { extras, text } from "../../../content/scenes/vinaya-ovada.scene.mjs";
import { CARDS } from "../../../runtime/stages/vinaya-ovada.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only
import { R9_CORE_EVIDENCE } from "../../../scripts/data/evidence-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-016-R9-01");
const evidence = (id) => R9_CORE_EVIDENCE.find((e) => e.id === id);
const EVIDENCE_FIELDS = ["title", "locator", "support", "independence"];
const CLAIM_FIELDS = ["statement", "story", "differences", "limitations"];
const WITNESSES = ["E51-PALI", "E51-DHARM", "E51-MAHI", "E51-SARVA", "E51-MAHA", "E51-MULA"];

// The registry field a quote snippet is bound to.
function boundField(witness, field) {
  return witness === "claim" ? claim[field] : evidence(witness)[field];
}
function allQuotes() {
  return [...scene.quotes, ...(scene.claimQuotes || []).map((q) => ({ ...q, witness: "claim" }))];
}
const cardById = (id) => scene.cards.find((c) => c.id === id);

// strings from the scene, split into registry-copied text and modern adaptation text
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") out.push(v("甲", "乙", "丙"));
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function adaptationStrings() {
  const { quotes, claimQuotes, cards, closing, witnessesShown, claim: c, id, related, ...rest } = scene;
  // Card and slot labels are modern design words; card snippets are registry text checked literally below.
  const cardLabels = (cards || []).flatMap((x) => [x.label, x.slotLabel]);
  const modern = strings({ ...rest, saw: closing.saw, cardLabels }).concat(strings(text));
  return modern;
}

test("claim and witnesses exist in the registry, are CORE, and each witness supports the claim", () => {
  assert.ok(claim, "claim registered");
  assert.equal(claim.scopeStatus, "CORE");
  assert.equal(scene.claim, claim.id);
  assert.deepEqual([...scene.witnessesShown].sort(), [...claim.witnessIds].sort());
  assert.deepEqual([...scene.witnessesShown], WITNESSES);
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(e, id);
    assert.equal(e.scopeStatus, "CORE", id);
    assert.ok(e.supportedClaimIds.includes(claim.id), id + " supports the claim");
  }
});

test("scene follows the frozen schema", () => {
  assert.equal(scene.id, "vinaya-ovada");
  assert.equal(scene.title, "半月教誡，請求與接受");
  for (const k of ["id", "title", "claim", "witnessesShown", "invite", "verbLabel", "labels", "staticFrames", "closing", "quotes", "related"]) assert.ok(k in scene, k);
  assert.equal(scene.verbLabel, "分");
  assert.ok(scene.labels.includes("現代改編"));
  assert.ok(scene.labels.includes("雙格示意"));
  assert.ok(scene.staticFrames.length >= 3 && scene.staticFrames.every((f) => typeof f.caption === "string" && f.caption.length > 8));
  assert.deepEqual(Object.keys(scene.closing).sort(), ["limits", "saw"]);
  assert.deepEqual(scene.related, ["salt"]);
  for (const f of scene.staticFrames) assert.ok(f.caption.endsWith("（示意）"), `static frame caption must end with （示意）: ${f.caption}`);
});

test("static frame art exists under assets/v2/vinaya-ovada and draws no text or face features", () => {
  const withArt = scene.staticFrames.filter((f) => f.art);
  assert.ok(withArt.length >= 1, "at least one static frame carries art");
  for (const f of withArt) {
    const p = new URL(`../../../assets/v2/vinaya-ovada/${f.art}`, import.meta.url);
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
  assert.deepEqual([...seen].sort(), [...WITNESSES].sort(), "every witness is quoted once or more, none merged away");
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
  const q = scene.quotes[3];
  const altered = q.snippet.replace("不求教誡", "不求教授");
  assert.notEqual(altered, q.snippet);
  assert.ok(!evidence(q.witness)[q.field].includes(altered), "mutated snippet must not occur either");
});

test("cards: ids and labels match the reducer, request carries every witness, acceptance carries only 受-wording witnesses", () => {
  assert.deepEqual(scene.cards.map((c) => c.id), [...CARDS]);
  assert.deepEqual(scene.cards.map((c) => c.label), ["請求卡", "接受卡"]);
  assert.deepEqual(scene.cards.map((c) => c.slotLabel), ["請求格", "接受格"]);
  const request = cardById("request");
  const acceptance = cardById("acceptance");
  assert.deepEqual(request.witnesses.map((w) => w.witness), WITNESSES, "request shows one row per witness, in registry order");
  assert.deepEqual(acceptance.witnesses.map((w) => w.witness), ["E51-DHARM", "E51-SARVA"], "acceptance shows only the transmissions whose wording carries 受");
  assert.ok(claim.differences.includes("四分及十誦另分求與受的戒條"), "registry basis for the acceptance rows");
  for (const row of request.witnesses) {
    assert.equal(row.field, "support", `request/${row.witness} field`);
    assert.ok(row.snippet.length >= 6, `request/${row.witness} snippet is not trivial`);
    assert.ok(evidence(row.witness).support.includes(row.snippet), `request/${row.witness}.support lacks: ${row.snippet}`);
    assert.ok(/詢問|求|乞|請/.test(row.snippet), `request/${row.witness} carries a seeking word: ${row.snippet}`);
    assert.ok(!row.snippet.includes("受"), `request/${row.witness} must not carry the acceptance word: ${row.snippet}`);
  }
  for (const row of acceptance.witnesses) {
    assert.equal(row.field, "support", `acceptance/${row.witness} field`);
    assert.ok(row.snippet.length >= 6, `acceptance/${row.witness} snippet is not trivial`);
    assert.ok(evidence(row.witness).support.includes(row.snippet), `acceptance/${row.witness}.support lacks: ${row.snippet}`);
    assert.ok(row.snippet.includes("受"), `acceptance/${row.witness} carries 受: ${row.snippet}`);
    assert.ok(!row.snippet.includes("求"), `acceptance/${row.witness} must not carry the request word: ${row.snippet}`);
  }
  const cross = acceptance.witnesses.find((w) => w.witness === "E51-SARVA");
  assert.ok(cross.snippet.includes("第152事"), "acceptance keeps its own numbered rule");
  const reqSarva = request.witnesses.find((w) => w.witness === "E51-SARVA");
  assert.ok(reqSarva.snippet.includes("第151事"), "request keeps its own numbered rule");
  assert.notEqual(reqSarva.snippet, cross.snippet, "the two numbered rules are never merged into one line");
});

test("negative: a card row bound to a wrong witness or the wrong card must fail", () => {
  for (const card of scene.cards) {
    for (const row of card.witnesses) {
      for (const other of scene.witnessesShown) {
        if (other === row.witness) continue;
        assert.ok(!evidence(other).support.includes(row.snippet), `${card.id}/${row.witness} snippet must not occur in ${other}.support: ${row.snippet}`);
      }
    }
  }
  const requestSnippets = new Set(cardById("request").witnesses.map((w) => w.snippet));
  for (const row of cardById("acceptance").witnesses) {
    assert.ok(!requestSnippets.has(row.snippet), "an acceptance snippet must not also be a request snippet: " + row.snippet);
    assert.ok(!row.snippet.includes("第151事"), "the request rule number must not appear on the acceptance card");
  }
  for (const row of cardById("request").witnesses) {
    assert.ok(!row.snippet.includes("第152事"), "the acceptance rule number must not appear on the request card");
  }
  const dharm = cardById("acceptance").witnesses.find((w) => w.witness === "E51-DHARM");
  const altered = dharm.snippet.replace("受教授", "受教誡");
  assert.notEqual(altered, dharm.snippet);
  assert.ok(!evidence("E51-DHARM").support.includes(altered), "mutated acceptance snippet must not occur");
});

test("every quote caption carries the claim/evidence ID, the field, and the 登錄摘要 mark", () => {
  for (const q of scene.quotes) {
    const cite = text.citeEvidence(scene.claim, q.witness, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes(q.witness) && cite.includes(q.field) && cite.includes("C11-016-R9-01"), cite);
  }
  for (const q of scene.claimQuotes || []) {
    const cite = text.citeClaim(scene.claim, q.field);
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    assert.ok(cite.includes("C11-016-R9-01") && cite.includes(q.field), cite);
  }
  for (const card of scene.cards) {
    const cite = text.citeClaim(scene.claim, "support");
    assert.ok(cite.includes("（登錄摘要，非經文逐字）"), cite);
    for (const row of card.witnesses) {
      const rowCite = text.citeEvidence(scene.claim, row.witness, row.field);
      assert.ok(rowCite.includes("（登錄摘要，非經文逐字）") && rowCite.includes(row.witness) && rowCite.includes(row.field), rowCite);
    }
  }
  assert.equal(text.tag, "現代改編／示意");
  assert.equal(text.modelTag, "雙格示意");
  assert.equal(text.summaryMark, "（登錄摘要，非經文逐字）");
});

test("the view carries no copy of the claim story; witness labels equal the registry titles", () => {
  assert.equal(extras.claimQuotes, undefined, "story text is rendered by the build, not duplicated here");
  for (const [id, label] of Object.entries(extras.witnessLabels)) assert.equal(label, evidence(id).title, id);
  assert.deepEqual(Object.keys(extras.witnessLabels).sort(), [...scene.witnessesShown].sort());
});

test("closing.limits and apparatus differences are the registry fields, verbatim", () => {
  assert.equal(scene.closing.limits, claim.limitations);
  assert.equal(extras.apparatus.differences, claim.differences);
});

test("the view draws its panel on a themed paper background and hit-tests the slot buttons themselves", () => {
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-ovada.view.mjs", import.meta.url), "utf8");
  assert.ok(src.includes('paperBackground("var(--note,#f1e6cc)")'), "panel must pass the theme colour to paperBackground");
  assert.ok(!src.includes("paperBackground()"), "the fixed cream default must not be used");
  assert.ok(src.includes("slotBtn.getBoundingClientRect()"), "drop targets are hit-tested by their own bounding box");
});

const FORBIDDEN = ["功德", "分數", "積分", "點數", "星等", "徽章", "排名", "排行", "計時", "倒數", "限時", "抵銷", "抵消", "金錢", "福報", "成就"];
test("modern adaptation text has no points, badges, timers or reward wording", () => {
  for (const s of adaptationStrings()) for (const w of FORBIDDEN) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
});

test("forbidden-term scan is sensitive (negative check)", () => {
  const fake = "分對格子可以得到功德點";
  assert.ok(FORBIDDEN.some((w) => fake.includes(w)));
});

test("modern text adds no Arabic numbers or invented person or place names beyond the registry", () => {
  const digits = /[0-9０-９]/;
  const noNumbers = [scene.invite, ...scene.staticFrames.map((f) => f.caption), scene.closing.saw, ...scene.cards.flatMap((c) => [c.label, c.slotLabel]), ...strings(text).filter((s) => !s.includes("（登錄摘要"))];
  for (const s of noNumbers) assert.ok(!digits.test(s), s);
  for (const s of adaptationStrings()) for (const w of ["佛", "世尊", "阿難", "比丘", "尼眾", "沙門"]) assert.ok(!s.includes(w), `"${w}" in: ${s}`);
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
  const invented = "請求之後必然當場接受教誡，兩者是同一件事。";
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

test("no-JS page s/vinaya-ovada.html shows the full story, the differences verbatim, and all sources", () => {
  const html = readFileSync(new URL("../../../s/vinaya-ovada.html", import.meta.url), "utf8");
  assert.ok(html.includes('data-stage="vinaya-ovada"'), "stage host present");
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
  assert.ok(html.includes("命題 C11-016-R9-01"), "claim id captioned on the built page");
  for (const id of scene.witnessesShown) {
    const e = evidence(id);
    assert.ok(html.includes(e.title), `source title present: ${e.title}`);
    assert.ok(html.includes(e.locator), `source locator present: ${e.locator}`);
    assert.ok(html.includes(e.support), `source support present: ${id}`);
    assert.ok(html.includes(e.url), `source url present: ${e.url}`);
    assert.ok(html.includes(e.independence), `source independence present: ${id}`);
  }
  for (const card of scene.cards) {
    for (const row of card.witnesses) assert.ok(html.includes(row.snippet), `card row present in sources: ${card.id}/${row.witness}`);
  }
  const art = readFileSync(new URL("../../../assets/v2/vinaya-ovada/calendar.svg", import.meta.url), "utf8").trim();
  assert.ok(html.includes(art), "static frame art embedded verbatim");
  // sensitivity: a mutated story must not be what the page shows
  assert.ok(!html.includes(claim.story.replace("沒有詢問布薩、也沒有求教誡", "沒有詢問布薩日、也沒有求教誡")), "mutated story must not be present");
});
