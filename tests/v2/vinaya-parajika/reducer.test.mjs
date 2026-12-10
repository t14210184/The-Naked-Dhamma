import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-parajika.mjs";
import { GAME_EVENTS, WITNESSES, allTried, initialGame, isWitness, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-parajika.mjs";

const lay = (witness) => ({ type: "LAY", witness });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = {
  "E11-PM-pali": false,
  "E11-PM-dharm": false,
  "E11-PM-mahi-a": false,
  "E11-PM-mahi-b": false,
  "E11-PM-sarva": false,
  "E11-PM-maha": false,
  "E11-PM-mula": false,
};

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-parajika");
  assert.deepEqual([...GAME_EVENTS], ["LAY", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing laid, nothing tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(triedCount(g), 0);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("laying a card puts exactly that book on the table", () => {
  for (const w of WITNESSES) {
    const g = reduceGame(initialGame(), lay(w));
    assert.equal(g.front, w);
    assert.equal(outcome(g), w);
    assert.deepEqual(g.tried, { ...BLANK, [w]: true });
  }
});

test("witness list is frozen with exact contents", () => {
  assert.deepEqual([...WITNESSES], ["E11-PM-pali", "E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha", "E11-PM-mula"]);
  assert.ok(Object.isFrozen(WITNESSES));
  assert.ok(Object.isFrozen(GAME_EVENTS));
  assert.ok(isWitness("E11-PM-pali") && isWitness("E11-PM-mula") && !isWitness("E11-PM-one") && !isWitness(null) && !isWitness(""));
});

test("order independence: laying every card in either order ends all tried", () => {
  const fwd = run(WITNESSES.map(lay));
  const rev = run([...WITNESSES].reverse().map(lay));
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.equal(triedCount(fwd), 7);
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(fwd.front, "E11-PM-mula");
  assert.equal(rev.front, "E11-PM-pali");
  // laying a different card directly (no explicit retry) is the same as retry + lay
  assert.deepEqual(run([lay("E11-PM-pali"), lay("E11-PM-mula")]), run([lay("E11-PM-pali"), { type: "RETRY" }, lay("E11-PM-mula")]));
});

test("no-ops return the SAME object (same card again, retry with nothing out, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, lay("E11-PM-sarva"));
  assert.equal(reduceGame(g1, lay("E11-PM-sarva")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, lay("E11-PM-unknown")), g0);
  assert.equal(reduceGame(g0, lay("pali")), g0);
  assert.equal(reduceGame(g0, { type: "LAY" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([lay("E11-PM-dharm")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E11-PM-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-PM-pali" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E11-PM-mula" }), g);
});

test("retry takes the front card back but keeps what has been tried", () => {
  const g = run([lay("E11-PM-pali"), lay("E11-PM-mula"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(g.tried["E11-PM-pali"], true, "tried history kept");
  assert.equal(g.tried["E11-PM-mula"], true, "tried history kept");
  assert.equal(toneFor(g), null);
});

test("re-laying a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([lay("E11-PM-dharm"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, lay("E11-PM-dharm"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(g2.front, "E11-PM-dharm");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([lay("E11-PM-pali"), lay("E11-PM-mula")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, tried: BLANK });
  assert.deepEqual(run([lay("E11-PM-sarva")], initialGame()), run([lay("E11-PM-sarva")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, lay("E11-PM-maha"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a card on the table", () => {
  for (const w of WITNESSES) {
    const t = toneFor(run([lay(w)]));
    assert.equal(t.kind, "lay");
    assert.equal(t.witness, w);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  }
  assert.deepEqual(toneFor(run([lay("E11-PM-pali")])), toneFor(run([lay("E11-PM-pali")])));
  assert.equal(toneFor(null), null);
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const ws = [...WITNESSES, "E11-PM-unknown", null];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? lay(ws[Math.floor(rnd() * ws.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const w of WITNESSES) assert.equal(typeof a.tried[w], "boolean");
  assert.ok(a.front === null || isWitness(a.front));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-parajika.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
