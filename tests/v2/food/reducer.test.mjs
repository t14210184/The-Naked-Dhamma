import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/food.mjs";
import { GAME_EVENTS, QUESTIONS, allChecked, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/food.mjs";

const check = (question) => ({ type: "CHECK", question });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "food");
  assert.deepEqual([...GAME_EVENTS], ["CHECK", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().checked));
});

test("initial game: nothing checked, no focus, no outcome", () => {
  const g = initialGame();
  assert.equal(g.focus, null);
  assert.deepEqual(g.checked, { seen: false, heard: false, suspected: false });
  assert.equal(outcome(g), null);
  assert.equal(allChecked(g), false);
  assert.equal(toneFor(g), null);
});

test("checking each question sets focus and marks only that question", () => {
  for (const q of QUESTIONS) {
    const g = reduceGame(initialGame(), check(q));
    assert.equal(g.focus, q);
    assert.equal(outcome(g), q);
    assert.equal(g.checked[q], true);
    assert.equal(allChecked(g), false);
  }
});

test("order independence: seen/heard/suspected in any order end all checked", () => {
  const a = run([check("seen"), check("heard"), check("suspected")]);
  const b = run([check("suspected"), check("heard"), check("seen")]);
  const c = run([check("heard"), { type: "RETRY" }, check("seen"), check("suspected"), check("heard")]);
  for (const g of [a, b, c]) {
    assert.deepEqual(g.checked, { seen: true, heard: true, suspected: true });
    assert.equal(allChecked(g), true);
  }
  assert.equal(a.focus, "suspected");
  assert.equal(b.focus, "seen");
});

test("bowl contents never decide: checking is only about the three questions", () => {
  // There is no event that inspects the bowl or yields a verdict: only CHECK/RETRY exist,
  // and outcome only ever names the focused question (or null).
  for (const q of QUESTIONS) assert.equal(outcome(run([check(q)])), q);
  const g = run([check("seen"), check("heard"), check("suspected")]);
  assert.deepEqual(Object.keys(g).sort(), ["checked", "focus"]);
  assert.equal(reduceGame(g, { type: "TASTE" }), g);
  assert.equal(reduceGame(g, { type: "EAT" }), g);
});

test("no-ops return the SAME object (same question again, retry with nothing focused, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, check("seen"));
  assert.equal(reduceGame(g1, check("seen")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, check("sea")), g0);
  assert.equal(reduceGame(g0, { type: "CHECK" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading/source events never change game state", () => {
  const g = run([check("seen")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E23-KD6" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E23-T1428" }), g);
  assert.equal(reduceGame(initialGame(), { type: "READ_OPEN", id: "E23-KD6" }), initialGame());
});

test("retry clears the focus but keeps what has been checked", () => {
  const g = run([check("seen"), check("heard"), { type: "RETRY" }]);
  assert.equal(g.focus, null);
  assert.deepEqual(g.checked, { seen: true, heard: true, suspected: false });
  assert.equal(outcome(g), null);
});

test("re-checking a question already checked keeps the checked object identity (no churn)", () => {
  const g1 = run([check("seen"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, check("seen"));
  assert.equal(g2.checked, g1.checked);
  assert.equal(g2.focus, "seen");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([check("seen"), check("heard"), check("suspected")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { focus: null, checked: { seen: false, heard: false, suspected: false } });
  assert.deepEqual(run([check("seen")], initialGame()), run([check("seen")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, check("heard"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.checked));
});

test("toneFor gives quiet, short, pure parameters only for a focused state", () => {
  for (const q of QUESTIONS) {
    const t = toneFor(run([check(q)]));
    assert.equal(t.kind, "check");
    assert.equal(t.question, q);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
    assert.deepEqual(toneFor(run([check(q)])), t);
  }
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.3 ? check("seen") : x < 0.55 ? check("heard") : x < 0.8 ? check("suspected") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.focus === null || QUESTIONS.includes(a.focus));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/food.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
