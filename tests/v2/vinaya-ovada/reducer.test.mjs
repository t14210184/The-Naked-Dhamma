import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vinaya-ovada.mjs";
import { CARDS, GAME_EVENTS, bothPlaced, initialGame, isCard, outcome, reduceGame, toneFor } from "../../../runtime/stages/vinaya-ovada.mjs";

const separate = (card, into = card) => ({ type: "SEPARATE", card, into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { request: false, acceptance: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vinaya-ovada");
  assert.deepEqual([...GAME_EVENTS], ["SEPARATE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.deepEqual([...CARDS], ["request", "acceptance"]);
  assert.ok(Object.isFrozen(CARDS));
  assert.ok(isCard("request") && isCard("acceptance") && !isCard("wish") && !isCard(null) && !isCard(""));
});

test("initial game: nothing separated, nothing placed, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.placed, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(bothPlaced(g), false);
  assert.equal(toneFor(g), null);
});

test("separating each card puts it on its own slot only", () => {
  const r = reduceGame(initialGame(), separate("request"));
  assert.equal(r.front, "request");
  assert.equal(outcome(r), "request");
  assert.deepEqual(r.placed, { request: true, acceptance: false });
  const a = reduceGame(initialGame(), separate("acceptance"));
  assert.equal(a.front, "acceptance");
  assert.deepEqual(a.placed, { request: false, acceptance: true });
});

test("negative: a card dropped on the other slot is a no-op (request and acceptance never merge)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, separate("request"));
  assert.equal(reduceGame(g0, separate("request", "acceptance")), g0);
  assert.equal(reduceGame(g0, separate("acceptance", "request")), g0);
  assert.equal(reduceGame(g1, separate("request", "acceptance")), g1);
  assert.equal(reduceGame(g1, separate("acceptance", "request")), g1, "cross placement never lands even after the other card is placed");
  assert.equal(g1.placed.acceptance, false, "the cross drop did not fill the other slot");
});

test("order independence: both orders end with both cards placed on their own slots", () => {
  const a = run([separate("request"), separate("acceptance")]);
  const b = run([separate("acceptance"), separate("request")]);
  assert.deepEqual(a.placed, { request: true, acceptance: true });
  assert.deepEqual(b.placed, { request: true, acceptance: true });
  assert.equal(bothPlaced(a), true);
  assert.equal(bothPlaced(b), true);
  assert.equal(a.front, "acceptance");
  assert.equal(b.front, "request");
  // separating straight into the other slot (no explicit retry) matches retry + separate
  assert.deepEqual(run([separate("request"), separate("acceptance")]), run([separate("request"), { type: "RETRY" }, separate("acceptance")]));
});

test("no-ops return the SAME object (same card again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, separate("acceptance"));
  assert.equal(reduceGame(g1, separate("acceptance")), g1, "same-value re-select is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, separate("wish")), g0);
  assert.equal(reduceGame(g0, separate("request", "wish")), g0);
  assert.equal(reduceGame(g0, { type: "SEPARATE" }), g0);
  assert.equal(reduceGame(g0, { type: "SEPARATE", card: "request" }), g0, "missing slot is a no-op");
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([separate("request")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E51-PALI" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E51-DHARM" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E51-SARVA" }), g);
});

test("retry clears the front card but keeps what has been placed", () => {
  const g = run([separate("request"), separate("acceptance"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.deepEqual(g.placed, { request: true, acceptance: true });
  assert.equal(bothPlaced(g), true, "placed cards stay placed after a retry");
  assert.equal(toneFor(g), null);
});

test("re-separating an already placed card keeps the placed object identity (no churn)", () => {
  const g1 = run([separate("request"), separate("acceptance")]);
  const g2 = reduceGame(g1, separate("request"));
  assert.notEqual(g2, g1, "front moves back to the request slot");
  assert.equal(g2.front, "request");
  assert.equal(g2.placed, g1.placed, "placed object identity kept");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([separate("request"), separate("acceptance")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, placed: BLANK });
  assert.deepEqual(run([separate("request")], initialGame()), run([separate("request")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, separate("acceptance"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed));
});

test("toneFor gives quiet, short, pure parameters only for a card in front", () => {
  for (const card of CARDS) {
    const t = toneFor(run([separate(card)]));
    assert.equal(t.kind, "separate");
    assert.equal(t.card, card);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  }
  assert.deepEqual(toneFor(run([separate("request")])), toneFor(run([separate("request")])));
  assert.equal(toneFor(initialGame()), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cards = [...CARDS, "wish", null];
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.45) return separate(cards[Math.floor(rnd() * cards.length)], cards[Math.floor(rnd() * cards.length)]);
    if (r < 0.7) return separate(cards[Math.floor(rnd() * cards.length)]);
    if (r < 0.9) return { type: "RETRY" };
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARDS) assert.equal(typeof a.placed[c], "boolean");
  assert.ok(a.front === null || isCard(a.front));
  // a cross placement can never be the state that a run of only cross events produces
  const crossOnly = CARDS.flatMap((card) => CARDS.filter((into) => into !== card).map((into) => separate(card, into)));
  assert.deepEqual(run(crossOnly), initialGame());
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vinaya-ovada.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
