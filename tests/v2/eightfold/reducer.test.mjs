import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/eightfold.mjs";
import { CARD_IDS, GAME_EVENTS, allPlaced, allTried, initialGame, isCard, isPlaced, outcome, placedCount, reduceGame, toneFor, triedCount } from "../../../runtime/stages/eightfold.mjs";

const place = (card) => ({ type: "PLACE", card });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { view: false, intention: false, speech: false, action: false, livelihood: false, effort: false, mindfulness: false, concentration: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "eightfold");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing in front, placed or tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.placed, BLANK);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(placedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allPlaced(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
  for (const c of CARD_IDS) assert.equal(isPlaced(g, c), false);
});

test("placing a card: it is in front and on the ring, like every other card", () => {
  const g = reduceGame(initialGame(), place("view"));
  assert.equal(g.front, "view");
  assert.equal(outcome(g), "view");
  assert.equal(isPlaced(g, "view"), true);
  assert.deepEqual(g.tried, { ...BLANK, view: true });
  const p = reduceGame(initialGame(), place("concentration"));
  assert.equal(p.front, "concentration");
  assert.equal(isPlaced(p, "concentration"), true);
  assert.deepEqual(p.tried, { ...BLANK, concentration: true });
});

test("card list is frozen with exact contents, one card per factor", () => {
  assert.deepEqual([...CARD_IDS], ["view", "intention", "speech", "action", "livelihood", "effort", "mindfulness", "concentration"]);
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.equal(CARD_IDS.length, 8);
  assert.ok(isCard("speech") && !isCard("sea") && !isCard(null) && !isCard(undefined));
});

test("order independence: placing every card in either order ends all placed and all tried, with no rank stored", () => {
  const fwd = run(CARD_IDS.map(place));
  const rev = run([...CARD_IDS].reverse().map(place));
  assert.equal(allPlaced(fwd), true);
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.deepEqual(fwd.placed, rev.placed);
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(fwd.front, "concentration");
  assert.equal(rev.front, "view");
  assert.deepEqual(Object.keys(fwd).sort(), ["front", "placed", "tried"], "game state carries no order, level or tally field");
});

test("no-ops return the SAME object (already on the ring, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("speech"));
  assert.equal(reduceGame(g1, place("speech")), g1, "already on the ring is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sea")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([place("effort")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E17-SN458" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-SN458" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-SA783" }), g);
});

test("retry takes the front card back but keeps what has been tried and what else is on the ring", () => {
  const g = run([place("view"), place("speech"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(isPlaced(g, "speech"), false);
  assert.equal(isPlaced(g, "view"), true, "other cards stay on the ring");
  assert.equal(g.tried.speech, true, "tried history kept");
  assert.equal(toneFor(g), null);
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("action"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("action"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(isPlaced(g2, "action"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("view"), place("concentration")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, placed: BLANK, tried: BLANK });
  assert.deepEqual(run([place("view")], initialGame()), run([place("view")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("livelihood"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a card in front", () => {
  const a = toneFor(run([place("mindfulness")]));
  const b = toneFor(run([place("view")]));
  for (const t of [a, b]) { assert.equal(t.kind, "place"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(a.card, "mindfulness");
  assert.equal(b.card, "view");
  assert.deepEqual(toneFor(run([place("mindfulness")])), a);
  assert.equal(toneFor(null), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cards = [...CARD_IDS, "sea"];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? place(cards[Math.floor(rnd() * cards.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARD_IDS) assert.equal(typeof a.placed[c], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/eightfold.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
