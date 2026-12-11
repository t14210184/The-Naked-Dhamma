import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/velama.mjs";
import { GAME_EVENTS, SIDES, bothLaid, bothPlaced, complete, initialGame, reduceGame, toneFor } from "../../../runtime/stages/velama.mjs";

const lay = (into) => ({ type: "LAY", into });
const place = (beside) => ({ type: "PLACE", beside });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "velama");
  assert.deepEqual([...GAME_EVENTS], ["LAY", "PLACE", "RETRY"]);
  assert.deepEqual([...SIDES], ["pali", "ma"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().laid));
  assert.ok(Object.isFrozen(initialGame().placed));
});

test("initial game: nothing laid out, no card up, not complete", () => {
  const g = initialGame();
  assert.equal(g.onTable, null);
  assert.equal(g.cardUp, null);
  assert.deepEqual(g.laid, { pali: false, ma: false });
  assert.deepEqual(g.placed, { pali: false, ma: false });
  assert.equal(bothLaid(g), false);
  assert.equal(bothPlaced(g), false);
  assert.equal(complete(g), false);
  assert.equal(toneFor(g), null);
});

test("laying out one side, then placing its card beside it", () => {
  const l = reduceGame(initialGame(), lay("pali"));
  assert.equal(l.onTable, "pali");
  assert.equal(l.cardUp, null);
  assert.deepEqual(l.laid, { pali: true, ma: false });
  assert.deepEqual(l.placed, { pali: false, ma: false });
  const p = reduceGame(l, place("pali"));
  assert.equal(p.onTable, "pali");
  assert.equal(p.cardUp, "pali");
  assert.deepEqual(p.placed, { pali: true, ma: false });
  assert.equal(complete(p), false, "one side done is not complete");
});

test("a card can only be placed beside a list that is already laid out", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, place("pali")), g0);
  const onlyMa = reduceGame(g0, lay("ma"));
  assert.equal(reduceGame(onlyMa, place("pali")), onlyMa, "pali card before the pali list is a no-op");
});

test("order independence: pali-then-ma and ma-then-pali both complete", () => {
  const a = run([lay("pali"), place("pali"), lay("ma"), place("ma")]);
  const b = run([lay("ma"), place("ma"), lay("pali"), place("pali")]);
  assert.deepEqual(a.laid, { pali: true, ma: true });
  assert.deepEqual(b.laid, { pali: true, ma: true });
  assert.deepEqual(a.placed, { pali: true, ma: true });
  assert.deepEqual(b.placed, { pali: true, ma: true });
  assert.equal(complete(a), true);
  assert.equal(complete(b), true);
  assert.equal(a.onTable, "ma");
  assert.equal(b.onTable, "pali");
});

test("placing the other side's card switches the front seat without forgetting the first", () => {
  const g = run([lay("pali"), place("pali"), lay("ma"), place("ma"), place("pali")]);
  assert.equal(g.cardUp, "pali");
  assert.equal(g.onTable, "pali");
  assert.deepEqual(g.placed, { pali: true, ma: true });
  assert.equal(complete(g), true);
});

test("no-ops return the SAME object (same seat again, same card again, card before list, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, lay("pali"));
  assert.equal(reduceGame(g1, lay("pali")), g1);
  const g2 = reduceGame(g1, place("pali"));
  assert.equal(reduceGame(g2, place("pali")), g2);
  assert.equal(reduceGame(g2, lay("pali")), g2, "the front seat is already the pali seat");
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, lay("sea")), g0);
  assert.equal(reduceGame(g0, place("sea")), g0);
  assert.equal(reduceGame(g0, { type: "LAY" }), g0);
  assert.equal(reduceGame(g0, { type: "TALLY" }), g0);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the front seat and the card up, but keeps what was laid out and placed", () => {
  const g = run([lay("pali"), place("pali"), retry()]);
  assert.equal(g.onTable, null);
  assert.equal(g.cardUp, null);
  assert.deepEqual(g.laid, { pali: true, ma: false });
  assert.deepEqual(g.placed, { pali: true, ma: false });
  assert.equal(toneFor(g), null);
});

test("re-laying a seat already laid keeps the laid/placed object identity (no churn)", () => {
  const g1 = run([lay("pali"), place("pali"), retry()]);
  const g2 = reduceGame(g1, lay("pali"));
  assert.equal(g2.laid, g1.laid);
  assert.equal(g2.placed, g1.placed);
  const g3 = reduceGame(g2, place("pali"));
  assert.equal(g3.placed, g2.placed);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([lay("pali"), place("pali"), lay("ma"), place("ma")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { onTable: null, laid: { pali: false, ma: false }, placed: { pali: false, ma: false }, cardUp: null });
  assert.deepEqual(run([lay("pali")], initialGame()), run([lay("pali")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, lay("ma"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.laid) && Object.isFrozen(n.placed));
});

test("reading and source events never change game state (unknown types are ignored)", () => {
  const g = run([lay("pali")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "gift" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-AN9.20" }), g);
});

test("toneFor gives quiet, short, pure parameters only for a lay/place state", () => {
  const laid = toneFor(run([lay("ma")]));
  const placed = toneFor(run([lay("ma"), place("ma")]));
  assert.equal(laid.kind, "lay");
  assert.equal(laid.side, "ma");
  assert.equal(placed.kind, "place");
  assert.equal(placed.side, "ma");
  for (const t of [laid, placed]) { assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.deepEqual(toneFor(run([lay("ma")])), laid);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 6789;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.3) return lay("pali");
    if (r < 0.5) return lay("ma");
    if (r < 0.65) return place("pali");
    if (r < 0.8) return place("ma");
    if (r < 0.9) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.onTable === null || SIDES.includes(a.onTable));
  assert.ok(a.cardUp === null || SIDES.includes(a.cardUp));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/velama.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
