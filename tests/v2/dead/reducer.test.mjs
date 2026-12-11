import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/dead.mjs";
import { BENEFICIARIES, GAME_EVENTS, allTried, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/dead.mjs";

const place = (to) => ({ type: "PLACE", to });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "dead");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.deepEqual([...BENEFICIARIES], ["hell", "animal", "human", "hungry", "heaven"]);
});

test("initial game: nothing set out, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.beside, null);
  assert.deepEqual(g.tried, { hell: false, animal: false, human: false, hungry: false, heaven: false });
  assert.equal(outcome(g), null);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("placing beside a card records only that card; outcome is just where it rests", () => {
  for (const b of BENEFICIARIES) {
    const g = reduceGame(initialGame(), place(b));
    assert.equal(g.beside, b);
    assert.equal(outcome(g), b);
    assert.equal(g.tried[b], true);
    assert.equal(BENEFICIARIES.filter((x) => g.tried[x]).length, 1);
  }
});

test("order independence: any order over all cards reaches allTried with the same tried set", () => {
  const fwd = run(BENEFICIARIES.map(place));
  const rev = run([...BENEFICIARIES].reverse().map(place));
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.equal(fwd.beside, "heaven");
  assert.equal(rev.beside, "hell");
  // placing straight beside another card is the same as retry + place
  assert.deepEqual(run([place("hell"), place("hungry")]), run([place("hell"), { type: "RETRY" }, place("hungry")]));
  assert.equal(allTried(run([place("hell"), place("animal")])), false);
});

test("no-ops return the SAME object (same card again, retry with nothing out, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("hungry"));
  assert.equal(reduceGame(g1, place("hungry")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sky")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "RECEIVE" }), g1, "no reception event exists");
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the current try but keeps what has been tried", () => {
  const g = run([place("hell"), { type: "RETRY" }]);
  assert.equal(g.beside, null);
  assert.deepEqual(g.tried, { hell: true, animal: false, human: false, hungry: false, heaven: false });
  assert.equal(outcome(g), null);
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("hell"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("hell"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(BENEFICIARIES.map(place));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { beside: null, tried: { hell: false, animal: false, human: false, hungry: false, heaven: false } });
  assert.deepEqual(run([place("human")], initialGame()), run([place("human")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("heaven"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state", () => {
  const t = toneFor(run([place("hungry")]));
  assert.equal(t.kind, "place");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(run([place("hungry")])), t);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    return x < 0.6 ? place(BENEFICIARIES[Math.floor(rnd() * BENEFICIARIES.length)]) : x < 0.85 ? { type: "RETRY" } : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.beside === null || BENEFICIARIES.includes(a.beside));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/dead.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
