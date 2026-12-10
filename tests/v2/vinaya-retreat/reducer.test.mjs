import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-retreat.mjs";
import { GAME_EVENTS, PLACES, bothTried, initialGame, isPlace, outcome, reduceGame, toneFor } from "../../../runtime/stages/vinaya-retreat.mjs";

const place = (into) => ({ type: "PLACE", into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-retreat");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.deepEqual([...PLACES], ["near", "far"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: marker not placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.place, null);
  assert.deepEqual(g.tried, { near: false, far: false });
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(toneFor(g), null);
});

test("placing near and far: outcome names the plot the marker rests on", () => {
  const n = reduceGame(initialGame(), place("near"));
  assert.equal(n.place, "near");
  assert.equal(outcome(n), "near");
  assert.deepEqual(n.tried, { near: true, far: false });
  const f = reduceGame(initialGame(), place("far"));
  assert.equal(f.place, "far");
  assert.equal(outcome(f), "far");
  assert.deepEqual(f.tried, { near: false, far: true });
});

test("order independence: near then far and far then near both reach bothTried", () => {
  const a = run([place("near"), { type: "RETRY" }, place("far")]);
  const b = run([place("far"), { type: "RETRY" }, place("near")]);
  assert.deepEqual(a.tried, { near: true, far: true });
  assert.deepEqual(b.tried, { near: true, far: true });
  assert.equal(bothTried(a), true);
  assert.equal(bothTried(b), true);
  assert.equal(a.place, "far");
  assert.equal(b.place, "near");
  // placing straight onto the other plot (no explicit retry) is the same as retry + place
  assert.deepEqual(run([place("near"), place("far")]), run([place("near"), { type: "RETRY" }, place("far")]));
  assert.deepEqual(run([place("near"), place("far")]).tried, run([place("far"), place("near")]).tried);
});

test("no-ops return the SAME object (same plot again, retry with nothing placed, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("near"));
  assert.equal(reduceGame(g1, place("near")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("middle")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "MARK" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E49-PALI" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E49-DHARM" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the current try but keeps what has been tried", () => {
  const g = run([place("far"), { type: "RETRY" }]);
  assert.equal(g.place, null);
  assert.deepEqual(g.tried, { near: false, far: true });
  assert.equal(outcome(g), null);
});

test("re-placing a plot already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("near"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("near"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("near"), place("far")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { place: null, tried: { near: false, far: false } });
  assert.deepEqual(run([place("far")], initialGame()), run([place("far")], initialGame()));
});

test("no distance figure anywhere: the reducer carries plots only, never a number", () => {
  const g = run([place("near"), { type: "RETRY" }, place("far")]);
  assert.deepEqual(Object.keys(g).sort(), ["place", "tried"]);
  assert.ok(!JSON.stringify(g).match(/[0-9]/), "no digits in game state: " + JSON.stringify(g));
  for (const exported of Object.values(stage)) {
    if (typeof exported === "number") assert.fail(`unexpected numeric export (a distance-like figure?): ${exported}`);
  }
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("far"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state", () => {
  const n = toneFor(run([place("near")]));
  const f = toneFor(run([place("far")]));
  for (const t of [n, f]) { assert.equal(t.kind, "place"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(n.place, "near");
  assert.equal(f.place, "far");
  assert.deepEqual(toneFor(run([place("near")])), n);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? place("near") : x < 0.7 ? place("far") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.place === null || PLACES.includes(a.place));
  assert.ok(PLACES.every((p) => isPlace(p)) && !isPlace("middle") && !isPlace(null));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-retreat.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
