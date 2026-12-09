import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/teacher.mjs";
import { GAME_EVENTS, PERIODS, allNoted, countNoted, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/teacher.mjs";

const observe = (period) => ({ type: "OBSERVE", period });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "teacher");
  assert.deepEqual([...GAME_EVENTS], ["OBSERVE", "REST"]);
  assert.deepEqual([...PERIODS], ["early", "middle", "late"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().noted));
  assert.ok(Object.isFrozen(PERIODS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("initial game: no period being observed, nothing noted, no outcome", () => {
  const g = initialGame();
  assert.equal(g.period, null);
  assert.deepEqual(g.noted, { early: false, middle: false, late: false });
  assert.equal(outcome(g), null);
  assert.equal(allNoted(g), false);
  assert.equal(countNoted(g), 0);
  assert.equal(toneFor(g), null);
});

test("observing a period notes it; outcome names that period", () => {
  for (const p of PERIODS) {
    const g = reduceGame(initialGame(), observe(p));
    assert.equal(g.period, p);
    assert.equal(g.noted[p], true);
    assert.equal(countNoted(g), 1);
    assert.equal(outcome(g), `noted:${p}`);
  }
  const g = run([observe("early"), observe("late")]);
  assert.deepEqual(g.noted, { early: true, middle: false, late: true });
});

test("order independence: any order of the three periods notes all three", () => {
  const orders = [
    ["early", "middle", "late"],
    ["late", "middle", "early"],
    ["middle", "late", "early"],
    ["late", "early", "middle"],
  ];
  for (const o of orders) {
    const g = run(o.map(observe));
    assert.deepEqual(g.noted, { early: true, middle: true, late: true });
    assert.equal(allNoted(g), true);
    assert.equal(countNoted(g), 3);
    assert.equal(g.period, o[o.length - 1]);
  }
  // observing straight into another period is the same as rest + observe
  assert.deepEqual(run([observe("early"), observe("late")]), run([observe("early"), { type: "REST" }, observe("late")]));
});

test("no-ops return the SAME object (same period again, rest with nothing observed, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, observe("middle"));
  assert.equal(reduceGame(g1, observe("middle")), g1, "same period again is a no-op");
  assert.equal(reduceGame(g0, { type: "REST" }), g0);
  assert.equal(reduceGame(g0, observe("always")), g0);
  assert.equal(reduceGame(g0, { type: "OBSERVE" }), g0);
  assert.equal(reduceGame(g1, { type: "NOTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("rest clears the current period but keeps what has been noted", () => {
  const g = run([observe("early"), { type: "REST" }]);
  assert.equal(g.period, null);
  assert.deepEqual(g.noted, { early: true, middle: false, late: false });
  assert.equal(outcome(g), null);
  assert.equal(toneFor(g), null);
});

test("re-observing a period already noted keeps the noted object identity (no churn)", () => {
  const g1 = run([observe("early"), { type: "REST" }]);
  const g2 = reduceGame(g1, observe("early"));
  assert.equal(g2.noted, g1.noted);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([observe("early"), observe("middle"), observe("late")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { period: null, noted: { early: false, middle: false, late: false } });
  assert.deepEqual(run([observe("late")], initialGame()), run([observe("late")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, observe("late"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.noted));
});

test("toneFor gives quiet, short, pure parameters only for an observing state", () => {
  for (const p of PERIODS) {
    const t = toneFor(run([observe(p)]));
    assert.equal(t.kind, "note");
    assert.equal(t.period, p);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  }
  assert.deepEqual(toneFor(run([observe("early")])), toneFor(run([observe("early")])));
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.3 ? observe("early") : x < 0.55 ? observe("middle") : x < 0.8 ? observe("late") : x < 0.92 ? { type: "REST" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.period === null || PERIODS.includes(a.period));
  assert.equal(countNoted(a), PERIODS.filter((p) => a.noted[p]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/teacher.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
