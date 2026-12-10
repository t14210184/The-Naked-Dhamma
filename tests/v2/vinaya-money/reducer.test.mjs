import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-money.mjs";
import { CASES, GAME_EVENTS, allTried, initialGame, isCase, isTried, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-money.mjs";

const place = (c) => ({ type: "PLACE", case: c });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL = ["pali", "dharm", "mahi", "sarva", "maha", "mula"];
// (deterministic stream below uses only these six cases)

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-money");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...CASES], ALL);
  assert.ok(Object.isFrozen(CASES));
});

test("initial game: nothing placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.tried, { pali: false, dharm: false, mahi: false, sarva: false, maha: false, mula: false });
  assert.equal(outcome(g), null);
  assert.equal(allTried(g), false);
  assert.equal(triedCount(g), 0);
  assert.equal(toneFor(g), null);
  for (const c of ALL) assert.equal(isTried(g, c), false);
});

test("placing a case: front is that case; outcome is the case until every case has been read", () => {
  const g = reduceGame(initialGame(), place("pali"));
  assert.equal(g.front, "pali");
  assert.equal(outcome(g), "pali");
  assert.equal(isTried(g, "pali"), true);
  assert.deepEqual(g.tried, { pali: true, dharm: false, mahi: false, sarva: false, maha: false, mula: false });
  assert.equal(triedCount(g), 1);
});

test("placing all six cases in any order completes the read (outcome complete)", () => {
  for (const order of [ALL, [...ALL].reverse(), ["maha", "pali", "mula", "dharm", "sarva", "mahi"]]) {
    const g = run(order.map(place));
    assert.equal(allTried(g), true);
    assert.equal(triedCount(g), 6);
    assert.equal(outcome(g), "complete");
    assert.equal(g.front, order[order.length - 1]);
    for (const c of ALL) assert.equal(isTried(g, c), true, c);
  }
});

test("one case at a time on the table: placing another case replaces the front, tried keeps both", () => {
  const g = run([place("pali"), place("dharm")]);
  assert.equal(g.front, "dharm");
  assert.equal(isTried(g, "pali"), true);
  assert.equal(isTried(g, "dharm"), true);
  assert.equal(triedCount(g), 2);
  assert.equal(outcome(g), "dharm");
  assert.equal(isCase("pali"), true);
  assert.equal(isCase("moon"), false);
  assert.equal(isTried(g, "moon"), false);
});

test("no-ops return the SAME object (same case again, retry with nothing on the table, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("sarva"));
  assert.equal(reduceGame(g1, place("sarva")), g1);
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, place("centre")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "MARK", post: "sarva" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state (they never reach this reducer as events)", () => {
  const g = run([place("pali"), place("dharm")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E11-MONEY-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-MONEY-pali" }), g);
});

test("retry clears the table but keeps what has been read", () => {
  const g = run([place("pali"), place("dharm"), retry()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.tried, { pali: true, dharm: true, mahi: false, sarva: false, maha: false, mula: false });
  assert.equal(outcome(g), null);
});

test("retry after every case was read reopens the table; placing the last case again completes it", () => {
  const done = run(ALL.map(place));
  const opened = reduceGame(done, retry());
  assert.equal(opened.front, null);
  assert.equal(allTried(opened), true, "tried set survives retry");
  assert.equal(outcome(opened), "complete");
  const again = reduceGame(opened, place("mula"));
  assert.equal(again.front, "mula");
  assert.equal(allTried(again), true);
});

test("re-placing a case already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("pali"), retry()]);
  const g2 = reduceGame(g1, place("pali"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(ALL.map(place));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, tried: { pali: false, dharm: false, mahi: false, sarva: false, maha: false, mula: false } });
  assert.deepEqual(run([place("pali")], initialGame()), run([place("pali")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("maha"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state; complete flag only when all read", () => {
  const one = toneFor(run([place("pali")]));
  const done = toneFor(run(ALL.map(place)));
  for (const t of [one, done]) { assert.equal(t.kind, "place"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(one.complete, undefined);
  assert.equal(done.complete, true);
  assert.equal(done.case, "mula");
  assert.equal(toneFor(initialGame()), null);
  assert.deepEqual(toneFor(run([place("pali")])), one);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.5 ? place(ALL[Math.floor(x * 12) % 6]) : x < 0.85 ? retry() : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || CASES.includes(a.front));
  assert.equal(triedCount(a), CASES.filter((c) => a.tried[c]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-money.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
