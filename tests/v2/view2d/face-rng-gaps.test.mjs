import test from "node:test";
import assert from "node:assert/strict";
import { EXPRESSIONS, FACE, faceReduce, initialFace, shown } from "../../../runtime/view2d/expression.mjs";
import { BLINK_MAX_MS, BLINK_MIN_MS, blinkIntervals, hashSeed, mulberry32 } from "../../../runtime/view2d/rng.mjs";

test("a. SET with same name as current base while a reaction is running clears the reaction and returns a new face; with no reaction it returns the SAME object", () => {
  const f0 = initialFace();
  const f1 = faceReduce(f0, { type: "SET", name: "content" });
  assert.strictEqual(f1.base, "content");
  assert.strictEqual(f1.reaction, null);
  // Same base, no reaction running: identity (no-op).
  assert.strictEqual(faceReduce(f1, { type: "SET", name: "content" }), f1);

  const f2 = faceReduce(f1, { type: "REACT", name: "surprised" });
  assert.strictEqual(f2.base, "content");
  assert.strictEqual(f2.reaction, "surprised");
  assert.strictEqual(shown(f2), "surprised");

  // Same name as the current base, but a one-shot reaction is running:
  // must clear the reaction in a NEW object, and shown() falls back to the base.
  const f3 = faceReduce(f2, { type: "SET", name: "content" });
  assert.notStrictEqual(f3, f2);
  assert.strictEqual(f3.base, "content");
  assert.strictEqual(f3.reaction, null);
  assert.strictEqual(shown(f3), "content");

  // The input face is untouched, and re-SETTING the same base now (no reaction) is identity again.
  assert.strictEqual(f2.base, "content");
  assert.strictEqual(f2.reaction, "surprised");
  assert.strictEqual(shown(f2), "surprised");
  assert.strictEqual(faceReduce(f3, { type: "SET", name: "content" }), f3);

  // Same pin for every base/reaction pair, so a special case for one name cannot pass.
  for (const base of EXPRESSIONS) {
    const baseFace = faceReduce(initialFace(), { type: "SET", name: base });
    assert.strictEqual(baseFace.base, base);
    assert.strictEqual(baseFace.reaction, null);
    assert.strictEqual(faceReduce(baseFace, { type: "SET", name: base }), baseFace, `${base}: same SET without reaction`);
    for (const reaction of EXPRESSIONS) {
      const reacting = faceReduce(baseFace, { type: "REACT", name: reaction });
      assert.strictEqual(reacting.base, base, `${base}/${reaction}`);
      assert.strictEqual(reacting.reaction, reaction, `${base}/${reaction}`);
      const cleared = faceReduce(reacting, { type: "SET", name: base });
      assert.notStrictEqual(cleared, reacting, `${base}/${reaction}`);
      assert.strictEqual(cleared.base, base, `${base}/${reaction}`);
      assert.strictEqual(cleared.reaction, null, `${base}/${reaction}`);
      assert.strictEqual(shown(cleared), base, `${base}/${reaction}`);
    }
  }
});

test("b. REACT with the same name as the reaction already running returns the SAME object", () => {
  const f = faceReduce(initialFace(), { type: "SET", name: "curious" });
  const r1 = faceReduce(f, { type: "REACT", name: "grimace" });
  assert.notStrictEqual(r1, f);
  assert.strictEqual(r1.reaction, "grimace");
  assert.strictEqual(r1.base, "curious");

  // Same reaction name again: strict identity, not merely an equal copy.
  assert.strictEqual(faceReduce(r1, { type: "REACT", name: "grimace" }), r1);

  // A different reaction name does replace it (in a new object), pinning the contrast.
  const r2 = faceReduce(r1, { type: "REACT", name: "surprised" });
  assert.notStrictEqual(r2, r1);
  assert.strictEqual(r2.reaction, "surprised");
  assert.strictEqual(r2.base, "curious");
  assert.strictEqual(faceReduce(r2, { type: "REACT", name: "surprised" }), r2);

  // Same pin for every expression name as the running reaction.
  for (const name of EXPRESSIONS) {
    const running = faceReduce(f, { type: "REACT", name });
    assert.strictEqual(running.reaction, name);
    assert.strictEqual(faceReduce(running, { type: "REACT", name }), running, name);
  }
});

test("c. BLINK coerces ev.on to a strict boolean", () => {
  const off = faceReduce(initialFace(), { type: "SET", name: "neutral" });
  assert.strictEqual(off.blinking, false);

  // Numeric 1 must become the boolean true (strictEqual would fail for 1), in a new object.
  const onFrom1 = faceReduce(off, { type: "BLINK", on: 1 });
  assert.strictEqual(onFrom1.blinking, true);
  assert.notStrictEqual(onFrom1, off);

  // Numeric 0 from a blinking face must become the boolean false (strictEqual would fail for 0).
  const offFrom0 = faceReduce(onFrom1, { type: "BLINK", on: 0 });
  assert.strictEqual(offFrom0.blinking, false);
  assert.notStrictEqual(offFrom0, onFrom1);

  // Truthy non-boolean on an already-blinking face: coerced value is unchanged, so SAME object.
  assert.strictEqual(faceReduce(onFrom1, { type: "BLINK", on: 1 }), onFrom1);
  // Falsy non-boolean on an already-non-blinking face: likewise SAME object.
  assert.strictEqual(faceReduce(offFrom0, { type: "BLINK", on: 0 }), offFrom0);

  // Other truthy/falsy non-boolean values coerce the same way (not `on === true/false` checks).
  for (const on of [1, "yes", {}, []]) {
    const turnedOn = faceReduce(off, { type: "BLINK", on });
    assert.strictEqual(turnedOn.blinking, true);
    assert.strictEqual(faceReduce(turnedOn, { type: "BLINK", on }), turnedOn);
  }
  for (const on of [0, "", null, undefined, NaN]) {
    const blinkingFace = faceReduce(off, { type: "BLINK", on: true });
    const turnedOff = faceReduce(blinkingFace, { type: "BLINK", on });
    assert.strictEqual(turnedOff.blinking, false);
    assert.strictEqual(faceReduce(turnedOff, { type: "BLINK", on }), turnedOff);
  }

  // BLINK still does not disturb the expression state carried by spread.
  assert.strictEqual(onFrom1.base, "neutral");
  assert.strictEqual(onFrom1.reaction, null);
  assert.strictEqual(shown(onFrom1), "neutral");
});

test("d. FACE entries exactly equal the values in expression.mjs", () => {
  assert.deepEqual(FACE.neutral, { lid: 0, eyeScale: 1, browL: { dy: 0, rot: 0 }, browR: { dy: 0, rot: 0 }, mouth: "line", cheeks: false });
  assert.deepEqual(FACE.curious, { lid: 0, eyeScale: 1.05, browL: { dy: -2.6, rot: -9 }, browR: { dy: 0, rot: 0 }, mouth: "smirk", cheeks: false });
  assert.deepEqual(FACE.surprised, { lid: 0, eyeScale: 1.3, browL: { dy: -3.4, rot: -3 }, browR: { dy: -3.4, rot: 3 }, mouth: "open", cheeks: false });
  assert.deepEqual(FACE.grimace, { lid: 0.5, eyeScale: 0.95, browL: { dy: 1, rot: 15 }, browR: { dy: 1, rot: -15 }, mouth: "teeth", cheeks: false });
  assert.deepEqual(FACE.content, { lid: 0.38, eyeScale: 1, browL: { dy: -0.6, rot: -6 }, browR: { dy: -0.6, rot: 6 }, mouth: "smile", cheeks: true });

  // The whole table has exactly these five entries, no more and no fewer.
  assert.deepEqual([...Object.keys(FACE)].sort(), ["content", "curious", "grimace", "neutral", "surprised"]);
});

// Independent 32-bit FNV-1a reference using BigInt arithmetic modulo 2^32.
// Deliberately does NOT call hashSeed and does NOT use Math.imul.
function fnv1aReference(text) {
  const mask32 = 0xffffffffn;
  const prime = 0x01000193n;
  let h = 0x811c9dc5n;
  for (let i = 0; i < text.length; i++) {
    h ^= BigInt(text.charCodeAt(i));
    h = (h * prime) & mask32;
  }
  return Number(h);
}

test("e. hashSeed(\"\") is exactly 2166136261 and short strings equal the exact unsigned 32-bit FNV-1a values", () => {
  assert.strictEqual(hashSeed(""), 2166136261);
  // Sanity-check the reference itself against the known FNV offset basis for the empty string.
  assert.strictEqual(fnv1aReference(""), 2166136261);

  for (const s of ["", "a", "b", "ab", "abc", "salt", "drum", "x", "hello", "neutral", "puppet", "12345"]) {
    const expected = fnv1aReference(s);
    const actual = hashSeed(s);
    assert.strictEqual(actual, expected, JSON.stringify(s));
    assert.ok(Number.isInteger(actual), JSON.stringify(s));
    assert.ok(actual >= 0, JSON.stringify(s));
    assert.ok(actual <= 4294967295, JSON.stringify(s));
  }
});

test("f. mulberry32 treats its seed as ToUint32", () => {
  const take = (seed, n = 5) => {
    const r = mulberry32(seed);
    return Array.from({ length: n }, () => r());
  };

  // Required first-value equivalences.
  assert.strictEqual(mulberry32(NaN)(), mulberry32(0)());
  assert.strictEqual(mulberry32(-1)(), mulberry32(4294967295)());
  assert.strictEqual(mulberry32(2 ** 53)(), mulberry32(0)());

  // The whole sequence coincides, not just the first draw.
  assert.deepEqual(take(NaN), take(0));
  assert.deepEqual(take(-1), take(4294967295));
  assert.deepEqual(take(2 ** 53), take(0));

  // Further modulo-2^32 wraps of the same ToUint32 conversion.
  assert.deepEqual(take(4294967296 + 5), take(5));
  assert.deepEqual(take(-4294967296 + 7), take(7));
});

test("g. blinkIntervals(seed)() is an integer in [BLINK_MIN_MS, BLINK_MAX_MS) equal to BLINK_MIN_MS + Math.floor(mulberry32(seed)() * (BLINK_MAX_MS - BLINK_MIN_MS))", () => {
  assert.strictEqual(BLINK_MIN_MS, 3000);
  assert.strictEqual(BLINK_MAX_MS, 6000);
  assert.strictEqual(BLINK_MAX_MS - BLINK_MIN_MS, 3000);

  let roundingDistinguishingSeed = -1;
  let roundingDistinguishingProduct = NaN;

  for (let seed = 0; seed < 200; seed++) {
    const r = mulberry32(seed)();
    const expected = BLINK_MIN_MS + Math.floor(r * (BLINK_MAX_MS - BLINK_MIN_MS));
    const actual = blinkIntervals(seed)();
    assert.ok(Number.isInteger(actual), `seed ${seed}: ${actual}`);
    assert.ok(actual >= BLINK_MIN_MS && actual < BLINK_MAX_MS, `seed ${seed}: ${actual}`);
    assert.strictEqual(actual, expected, `seed ${seed}`);

    const product = r * 3000;
    const fractionalPart = product - Math.floor(product);
    if (fractionalPart >= 0.5 && roundingDistinguishingSeed === -1) {
      roundingDistinguishingSeed = seed;
      roundingDistinguishingProduct = product;
    }
  }

  // At least one searched seed must actually distinguish flooring from rounding.
  assert.ok(roundingDistinguishingSeed >= 0, "no seed in 0..199 had fractional part >= 0.5");

  const foundR = mulberry32(roundingDistinguishingSeed)();
  const foundProduct = foundR * 3000;
  assert.strictEqual(roundingDistinguishingProduct, foundProduct);
  assert.ok(foundProduct - Math.floor(foundProduct) >= 0.5, `seed ${roundingDistinguishingSeed}`);

  const floorValue = BLINK_MIN_MS + Math.floor(foundR * 3000);
  const roundValue = BLINK_MIN_MS + Math.round(foundR * 3000);
  assert.notStrictEqual(floorValue, roundValue);
  assert.strictEqual(blinkIntervals(roundingDistinguishingSeed)(), floorValue);
  assert.notStrictEqual(blinkIntervals(roundingDistinguishingSeed)(), roundValue);

  // Successive intervals also follow successive mulberry32 draws (the generator is not reset per call).
  for (let seed = 0; seed < 20; seed++) {
    const r = mulberry32(seed);
    const expectedSeq = Array.from({ length: 5 }, () => BLINK_MIN_MS + Math.floor(r() * (BLINK_MAX_MS - BLINK_MIN_MS)));
    const next = blinkIntervals(seed);
    const actualSeq = Array.from({ length: 5 }, () => next());
    assert.deepEqual(actualSeq, expectedSeq, `seed ${seed} sequence`);
  }
});
