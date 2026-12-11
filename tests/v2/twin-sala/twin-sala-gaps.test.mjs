import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, KINDS, bothLaidOut, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/twin-sala.mjs";

const lay = (kind) => ({ type: "LAY_OUT", kind });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothLaidOut(game) is true only when BOTH laidOut.flowers and laidOut.teaching are true.

test("bothLaidOut is false for the initial game", () => {
  assert.strictEqual(bothLaidOut(initialGame()), false);
});

test("bothLaidOut is false after laying out only flowers", () => {
  assert.strictEqual(bothLaidOut(run([lay("flowers")])), false);
});

test("bothLaidOut is false after laying out only teaching", () => {
  assert.strictEqual(bothLaidOut(run([lay("teaching")])), false);
});

test("bothLaidOut is true after flowers, then teaching", () => {
  assert.strictEqual(bothLaidOut(run([lay("flowers"), lay("teaching")])), true);
  assert.strictEqual(bothLaidOut(run([lay("flowers"), retry(), lay("teaching")])), true);
});

test("bothLaidOut is true after teaching, then flowers", () => {
  assert.strictEqual(bothLaidOut(run([lay("teaching"), lay("flowers")])), true);
  assert.strictEqual(bothLaidOut(run([lay("teaching"), retry(), lay("flowers")])), true);
});

test("bothLaidOut is still true after RETRY once both kinds have been laid out", () => {
  assert.strictEqual(bothLaidOut(run([lay("flowers"), lay("teaching"), retry()])), true);
  assert.strictEqual(bothLaidOut(run([lay("teaching"), lay("flowers"), retry()])), true);
  assert.strictEqual(bothLaidOut(run([lay("flowers"), retry(), lay("teaching"), retry()])), true);
  assert.strictEqual(bothLaidOut(run([lay("teaching"), retry(), lay("flowers"), retry()])), true);
});

// b. toneFor(game): complete exact object per kind, and null for the initial game.

test("toneFor returns the exact object for a flowers game", () => {
  assert.deepEqual(toneFor(run([lay("flowers")])), {
    kind: "lay-out",
    way: "flowers",
    seconds: 0.5,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a teaching game", () => {
  assert.deepEqual(toneFor(run([lay("teaching")])), {
    kind: "lay-out",
    way: "teaching",
    seconds: 0.65,
    lowpass: 850,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS and KINDS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["LAY_OUT", "RETRY"]);
});

test("KINDS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(KINDS), true);
  assert.deepEqual(KINDS, ["flowers", "teaching"]);
});

// d. outcome: exact values per front kind, and null for the initial game and after retry.

test("outcome has exact values for flowers and teaching", () => {
  assert.strictEqual(outcome(run([lay("flowers")])), "flowers");
  assert.strictEqual(outcome(run([lay("teaching")])), "teaching");
});

test("outcome is null for the initial game and after retry", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([lay("flowers"), retry()])), null);
});
