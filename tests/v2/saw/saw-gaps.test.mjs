import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, PANELS, allShown, initialGame, nextPanel, reduceGame, toneFor } from "../../../runtime/stages/saw.mjs";

const step = (panel) => ({ type: "STEP", card: panel, into: panel });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allShown(game) is true only when ALL THREE panels are shown.

test("allShown is false for the initial game", () => {
  assert.strictEqual(allShown(initialGame()), false);
});

test("allShown is false after only the first panel", () => {
  assert.strictEqual(allShown(run([step("vede")])), false);
});

test("allShown is false after only the first two panels", () => {
  assert.strictEqual(allShown(run([step("vede"), step("turn")])), false);
});

test("allShown is true after all three panels in story order", () => {
  assert.strictEqual(allShown(run([step("vede"), step("turn"), step("saw")])), true);
  assert.strictEqual(allShown(run([step("vede"), retry(), step("turn"), retry(), step("saw")])), true);
});

test("allShown is still true after RETRY once every panel has been shown", () => {
  assert.strictEqual(allShown(run([step("vede"), step("turn"), step("saw"), retry()])), true);
});

// b. toneFor(game): complete exact object per panel, and null for the initial game.

test("toneFor returns the exact object for a vede game", () => {
  assert.deepEqual(toneFor(run([step("vede")])), {
    kind: "step",
    panel: "vede",
    seconds: 0.4,
    lowpass: 1000,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a turn game", () => {
  assert.deepEqual(toneFor(run([step("vede"), step("turn")])), {
    kind: "step",
    panel: "turn",
    seconds: 0.5,
    lowpass: 900,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns the exact object for a saw game", () => {
  assert.deepEqual(toneFor(run([step("vede"), step("turn"), step("saw")])), {
    kind: "step",
    panel: "saw",
    seconds: 0.6,
    lowpass: 800,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game and after a retry", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([step("vede"), retry()])), null);
});

// c. GAME_EVENTS and PANELS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["STEP", "RETRY"]);
});

test("PANELS is frozen with exact contents in story order", () => {
  assert.strictEqual(Object.isFrozen(PANELS), true);
  assert.deepEqual(PANELS, ["vede", "turn", "saw"]);
});

// d. nextPanel walks the story order and ends at null.

test("nextPanel returns each panel in order, then null", () => {
  assert.strictEqual(nextPanel(initialGame()), "vede");
  assert.strictEqual(nextPanel(run([step("vede")])), "turn");
  assert.strictEqual(nextPanel(run([step("vede"), step("turn")])), "saw");
  assert.strictEqual(nextPanel(run([step("vede"), step("turn"), step("saw")])), null);
  assert.strictEqual(nextPanel(run([step("vede"), retry()])), "turn", "retry does not rewind the order");
});
