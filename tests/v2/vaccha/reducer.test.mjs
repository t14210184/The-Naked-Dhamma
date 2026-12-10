import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/vaccha.mjs";
import { GAME_EVENTS, QUESTION_KEYS, allOpened, allTried, initialGame, isOpened, isQuestion, nextQuestion, openedCount, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/vaccha.mjs";

const ask = (question) => ({ type: "ASK", question });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = { monks: false, nuns: false, "laymen-celibate": false, "laywomen-celibate": false, "laymen-house": false, "laywomen-house": false };
const inOrder = QUESTION_KEYS.map(ask);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "vaccha");
  assert.deepEqual([...GAME_EVENTS], ["ASK", "RETRY"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().opened));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("question list is frozen with exact contents, in dialogueHeaders order", () => {
  assert.deepEqual([...QUESTION_KEYS], ["monks", "nuns", "laymen-celibate", "laywomen-celibate", "laymen-house", "laywomen-house"]);
  assert.ok(Object.isFrozen(QUESTION_KEYS));
  assert.ok(isQuestion("monks") && isQuestion("laywomen-house") && !isQuestion("sea") && !isQuestion(null));
});

test("initial game: nothing in front or open, next is the first question, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.deepEqual(g.opened, BLANK);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(nextQuestion(g), "monks");
  assert.equal(openedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allOpened(g), false);
  assert.equal(allTried(g), false);
  assert.equal(toneFor(g), null);
  for (const q of QUESTION_KEYS) assert.equal(isOpened(g, q), false);
});

test("successive questions: only the next question opens, one at a time", () => {
  const g1 = reduceGame(initialGame(), ask("monks"));
  assert.equal(g1.front, "monks");
  assert.equal(outcome(g1), "monks");
  assert.equal(isOpened(g1, "monks"), true);
  assert.deepEqual(g1.tried, { ...BLANK, monks: true });
  assert.equal(nextQuestion(g1), "nuns");
  const g2 = reduceGame(g1, ask("nuns"));
  assert.equal(g2.front, "nuns");
  assert.equal(isOpened(g2, "monks"), true, "earlier stations stay open");
  assert.equal(isOpened(g2, "nuns"), true);
  assert.equal(nextQuestion(g2), "laymen-celibate");
  const all = run(inOrder);
  assert.equal(allOpened(all), true);
  assert.equal(allTried(all), true);
  assert.equal(nextQuestion(all), null);
  assert.equal(all.front, "laywomen-house");
});

test("no-ops return the SAME object (out of order, already open, retry with nothing in front, bad events)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, ask("monks"));
  assert.equal(reduceGame(g0, ask("nuns")), g0, "skipping ahead is a no-op");
  assert.equal(reduceGame(g0, ask("laywomen-house")), g0);
  assert.equal(reduceGame(g1, ask("laymen-celibate")), g1, "skipping one ahead is a no-op");
  assert.equal(reduceGame(g1, ask("monks")), g1, "re-asking an open question is a no-op");
  const allOpen = run(inOrder);
  assert.equal(reduceGame(allOpen, ask("monks")), allOpen, "re-asking after all open is a no-op");
  assert.equal(reduceGame(g0, { type: "RETRY" }), g0);
  assert.equal(reduceGame(g0, ask("sea")), g0);
  assert.equal(reduceGame(g0, { type: "ASK" }), g0);
  assert.equal(reduceGame(g1, { type: "TASTE" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([ask("monks")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E64-MN73" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E64-MN73" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E64-SA964" }), g);
});

test("retry closes the front question but keeps earlier stations and what has been tried", () => {
  const g = run([ask("monks"), ask("nuns"), { type: "RETRY" }]);
  assert.equal(g.front, null);
  assert.equal(outcome(g), null);
  assert.equal(isOpened(g, "nuns"), false);
  assert.equal(isOpened(g, "monks"), true, "earlier stations stay open");
  assert.equal(g.tried.nuns, true, "tried history kept");
  assert.equal(nextQuestion(g), "nuns", "the retried question is next again");
  assert.equal(toneFor(g), null);
});

test("re-asking a retried question keeps the tried object identity (no churn)", () => {
  const g1 = run([ask("monks"), { type: "RETRY" }]);
  const g2 = reduceGame(g1, ask("monks"));
  assert.equal(g2.tried, g1.tried);
  assert.equal(isOpened(g2, "monks"), true);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([ask("monks"), ask("nuns")]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, opened: BLANK, tried: BLANK });
  assert.deepEqual(run([ask("monks")], initialGame()), run([ask("monks")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = initialGame();
  const snap = JSON.stringify(g);
  const n = reduceGame(g, ask("monks"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.opened) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters only for a question in front", () => {
  const a = toneFor(run([ask("monks")]));
  const b = toneFor(run([ask("monks"), ask("nuns")]));
  for (const t of [a, b]) { assert.equal(t.kind, "ask"); assert.ok(t.gain <= 0.2 && t.seconds <= 2); }
  assert.equal(a.question, "monks");
  assert.equal(b.question, "nuns");
  assert.deepEqual(toneFor(run([ask("monks")])), a);
  assert.equal(toneFor(null), null);
});

test("deterministic: random event streams give identical results twice, never throw, opened stays a prefix", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const keys = [...QUESTION_KEYS, "sea"];
  const evs = Array.from({ length: 400 }, () => { const r = rnd(); return r < 0.5 ? ask(keys[Math.floor(rnd() * keys.length)]) : r < 0.8 ? { type: "RETRY" } : { type: "JUNK" }; });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  // the open stations always form a prefix of the successive order
  let seenClosed = false;
  for (const q of QUESTION_KEYS) {
    assert.equal(typeof a.opened[q], "boolean");
    if (!a.opened[q]) seenClosed = true;
    else assert.equal(seenClosed, false, `${q} open after a closed station`);
  }
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/vaccha.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
