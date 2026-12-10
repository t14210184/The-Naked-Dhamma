// The product-term scan exempts only exact verbatim registry apparatus: the claim's differences and limitations fields, and the support field of the scene's own shown witnesses.
// Negative cases: product mechanics outside that text, short fragments, and near-copies must still be caught.
import test from "node:test";
import assert from "node:assert/strict";
import { scrubApparatus, scanForbidden, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";

const v = { claim: { differences: "巴利本說國王成就無學五支者布施有大果。", limitations: "不得把布施寫成功德排行榜之類的工具。" } };
const scan = (h) => scanForbidden(scrubApparatus(h, v), "t (product)", PRODUCT_FORBIDDEN);

test("verbatim registry apparatus in HTML and JSON payload passes the product scan", () => {
  const html = `<p>${v.claim.differences}</p><p>${v.claim.limitations}</p><script type="application/json">${JSON.stringify(v.claim)}</script>`;
  assert.doesNotThrow(() => scan(html));
});
test("product terms outside registry text still fail", () => {
  assert.throws(() => scan(`<p>${v.claim.differences}</p><button>領取徽章</button>`), /徽章/);
  assert.throws(() => scan(`<p>本週排行</p>`), /排行/);
});
test("a reworded near-copy of registry text is not exempt", () => {
  assert.throws(() => scan(`<p>國王成就無學五支，布施有大果。</p>`), /成就/);
});
test("short fragments are never scrubbed", () => {
  const w = { claim: { differences: "成就" } };
  assert.throws(() => scanForbidden(scrubApparatus("<p>成就</p>", w), "t", PRODUCT_FORBIDDEN), /成就/);
});
test("the claim statement and other fields are never exempt, even verbatim", () => {
  const c = { claim: { statement: "古經說國王成就五支者布施有大果。", differences: "差異欄位文字很長。" } };
  assert.throws(() => scanForbidden(scrubApparatus(`<p>${c.claim.statement}</p>`, c), "t", PRODUCT_FORBIDDEN), /成就/);
});

// Evidence support field (經文支持) of the scene's own shown witnesses: same exact-copy rule, nothing wider.
const ws = { claim: {}, witnesses: [{ id: "E-A", support: "13–14：各群體成就使梵行具足，恆河趨海喻。", summary: "摘要裡的國王成就五支者。" }] };
test("verbatim support field of a shown witness passes the product scan (HTML and JSON payload)", () => {
  const html = `<dd>${ws.witnesses[0].support}</dd><script type="application/json">${JSON.stringify({ support: ws.witnesses[0].support })}</script>`;
  assert.doesNotThrow(() => scanForbidden(scrubApparatus(html, ws), "t", PRODUCT_FORBIDDEN));
});
test("support of a witness that is not shown is not exempt", () => {
  assert.throws(() => scanForbidden(scrubApparatus(`<dd>${ws.witnesses[0].support}</dd>`, { claim: {}, witnesses: [] }), "t", PRODUCT_FORBIDDEN), /成就/);
});
test("other evidence fields are never exempt, even verbatim", () => {
  assert.throws(() => scanForbidden(scrubApparatus(`<p>${ws.witnesses[0].summary}</p>`, ws), "t", PRODUCT_FORBIDDEN), /成就/);
});
test("a near-copy of the support field and product terms beside it still fail", () => {
  assert.throws(() => scanForbidden(scrubApparatus(`<dd>13–14：各群體成就，使梵行具足。</dd>`, ws), "t", PRODUCT_FORBIDDEN), /成就/);
  assert.throws(() => scanForbidden(scrubApparatus(`<dd>${ws.witnesses[0].support}</dd><b>解鎖成就</b>`, ws), "t", PRODUCT_FORBIDDEN), /成就/);
});
