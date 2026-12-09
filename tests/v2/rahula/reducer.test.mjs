import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../../../runtime/stages/rahula.mjs";
import * as M from "../../../runtime/stages/rahula.model.mjs";
import { createStore, replay } from "./harness-store.mjs";

const { initialGame: init, reduceGame: red } = S;
const run = (g, ...evs) => evs.reduce((x, e) => red(x, e), g);
const tilt = (g, n) => { for (let i = 0; i < n; i++) g = red(g, { type: "TILT" }); return g; };
const mirror = g => red(g, { type: "GOTO_PART", part: "mirror" });

test("contract surface: id, GAME_EVENTS, frozen initial state, toneFor", () => {
  assert.equal(S.id, "rahula");
  assert.ok(Array.isArray(S.GAME_EVENTS) && S.GAME_EVENTS.length >= 8);
  const g = init();
  assert.ok(Object.isFrozen(g) && Object.isFrozen(g.choices) && Object.isFrozen(g.after) && Object.isFrozen(g.seen));
  assert.deepEqual(init(), init());
  assert.equal(typeof S.toneFor(g).kind, "string");
});

test("no-ops return the SAME object (invalid, same-value, out of range)", () => {
  const g = init();
  for (const e of [null, undefined, {}, { type: "NOPE" }, { type: "SELECT_WITNESS", witness: "X" }, { type: "SELECT_WITNESS", witness: "MN61" },
    { type: "RESET_VESSEL" }, { type: "GOTO_PART", part: "vessel" }, { type: "GOTO_PART", part: "nope" }, { type: "PICK_FACULTY", faculty: "speech" },
    { type: "MIRROR_TOGGLE" }, { type: "MIRROR_VIEW", time: "before" }, { type: "CHOOSE", time: "before", choice: "go" }, { type: "AFTER_STEP", step: "examine" }, { type: "RESET_MIRROR" }]) {
    assert.equal(red(g, e), g, JSON.stringify(e));
  }
  const full = tilt(g, 4);
  assert.equal(red(full, { type: "TILT" }), full, "cannot tilt beyond the last step");
});

test("each witness has its own exact order; the two orders are never merged", () => {
  const orders = {};
  for (const w of S.WITNESSES) {
    let g = red(init(), { type: "SELECT_WITNESS", witness: w });
    const words = [];
    for (let i = 0; i < 4; i++) { g = red(g, { type: "TILT" }); words.push(M.stepWord(g)); }
    orders[w] = words.join("、");
    assert.equal(g.step, 4);
    assert.ok(g.seen.includes(w));
  }
  assert.equal(orders.MN61, "ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā");
  assert.equal(orders.MA14, "瀉留少水、盡瀉棄、覆著地、發令仰");
  assert.equal(orders.T1442, "留少水、瀉盡、傾側、覆地");
  assert.notEqual(orders.MN61, orders.T1442);
  // T1442 never shows 倒覆/翻仰; MN/MA never show 傾側/覆地
  for (const w of ["MN61", "MA14"]) assert.ok(!S.TRACKS[w].words.some(x => x === "傾側" || x === "覆地"));
  assert.ok(!S.TRACKS.T1442.words.some(x => x === "倒覆" || x === "翻仰"));
  for (const t of Object.values(S.TRACKS)) assert.ok(Object.isFrozen(t) && Object.isFrozen(t.words));
});

test("changing witness restarts at step 0 but keeps what was finished; reset works", () => {
  let g = tilt(init(), 4);
  assert.deepEqual([...g.seen], ["MN61"]);
  g = red(g, { type: "SELECT_WITNESS", witness: "T1442" });
  assert.equal(g.step, 0); assert.deepEqual([...g.seen], ["MN61"]);
  g = tilt(g, 2);
  assert.equal(M.vesselKind(g), "empty");
  g = red(g, { type: "RESET_VESSEL" });
  assert.equal(g.step, 0);
  g = tilt(g, 4);
  assert.deepEqual([...g.seen], ["MN61", "T1442"]);
  g = red(red(g, { type: "RESET_VESSEL" }), { type: "SELECT_WITNESS", witness: "MN61" });
  g = tilt(g, 4);
  assert.deepEqual([...g.seen], ["MN61", "T1442"], "no duplicates");
});

test("vessel poses visibly differ per step and per witness (level, angle, hands)", () => {
  const poseOf = (w, n) => M.vesselPose(tilt(red(init(), { type: "SELECT_WITNESS", witness: w }), n));
  const mn = [0, 1, 2, 3, 4].map(n => poseOf("MN61", n)), tt = [0, 1, 2, 3, 4].map(n => poseOf("T1442", n));
  assert.ok(mn[0].level > mn[1].level && mn[1].level > mn[2].level, "water level falls");
  assert.ok(mn[2].stream && !mn[1].stream && !mn[3].stream);
  assert.equal(mn[3].angle, 180); assert.equal(mn[4].angle % 360, 0);
  assert.equal(tt[3].kind, "side"); assert.equal(tt[4].kind, "ground");
  assert.notDeepEqual([mn[3].x, mn[3].y, mn[3].angle], [tt[3].x, tt[3].y, tt[3].angle]);
  assert.equal(tt[4].hands, "release"); assert.equal(mn[4].hands, "hold");
  assert.ok(tt[4].y > mn[4].y, "T1442 ends with the vessel on the ground");
});

test("mirror: faculties x branches all complete; choices are recorded once and never edited", () => {
  for (const f of S.FACULTIES) {
    for (const branch of ["avoid", "go/stop", "go/continue"]) {
      let g = mirror(red(init(), { type: "PICK_FACULTY", faculty: f }));
      if (g.faculty !== f) throw new Error("faculty");
      if (branch === "avoid") g = red(g, { type: "CHOOSE", time: "before", choice: "avoid" });
      else g = red(red(g, { type: "CHOOSE", time: "before", choice: "go" }), { type: "CHOOSE", time: "during", choice: branch.split("/")[1] });
      assert.equal(g.mTime, "after");
      const steps = [];
      for (let n = S.nextAfterStep(g); n; n = S.nextAfterStep(g)) { steps.push(n); g = red(g, { type: "AFTER_STEP", step: n }); }
      assert.deepEqual(steps, branch === "avoid" ? ["examine", "cultivate"] : ["examine", "prevent", "cultivate"], f + " " + branch);
      assert.ok(S.runDone(g)); assert.ok(g.ran.includes(f));
      // recorded choices cannot be changed
      const keep = g.choices;
      for (const e of [{ type: "CHOOSE", time: "before", choice: "avoid" }, { type: "CHOOSE", time: "before", choice: "go" }, { type: "CHOOSE", time: "during", choice: "stop" }]) assert.equal(red(g, e), g);
      assert.equal(g.choices, keep);
    }
  }
});

test("mirror ordering guards: cannot skip moments or after-steps", () => {
  let g = mirror(init());
  assert.equal(red(g, { type: "CHOOSE", time: "during", choice: "stop" }), g);
  assert.equal(red(g, { type: "AFTER_STEP", step: "cultivate" }), g);
  g = red(g, { type: "CHOOSE", time: "before", choice: "avoid" });
  assert.equal(red(g, { type: "CHOOSE", time: "during", choice: "stop" }), g, "during is skipped on the avoid branch");
  assert.equal(red(g, { type: "AFTER_STEP", step: "prevent" }), g, "no prevent step without something to prevent");
  assert.equal(red(g, { type: "AFTER_STEP", step: "cultivate" }), g, "examine first");
  assert.equal(red(g, { type: "MIRROR_VIEW", time: "during" }), g, "an unreached moment cannot be viewed");
  const v = init();
  assert.equal(red(v, { type: "CHOOSE", time: "before", choice: "go" }), v, "mirror events are ignored while the vessel part is showing");
});

test("TIME AXIS: looking back never rewrites the past; past frames are independent of later choices", () => {
  const faculties = S.FACULTIES;
  for (const f of faculties) {
    const base = mirror(red(init(), { type: "PICK_FACULTY", faculty: f }));
    const beforeFrames = new Set(), duringFrames = new Set();
    const paths = [["avoid"], ["go", "stop"], ["go", "continue"]];
    for (const p of paths) {
      let g = base;
      g = red(g, { type: "CHOOSE", time: "before", choice: p[0] });
      if (p[1]) { duringFrames.add(JSON.stringify(M.frameFor(g, "during"))); g = red(g, { type: "CHOOSE", time: "during", choice: p[1] }); duringFrames.add(JSON.stringify(M.frameFor(g, "during"))); }
      beforeFrames.add(JSON.stringify(M.frameFor(g, "before")));
      for (let n = S.nextAfterStep(g); n; n = S.nextAfterStep(g)) {
        g = red(g, { type: "AFTER_STEP", step: n });
        beforeFrames.add(JSON.stringify(M.frameFor(g, "before")));
        if (p[1]) duringFrames.add(JSON.stringify(M.frameFor(g, "during")));
      }
      // looking back at every earlier moment changes only the view pointer
      for (const t of S.reachedTimes(g)) {
        const looked = red(g, { type: "MIRROR_VIEW", time: t });
        assert.equal(looked.choices, g.choices); assert.equal(looked.after, g.after); assert.equal(looked.mTime, g.mTime);
        assert.deepEqual(M.frameFor(looked, "after"), M.frameFor(g, "after"), "the present is unchanged by looking back");
        assert.deepEqual(M.frameFor(looked, t), M.frameFor(g, t));
        assert.equal(looked.ran, g.ran);
      }
    }
    assert.equal(beforeFrames.size, 1, f + ": the 'before' frame is identical in every branch and at every later time");
    assert.equal(duringFrames.size, 1, f + ": the 'during' frame never changes after the choice");
  }
});

test("TIME AXIS: stopping does not erase what already happened (trace stays in the frame)", () => {
  const stopped = f => { let g = mirror(red(init(), { type: "PICK_FACULTY", faculty: f })); g = run(g, { type: "CHOOSE", time: "before", choice: "go" }, { type: "CHOOSE", time: "during", choice: "stop" }); return M.frameFor(g, "after"); };
  const avoided = f => { let g = mirror(red(init(), { type: "PICK_FACULTY", faculty: f })); g = red(g, { type: "CHOOSE", time: "before", choice: "avoid" }); return M.frameFor(g, "after"); };
  assert.equal(stopped("body").pocket, "one"); assert.equal(avoided("body").pocket, "none");
  assert.equal(stopped("speech").bubble, "half"); assert.equal(avoided("speech").bubble, "none");
  assert.equal(stopped("speech").other, "puzzled");
  assert.equal(stopped("mind").thought, "trace"); assert.notEqual(avoided("mind").thought, "trace");
});

test("cultivating adds a new mark and keeps earlier marks (past stays visible)", () => {
  let g = mirror(red(init(), { type: "PICK_FACULTY", faculty: "speech" }));
  g = run(g, { type: "CHOOSE", time: "before", choice: "go" }, { type: "CHOOSE", time: "during", choice: "continue" });
  const a = M.frameFor(g, "after");
  g = run(g, { type: "AFTER_STEP", step: "examine" }, { type: "AFTER_STEP", step: "prevent" }, { type: "AFTER_STEP", step: "cultivate" });
  const b = M.frameFor(g, "after");
  assert.equal(a.bubble, "full"); assert.equal(b.bubble, "full", "the earlier sentence stays");
  assert.equal(b.bubble2, true); assert.equal(b.reminder, true); assert.equal(b.other, "downcast");
});

test("raising / lowering the mirror and viewing times", () => {
  let g = mirror(init());
  g = red(g, { type: "MIRROR_TOGGLE" });
  assert.ok(g.mirrorUp && g.looked.before);
  g = red(g, { type: "MIRROR_TOGGLE" });
  assert.ok(!g.mirrorUp && g.viewTime === null);
  g = run(g, { type: "CHOOSE", time: "before", choice: "go" });
  assert.equal(g.mTime, "during"); assert.ok(!g.mirrorUp);
  g = red(g, { type: "MIRROR_VIEW", time: "before" });
  assert.equal(g.viewTime, "before"); assert.ok(g.mirrorUp);
  assert.equal(red(g, { type: "MIRROR_VIEW", time: "before" }), g);
  g = red(g, { type: "MIRROR_VIEW", time: "during" });
  assert.equal(g.viewTime, null);
  // vessel part ignores mirror events
  const v = init();
  assert.equal(red(v, { type: "MIRROR_TOGGLE" }), v);
});

test("picking another faculty or resetting restarts the run but keeps completed runs and vessel progress", () => {
  let g = tilt(init(), 4);
  g = mirror(g);
  g = run(g, { type: "CHOOSE", time: "before", choice: "avoid" }, { type: "AFTER_STEP", step: "examine" }, { type: "AFTER_STEP", step: "cultivate" });
  assert.deepEqual([...g.ran], ["speech"]);
  const g2 = red(g, { type: "PICK_FACULTY", faculty: "mind" });
  assert.equal(g2.mTime, "before"); assert.equal(g2.choices.before, null); assert.deepEqual([...g2.ran], ["speech"]); assert.equal(g2.step, 4);
  const g3 = red(run(g2, { type: "CHOOSE", time: "before", choice: "go" }), { type: "RESET_MIRROR" });
  assert.equal(g3.mTime, "before"); assert.equal(g3.faculty, "mind"); assert.deepEqual([...g3.ran], ["speech"]);
  assert.equal(red(g3, { type: "RESET_MIRROR" }), g3);
});

test("store integration: history replay equals state; core RESET restarts; no-op adds no history", () => {
  const store = createStore(S);
  const seq = [{ type: "TILT" }, { type: "TILT" }, { type: "SELECT_WITNESS", witness: "T1442" }, { type: "TILT" }, { type: "GOTO_PART", part: "mirror" }, { type: "CHOOSE", time: "before", choice: "go" }];
  for (const e of seq) store.dispatch(e);
  const n = store.getState().history.length;
  store.dispatch({ type: "CHOOSE", time: "before", choice: "avoid" });
  assert.equal(store.getState().history.length, n);
  assert.deepEqual(replay(S, store.getState().history), store.getState().game);
  store.dispatch({ type: "RESET" });
  assert.deepEqual(store.getState().game, S.initialGame());
  store.dispatch({ type: "TILT" });
  assert.equal(replay(S, store.getState().history).step, 1);
});

test("purity: source has no DOM, clock, random, timers or network; model text has no scores", () => {
  for (const f of ["rahula.mjs", "rahula.model.mjs", "rahula.art.mjs"]) {
    const src = readFileSync(new URL("../../../runtime/stages/" + f, import.meta.url), "utf8");
    assert.ok(!/\b(document|window|navigator|localStorage|fetch|XMLHttpRequest)\b/.test(src.replace(/\/\/.*$/gm, "")), f + " touches the DOM/network");
    assert.ok(!/Math\.random|Date\.now|new Date|performance\.now|setTimeout|setInterval|requestAnimationFrame/.test(src), f + " uses clock/random/timers");
  }
});

test("frames: shards, pocket and bubbles only exist in moments that have reached them", () => {
  const g = mirror(init());
  assert.equal(M.frameFor(g, "during"), null); assert.equal(M.frameFor(g, "after"), null);
  assert.equal(M.frameFor(g, "before").shardsTable, true);
  const g2 = run(mirror(red(init(), { type: "PICK_FACULTY", faculty: "body" })), { type: "CHOOSE", time: "before", choice: "go" }, { type: "CHOOSE", time: "during", choice: "continue" });
  const a = M.frameFor(g2, "after");
  assert.equal(a.pocket, "full"); assert.equal(a.shardsTable, false);
  const done = run(g2, { type: "AFTER_STEP", step: "examine" }, { type: "AFTER_STEP", step: "prevent" }, { type: "AFTER_STEP", step: "cultivate" });
  assert.equal(M.frameFor(done, "after").pocket, "full", "what went into the pocket stays there");
  assert.equal(M.frameFor(done, "after").dustpan, 1, "empty dustpan only: nothing was left on the table");
  assert.match(M.afterStepLabel(g2, "cultivate"), /畚箕/);
});
