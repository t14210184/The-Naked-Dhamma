import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, STEPS, allSeen, initialGame, reduceGame, toneFor } from "../../../runtime/stages/brahma.mjs";

const view = (step) => ({ type: "VIEW", step });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allSeen(game) is true only when every step has been viewed at least once.

test("allSeen is false for the initial game", () => {
  assert.strictEqual(allSeen(initialGame()), false);
});

test("allSeen is false after viewing only the first step", () => {
  assert.strictEqual(allSeen(run([view("first")])), false);
});

test("allSeen is false when exactly one step is still unseen", () => {
  for (const missing of STEPS) {
    const g = run(STEPS.filter((s) => s !== missing).map(view));
    assert.strictEqual(allSeen(g), false, `missing ${missing}`);
  }
});

test("allSeen is true after viewing every step in timeline order", () => {
  assert.strictEqual(allSeen(run(STEPS.map(view))), true);
});

test("allSeen is true after viewing every step in reverse order", () => {
  assert.strictEqual(allSeen(run([...STEPS].reverse().map(view))), true);
});

test("allSeen is still true after RETRY once every step has been viewed", () => {
  assert.strictEqual(allSeen(run([...STEPS.map(view), retry()])), true);
  assert.strictEqual(allSeen(run([view("first"), retry(), ...STEPS.map(view)])), true);
});

// b. toneFor(game): exact object for a viewing step, and null otherwise.

test("toneFor returns the exact object for the first step", () => {
  assert.deepEqual(toneFor(run([view("first")])), {
    kind: "view",
    step: "first",
    seconds: 0.4,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for the release step", () => {
  assert.deepEqual(toneFor(run([view("release")])), {
    kind: "view",
    step: "release",
    seconds: 0.4,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game and after RETRY", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([view("net"), retry()])), null);
});

// c. GAME_EVENTS and STEPS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["VIEW", "RETRY"]);
});

test("STEPS is frozen with exact contents, in arrival order", () => {
  assert.strictEqual(Object.isFrozen(STEPS), true);
  assert.deepEqual(STEPS, ["first", "wish", "creator", "followers", "memory", "net", "release"]);
});
