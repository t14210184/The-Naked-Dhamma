import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/life.mjs";
import { CARDS, GAME_EVENTS, allSeen, initialGame, outcome, reduceGame, seenCount, toneFor } from "../../../runtime/stages/life.mjs";

const open = (card) => ({ type: "OPEN", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const SEEN_ALL = { life: true, illness: true, appearance: true, influence: true, wealth: true, family: true, wisdom: true };
const SEEN_NONE = { life: false, illness: false, appearance: false, influence: false, wealth: false, family: false, wisdom: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "life");
  assert.deepEqual([...GAME_EVENTS], ["OPEN", "RETRY"]);
  assert.deepEqual([...CARDS], ["life", "illness", "appearance", "influence", "wealth", "family", "wisdom"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().seen));
  assert.ok(Object.isFrozen(CARDS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("initial game: nothing in front, nothing seen, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.seen, SEEN_NONE);
  assert.equal(outcome(g), null);
  assert.equal(allSeen(g), false);
  assert.equal(seenCount(g), 0);
  assert.equal(toneFor(g), null);
});

test("opening a card puts it in front and marks only that card seen", () => {
  const g = reduceGame(initialGame(), open("illness"));
  assert.equal(g.front, "illness");
  assert.equal(outcome(g), "illness");
  assert.deepEqual(g.seen, { ...SEEN_NONE, illness: true });
  assert.equal(allSeen(g), false);
  assert.equal(seenCount(g), 1);
});

test("all cards seen in registry order reaches allSeen; reverse order reaches the same seen set", () => {
  const fwd = run(CARDS.map(open));
  assert.deepEqual(fwd.seen, SEEN_ALL);
  assert.equal(allSeen(fwd), true);
  assert.equal(fwd.front, "wisdom");
  const rev = run([...CARDS].reverse().map(open));
  assert.deepEqual(rev.seen, SEEN_ALL);
  assert.equal(allSeen(rev), true);
  assert.equal(rev.front, "life");
  // a mixed order reaches the same seen set too
  const mixed = run([open("wealth"), open("life"), open("wisdom"), open("illness"), open("family"), open("appearance"), open("influence")]);
  assert.deepEqual(mixed.seen, SEEN_ALL);
});

test("allSeen is false until the seventh distinct card is opened", () => {
  for (let n = 0; n < CARDS.length; n++) {
    assert.equal(allSeen(run(CARDS.slice(0, n).map(open))), false, `after ${n} cards`);
  }
  assert.equal(allSeen(run(CARDS.map(open))), true);
  // re-opening the same card repeatedly does not advance the seen set
  assert.equal(allSeen(run([open("life"), retry(), open("life"), retry(), open("life")])), false);
});

test("re-opening a seen card that is not in front brings it back to front without churning seen", () => {
  const g1 = run([open("life"), open("wisdom")]);
  const g2 = reduceGame(g1, open("life"));
  assert.equal(g2.front, "life");
  assert.equal(g2.seen, g1.seen, "seen object identity kept when the card was already seen");
  assert.deepEqual(g2.seen, { ...SEEN_NONE, life: true, wisdom: true });
});

test("no-ops return the SAME object (same card again, retry with nothing in front, bad events, reading/source events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, open("life"));
  assert.equal(reduceGame(g1, open("life")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, open("nope")), g0);
  assert.equal(reduceGame(g0, { type: "OPEN" }), g0);
  assert.equal(reduceGame(g1, { type: "SEPARATE", card: "life", into: "life" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "life" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E00-MN135" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the front card but keeps what has been seen", () => {
  const g = run([open("appearance"), retry()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.seen, { ...SEEN_NONE, appearance: true });
  assert.equal(outcome(g), null);
  const still = run([open("appearance"), open("wealth"), retry()]);
  assert.equal(allSeen(still), false);
  assert.equal(seenCount(still), 2);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(CARDS.map(open));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, seen: SEEN_NONE });
  assert.deepEqual(run([open("life")], initialGame()), run([open("life")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, open("wisdom"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.seen));
});

test("toneFor gives exact quiet parameters only for a card in front", () => {
  assert.deepEqual(toneFor(run([open("family")])), { kind: "open", card: "family", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true });
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor({ front: "bogus", seen: SEEN_NONE }), null);
  assert.deepEqual(toneFor(run([open("life")])), toneFor(run([open("life")])));
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pool = [...CARDS, "nope"];
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.65) return open(pool[Math.floor(rnd() * pool.length)]);
    if (r < 0.85) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || CARDS.includes(a.front));
  assert.ok(seenCount(a) >= 0 && seenCount(a) <= CARDS.length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/life.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
