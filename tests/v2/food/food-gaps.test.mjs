import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, QUESTIONS, allChecked, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/food.mjs";

const check = (question) => ({ type: "CHECK", question });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allChecked(game) is true only when seen, heard and suspected are all true.

test("allChecked is false for the initial game", () => {
  assert.strictEqual(allChecked(initialGame()), false);
});

test("allChecked is false with only one question checked", () => {
  for (const q of QUESTIONS) assert.strictEqual(allChecked(run([check(q)])), false, q);
});

test("allChecked is false with only two questions checked", () => {
  assert.strictEqual(allChecked(run([check("seen"), check("heard")])), false);
  assert.strictEqual(allChecked(run([check("seen"), check("suspected")])), false);
  assert.strictEqual(allChecked(run([check("heard"), check("suspected")])), false);
});

test("allChecked is true after checking all three, in any order", () => {
  assert.strictEqual(allChecked(run([check("seen"), check("heard"), check("suspected")])), true);
  assert.strictEqual(allChecked(run([check("suspected"), check("seen"), check("heard")])), true);
  assert.strictEqual(allChecked(run([check("heard"), retry(), check("seen"), check("suspected"), check("heard")])), true);
});

test("allChecked is still true after RETRY once all three have been checked", () => {
  assert.strictEqual(allChecked(run([check("seen"), check("heard"), check("suspected"), retry()])), true);
  assert.strictEqual(allChecked(run([check("seen"), retry(), check("heard"), retry(), check("suspected"), retry()])), true);
});

// b. toneFor(game): exact object per focused question, and null for the initial game.

test("toneFor returns the exact object for a seen game", () => {
  assert.deepEqual(toneFor(run([check("seen")])), {
    kind: "check", question: "seen", seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true,
  });
});

test("toneFor returns the exact object for a heard game", () => {
  assert.deepEqual(toneFor(run([check("heard")])), {
    kind: "check", question: "heard", seconds: 0.5, lowpass: 1000, gain: 0.1, soft: true,
  });
});

test("toneFor returns the exact object for a suspected game", () => {
  assert.deepEqual(toneFor(run([check("suspected")])), {
    kind: "check", question: "suspected", seconds: 0.6, lowpass: 800, gain: 0.1, soft: true,
  });
});

test("toneFor returns null for the initial game and after RETRY", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([check("seen"), retry()])), null);
});

// c. GAME_EVENTS and QUESTIONS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["CHECK", "RETRY"]);
});

test("QUESTIONS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(QUESTIONS), true);
  assert.deepEqual(QUESTIONS, ["seen", "heard", "suspected"]);
});

// d. outcome: exact focused question, null for initial and after RETRY.

test("outcome mirrors the focus exactly", () => {
  for (const q of QUESTIONS) assert.strictEqual(outcome(run([check(q)])), q);
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([check("seen"), retry()])), null);
});
