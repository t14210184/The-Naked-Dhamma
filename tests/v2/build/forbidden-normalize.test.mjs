import test from "node:test";
import assert from "node:assert/strict";
import { scanForbidden, normalizeForScan, FORBIDDEN_TERMS, PRODUCT_FORBIDDEN } from "../../../scripts/build-v2.mjs";

test("scanForbidden catches zero-width, HTML-split and full-width evasion (default terms)", () => {
  assert.throws(() => scanForbidden("四\u200B十里", "test"), /forbidden term/);
  assert.throws(() => scanForbidden("四十<b>里</b>", "test"), /forbidden term/);
  assert.throws(() => scanForbidden("阿\u200D能\uFEFF訶", "test"), /forbidden term/);
  assert.throws(() => scanForbidden("陀<span>舍</span>羅\u00AD訶", "test"), /forbidden term/);
});

test("scanForbidden catches full-width, case and zero-width evasion (PRODUCT_FORBIDDEN)", () => {
  assert.throws(() => scanForbidden("ｓｔｒｅａｋ", "test", PRODUCT_FORBIDDEN), /forbidden term/);
  assert.throws(() => scanForbidden("Streak", "test", PRODUCT_FORBIDDEN), /forbidden term/);
  assert.throws(() => scanForbidden("ＳＴＲＥＡＫ", "test", PRODUCT_FORBIDDEN), /forbidden term/);
  assert.throws(() => scanForbidden("count\u200Bdown", "test", PRODUCT_FORBIDDEN), /forbidden term/);
});

test("scanForbidden allows clean text", () => {
  assert.doesNotThrow(() => scanForbidden("鼓裂了。修修看？", "test"));
  assert.doesNotThrow(() => scanForbidden("the drum is patched", "test", PRODUCT_FORBIDDEN));
  // FORBIDDEN_TERMS is the default terms argument
  assert.ok(Array.isArray(FORBIDDEN_TERMS));
});

test("normalizeForScan strips zero-width characters and HTML tags after NFKC", () => {
  assert.equal(normalizeForScan("四\u200B十<i>里</i>"), "四十里");
});
