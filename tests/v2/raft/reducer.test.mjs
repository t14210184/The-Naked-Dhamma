import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../../../runtime/stages/raft.mjs";
import { captionFor, sawFor } from "../../../runtime/stages/raft.text.mjs";

const { initialGame, reduceGame, PIECES, LASHINGS, STROKES } = R;
const run = (g, ...evs) => evs.reduce((s, e) => reduceGame(s, e), g);
const gatherAll = g => PIECES.reduce((s, p) => reduceGame(s, { type: "GATHER", piece: p.id }), g);
const bound = g => run(gatherAll(g), ...Array(LASHINGS).fill({ type: "BIND" }));
const crossed = g => run(bound(g), { type: "PUSH_OFF" }, ...Array(STROKES).fill({ type: "PADDLE" }));

test("module shape", () => {
  assert.equal(R.id, "raft");
  assert.deepEqual([...R.GAME_EVENTS], ["GATHER", "BIND", "PUSH_OFF", "PADDLE", "CARRY", "SETDOWN", "REPICK"]);
  const g = initialGame();
  assert.ok(Object.isFrozen(g) && Object.isFrozen(g.gathered));
  assert.equal(g.phase, "build");
  assert.equal(PIECES.length, 6);
  assert.equal(new Set(PIECES.map(p => p.id)).size, 6);
  assert.equal(PIECES.filter(p => p.kind === "grass").length, 3);
  assert.equal(PIECES.filter(p => p.kind === "wood").length, 3);
});

test("invalid and unknown events return the SAME object", () => {
  const g = initialGame();
  for (const e of [null, undefined, {}, { type: 5 }, { type: "NOPE" }, { type: "GATHER", piece: "nope" }, { type: "PADDLE" }, { type: "CARRY", how: "head" }, { type: "SETDOWN", where: "shore" }, { type: "REPICK" }, { type: "RESET" }])
    assert.equal(reduceGame(g, e), g, JSON.stringify(e));
});

test("gather: picks, same piece twice is a no-op, bare GATHER takes the next one", () => {
  let g = reduceGame(initialGame(), { type: "GATHER", piece: "wood-2" });
  assert.deepEqual([...g.gathered], ["wood-2"]);
  assert.equal(reduceGame(g, { type: "GATHER", piece: "wood-2" }), g);
  g = reduceGame(g, { type: "GATHER" });
  assert.deepEqual([...g.gathered], ["wood-2", "grass-1"]);
  g = gatherAll(g);
  assert.equal(g.gathered.length, 6);
  assert.equal(reduceGame(g, { type: "GATHER" }), g);
  assert.equal(R.nextPiece(g), null);
});

test("a half-built raft is not ready: push-off only gives gentle feedback, never progress", () => {
  let g = initialGame();
  const a = reduceGame(g, { type: "PUSH_OFF" });
  assert.notEqual(a, g);
  assert.equal(a.phase, "build");
  assert.deepEqual({ ...a.notice }, { kind: "gaps", n: 1 });
  assert.equal(reduceGame(a, { type: "PUSH_OFF" }).notice.n, 2); // observable repeated feedback
  // gathered but not lashed
  const gathered = gatherAll(g);
  assert.equal(reduceGame(gathered, { type: "PUSH_OFF" }).phase, "build");
  // partially lashed
  const two = run(gathered, { type: "BIND" }, { type: "BIND" });
  assert.equal(two.lashed, 2);
  assert.equal(R.raftReady(two), false);
  assert.equal(reduceGame(two, { type: "PUSH_OFF" }).phase, "build");
  // binding without materials: gentle notice, lashed unchanged
  const short = reduceGame(g, { type: "BIND" });
  assert.equal(short.lashed, 0);
  assert.equal(short.notice.kind, "short");
  // notice cleared by real progress
  assert.equal(reduceGame(short, { type: "GATHER" }).notice, null);
});

test("lashing is capped; ready raft pushes off", () => {
  const g = bound(initialGame());
  assert.equal(g.lashed, LASHINGS);
  assert.equal(R.raftReady(g), true);
  assert.equal(reduceGame(g, { type: "BIND" }), g);
  const c = reduceGame(g, { type: "PUSH_OFF" });
  assert.equal(c.phase, "cross");
  assert.equal(c.strokes, 0);
  assert.equal(reduceGame(c, { type: "GATHER" }), c);
  assert.equal(reduceGame(c, { type: "BIND" }), c);
  assert.equal(reduceGame(c, { type: "PUSH_OFF" }), c);
});

test("paddling alternates hands and feet and arrives after the last stroke", () => {
  let g = reduceGame(bound(initialGame()), { type: "PUSH_OFF" });
  const limbs = [];
  for (let i = 0; i < STROKES; i++) {
    limbs.push(R.limbFor(g.strokes));
    assert.equal(g.phase, "cross");
    g = reduceGame(g, { type: "PADDLE" });
  }
  assert.deepEqual(limbs, ["hands", "feet", "hands", "feet", "hands", "feet"]);
  assert.equal(g.phase, "shore");
  assert.equal(g.strokes, STROKES);
  assert.equal(reduceGame(g, { type: "PADDLE" }), g);
});

test("ABANDONING THE RAFT BEFORE CROSSING IS NEVER POSSIBLE (limitations)", () => {
  const events = [
    ...["head", "shoulder", "other", undefined].map(how => ({ type: "CARRY", how })),
    ...["shore", "water", "other", undefined].map(where => ({ type: "SETDOWN", where })),
    { type: "SETDOWN" }, { type: "CARRY" }, { type: "SETDOWN", where: "water", how: "water" }
  ];
  // every phase before the far shore, in every sub-state
  const before = [initialGame(), gatherAll(initialGame()), bound(initialGame()), reduceGame(bound(initialGame()), { type: "PUSH_OFF" })];
  let g = before[3];
  for (let i = 0; i < STROKES - 1; i++) { g = reduceGame(g, { type: "PADDLE" }); before.push(g); }
  for (const s of before) {
    assert.notEqual(s.phase, "shore");
    for (const e of events) assert.equal(reduceGame(s, e), s, s.phase + " " + JSON.stringify(e));
  }
});

test("on the far shore: carry on head/shoulder or set down on the shore/in the water", () => {
  const s = crossed(initialGame());
  assert.equal(s.phase, "shore");
  assert.equal(reduceGame(s, { type: "CARRY", how: "foot" }), s);
  assert.equal(reduceGame(s, { type: "SETDOWN", where: "sky" }), s);
  for (const how of ["head", "shoulder"]) {
    const w = reduceGame(s, { type: "CARRY", how });
    assert.deepEqual([w.phase, w.choice, w.how], ["walk", "carry", how]);
    assert.equal(R.burdened(w), true);
  }
  for (const where of ["shore", "water"]) {
    const w = reduceGame(s, { type: "SETDOWN", where });
    assert.deepEqual([w.phase, w.choice, w.how], ["walk", "setdown", where]);
    assert.equal(R.burdened(w), false);
  }
});

test("walk phase: choices are final until REPICK; REPICK returns to the shore keeping the crossing", () => {
  const s = crossed(initialGame());
  const w = reduceGame(s, { type: "CARRY", how: "head" });
  assert.equal(reduceGame(w, { type: "CARRY", how: "shoulder" }), w);
  assert.equal(reduceGame(w, { type: "SETDOWN", where: "shore" }), w);
  assert.equal(reduceGame(w, { type: "PADDLE" }), w);
  const back = reduceGame(w, { type: "REPICK" });
  assert.equal(back.phase, "shore");
  assert.equal(back.choice, null);
  assert.equal(back.how, null);
  assert.equal(back.strokes, STROKES);
  assert.equal(back.lashed, LASHINGS);
  assert.equal(R.burdened(back), false);
  // can then pick the other result
  const l = reduceGame(back, { type: "SETDOWN", where: "water" });
  assert.equal(l.choice, "setdown");
});

test("purity: events do not mutate old states; same input twice gives equal states", () => {
  const g0 = initialGame();
  const snap = JSON.stringify(g0);
  const a = reduceGame(g0, { type: "GATHER", piece: "grass-1" });
  const b = reduceGame(g0, { type: "GATHER", piece: "grass-1" });
  assert.equal(JSON.stringify(g0), snap);
  assert.deepEqual(a, b);
  assert.throws(() => { "use strict"; a.gathered.push("x"); });
});

test("replay: a full flow is deterministic from its event list", () => {
  const evs = [
    ...PIECES.map(p => ({ type: "GATHER", piece: p.id })),
    { type: "PUSH_OFF" }, // not ready (still gaps) -> feedback only
    ...Array(LASHINGS).fill({ type: "BIND" }),
    { type: "PUSH_OFF" },
    ...Array(STROKES).fill({ type: "PADDLE" }),
    { type: "SETDOWN", where: "shore" }
  ];
  const a = run(initialGame(), ...evs), b = run(initialGame(), ...evs);
  assert.deepEqual(a, b);
  assert.equal(a.phase, "walk");
  assert.equal(a.notice, null);
});

test("random event fuzz: invariants hold and unchanged states keep identity", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pool = [
    ...PIECES.map(p => ({ type: "GATHER", piece: p.id })), { type: "GATHER" }, { type: "BIND" }, { type: "PUSH_OFF" }, { type: "PADDLE" },
    { type: "CARRY", how: "head" }, { type: "CARRY", how: "shoulder" }, { type: "SETDOWN", where: "shore" }, { type: "SETDOWN", where: "water" }, { type: "REPICK" }, { type: "BOGUS" }
  ];
  for (let run_ = 0; run_ < 200; run_++) {
    let g = initialGame();
    let crossedSeen = false;
    for (let i = 0; i < 80; i++) {
      const e = pool[Math.floor(rnd() * pool.length)];
      const n = reduceGame(g, e);
      if (n.phase === "shore" || n.phase === "walk") crossedSeen = true;
      if (n.choice) assert.ok(crossedSeen && n.strokes === STROKES && n.lashed === LASHINGS && n.gathered.length === PIECES.length, "choice only after full crossing");
      assert.ok(n.gathered.length <= 6 && n.lashed <= LASHINGS && n.strokes <= STROKES);
      if (n.phase !== "build") assert.ok(R.raftReady(n));
      if (JSON.stringify(n) === JSON.stringify(g)) assert.equal(n, g);
      g = n;
    }
  }
});

test("captions: every phase has gentle text, no numerals, no danger or score vocabulary", () => {
  const states = [];
  let g = initialGame();
  states.push(g);
  states.push(reduceGame(g, { type: "PUSH_OFF" }), reduceGame(g, { type: "BIND" }));
  g = reduceGame(g, { type: "GATHER" }); states.push(g);
  g = gatherAll(g); states.push(g);
  for (let i = 0; i < LASHINGS; i++) { g = reduceGame(g, { type: "BIND" }); states.push(g); }
  g = reduceGame(g, { type: "PUSH_OFF" }); states.push(g);
  for (let i = 0; i < STROKES; i++) { g = reduceGame(g, { type: "PADDLE" }); states.push(g); }
  for (const e of [{ type: "CARRY", how: "head" }, { type: "CARRY", how: "shoulder" }, { type: "SETDOWN", where: "shore" }, { type: "SETDOWN", where: "water" }])
    states.push(reduceGame(g, e));
  const texts = states.map(captionFor);
  for (const t of texts) {
    assert.ok(t.length > 8, "caption present");
    assert.ok(!/[0-9０-９一二三四五六七八九十百千兩]/.test(t.replace(/一[件束根些下道種起]/g, "").replace(/一點/g, "")), "no numerals: " + t);
    assert.ok(!/溺|沉|危險|淹|失敗|分數|得分|扣分|死/.test(t), t);
  }
  assert.ok(sawFor(states.at(-4)).includes("頂在頭上") && sawFor(states.at(-1)).includes("水中"));
});

test("toneFor is pure and gives a caption for every sound", () => {
  const g = reduceGame(initialGame(), { type: "GATHER" });
  for (const t of ["GATHER", "BIND", "PUSH_OFF", "PADDLE", "CARRY", "SETDOWN"]) {
    const a = R.toneFor(g, t), b = R.toneFor(g, t);
    assert.deepEqual(a, b);
    assert.ok(a.caption.length > 3 && a.freq > 50 && a.gain <= 0.1);
  }
  assert.equal(R.toneFor(g, "NOPE"), null);
});
