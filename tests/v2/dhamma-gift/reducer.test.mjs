import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/dhamma-gift.mjs";
import { CARD_IDS, GAME_EVENTS, POINT_IDS, allPlaced, allTried, initialGame, isCard, isPlaced, isPoint, outcome, placedCount, pointComplete, reduceGame, toneFor, triedCount } from "../../../runtime/stages/dhamma-gift.mjs";

const place = (card) => ({ type: "PLACE", card });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = {
  "dhp-giving": false, "uv-giving": false,
  "dhp-taste": false, "uv-taste": false,
  "dhp-delight": false, "uv-delight": false,
  "dhp-patience": false, "uv-patience": false,
  "dhp-craving": false, "uv-craving": false,
};

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "dhamma-gift");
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
  for (const p of POINT_IDS) assert.equal(pointComplete(g, p), false);
});

test("placing a card: it is in front and in the table; a point completes only with both traditions", () => {
  const g = reduceGame(initialGame(), place("dhp-giving"));
  assert.equal(g.front, "dhp-giving");
  assert.equal(outcome(g), "dhp-giving");
  assert.equal(isPlaced(g, "dhp-giving"), true);
  assert.deepEqual(g.tried, { ...BLANK, "dhp-giving": true });
  assert.equal(pointComplete(g, "giving"), false, "one tradition alone does not complete the point");
  const both = reduceGame(g, place("uv-giving"));
  assert.equal(pointComplete(both, "giving"), true, "both traditions side by side complete the point");
  assert.equal(pointComplete(both, "taste"), false);
});

test("card and point lists are frozen with exact contents", () => {
  assert.deepEqual([...POINT_IDS], ["giving", "taste", "delight", "patience", "craving"]);
  assert.deepEqual([...CARD_IDS], [
    "dhp-giving", "uv-giving",
    "dhp-taste", "uv-taste",
    "dhp-delight", "uv-delight",
    "dhp-patience", "uv-patience",
    "dhp-craving", "uv-craving",
  ]);
  assert.ok(Object.isFrozen(POINT_IDS));
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.equal(CARD_IDS.length, 10);
  assert.ok(isCard("uv-craving") && !isCard("sea") && !isCard(null));
  assert.ok(isPoint("craving") && !isPoint("sea") && !isPoint(null));
  for (const p of POINT_IDS) {
    assert.ok(CARD_IDS.includes(`dhp-${p}`), p);
    assert.ok(CARD_IDS.includes(`uv-${p}`), p);
  }
});

test("order independence: placing every card in either order ends all placed and all tried", () => {
  const fwd = run(CARD_IDS.map(place));
  const rev = run([...CARD_IDS].reverse().map(place));
  assert.equal(allPlaced(fwd), true);
  assert.equal(allTried(fwd), true);
  assert.equal(allTried(rev), true);
  assert.deepEqual(fwd.placed, rev.placed);
  assert.deepEqual(fwd.tried, rev.tried);
  assert.equal(fwd.front, "uv-craving");
  assert.equal(rev.front, "dhp-giving");
  for (const p of POINT_IDS) assert.equal(pointComplete(fwd, p), true);
});

test("no-ops return the SAME object (already in the table, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("dhp-taste"));
  assert.equal(reduceGame(g1, place("dhp-taste")), g1, "same card again is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sea")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([place("uv-delight")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E00-DHAMMA-DHP354" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-DHAMMA-DHP354" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E00-DHAMMA-UV2631" }), g);
});

test("retry takes the front card back but keeps what has been tried and what else is in the table", () => {
  const g = run([place("dhp-giving"), place("uv-giving"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(isPlaced(g, "uv-giving"), false);
  assert.equal(isPlaced(g, "dhp-giving"), true, "the other tradition's card stays in the table");
  assert.equal(pointComplete(g, "giving"), false);
  assert.equal(g.tried["uv-giving"], true, "tried history kept");
  assert.equal(toneFor(g), null);
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("uv-patience"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("uv-patience"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(isPlaced(g2, "uv-patience"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("dhp-giving"), place("uv-craving")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, placed: BLANK, tried: BLANK });
  assert.deepEqual(run([place("dhp-giving")], initialGame()), run([place("dhp-giving")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("dhp-craving"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a card in front", () => {
  const a = toneFor(run([place("uv-taste")]));
  assert.deepEqual(a, { kind: "place", card: "uv-taste", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true });
  assert.ok(a.gain <= 0.2 && a.seconds <= 2);
  assert.deepEqual(toneFor(run([place("uv-taste")])), a);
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
  const src = readFileSync(new URL("../../../runtime/stages/dhamma-gift.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
