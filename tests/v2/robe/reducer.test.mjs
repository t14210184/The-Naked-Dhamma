import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/robe.mjs";
import { DESTINATIONS, GAME_EVENTS, bothTried, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/robe.mjs";

const offer = (to) => ({ type: "OFFER", to });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "robe");
  assert.deepEqual([...GAME_EVENTS], ["OFFER", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: robe on the table, no direction tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.recipient, null);
  assert.deepEqual(g.tried, { person: false, sangha: false });
  assert.equal(outcome(g), null);
  assert.equal(bothTried(g), false);
  assert.equal(toneFor(g), null);
});

test("offering toward the person and toward the sangha give their own outcomes", () => {
  const p = reduceGame(initialGame(), offer("person"));
  assert.equal(p.recipient, "person");
  assert.equal(outcome(p), "person");
  assert.deepEqual(p.tried, { person: true, sangha: false });
  const s = reduceGame(initialGame(), offer("sangha"));
  assert.equal(s.recipient, "sangha");
  assert.equal(outcome(s), "sangha");
  assert.deepEqual(s.tried, { person: false, sangha: true });
});

test("order independence: person then sangha and sangha then person end in the same tried set", () => {
  const a = run([offer("person"), { type: "RETRY" }, offer("sangha")]);
  const b = run([offer("sangha"), { type: "RETRY" }, offer("person")]);
  assert.deepEqual(a.tried, { person: true, sangha: true });
  assert.deepEqual(b.tried, { person: true, sangha: true });
  assert.equal(bothTried(a), true);
  assert.equal(a.recipient, "sangha");
  assert.equal(b.recipient, "person");
  // offering straight in the other direction (no explicit retry) is the same as retry + offer
  assert.deepEqual(run([offer("person"), offer("sangha")]), run([offer("person"), { type: "RETRY" }, offer("sangha")]));
  // tried flags reach the same set whichever order
  assert.deepEqual(run([offer("person"), offer("sangha")]).tried, run([offer("sangha"), offer("person")]).tried);
});

test("no-ops return the SAME object (same direction again, retry with robe on table, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, offer("person"));
  assert.equal(reduceGame(g1, offer("person")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, offer("village")), g0);
  assert.equal(reduceGame(g0, { type: "OFFER" }), g0);
  assert.equal(reduceGame(g1, { type: "WEAR" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([offer("sangha")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "gift" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-MN142" }), g);
});

test("retry puts the robe back on the table but keeps what has been tried", () => {
  const g = run([offer("person"), { type: "RETRY" }]);
  assert.equal(g.recipient, null);
  assert.deepEqual(g.tried, { person: true, sangha: false });
  assert.equal(outcome(g), null);
});

test("re-offering a direction already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([offer("person"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, offer("person"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([offer("person"), offer("sangha")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { recipient: null, tried: { person: false, sangha: false } });
  assert.deepEqual(run([offer("person")], initialGame()), run([offer("person")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, offer("sangha"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for an offered state", () => {
  const p = toneFor(run([offer("person")]));
  const s = toneFor(run([offer("sangha")]));
  for (const t of [p, s]) { assert.equal(t.kind, "offer"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([offer("person")])), p);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? offer("person") : x < 0.7 ? offer("sangha") : x < 0.9 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.recipient === null || DESTINATIONS.includes(a.recipient));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/robe.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
