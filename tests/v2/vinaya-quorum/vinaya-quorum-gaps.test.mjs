import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, MAX_SEATED, SIZES, SIZE_COUNTS, allTried, figureCount, initialGame, outcome, reduceGame, sizeForCount, toneFor, triedCount } from "../../../runtime/stages/vinaya-quorum.mjs";

const SEAT = () => ({ type: "SEAT" });
const UNSEAT = () => ({ type: "UNSEAT" });
const seats = (n) => Array.from({ length: n }, SEAT);
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried(game) is true only once every skeleton size has been reached since the last reset.

test("allTried is false for the initial game and after each partial climb", () => {
  assert.strictEqual(allTried(initialGame()), false);
  for (const n of [4, 5, 10, 19]) assert.strictEqual(allTried(run(seats(n))), false, `after ${n} seats`);
});

test("allTried is true once twenty figures have been seated (passing every skeleton size)", () => {
  assert.strictEqual(allTried(run(seats(20))), true);
  assert.strictEqual(triedCount(run(seats(20))), 4);
});

test("allTried stays true after unseating back to an empty mat", () => {
  const g = run([...seats(20), ...Array.from({ length: 20 }, UNSEAT)]);
  assert.strictEqual(allTried(g), true);
  assert.strictEqual(figureCount(g), 0);
  assert.strictEqual(outcome(g), null);
});

// b. sizeForCount: exact skeleton ids at 4/5/10/20, null elsewhere.

test("sizeForCount has exact values at the skeleton sizes", () => {
  assert.strictEqual(sizeForCount(4), "four");
  assert.strictEqual(sizeForCount(5), "five");
  assert.strictEqual(sizeForCount(10), "ten");
  assert.strictEqual(sizeForCount(20), "twenty");
});

test("sizeForCount is null between sizes and out of range", () => {
  for (const n of [0, 1, 2, 3, 6, 7, 8, 9, 11, 12, 19, 21, 100, -1]) assert.strictEqual(sizeForCount(n), null, `count ${n}`);
  assert.strictEqual(sizeForCount(null), null);
  assert.strictEqual(sizeForCount(undefined), null);
  assert.strictEqual(sizeForCount("four"), null);
});

// c. GAME_EVENTS, SIZES, SIZE_COUNTS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SEAT", "UNSEAT"]);
});

test("SIZES and SIZE_COUNTS are frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(SIZES), true);
  assert.deepEqual(SIZES, ["four", "five", "ten", "twenty"]);
  assert.strictEqual(Object.isFrozen(SIZE_COUNTS), true);
  assert.deepEqual(SIZE_COUNTS, { four: 4, five: 5, ten: 10, twenty: 20 });
  assert.strictEqual(MAX_SEATED, 20);
});

// d. toneFor: complete exact object per direction, and null without a valid direction.

test("toneFor returns the exact object for a seat direction", () => {
  assert.deepEqual(toneFor(run(seats(4)), "seat"), {
    kind: "seat",
    seated: 4,
    seconds: 0.4,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for an unseat direction", () => {
  assert.deepEqual(toneFor(run(seats(4)), "unseat"), {
    kind: "unseat",
    seated: 4,
    seconds: 0.5,
    lowpass: 800,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor is null for a missing or unknown direction and for a null game", () => {
  const g = run(seats(4));
  assert.strictEqual(toneFor(g), null);
  assert.strictEqual(toneFor(g, null), null);
  assert.strictEqual(toneFor(g, "SEAT"), null);
  assert.strictEqual(toneFor(null, "seat"), null);
  assert.strictEqual(toneFor(undefined, "unseat"), null);
});
