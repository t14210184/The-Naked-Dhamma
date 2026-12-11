import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/three-merits.mjs";
import { CARD_IDS, GAME_EVENTS, allPlaced, allTried, initialGame, isCard, isPlaced, outcome, placedCount, reduceGame, toneFor, triedCount } from "../../../runtime/stages/three-merits.mjs";

const place = (card) => ({ type: "PLACE", card });
const retry = () => ({ type: "RETRY" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "three-merits");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing placed, nothing tried, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.placed, { giving: false, conduct: false, cultivation: false });
  assert.deepEqual(g.tried, { giving: false, conduct: false, cultivation: false });
  assert.equal(outcome(g), null);
  assert.equal(placedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allPlaced(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("placing one card at a time onto the same shelf: each placement adds exactly that card", () => {
  const g1 = reduceGame(initialGame(), place("giving"));
  assert.equal(g1.front, "giving");
  assert.equal(outcome(g1), "giving");
  assert.deepEqual(g1.placed, { giving: true, conduct: false, cultivation: false });
  assert.deepEqual(g1.tried, { giving: true, conduct: false, cultivation: false });
  const g2 = reduceGame(g1, place("conduct"));
  assert.deepEqual(g2.placed, { giving: true, conduct: true, cultivation: false });
  assert.equal(g2.front, "conduct");
  const g3 = reduceGame(g2, place("cultivation"));
  assert.deepEqual(g3.placed, { giving: true, conduct: true, cultivation: true });
  assert.equal(allPlaced(g3), true, "all three side by side on the one shelf");
  assert.equal(allTried(g3), true);
  assert.equal(placedCount(g3), 3);
});

test("no ranking: every card places with the same event shape and the same tone parameters", () => {
  for (const id of CARD_IDS) {
    const g = reduceGame(initialGame(), place(id));
    assert.equal(isPlaced(g, id), true, id);
    assert.deepEqual(toneFor(g), { kind: "place", card: id, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true }, id);
  }
  assert.deepEqual([...CARD_IDS], ["giving", "conduct", "cultivation"]);
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.ok(Object.isFrozen(GAME_EVENTS));
});

test("order independence: any order of placing all three ends with the same placed/tried sets", () => {
  const orders = [
    ["giving", "conduct", "cultivation"],
    ["cultivation", "giving", "conduct"],
    ["conduct", "cultivation", "giving"],
  ];
  for (const order of orders) {
    const g = run(order.map(place));
    assert.deepEqual(g.placed, { giving: true, conduct: true, cultivation: true }, order.join(","));
    assert.deepEqual(g.tried, { giving: true, conduct: true, cultivation: true }, order.join(","));
    assert.equal(allPlaced(g), true);
    assert.equal(g.front, order[2], "front is the most recently placed card");
  }
});

test("no-ops return the SAME object (same card again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("giving"));
  assert.equal(reduceGame(g1, place("giving")), g1, "re-placing a card already on the shelf");
  assert.equal(reduceGame(g0, retry()), g0);
  assert.equal(reduceGame(g0, place("heaven")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E00-THREE-AN836" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E00-THREE-DA9" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry takes back only the front card but keeps what has been tried", () => {
  const g = run([place("giving"), place("conduct"), retry()]);
  assert.equal(g.front, null);
  assert.deepEqual(g.placed, { giving: true, conduct: false, cultivation: false });
  assert.deepEqual(g.tried, { giving: true, conduct: true, cultivation: false });
  assert.equal(allTried(g), false);
  assert.equal(outcome(g), null);
  // the taken-back card can be placed again; tried object identity is kept (no churn)
  const g2 = reduceGame(g, place("conduct"));
  assert.equal(g2.tried, g.tried);
  assert.deepEqual(g2.placed, { giving: true, conduct: true, cultivation: false });
});

test("retry after all three placed keeps allTried true (closing stays) but one card leaves the shelf", () => {
  const g = run([place("giving"), place("conduct"), place("cultivation"), retry()]);
  assert.equal(allTried(g), true);
  assert.equal(placedCount(g), 2);
  assert.equal(isPlaced(g, "cultivation"), false);
  assert.equal(isPlaced(g, "giving"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("giving"), place("conduct"), place("cultivation")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), {
    front: null,
    placed: { giving: false, conduct: false, cultivation: false },
    tried: { giving: false, conduct: false, cultivation: false },
  });
  assert.deepEqual(run([place("giving")], initialGame()), run([place("giving")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = reduceGame(initialGame(), place("giving"));
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("conduct"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried));
});

test("isCard / isPlaced reject unknown ids", () => {
  const g = run([place("giving")]);
  assert.equal(isCard("giving"), true);
  assert.equal(isCard("heaven"), false);
  assert.equal(isCard(null), false);
  assert.equal(isPlaced(g, "giving"), true);
  assert.equal(isPlaced(g, "conduct"), false);
  assert.equal(isPlaced(g, "heaven"), false);
});

test("toneFor is identical for every card (no card sounds more important) and quiet", () => {
  for (const id of CARD_IDS) {
    const t = toneFor(run([place(id)]));
    assert.equal(t.kind, "place");
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
    assert.equal(t.card, id);
  }
  assert.deepEqual(toneFor(run([place("giving")])), toneFor(run([place("giving")])), "deterministic");
  assert.equal(toneFor(null), null);
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.5) return place(CARD_IDS[Math.floor(rnd() * 3)]);
    if (r < 0.8) return retry();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || CARD_IDS.includes(a.front));
  assert.ok(placedCount(a) >= (a.front ? 1 : 0));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/three-merits.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
