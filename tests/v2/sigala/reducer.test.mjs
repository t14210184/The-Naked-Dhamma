import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/sigala.mjs";
import { GAME_EVENTS, KEYS, WITNESSES, allSeen, countSeen, initialGame, outcome, reduceGame, toneFor } from "../../../runtime/stages/sigala.mjs";

const bow = (key) => ({ type: "BOW", key });
const choose = (witness) => ({ type: "CHOOSE_WITNESS", witness });
const rest = () => ({ type: "REST" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const emptySeen = { parent: false, teacher: false, spouse: false, friend: false, worker: false, practitioner: false };

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "sigala");
  assert.deepEqual([...GAME_EVENTS], ["BOW", "CHOOSE_WITNESS", "REST"]);
  assert.deepEqual([...WITNESSES], ["E22-DN31", "E22-DA16", "E22-MA135"]);
  assert.deepEqual([...KEYS], ["parent", "teacher", "spouse", "friend", "worker", "practitioner"]);
  assert.ok(Object.isFrozen(GAME_EVENTS) && Object.isFrozen(WITNESSES) && Object.isFrozen(KEYS));
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().seen));
  for (const w of WITNESSES) assert.ok(Object.isFrozen(initialGame().seen[w]), w);
});

test("initial game: first witness, resting at the centre, nothing seen anywhere", () => {
  const g = initialGame();
  assert.equal(g.witness, "E22-DN31");
  assert.equal(g.directionKey, null);
  assert.equal(outcome(g), null);
  assert.equal(allSeen(g), false);
  assert.equal(toneFor(g), null);
  for (const w of WITNESSES) {
    assert.deepEqual(g.seen[w], emptySeen, w);
    assert.equal(countSeen(g, w), 0, w);
  }
  assert.equal(countSeen(g), 0);
  assert.equal(countSeen(g, "E22-UNKNOWN"), 0, "unknown witness counts as nothing seen");
});

test("bowing to a relationship marks it seen only in the current witness", () => {
  const g = reduceGame(initialGame(), bow("parent"));
  assert.equal(g.directionKey, "parent");
  assert.equal(outcome(g), "parent");
  assert.equal(g.seen["E22-DN31"].parent, true);
  assert.equal(g.seen["E22-DA16"].parent, false);
  assert.equal(g.seen["E22-MA135"].parent, false);
  assert.equal(countSeen(g), 1);
  assert.equal(allSeen(g), false);
});

test("switching witness keeps the bowed relationship and every seen-set, and marks nothing new", () => {
  const g = run([bow("friend"), choose("E22-MA135")]);
  assert.equal(g.witness, "E22-MA135");
  assert.equal(g.directionKey, "friend", "the same relationship stays bowed to, under the other witness's texts");
  assert.equal(countSeen(g, "E22-MA135"), 0, "switching alone bows to nothing in the new witness");
  assert.equal(g.seen["E22-DN31"].friend, true, "the first witness keeps its own seen-set");
  const back = reduceGame(g, choose("E22-DN31"));
  assert.equal(countSeen(back, "E22-DN31"), 1);
  assert.equal(back.seen, g.seen, "seen object identity is kept across a witness switch");
});

test("each witness keeps its own seen-set (no merged list)", () => {
  let g = run([...KEYS.map(bow), choose("E22-DA16")]);
  assert.equal(allSeen(g), false, "DA16 has seen nothing yet even though DN31 is complete");
  g = run([bow("parent")], g);
  assert.equal(countSeen(g, "E22-DA16"), 1);
  assert.equal(countSeen(g, "E22-DN31"), 6);
  g = reduceGame(g, choose("E22-DN31"));
  assert.equal(allSeen(g), true, "back on DN31, its six are still complete");
  assert.equal(countSeen(g, "E22-DA16"), 1, "and DA16 keeps its separate single");
});

test("order independence: bowing to all six in either order completes the current witness", () => {
  const fwd = run(KEYS.map(bow));
  const rev = run([...KEYS].reverse().map(bow));
  assert.equal(allSeen(fwd), true);
  assert.equal(allSeen(rev), true);
  assert.deepEqual(fwd.seen["E22-DN31"], rev.seen["E22-DN31"]);
  // bowing straight to another relationship (no explicit rest) is the same as rest + bow
  assert.deepEqual(run([bow("parent"), bow("teacher")]), run([bow("parent"), rest(), bow("teacher")]));
});

test("no-ops return the SAME object (same relationship, same witness, rest at centre, bad and non-game events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, bow("parent"));
  assert.equal(reduceGame(g1, bow("parent")), g1, "re-selecting the same relationship");
  assert.equal(reduceGame(g1, choose("E22-DN31")), g1, "re-selecting the same witness");
  assert.equal(reduceGame(g0, rest()), g0, "resting while already at the centre");
  assert.equal(reduceGame(g0, bow("above")), g0, "unknown relationship key");
  assert.equal(reduceGame(g0, bow()), g0, "missing key");
  assert.equal(reduceGame(g0, choose("E22-T16")), g0, "a research-only text is not a shown witness");
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, { type: "READ_OPEN", id: "E22-DN31" }), g1, "reading events never change game state");
  assert.equal(reduceGame(g1, { type: "SOURCE_VIEW", id: "E22-DN31" }), g1, "source events never change game state");
  assert.equal(reduceGame(g1, { type: "SALUTE" }), g1);
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("rest clears the current bow but keeps what has been seen", () => {
  const g = run([bow("teacher"), bow("spouse"), rest()]);
  assert.equal(g.directionKey, null);
  assert.equal(outcome(g), null);
  assert.equal(countSeen(g), 2);
  assert.equal(toneFor(g), null);
});

test("re-bowing a relationship already seen in this witness keeps that witness's seen object identity", () => {
  const g1 = run([bow("parent"), rest()]);
  const g2 = reduceGame(g1, bow("parent"));
  assert.equal(g2.seen, g1.seen, "nothing new to record, so the seen object is untouched");
  const g3 = reduceGame(g1, bow("teacher"));
  assert.notEqual(g3.seen["E22-DN31"], g1.seen["E22-DN31"], "a new bow records a new seen map for this witness");
  assert.equal(g3.seen["E22-DA16"], g1.seen["E22-DA16"], "other witnesses' maps are untouched");
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([...KEYS.map(bow), choose("E22-MA135"), bow("friend")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), {
    witness: "E22-DN31",
    directionKey: null,
    seen: { "E22-DN31": emptySeen, "E22-DA16": emptySeen, "E22-MA135": emptySeen },
  });
  assert.deepEqual(run([bow("parent")], initialGame()), run([bow("parent")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = run([bow("worker"), choose("E22-MA135"), bow("friend")], g);
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.seen));
  for (const w of WITNESSES) assert.ok(Object.isFrozen(n.seen[w]), w);
});

test("toneFor gives quiet, short, pure parameters only for a bowed state, naming the shown witness", () => {
  const g = run([bow("friend"), choose("E22-MA135")]);
  const t = toneFor(g);
  assert.deepEqual(t, { kind: "bow", key: "friend", witness: "E22-MA135", seconds: 0.35, gain: 0.06 });
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  assert.deepEqual(toneFor(g), t);
  assert.equal(toneFor(run([bow("friend"), rest()])), null);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const keys = [...KEYS, "above", undefined];
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    if (x < 0.45) return bow(keys[Math.floor(rnd() * keys.length)]);
    if (x < 0.65) return choose(WITNESSES[Math.floor(rnd() * WITNESSES.length)]);
    if (x < 0.85) return rest();
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  assert.ok(WITNESSES.includes(a.witness));
  assert.ok(a.directionKey === null || KEYS.includes(a.directionKey));
  for (const w of WITNESSES) for (const k of KEYS) assert.equal(typeof a.seen[w][k], "boolean");
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/sigala.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
