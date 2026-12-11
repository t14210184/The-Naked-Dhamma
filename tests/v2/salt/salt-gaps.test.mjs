import test from "node:test";
import assert from "node:assert/strict";
import { CONTAINERS, GAME_EVENTS, WATER_UNITS, bothTried, concentration, initialGame, reduceGame, toneFor } from "../../../runtime/stages/salt.mjs";

const pour = (into) => ({ type: "POUR", into });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothTried(game) is true only when BOTH tried.cup and tried.river are true.

test("bothTried is false for the initial game", () => {
  assert.strictEqual(bothTried(initialGame()), false);
});

test("bothTried is false after pouring only into the cup", () => {
  assert.strictEqual(bothTried(run([pour("cup")])), false);
});

test("bothTried is false after pouring only into the river", () => {
  assert.strictEqual(bothTried(run([pour("river")])), false);
});

test("bothTried is true after pouring into the cup, then the river", () => {
  assert.strictEqual(bothTried(run([pour("cup"), pour("river")])), true);
  assert.strictEqual(bothTried(run([pour("cup"), retry(), pour("river")])), true);
});

test("bothTried is true after pouring into the river, then the cup", () => {
  assert.strictEqual(bothTried(run([pour("river"), pour("cup")])), true);
  assert.strictEqual(bothTried(run([pour("river"), retry(), pour("cup")])), true);
});

test("bothTried is still true after RETRY once both containers have been tried", () => {
  assert.strictEqual(bothTried(run([pour("cup"), pour("river"), retry()])), true);
  assert.strictEqual(bothTried(run([pour("river"), pour("cup"), retry()])), true);
  assert.strictEqual(bothTried(run([pour("cup"), retry(), pour("river"), retry()])), true);
  assert.strictEqual(bothTried(run([pour("river"), retry(), pour("cup"), retry()])), true);
});

// b. toneFor(game): complete exact object per container, and null for the initial game.

test("toneFor returns the exact object for a cup game", () => {
  assert.deepEqual(toneFor(run([pour("cup")])), {
    kind: "pour",
    container: "cup",
    seconds: 0.45,
    lowpass: 1400,
    gain: 0.12,
    plink: true,
  });
});

test("toneFor returns the exact object for a river game", () => {
  assert.deepEqual(toneFor(run([pour("river")])), {
    kind: "pour",
    container: "river",
    seconds: 1.1,
    lowpass: 900,
    gain: 0.1,
    plink: false,
  });
});

test("toneFor returns null for the initial game", () => {
  assert.strictEqual(toneFor(initialGame()), null);
});

// c. GAME_EVENTS, CONTAINERS and WATER_UNITS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["POUR", "RETRY"]);
});

test("CONTAINERS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(CONTAINERS), true);
  assert.deepEqual(CONTAINERS, ["cup", "river"]);
});

test("WATER_UNITS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(WATER_UNITS), true);
  assert.deepEqual(WATER_UNITS, { cup: 1, river: 1000 });
});

// d. concentration: exact values for "cup" and "river", null for unknown and for null.

test("concentration has exact values for cup and river", () => {
  assert.strictEqual(concentration("cup"), 1);
  assert.strictEqual(concentration("river"), 0.001);
  assert.strictEqual(concentration("river"), 1 / 1000);
});

test("concentration is null for an unknown container", () => {
  assert.strictEqual(concentration("sea"), null);
});

test("concentration is null for null", () => {
  assert.strictEqual(concentration(null), null);
});
