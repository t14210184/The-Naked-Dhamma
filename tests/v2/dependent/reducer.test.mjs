import test from "node:test";
import assert from "node:assert/strict";
import * as stage from "../../../runtime/stages/dependent.mjs";
import { CARD_IDS, GAME_EVENTS, TAKEN_CARD, allLinked, allTried, expectedCard, initialGame, isCard, isDone, isLinked, linkedCount, outcome, reduceGame, toneFor, triedCount } from "../../../runtime/stages/dependent.mjs";

const link = (card) => ({ type: "LINK", card });
const unlink = () => ({ type: "UNLINK" });
const run = (events, g = initialGame()) => events.reduce((s, e) => reduceGame(s, e), g);
const BLANK = {
  ignorance: false, volition: false, consciousness: false, nameform: false,
  sixbase: false, contact: false, feeling: false, craving: false,
  clinging: false, becoming: false, birth: false, agingdeath: false,
};
const linkAll = () => CARD_IDS.map(link);

test("stage module follows the contract surface", () => {
  assert.equal(stage.id, "dependent");
  assert.deepEqual([...GAME_EVENTS], ["LINK", "UNLINK"]);
  assert.equal(typeof reduceGame, "function");
  assert.equal(typeof initialGame, "function");
  assert.strictEqual(initialGame(), initialGame(), "shared frozen initial object");
  assert.ok(Object.isFrozen(initialGame()));
  assert.ok(Object.isFrozen(initialGame().linked));
  assert.ok(Object.isFrozen(initialGame().tried));
});

test("initial game: nothing linked or tried, first card expected, no outcome, not done, no tone", () => {
  const g = initialGame();
  assert.equal(g.front, null);
  assert.equal(g.ceased, false);
  assert.deepEqual(g.linked, BLANK);
  assert.deepEqual(g.tried, BLANK);
  assert.equal(outcome(g), null);
  assert.equal(linkedCount(g), 0);
  assert.equal(triedCount(g), 0);
  assert.equal(allLinked(g), false);
  assert.equal(allTried(g), false);
  assert.equal(isDone(g), false);
  assert.equal(expectedCard(g), "ignorance");
  assert.equal(toneFor(g), null);
  for (const c of CARD_IDS) assert.equal(isLinked(g, c), false);
});

test("card list is frozen in the registry order, taken card listed first", () => {
  assert.deepEqual([...CARD_IDS], [
    "ignorance", "volition", "consciousness", "nameform", "sixbase", "contact",
    "feeling", "craving", "clinging", "becoming", "birth", "agingdeath",
  ]);
  assert.ok(Object.isFrozen(CARD_IDS));
  assert.equal(TAKEN_CARD, "ignorance");
  assert.equal(CARD_IDS[0], TAKEN_CARD);
  assert.ok(isCard("feeling") && !isCard("sea") && !isCard(null));
});

test("linking in the listed order: each card becomes front and the next card is expected", () => {
  let g = initialGame();
  for (let i = 0; i < CARD_IDS.length; i++) {
    g = reduceGame(g, link(CARD_IDS[i]));
    assert.equal(g.front, CARD_IDS[i], CARD_IDS[i]);
    assert.equal(outcome(g), CARD_IDS[i]);
    assert.equal(isLinked(g, CARD_IDS[i]), true);
    assert.equal(linkedCount(g), i + 1);
    assert.equal(expectedCard(g), i + 1 < CARD_IDS.length ? CARD_IDS[i + 1] : null);
    assert.equal(isDone(g), false, "linking alone never reaches the take-away state");
  }
  assert.equal(allLinked(g), true);
  assert.equal(allTried(g), true);
});

test("out-of-order links are no-ops returning the SAME object", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, link("volition")), g0, "second card first");
  assert.equal(reduceGame(g0, link("agingdeath")), g0, "last card first");
  const g1 = reduceGame(g0, link("ignorance"));
  assert.equal(reduceGame(g1, link("consciousness")), g1, "skipping a card");
  assert.equal(reduceGame(g1, link("birth")), g1);
  const full = run(linkAll());
  assert.equal(reduceGame(full, link("ignorance")), full, "no card expected once all are linked");
  assert.equal(reduceGame(full, link("agingdeath")), full);
});

test("re-selecting an already linked card is a same-value no-op", () => {
  const g1 = reduceGame(initialGame(), link("ignorance"));
  assert.equal(reduceGame(g1, link("ignorance")), g1);
  const g3 = run([link("ignorance"), link("volition"), link("consciousness")]);
  assert.equal(reduceGame(g3, link("volition")), g3);
});

test("unlink is a no-op until every card is linked", () => {
  const g0 = initialGame();
  assert.equal(reduceGame(g0, unlink()), g0);
  const partial = run([link("ignorance"), link("volition")]);
  assert.equal(reduceGame(partial, unlink()), partial);
  const almost = run(linkAll().slice(0, 11));
  assert.equal(reduceGame(almost, unlink()), almost);
});

test("unlink from a full chain takes the first link away and marks the ceased state", () => {
  const full = run(linkAll());
  const g = reduceGame(full, unlink());
  assert.equal(g.ceased, true);
  assert.equal(isDone(g), true);
  assert.equal(outcome(g), "ceased");
  assert.equal(g.front, null);
  assert.equal(isLinked(g, "ignorance"), false);
  for (const c of CARD_IDS.slice(1)) assert.equal(isLinked(g, c), true, c);
  assert.equal(linkedCount(g), 11);
  assert.equal(allTried(g), true, "tried history kept");
  assert.equal(expectedCard(g), "ignorance");
  assert.equal(reduceGame(g, unlink()), g, "a second take-away is a no-op");
});

test("relinking the taken card restores the full chain and clears the ceased state", () => {
  const ceased = run([...linkAll(), unlink()]);
  const g = reduceGame(ceased, link("ignorance"));
  assert.equal(g.ceased, false);
  assert.equal(isDone(g), false);
  assert.equal(allLinked(g), true);
  assert.equal(g.front, "ignorance");
  assert.equal(outcome(g), "ignorance");
  assert.equal(g.tried, ceased.tried, "tried object identity kept (no churn)");
  // and the take-away can be shown again
  assert.equal(isDone(reduceGame(g, unlink())), true);
});

test("no-ops return the SAME object (bad events, unknown cards, RESET belongs to core)", () => {
  const g0 = initialGame();
  const g1 = reduceGame(g0, link("ignorance"));
  assert.equal(reduceGame(g0, link("sea")), g0);
  assert.equal(reduceGame(g0, { type: "LINK" }), g0);
  assert.equal(reduceGame(g1, { type: "POUR", into: "cup" }), g1);
  assert.equal(reduceGame(g1, { type: "RESET" }), g1, "RESET belongs to the core store, not this stage");
  assert.equal(reduceGame(g1, null), g1);
  assert.equal(reduceGame(g1, undefined), g1);
});

test("reading and source events never change game state", () => {
  const g = run([link("ignorance")]);
  assert.equal(reduceGame(g, { type: "READ_OPEN", id: "E17-SN122" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E17-SN122" }), g);
  assert.equal(reduceGame(g, { type: "SOURCE_VIEW", id: "E33-SA299" }), g);
});

test("reset semantics: core replaces game with initialGame(); initialGame() is a clean value every time", () => {
  const played = run([...linkAll(), unlink()]);
  assert.notDeepEqual(played, initialGame());
  assert.deepEqual(initialGame(), { front: null, linked: BLANK, tried: BLANK, ceased: false });
  assert.deepEqual(run([link("ignorance")], initialGame()), run([link("ignorance")], initialGame()));
});

test("reducer is pure: inputs never mutated, results frozen", () => {
  const g = run([link("ignorance"), link("volition")]);
  const snap = JSON.stringify(g);
  const n = reduceGame(g, link("consciousness"));
  assert.equal(JSON.stringify(g), snap);
  assert.ok(Object.isFrozen(n) && Object.isFrozen(n.linked) && Object.isFrozen(n.tried));
});

test("toneFor gives quiet, short, pure parameters for a link, for the take-away, and null otherwise", () => {
  const linked = run([link("ignorance"), link("volition")]);
  const t = toneFor(linked);
  assert.equal(t.kind, "link");
  assert.equal(t.card, "volition");
  assert.ok(t.gain <= 0.2 && t.seconds <= 2);
  const ceased = run([...linkAll(), unlink()]);
  const u = toneFor(ceased);
  assert.equal(u.kind, "unlink");
  assert.equal(u.card, TAKEN_CARD);
  assert.ok(u.gain <= 0.2 && u.seconds <= 2);
  assert.equal(toneFor(initialGame()), null);
  assert.equal(toneFor(null), null);
  assert.deepEqual(toneFor(linked), t);
});

test("deterministic: random event streams give identical results, never throw, and keep the chain invariant", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cards = [...CARD_IDS, "sea"];
  const evs = Array.from({ length: 400 }, () => {
    const r = rnd();
    return r < 0.6 ? link(cards[Math.floor(rnd() * cards.length)]) : r < 0.85 ? unlink() : { type: "JUNK" };
  });
  const a = run(evs), b = run(evs);
  assert.deepEqual(a, b);
  for (const c of CARD_IDS) {
    assert.equal(typeof a.linked[c], "boolean");
    assert.equal(typeof a.tried[c], "boolean");
    if (a.linked[c]) assert.equal(a.tried[c], true, "linked implies tried");
  }
  if (a.ceased) {
    assert.equal(a.linked.ignorance, false);
    for (const c of CARD_IDS.slice(1)) assert.equal(a.linked[c], true, c);
  } else {
    // linked cards always form a prefix of the listed order
    let gapSeen = false;
    for (const c of CARD_IDS) {
      if (!a.linked[c]) gapSeen = true;
      else assert.equal(gapSeen, false, `${c} linked after a gap`);
    }
  }
});

test("stage source has no DOM, clock, random or storage access", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../../runtime/stages/dependent.mjs", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  for (const w of ["document", "window", "Date", "Math.random", "setTimeout", "localStorage", "performance", "fetch"]) assert.ok(!src.includes(w), w);
});
