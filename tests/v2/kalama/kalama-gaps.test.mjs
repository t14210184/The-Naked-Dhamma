import test from "node:test";
import assert from "node:assert/strict";
import { CARD_IDS, EXPECTED_TRAY, GAME_EVENTS, TRAYS, allPlaced, allTried, initialGame, outcomeFor, placedCount, reduceGame, toneFor, triedCount } from "../../../runtime/stages/kalama.mjs";

const place = (card, tray) => ({ type: "PLACE", card, tray });
const ret = (card) => ({ type: "RETURN", card });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allTried / allPlaced are true only when every card has been placed / is placed.

test("allTried and allPlaced are false for the initial game", () => {
  assert.strictEqual(allTried(initialGame()), false);
  assert.strictEqual(allPlaced(initialGame()), false);
});

test("allTried is false after placing only some cards", () => {
  assert.strictEqual(allTried(run([place("kill", "harm")])), false);
  assert.strictEqual(allTried(run([place("kill", "harm"), place("steal", "harm"), place("lie", "harm")])), false);
});

test("allTried is true after placing every card, in either order", () => {
  assert.strictEqual(allTried(run([place("kill", "harm"), place("steal", "harm"), place("lie", "harm"), place("kind", "ease")])), true);
  assert.strictEqual(allTried(run([place("kind", "ease"), place("lie", "harm"), place("steal", "harm"), place("kill", "harm")])), true);
});

test("allTried stays true after RETURN once every card has been tried", () => {
  assert.strictEqual(allTried(run([place("kill", "harm"), place("steal", "harm"), place("lie", "harm"), place("kind", "ease"), ret("kill")])), true);
});

test("allPlaced tracks current placement, not history", () => {
  const g = run([place("kill", "harm"), place("steal", "harm"), place("lie", "harm"), place("kind", "ease")]);
  assert.strictEqual(allPlaced(g), true);
  assert.strictEqual(allPlaced(reduceGame(g, ret("lie"))), false);
  assert.strictEqual(placedCount(reduceGame(g, ret("lie"))), 3);
  assert.strictEqual(triedCount(reduceGame(g, ret("lie"))), 4);
});

// b. toneFor(game): complete exact object per tray, and null with no placement.

test("toneFor returns the exact object for a harm placement", () => {
  assert.deepEqual(toneFor(run([place("kill", "harm")])), {
    kind: "place", tray: "harm", seconds: 0.5, lowpass: 800, gain: 0.1, plink: false,
  });
});

test("toneFor returns the exact object for an ease placement", () => {
  assert.deepEqual(toneFor(run([place("kind", "ease")])), {
    kind: "place", tray: "ease", seconds: 0.35, lowpass: 1600, gain: 0.08, plink: true,
  });
});

test("toneFor returns null for the initial game and after a return", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([place("kill", "harm"), ret("kill")])), null);
  assert.strictEqual(toneFor(null), null);
});

// c. GAME_EVENTS, CARD_IDS, TRAYS and EXPECTED_TRAY are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["SELECT", "PLACE", "RETURN"]);
});

test("CARD_IDS and TRAYS are frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(CARD_IDS), true);
  assert.deepEqual(CARD_IDS, ["kill", "steal", "lie", "kind"]);
  assert.strictEqual(Object.isFrozen(TRAYS), true);
  assert.deepEqual(TRAYS, ["harm", "ease"]);
});

test("EXPECTED_TRAY is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(EXPECTED_TRAY), true);
  assert.deepEqual(EXPECTED_TRAY, { kill: "harm", steal: "harm", lie: "harm", kind: "ease" });
});

// d. outcomeFor: exact values per card and tray, null when unplaced or unknown.

test("outcomeFor matches the expected tray for every card", () => {
  for (const c of CARD_IDS) {
    assert.deepEqual(outcomeFor(run([place(c, EXPECTED_TRAY[c])]), c), { tray: EXPECTED_TRAY[c], matches: true });
  }
});

test("outcomeFor reports a mismatch on the other tray", () => {
  assert.deepEqual(outcomeFor(run([place("kill", "ease")]), "kill"), { tray: "ease", matches: false });
  assert.deepEqual(outcomeFor(run([place("kind", "harm")]), "kind"), { tray: "harm", matches: false });
});

test("outcomeFor is null for an unplaced or unknown card", () => {
  assert.strictEqual(outcomeFor(initialGame(), "kill"), null);
  assert.strictEqual(outcomeFor(initialGame(), "sea"), null);
  assert.strictEqual(outcomeFor(initialGame(), null), null);
});
