import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/friend.mjs";
import { GAME_EVENTS, STEP_COUNT, bothTried, friendSteps, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/friend.mjs";

const join = () => ({ type: "JOIN" });
const step = () => ({ type: "STEP" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "friend");
  assert.deepEqual([...GAME_EVENTS], ["JOIN", "STEP", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: no steps, friend not beside, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.steps, 0);
  assert.equal(g.joined, false);
  assert.deepEqual(g.tried, { alone: false, together: false });
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(friendSteps(g), null);
  assert.equal(toneFor(g), null);
});

test("the learner's own steps: alone steps mark tried.alone; joined steps mark tried.together", () => {
  const a = run([step(), step()]);
  assert.equal(a.steps, 2);
  assert.equal(a.joined, false);
  assert.equal(outcome(a), "alone");
  assert.deepEqual(a.tried, { alone: true, together: false });
  assert.equal(friendSteps(a), null, "friend never advances while waiting at the side");
  const t = run([join(), step(), step()]);
  assert.equal(t.steps, 2);
  assert.equal(t.joined, true);
  assert.equal(outcome(t), "together");
  assert.deepEqual(t.tried, { alone: false, together: true });
});

test("the friend never walks for the learner: JOIN alone takes no step and marks nothing tried", () => {
  const g = run([join()]);
  assert.equal(g.steps, 0, "JOIN must not advance the path");
  assert.equal(g.joined, true);
  assert.equal(outcome(g), "beside");
  assert.deepEqual(g.tried, { alone: false, together: false });
  assert.equal(friendSteps(g), 0);
});

test("the friend never gets ahead: friendSteps always equals the learner's own steps after JOIN", () => {
  for (let n = 0; n <= STEP_COUNT; n++) {
    const g = run([join(), ...Array.from({ length: n }, step)]);
    assert.equal(g.steps, n);
    assert.equal(friendSteps(g), n, `after ${n} learner steps the friend is at the learner's station, never ahead`);
    assert.ok(friendSteps(g) <= g.steps);
  }
  // stepping alone first, then joining: the friend comes to the learner's station, not beyond it
  const late = run([step(), step(), join()]);
  assert.equal(late.steps, 2);
  assert.equal(friendSteps(late), 2);
  const lateStep = reduceGame(late, step());
  assert.equal(lateStep.steps, 3);
  assert.equal(friendSteps(lateStep), 3);
  assert.deepEqual(lateStep.tried, { alone: true, together: true });
});

test("order independence: alone then together and together then alone both reach bothTried", () => {
  const a = run([step(), retry(), join(), step()]);
  const b = run([join(), step(), retry(), step()]);
  assert.deepEqual(a.tried, { alone: true, together: true });
  assert.deepEqual(b.tried, { alone: true, together: true });
  assert.equal(bothTried(a), true);
  assert.equal(bothTried(b), true);
  // joining mid-walk then stepping counts as together, whatever came before
  assert.deepEqual(run([step(), join(), step()]).tried, { alone: true, together: true });
});

test("no-ops return the SAME object (join again, step at the end, retry at the start, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, join());
  assert.equal(reduceGame(g1, join()), g1, "same-value re-select is a no-op");
  const atEnd = run([join(), step(), step(), step()]);
  assert.equal(atEnd.steps, STEP_COUNT);
  assert.equal(reduceGame(atEnd, step()), atEnd, "no step beyond the last stone");
  assert.equal(reduceGame(g0, retry()), g0, "retry with nothing walked is a no-op");
  assert.equal(reduceGame(g0, { type: "WALK_FOR_ME" }), g0, "there is no event that walks for the learner");
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
  assert.deepEqual(reduceGame(g1, { type: "STEP", into: "friend" }), reduceGame(g1, step()), "extra fields on STEP are ignored; the learner still takes the step");
});

test("retry returns to the start (friend waiting again) but keeps what has been tried", () => {
  const g = run([join(), step(), retry()]);
  assert.equal(g.steps, 0);
  assert.equal(g.joined, false);
  assert.deepEqual(g.tried, { alone: false, together: true });
  assert.equal(outcome(g), null);
  assert.equal(friendSteps(g), null);
});

test("re-stepping a way already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([step(), retry()]);
  const g2 = reduceGame(g1, step());
  assert.equal(g2.tried, g1.tried);
  const h1 = run([join(), step(), retry(), join()]);
  const h2 = reduceGame(h1, step());
  assert.equal(h2.tried, h1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([join(), step(), step()]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { steps: 0, joined: false, tried: { alone: false, together: false } });
  assert.deepEqual(run([join(), step()]), run([join(), step()]));
});

test("reading/source events never change game state (only JOIN/STEP/RETRY reach the reducer)", () => {
  // (the store routes READ_OPEN/SOURCE_VIEW away from the game reducer; here they must be no-ops)
  const g = run([join(), step()]);
  for (const ev of [{ type: "READ_OPEN", id: "E00-FRIEND-SN452" }, { type: "SOURCE_VIEW", id: "E00-FRIEND-SN452" }, { type: "OPEN_SOURCE" }]) {
    assert.equal(reduceGame(g, ev), g, `${ev.type} must be a no-op for game state`);
  }
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(reduceGame(g, join()), step());
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a walking/beside state", () => {
  const alone = toneFor(run([step()]));
  const together = toneFor(run([join(), step()]));
  const beside = toneFor(run([join()]));
  for (const t of [alone, together, beside]) { assert.equal(t.kind, "walk"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(alone.mode, "alone");
  assert.equal(together.mode, "together");
  assert.equal(beside.mode, "beside");
  assert.deepEqual(toneFor(run([step()])), alone);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.3 ? join() : x < 0.7 ? step() : x < 0.9 ? retry() : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.steps >= 0 && a.steps <= STEP_COUNT);
  assert.ok(friendSteps(a) === null || friendSteps(a) === a.steps, "friend is never ahead of the learner");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/friend.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
