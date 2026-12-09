// Branch coverage for runtime/core/lifecycle.mjs not exercised by
// lifecycle.test.mjs / lifecycle-detail.test.mjs: ctx service forwarding,
// undefined mount result, throwing instance.dispose/cleanups, reducedMotion,
// post-dispose timer helpers, and loadScene's default stages directory.
// Note: the source ctx has no top-level play(); playing goes through
// ctx.audio.play (services.audio.play, or the silent default audio object).
import test from "node:test";
import assert from "node:assert/strict";
import { createScope, loadScene, mountScene } from "../../../runtime/core/lifecycle.mjs";
import * as drum from "../../../runtime/stages/drum.mjs";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// EventTarget with a listener ledger, same fake as lifecycle.test.mjs.
class Target extends EventTarget {
  constructor() { super(); this.live = 0; }
  addEventListener(t, f, o) { this.live++; super.addEventListener(t, f, o); }
  removeEventListener(t, f, o) { this.live--; super.removeEventListener(t, f, o); }
}

test("ctx.announce and ctx.openSources forward every argument (and the return value) to the provided services", () => {
  const announceCalls = [];
  const openSourcesCalls = [];
  const announce = (...args) => { announceCalls.push(args); return "announce-return"; };
  const openSources = (...args) => { openSourcesCalls.push(args); return "openSources-return"; };
  let seenCtx;
  const el = { marker: "the exact el" };
  const view = {
    mount(elArg, ctx) {
      assert.equal(elArg, el);
      seenCtx = ctx;
      return {};
    },
  };
  const m = mountScene({ el, stage: drum, view, services: { announce, openSources } });
  try {
    const message = { text: "exact announcement" };
    assert.equal(seenCtx.announce(message, "second-announce-arg"), "announce-return");
    assert.equal(seenCtx.announce("plain announcement"), "announce-return");
    assert.equal(announceCalls.length, 2);
    assert.equal(announceCalls[0].length, 2);
    assert.equal(announceCalls[0][0], message);
    assert.equal(announceCalls[0][1], "second-announce-arg");
    assert.deepEqual(announceCalls[1], ["plain announcement"]);

    assert.equal(seenCtx.openSources("sn-20-7"), "openSources-return");
    assert.equal(seenCtx.openSources(), "openSources-return");
    assert.deepEqual(openSourcesCalls, [["sn-20-7"], []]);
  } finally {
    m.dispose();
  }
});

test("ctx.audio.play forwards every argument (and the return value) to the provided audio service", () => {
  const playCalls = [];
  const audio = {
    enabled: true,
    play(...args) { playCalls.push(args); return "play-return"; },
  };
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };
  const m = mountScene({ el: {}, stage: drum, view, services: { audio } });
  try {
    assert.equal(seenCtx.audio.enabled, true);
    const spec = { kind: "water", pour: true, level: 0.5 };
    assert.equal(seenCtx.audio.play(spec, "second-play-arg"), "play-return");
    assert.equal(playCalls.length, 1);
    assert.equal(playCalls[0].length, 2);
    assert.equal(playCalls[0][0], spec);
    assert.equal(playCalls[0][1], "second-play-arg");
    assert.deepEqual(playCalls[0][0], { kind: "water", pour: true, level: 0.5 });
  } finally {
    m.dispose();
  }
});

test("ctx.getState() calls the provided store's getState() on every call and returns its exact state object", () => {
  const sentinelState = { marker: "spy-store-state", game: { strikes: 99 } };
  let getStateCalls = 0;
  let unsubscribeCalls = 0;
  const store = {
    getState() { getStateCalls++; return sentinelState; },
    dispatch() { return sentinelState; },
    subscribe() { return () => { unsubscribeCalls++; }; },
  };
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };
  const m = mountScene({ el: {}, stage: drum, view, services: { store } });
  try {
    const before = getStateCalls;
    assert.equal(seenCtx.getState(), sentinelState);
    assert.equal(getStateCalls, before + 1);
    assert.equal(seenCtx.getState(), sentinelState);
    assert.equal(getStateCalls, before + 2);
  } finally {
    m.dispose();
  }
  assert.equal(unsubscribeCalls, 1);
  m.dispose();
  assert.equal(unsubscribeCalls, 1, "second dispose does not unsubscribe again");
});

test("ctx.announce, ctx.openSources and ctx.audio.play are safe no-ops when those services are absent", () => {
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };
  const m = mountScene({ el: {}, stage: drum, view }); // no services at all
  try {
    assert.equal(seenCtx.audio.enabled, false);
    assert.equal(seenCtx.audio.play({ kind: "silence-spec" }), undefined);
    assert.equal(seenCtx.audio.play(), undefined);
    assert.equal(seenCtx.announce("nobody is listening"), undefined);
    assert.equal(seenCtx.announce(), undefined);
    assert.equal(seenCtx.openSources("sn-20-7"), undefined);
    assert.equal(seenCtx.openSources(), undefined);
  } finally {
    m.dispose();
  }
});

test("ctx.getState() without a provided store returns the default store's live drum state", () => {
  let seenCtx;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      return {};
    },
  };
  const m = mountScene({ el: {}, stage: drum, view, services: {} });
  try {
    const initial = seenCtx.getState();
    assert.equal(initial, m.store.getState());
    assert.deepEqual(initial.game, { variant: null, strikes: 0, patches: 0, hits: 0, phase: "intact" });
    assert.deepEqual(initial.reading, { opened: [] });
    assert.deepEqual(initial.sources, { viewed: [] });
    assert.deepEqual(initial.history, []);

    seenCtx.dispatch({ type: "STRIKE" });
    const afterStrike = seenCtx.getState();
    assert.equal(afterStrike, m.store.getState());
    assert.notEqual(afterStrike, initial);
    assert.deepEqual(afterStrike.game, { variant: null, strikes: 1, patches: 0, hits: 0, phase: "intact" });
    assert.deepEqual(afterStrike.history, [{ type: "STRIKE" }]);
    assert.equal(initial.game.strikes, 0, "the earlier state object is not mutated by a later dispatch");
  } finally {
    m.dispose();
  }
});

test("view.mount returning undefined: unmount/dispose still work without throwing", async () => {
  const t = new Target();
  const cleanups = [];
  let seenCtx;
  const el = { marker: "el-for-undefined-mount" };
  const view = {
    mount(elArg, ctx) {
      assert.equal(elArg, el);
      seenCtx = ctx;
      ctx.scope.on(t, "x", () => {});
      ctx.scope.add(() => { cleanups.push("scope-cleanup"); });
      ctx.scope.timeout(() => { cleanups.push("late-timeout"); }, 25);
      return undefined;
    },
  };
  let m;
  assert.doesNotThrow(() => { m = mountScene({ el, stage: drum, view }); });
  assert.equal(t.live, 1);
  assert.equal(m.store.subscriberCount, 1);
  assert.equal(seenCtx.scope.disposed, false);

  assert.doesNotThrow(() => m.dispose());
  assert.deepEqual(cleanups, ["scope-cleanup"]);
  assert.equal(t.live, 0);
  assert.equal(m.store.subscriberCount, 0);
  assert.equal(seenCtx.scope.disposed, true);
  assert.deepEqual(seenCtx.scope.counts(), { listeners: 0, timers: 0, frames: 0 });

  assert.doesNotThrow(() => m.dispose());
  assert.deepEqual(cleanups, ["scope-cleanup"], "second dispose does not re-run scope cleanups");

  await delay(60);
  assert.deepEqual(cleanups, ["scope-cleanup"], "scope timeout scheduled at mount does not fire after dispose");
  assert.equal(t.live, 0);
});

test("an instance.dispose that throws does not stop unmount from unsubscribing and disposing the scope", async () => {
  const t = new Target();
  const order = [];
  let seenCtx;
  let instanceDisposeCalls = 0;
  const view = {
    mount(_el, ctx) {
      seenCtx = ctx;
      ctx.scope.on(t, "x", () => {});
      ctx.scope.add(() => { order.push("scope-cleanup"); });
      ctx.scope.timeout(() => { order.push("late-timeout"); }, 10);
      return {
        dispose() {
          instanceDisposeCalls++;
          order.push("instance-dispose");
          throw new Error("instance dispose failed");
        },
      };
    },
  };
  const m = mountScene({ el: {}, stage: drum, view });
  assert.equal(m.store.subscriberCount, 1);
  assert.equal(t.live, 1);

  assert.doesNotThrow(() => m.dispose());
  assert.equal(instanceDisposeCalls, 1);
  assert.deepEqual(order, ["instance-dispose", "scope-cleanup"]);
  assert.equal(m.store.subscriberCount, 0, "store subscription is removed");
  assert.equal(t.live, 0, "scope listener is removed despite the throwing instance.dispose");
  assert.equal(seenCtx.scope.disposed, true);
  assert.deepEqual(seenCtx.scope.counts(), { listeners: 0, timers: 0, frames: 0 });

  assert.doesNotThrow(() => m.dispose());
  assert.equal(instanceDisposeCalls, 1, "second dispose does not call instance.dispose again");

  await delay(40);
  assert.deepEqual(order, ["instance-dispose", "scope-cleanup"], "scope timeout scheduled at mount does not fire after unmount");
});

test("one registered cleanup that throws does not stop the other cleanups during scope dispose", () => {
  const t = new Target();
  const order = [];
  const scope = createScope();
  try {
    scope.add(() => { order.push("first-registered"); });
    scope.on(t, "x", () => {});
    scope.add(() => { order.push("throwing-cleanup"); throw new Error("cleanup failed"); });
    scope.add(() => { order.push("last-registered"); });
    assert.equal(t.live, 1);

    assert.doesNotThrow(() => scope.dispose());
    // Cleanups run LIFO: last-registered, the throwing one, the listener
    // removal registered between them, then first-registered.
    assert.deepEqual(order, ["last-registered", "throwing-cleanup", "first-registered"]);
    assert.equal(t.live, 0, "listener removal registered between the cleanups still runs");
    assert.equal(scope.disposed, true);
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });

    assert.doesNotThrow(() => scope.dispose());
    assert.deepEqual(order, ["last-registered", "throwing-cleanup", "first-registered"]);
  } finally {
    scope.dispose();
  }
});

test("ctx.reducedMotion is exactly false when services.comfort is absent and exactly true when comfort.reducedMotion is true", () => {
  const mountCapturing = (services) => {
    let seenCtx;
    const m = mountScene({
      el: {},
      stage: drum,
      view: {
        mount(_el, ctx) {
          seenCtx = ctx;
          return {};
        },
      },
      services,
    });
    return { m, ctx: seenCtx };
  };

  // services omitted entirely (the services parameter defaults to {}).
  {
    let seenCtx;
    const m = mountScene({
      el: {},
      stage: drum,
      view: {
        mount(_el, ctx) {
          seenCtx = ctx;
          return {};
        },
      },
    });
    try {
      assert.equal(seenCtx.reducedMotion, false);
      assert.deepEqual(seenCtx.comfort, { on: false });
    } finally {
      m.dispose();
    }
  }

  // comfort present but without a reducedMotion flag.
  {
    const { m, ctx } = mountCapturing({ comfort: { on: true } });
    try {
      assert.equal(ctx.reducedMotion, false);
    } finally {
      m.dispose();
    }
  }

  // comfort.reducedMotion explicitly false.
  {
    const { m, ctx } = mountCapturing({ comfort: { on: true, reducedMotion: false } });
    try {
      assert.equal(ctx.reducedMotion, false);
    } finally {
      m.dispose();
    }
  }

  // comfort.reducedMotion true, read live on every access.
  {
    const comfort = { on: true, reducedMotion: true };
    const { m, ctx } = mountCapturing({ comfort });
    try {
      assert.equal(ctx.reducedMotion, true);
      comfort.reducedMotion = false;
      assert.equal(ctx.reducedMotion, false);
      comfort.reducedMotion = true;
      assert.equal(ctx.reducedMotion, true);
    } finally {
      m.dispose();
    }
  }
});

test("timeout() and interval() after dispose return 0, are not counted and schedule nothing", async () => {
  const scope = createScope();
  try {
    scope.dispose();
    assert.equal(scope.disposed, true);
    let timeoutCalls = 0;
    let intervalCalls = 0;
    assert.equal(scope.timeout(() => { timeoutCalls++; }, 5), 0);
    assert.equal(scope.interval(() => { intervalCalls++; }, 5), 0);
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });
    await delay(40);
    assert.equal(timeoutCalls, 0);
    assert.equal(intervalCalls, 0);
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });
  } finally {
    scope.dispose();
  }
});

test("timeout()/interval() callbacks scheduled before dispose do not run after it", async () => {
  const scope = createScope();
  try {
    let timeoutCalls = 0;
    let intervalCalls = 0;
    const timeoutId = scope.timeout(() => { timeoutCalls++; }, 10);
    const intervalId = scope.interval(() => { intervalCalls++; }, 5);
    assert.notEqual(timeoutId, 0);
    assert.notEqual(intervalId, 0);
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 2, frames: 0 });

    scope.dispose();
    assert.equal(scope.disposed, true);
    assert.deepEqual(scope.counts(), { listeners: 0, timers: 0, frames: 0 });

    await delay(50);
    assert.equal(timeoutCalls, 0);
    assert.equal(intervalCalls, 0);
  } finally {
    scope.dispose();
  }
});

test("loadScene without a base requests /stages/drum.mjs and /stages/drum.view.mjs from the default stage directory", async () => {
  const requested = [];
  const importer = async (u) => {
    requested.push(u);
    return u.endsWith(".view.mjs") ? { mount() {} } : drum;
  };
  const loaded = await loadScene("drum", { importer });
  // Expected directory computed independently from this test file's own
  // location: tests/v2/core/ -> ../../../runtime/stages/ is the repo's
  // runtime/stages/, named as the source's new URL("../stages/", ...) is.
  const stagesDir = new URL("../../../runtime/stages/", import.meta.url).href;
  assert.deepEqual(requested, [`${stagesDir}drum.mjs`, `${stagesDir}drum.view.mjs`]);
  assert.equal(requested[0].endsWith("/stages/drum.mjs"), true);
  assert.equal(requested[1].endsWith("/stages/drum.view.mjs"), true);
  assert.equal(loaded.stage, drum);
  assert.equal(typeof loaded.view.mount, "function");
});

test("scope.on: calling the returned off() twice removes the listener once and never drives the count negative", () => {
  const scope = createScope();
  const target = new Target();
  const off = scope.on(target, "x", () => {});
  assert.equal(target.live, 1);
  assert.equal(scope.counts().listeners, 1);
  off();
  off();
  assert.equal(target.live, 0);
  assert.equal(scope.counts().listeners, 0);
  scope.dispose();
  assert.equal(target.live, 0);
  assert.equal(scope.counts().listeners, 0);
});
