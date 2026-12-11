import test from "node:test";
import assert from "node:assert/strict";
import { createScope, loadScene, mountScene } from "../../../runtime/core/lifecycle.mjs";
import * as drum from "../../../runtime/stages/drum.mjs";

// EventTarget with a listener ledger, so leaks are countable in plain node.
class Target extends EventTarget {
  constructor() { super(); this.live = 0; }
  addEventListener(t, f, o) { this.live++; super.addEventListener(t, f, o); }
  removeEventListener(t, f, o) { this.live--; super.removeEventListener(t, f, o); }
}

test("scope.dispose removes every listener and cancels timers", async () => {
  const t = new Target();
  const scope = createScope();
  let fired = 0;
  scope.on(t, "x", () => { fired++; });
  scope.on(t, "y", () => { fired++; });
  scope.timeout(() => { fired += 100; }, 15);
  scope.interval(() => { fired += 1000; }, 5);
  assert.equal(t.live, 2);
  assert.deepEqual(scope.counts().listeners, 2);
  scope.dispose();
  assert.equal(t.live, 0);
  t.dispatchEvent(new Event("x"));
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(fired, 0, "nothing fires after dispose");
  assert.equal(scope.disposed, true);
  scope.dispose(); // idempotent
});

test("registering on a disposed scope does nothing", () => {
  const t = new Target();
  const scope = createScope();
  scope.dispose();
  scope.on(t, "x", () => {});
  assert.equal(t.live, 0);
});

test("mountScene passes the contract ctx, renders once, updates on change, disposes cleanly", () => {
  const t = new Target();
  const log = [];
  const view = {
    mount(el, ctx) {
      assert.deepEqual(Object.keys(ctx).filter((k) => ["dispatch", "getState", "audio", "comfort", "reducedMotion", "announce", "t0"].includes(k)).sort(),
        ["announce", "audio", "comfort", "dispatch", "getState", "reducedMotion", "t0"]);
      assert.equal(ctx.audio.enabled, false);
      assert.equal(typeof ctx.reducedMotion, "boolean");
      ctx.scope.on(t, "go", () => ctx.dispatch({ type: "STRIKE" }));
      ctx.scope.timeout(() => log.push("late"), 10);
      return { update: (s, p) => log.push(["update", s.game.strikes, p.game.strikes]), dispose: () => log.push("dispose") };
    },
  };
  const m = mountScene({ el: {}, stage: drum, view });
  assert.deepEqual(log[0], ["update", 0, 0], "first render gets prev === state");
  t.dispatchEvent(new Event("go"));
  assert.deepEqual(log.at(-1), ["update", 1, 0]);
  m.dispose();
  assert.equal(log.at(-1), "dispose");
  assert.equal(t.live, 0);
  assert.equal(m.store.subscriberCount, 0);
  m.dispose();
  assert.equal(log.filter((x) => x === "dispose").length, 1, "dispose is idempotent");
});

test("if view.mount throws, nothing is left behind and the error propagates", () => {
  const t = new Target();
  const view = { mount(el, ctx) { ctx.scope.on(t, "x", () => {}); throw new Error("mount failed"); } };
  assert.throws(() => mountScene({ el: {}, stage: drum, view }), /mount failed/);
  assert.equal(t.live, 0);
});

test("a throwing view.update on first render disposes and rethrows", () => {
  const t = new Target();
  const view = { mount(el, ctx) { ctx.scope.on(t, "x", () => {}); return { update() { throw new Error("render failed"); } }; } };
  assert.throws(() => mountScene({ el: {}, stage: drum, view }), /render failed/);
  assert.equal(t.live, 0);
});

test("loadScene validates the stage contract and the id", async () => {
  const fake = { "/s/ok.mjs": drum, "/s/ok.view.mjs": { mount() {} }, "/s/bad.mjs": {}, "/s/bad.view.mjs": { mount() {} }, "/s/nv.mjs": drum, "/s/nv.view.mjs": {} };
  const importer = async (u) => fake[u];
  const { stage } = await loadScene("ok", { importer, base: "/s/" });
  assert.equal(stage.id, "drum");
  await assert.rejects(loadScene("bad", { importer, base: "/s/" }), /stage contract/);
  await assert.rejects(loadScene("nv", { importer, base: "/s/" }), /mount/);
  await assert.rejects(loadScene("../evil", { importer, base: "/s/" }), /bad scene id/);
});
