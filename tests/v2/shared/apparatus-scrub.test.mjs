// The product-term scan exempts only exact verbatim registry apparatus (the claim's differences and limitations fields only).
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
