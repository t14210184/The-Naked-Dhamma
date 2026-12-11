// Gap coverage for runtime/core/lifecycle.mjs branches not exercised by
// lifecycle.test.mjs / lifecycle-branches.test.mjs / lifecycle-detail.test.mjs:
// - mountScene's default `now` (line 74): when `performance` exists it must
//   return performance.now(); proven with a stubbed sentinel and, unstubbed,
//   with performance.now() readings bracketing the mount;
// - the anonymous wrapper passed to setTimeout in scope.timeout(): a live
//   timeout must fire its callback once (with no arguments) and un-count itself;
// - the anonymous no-op returned by scope.on() on a disposed scope: it must
//   be callable, register nothing and never call the handler;
// - loadScene's importer: with a spy importer, the exact stage and view
//   specifiers requested; and with no importer at all, the default importer
//   `(u) => import(u)` must really load the stage and view modules.
import test from "node:test";
import assert from "node:assert/strict";
import { createScope, loadScene, mountScene } from "../../../runtime/core/lifecycle.mjs";
import * as drum from "../../../runtime/stages/drum.mjs";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("mountScene default now(): returns performance.now() exactly when performance exists, called exactly once (stubbed sentinel)", () => {
  const SENTINEL = 98765.25;
  const originalNow = performance.now;
  assert.equal(typeof originalNow, "function");

  let performanceNowCalls = 0;
  const stubNow = () => {
    performanceNowCalls++;
    return SENTINEL;
  };
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };

  performance.now = stubNow;
  try {
    assert.equal(performance.now, stubNow, "precondition: the performance.now stub took effect");
    const m = mountScene({ el: {}, stage: drum, view }); // no `now` supplied: the default must be used
    try {
      assert.equal(performanceNowCalls, 1, "default now must call performance.now exactly once to set ctx.t0");
      assert.equal(seenCtx.t0, SENTINEL, "ctx.t0 must be exactly the stubbed performance.now() return value");
      assert.equal(typeof seenCtx.t0, "number");
    } finally {
      m.dispose();
    }
    assert.equal(performanceNowCalls, 1, "dispose must not call now again");
  } finally {
    performance.now = originalNow;
  }
  assert.equal(performance.now, originalNow, "performance.now must be restored after the test");
});

test("mountScene default now() (unstubbed): ctx.t0 is a finite number between performance.now() readings bracketing the mount", () => {
  assert.equal(typeof performance, "object");
  assert.equal(typeof performance.now, "function");

  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };

  const before = performance.now();
  const m = mountScene({ el: {}, stage: drum, view }); // no `now` supplied
  const after = performance.now();
  try {
    assert.equal(typeof seenCtx.t0, "number");
    assert.equal(Number.isFinite(seenCtx.t0), true);
    assert.ok(seenCtx.t0 >= before, `ctx.t0 (${seenCtx.t0}) must be >= performance.now() before mount (${before})`);
    assert.ok(seenCtx.t0 <= after, `ctx.t0 (${seenCtx.t0}) must be <= performance.now() after mount (${after})`);
  } finally {
    m.dispose();
  }
});

test("mountScene with an explicit now: ctx.t0 is that now's exact return value and it is called exactly once", () => {
  let nowCalls = 0;
  const now = () => {
    nowCalls++;
    return 24680.25;
  };
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };

  const m = mountScene({ el: {}, stage: drum, view, now });
  try {
    assert.equal(nowCalls, 1, "the supplied now must be called exactly once to set ctx.t0");
    assert.equal(seenCtx.t0, 24680.25);
  } finally {
    m.dispose();
  }
  assert.equal(nowCalls, 1, "dispose must not call the supplied now again");
});

test("scope.timeout(): a live timeout fires its callback exactly once with no arguments and stops counting itself", async () => {
  const scope = createScope();
  try {
    const seenArgs = [];
    const id = scope.timeout((...args) => { seenArgs.push(args); }, 5);
    assert.notEqual(id, 0, "a live timeout on a live scope returns a non-zero id");
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 1, frames: 0 });
    assert.deepEqual(seenArgs, [], "the callback must not run synchronously");

    await delay(80);

    assert.deepEqual(seenArgs, [[]], "the callback must run exactly once, with no arguments");
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 }, "the fired timeout must decrement the timer count");
  } finally {
    scope.dispose();
  }
  assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });
});

test("scope.on() after dispose: returns a callable no-op; calling it registers nothing and the handler never fires", () => {
  const target = new EventTarget();
  const scope = createScope();
  scope.dispose();
  assert.equal(scope.disposed, true);

  let handlerCalls = 0;
  const off = scope.on(target, "ping", () => { handlerCalls++; });

  assert.equal(typeof off, "function", "on() on a disposed scope must return a function");
  assert.equal(off(), undefined, "the returned no-op must be callable and return undefined");
  assert.equal(off(), undefined, "the returned no-op must be callable a second time");
  assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 }, "calling the no-op must not change the counts");

  target.dispatchEvent(new Event("ping"));
  assert.equal(handlerCalls, 0, "a listener \"registered\" after dispose must never fire");

  scope.dispose();
  assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });
});

test("loadScene with an importer spy: requests exactly <base><id>.mjs then <base><id>.view.mjs, for the supplied base and id", async () => {
  const requested = [];
  const fakeView = { mount() {} };
  const importer = async (u) => {
    requested.push(u);
    return u.endsWith(".view.mjs") ? fakeView : drum;
  };

  const first = await loadScene("salt", { importer, base: "https://example.invalid/scenes/" });
  assert.deepEqual(requested, [
    "https://example.invalid/scenes/salt.mjs",
    "https://example.invalid/scenes/salt.view.mjs",
  ], "loadScene must request exactly the stage specifier, then exactly the view specifier");
  assert.equal(first.stage, drum);
  assert.equal(first.view, fakeView);

  const second = await loadScene("tracks", { importer, base: "/base/" });
  assert.deepEqual(requested, [
    "https://example.invalid/scenes/salt.mjs",
    "https://example.invalid/scenes/salt.view.mjs",
    "/base/tracks.mjs",
    "/base/tracks.view.mjs",
  ], "a second loadScene must append exactly its own stage then view specifiers, from its base and id");
  assert.equal(second.stage, drum);
  assert.equal(second.view, fakeView);
});

test("loadScene with no importer: the default importer really imports the drum stage and drum view modules", async () => {
  const { stage, view } = await loadScene("drum");

  assert.equal(stage, drum, "the default importer must load exactly runtime/stages/drum.mjs");
  assert.equal(stage.id, "drum");
  assert.deepEqual([...stage.GAME_EVENTS], ["STRIKE", "PATCH", "SWITCH_VARIANT"]);
  assert.deepEqual([...stage.VARIANTS], ["peg", "hide"]);
  assert.equal(typeof stage.initialGame, "function");
  assert.equal(typeof stage.reduceGame, "function");
  assert.deepEqual(stage.initialGame(), { variant: null, strikes: 0, patches: 0, hits: 0, phase: "intact" });

  assert.equal(typeof view.mount, "function", "the default importer must load exactly runtime/stages/drum.view.mjs, which exports mount()");
  assert.equal(view.usesAudio, true);
  assert.notEqual(view, stage);
});
