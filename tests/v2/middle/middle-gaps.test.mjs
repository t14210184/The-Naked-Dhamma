import test from "node:test";
import assert from "node:assert/strict";
import { ENDS, GAME_EVENTS, POSITIONS, allVisited, bothEndsTried, chainDone, initialGame, outcome, reduceGame, toneFor, visitedCount } from "../../../runtime/stages/middle.mjs";

const move = (to) => ({ type: "MOVE", to });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothEndsTried(game) is true only when BOTH visited.exists and visited.nothing are true.

test("bothEndsTried is false for the initial game", () => {
  assert.strictEqual(bothEndsTried(initialGame()), false);
});

test("bothEndsTried is false after visiting only the exists end", () => {
  assert.strictEqual(bothEndsTried(run([move("exists")])), false);
});

test("bothEndsTried is false after visiting only the nothing end", () => {
  assert.strictEqual(bothEndsTried(run([move("nothing")])), false);
});

test("bothEndsTried is false after the arising and ceasing steps but neither end", () => {
  assert.strictEqual(bothEndsTried(run([move("arises"), move("ceases")])), false);
});

test("bothEndsTried is true after exists, then nothing (with or without retry)", () => {
  assert.strictEqual(bothEndsTried(run([move("exists"), move("nothing")])), true);
  assert.strictEqual(bothEndsTried(run([move("exists"), retry(), move("nothing")])), true);
});

test("bothEndsTried is true after nothing, then exists (with or without retry)", () => {
  assert.strictEqual(bothEndsTried(run([move("nothing"), move("exists")])), true);
  assert.strictEqual(bothEndsTried(run([move("nothing"), retry(), move("exists")])), true);
});

test("bothEndsTried is still true after RETRY once both ends have been visited", () => {
  assert.strictEqual(bothEndsTried(run([move("exists"), move("nothing"), retry()])), true);
  assert.strictEqual(bothEndsTried(run([move("nothing"), move("exists"), retry()])), true);
});

// b. chainDone(game) is true only when BOTH steps have been visited; allVisited needs both parts.

test("chainDone is false initially, after one step, and after only the two ends", () => {
  assert.strictEqual(chainDone(initialGame()), false);
  assert.strictEqual(chainDone(run([move("arises")])), false);
  assert.strictEqual(chainDone(run([move("ceases")])), false);
  assert.strictEqual(chainDone(run([move("exists"), move("nothing")])), false);
});

test("chainDone is true after arising then ceasing, in either order, and stays true after retry", () => {
  assert.strictEqual(chainDone(run([move("arises"), move("ceases")])), true);
  assert.strictEqual(chainDone(run([move("ceases"), move("arises")])), true);
  assert.strictEqual(chainDone(run([move("arises"), move("ceases"), retry()])), true);
});

test("allVisited is true only when both ends and both steps have been visited", () => {
  assert.strictEqual(allVisited(run([move("exists"), move("nothing"), move("arises")])), false);
  assert.strictEqual(allVisited(run([move("arises"), move("ceases"), move("exists")])), false);
  assert.strictEqual(allVisited(run([move("exists"), move("nothing"), move("arises"), move("ceases")])), true);
  assert.strictEqual(allVisited(run([move("ceases"), move("arises"), move("nothing"), move("exists"), retry()])), true);
});

test("visitedCount counts visited places exactly", () => {
  assert.strictEqual(visitedCount(initialGame()), 0);
  assert.strictEqual(visitedCount(run([move("exists")])), 1);
  assert.strictEqual(visitedCount(run([move("exists"), move("exists")])), 1);
  assert.strictEqual(visitedCount(run([move("exists"), retry(), move("arises")])), 2);
  assert.strictEqual(visitedCount(run(POSITIONS.map(move))), 4);
});

// c. toneFor(game): complete exact object per place, and null for the initial game.

test("toneFor returns the exact object for an exists game", () => {
  assert.deepEqual(toneFor(run([move("exists")])), {
    kind: "move",
    position: "exists",
    seconds: 0.4,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a nothing game", () => {
  assert.deepEqual(toneFor(run([move("nothing")])), {
    kind: "move",
    position: "nothing",
    seconds: 0.4,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for an arises game", () => {
  assert.deepEqual(toneFor(run([move("arises")])), {
    kind: "move",
    position: "arises",
    seconds: 0.55,
    lowpass: 900,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a ceases game", () => {
  assert.deepEqual(toneFor(run([move("ceases")])), {
    kind: "move",
    position: "ceases",
    seconds: 0.55,
    lowpass: 700,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game and after retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([move("arises"), retry()])), null);
});

// d. GAME_EVENTS, POSITIONS and ENDS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["MOVE", "RETRY"]);
});

test("POSITIONS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(POSITIONS), true);
  assert.deepEqual(POSITIONS, ["exists", "arises", "ceases", "nothing"]);
});

test("ENDS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(ENDS), true);
  assert.deepEqual(ENDS, ["exists", "nothing"]);
});

// e. outcome: exact value per place, null in the middle.

test("outcome has exact values for every place and null in the middle", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([move("exists")])), "exists");
  assert.strictEqual(outcome(run([move("nothing")])), "nothing");
  assert.strictEqual(outcome(run([move("arises")])), "arises");
  assert.strictEqual(outcome(run([move("ceases")])), "ceases");
  assert.strictEqual(outcome(run([move("arises"), retry()])), null);
});
