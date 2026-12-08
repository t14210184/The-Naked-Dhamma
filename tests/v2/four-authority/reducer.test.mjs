import test from "node:test";
import assert from "node:assert/strict";
import { initialGame, makeGame, reduceGame, GAME_EVENTS, compareStrip, verdictOf, entryOf, isComplete, counts, toneFor, id } from "../../../runtime/stages/four-authority.mjs";
import { SOURCES, SHELVES, SCROLLS, WITNESS } from "../../../runtime/stages/four-authority.data.mjs";

const run = (g, ...evs) => evs.reduce((s, e) => reduceGame(s, e), g);
const flow = (g, index, witness) => WITNESS[witness].shelves.reduce((s, shelf) => reduceGame(s, { type: "COMPARE", index, shelf }), g);

test("stage id, events and frozen initial state", () => {
  assert.equal(id, "four-authority");
  assert.deepEqual([...GAME_EVENTS].sort(), ["COMPARE", "PARK", "RECHECK", "RETAG", "SELECT", "SET_WITNESS", "UNPARK"]);
  assert.ok(Object.isFrozen(initialGame()));
  assert.equal(initialGame().witness, "pali");
  assert.equal(initialGame().scrolls.length, 5);
});

test("no approve / reject event exists: nothing can set an outcome except comparison", () => {
  const g = initialGame();
  for (const type of ["APPROVE", "REJECT", "KEEP", "DROP", "PIN", "DISCARD", "SET_OUTCOME"]) assert.equal(reduceGame(g, { type, index: 0, outcome: "kept" }), g);
  assert.equal(entryOf(g, 0).outcome, null);
});

test("no-op events return the same object", () => {
  const g = initialGame();
  assert.equal(reduceGame(g, null), g);
  assert.equal(reduceGame(g, {}), g);
  assert.equal(reduceGame(g, { type: "NOPE" }), g);
  assert.equal(reduceGame(g, { type: "SELECT", index: 0 }), g);
  assert.equal(reduceGame(g, { type: "SELECT", index: 9 }), g);
  assert.equal(reduceGame(g, { type: "SELECT", index: 1.5 }), g);
  assert.equal(reduceGame(g, { type: "SET_WITNESS", witness: "pali" }), g);
  assert.equal(reduceGame(g, { type: "SET_WITNESS", witness: "x" }), g);
  assert.equal(reduceGame(g, { type: "COMPARE", shelf: "fa" }), g, "法 shelf does not exist in the Pali arrangement");
  assert.equal(reduceGame(g, { type: "COMPARE", shelf: "zzz" }), g);
  assert.equal(reduceGame(g, { type: "COMPARE", index: 7, shelf: "jing" }), g);
  assert.equal(reduceGame(g, { type: "RETAG", index: 0, source: "sangha" }), g, "same tag");
  assert.equal(reduceGame(g, { type: "RETAG", index: 0, source: "pope" }), g);
  assert.equal(reduceGame(g, { type: "UNPARK" }), g);
  assert.equal(reduceGame(g, { type: "RECHECK" }), g);
  const a = reduceGame(g, { type: "COMPARE", shelf: "jing" });
  assert.notEqual(a, g);
  assert.equal(reduceGame(a, { type: "COMPARE", shelf: "jing" }), a, "same shelf twice");
});

test("matching scroll: pinned only after every shelf of the arrangement is compared", () => {
  let g = reduceGame(initialGame(), { type: "COMPARE", shelf: "jing" });
  assert.equal(entryOf(g, 0).outcome, null);
  g = reduceGame(g, { type: "COMPARE", shelf: "lu" });
  assert.equal(entryOf(g, 0).outcome, "kept");
  assert.deepEqual([...entryOf(g, 0).checked], ["jing", "lu"]);
  assert.equal(reduceGame(g, { type: "COMPARE", shelf: "lu" }), g);
});

test("non-matching scroll is set aside at the first differing shelf", () => {
  let g = run(initialGame(), { type: "SELECT", index: 1 }, { type: "COMPARE", shelf: "jing" });
  assert.equal(entryOf(g, 1).outcome, null);
  g = reduceGame(g, { type: "COMPARE", shelf: "lu" });
  assert.equal(entryOf(g, 1).outcome, "dropped");
  const h = run(initialGame(), { type: "SELECT", index: 3 }, { type: "COMPARE", shelf: "jing" });
  assert.equal(entryOf(h, 3).outcome, "dropped");
  assert.equal(reduceGame(h, { type: "COMPARE", shelf: "lu" }), h, "resolved scrolls ignore further comparison");
});

test("compareStrip reports exactly the differing cells", () => {
  assert.deepEqual(compareStrip([1, 2, 3], [1, 2, 3]).diff, []);
  assert.deepEqual([...compareStrip([1, 9, 3, 7], [1, 2, 3, 4]).diff], [1, 3]);
  assert.equal(compareStrip([1, 2], [1, 2, 3]).match, false);
});

test("INVARIANT 身分不能代替查驗: 4 claimed sources x match/non-match give identical outcomes per match value", () => {
  const base = SHELVES;
  const mismatch = { jing: base.jing, lu: [base.lu[0], base.lu[1], 4, base.lu[3]], fa: base.fa };
  const same = { jing: base.jing, lu: base.lu, fa: base.fa };
  const out = {};
  for (const witness of ["pali", "da2"]) {
    for (const [name, scroll] of [["match", same], ["mismatch", mismatch]]) {
      for (const source of SOURCES) {
        let g = makeGame({ scrolls: [scroll], claims: [source] });
        if (witness === "da2") g = reduceGame(g, { type: "SET_WITNESS", witness: "da2" });
        g = flow(g, 0, witness);
        const key = witness + ":" + name;
        (out[key] ||= new Set()).add(entryOf(g, 0).outcome + "|" + entryOf(g, 0).checked.join(","));
        assert.equal(g.claims[0], source, "the tag is carried but unused");
      }
    }
  }
  for (const [k, set] of Object.entries(out)) assert.equal(set.size, 1, k + " must not depend on the source: " + [...set]);
  assert.deepEqual([...out["pali:match"]], ["kept|jing,lu"]);
  assert.deepEqual([...out["da2:match"]], ["kept|jing,lu,fa"]);
  assert.equal([...out["pali:mismatch"]][0].startsWith("dropped"), true);
  assert.equal([...out["da2:mismatch"]][0].startsWith("dropped"), true);
});

test("INVARIANT also holds when the tag is changed after, during, and before comparison", () => {
  for (const source of SOURCES) {
    const g0 = initialGame();
    const a = run(g0, { type: "RETAG", index: 1, source }, { type: "SELECT", index: 1 }, { type: "COMPARE", shelf: "lu" });
    const b = run(g0, { type: "SELECT", index: 1 }, { type: "COMPARE", shelf: "lu" }, { type: "RETAG", index: 1, source });
    assert.equal(entryOf(a, 1).outcome, "dropped");
    assert.deepEqual(entryOf(a, 1), entryOf(b, 1));
    assert.deepEqual(entryOf(g0, 1), entryOf(a, 1) && { checked: [], outcome: null, parked: false });
  }
  // Retagging changes the tag only: boards are the very same object.
  const g = run(initialGame(), { type: "COMPARE", shelf: "jing" });
  const t = reduceGame(g, { type: "RETAG", index: 0, source: "buddha" });
  assert.equal(t.boards, g.boards);
  assert.equal(t.claims[0], "buddha");
});

test("verdictOf has no source parameter and is order independent", () => {
  assert.equal(verdictOf.length >= 2, true);
  for (let i = 0; i < SCROLLS.length; i++) for (const w of ["pali", "da2"]) {
    const v = verdictOf(SCROLLS[i], w);
    for (const order of [WITNESS[w].shelves, [...WITNESS[w].shelves].reverse()]) {
      let g = initialGame();
      g = reduceGame(g, { type: "SET_WITNESS", witness: w });
      for (const shelf of order) g = reduceGame(g, { type: "COMPARE", index: i, shelf });
      assert.equal(entryOf(g, i).outcome, v, `scroll ${i} ${w} ${order}`);
    }
  }
  // Default data: claimed tags are not aligned with match / non-match. Scroll 5 matches 經 and 律
  // but not 法: kept under the Pali arrangement, set aside under DA 2 (the 法 shelf matters).
  assert.deepEqual(SCROLLS.map((s) => verdictOf(s, "pali")), ["kept", "dropped", "kept", "dropped", "kept"]);
  assert.deepEqual(SCROLLS.map((s) => verdictOf(s, "da2")), ["kept", "dropped", "kept", "dropped", "dropped"]);
});

test("the two witness arrangements keep separate boards and shelves (法 stays with DA 2)", () => {
  assert.deepEqual([...WITNESS.pali.shelves], ["jing", "lu"]);
  assert.deepEqual([...WITNESS.da2.shelves], ["jing", "lu", "fa"]);
  let g = flow(initialGame(), 0, "pali");
  assert.equal(entryOf(g, 0, "pali").outcome, "kept");
  assert.equal(entryOf(g, 0, "da2").outcome, null);
  g = reduceGame(g, { type: "SET_WITNESS", witness: "da2" });
  assert.equal(entryOf(g, 0).outcome, null);
  g = run(g, { type: "COMPARE", shelf: "jing" }, { type: "COMPARE", shelf: "lu" });
  assert.equal(entryOf(g, 0).outcome, null, "DA 2 still needs 法");
  g = reduceGame(g, { type: "COMPARE", shelf: "fa" });
  assert.equal(entryOf(g, 0).outcome, "kept");
  assert.equal(entryOf(g, 0, "pali").outcome, "kept");
  assert.deepEqual([...entryOf(g, 0, "pali").checked], ["jing", "lu"], "Pali record never gains 法");
});

test("a 法 mismatch only matters in the DA 2 arrangement", () => {
  const scroll = { jing: SHELVES.jing, lu: SHELVES.lu, fa: [0, 0, 0, 0] };
  let g = makeGame({ scrolls: [scroll], claims: ["elder"] });
  g = flow(g, 0, "pali");
  assert.equal(entryOf(g, 0).outcome, "kept");
  g = reduceGame(g, { type: "SET_WITNESS", witness: "da2" });
  g = flow(g, 0, "da2");
  assert.equal(entryOf(g, 0).outcome, "dropped");
  assert.equal(entryOf(g, 0, "pali").outcome, "kept");
});

test("third tray (暫存) is a design option, not an outcome: park, take back, compare unparks", () => {
  let g = reduceGame(initialGame(), { type: "PARK" });
  assert.equal(entryOf(g, 0).parked, true);
  assert.equal(entryOf(g, 0).outcome, null);
  assert.equal(reduceGame(g, { type: "PARK" }), g);
  assert.deepEqual(counts(g), { kept: 0, dropped: 0, parked: 1, waiting: 4 });
  assert.equal(entryOf(reduceGame(g, { type: "UNPARK" }), 0).parked, false);
  g = reduceGame(g, { type: "COMPARE", shelf: "jing" });
  assert.equal(entryOf(g, 0).parked, false);
  // A resolved scroll cannot be parked.
  const done = flow(initialGame(), 0, "pali");
  assert.equal(reduceGame(done, { type: "PARK", index: 0 }), done);
  // Parking is per witness arrangement.
  const p = reduceGame(initialGame(), { type: "PARK" });
  assert.equal(entryOf(p, 0, "da2").parked, false);
});

test("revisit any traveller; retry one; completion; reset to initial", () => {
  let g = initialGame();
  for (let i = 0; i < 5; i++) g = flow(reduceGame(g, { type: "SELECT", index: i }), i, "pali");
  assert.equal(isComplete(g), true);
  assert.deepEqual(counts(g), { kept: 3, dropped: 2, parked: 0, waiting: 0 });
  g = reduceGame(g, { type: "SELECT", index: 0 });
  assert.equal(g.selected, 0);
  const re = reduceGame(g, { type: "RECHECK" });
  assert.equal(entryOf(re, 0).outcome, null);
  assert.equal(isComplete(re), false);
  assert.equal(entryOf(re, 1).outcome, "dropped", "other travellers untouched");
  assert.deepEqual(initialGame(), initialGame());
  assert.deepEqual(initialGame().boards, makeGame().boards);
});

test("toneFor is pure and returns audio parameters", () => {
  const g = initialGame();
  assert.equal(toneFor(g).kind, "hold");
  assert.equal(toneFor(flow(g, 0, "pali")).kind, "pin");
  assert.equal(toneFor(flow(reduceGame(g, { type: "SELECT", index: 1 }), 1, "pali")).kind, "set-aside");
});

test("stage module source has no DOM, clock or random", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["four-authority.mjs", "four-authority.data.mjs"]) {
    const src = readFileSync(new URL("../../../runtime/stages/" + f, import.meta.url), "utf8");
    assert.doesNotMatch(src, /document\.|window\.|Math\.random|Date\.now|new Date|setTimeout|setInterval|performance\.now/);
  }
});

test("scroll 5: matches 經 and 律, not 法 -> kept under Pali, set aside under DA 2, boards separate", () => {
  let g = reduceGame(initialGame(), { type: "SELECT", index: 4 });
  g = flow(g, 4, "pali");
  assert.equal(entryOf(g, 4).outcome, "kept");
  g = reduceGame(g, { type: "SET_WITNESS", witness: "da2" });
  g = run(g, { type: "COMPARE", shelf: "jing" }, { type: "COMPARE", shelf: "lu" });
  assert.equal(entryOf(g, 4).outcome, null);
  g = reduceGame(g, { type: "COMPARE", shelf: "fa" });
  assert.equal(entryOf(g, 4).outcome, "dropped");
  assert.deepEqual([...compareStrip(g.scrolls[4].fa, g.shelves.fa).diff], [3]);
  assert.equal(entryOf(g, 4, "pali").outcome, "kept");
});
