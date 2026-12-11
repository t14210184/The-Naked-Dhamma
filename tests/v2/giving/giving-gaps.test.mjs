import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, PORTION_COUNT, RECIPIENTS, allGiven, bothTried, givenCount, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/giving.mjs";

const give = (to) => ({ type: "HAND_OUT", to });
const hoard = () => ({ type: "HOARD" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothTried(game) is true only when BOTH tried.sharing and tried.hoarding are true.

test("bothTried is false for the initial game", () => {
  assert.strictEqual(bothTried(initialGame()), false);
});

test("bothTried is false after handing out only", () => {
  assert.strictEqual(bothTried(run([give("first")])), false);
  assert.strictEqual(bothTried(run([give("first"), give("second"), give("third")])), false);
});

test("bothTried is false after hoarding only", () => {
  assert.strictEqual(bothTried(run([hoard()])), false);
});

test("bothTried is true after sharing, then (retry) hoarding", () => {
  assert.strictEqual(bothTried(run([give("first"), retry(), hoard()])), true);
});

test("bothTried is true after hoarding, then sharing", () => {
  assert.strictEqual(bothTried(run([hoard(), give("second")])), true);
  assert.strictEqual(bothTried(run([hoard(), retry(), give("second")])), true);
});

test("bothTried is still true after RETRY once both ways have been tried", () => {
  assert.strictEqual(bothTried(run([give("first"), retry(), hoard(), retry()])), true);
  assert.strictEqual(bothTried(run([hoard(), give("third"), retry()])), true);
});

// b. toneFor(game): complete exact object per mode, and null for the initial game.

test("toneFor returns the exact object for a sharing game", () => {
  assert.deepEqual(toneFor(run([give("first")])), {
    kind: "handout",
    mode: "sharing",
    seconds: 0.4,
    lowpass: 1500,
    gain: 0.12,
    plink: true,
  });
});

test("toneFor returns the exact object for a hoarding game", () => {
  assert.deepEqual(toneFor(run([hoard()])), {
    kind: "handout",
    mode: "hoarding",
    seconds: 0.7,
    lowpass: 700,
    gain: 0.1,
    plink: false,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS, RECIPIENTS and PORTION_COUNT are frozen / exact.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["HAND_OUT", "HOARD", "RETRY"]);
});

test("RECIPIENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(RECIPIENTS), true);
  assert.deepEqual(RECIPIENTS, ["first", "second", "third"]);
});

test("PORTION_COUNT is the tray model constant", () => {
  assert.strictEqual(PORTION_COUNT, 3);
});

// d. outcome / allGiven / givenCount: exact values.

test("outcome has exact values for sharing, hoarding and the initial game", () => {
  assert.strictEqual(outcome(run([give("third")])), "shared");
  assert.strictEqual(outcome(run([hoard()])), "hoarded");
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([give("first"), retry()])), null);
});

test("allGiven and givenCount have exact values", () => {
  assert.strictEqual(givenCount(initialGame()), 0);
  assert.strictEqual(allGiven(initialGame()), false);
  assert.strictEqual(givenCount(run([give("first"), give("second")])), 2);
  assert.strictEqual(allGiven(run([give("first"), give("second")])), false);
  assert.strictEqual(givenCount(run([give("first"), give("second"), give("third")])), 3);
  assert.strictEqual(allGiven(run([give("first"), give("second"), give("third")])), true);
  assert.strictEqual(givenCount(run([hoard()])), 0);
});
