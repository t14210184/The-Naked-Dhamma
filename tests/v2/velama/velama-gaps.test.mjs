import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, SIDES, bothLaid, bothPlaced, complete, initialGame, reduceGame, toneFor } from "../../../runtime/stages/velama.mjs";

const lay = (into) => ({ type: "LAY", into });
const place = (beside) => ({ type: "PLACE", beside });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothLaid(game) is true only when BOTH laid.pali and laid.ma are true.

test("bothLaid is false for the initial game and after only one side", () => {
  assert.strictEqual(bothLaid(initialGame()), false);
  assert.strictEqual(bothLaid(run([lay("pali")])), false);
  assert.strictEqual(bothLaid(run([lay("ma")])), false);
});

test("bothLaid is true after laying out both sides, in either order, and stays true after retry", () => {
  assert.strictEqual(bothLaid(run([lay("pali"), lay("ma")])), true);
  assert.strictEqual(bothLaid(run([lay("ma"), lay("pali")])), true);
  assert.strictEqual(bothLaid(run([lay("pali"), lay("ma"), retry()])), true);
  assert.strictEqual(bothLaid(run([lay("ma"), retry(), lay("pali")])), true);
});

// b. bothPlaced / complete: complete only when both lists are laid AND both cards placed.

test("bothPlaced and complete track the full two-step flow", () => {
  assert.strictEqual(bothPlaced(initialGame()), false);
  assert.strictEqual(complete(run([lay("pali"), place("pali")])), false);
  assert.strictEqual(complete(run([lay("pali"), place("pali"), lay("ma"), place("ma")])), true);
  assert.strictEqual(bothPlaced(run([lay("pali"), place("pali"), lay("ma"), place("ma"), retry()])), true);
  assert.strictEqual(complete(run([lay("pali"), place("pali"), lay("ma"), place("ma"), retry()])), true);
});

// c. toneFor(game): exact object per current action, and null when nothing is up.

test("toneFor returns the exact object for a lay state", () => {
  assert.deepEqual(toneFor(run([lay("pali")])), {
    kind: "lay",
    side: "pali",
    seconds: 0.3,
    lowpass: 1200,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a place state", () => {
  assert.deepEqual(toneFor(run([lay("ma"), place("ma")])), {
    kind: "place",
    side: "ma",
    seconds: 0.5,
    lowpass: 800,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game and after retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([lay("pali"), place("pali"), retry()])), null);
});

// d. GAME_EVENTS and SIDES are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["LAY", "PLACE", "RETRY"]);
});

test("SIDES is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(SIDES), true);
  assert.deepEqual(SIDES, ["pali", "ma"]);
});
