import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/kamma.mjs";
import { CASES, CASE_COUNT, GAME_EVENTS, PEOPLE, allObserved, initialGame, observedCount, outcome, reduceGame, toneFor } from "../../../runtime/stages/kamma.mjs";

const observe = (person) => ({ type: "OBSERVE", person });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "kamma");
  assert.deepEqual([...GAME_EVENTS], ["OBSERVE", "RETRY"]);
  assert.deepEqual([...CASES], ["first", "second", "third", "fourth"]);
  assert.equal(PEOPLE, CASES, "PEOPLE is the same frozen list as CASES");
  assert.equal(CASE_COUNT, 4);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().observed));
});

test("initial game: nobody in front, nobody observed, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.observed, { first: false, second: false, third: false, fourth: false });
  assert.equal(outcome(g), null);
  assert.equal(allObserved(g), false);
  assert.equal(observedCount(g), 0);
  assert.equal(toneFor(g), null);
});

test("observing one person puts only that person in front; each person likewise", () => {
  for (const c of CASES) {
    const g = reduceGame(initialGame(), observe(c));
    assert.equal(g.front, c);
    assert.equal(outcome(g), c);
    assert.equal(g.observed[c], true);
    assert.equal(observedCount(g), 1);
    assert.equal(allObserved(g), false);
  }
});

test("observing all four people, in two orders, reaches the same observed set", () => {
  const a = run([observe("first"), observe("second"), observe("third"), observe("fourth")]);
  const b = run([observe("fourth"), observe("third"), observe("second"), observe("first")]);
  assert.deepEqual(a.observed, { first: true, second: true, third: true, fourth: true });
  assert.deepEqual(b.observed, a.observed);
  assert.equal(allObserved(a), true);
  assert.equal(allObserved(b), true);
  assert.equal(a.front, "fourth");
  assert.equal(b.front, "first");
  // retry in between changes nothing about the final observed set
  assert.deepEqual(run([observe("first"), { type: "RETRY" }, observe("second"), { type: "RETRY" }, observe("third"), observe("fourth")]).observed, a.observed);
  // observing straight into the next person (no explicit retry) is the same observed set
  assert.deepEqual(run([observe("first"), observe("second")]).observed, run([observe("first"), { type: "RETRY" }, observe("second")]).observed);
});

test("no-ops return the SAME object (same person again, retry with nobody in front, bad events, reading/source events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, observe("first"));
  assert.equal(reduceGame(g1, observe("first")), g1, "re-selecting the person in front is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, observe("fifth")), g0, "unknown person rejected");
  assert.equal(reduceGame(g0, { type: "OBSERVE" }), g0);
  assert.equal(reduceGame(g0, { type: "OBSERVE", person: null }), g0);
  assert.equal(reduceGame(g1, { type: "INFER" }), g1, "there is no infer-the-past event");
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E00-MN136" }), g1, "source viewing never changes game state");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E00-MA171" }), g1, "reading never changes game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the person in front but keeps what has been observed", () => {
  const g = run([observe("third"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.deepEqual(g.observed, { first: false, second: false, third: true, fourth: false });
  assert.equal(outcome(g), null);
});

test("re-observing a person already observed keeps the observed object identity (no churn)", () => {
  const g1 = run([observe("second"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, observe("second"));
  assert.equal(g2.front, "second");
  assert.equal(g2.observed, g1.observed);
});

test("switching the person in front directly keeps every observed flag", () => {
  const g = run([observe("first"), observe("fourth"), observe("second")]);
  assert.equal(g.front, "second");
  assert.deepEqual(g.observed, { first: true, second: true, third: false, fourth: true });
  assert.equal(observedCount(g), 3);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([observe("first"), observe("second"), observe("third"), observe("fourth")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, observed: { first: false, second: false, third: false, fourth: false } });
  assert.deepEqual(run([observe("first")], initialGame()), run([observe("first")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, observe("fourth"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.observed));
});

test("toneFor gives quiet, short, pure parameters only for a person in front", () => {
  const t = toneFor(run([observe("third")]));
  assert.equal(t.kind, "observe");
  assert.equal(t.person, "third");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(run([observe("third")])), t);
  assert.equal(toneFor(run([observe("third"), { type: "RETRY" }])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.3) return observe("first");
    if (x < 0.5) return observe("second");
    if (x < 0.65) return observe("third");
    if (x < 0.8) return observe("fourth");
    if (x < 0.9) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || CASES.includes(a.front));
  assert.ok(CASES.every((c) => typeof a.observed[c] === "boolean"));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/kamma.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
