import test from "node:test";
import assert from "node:assert/strict";
import { AGGREGATE_IDS, GAME_EVENTS, allViewed, initialGame, isViewed, reduceGame, toneFor, viewedCount } from "../../../runtime/stages/anatta.mjs";

const openWin = (aggregate) => ({ type: "OPEN", aggregate });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allViewed(game) is true only when every viewed flag is true.

test("allViewed is false for the initial game and after viewing only some tiles", () => {
  assert.strictEqual(allViewed(initialGame()), false);
  assert.strictEqual(allViewed(run([openWin("form")])), false);
  assert.strictEqual(allViewed(run([openWin("form"), openWin("feeling"), openWin("perception"), openWin("formation")])), false);
});

test("allViewed is true after opening every tile, in either order, and stays true after RETRY", () => {
  assert.strictEqual(allViewed(run(AGGREGATE_IDS.map(openWin))), true);
  assert.strictEqual(allViewed(run([...AGGREGATE_IDS].reverse().map(openWin))), true);
  assert.strictEqual(allViewed(run([...AGGREGATE_IDS.map(openWin), retry()])), true);
  assert.strictEqual(allViewed(run([...AGGREGATE_IDS.map(openWin), retry(), openWin("form")])), true);
});

// b. viewedCount / isViewed exact values.

test("viewedCount counts distinct viewed tiles; reopening does not double-count", () => {
  assert.strictEqual(viewedCount(initialGame()), 0);
  assert.strictEqual(viewedCount(run([openWin("form"), openWin("form")])), 1);
  assert.strictEqual(viewedCount(run([openWin("form"), retry(), openWin("form")])), 1);
  assert.strictEqual(viewedCount(run(AGGREGATE_IDS.map(openWin))), 5);
  assert.strictEqual(isViewed(run([openWin("form")]), "feeling"), false);
  assert.strictEqual(isViewed(run([openWin("form")]), "sea"), false);
});

// c. toneFor(game): complete exact object for an open window, and null otherwise.

test("toneFor returns the exact object for an open window", () => {
  assert.deepEqual(toneFor(run([openWin("feeling")])), {
    kind: "open",
    aggregate: "feeling",
    seconds: 0.4,
    lowpass: 1100,
    gain: 0.1,
    soft: true,
  });
});

test("toneFor returns null for the initial game, after RETRY, and for null", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([openWin("form"), retry()])), null);
  assert.strictEqual(toneFor(null), null);
});

// d. GAME_EVENTS and AGGREGATE_IDS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["OPEN", "RETRY"]);
});

test("AGGREGATE_IDS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(AGGREGATE_IDS), true);
  assert.deepEqual(AGGREGATE_IDS, ["form", "feeling", "perception", "formation", "consciousness"]);
});
