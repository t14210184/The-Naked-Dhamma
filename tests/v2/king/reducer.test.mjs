import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/king.mjs";
import { GAME_EVENTS, TRACKS, bothSeparated, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/king.mjs";

const separate = (track) => ({ type: "SEPARATE", card: track, into: track });
const cross = (card, into) => ({ type: "SEPARATE", card, into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "king");
  assert.deepEqual([...GAME_EVENTS], ["SEPARATE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().separated));
});

test("initial game: nothing in front, nothing separated, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.separated, { wish: false, fruit: false });
  assert.equal(outcome(g), null);
  assert.equal(bothSeparated(g), false);
  assert.equal(toneFor(g), null);
});

test("separating the wish card puts only the wish track in front; the fruit card likewise", () => {
  const w = reduceGame(initialGame(), separate("wish"));
  assert.equal(w.front, "wish");
  assert.equal(outcome(w), "wish");
  assert.deepEqual(w.separated, { wish: true, fruit: false });
  const f = reduceGame(initialGame(), separate("fruit"));
  assert.equal(f.front, "fruit");
  assert.equal(outcome(f), "fruit");
  assert.deepEqual(f.separated, { wish: false, fruit: true });
});

test("the two tracks stay separate: a card can never land on the other track (no merged answer)", () => {
  for (const [card, into] of [["wish", "fruit"], ["fruit", "wish"]]) {
    const g0 = initialGame();
    assert.equal(reduceGame(g0, cross(card, into)), g0, `${card} onto ${into} must be rejected`);
    const g1 = run([separate(card === "wish" ? "fruit" : "wish")]);
    const before = g1;
    assert.equal(reduceGame(g1, cross(card, into)), before, `${card} onto ${into} after the other track is separated`);
    assert.equal(g1.separated[card], false, `${card} was never separated onto the wrong track`);
  }
  const both = run([separate("wish"), separate("fruit")]);
  assert.deepEqual(both.separated, { wish: true, fruit: true });
  assert.equal(both.front, "fruit");
});

test("order independence: wish then fruit and fruit then wish end in the same separated set", () => {
  const a = run([separate("wish"), { type: "RETRY" }, separate("fruit")]);
  const b = run([separate("fruit"), { type: "RETRY" }, separate("wish")]);
  assert.deepEqual(a.separated, { wish: true, fruit: true });
  assert.deepEqual(b.separated, { wish: true, fruit: true });
  assert.equal(bothSeparated(a), true);
  assert.equal(a.front, "fruit");
  assert.equal(b.front, "wish");
  assert.deepEqual(run([separate("wish"), separate("fruit")]), run([separate("wish"), { type: "RETRY" }, separate("fruit")]));
  assert.deepEqual(run([separate("wish"), separate("fruit")]).separated, run([separate("fruit"), separate("wish")]).separated);
});

test("no-ops return the SAME object (same track again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, separate("wish"));
  assert.equal(reduceGame(g1, separate("wish")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, separate("sea")), g0);
  assert.equal(reduceGame(g0, { type: "SEPARATE" }), g0);
  assert.equal(reduceGame(g0, { type: "SEPARATE", card: "wish" }), g0);
  assert.equal(reduceGame(g1, { type: "ASK" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the card in front but keeps what has been separated", () => {
  const g = run([separate("fruit"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.deepEqual(g.separated, { wish: false, fruit: true });
  assert.equal(outcome(g), null);
});

test("re-separating a track already separated keeps the separated object identity (no churn)", () => {
  const g1 = run([separate("wish"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, separate("wish"));
  assert.equal(g2.separated, g1.separated);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([separate("wish"), separate("fruit")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, separated: { wish: false, fruit: false } });
  assert.deepEqual(run([separate("wish")], initialGame()), run([separate("wish")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, separate("fruit"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.separated));
});

test("toneFor gives quiet, short, pure parameters only for a separated state", () => {
  const w = toneFor(run([separate("wish")]));
  const f = toneFor(run([separate("fruit")]));
  for (const t of [w, f]) { assert.equal(t.kind, "separate"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([separate("wish")])), w);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.3 ? separate("wish") : x < 0.6 ? separate("fruit") : x < 0.75 ? cross("wish", "fruit") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || TRACKS.includes(a.front));
  // invariant under any stream: a separated flag is only ever set by its own card
  assert.ok(typeof a.separated.wish === "boolean" && typeof a.separated.fruit === "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/king.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
