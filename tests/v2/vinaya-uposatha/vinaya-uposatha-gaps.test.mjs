import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, SIZES, SIZE_COUNTS, allTried, figureCount, initialGame, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-uposatha.mjs";

const out = (size) => ({ type: "SET_OUT", size });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried(game) is true only when every size has been tried.

test("allTried is false for the initial game and after any single size", () => {
  assert.strictEqual(allTried(initialGame()), false);
  for (const size of SIZES) assert.strictEqual(allTried(run([out(size)])), false, size);
});

test("allTried is false after any three sizes, true after all four in either order", () => {
  assert.strictEqual(allTried(run([out("one"), out("two"), out("three")])), false);
  assert.strictEqual(allTried(run([out("four"), out("three"), out("two")])), false);
  assert.strictEqual(allTried(run(SIZES.map(out))), true);
  assert.strictEqual(allTried(run([...SIZES].reverse().map(out))), true);
});

test("allTried is still true after RETRY once every size has been tried", () => {
  assert.strictEqual(allTried(run([...SIZES.map(out), retry()])), true);
  assert.strictEqual(allTried(run([out("four"), retry(), out("one"), retry(), out("three"), out("two"), retry()])), true);
});

// b. toneFor(game): exact object per size, and null when nothing is on the seats.

test("toneFor returns the exact object for each size", () => {
  for (const size of SIZES) {
    assert.deepEqual(toneFor(run([out(size)])), {
      kind: "set-out",
      size,
      seconds: 0.4,
      lowpass: 1000,
      gain: 0.1,
      soft: true,
    }, size);
  }
});

test("toneFor returns null for the initial game and after a retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([out("one"), retry()])), null);
});

// c. SIZES, SIZE_COUNTS and GAME_EVENTS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SET_OUT", "RETRY"]);
});

test("SIZES is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(SIZES), true);
  assert.deepEqual(SIZES, ["one", "two", "three", "four"]);
});

test("SIZE_COUNTS is frozen with exact contents: two and three are distinct counts", () => {
  assert.strictEqual(Object.isFrozen(SIZE_COUNTS), true);
  assert.deepEqual(SIZE_COUNTS, { one: 1, two: 2, three: 3, four: 4 });
});

// d. figureCount: exact seat count for each size, and 0 when nothing is set out.

test("figureCount has exact values for every size", () => {
  assert.strictEqual(figureCount(run([out("one")])), 1);
  assert.strictEqual(figureCount(run([out("two")])), 2);
  assert.strictEqual(figureCount(run([out("three")])), 3);
  assert.strictEqual(figureCount(run([out("four")])), 4);
});

test("figureCount is 0 for the initial game, after a retry, and for null", () => {
  assert.strictEqual(figureCount(initialGame()), 0);
  assert.strictEqual(figureCount(run([out("four"), retry()])), 0);
  assert.strictEqual(figureCount(null), 0);
});

test("triedCount counts distinct sizes tried since the last reset", () => {
  assert.strictEqual(triedCount(run([out("two"), out("two"), out("three")])), 2);
  assert.strictEqual(triedCount(run(SIZES.map(out))), 4);
});
