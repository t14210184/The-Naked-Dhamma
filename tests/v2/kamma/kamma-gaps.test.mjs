import test from "node:test";
import assert from "node:assert/strict";
import { CASES, CASE_COUNT, GAME_EVENTS, allObserved, initialGame, observedCount, outcome, reduceGame, toneFor } from "../../../runtime/stages/kamma.mjs";

const observe = (person) => ({ type: "OBSERVE", person });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allObserved(game) is true only when ALL FOUR observed flags are true.

test("allObserved is false for the initial game and after one, two or three people", () => {
  assert.strictEqual(allObserved(initialGame()), false);
  assert.strictEqual(allObserved(run([observe("first")])), false);
  assert.strictEqual(allObserved(run([observe("first"), observe("second")])), false);
  assert.strictEqual(allObserved(run([observe("first"), observe("second"), observe("third")])), false);
  assert.strictEqual(allObserved(run([observe("fourth"), observe("third"), observe("second")])), false);
});

test("allObserved is true after observing all four people, in either order", () => {
  assert.strictEqual(allObserved(run([observe("first"), observe("second"), observe("third"), observe("fourth")])), true);
  assert.strictEqual(allObserved(run([observe("fourth"), observe("third"), observe("second"), observe("first")])), true);
  assert.strictEqual(allObserved(run([observe("second"), observe("fourth"), observe("first"), observe("third")])), true);
});

test("allObserved is still true after RETRY once all four people have been observed", () => {
  assert.strictEqual(allObserved(run([observe("first"), observe("second"), observe("third"), observe("fourth"), retry()])), true);
  assert.strictEqual(allObserved(run([observe("first"), observe("second"), retry(), observe("third"), observe("fourth"), retry()])), true);
});

// b. toneFor(game): complete exact object per person in front, and null for the initial game.

test("toneFor returns the exact object for a first-person game", () => {
  assert.deepEqual(toneFor(run([observe("first")])), {
    kind: "observe",
    person: "first",
    seconds: 0.4,
    lowpass: 1100,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a fourth-person game, and null after retry", () => {
  assert.deepEqual(toneFor(run([observe("fourth")])), {
    kind: "observe",
    person: "fourth",
    seconds: 0.4,
    lowpass: 1100,
    gain: 0.1,
    soft: true,
  });
  assert.strictEqual(toneFor(run([observe("fourth"), retry()])), null);
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS, CASES and CASE_COUNT are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["OBSERVE", "RETRY"]);
});

test("CASES is frozen with exact contents and CASE_COUNT matches it", () => {
  assert.strictEqual(Object.isFrozen(CASES), true);
  assert.deepEqual(CASES, ["first", "second", "third", "fourth"]);
  assert.strictEqual(CASE_COUNT, 4);
  assert.strictEqual(CASE_COUNT, CASES.length);
});

// d. observedCount: exact values along a run, outcome mirrors the person in front.

test("observedCount has exact values for zero through four observed people", () => {
  assert.strictEqual(observedCount(initialGame()), 0);
  assert.strictEqual(observedCount(run([observe("second")])), 1);
  assert.strictEqual(observedCount(run([observe("second"), observe("third")])), 2);
  assert.strictEqual(observedCount(run([observe("second"), observe("third"), observe("fourth")])), 3);
  assert.strictEqual(observedCount(run([observe("second"), observe("third"), observe("fourth"), observe("first")])), 4);
  // re-observing a person already in front or already observed never inflates the count
  assert.strictEqual(observedCount(run([observe("second"), observe("second"), retry(), observe("second")])), 1);
});

test("outcome is exactly the person in front, or null", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([observe("third")])), "third");
  assert.strictEqual(outcome(run([observe("third"), observe("first")])), "first");
  assert.strictEqual(outcome(run([observe("third"), retry()])), null);
});
