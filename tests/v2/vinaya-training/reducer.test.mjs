import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-training.mjs";
import { GAME_EVENTS, STOPS, allTried, initialGame, isStop, isTried, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-training.mjs";

const slide = (to) => ({ type: "SLIDE", to });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL = ["elapsed", "learned", "ordained"];
// (deterministic stream below uses only these three stops)

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-training");
  assert.deepEqual([...GAME_EVENTS], ["SLIDE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...STOPS], ALL);
  assert.ok(Object.isFrozen(STOPS));
});

test("initial game: marker at home, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.marker, null);
  assert.deepEqual(g.tried, { elapsed: false, learned: false, ordained: false });
  assert.equal(outcome(g), null);
  assert.equal(allTried(g), false);
  assert.equal(triedCount(g), 0);
  assert.equal(toneFor(g), null);
  for (const s of ALL) assert.equal(isTried(g, s), false);
});

test("sliding to a stop: marker rests there and that stop is marked tried", () => {
  const g = reduceGame(initialGame(), slide("elapsed"));
  assert.equal(g.marker, "elapsed");
  assert.equal(outcome(g), "elapsed");
  assert.equal(isTried(g, "elapsed"), true);
  assert.deepEqual(g.tried, { elapsed: true, learned: false, ordained: false });
  assert.equal(triedCount(g), 1);
});

test("sliding to all three stops in any order: every stop tried", () => {
  for (const order of [ALL, [...ALL].reverse(), ["learned", "ordained", "elapsed"]]) {
    const g = run(order.map(slide));
    assert.equal(allTried(g), true);
    assert.equal(triedCount(g), 3);
    assert.equal(g.marker, order[order.length - 1]);
    for (const s of ALL) assert.equal(isTried(g, s), true, s);
  }
});

test("a slide changes only the resting position: no stop implies another (no staged result)", () => {
  // Resting on elapsed never marks learned or ordained tried by itself.
  const g = run([slide("elapsed")]);
  assert.equal(isTried(g, "learned"), false);
  assert.equal(isTried(g, "ordained"), false);
  assert.equal(allTried(g), false);
  // Sliding straight from elapsed to ordained does not fabricate the middle stop.
  const jumped = run([slide("elapsed"), slide("ordained")]);
  assert.equal(isTried(jumped, "learned"), false);
  assert.equal(jumped.marker, "ordained");
});

test("no-ops return the SAME object (same stop again, retry at home, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, slide("learned"));
  assert.equal(reduceGame(g1, slide("learned")), g1);
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, slide("centre")), g0);
  assert.equal(reduceGame(g0, { type: "SLIDE" }), g0);
  assert.equal(reduceGame(g1, { type: "POUR", into: "learned" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
  assert.equal(isStop("centre"), false);
  assert.equal(isTried(g1, "centre"), false);
});

test("reading and source events never change game state (they never reach this reducer as events)", () => {
  const g = run([slide("elapsed"), slide("learned")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E52-PALI" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E52-PALI" }), g);
});

test("retry sends the marker home and keeps what was tried", () => {
  const g = run([slide("elapsed"), slide("learned"), retry()]);
  assert.equal(g.marker, null);
  assert.deepEqual(g.tried, { elapsed: true, learned: true, ordained: false });
  assert.equal(outcome(g), null);
});

test("retry after all three stops keeps the tried set; sliding again restores the marker", () => {
  const done = run(ALL.map(slide));
  const homed = reduceGame(done, retry());
  assert.equal(allTried(homed), true);
  assert.equal(homed.marker, null);
  const again = reduceGame(homed, slide("elapsed"));
  assert.equal(again.marker, "elapsed");
  assert.equal(allTried(again), true);
});

test("re-sliding to a stop already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([slide("elapsed"), retry()]);
  const g2 = reduceGame(g1, slide("elapsed"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(ALL.map(slide));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { marker: null, tried: { elapsed: false, learned: false, ordained: false } });
  assert.deepEqual(run([slide("elapsed")], initialGame()), run([slide("elapsed")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, slide("ordained"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a resting marker", () => {
  const one = toneFor(run([slide("elapsed")]));
  const done = toneFor(run(ALL.map(slide)));
  for (const t of [one, done]) { assert.equal(t.kind, "slide"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(one.to, "elapsed");
  assert.equal(done.to, "ordained");
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(null), null);
  assert.deepEqual(toneFor(run([slide("elapsed")])), one);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.5 ? slide(ALL[Math.floor(x * 6) % 3]) : x < 0.85 ? retry() : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.marker === null || STOPS.includes(a.marker));
  assert.equal(triedCount(a), STOPS.filter((s) => a.tried[s]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-training.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
