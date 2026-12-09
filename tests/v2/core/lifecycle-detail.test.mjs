import test from "node:test";
import assert from "node:assert/strict";
import { createScope } from "../../../runtime/core/lifecycle.mjs";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("frame(): returns the stub rAF id, counts the pending frame, and passes the timestamp through", () => {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const pending = new Map();
  let nextId = 100;
  globalThis.requestAnimationFrame = (cb) => {
    const id = ++nextId;
    pending.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => { pending.delete(id); };
  try {
    const scope = createScope();
    try {
      const seen = [];
      const id = scope.frame((t) => { seen.push(t); });
      assert.equal(id, 101, "frame() returns the id returned by requestAnimationFrame");
      assert.equal(pending.size, 1);
      assert.equal(scope.counts().frames, 1, "pending frame is counted before it runs");
      assert.deepEqual(seen, [], "callback does not run before the frame fires");

      const cb = pending.get(id);
      assert.equal(typeof cb, "function");
      cb(987.25);
      assert.deepEqual(seen, [987.25], "callback receives the timestamp passed by rAF");
      assert.equal(scope.counts().frames, 0, "frame is no longer counted after it runs");
    } finally {
      scope.dispose();
    }
  } finally {
    if (originalRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = originalRaf;
    if (originalCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = originalCancel;
  }
});

test("frame(): dispose() before the callback runs cancels that frame id", () => {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const pending = new Map();
  const cancelled = [];
  let nextId = 200;
  globalThis.requestAnimationFrame = (cb) => {
    const id = ++nextId;
    pending.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    cancelled.push(id);
    pending.delete(id);
  };
  try {
    const scope = createScope();
    try {
      const seen = [];
      const id = scope.frame((t) => { seen.push(t); });
      assert.equal(id, 201);
      assert.equal(scope.counts().frames, 1);

      scope.dispose();
      assert.deepEqual(cancelled, [201], "dispose cancels the pending frame by its id");
      assert.equal(pending.has(id), false, "cancelled frame is no longer pending");
      assert.deepEqual(seen, [], "cancelled frame callback never ran");
      assert.equal(scope.counts().frames, 0);

      scope.dispose();
      assert.deepEqual(cancelled, [201], "a second dispose does not cancel again");
    } finally {
      scope.dispose();
    }
  } finally {
    if (originalRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = originalRaf;
    if (originalCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = originalCancel;
  }
});

test("frame(): returns 0 and does not count when requestAnimationFrame is not a function", () => {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const cancelled = [];
  globalThis.cancelAnimationFrame = (id) => { cancelled.push(id); };
  try {
    const scope = createScope();
    try {
      const seen = [];
      // undefined, a truthy string and a truthy number are all "not a function":
      // a mere truthiness check would try to call the latter two and throw.
      for (const notFunction of [undefined, "not-a-function", 42]) {
        globalThis.requestAnimationFrame = notFunction;
        const id = scope.frame((t) => { seen.push(t); });
        assert.equal(id, 0, `frame() returns 0 when requestAnimationFrame is ${String(notFunction)}`);
        assert.equal(scope.counts().frames, 0, "rejected frame is not counted");
      }
      assert.deepEqual(seen, [], "rejected frame callback never runs");
      scope.dispose();
      assert.deepEqual(cancelled, [], "rejected frames register no cancellation");
    } finally {
      scope.dispose();
    }
  } finally {
    if (originalRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = originalRaf;
    if (originalCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = originalCancel;
  }
});

test("frame(): returns 0 and does not count or schedule after dispose()", () => {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const pending = new Map();
  const cancelled = [];
  let rafCalls = 0;
  globalThis.requestAnimationFrame = (cb) => {
    rafCalls++;
    pending.set(rafCalls, cb);
    return rafCalls;
  };
  globalThis.cancelAnimationFrame = (id) => { cancelled.push(id); };
  try {
    const scope = createScope();
    try {
      scope.dispose();
      const seen = [];
      const id = scope.frame((t) => { seen.push(t); });
      assert.equal(id, 0, "frame() on a disposed scope returns 0");
      assert.equal(rafCalls, 0, "requestAnimationFrame is not called after dispose");
      assert.equal(pending.size, 0);
      assert.equal(scope.counts().frames, 0, "frame after dispose is not counted");
      assert.deepEqual(seen, []);
      assert.deepEqual(cancelled, [], "frame after dispose registers no cancellation");
    } finally {
      scope.dispose();
    }
  } finally {
    if (originalRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = originalRaf;
    if (originalCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = originalCancel;
  }
});

test("interval(): counts the timer, runs repeatedly, and dispose() stops it", async () => {
  const scope = createScope();
  try {
    let calls = 0;
    const id = scope.interval(() => { calls++; }, 5);
    assert.notEqual(id, 0, "interval() returns the live timer id");
    assert.equal(scope.counts().timers, 1, "live interval is counted as a timer");

    await delay(45);
    assert.ok(calls >= 2, `interval ran repeatedly (expected >= 2, got ${calls})`);
    assert.equal(scope.counts().timers, 1, "interval remains counted while live");

    scope.dispose();
    assert.equal(scope.counts().timers, 0, "timer count is cleared by dispose");
    const stoppedAt = calls;
    await delay(25);
    assert.equal(calls, stoppedAt, "interval does not run after dispose");
  } finally {
    scope.dispose();
  }
});

test("interval(): after dispose returns 0, is not counted, and never runs", async () => {
  const scope = createScope();
  try {
    scope.dispose();
    let calls = 0;
    const id = scope.interval(() => { calls++; }, 5);
    assert.equal(id, 0, "interval() on a disposed scope returns 0");
    assert.equal(scope.counts().timers, 0, "interval after dispose is not counted");
    await delay(25);
    assert.equal(calls, 0, "interval after dispose never runs");
  } finally {
    scope.dispose();
  }
});

test("add(): after dispose, calls the function immediately exactly once", () => {
  const scope = createScope();
  scope.dispose();
  let calls = 0;
  scope.add(() => { calls++; });
  assert.equal(calls, 1, "add() on a disposed scope runs the function synchronously, once");
  scope.dispose();
  assert.equal(calls, 1, "a later dispose does not run it again");
});

test("add(): before dispose runs once at dispose, and disposing twice does not re-run cleanups", () => {
  const scope = createScope();
  let first = 0;
  let second = 0;
  scope.add(() => { first++; });
  scope.add(() => { second++; });
  assert.equal(first, 0, "add() does not run the function before dispose");
  assert.equal(second, 0, "add() does not run the function before dispose");

  scope.dispose();
  assert.equal(first, 1, "cleanup runs exactly once at dispose");
  assert.equal(second, 1, "cleanup runs exactly once at dispose");

  scope.dispose();
  assert.equal(first, 1, "second dispose does not re-run cleanups");
  assert.equal(second, 1, "second dispose does not re-run cleanups");
});

test("counts(): returns a copy, so mutating it does not change later counts()", () => {
  const scope = createScope();
  const target = new EventTarget();
  try {
    scope.on(target, "x", () => {});
    const id = scope.interval(() => {}, 1000);
    assert.notEqual(id, 0);

    const snapshot = scope.counts();
    assert.deepEqual(snapshot, { listeners: 1, timers: 1, frames: 0 });

    snapshot.listeners = 999;
    snapshot.timers = 999;
    snapshot.frames = 999;

    const fresh = scope.counts();
    assert.notEqual(fresh, snapshot, "each counts() call returns a new object");
    assert.deepEqual(fresh, { listeners: 1, timers: 1, frames: 0 },
      "mutating a returned counts object does not affect the scope");

    fresh.listeners = 123;
    fresh.timers = 123;
    fresh.frames = 123;
    assert.deepEqual(scope.counts(), { listeners: 1, timers: 1, frames: 0 });
  } finally {
    scope.dispose();
  }
});
