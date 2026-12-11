import test from "node:test";
import assert from "node:assert/strict";
import { GAME_EVENTS, STOPS, allViewed, initialGame, isViewed, outcome, reduceGame, toneFor, viewedCount } from "../../../runtime/stages/quest.mjs";

const walk = (to) => ({ type: "WALK_TO", to });
const back = () => ({ type: "RETURN_START" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

// a. allViewed(game) is true only when every recorded stop has been viewed.

test("allViewed is false for the initial game and after any proper subset", () => {
  assert.strictEqual(allViewed(initialGame()), false);
  for (let i = 0; i < STOPS.length; i++) {
    const subset = STOPS.filter((_, j) => j !== i);
    assert.strictEqual(allViewed(run(subset.map(walk))), false, `missing ${STOPS[i]}`);
  }
});

test("allViewed is true after walking every stop, in any order", () => {
  assert.strictEqual(allViewed(run(STOPS.map(walk))), true);
  assert.strictEqual(allViewed(run([...STOPS].reverse().map(walk))), true);
  assert.strictEqual(allViewed(run([walk("deer"), back(), walk("door"), walk("five"), back(), walk("first"), walk("second"), walk("forest")])), true);
});

test("allViewed stays true after RETURN_START and after replays (replay never rewrites the account)", () => {
  const full = run(STOPS.map(walk));
  assert.strictEqual(allViewed(reduceGame(full, back())), true);
  assert.strictEqual(allViewed(reduceGame(full, walk("door"))), true);
  assert.strictEqual(allViewed(run([back(), ...STOPS.map(walk), back(), walk("first"), back()])), true);
});

// b. viewedCount / isViewed: exact counts as the road is walked.

test("viewedCount grows by one per newly viewed stop and not on replays", () => {
  let g = initialGame();
  assert.strictEqual(viewedCount(g), 0);
  STOPS.forEach((s, i) => {
    g = reduceGame(g, walk(s));
    assert.strictEqual(viewedCount(g), i + 1, s);
    assert.strictEqual(isViewed(g, s), true, s);
  });
  g = reduceGame(g, walk("door"));
  assert.strictEqual(viewedCount(g), STOPS.length, "replay adds nothing");
  g = reduceGame(g, back());
  assert.strictEqual(viewedCount(g), STOPS.length, "returning adds nothing");
});

test("outcome mirrors the current viewpoint stop, null at the start", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([walk("second")])), "second");
  assert.strictEqual(outcome(run([walk("second"), back()])), null);
  assert.strictEqual(outcome(run([walk("second"), walk("first")])), "first");
});

// c. toneFor(game): complete exact object per stop, and null at the road start.

test("toneFor returns the exact object for each stop game", () => {
  for (const s of STOPS) {
    assert.deepEqual(toneFor(run([walk(s)])), { kind: "step", stop: s, seconds: 0.35, lowpass: 1200, gain: 0.08, plink: false }, s);
  }
});

test("toneFor returns null for the initial game and after RETURN_START", () => {
  assert.strictEqual(toneFor(initialGame()), null);
  assert.strictEqual(toneFor(run([walk("door"), back()])), null);
});

// d. GAME_EVENTS and STOPS are frozen with exact contents.

test("GAME_EVENTS is frozen with exact contents", () => {
  assert.strictEqual(Object.isFrozen(GAME_EVENTS), true);
  assert.deepEqual(GAME_EVENTS, ["WALK_TO", "RETURN_START"]);
});

test("STOPS is frozen with exact contents, in story order", () => {
  assert.strictEqual(Object.isFrozen(STOPS), true);
  assert.deepEqual(STOPS, ["door", "first", "second", "forest", "five", "deer"]);
});
