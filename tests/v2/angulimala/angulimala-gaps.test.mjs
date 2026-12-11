import test from "node:test";
import assert from "node:assert/strict";
import { STATIONS, GAME_EVENTS, bothSeen, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/angulimala.mjs";

const move = (to) => ({ type: "MOVE", to });
const back = () => ({ type: "BACK" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothSeen(game) is true only when BOTH seen.walk and seen.harm are true.

test("bothSeen is false for the initial game", () => {
  assert.strictEqual(bothSeen(initialGame()), false);
});

test("bothSeen is false after moving only to the walk position", () => {
  assert.strictEqual(bothSeen(run([move("walk")])), false);
});

test("bothSeen is false after moving only to the harm position", () => {
  assert.strictEqual(bothSeen(run([move("harm")])), false);
});

test("bothSeen is true after moving to walk, then harm", () => {
  assert.strictEqual(bothSeen(run([move("walk"), move("harm")])), true);
  assert.strictEqual(bothSeen(run([move("walk"), back(), move("harm")])), true);
});

test("bothSeen is true after moving to harm, then walk", () => {
  assert.strictEqual(bothSeen(run([move("harm"), move("walk")])), true);
  assert.strictEqual(bothSeen(run([move("harm"), back(), move("walk")])), true);
});

test("bothSeen is still true after BACK once both positions have been seen", () => {
  assert.strictEqual(bothSeen(run([move("walk"), move("harm"), back()])), true);
  assert.strictEqual(bothSeen(run([move("harm"), move("walk"), back()])), true);
  assert.strictEqual(bothSeen(run([move("walk"), back(), move("harm"), back()])), true);
  assert.strictEqual(bothSeen(run([move("harm"), back(), move("walk"), back()])), true);
});

// b. toneFor(game): complete exact object per station, and null for the initial game.

test("toneFor returns the exact object for a walk game", () => {
  assert.deepEqual(toneFor(run([move("walk")])), {
    kind: "step",
    station: "walk",
    seconds: 0.4,
    lowpass: 1200,
    gain: 0.1,
    plink: false,
  });
});

test("toneFor returns the exact object for a harm game", () => {
  assert.deepEqual(toneFor(run([move("harm")])), {
    kind: "calm",
    station: "harm",
    seconds: 0.9,
    lowpass: 800,
    gain: 0.09,
    plink: false,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS and STATIONS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["MOVE", "BACK"]);
});

test("STATIONS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(STATIONS), true);
  assert.deepEqual(STATIONS, ["walk", "harm"]);
});

// d. outcome: exact values for walk and harm, null at the start.

test("outcome has exact values for walk and harm", () => {
  assert.strictEqual(outcome(run([move("walk")])), "feet-stopped");
  assert.strictEqual(outcome(run([move("harm")])), "harm-ceased");
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([move("walk"), back()])), null);
});
