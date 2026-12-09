import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/eight-thoughts.mjs";
import { GAME_EVENTS, THOUGHTS, allPackedEver, initialGame, isFull, outcome, packedCount, reduceGame, toneFor } from "../../../runtime/stages/eight-thoughts.mjs";

const pack = (thought) => ({ type: "PACK", thought });
const unpack = (thought) => ({ type: "UNPACK", thought });
const unpackAll = () => ({ type: "UNPACK_ALL" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const packAll = (keys = THOUGHTS) => keys.map(pack);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "eight-thoughts");
  assert.deepEqual([...GAME_EVENTS], ["PACK", "UNPACK", "UNPACK_ALL"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().inBag));
  assert.ok(Object.isFrozen(initialGame().packedEver));
  assert.ok(Object.isFrozen(THOUGHTS));
  assert.equal(THOUGHTS.length, 8);
});

test("the eight thought keys are exactly the registry row keys in registry order", async () => {
  const { R9_CORE_CLAIMS } = await import("../../../scripts/data/claims-registry.mjs");
  const claim = R9_CORE_CLAIMS.find((c) => c.id === "C06-002-R9-01");
  assert.ok(claim, "claim registered");
  assert.deepEqual([...THOUGHTS], claim.eightThoughtsRows.map((r) => r.key));
});

test("initial game: bag empty, nothing packed ever, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(packedCount(g), 0);
  assert.equal(isFull(g), false);
  assert.equal(allPackedEver(g), false);
  assert.equal(outcome(g), null);
  assert.equal(toneFor(g), null);
  assert.equal(g.last, null);
  assert.equal(g.lastAction, null);
  for (const k of THOUGHTS) { assert.equal(g.inBag[k], false, k); assert.equal(g.packedEver[k], false, k); }
});

test("packing one item: it is in the bag and remembered as packed-ever", () => {
  const g = reduceGame(initialGame(), pack("few"));
  assert.equal(g.inBag.few, true);
  assert.equal(g.packedEver.few, true);
  assert.equal(g.last, "few");
  assert.equal(g.lastAction, "pack");
  assert.equal(packedCount(g), 1);
  assert.equal(outcome(g), "some");
  assert.equal(isFull(g), false);
  for (const k of THOUGHTS.filter((x) => x !== "few")) assert.equal(g.inBag[k], false, k + " still on the table");
});

test("packing all eight in either order ends full; unpacking is free in any order", () => {
  const fwd = run(packAll());
  const rev = run(packAll([...THOUGHTS].reverse()));
  assert.equal(isFull(fwd), true);
  assert.equal(outcome(fwd), "full");
  assert.equal(packedCount(fwd), 8);
  assert.deepEqual(fwd.inBag, rev.inBag, "order does not matter for what is in the bag");
  assert.deepEqual(fwd.packedEver, rev.packedEver);
  assert.equal(allPackedEver(fwd), true);
  const oneOut = reduceGame(fwd, unpack("wisdom"));
  assert.equal(oneOut.inBag.wisdom, false);
  assert.equal(packedCount(oneOut), 7);
  assert.equal(outcome(oneOut), "some");
  assert.equal(allPackedEver(oneOut), true, "packed-ever survives unpacking");
});

test("unpacking one item keeps packed-ever and can be re-packed", () => {
  const g = run([pack("effort"), unpack("effort")]);
  assert.equal(g.inBag.effort, false);
  assert.equal(g.packedEver.effort, true);
  assert.equal(g.last, "effort");
  assert.equal(g.lastAction, "unpack");
  assert.equal(outcome(g), null);
  const g2 = reduceGame(g, pack("effort"));
  assert.equal(g2.inBag.effort, true);
  assert.equal(packedCount(g2), 1);
});

test("unpack-all empties the bag but keeps what has been packed ever", () => {
  const g = run([...packAll(THOUGHTS.slice(0, 3)), unpackAll()]);
  assert.equal(packedCount(g), 0);
  assert.equal(outcome(g), null);
  assert.equal(g.lastAction, "unpackAll");
  assert.equal(g.last, null);
  for (const k of THOUGHTS.slice(0, 3)) assert.equal(g.packedEver[k], true, k);
  for (const k of THOUGHTS.slice(3)) assert.equal(g.packedEver[k], false, k);
  assert.equal(allPackedEver(g), false);
});

test("no-ops return the SAME object (already packed, not packed, unknown thought, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, pack("content"));
  assert.equal(reduceGame(g1, pack("content")), g1, "same-value re-pack is a no-op");
  assert.equal(reduceGame(g0, unpack("content")), g0, "unpacking an unpacked item is a no-op");
  assert.equal(reduceGame(g0, unpackAll()), g0, "unpack-all with an empty bag is a no-op");
  assert.equal(reduceGame(g0, pack("ninth")), g0, "unknown thought key");
  assert.equal(reduceGame(g0, { type: "PACK" }), g0);
  assert.equal(reduceGame(g1, { type: "UNPACK" }), g1);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run(packAll(THOUGHTS.slice(0, 2)));
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "story" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E06-THOUGHTS-AN830" }), g);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E06-THOUGHTS-MA74" }), g);
});

test("re-packing an item already packed-ever keeps the packedEver object identity (no churn)", () => {
  const g1 = run([pack("wisdom"), unpack("wisdom")]);
  const g2 = reduceGame(g1, pack("wisdom"));
  assert.equal(g2.packedEver, g1.packedEver);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run(packAll());
  assert.notDeepEqual(played, initialGame());
  const none = Object.fromEntries(THOUGHTS.map((k) => [k, false]));
  assert.deepEqual(initialGame(), { inBag: none, packedEver: none, last: null, lastAction: null });
  assert.deepEqual(run([pack("few")], initialGame()), run([pack("few")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([pack("few"), pack("content")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, unpack("few"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.inBag) && Object.isFrozen(n.packedEver));
});

test("toneFor gives quiet, short, pure parameters per action and null initially", () => {
  assert.deepEqual(toneFor(run([pack("few")])), { kind: "pack", thought: "few", seconds: 0.35, lowpass: 1200, gain: 0.1, soft: true });
  assert.deepEqual(toneFor(run([pack("few"), unpack("few")])), { kind: "unpack", thought: "few", seconds: 0.3, lowpass: 1100, gain: 0.09, soft: true });
  assert.deepEqual(toneFor(run([pack("few"), unpackAll()])), { kind: "unpackAll", seconds: 0.5, lowpass: 900, gain: 0.1, soft: true });
  assert.equal(toneFor(initialGame()), null);
  for (const g of [run([pack("few")]), run([pack("few"), unpack("few")]), run([pack("few"), unpackAll()])]) {
    const t = toneFor(g);
    assert.ok(t.gain <= 0.2 && t.seconds <= 2, "quiet and short");
  }
  assert.deepEqual(toneFor(run([pack("few")])), toneFor(run([pack("few")])));
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const evs = Array.from({ length: 400 }, () => {
    const x = rnd();
    const k = THOUGHTS[Math.floor(rnd() * THOUGHTS.length)];
    return x < 0.4 ? pack(k) : x < 0.75 ? unpack(k) : x < 0.9 ? unpackAll() : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const k of Object.keys(a.inBag)) assert.ok(THOUGHTS.includes(k));
  assert.ok(packedCount(a) >= 0 && packedCount(a) <= 8);
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/eight-thoughts.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
