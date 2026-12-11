import test from "node:test";
import assert from "node:assert/strict";
import { CARD_IDS, GAME_EVENTS, allPlaced, allTried, initialGame, placedCount, reduceGame, toneFor, triedCount } from "../../../runtime/stages/eightfold.mjs";

const place = (card) => ({ type: "PLACE", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("GAME_EVENTS and CARD_IDS are frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["PLACE", "RETRY"]);
  assert.strictEqual(Object.isFrozen(CARD_IDS), true);
  assert.deepEqual(CARD_IDS, ["view", "intention", "speech", "action", "livelihood", "effort", "mindfulness", "concentration"]);
});

test("toneFor returns the exact object for a placed card, and null with nothing in front", () => {
  assert.deepEqual(toneFor(run([place("view")])), {
    kind: "place",
    card: "view",
    seconds: 0.45,
    lowpass: 1100,
    gain: 0.1,
    soft: true,
  });
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("view"), retry()])), null);
  assert.strictEqual(toneFor(null), null);
});

test("placedCount and triedCount rise one card at a time; retry keeps the tried count", () => {
  const g0 = initialGame();
  assert.strictEqual(placedCount(g0), 0);
  assert.strictEqual(triedCount(g0), 0);
  const g1 = run([place("view")]);
  assert.strictEqual(placedCount(g1), 1);
  assert.strictEqual(triedCount(g1), 1);
  const g2 = run([place("view"), place("speech")]);
  assert.strictEqual(placedCount(g2), 2);
  assert.strictEqual(triedCount(g2), 2);
  const g3 = run([place("view"), place("speech"), retry()]);
  assert.strictEqual(placedCount(g3), 1, "retry takes the front card back");
  assert.strictEqual(triedCount(g3), 2, "tried count survives retry");
});

test("allPlaced is true only when all eight cards are on the ring; allTried survives retry", () => {
  const seven = run(CARD_IDS.slice(0, 7).map(place));
  assert.strictEqual(allPlaced(seven), false);
  assert.strictEqual(allTried(seven), false);
  const eight = run(CARD_IDS.map(place));
  assert.strictEqual(allPlaced(eight), true);
  assert.strictEqual(allTried(eight), true);
  const retried = run([...CARD_IDS.map(place), retry()]);
  assert.strictEqual(allPlaced(retried), false, "front card taken back");
  assert.strictEqual(allTried(retried), true, "tried set is kept");
  const rev = run([...CARD_IDS].reverse().map(place));
  assert.strictEqual(allPlaced(rev), true);
  assert.strictEqual(allTried(rev), true);
});
