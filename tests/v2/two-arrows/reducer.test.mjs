import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/two-arrows.mjs";
import { GAME_EVENTS, SLOTS, TILES, bothPlaced, bothTried, initialGame, outcome, reduceGame, sortedAsDescribed, toneFor } from "../../../runtime/stages/two-arrows.mjs";

const place = (tile, slot) => ({ type: "PLACE", tile, slot });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "two-arrows");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.deepEqual([...TILES], ["body", "mind"]);
  assert.deepEqual([...SLOTS], ["first", "second"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.deepEqual(g.placed, { body: null, mind: null });
  assert.deepEqual(g.tried, { body: false, mind: false });
  assert.equal(outcome(g), null);
  assert.equal(bothPlaced(g), false);
  assert.equal(bothTried(g), false);
  assert.equal(sortedAsDescribed(g), false);
  assert.equal(toneFor(g), null);
});

test("sorting as described: body pain first, added mental pain second", () => {
  const g = run([place("body", "first"), place("mind", "second")]);
  assert.deepEqual(g.placed, { body: "first", mind: "second" });
  assert.equal(sortedAsDescribed(g), true);
  assert.equal(outcome(g), "sorted");
  assert.equal(bothPlaced(g), true);
  assert.equal(bothTried(g), true);
  assert.deepEqual(g.tried, { body: true, mind: true });
});

test("sorting in the other order reaches the same described result", () => {
  const a = run([place("body", "first"), place("mind", "second")]);
  const b = run([place("mind", "second"), place("body", "first")]);
  assert.deepEqual(b.placed, a.placed);
  assert.equal(sortedAsDescribed(b), true);
  assert.equal(outcome(b), "sorted");
});

test("exchanged positions are both placed but not sorted as described", () => {
  const g = run([place("body", "second"), place("mind", "first")]);
  assert.deepEqual(g.placed, { body: "second", mind: "first" });
  assert.equal(sortedAsDescribed(g), false);
  assert.equal(outcome(g), "mixed");
  assert.equal(bothPlaced(g), true);
  assert.equal(bothTried(g), true);
});

test("placing into an occupied position swaps the two cards", () => {
  // body on the table, mind first -> put body first: mind falls back to the table
  const g1 = run([place("mind", "first"), place("body", "first")]);
  assert.deepEqual(g1.placed, { body: "first", mind: null });
  // both placed -> move body onto mind's position: the two cards exchange
  const g2 = run([place("body", "first"), place("mind", "second"), place("body", "second")]);
  assert.deepEqual(g2.placed, { body: "second", mind: "first" });
  assert.equal(outcome(g2), "mixed");
  // moving straight back restores the described sort
  const g3 = reduceGame(g2, place("mind", "second"));
  assert.deepEqual(g3.placed, { body: "first", mind: "second" });
  assert.equal(sortedAsDescribed(g3), true);
});

test("no-ops return the SAME object (same position again, retry with nothing placed, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("body", "first"));
  assert.equal(reduceGame(g1, place("body", "first")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sea", "first")), g0);
  assert.equal(reduceGame(g0, place("body", "third")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "SORT" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the placement but keeps what has been tried", () => {
  const g = run([place("body", "first"), place("mind", "second"), { type: "RETRY" }]);
  assert.deepEqual(g.placed, { body: null, mind: null });
  assert.deepEqual(g.tried, { body: true, mind: true });
  assert.equal(bothTried(g), true);
  assert.equal(outcome(g), null);
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("body", "first"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("body", "second"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("body", "first"), place("mind", "second")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { placed: { body: null, mind: null }, tried: { body: false, mind: false } });
  assert.deepEqual(run([place("body", "first")]), run([place("body", "first")]));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([place("mind", "first")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("body", "first"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state", () => {
  const g = run([place("body", "first")]);
  const t = toneFor(g);
  assert.equal(t.kind, "place");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(g), t);
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(run([place("body", "first"), { type: "RETRY" }])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.3) return place("body", rnd() < 0.5 ? "first" : "second");
    if (r < 0.6) return place("mind", rnd() < 0.5 ? "first" : "second");
    if (r < 0.9) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const t of TILES) assert.ok(a.placed[t] === null || SLOTS.includes(a.placed[t]));
  assert.ok(!(a.placed.body && a.placed.body === a.placed.mind), "two cards never share one position");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/two-arrows.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
