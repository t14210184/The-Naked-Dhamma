import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ROOT,
  PRODUCT_FORBIDDEN,
  loadRegistry,
  scanForbidden,
  scrubApparatus,
  scrubNegatedStatement,
  scrubRegistryStory,
} from "../../../scripts/build-v2.mjs";

// Holder-delegated ruling (2026-12-10): a negated registry claim statement (such as 「並非八種得分」 in C11-002-R9-03)
// is not a product mechanic. Only exact copies of the scene's own claim.statement are scrubbed from the product-scan
// copy, and only when every occurrence of every product-forbidden term inside it is immediately governed by a negator.
const reg = await loadRegistry(DEFAULT_ROOT);
const eightfoldClaim = reg.claims.find((c) => c.id === "C11-002-R9-03");
assert.ok(eightfoldClaim, "C11-002-R9-03 exists in registry");

const STMT = eightfoldClaim.statement;
const scan = (html, claim = eightfoldClaim) =>
  scanForbidden(
    scrubNegatedStatement(scrubApparatus(scrubRegistryStory(html, { claim }), { claim }), { claim }),
    "eightfold.html (product)",
    PRODUCT_FORBIDDEN,
  );
const refused = (html, claim = eightfoldClaim, term = "得分") =>
  assert.throws(() => scan(html, claim), { message: `forbidden term 「${term}」 in eightfold.html (product)` });

test("(a) the eightfold statement passes the scan after scrubNegatedStatement", () => {
  const html = [
    `<meta name="description" content="${STMT}">`,
    `<p class="lead">${STMT}</p>`,
    `<div class="col" data-col="said"><h3>經文說的</h3><p>${STMT}</p></div>`,
    `<script type="application/json" id="nd-scene">${JSON.stringify({ statement: STMT })}</script>`,
  ].join("\n");
  assert.doesNotThrow(() => scan(html));

  // HTML-escaped and JSON-escaped copies are also scrubbed for exact copies of claim.statement
  const quoted = { statement: '此處"並非得分"<test>' };
  const escapedHtml = [
    `<p>此處&quot;並非得分&quot;&lt;test&gt;</p>`,
    `<script>${JSON.stringify({ statement: quoted.statement }).replace(/</g, "\\u003c")}</script>`,
  ].join("\n");
  assert.doesNotThrow(() => scan(escapedHtml, quoted));
});

test("(b) a statement with an un-negated 得分 still fails", () => {
  const unnegated = { statement: "每支八種得分" };
  refused(`<p class="lead">${unnegated.statement}</p>`, unnegated);

  // One negated occurrence does not exempt an un-negated second occurrence
  const mixed = { statement: "並非八種得分，而是每支八種得分。" };
  refused(`<p class="lead">${mixed.statement}</p>`, mixed);
});

test("(c) a negated statement plus 得分 elsewhere on the page still fails", () => {
  refused(`<main><p class="lead">${STMT}</p><button>得分</button></main>`);
});

test("(d) a partial copy of the negated statement still fails", () => {
  refused(`<p>並非八種得分。</p>`);
  refused(`<p>八正道的八支是兩早期傳承共同保留的修行框架，並非八種得分</p>`);
  refused(`<main><p class="lead">${STMT}</p><p>並非八種得分。</p></main>`);
});

test("(e) a negator separated from the term by clause punctuation or >4 chars still fails", () => {
  for (const sep of ["，", "。", "；", "：", "、"]) {
    const separated = { statement: `這是修行框架，並非${sep}八種得分。` };
    refused(`<p class="lead">${separated.statement}</p>`, separated);
  }
  const tooFar = { statement: "這是修行框架，並非甲乙丙丁戊得分。" };
  refused(`<p class="lead">${tooFar.statement}</p>`, tooFar);

  const fourChars = { statement: "這是修行框架，並非甲乙丙丁得分。" };
  assert.doesNotThrow(() => scan(`<p class="lead">${fourChars.statement}</p>`, fourChars));
});

test("(f) another claim's statement is not scrubbed", () => {
  const otherNegatedStmt = "另一條經文的說法，並非八種得分。";
  refused(`<main><p class="lead">${STMT}</p><p>${otherNegatedStmt}</p></main>`, eightfoldClaim);

  const otherClaim = reg.claims.find((c) => c.id === "C02-001-R9-01");
  assert.ok(otherClaim, "C02-001-R9-01 exists in registry");
  refused(`<p class="lead">${STMT}</p>`, otherClaim);
});

test("allowed negators, blacklist preservation, and missing statement handling", () => {
  for (const neg of ["並非", "不是", "不等於", "不表示", "沒有"]) {
    const c = { statement: `這${neg}一種得分。` };
    assert.doesNotThrow(() => scan(`<p>${c.statement}</p>`, c), neg);
  }
  for (const nonNeg of ["各自", "兩本", "另一個"]) {
    const c = { statement: `${nonNeg}得分。` };
    refused(`<p>${c.statement}</p>`, c);
  }
  assert.ok(PRODUCT_FORBIDDEN.includes("得分"));
  assert.throws(() => scanForbidden("前得分後", "p", PRODUCT_FORBIDDEN), { message: "forbidden term 「得分」 in p" });

  const sample = `<p>${STMT}</p>`;
  assert.equal(scrubNegatedStatement(sample, { claim: {} }), sample);
  assert.equal(scrubNegatedStatement(sample, {}), sample);
});
