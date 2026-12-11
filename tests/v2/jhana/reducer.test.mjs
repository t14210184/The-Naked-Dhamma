import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/jhana.mjs";
import { CARD_IDS, CARD_SHELF, GAME_EVENTS, SHELVES, allPlaced, allTried, bothShelvesFilled, initialGame, isCard, isPlaced, isShelf, outcome, placedCount, placedOnShelf, reduceGame, shelfOf, toneFor, triedCount } from "../../../runtime/stages/jhana.mjs";

const setOn = (card, shelf) => ({ type: "SET_ON", card, shelf: shelf || shelfOf(card) });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const ALL = [...CARD_IDS];

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "jhana");
  assert.deepEqual([...GAME_EVENTS], ["SET_ON", "RETRY"]);
  assert.deepEqual([...SHELVES], ["formula", "simile"]);
  assert.deepEqual([...CARD_IDS], ["formula-first", "formula-second", "formula-third", "formula-fourth", "simile-bath", "simile-spring", "simile-lotus", "simile-cloth"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("CARD_SHELF is frozen with exact contents: four formula cards, four simile cards", () => {
  assert.ok(Object.isFrozen(CARD_SHELF));
  assert.deepEqual({ ...CARD_SHELF }, {
    "formula-first": "formula",
    "formula-second": "formula",
    "formula-third": "formula",
    "formula-fourth": "formula",
    "simile-bath": "simile",
    "simile-spring": "simile",
    "simile-lotus": "simile",
    "simile-cloth": "simile",
  });
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.ok(Object.isFrozen(SHELVES));
  assert.equal(Object.keys(CARD_SHELF).length, 8);
  for (const id of CARD_IDS) {
    assert.ok(isCard(id), id);
    assert.ok(isShelf(shelfOf(id)), id);
  }
  assert.equal(isCard("formula-fifth"), false);
  assert.equal(shelfOf("formula-fifth"), null);
  assert.equal(shelfOf(null), null);
});

test("initial game: nothing placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.equal(placedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allPlaced(g), false);
  assert.equal(allTried(g), false);
  assert.equal(bothShelvesFilled(g), false);
  assert.equal(outcome(g), null);
  assert.equal(toneFor(g), null);
  for (const id of CARD_IDS) assert.equal(isPlaced(g, id), false, id);
});

test("setting a formula card on the formula shelf and a simile card on the simile shelf", () => {
  const f = reduceGame(initialGame(), setOn("formula-first"));
  assert.equal(f.front, "formula-first");
  assert.equal(isPlaced(f, "formula-first"), true);
  assert.equal(placedOnShelf(f, "formula"), 1);
  assert.equal(placedOnShelf(f, "simile"), 0);
  const s = reduceGame(initialGame(), setOn("simile-lotus"));
  assert.equal(s.front, "simile-lotus");
  assert.equal(isPlaced(s, "simile-lotus"), true);
  assert.equal(placedOnShelf(s, "simile"), 1);
  assert.equal(placedOnShelf(s, "formula"), 0);
});

test("negative: a card can never land on the other shelf (same object returned)", () => {
  const g = initialGame();
  for (const card of CARD_IDS) {
    const wrong = shelfOf(card) === "formula" ? "simile" : "formula";
    assert.equal(reduceGame(g, setOn(card, wrong)), g, `${card} onto ${wrong} must be a no-op`);
    assert.equal(reduceGame(g, { type: "SET_ON", card, shelf: "middle" }), g, `${card} onto a bogus shelf must be a no-op`);
  }
  const played = run([setOn("formula-first"), setOn("simile-bath")]);
  assert.equal(reduceGame(played, setOn("formula-second", "simile")), played);
  assert.equal(reduceGame(played, setOn("simile-cloth", "formula")), played);
  // every played card also refuses the other shelf even after it is placed
  assert.equal(reduceGame(played, setOn("formula-first", "simile")), played);
});

test("no-ops return the SAME object (same card again, retry with nothing placed, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, setOn("formula-third"));
  assert.equal(reduceGame(g1, setOn("formula-third")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, setOn("formula-fifth")), g0);
  assert.equal(reduceGame(g0, { type: "SET_ON" }), g0);
  assert.equal(reduceGame(g0, { type: "SET_ON", card: "formula-first" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([setOn("formula-first"), setOn("simile-bath")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E17-MN39-JHANA" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-MN39-JHANA" }), g);
  assert.equal(reduceGame(g, { type: "READ_OPEN" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW" }), g);
});

test("order independence: placing all cards in either order ends in the same state shape", () => {
  const forward = run(ALL.map((c) => setOn(c)));
  const reverse = run([...ALL].reverse().map((c) => setOn(c)));
  const mixed = run(["simile-cloth", "formula-first", "simile-bath", "formula-fourth", "simile-lotus", "formula-second", "simile-spring", "formula-third"].map((c) => setOn(c)));
  assert.deepEqual(forward.placed, reverse.placed);
  assert.deepEqual(forward.placed, mixed.placed);
  assert.deepEqual(forward.tried, reverse.tried);
  assert.equal(allPlaced(forward), true);
  assert.equal(allTried(forward), true);
  assert.equal(bothShelvesFilled(forward), true);
  assert.equal(placedOnShelf(forward, "formula"), 4);
  assert.equal(placedOnShelf(forward, "simile"), 4);
  // front is simply the last card set on
  assert.equal(forward.front, "simile-cloth");
  assert.equal(reverse.front, "formula-first");
});

test("bothShelvesFilled needs all four on each shelf, not just some on both", () => {
  const partial = run(["formula-first", "formula-second", "formula-third", "formula-fourth", "simile-bath", "simile-spring", "simile-lotus"].map((c) => setOn(c)));
  assert.equal(bothShelvesFilled(partial), false);
  assert.equal(allPlaced(partial), false);
  assert.equal(allTried(partial), false);
  const done = reduceGame(partial, setOn("simile-cloth"));
  assert.equal(bothShelvesFilled(done), true);
  assert.equal(allPlaced(done), true);
});

test("retry takes back only the card in front and keeps what has been tried", () => {
  const g = run([setOn("formula-first"), setOn("simile-bath"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(isPlaced(g, "simile-bath"), false);
  assert.equal(isPlaced(g, "formula-first"), true, "the earlier card stays on its shelf");
  assert.equal(g.tried["simile-bath"], true, "tried is remembered after retry");
  assert.equal(triedCount(g), 2);
  assert.equal(outcome(g), null);
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([setOn("simile-spring"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, setOn("simile-spring"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(isPlaced(g2, "simile-spring"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(ALL.map((c) => setOn(c)));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame().placed, {
    "formula-first": false,
    "formula-second": false,
    "formula-third": false,
    "formula-fourth": false,
    "simile-bath": false,
    "simile-spring": false,
    "simile-lotus": false,
    "simile-cloth": false,
  });
  assert.deepEqual(run([setOn("formula-first")], initialGame()), run([setOn("formula-first")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([setOn("formula-second")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, setOn("simile-lotus"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a placed state", () => {
  assert.deepEqual(toneFor(run([setOn("formula-first")])), { kind: "set-on", card: "formula-first", shelf: "formula", seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true });
  assert.deepEqual(toneFor(run([setOn("simile-bath")])), { kind: "set-on", card: "simile-bath", shelf: "simile", seconds: 0.55, lowpass: 800, gain: 0.1, soft: true });
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(null), null);
  assert.equal(toneFor(run([setOn("formula-first"), { type: "RETRY" }])), null);
  for (const c of CARD_IDS) {
    const t = toneFor(run([setOn(c)]));
    assert.equal(t.kind, "set-on", c);
    assert.equal(t.shelf, CARD_SHELF[c], c);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2, c);
  }
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 987654321;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 600 }, () => {
    const r = rnd();
    if (r < 0.4) return setOn(CARD_IDS[Math.floor(rnd() * CARD_IDS.length)]);
    if (r < 0.55) { const c = CARD_IDS[Math.floor(rnd() * CARD_IDS.length)]; return setOn(c, shelfOf(c) === "formula" ? "simile" : "formula"); }
    if (r < 0.8) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || isCard(a.front));
  // layers never merge: a placed formula card is never counted on the simile shelf and vice versa
  assert.equal(placedOnShelf(a, "formula") + placedOnShelf(a, "simile"), placedCount(a));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/jhana.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
