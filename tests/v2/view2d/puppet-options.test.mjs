import test from "node:test";
import assert from "node:assert/strict";
import { createPuppet, defaultScheduler } from "../../../runtime/view2d/puppet.mjs";
import { REACT_BODY, REACT_HOLD_MS } from "../../../runtime/view2d/expression.mjs";
import { FakeDocument, FakeNode, FakeScheduler } from "./fake-dom.mjs";

class CountingScheduler extends FakeScheduler {
  constructor() {
    super();
    this.setCalls = 0;
    this.clearCalls = 0;
    this.delays = [];
  }
  setTimeout(fn, ms) {
    this.setCalls++;
    this.delays.push(ms);
    return super.setTimeout(fn, ms);
  }
  clearTimeout(id) {
    this.clearCalls++;
    return super.clearTimeout(id);
  }
}

function setup(opts = {}, deps = {}) {
  const doc = deps.doc || new FakeDocument();
  const svg = deps.svg || new FakeNode("svg", doc);
  const scheduler = deps.scheduler || new FakeScheduler();
  const puppet = createPuppet(svg, { doc, scheduler, ...opts });
  return { doc, svg, scheduler, puppet };
}

// Whole-tree observable snapshot. The per-puppet grain id (pp<n>-grain, in the
// pattern id and in fill="url(#...)") is the only uid-dependent text, so
// normalize just that prefix; everything else must match exactly.
function snapshot(root) {
  return [...root.walk()].map((n) => [
    n.tagName,
    [...n.attrs.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => [k, String(v).replace(/pp\d+-grain/g, "ppN-grain")]),
    n.textContent || "",
  ]);
}

test("defaultScheduler(): exposes exactly the setTimeout/clearTimeout functions createPuppet uses, and they work", async () => {
  const sched = defaultScheduler();
  assert.deepEqual(Object.keys(sched).sort(), ["clearTimeout", "setTimeout"]);
  assert.equal(typeof sched.setTimeout, "function");
  assert.equal(typeof sched.clearTimeout, "function");

  let fired = false;
  const cancelled = sched.setTimeout(() => { fired = true; }, 1);
  assert.notEqual(cancelled, undefined);
  assert.notEqual(cancelled, null);
  sched.clearTimeout(cancelled);
  await new Promise((resolve) => setTimeout(resolve, 15));
  assert.equal(fired, false);

  const value = await new Promise((resolve) => {
    const id = sched.setTimeout(() => resolve("fired"), 1);
    assert.notEqual(id, undefined);
    assert.notEqual(id, null);
  });
  assert.equal(value, "fired");
});

test("scale: 0, negative and missing scale behave exactly like scale 1; a positive scale differs", () => {
  const capture = (opts) => {
    const { puppet } = setup({ kind: "adult", seed: 5, x: 10, y: 20, reducedMotion: true, ...opts });
    try {
      puppet.lookAt(10, -64.45);
      return {
        snap: snapshot(puppet.root),
        transform: puppet.root.getAttribute("transform"),
        gaze: puppet.root.getAttribute("data-gaze"),
      };
    } finally {
      puppet.dispose();
    }
  };

  const reference = capture({ scale: 1 });
  assert.equal(reference.transform, "translate(10 20) scale(1)");
  assert.equal(reference.gaze, "0,0.5");

  for (const opts of [{ scale: 0 }, { scale: -2 }, { scale: -0.5 }, {}, { scale: undefined }]) {
    const got = capture(opts);
    assert.deepEqual(got.snap, reference.snap, JSON.stringify(opts));
    assert.equal(got.transform, "translate(10 20) scale(1)", JSON.stringify(opts));
    assert.equal(got.gaze, "0,0.5", JSON.stringify(opts));
  }

  const scaled = capture({ scale: 2.5 });
  assert.equal(scaled.transform, "translate(10 20) scale(2.5)");
  assert.equal(scaled.gaze, "0,1");
  assert.notDeepEqual(scaled.snap, reference.snap);
});

test("seed: NaN, undefined and missing seed behave exactly like seed 1 (breath, grain and first blink)", () => {
  const capture = (opts) => {
    const { scheduler, puppet } = setup({ kind: "adult", x: 10, y: 20, scale: 1, ...opts });
    try {
      const snap = snapshot(puppet.root);
      const style = puppet.root.getAttribute("style");
      const transform = puppet.root.getAttribute("transform");
      scheduler.advance(4880);
      const beforeBlink = puppet.root.getAttribute("data-blink");
      scheduler.advance(1);
      const atBlink = puppet.root.getAttribute("data-blink");
      return { snap, style, transform, beforeBlink, atBlink };
    } finally {
      puppet.dispose();
    }
  };

  const reference = capture({ seed: 1 });
  assert.equal(reference.style, "--pp-breath:2.4s");
  assert.equal(reference.transform, "translate(10 20) scale(1)");
  assert.equal(reference.beforeBlink, "0");
  assert.equal(reference.atBlink, "1");

  for (const opts of [{ seed: NaN }, { seed: undefined }, {}]) {
    const got = capture(opts);
    assert.deepEqual(got.snap, reference.snap, JSON.stringify(opts));
    assert.equal(got.style, "--pp-breath:2.4s", JSON.stringify(opts));
    assert.equal(got.beforeBlink, "0", JSON.stringify(opts));
    assert.equal(got.atBlink, "1", JSON.stringify(opts));
  }
});

test("doc: missing opts.doc falls back to svgParent.ownerDocument for every created node", () => {
  const doc = new FakeDocument();
  const svg = new FakeNode("svg", doc);
  const scheduler = new FakeScheduler();
  const puppet = createPuppet(svg, { scheduler, kind: "adult", seed: 5 });
  try {
    const nodes = [...puppet.root.walk()];
    assert.equal(puppet.root.ownerDocument, doc);
    assert.equal(puppet.root.parentNode, svg);
    assert.ok(nodes.length > 60);
    assert.ok(nodes.every((n) => n.ownerDocument === doc));
    assert.equal(doc.created, nodes.length);
  } finally {
    puppet.dispose();
  }
  assert.equal(svg.children.length, 0);
  assert.equal(scheduler.size, 0);
});

test("react: with reduced motion a reaction shows on the face but data-react is \"\"", () => {
  assert.equal(REACT_HOLD_MS, 1100);
  const { scheduler, puppet } = setup({ seed: 5, reducedMotion: true });
  try {
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.root.getAttribute("data-react"), "");
    puppet.react("surprised");
    assert.equal(puppet.root.getAttribute("data-expression"), "surprised");
    assert.equal(puppet.state().face.reaction, "surprised");
    assert.equal(puppet.root.getAttribute("data-react"), "");
    assert.equal(puppet.root.getAttribute("data-reduced"), "1");
    assert.equal(scheduler.size, 1);
    scheduler.advance(1100);
    assert.equal(puppet.root.getAttribute("data-expression"), "surprised");
    assert.equal(puppet.root.getAttribute("data-react"), "");
    scheduler.advance(1100);
    assert.equal(puppet.root.getAttribute("data-expression"), "neutral");
    assert.equal(puppet.state().face.reaction, null);
    assert.equal(puppet.root.getAttribute("data-react"), "");
    assert.equal(scheduler.size, 0);
  } finally {
    puppet.dispose();
  }
});

test("react: an unknown reaction name leaves data-react \"\" and schedules no reaction timer", () => {
  const motion = setup({ seed: 5 });
  try {
    assert.equal(motion.scheduler.size, 1);
    motion.puppet.react("furious");
    assert.equal(motion.puppet.root.getAttribute("data-react"), "");
    assert.equal(motion.puppet.root.getAttribute("data-expression"), "neutral");
    assert.equal(motion.puppet.state().face.reaction, null);
    assert.equal(motion.scheduler.size, 1);
    motion.puppet.react("bogus-reaction");
    assert.equal(motion.puppet.root.getAttribute("data-react"), "");
    assert.equal(motion.puppet.root.getAttribute("data-expression"), "neutral");
    assert.equal(motion.puppet.state().face.reaction, null);
    assert.equal(motion.scheduler.size, 1);
  } finally {
    motion.puppet.dispose();
  }

  const reduced = setup({ seed: 5, reducedMotion: true });
  try {
    assert.equal(reduced.scheduler.size, 0);
    reduced.puppet.react("furious");
    assert.equal(reduced.puppet.root.getAttribute("data-react"), "");
    assert.equal(reduced.puppet.root.getAttribute("data-expression"), "neutral");
    assert.equal(reduced.puppet.state().face.reaction, null);
    assert.equal(reduced.scheduler.size, 0);
  } finally {
    reduced.puppet.dispose();
  }
});

test("react: known reactions with motion on set the exact REACT_BODY values", () => {
  assert.deepEqual(
    { ...REACT_BODY },
    { surprised: "hop", grimace: "recoil", curious: "tilt", content: "nod", neutral: "" },
  );
  const { scheduler, puppet } = setup({ seed: 5 });
  try {
    const cases = [
      ["surprised", "hop"],
      ["grimace", "recoil"],
      ["curious", "tilt"],
      ["content", "nod"],
      ["neutral", ""],
    ];
    for (const [name, body] of cases) {
      puppet.react(name);
      assert.equal(puppet.root.getAttribute("data-expression"), name);
      assert.equal(puppet.state().face.reaction, name);
      assert.equal(puppet.root.getAttribute("data-react"), body);
      assert.equal(scheduler.size, 2);
    }
    scheduler.advance(1100);
    assert.equal(puppet.root.getAttribute("data-react"), "");
    assert.equal(puppet.root.getAttribute("data-expression"), "neutral");
    assert.equal(puppet.state().face.reaction, null);
    assert.equal(scheduler.size, 1);
  } finally {
    puppet.dispose();
  }
});

test("head anchor: opts.x/opts.y default to 0 and elder adds 2*scale to the scaled head offset", () => {
  const capture = (opts, tx, ty) => {
    const { puppet } = setup({ seed: 5, reducedMotion: true, ...opts });
    try {
      puppet.lookAt(tx, ty);
      const head = puppet.root.find((n) => n.getAttribute("data-joint") === "head");
      assert.notEqual(head, null);
      return {
        gaze: puppet.root.getAttribute("data-gaze"),
        transform: puppet.root.getAttribute("transform"),
        headTransform: head.parentNode.getAttribute("transform"),
      };
    } finally {
      puppet.dispose();
    }
  };

  // headCY from KINDS: adult -(34+60)-6-17*0.85 = -114.45; child -74.6;
  // elder -103.6, so the local head joint sits at -101.6 and the gaze anchor
  // is (opts.y||0) + scale * -101.6 for elder (extra 2*scale over -103.6*scale).
  // Targets are exactly 30 units from the expected anchor, hence gaze 0,0.5
  // (30/60) or 0.5,0; any other anchor moves the rounded gaze off those values.
  const cases = [
    [{ kind: "adult", scale: 1 }, 0, -84.45, { gaze: "0,0.5", transform: "translate(0 0) scale(1)", headTransform: "translate(0 -114.45)" }],
    [{ kind: "adult", scale: 1, x: 100, y: 200 }, 100, 115.55, { gaze: "0,0.5", transform: "translate(100 200) scale(1)", headTransform: "translate(0 -114.45)" }],
    [{ kind: "adult", scale: 1, x: 50 }, 80, -114.45, { gaze: "0.5,0", transform: "translate(50 0) scale(1)", headTransform: "translate(0 -114.45)" }],
    [{ kind: "adult", scale: 1, y: 200 }, 30, 85.55, { gaze: "0.5,0", transform: "translate(0 200) scale(1)", headTransform: "translate(0 -114.45)" }],
    [{ kind: "child", scale: 1 }, 0, -44.6, { gaze: "0,0.5", transform: "translate(0 0) scale(1)", headTransform: "translate(0 -74.6)" }],
    [{ kind: "elder", scale: 1 }, 0, -71.6, { gaze: "0,0.5", transform: "translate(0 0) scale(1)", headTransform: "translate(0 -101.6)" }],
    [{ kind: "elder", scale: 2 }, 0, -173.2, { gaze: "0,0.5", transform: "translate(0 0) scale(2)", headTransform: "translate(0 -101.6)" }],
    [{ kind: "elder", scale: 2, x: 10, y: 20 }, 10, -153.2, { gaze: "0,0.5", transform: "translate(10 20) scale(2)", headTransform: "translate(0 -101.6)" }],
    [{ kind: "elder", scale: 0.5 }, 0, -20.8, { gaze: "0,0.5", transform: "translate(0 0) scale(0.5)", headTransform: "translate(0 -101.6)" }],
  ];
  for (const [opts, tx, ty, expected] of cases) {
    assert.deepEqual(capture(opts, tx, ty), expected, JSON.stringify({ opts, tx, ty }));
  }
});

test("reduced motion: blinking schedules no timers at all (zero scheduler calls)", () => {
  const scheduler = new CountingScheduler();
  const { puppet } = setup({ seed: 1, reducedMotion: true }, { scheduler });
  try {
    assert.equal(scheduler.setCalls, 0);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, []);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.state().pendingTimers, 0);
    assert.equal(puppet.root.getAttribute("data-reduced"), "1");
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    scheduler.advance(120000);
    assert.equal(scheduler.setCalls, 0);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, []);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
  } finally {
    puppet.dispose();
  }
});

test("setReducedMotion: setting the current value (motion on) is a no-op and preserves the blink schedule", () => {
  const scheduler = new CountingScheduler();
  const { puppet } = setup({ seed: 1 }, { scheduler });
  try {
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.equal(puppet.root.getAttribute("data-reduced"), "0");

    const before = snapshot(puppet.root);
    puppet.setReducedMotion(false);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.deepEqual(snapshot(puppet.root), before);
    assert.equal(puppet.root.getAttribute("data-reduced"), "0");

    puppet.setReducedMotion(0);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.deepEqual(snapshot(puppet.root), before);

    // The original first blink for seed 1 is at 4881ms, then a 140ms hold.
    scheduler.advance(4880);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    scheduler.advance(1);
    assert.equal(puppet.root.getAttribute("data-blink"), "1");
    assert.equal(scheduler.setCalls, 2);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881, 140]);
  } finally {
    puppet.dispose();
  }
});

test("setReducedMotion: setting the current value (reduced on) is a no-op; real toggles make exact scheduler calls", () => {
  const scheduler = new CountingScheduler();
  const { puppet } = setup({ seed: 1, reducedMotion: true }, { scheduler });
  try {
    assert.equal(scheduler.setCalls, 0);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, []);
    assert.equal(scheduler.size, 0);

    const beforeReduced = snapshot(puppet.root);
    puppet.setReducedMotion(true);
    assert.equal(scheduler.setCalls, 0);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, []);
    assert.equal(scheduler.size, 0);
    assert.deepEqual(snapshot(puppet.root), beforeReduced);
    assert.equal(puppet.root.getAttribute("data-reduced"), "1");

    puppet.setReducedMotion(1);
    assert.equal(scheduler.setCalls, 0);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(snapshot(puppet.root), beforeReduced);

    // Real toggle on: exactly one blink timer, at the seed-1 first interval.
    puppet.setReducedMotion(false);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.equal(puppet.root.getAttribute("data-reduced"), "0");

    const beforeOn = snapshot(puppet.root);
    puppet.setReducedMotion(false);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 0);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.deepEqual(snapshot(puppet.root), beforeOn);

    // Real toggle off: exactly one clearTimeout (the blink timer), no new timer.
    puppet.setReducedMotion(true);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 1);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.state().pendingTimers, 0);
    assert.equal(puppet.root.getAttribute("data-reduced"), "1");
    assert.equal(puppet.root.getAttribute("data-blink"), "0");

    const beforeReducedAgain = snapshot(puppet.root);
    scheduler.advance(120000);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 1);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.deepEqual(snapshot(puppet.root), beforeReducedAgain);

    puppet.setReducedMotion(true);
    assert.equal(scheduler.setCalls, 1);
    assert.equal(scheduler.clearCalls, 1);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 0);
    assert.deepEqual(snapshot(puppet.root), beforeReducedAgain);
  } finally {
    puppet.dispose();
  }
});

test("doc: an explicit opts.doc wins over svgParent.ownerDocument for every created node", () => {
  const parentDoc = new FakeDocument();
  const doc = new FakeDocument();
  const svg = new FakeNode("svg", parentDoc);
  const scheduler = new FakeScheduler();
  const puppet = createPuppet(svg, { doc, scheduler, kind: "adult", seed: 5 });
  try {
    const nodes = [...puppet.root.walk()];
    assert.equal(parentDoc.created, 0);
    assert.equal(doc.created, nodes.length);
    assert.ok(nodes.every((n) => n.ownerDocument === doc));
  } finally {
    puppet.dispose();
  }
});
