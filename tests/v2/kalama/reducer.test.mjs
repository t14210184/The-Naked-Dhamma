import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/kalama.mjs";
import { CARD_IDS, EXPECTED_TRAY, GAME_EVENTS, TRAYS, allPlaced, allTried, initialGame, isCard, isTray, outcomeFor, placedCount, reduceGame, toneFor, trayOf, triedCount } from "../../../runtime/stages/kalama.mjs";

const select = (card) => ({ type: "SELECT", card });
const place = (card, tray) => ({ type: "PLACE", card, tray });
const ret = (card) => ({ type: "RETURN", card });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "kalama");
  assert.deepEqual([...GAME_EVENTS], ["SELECT", "PLACE", "RETURN"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().placed));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing selected, placed or tried, no outcome, no tone", () => {
  const g = initialGame();
  assert.equal(g.selected, null);
  assert.equal(g.last, null);
  assert.deepEqual(g.placed, { kill: null, steal: null, lie: null, kind: null });
  assert.deepEqual(g.tried, { kill: false, steal: false, lie: false, kind: false });
  for (const c of CARD_IDS) assert.equal(outcomeFor(g, c), null);
  assert.equal(placedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allPlaced(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
});

test("placing on a tray: harm tray for harm words, ease tray for the goodwill word", () => {
  const k = reduceGame(initialGame(), place("kill", "harm"));
  assert.equal(trayOf(k, "kill"), "harm");
  assert.deepEqual(outcomeFor(k, "kill"), { tray: "harm", matches: true });
  assert.deepEqual(k.tried, { kill: true, steal: false, lie: false, kind: false });
  assert.equal(k.selected, "kill");
  const g = reduceGame(initialGame(), place("kind", "ease"));
  assert.deepEqual(outcomeFor(g, "kind"), { tray: "ease", matches: true });
});

test("mismatch is allowed and reported, never locked: a card can move to the other tray", () => {
  const wrong = reduceGame(initialGame(), place("kill", "ease"));
  assert.deepEqual(outcomeFor(wrong, "kill"), { tray: "ease", matches: false });
  const fixed = reduceGame(wrong, place("kill", "harm"));
  assert.deepEqual(outcomeFor(fixed, "kill"), { tray: "harm", matches: true });
  assert.equal(fixed.tried.kill, true);
});

test("expected directions match the registry story words", () => {
  assert.deepEqual({ ...EXPECTED_TRAY }, { kill: "harm", steal: "harm", lie: "harm", kind: "ease" });
  assert.ok(Object.isFrozen(EXPECTED_TRAY));
  assert.deepEqual([...CARD_IDS], ["kill", "steal", "lie", "kind"]);
  assert.deepEqual([...TRAYS], ["harm", "ease"]);
  assert.ok(isCard("lie") && !isCard("sea"));
  assert.ok(isTray("ease") && !isTray("sea"));
});

test("order independence: placing all cards in either order ends all placed and all tried", () => {
  const fwd = run([place("kill", "harm"), place("steal", "harm"), place("lie", "harm"), place("kind", "ease")]);
  const rev = run([place("kind", "ease"), place("lie", "harm"), place("steal", "harm"), place("kill", "harm")]);
  assert.equal(allPlaced(fwd), true);
  assert.equal(allTried(rev), true);
  assert.deepEqual(fwd.placed, rev.placed);
  assert.deepEqual(fwd.tried, rev.tried);
});

test("no-ops return the SAME object (same-value re-select, same tray again, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, select("kill"));
  assert.equal(reduceGame(g1, select("kill")), g1, "same-value re-select is a no-op");
  const g2 = reduceGame(g1, place("kill", "harm"));
  assert.equal(reduceGame(g2, place("kill", "harm")), g2, "re-placing on the same tray is a no-op");
  assert.equal(reduceGame(g2, { type: "PLACE", tray: "harm" }), g2, "placing the selected card on its tray again is a no-op");
  assert.equal(reduceGame(g0, place("sea", "harm")), g0);
  assert.equal(reduceGame(g0, place("kill", "sea")), g0);
  assert.equal(reduceGame(g0, select("sea")), g0);
  assert.equal(reduceGame(g0, ret("kill")), g0, "returning an unplaced card is a no-op");
  assert.equal(reduceGame(g2, { type: "TASTE" }), g2);
  assert.equal(reduceGame(g2, { type: "RESET" }), g2, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g2, null), g2);
  assert.equal(reduceGame(g2, undefined), g2);
});

test("reading and source events never change game state", () => {
  const g = run([place("kill", "harm")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E07-AN3.65" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E07-AN3.65" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E07-MA16" }), g);
});

test("placing the selected card without naming it uses the selection; with no selection it is a no-op", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, { type: "PLACE", tray: "harm" }), g0);
  const g = run([select("steal"), { type: "PLACE", tray: "ease" }]);
  assert.equal(trayOf(g, "steal"), "ease");
  assert.deepEqual(outcomeFor(g, "steal"), { tray: "ease", matches: false });
});

test("return clears the current placement but keeps what has been tried", () => {
  const g = run([place("kill", "ease"), ret("kill")]);
  assert.equal(trayOf(g, "kill"), null);
  assert.deepEqual(outcomeFor(g, "kill"), null);
  assert.equal(g.tried.kill, true);
  assert.deepEqual(g.last, { card: "kill", tray: null });
  assert.equal(toneFor(g), null, "a return makes no placement tone");
});

test("re-placing a card already tried keeps the tried object identity (no churn)", () => {
  const g1 = run([place("kill", "harm"), ret("kill")]);
  const g2 = reduceGame(g1, place("kill", "ease"));
  assert.equal(g2.tried, g1.tried);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([place("kill", "harm"), place("kind", "ease")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { selected: null, placed: { kill: null, steal: null, lie: null, kind: null }, tried: { kill: false, steal: false, lie: false, kind: false }, last: null });
  assert.deepEqual(run([place("kill", "harm")], initialGame()), run([place("kill", "harm")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, place("lie", "harm"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.placed) && Object.isFrozen(n.tried) && Object.isFrozen(n.last));
});

test("toneFor gives quiet, short, pure parameters only for a placement", () => {
  const h = toneFor(run([place("kill", "harm")]));
  const e = toneFor(run([place("kind", "ease")]));
  for (const t of [h, e]) { assert.equal(t.kind, "place"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(h.tray, "harm");
  assert.equal(e.tray, "ease");
  assert.deepEqual(toneFor(run([place("kill", "harm")])), h);
});

test("deterministic: random event streams give identical results twice and never throw", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cards = [...CARD_IDS, "sea"];
  const trays = [...TRAYS, "sea"];
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    if (r < 0.3) return select(cards[Math.floor(rnd() * cards.length)]);
    if (r < 0.65) return place(cards[Math.floor(rnd() * cards.length)], trays[Math.floor(rnd() * trays.length)]);
    if (r < 0.85) return ret(cards[Math.floor(rnd() * cards.length)]);
    return { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARD_IDS) assert.ok(a.placed[c] === null || TRAYS.includes(a.placed[c]));
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/kalama.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
