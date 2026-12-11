import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/fruit.mjs";
import { GAME_EVENTS, STEPS, initialGame, isComplete, nextStep, outcome, reduceGame, toneFor } from "../../../runtime/stages/fruit.mjs";

const ask = (step) => ({ type: "ASK", step });
const askInto = (step, into) => ({ type: "ASK", step, into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL_FALSE = { servant: false, dependent: false, deeper: false, confession: false };
const ALL_TRUE = { servant: true, dependent: true, deeper: true, confession: true };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "fruit");
  assert.deepEqual([...GAME_EVENTS], ["ASK", "RETRY"]);
  assert.deepEqual([...STEPS], ["servant", "dependent", "deeper", "confession"]);
  assert.ok(Object.isFrozen(STEPS) && Object.isFrozen(GAME_EVENTS));
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().revealed));
});

test("initial game: nothing in front, nothing revealed, servant is next", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.revealed, ALL_FALSE);
  assert.equal(outcome(g), null);
  assert.equal(nextStep(g), "servant");
  assert.equal(isComplete(g), false);
  assert.equal(toneFor(g), null);
});

test("asking in sequence reveals one step at a time, servant first, confession last", () => {
  const g1 = reduceGame(initialGame(), ask("servant"));
  assert.equal(g1.front, "servant");
  assert.equal(outcome(g1), "servant");
  assert.deepEqual(g1.revealed, { ...ALL_FALSE, servant: true });
  assert.equal(nextStep(g1), "dependent");
  assert.equal(isComplete(g1), false);
  const g2 = reduceGame(g1, ask("dependent"));
  assert.equal(g2.front, "dependent");
  assert.deepEqual(g2.revealed, { servant: true, dependent: true, deeper: false, confession: false });
  const g3 = reduceGame(g2, ask("deeper"));
  assert.equal(g3.front, "deeper");
  assert.equal(nextStep(g3), "confession");
  const g4 = reduceGame(g3, ask("confession"));
  assert.equal(g4.front, "confession");
  assert.deepEqual(g4.revealed, ALL_TRUE);
  assert.equal(nextStep(g4), null);
  assert.equal(isComplete(g4), true);
});

test("sequence is enforced: skipping ahead, any out-of-order ask, is a no-op (same object)", () => {
  const g0 = initialGame();
  for (const step of ["dependent", "deeper", "confession"]) assert.equal(reduceGame(g0, ask(step)), g0, `${step} first must be rejected`);
  const g1 = run([ask("servant")]);
  for (const step of ["deeper", "confession"]) assert.equal(reduceGame(g1, ask(step)), g1, `${step} after servant must be rejected`);
  const g2 = run([ask("servant"), ask("dependent")]);
  assert.equal(reduceGame(g2, ask("confession")), g2, "confession before deeper must be rejected");
  assert.deepEqual(g2.revealed, { servant: true, dependent: true, deeper: false, confession: false });
});

test("same-value re-select is a no-op: re-asking a revealed step returns the same object", () => {
  const g1 = run([ask("servant")]);
  assert.equal(reduceGame(g1, ask("servant")), g1);
  const g4 = run(STEPS.map(ask));
  for (const step of STEPS) assert.equal(reduceGame(g4, ask(step)), g4, `${step} after completion`);
  assert.equal(isComplete(g4), true);
});

test("a card only lands on its own position: cross-position asks are rejected (no merged steps)", () => {
  for (const step of STEPS) {
    for (const into of STEPS) {
      if (into === step) continue;
      const g0 = initialGame();
      assert.equal(reduceGame(g0, askInto(step, into)), g0, `${step} onto ${into} from the start`);
    }
  }
  // even the next step in sequence is rejected when dropped on the wrong position
  const g1 = run([ask("servant")]);
  assert.equal(reduceGame(g1, askInto("dependent", "confession")), g1);
  assert.equal(reduceGame(g1, askInto("dependent", "servant")), g1);
  // the same step dropped on its own position works exactly like a tap
  assert.deepEqual(reduceGame(g1, askInto("dependent", "dependent")), reduceGame(g1, ask("dependent")));
});

test("no-ops return the SAME object (bad events, unknown steps, retry with nothing in front)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, ask("servant"));
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, ask("sea")), g0);
  assert.equal(reduceGame(g0, { type: "ASK" }), g0);
  assert.equal(reduceGame(g0, { type: "ASK", step: null }), g0);
  assert.equal(reduceGame(g1, { type: "POUR", into: "cup" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the step in front but keeps what has been revealed", () => {
  const g = run([ask("servant"), ask("dependent"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.deepEqual(g.revealed, { servant: true, dependent: true, deeper: false, confession: false });
  assert.equal(outcome(g), null);
  assert.equal(nextStep(g), "deeper", "sequence continues where it left off after retry");
  assert.deepEqual(reduceGame(g, ask("deeper")), run([ask("servant"), ask("dependent"), ask("deeper")]));
});

test("revealing a step never mutates the previous revealed object (no churn on the old value)", () => {
  const g1 = reduceGame(initialGame(), ask("servant"));
  const g2 = reduceGame(g1, { type: "RETRY" });
  assert.equal(g2.revealed, g1.revealed, "retry keeps the revealed object identity");
  const g3 = reduceGame(g2, ask("dependent"));
  assert.notEqual(g3.revealed, g1.revealed);
  assert.deepEqual(g1.revealed, { ...ALL_FALSE, servant: true }, "the earlier game is unchanged");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(STEPS.map(ask));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, revealed: ALL_FALSE });
  assert.deepEqual(run([ask("servant")], initialGame()), run([ask("servant")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, ask("servant"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.revealed));
});

test("toneFor gives quiet, short, pure parameters only for a revealed step in front", () => {
  for (const step of STEPS) {
    const g = run(STEPS.slice(0, STEPS.indexOf(step) + 1).map(ask));
    const t = toneFor(g);
    assert.equal(t.kind, "ask");
    assert.equal(t.step, step);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
    assert.deepEqual(toneFor(g), t);
  }
  assert.equal(toneFor(run([ask("servant"), { type: "RETRY" }])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    const step = STEPS[Math.floor(rnd() * STEPS.length)];
    if (r < 0.5) return ask(step);
    if (r < 0.65) return askInto(step, STEPS[Math.floor(rnd() * STEPS.length)]);
    if (r < 0.9) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || STEPS.includes(a.front));
  // invariant under any stream: revealed flags form a prefix of the asking sequence
  const seq = STEPS.map((s) => a.revealed[s]);
  const firstFalse = seq.indexOf(false);
  assert.ok(seq.slice(firstFalse === -1 ? seq.length : firstFalse).every((v) => v === false), "revealed is always a prefix: " + JSON.stringify(a.revealed));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/fruit.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
