import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/sivaka.mjs";
import { CARD_IDS, GAME_EVENTS, PAST_CARD, allSetOut, allTried, initialGame, isCard, isSetOut, outcome, reduceGame, setOutCount, toneFor, triedCount } from "../../../runtime/stages/sivaka.mjs";

const out = (card) => ({ type: "SET_OUT", card });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { bile: false, phlegm: false, wind: false, combined: false, season: false, care: false, external: false, kamma: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "sivaka");
  assert.deepEqual([...GAME_EVENTS], ["SET_OUT", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().setOut));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing in front, set out or tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.setOut, BLANK);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(setOutCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allSetOut(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
  for (const c of CARD_IDS) assert.equal(isSetOut(g, c), false);
});

test("setting out a card: it is in front and on the board; past action is one card among the others", () => {
  const g = reduceGame(initialGame(), out("bile"));
  assert.equal(g.front, "bile");
  assert.equal(outcome(g), "bile");
  assert.equal(isSetOut(g, "bile"), true);
  assert.deepEqual(g.tried, { ...BLANK, bile: true });
  const p = reduceGame(initialGame(), out(PAST_CARD));
  assert.equal(p.front, "kamma");
  assert.equal(isSetOut(p, "kamma"), true);
  assert.deepEqual(p.tried, { ...BLANK, kamma: true });
  assert.equal(PAST_CARD, "kamma");
  assert.ok(CARD_IDS.includes(PAST_CARD));
});

test("card list is frozen with exact contents, past action listed once among the others", () => {
  assert.deepEqual([...CARD_IDS], ["bile", "phlegm", "wind", "combined", "season", "care", "external", "kamma"]);
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.equal(CARD_IDS.filter((c) => c === PAST_CARD).length, 1);
  assert.ok(isCard("wind") && !isCard("sea") && !isCard(null));
});

test("order independence: setting out every card in either order ends all set out and all tried", () => {
  const fwd = run(CARD_IDS.map(out));
  const rev = run([...CARD_IDS].reverse().map(out));
  assert.equal(allSetOut(fwd), true);
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.deepEqual(fwd.setOut, rev.setOut);
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(fwd.front, "kamma");
  assert.equal(rev.front, "bile");
});

test("no-ops return the SAME object (already on the board, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, out("wind"));
  assert.equal(reduceGame(g1, out("wind")), g1, "already on the board is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, out("sea")), g0);
  assert.equal(reduceGame(g0, { type: "SET_OUT" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([out("season")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E00-SIVAKA-SN3621" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-SIVAKA-SN3621" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-SIVAKA-SA977" }), g);
});

test("retry takes the front card back but keeps what has been tried and what else is on the board", () => {
  const g = run([out("bile"), out("wind"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(isSetOut(g, "wind"), false);
  assert.equal(isSetOut(g, "bile"), true, "other cards stay on the board");
  assert.equal(g.tried.wind, true, "tried history kept");
  assert.equal(toneFor(g), null);
});

test("re-setting out a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([out("care"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, out("care"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(isSetOut(g2, "care"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([out("bile"), out("kamma")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, setOut: BLANK, tried: BLANK });
  assert.deepEqual(run([out("bile")], initialGame()), run([out("bile")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, out("external"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.setOut) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a card in front", () => {
  const a = toneFor(run([out("phlegm")]));
  const p = toneFor(run([out("kamma")]));
  for (const t of [a, p]) { assert.equal(t.kind, "set-out"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(a.card, "phlegm");
  assert.equal(p.card, "kamma");
  assert.deepEqual(toneFor(run([out("phlegm")])), a);
  assert.equal(toneFor(null), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cards = [...CARD_IDS, "sea"];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? out(cards[Math.floor(rnd() * cards.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARD_IDS) assert.equal(typeof a.setOut[c], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/sivaka.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
