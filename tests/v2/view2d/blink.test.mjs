import test from "node:test";
import assert from "node:assert/strict";
import { BLINK_MAX_MS, BLINK_MIN_MS, BREATH_MAX_S, BREATH_MIN_S, blinkIntervals, breathSeconds, hashSeed, mulberry32 } from "../../../runtime/view2d/rng.mjs";

test("mulberry32 is deterministic and in [0,1)", () => {
  const a = mulberry32(42), b = mulberry32(42);
  for (let i = 0; i < 500; i++) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
});

test("blink intervals: seeded schedule is identical per seed and always 3-6 s", () => {
  const take = (seed, n) => { const f = blinkIntervals(seed); return Array.from({ length: n }, f); };
  assert.deepEqual(take(7, 200), take(7, 200));
  assert.notDeepEqual(take(7, 20), take(8, 20));
  for (const v of take(123, 2000)) { assert.ok(Number.isInteger(v)); assert.ok(v >= BLINK_MIN_MS && v < BLINK_MAX_MS, String(v)); }
  // lock known values so an accidental generator change is noticed
  assert.deepEqual(take(1, 3), [4881, 3008, 4582]);
  assert.equal(breathSeconds(1), 2.4);
});

test("blink intervals actually vary (not a constant)", () => {
  const f = blinkIntervals(9);
  assert.ok(new Set(Array.from({ length: 30 }, f)).size > 10);
});

test("breath cycle is 2-4 s and per-seed deterministic", () => {
  for (let s = 0; s < 300; s++) {
    const v = breathSeconds(s);
    assert.ok(v >= BREATH_MIN_S && v <= BREATH_MAX_S, `${s}:${v}`);
    assert.equal(v, breathSeconds(s));
  }
  assert.ok(new Set(Array.from({ length: 50 }, (_, s) => breathSeconds(s))).size > 5);
});

test("hashSeed is stable", () => {
  assert.equal(hashSeed("salt"), hashSeed("salt"));
  assert.notEqual(hashSeed("salt"), hashSeed("drum"));
});
