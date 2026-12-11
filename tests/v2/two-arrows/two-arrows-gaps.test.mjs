import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, SLOTS, TILES, bothPlaced, bothTried, initialGame, outcome, reduceGame, sortedAsDescribed, toneFor } from "../../../runtime/stages/two-arrows.mjs";

const place = (tile, slot) => ({ type: "PLACE", tile, slot });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. bothTried(game) is true only when BOTH tried.body and tried.mind are true.

test("bothTried is false for the initial game", () => {
  assert.strictEqual(bothTried(initialGame()), false);
});

test("bothTried is false after placing only the body card", () => {
  assert.strictEqual(bothTried(run([place("body", "first")])), false);
});

test("bothTried is false after placing only the mind card", () => {
  assert.strictEqual(bothTried(run([place("mind", "second")])), false);
});

test("bothTried is true after placing body then mind (either order)", () => {
  assert.strictEqual(bothTried(run([place("body", "first"), place("mind", "second")])), true);
  assert.strictEqual(bothTried(run([place("mind", "second"), place("body", "first")])), true);
  assert.strictEqual(bothTried(run([place("body", "first"), retry(), place("mind", "second")])), true);
});

test("bothTried is still true after RETRY once both cards have been placed", () => {
  assert.strictEqual(bothTried(run([place("body", "first"), place("mind", "second"), retry()])), true);
  assert.strictEqual(bothTried(run([place("body", "first"), retry(), place("mind", "second"), retry()])), true);
});

// b. bothPlaced / sortedAsDescribed / outcome matrix.

test("bothPlaced is false with only one card placed, true with both", () => {
  assert.strictEqual(bothPlaced(run([place("body", "first")])), false);
  assert.strictEqual(bothPlaced(run([place("body", "first"), place("mind", "second")])), true);
  assert.strictEqual(bothPlaced(run([place("body", "first"), place("mind", "second"), retry()])), false);
});

test("sortedAsDescribed holds only for body=first and mind=second", () => {
  assert.strictEqual(sortedAsDescribed(run([place("body", "first"), place("mind", "second")])), true);
  assert.strictEqual(sortedAsDescribed(run([place("body", "second"), place("mind", "second")])), false);
  assert.strictEqual(sortedAsDescribed(run([place("body", "first"), place("mind", "first")])), false);
  assert.strictEqual(sortedAsDescribed(run([place("body", "second"), place("mind", "first")])), false);
  assert.strictEqual(sortedAsDescribed(initialGame()), false);
});

test("outcome is sorted, mixed, or null exactly as bothPlaced/sortedAsDescribed imply", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([place("body", "first")])), null);
  assert.strictEqual(outcome(run([place("body", "first"), place("mind", "second")])), "sorted");
  assert.strictEqual(outcome(run([place("body", "second"), place("mind", "first")])), "mixed");
});

// c. toneFor(game): exact object whenever a card is placed, null otherwise.

test("toneFor returns the exact object for a placed game", () => {
  assert.deepEqual(toneFor(run([place("body", "first")])), {
    kind: "place",
    seconds: 0.3,
    lowpass: 1200,
    gain: 0.08,
    plink: true,
  });
});

test("toneFor returns null for the initial game and after retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("body", "first"), retry()])), null);
});

// d. GAME_EVENTS, TILES and SLOTS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["PLACE", "RETRY"]);
});

test("TILES is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(TILES), true);
  assert.deepEqual(TILES, ["body", "mind"]);
});

test("SLOTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(SLOTS), true);
  assert.deepEqual(SLOTS, ["first", "second"]);
});

// e. swap semantics pinned down exactly.

test("placing onto an occupied slot swaps; placing onto an empty slot just moves", () => {
  assert.deepEqual(run([place("mind", "first"), place("body", "first")]).placed, { body: "first", mind: null });
  assert.deepEqual(run([place("body", "first"), place("mind", "second"), place("body", "second")]).placed, { body: "second", mind: "first" });
  assert.deepEqual(run([place("body", "first"), place("body", "second")]).placed, { body: "second", mind: null });
});
