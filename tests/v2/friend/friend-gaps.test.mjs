import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, STEP_COUNT, bothTried, friendSteps, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/friend.mjs";

const join = () => ({ type: "JOIN" });
const step = () => ({ type: "STEP" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothTried(game) is true only when BOTH tried.alone and tried.together are true.

test("bothTried is false for the initial game and after JOIN alone", () => {
  assert.strictEqual(bothTried(initialGame()), false);
  assert.strictEqual(bothTried(run([join()])), false);
});

test("bothTried is false after only alone steps", () => {
  assert.strictEqual(bothTried(run([step()])), false);
  assert.strictEqual(bothTried(run([step(), step(), step()])), false);
});

test("bothTried is false after only together steps", () => {
  assert.strictEqual(bothTried(run([join(), step()])), false);
  assert.strictEqual(bothTried(run([join(), step(), step(), step()])), false);
});

test("bothTried is true after alone then together (either explicit retry or mid-walk join)", () => {
  assert.strictEqual(bothTried(run([step(), retry(), join(), step()])), true);
  assert.strictEqual(bothTried(run([step(), join(), step()])), true);
});

test("bothTried is true after together then alone", () => {
  assert.strictEqual(bothTried(run([join(), step(), retry(), step()])), true);
});

test("bothTried is still true after RETRY once both ways have been tried", () => {
  assert.strictEqual(bothTried(run([step(), join(), step(), retry()])), true);
  assert.strictEqual(bothTried(run([join(), step(), retry(), step(), retry()])), true);
});

// b. toneFor(game): exact objects per mode, and null for the initial game.

test("toneFor returns the exact object for a beside game (joined, no step yet)", () => {
  assert.deepEqual(toneFor(run([join()])), { kind: "walk", mode: "beside", seconds: 0.35, lowpass: 1200, gain: 0.1, soft: true });
});

test("toneFor returns the exact object for an alone game", () => {
  assert.deepEqual(toneFor(run([step()])), { kind: "walk", mode: "alone", seconds: 0.4, lowpass: 1300, gain: 0.1, soft: true });
});

test("toneFor returns the exact object for a together game", () => {
  assert.deepEqual(toneFor(run([join(), step()])), { kind: "walk", mode: "together", seconds: 0.5, lowpass: 1100, gain: 0.1, soft: true });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS is frozen with exact contents; STEP_COUNT is the exact model constant.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["JOIN", "STEP", "RETRY"]);
});

test("STEP_COUNT is the exact path length in steps", () => {
  assert.strictEqual(STEP_COUNT, 3);
});

// d. outcome / friendSteps exact values across the walk.

test("outcome is exact across the walk", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([join()])), "beside");
  assert.strictEqual(outcome(run([step()])), "alone");
  assert.strictEqual(outcome(run([join(), step()])), "together");
  assert.strictEqual(outcome(run([step(), join()])), "together");
  assert.strictEqual(outcome(run([step(), retry()])), null);
});

test("friendSteps is null while waiting and equals the learner steps once joined", () => {
  assert.strictEqual(friendSteps(initialGame()), null);
  assert.strictEqual(friendSteps(run([step(), step()])), null);
  assert.strictEqual(friendSteps(run([join()])), 0);
  assert.strictEqual(friendSteps(run([step(), join(), step()])), 2);
  assert.strictEqual(friendSteps(run([join(), step(), step(), step()])), 3);
});
