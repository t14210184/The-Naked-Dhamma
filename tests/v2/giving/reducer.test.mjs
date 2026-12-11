import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/giving.mjs";
import { GAME_EVENTS, PORTION_COUNT, RECIPIENTS, allGiven, bothTried, givenCount, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/giving.mjs";

const give = (to) => ({ type: "HAND_OUT", to });
const hoard = () => ({ type: "HOARD" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const view = (g) => ({ mode: g.mode, gifted: g.gifted, held: g.held });

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "giving");
  assert.deepEqual([...GAME_EVENTS], ["HAND_OUT", "HOARD", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().gifted));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing handed out, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.mode, null);
  assert.deepEqual(g.gifted, { first: false, second: false, third: false });
  assert.equal(g.held, PORTION_COUNT);
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(allGiven(g), false);
  assert.equal(givenCount(g), 0);
  assert.equal(toneFor(g), null);
});

test("handing out to each person: shared outcome; hoarding: hoarded outcome", () => {
  for (const r of RECIPIENTS) {
    const g = reduceGame(initialGame(), give(r));
    assert.equal(g.mode, "sharing", r);
    assert.equal(g.gifted[r], true, r);
    assert.equal(outcome(g), "shared", r);
    assert.equal(g.held, PORTION_COUNT - 1, r);
    assert.deepEqual(g.tried, { sharing: true, hoarding: false }, r);
  }
  const h = reduceGame(initialGame(), hoard());
  assert.equal(h.mode, "hoarding");
  assert.equal(outcome(h), "hoarded");
  assert.equal(h.held, PORTION_COUNT);
  assert.deepEqual(h.gifted, { first: false, second: false, third: false });
  assert.deepEqual(h.tried, { sharing: false, hoarding: true });
});

test("the tray model: portions are plain counts (three portions, held drops as people receive)", () => {
  assert.equal(PORTION_COUNT, 3);
  assert.ok(Object.isFrozen(RECIPIENTS));
  assert.deepEqual([...RECIPIENTS], ["first", "second", "third"]);
  const one = run([give("first")]);
  const two = run([give("first"), give("second")]);
  const three = run([give("first"), give("second"), give("third")]);
  assert.equal(givenCount(one), 1);
  assert.equal(one.held, 2);
  assert.equal(givenCount(two), 2);
  assert.equal(two.held, 1);
  assert.equal(allGiven(two), false);
  assert.equal(givenCount(three), 3);
  assert.equal(three.held, 0);
  assert.equal(allGiven(three), true);
});

test("order independence: handing out in different orders reaches the same set of people", () => {
  const a = run([give("first"), give("second"), give("third")]);
  const b = run([give("third"), give("second"), give("first")]);
  assert.deepEqual(a.gifted, { first: true, second: true, third: true });
  assert.deepEqual(b.gifted, a.gifted);
  assert.equal(allGiven(a), true);
  assert.equal(allGiven(b), true);
  // hoard, retry, then give shows the same tray state as giving straight away (tried.hoarding differs)
  const viaHoard = run([hoard(), retry(), give("first")]);
  const direct = run([give("first")]);
  assert.deepEqual(view(viaHoard), view(direct));
  assert.equal(viaHoard.tried.hoarding, true);
  assert.equal(direct.tried.hoarding, false);
  // handing out straight after hoarding (no explicit retry) is the same tray state as retry + hand out
  assert.deepEqual(view(run([hoard(), give("second")])), view(run([hoard(), retry(), give("second")])));
});

test("no-ops return the SAME object (same person again, hoard again, hoard after giving, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, give("first"));
  assert.equal(reduceGame(g1, give("first")), g1, "same person again");
  const h1 = reduceGame(g0, hoard());
  assert.equal(reduceGame(h1, hoard()), h1, "hoard again");
  assert.equal(reduceGame(g1, hoard()), g1, "hoard after giving needs a retry first");
  assert.equal(reduceGame(g0, retry()), g0, "retry with nothing tried");
  assert.equal(reduceGame(g0, give("fourth")), g0);
  assert.equal(reduceGame(g0, { type: "HAND_OUT" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading/source-style events never change game state", () => {
  const g1 = run([give("second")]);
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E00-AN3.57" }), g1);
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E00-SA95" }), g1);
});

test("retry clears the current try but keeps what has been tried", () => {
  const g = run([give("first"), give("third"), retry()]);
  assert.equal(g.mode, null);
  assert.deepEqual(g.gifted, { first: false, second: false, third: false });
  assert.equal(g.held, PORTION_COUNT);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.tried, { sharing: true, hoarding: false });
  const h = run([hoard(), retry()]);
  assert.deepEqual(h.tried, { sharing: false, hoarding: true });
});

test("handing out again after retry keeps the tried object identity (no churn)", () => {
  const g1 = run([give("first"), retry()]);
  const g2 = reduceGame(g1, give("second"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([give("first"), hoard(), retry(), give("third")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { mode: null, gifted: { first: false, second: false, third: false }, held: PORTION_COUNT, tried: { sharing: false, hoarding: false } });
  assert.deepEqual(run([give("first")], initialGame()), run([give("first")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, give("third"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.gifted) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a sharing or hoarding state", () => {
  const s = toneFor(run([give("first")]));
  const h = toneFor(run([hoard()]));
  for (const t of [s, h]) { assert.equal(t.kind, "handout"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([give("first")])), s);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, (_, i) => {
    const x = rnd();
    if (x < 0.45) return give(RECIPIENTS[i % 3]);
    if (x < 0.65) return hoard();
    if (x < 0.9) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.mode === null || a.mode === "sharing" || a.mode === "hoarding");
  assert.equal(a.held, PORTION_COUNT - givenCount(a), "held always matches who has received");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/giving.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
