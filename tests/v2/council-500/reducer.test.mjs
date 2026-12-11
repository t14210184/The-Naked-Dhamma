import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/council-500.mjs";
import { CARDS, GAME_EVENTS, allLaid, anyTried, complete, initialGame, laidCount, outcome, reduceGame, toneFor } from "../../../runtime/stages/council-500.mjs";

const [PALi, DHARM, MAHI] = CARDS;
const lay = (card) => ({ type: "LAY", card });
const turn = () => ({ type: "TURN_LIMIT" });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL = [lay(PALi), lay(DHARM), lay(MAHI)];

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "council-500");
  assert.deepEqual([...GAME_EVENTS], ["LAY", "TURN_LIMIT", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().laid));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: no card laid, nothing tried, limitation not turned", () => {
  const g = initialGame();
  assert.deepEqual(g.laid, { "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": false });
  assert.deepEqual(g.tried, { "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": false });
  assert.equal(g.limitTurned, false);
  assert.equal(laidCount(g), 0);
  assert.equal(allLaid(g), false);
  assert.equal(anyTried(g), false);
  assert.equal(complete(g), false);
  assert.equal(outcome(g), null);
  assert.equal(toneFor(g), null);
});

test("laying one card marks only that card; outcome is laid", () => {
  const g = reduceGame(initialGame(), lay(DHARM));
  assert.equal(g.laid[DHARM], true);
  assert.equal(g.laid[PALi], false);
  assert.equal(g.laid[MAHI], false);
  assert.equal(laidCount(g), 1);
  assert.equal(allLaid(g), false);
  assert.equal(outcome(g), "laid");
  assert.equal(g.limitTurned, false);
});

test("order independence: every laying order ends in the same state shape", () => {
  const orders = [
    [PALi, DHARM, MAHI],
    [MAHI, DHARM, PALi],
    [DHARM, MAHI, PALi],
    [MAHI, PALi, DHARM],
  ];
  for (const order of orders) {
    const g = run(order.map(lay));
    assert.equal(allLaid(g), true);
    assert.deepEqual(g.laid, { "E56-KD21": true, "E56-T1428-FIRST": true, "E56-T1421-FIRST": true });
    assert.deepEqual(g.tried, g.laid);
    assert.equal(complete(g), false, "not complete until the limitation card is turned");
  }
  const a = run(orders[0].map(lay));
  const b = run(orders[1].map(lay));
  assert.deepEqual(a, b);
});

test("the limitation card turns only after every witness card is laid", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, turn()), g0, "turning on an empty table is a no-op");
  const g1 = run([lay(PALi)]);
  assert.equal(reduceGame(g1, turn()), g1, "turning with cards missing is a no-op");
  const g2 = run([lay(PALi), lay(DHARM)]);
  assert.equal(reduceGame(g2, turn()), g2);
  const g3 = run([...ALL]);
  const g4 = reduceGame(g3, turn());
  assert.notEqual(g4, g3);
  assert.equal(g4.limitTurned, true);
  assert.equal(complete(g4), true);
  assert.equal(outcome(g4), "turned");
  assert.equal(g4.laid, g3.laid, "turning keeps the laid object identity");
  assert.equal(reduceGame(g4, turn()), g4, "turning twice is a no-op");
});

test("no-ops return the SAME object (re-lay, early turn, empty retry, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, lay(PALi));
  assert.equal(reduceGame(g1, lay(PALi)), g1, "re-laying a card already on the table");
  assert.equal(reduceGame(g0, retry()), g0, "retry with nothing laid");
  assert.equal(reduceGame(g0, lay("E00-UNKNOWN")), g0, "unknown card");
  assert.equal(reduceGame(g0, { type: "LAY" }), g0, "LAY without a card");
  assert.equal(reduceGame(g1, turn()), g1, "early TURN_LIMIT");
  assert.equal(reduceGame(g1, { type: "POUR", into: "cup" }), g1, "foreign event");
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E56-KD21" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E56-KD21" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry lifts every card and un-turns the limitation, but keeps what was tried", () => {
  const g = run([...ALL, turn(), retry()]);
  assert.equal(laidCount(g), 0);
  assert.equal(g.limitTurned, false);
  assert.deepEqual(g.tried, { "E56-KD21": true, "E56-T1428-FIRST": true, "E56-T1421-FIRST": true });
  assert.equal(anyTried(g), true);
  assert.equal(outcome(g), null);
  const g1 = run([lay(MAHI), retry()]);
  assert.deepEqual(g1.tried, { "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": true });
});

test("re-laying a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([lay(PALi), retry()]);
  const g2 = reduceGame(g1, lay(PALi));
  assert.equal(g2.tried, g1.tried);
  const g3 = reduceGame(g1, lay(DHARM));
  assert.notEqual(g3.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([...ALL, turn()]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), {
    laid: { "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": false },
    tried: { "E56-KD21": false, "E56-T1428-FIRST": false, "E56-T1421-FIRST": false },
    limitTurned: false,
  });
  assert.deepEqual(run([lay(PALi)], initialGame()), run([lay(PALi)], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, lay(MAHI));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.laid) && Object.isFrozen(n.tried));
});

test("CARDS is frozen with the three witness ids in claim order", () => {
  assert.ok(Object.isFrozen(CARDS));
  assert.deepEqual([...CARDS], ["E56-KD21", "E56-T1428-FIRST", "E56-T1421-FIRST"]);
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("toneFor gives quiet, short, pure parameters only for a laid or turned state", () => {
  const laid = toneFor(run([lay(PALi)]));
  const turned = toneFor(run([...ALL, turn()]));
  for (const t of [laid, turned]) { assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(laid.kind, "lay");
  assert.equal(turned.kind, "turn");
  assert.deepEqual(toneFor(run([lay(PALi)])), laid);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.5) return lay(CARDS[Math.floor(rnd() * 3)]);
    if (x < 0.7) return turn();
    if (x < 0.9) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARDS) assert.equal(typeof a.laid[c], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/council-500.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
