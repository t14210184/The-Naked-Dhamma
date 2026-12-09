import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/arrow.mjs";
import { CHOICES, GAME_EVENTS, bothTried, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/arrow.mjs";

const choose = (choice) => ({ type: "CHOOSE_FIRST", choice });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "arrow");
  assert.deepEqual([...GAME_EVENTS], ["CHOOSE_FIRST", "RETRY"]);
  assert.deepEqual([...CHOICES], ["care", "ask"]);
  assert.ok(Object.isFrozen(CHOICES) && Object.isFrozen(GAME_EVENTS));
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing chosen, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.first, null);
  assert.deepEqual(g.tried, { care: false, ask: false });
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(toneFor(g), null);
});

test("care first and ask first are the two orders; outcome names the order only", () => {
  const c = reduceGame(initialGame(), choose("care"));
  assert.equal(c.first, "care");
  assert.equal(outcome(c), "care-first");
  assert.deepEqual(c.tried, { care: true, ask: false });
  const a = reduceGame(initialGame(), choose("ask"));
  assert.equal(a.first, "ask");
  assert.equal(outcome(a), "ask-first");
  assert.deepEqual(a.tried, { care: false, ask: true });
});

test("order independence: care then ask and ask then care end in the same tried shape", () => {
  const a = run([choose("care"), { type: "RETRY" }, choose("ask")]);
  const b = run([choose("ask"), { type: "RETRY" }, choose("care")]);
  assert.deepEqual(a.tried, { care: true, ask: true });
  assert.deepEqual(b.tried, { care: true, ask: true });
  assert.equal(bothTried(a), true);
  assert.equal(bothTried(b), true);
  assert.equal(a.first, "ask");
  assert.equal(b.first, "care");
  // choosing the other order directly (no explicit retry) is the same as retry + choose
  assert.deepEqual(run([choose("care"), choose("ask")]), run([choose("care"), { type: "RETRY" }, choose("ask")]));
  assert.deepEqual(run([choose("care"), choose("ask")]).tried, run([choose("ask"), choose("care")]).tried);
});

test("no-ops return the SAME object (same order again, retry with nothing chosen, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, choose("care"));
  assert.equal(reduceGame(g1, choose("care")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, choose("later")), g0);
  assert.equal(reduceGame(g0, { type: "CHOOSE_FIRST" }), g0);
  assert.equal(reduceGame(g1, { type: "ASK_DETAIL" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the current try but keeps what has been tried", () => {
  const g = run([choose("ask"), { type: "RETRY" }]);
  assert.equal(g.first, null);
  assert.deepEqual(g.tried, { care: false, ask: true });
  assert.equal(outcome(g), null);
});

test("re-choosing an order already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([choose("care"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, choose("care"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([choose("care"), choose("ask")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { first: null, tried: { care: false, ask: false } });
  assert.deepEqual(run([choose("care")], initialGame()), run([choose("care")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, choose("ask"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

// --- gaps (mirroring tests/v2/salt/salt-gaps.test.mjs) ---

test("bothTried is true only when BOTH tried.care and tried.ask are true", () => {
  assert.strictEqual(bothTried(initialGame()), false);
  assert.strictEqual(bothTried(run([choose("care")])), false);
  assert.strictEqual(bothTried(run([choose("ask")])), false);
  assert.strictEqual(bothTried(run([choose("care"), choose("ask")])), true);
  assert.strictEqual(bothTried(run([choose("ask"), choose("care")])), true);
  assert.strictEqual(bothTried(run([choose("care"), { type: "RETRY" }, choose("ask")])), true);
  assert.strictEqual(bothTried(run([choose("ask"), { type: "RETRY" }, choose("care")])), true);
  // still true after RETRY once both orders have been tried
  assert.strictEqual(bothTried(run([choose("care"), choose("ask"), { type: "RETRY" }])), true);
  assert.strictEqual(bothTried(run([choose("ask"), choose("care"), { type: "RETRY" }])), true);
  assert.strictEqual(bothTried(run([choose("care"), { type: "RETRY" }, choose("ask"), { type: "RETRY" }])), true);
});

test("outcome is exactly care-first / ask-first / null", () => {
  assert.strictEqual(outcome(initialGame()), null);
  assert.strictEqual(outcome(run([choose("care")])), "care-first");
  assert.strictEqual(outcome(run([choose("ask")])), "ask-first");
  assert.strictEqual(outcome(run([choose("care"), { type: "RETRY" }])), null);
});

test("toneFor returns the exact object per order, and null for the initial game", () => {
  assert.deepEqual(toneFor(run([choose("care")])), {
    kind: "care", choice: "care", seconds: 0.5, lowpass: 1000, gain: 0.1, plink: false,
  });
  assert.deepEqual(toneFor(run([choose("ask")])), {
    kind: "ask", choice: "ask", seconds: 0.6, lowpass: 1200, gain: 0.1, plink: true,
  });
  assert.strictEqual(toneFor(initialGame()), null);
  for (const t of [toneFor(run([choose("care")])), toneFor(run([choose("ask")]))]) {
    assert.ok(t.gain <= 0.2 && t.seconds <= 2, "quiet and short");
  }
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? choose("care") : x < 0.7 ? choose("ask") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.first === null || CHOICES.includes(a.first));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/arrow.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
