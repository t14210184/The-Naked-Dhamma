import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/ten-deeds.mjs";
import { COURSE_KEYS, GAME_EVENTS, GROUP_LABEL, GROUP_OF, GROUPS, allPlaced, anyPlaced, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/ten-deeds.mjs";

const place = (card) => ({ type: "PLACE", card, into: GROUP_OF[card] });
const cross = (card, into) => ({ type: "PLACE", card, into });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const placeAll = (keys) => keys.map(place);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "ten-deeds");
  assert.deepEqual([...GAME_EVENTS], ["PLACE", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(COURSE_KEYS) && Object.isFrozen(GROUPS) && Object.isFrozen(GROUP_OF) && Object.isFrozen(GROUP_LABEL));
});

test("initial game: nothing in front, nothing placed, no outcome", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.placed, { kill: false, steal: false, sexual: false, lie: false, divide: false, harsh: false, idle: false, covet: false, illwill: false, view: false });
  assert.equal(outcome(g), null);
  assert.equal(allPlaced(g), false);
  assert.equal(anyPlaced(g), false);
  assert.equal(toneFor(g), null);
});

test("placing a card puts only that card in front, on its own tray group", () => {
  const k = reduceGame(initialGame(), place("kill"));
  assert.equal(k.front, "kill");
  assert.equal(outcome(k), "kill");
  assert.equal(k.placed.kill, true);
  assert.equal(k.placed.steal, false);
  assert.equal(k.placed.view, false);
  assert.equal(anyPlaced(k), true);
  assert.equal(allPlaced(k), false);
  const v = reduceGame(initialGame(), place("view"));
  assert.equal(v.front, "view");
  assert.equal(outcome(v), "view");
  assert.equal(v.placed.view, true);
  assert.equal(v.placed.kill, false);
  const l = reduceGame(initialGame(), place("lie"));
  assert.equal(l.front, "lie");
  assert.equal(l.placed.lie, true);
  assert.equal(l.placed.kill, false);
});

test("every card belongs to exactly one tray group, matching the registry grouping shape", () => {
  assert.deepEqual([...GROUPS], ["body", "speech", "mind"]);
  assert.deepEqual({ ...GROUP_LABEL }, { body: "身", speech: "語", mind: "意" });
  assert.deepEqual({ ...GROUP_OF }, {
    kill: "body", steal: "body", sexual: "body",
    lie: "speech", divide: "speech", harsh: "speech", idle: "speech",
    covet: "mind", illwill: "mind", view: "mind",
  });
  assert.deepEqual([...COURSE_KEYS], ["kill", "steal", "sexual", "lie", "divide", "harsh", "idle", "covet", "illwill", "view"]);
  const counts = { body: 0, speech: 0, mind: 0 };
  for (const key of COURSE_KEYS) counts[GROUP_OF[key]] += 1;
  assert.deepEqual(counts, { body: 3, speech: 4, mind: 3 });
});

test("a card can never land on another tray (wrong placements are rejected, no merged answer)", () => {
  for (const [card, into] of [["kill", "speech"], ["kill", "mind"], ["lie", "body"], ["lie", "mind"], ["view", "body"], ["view", "speech"], ["covet", "speech"]]) {
    const g0 = initialGame();
    assert.equal(reduceGame(g0, cross(card, into)), g0, `${card} onto ${into} must be rejected`);
    assert.equal(g0.placed[card], false, `${card} was never placed onto ${into}`);
    const g1 = run([place(card === "kill" ? "steal" : "kill")]);
    assert.equal(reduceGame(g1, cross(card, into)), g1, `${card} onto ${into} after another card is placed`);
    assert.equal(g1.placed[card], false);
  }
  const all = run(placeAll([...COURSE_KEYS]));
  assert.equal(allPlaced(all), true);
  assert.equal(all.front, "view");
});

test("order independence: registry order and reverse order end in the same placed set", () => {
  const fwd = run(placeAll([...COURSE_KEYS]));
  const rev = run(placeAll([...COURSE_KEYS].reverse()));
  assert.deepEqual(fwd.placed, rev.placed);
  assert.equal(allPlaced(fwd), true);
  assert.equal(allPlaced(rev), true);
  assert.equal(fwd.front, "view");
  assert.equal(rev.front, "kill");
  assert.deepEqual(run([place("kill"), place("view")]).placed, run([place("view"), place("kill")]).placed);
  const viaRetry = run([...placeAll([...COURSE_KEYS]), { type: "RETRY" }, place("view")]);
  assert.equal(viaRetry.front, "view");
  assert.deepEqual(viaRetry.placed, fwd.placed);
});

test("no-ops return the SAME object (same card again, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, place("kill"));
  assert.equal(reduceGame(g1, place("kill")), g1);
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, place("sea")), g0);
  assert.equal(reduceGame(g0, { type: "PLACE" }), g0);
  assert.equal(reduceGame(g0, { type: "PLACE", card: "kill" }), g0);
  assert.equal(reduceGame(g0, { type: "PLACE", into: "body" }), g0);
  assert.equal(reduceGame(g1, { type: "ASK" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E00-AN10.176" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E00-AN10.176" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("retry clears the card in front but keeps what has been placed", () => {
  const g = run([place("view"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(g.placed.view, true);
  assert.equal(outcome(g), null);
  const g2 = run([place("kill"), place("lie"), { type: "RETRY" }]);
  assert.equal(g2.front, null);
  assert.equal(g2.placed.kill, true);
  assert.equal(g2.placed.lie, true);
});

test("re-placing a card already placed keeps the placed object identity (no churn)", () => {
  const g1 = run([place("kill"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, place("kill"));
  assert.equal(g2.placed, g1.placed);
  const g3 = run([place("kill"), place("steal")]);
  assert.equal(g3.placed.kill, true);
  const g4 = reduceGame(g3, place("kill"));
  assert.equal(g4.front, "kill");
  assert.equal(g4.placed, g3.placed);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(placeAll([...COURSE_KEYS]));
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), {
    front: null,
    placed: { kill: false, steal: false, sexual: false, lie: false, divide: false, harsh: false, idle: false, covet: false, illwill: false, view: false },
  });
  assert.deepEqual(run([place("kill")], initialGame()), run([place("kill")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("view"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed));
});

test("toneFor gives quiet, short, pure parameters only for a card in front, per tray group", () => {
  const b = toneFor(run([place("kill")]));
  const s = toneFor(run([place("lie")]));
  const m = toneFor(run([place("view")]));
  for (const t of [b, s, m]) { assert.equal(t.kind, "place"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(b.group, "body");
  assert.equal(s.group, "speech");
  assert.equal(m.group, "mind");
  assert.deepEqual(toneFor(run([place("kill")])), b);
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(run([place("kill"), { type: "RETRY" }])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    const key = COURSE_KEYS[Math.floor(rnd() * COURSE_KEYS.length)];
    if (r < 0.35) return place(key);
    if (r < 0.6) return cross(key, GROUPS[Math.floor(rnd() * GROUPS.length)]);
    if (r < 0.75) return { type: "RETRY" };
    if (r < 0.9) return { type: "JUNK" };
    return { type: "SOURCE_VIEW", id: "E00-AN10.176" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(a.front === null || COURSE_KEYS.includes(a.front));
  for (const k of COURSE_KEYS) assert.equal(typeof a.placed[k], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/ten-deeds.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
