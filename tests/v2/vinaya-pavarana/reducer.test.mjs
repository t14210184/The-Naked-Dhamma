import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-pavarana.mjs";
import { GAME_EVENTS, PANEL_IDS, allOpened, allTried, initialGame, isOpen, isPanel, openedCount, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vinaya-pavarana.mjs";

const open = (panel) => ({ type: "OPEN_PANEL", panel });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL_FALSE = { "E50-PALI": false, "E50-DHARM": false, "E50-MAHI": false, "E50-SARVA": false, "E50-MAHA": false, "E50-MULA": false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-pavarana");
  assert.deepEqual([...GAME_EVENTS], ["OPEN_PANEL", "RETRY"]);
  assert.deepEqual([...PANEL_IDS], ["E50-PALI", "E50-DHARM", "E50-MAHI", "E50-SARVA", "E50-MAHA", "E50-MULA"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().opened));
  assert.ok(Object.isFrozen(initialGame().tried));
  assert.ok(Object.isFrozen(PANEL_IDS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("initial game: nothing opened, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.opened, ALL_FALSE);
  assert.deepEqual(g.tried, ALL_FALSE);
  assert.equal(outcome(g), null);
  assert.equal(openedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allOpened(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("opening one panel puts it in front; opening all six reaches allOpened in either order", () => {
  const one = reduceGame(initialGame(), open("E50-PALI"));
  assert.equal(one.front, "E50-PALI");
  assert.equal(outcome(one), "E50-PALI");
  assert.equal(isOpen(one, "E50-PALI"), true);
  assert.equal(isOpen(one, "E50-DHARM"), false);
  assert.equal(one.tried["E50-PALI"], true);
  assert.equal(openedCount(one), 1);

  const fwd = run(PANEL_IDS.map(open));
  assert.equal(allOpened(fwd), true);
  assert.equal(allTried(fwd), true);
  assert.equal(openedCount(fwd), PANEL_IDS.length);
  const rev = run([...PANEL_IDS].reverse().map(open));
  assert.equal(allOpened(rev), true);
  assert.deepEqual(rev.opened, fwd.opened);
  assert.deepEqual(rev.tried, fwd.tried);
});

test("isPanel / isOpen reject unknown ids without throwing", () => {
  assert.equal(isPanel("E50-PALI"), true);
  assert.equal(isPanel("E50-UNKNOWN"), false);
  assert.equal(isPanel(null), false);
  assert.equal(isPanel(undefined), false);
  assert.equal(isOpen(initialGame(), "E50-UNKNOWN"), false);
  assert.equal(isOpen(initialGame(), null), false);
});

test("no-ops return the SAME object (re-open, retry with nothing in front, bad and non-game events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, open("E50-MAHA"));
  assert.equal(reduceGame(g1, open("E50-MAHA")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, open("E50-UNKNOWN")), g0);
  assert.equal(reduceGame(g0, { type: "OPEN_PANEL" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E50-PALI" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E50-PALI" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry closes the front panel but keeps what has been tried", () => {
  const g = run([open("E50-PALI"), open("E50-DHARM"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(g.opened["E50-DHARM"], false);
  assert.equal(g.opened["E50-PALI"], true, "the other opened panel stays open");
  assert.equal(g.tried["E50-DHARM"], true, "tried history is kept");
  assert.equal(outcome(g), null);
  assert.equal(allOpened(g), false);
});

test("re-opening a panel already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([open("E50-SARVA"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, open("E50-SARVA"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(g2.opened["E50-SARVA"], true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(PANEL_IDS.map(open));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, opened: ALL_FALSE, tried: ALL_FALSE });
  assert.deepEqual(run([open("E50-PALI")], initialGame()), run([open("E50-PALI")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, open("E50-MULA"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.opened) && Object.isFrozen(n.tried));
});

test("toneFor gives the exact quiet object only for a panel in front", () => {
  assert.deepEqual(toneFor(run([open("E50-DHARM")])), { kind: "open-panel", panel: "E50-DHARM", seconds: 0.45, lowpass: 1100, gain: 0.1, soft: true });
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(run([open("E50-DHARM"), { type: "RETRY" }])), null);
  assert.deepEqual(toneFor(run([open("E50-DHARM")])), toneFor(run([open("E50-DHARM")])));
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.45) return open(PANEL_IDS[Math.floor(rnd() * PANEL_IDS.length)]);
    if (x < 0.75) return { type: "RETRY" };
    if (x < 0.9) return open("E50-UNKNOWN");
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || PANEL_IDS.includes(a.front));
  assert.equal(openedCount(a), PANEL_IDS.filter((p) => a.opened[p]).length);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-pavarana.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
