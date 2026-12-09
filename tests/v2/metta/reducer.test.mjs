import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/metta.mjs";
import { GAME_EVENTS, LENGTH_UNITS, VIEWS, bothSeen, initialGame, lengthOf, outcome, reduceGame, toneFor } from "../../../runtime/stages/metta.mjs";

const show = (into) => ({ type: "SHOW", into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "metta");
  assert.deepEqual([...GAME_EVENTS], ["SHOW", "CLEAR"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().seen));
});

test("initial game: nothing shown, nothing seen, no outcome", () => {
  const g = initialGame();
  assert.equal(g.view, null);
  assert.deepEqual(g.seen, { gift: false, metta: false });
  assert.equal(outcome(g), null);
  assert.equal(bothSeen(g), false);
  assert.equal(toneFor(g), null);
});

test("showing the gift bar: long outcome; showing the metta bar: brief outcome", () => {
  const gi = reduceGame(initialGame(), show("gift"));
  assert.equal(gi.view, "gift");
  assert.equal(outcome(gi), "long");
  assert.deepEqual(gi.seen, { gift: true, metta: false });
  const me = reduceGame(initialGame(), show("metta"));
  assert.equal(me.view, "metta");
  assert.equal(outcome(me), "brief");
  assert.deepEqual(me.seen, { gift: false, metta: true });
});

test("visual lengths are plain model lengths (long bar far longer than the tiny bar)", () => {
  assert.equal(LENGTH_UNITS.gift, 90, "model constant: long bar");
  assert.equal(LENGTH_UNITS.metta, 3, "model constant: tiny bar");
  assert.ok(Object.isFrozen(LENGTH_UNITS));
  assert.equal(lengthOf("gift"), 90);
  assert.equal(lengthOf("metta"), 3);
  assert.ok(lengthOf("gift") > lengthOf("metta"));
  assert.equal(lengthOf("sea"), null);
  assert.deepEqual([...VIEWS], ["gift", "metta"]);
});

test("order independence: gift then metta and metta then gift mark both seen", () => {
  const a = run([show("gift"), { type: "CLEAR" }, show("metta")]);
  const b = run([show("metta"), { type: "CLEAR" }, show("gift")]);
  assert.deepEqual(a.seen, { gift: true, metta: true });
  assert.deepEqual(b.seen, { gift: true, metta: true });
  assert.equal(bothSeen(a), true);
  assert.equal(a.view, "metta");
  assert.equal(b.view, "gift");
  // showing the other bar straight away (no explicit clear) is the same as clear + show
  assert.deepEqual(run([show("gift"), show("metta")]), run([show("gift"), { type: "CLEAR" }, show("metta")]));
  assert.deepEqual(run([show("gift"), show("metta")]).seen, run([show("metta"), show("gift")]).seen);
});

test("no-ops return the SAME object (same bar again, clear with nothing shown, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, show("gift"));
  assert.equal(reduceGame(g1, show("gift")), g1);
  assert.equal(reduceGame(g0, { type: "CLEAR" }), g0);
  assert.equal(reduceGame(g0, show("sea")), g0);
  assert.equal(reduceGame(g0, { type: "SHOW" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("clear hides the current bar but keeps what has been seen", () => {
  const g = run([show("gift"), { type: "CLEAR" }]);
  assert.equal(g.view, null);
  assert.deepEqual(g.seen, { gift: true, metta: false });
  assert.equal(outcome(g), null);
});

test("re-showing a bar already seen keeps the seen object identity (no churn)", () => {
  const g1 = run([show("gift"), { type: "CLEAR" }]);
  const g2 = reduceGame(g1, show("gift"));
  assert.equal(g2.seen, g1.seen);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([show("gift"), show("metta")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { view: null, seen: { gift: false, metta: false } });
  assert.deepEqual(run([show("gift")], initialGame()), run([show("gift")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, show("metta"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.seen));
});

test("toneFor gives quiet, short, pure parameters only for a shown bar", () => {
  const gi = toneFor(run([show("gift")]));
  const me = toneFor(run([show("metta")]));
  for (const t of [gi, me]) { assert.equal(t.kind, "show"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([show("gift")])), gi);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => { const x = rnd(); return x < 0.35 ? show("gift") : x < 0.7 ? show("metta") : x < 0.9 ? { type: "CLEAR" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.view === null || VIEWS.includes(a.view));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/metta.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
