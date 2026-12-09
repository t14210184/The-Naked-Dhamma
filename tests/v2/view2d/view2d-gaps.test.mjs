// Gap coverage for branches in ik.mjs / paper.mjs / puppet.mjs not taken by the
// neighbouring suites: origin target in the IK solver, parallax leave and
// zero-size rects, puppet scale fallback, and scheduleBlink after dispose.
import test from "node:test";
import assert from "node:assert/strict";
import { solveArm } from "../../../runtime/view2d/ik.mjs";
import { createParallax } from "../../../runtime/view2d/paper.mjs";
import { createPuppet } from "../../../runtime/view2d/puppet.mjs";
import { BLINK_HOLD_MS } from "../../../runtime/view2d/rng.mjs";
import { FakeDocument, FakeNode, FakeScheduler } from "./fake-dom.mjs";

// A scheduler whose clearTimeout cannot recall an already-queued callback.
// A well-behaved scheduler drops the callback on dispose, which makes it
// impossible to reach scheduleBlink() after disposal through the public API;
// this models a callback already queued when dispose() ran.
class QueuedAfterClearScheduler extends FakeScheduler {
  constructor() {
    super();
    this.setCalls = 0;
    this.delays = [];
  }
  setTimeout(fn, ms) {
    this.setCalls++;
    this.delays.push(ms);
    return super.setTimeout(fn, ms);
  }
  clearTimeout(_id) {
    // Intentionally do not delete: the queued callback is still delivered.
  }
}

function setupPuppet(opts = {}, scheduler = new FakeScheduler()) {
  const doc = new FakeDocument();
  const svg = new FakeNode("svg", doc);
  const puppet = createPuppet(svg, { doc, scheduler, seed: 5, ...opts });
  return { doc, svg, scheduler, puppet };
}

// ---------------------------------------------------------------- ik.mjs --
// Line 14: raw < 1e-9 uses k = 0. Without it k = d / 0 = Infinity at the
// origin, x/y become NaN and every returned angle is NaN.

test("ik gaps: target at the origin (raw = 0) returns the exact k=0 solution, finite", () => {
  // l1=0.025, l2=0.015: minD = |0.025-0.015| + 0.01 = 0.02, so d = 0.02 and
  // (l1^2 + d^2 - l2^2) / (2*l1*d) = 0.0008 / 0.001 = 0.8. With x = y = 0 the
  // base angle is atan2(0, 0) = 0, acos(0.8) = 36.86989764584402deg, and the
  // +ey elbow wins on score for either outward sign: elbowPoint is
  // (0.025*0.8, 0.025*0.6) = (0.02, 0.015), upper is atan2(-0.8, 0.6) in
  // degrees, and the forearm folds straight back so |elbow| = 180.
  const s = solveArm(0.025, 0.015, 0, 0, 1);
  assert.equal(s.reached, false);
  assert.ok(Number.isFinite(s.upper), `upper=${s.upper}`);
  assert.ok(Number.isFinite(s.elbow), `elbow=${s.elbow}`);
  assert.ok(Number.isFinite(s.elbowPoint.x), `elbowPoint.x=${s.elbowPoint.x}`);
  assert.ok(Number.isFinite(s.elbowPoint.y), `elbowPoint.y=${s.elbowPoint.y}`);
  assert.ok(Math.abs(s.upper - -53.13010235415598) < 1e-9, `upper=${s.upper}`);
  assert.ok(Math.abs(s.elbowPoint.x - 0.02) < 1e-12, `elbowPoint.x=${s.elbowPoint.x}`);
  assert.ok(Math.abs(s.elbowPoint.y - 0.015) < 1e-12, `elbowPoint.y=${s.elbowPoint.y}`);
  assert.ok(Math.abs(Math.abs(s.elbow) - 180) < 1e-9, `elbow=${s.elbow}`);

  // The outward flag does not change the winner here (both elbows share ex,
  // and the hanging +ey elbow has the higher score either way), so the whole
  // result is identical.
  assert.deepEqual(solveArm(0.025, 0.015, 0, 0, -1), s);

  // A second exact origin solution: l1=0.04, l2=0.035 gives d = 0.015 and
  // ratio (0.0016 + 0.000225 - 0.001225) / 0.0012 = 0.5, acos(0.5) = 60deg.
  const t = solveArm(0.04, 0.035, 0, 0, 1);
  assert.equal(t.reached, false);
  assert.ok(Number.isFinite(t.upper), `upper=${t.upper}`);
  assert.ok(Number.isFinite(t.elbow), `elbow=${t.elbow}`);
  assert.ok(Number.isFinite(t.elbowPoint.x), `elbowPoint.x=${t.elbowPoint.x}`);
  assert.ok(Number.isFinite(t.elbowPoint.y), `elbowPoint.y=${t.elbowPoint.y}`);
  assert.ok(Math.abs(t.upper - -30) < 1e-9, `upper=${t.upper}`);
  assert.ok(Math.abs(t.elbowPoint.x - 0.02) < 1e-12, `elbowPoint.x=${t.elbowPoint.x}`);
  assert.ok(Math.abs(t.elbowPoint.y - 0.03464101615137755) < 1e-12, `elbowPoint.y=${t.elbowPoint.y}`);
  assert.ok(Math.abs(Math.abs(t.elbow) - 180) < 1e-9, `elbow=${t.elbow}`);
});

test("ik gaps: a sub-1e-9 target still uses k = 0 and matches the origin solution exactly", () => {
  // hypot(3e-10, 4e-10) = 5e-10 < 1e-9, so k = 0 forces x = y = 0 and the
  // result is byte-for-byte the origin result. Dropping the k=0 branch would
  // scale the target out to distance d = 0.02 along (0.6, 0.8) instead.
  const origin = solveArm(0.025, 0.015, 0, 0, 1);
  assert.deepEqual(solveArm(0.025, 0.015, 3e-10, 4e-10, 1), origin);
});

// ------------------------------------------------------------- paper.mjs --
// Line 135/140: onLeave is bound to pointerleave and calls rest(), removing
// the transform attribute from every layer. Line 132: a zero-width/height
// rect makes onMove return before applying anything.

test("paper gaps: pointerleave removes the transform from every layer after a move", () => {
  const doc = new FakeDocument();
  const target = new FakeNode("svg", doc);
  target.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 100 });
  const still = new FakeNode("g", doc);
  const mid = new FakeNode("g", doc);
  const near = new FakeNode("g", doc);
  const par = createParallax(target, [
    { el: still, depth: 0 },
    { el: mid, depth: 0.5 },
    { el: near, depth: 1 },
  ], { maxShift: 6 });
  try {
    assert.equal(par.enabled(), true);
    assert.equal(still.getAttribute("transform"), null);
    assert.equal(mid.getAttribute("transform"), null);
    assert.equal(near.getAttribute("transform"), null);

    // nx = (10-10)/200 = 0, ny = (70-20)/100 = 0.5: x = (nx-0.5)*2*6*depth.
    target.emit("pointermove", { clientX: 10, clientY: 70 });
    assert.equal(still.getAttribute("transform"), "translate(0 0)");
    assert.equal(mid.getAttribute("transform"), "translate(-3 0)");
    assert.equal(near.getAttribute("transform"), "translate(-6 0)");

    target.emit("pointerleave", { clientX: 10, clientY: 70 });
    assert.equal(still.getAttribute("transform"), null);
    assert.equal(mid.getAttribute("transform"), null);
    assert.equal(near.getAttribute("transform"), null);
    assert.equal(par.enabled(), true, "leave only rests the layers; it does not disable parallax");

    // The move listener survives a leave: the next move reapplies exactly.
    target.emit("pointermove", { clientX: 10, clientY: 70 });
    assert.equal(still.getAttribute("transform"), "translate(0 0)");
    assert.equal(mid.getAttribute("transform"), "translate(-3 0)");
    assert.equal(near.getAttribute("transform"), "translate(-6 0)");
  } finally {
    par.dispose();
  }
});

test("paper gaps: pointermove with a zero-width or zero-height rect sets no transform", () => {
  const cases = [
    ["width 0", { left: 10, top: 20, width: 0, height: 100 }],
    ["height 0", { left: 10, top: 20, width: 200, height: 0 }],
    ["width and height 0", { left: 10, top: 20, width: 0, height: 0 }],
  ];
  for (const [label, rect] of cases) {
    const doc = new FakeDocument();
    const target = new FakeNode("svg", doc);
    target.getBoundingClientRect = () => rect;
    const mid = new FakeNode("g", doc);
    const near = new FakeNode("g", doc);
    const par = createParallax(target, [
      { el: mid, depth: 0.5 },
      { el: near, depth: 1 },
    ], { maxShift: 6 });
    try {
      assert.equal(par.enabled(), true);
      target.emit("pointermove", { clientX: 110, clientY: 70 });
      assert.equal(mid.getAttribute("transform"), null, label);
      assert.equal(near.getAttribute("transform"), null, label);
    } finally {
      par.dispose();
    }
  }
});

test("paper gaps: a zero-size rect after a valid move leaves the applied transforms untouched", () => {
  const doc = new FakeDocument();
  const target = new FakeNode("svg", doc);
  let rect = { left: 10, top: 20, width: 200, height: 100 };
  target.getBoundingClientRect = () => rect;
  const mid = new FakeNode("g", doc);
  const near = new FakeNode("g", doc);
  const par = createParallax(target, [
    { el: mid, depth: 0.5 },
    { el: near, depth: 1 },
  ], { maxShift: 6 });
  try {
    target.emit("pointermove", { clientX: 10, clientY: 70 });
    assert.equal(mid.getAttribute("transform"), "translate(-3 0)");
    assert.equal(near.getAttribute("transform"), "translate(-6 0)");

    rect = { left: 10, top: 20, width: 0, height: 100 };
    target.emit("pointermove", { clientX: 210, clientY: 120 });
    assert.equal(mid.getAttribute("transform"), "translate(-3 0)", "width 0: no new transform, no rest");
    assert.equal(near.getAttribute("transform"), "translate(-6 0)", "width 0: no new transform, no rest");

    rect = { left: 10, top: 20, width: 200, height: 0 };
    target.emit("pointermove", { clientX: 210, clientY: 120 });
    assert.equal(mid.getAttribute("transform"), "translate(-3 0)", "height 0: no new transform, no rest");
    assert.equal(near.getAttribute("transform"), "translate(-6 0)", "height 0: no new transform, no rest");
  } finally {
    par.dispose();
  }
});

// ------------------------------------------------------------ puppet.mjs --
// Line 50: scale = opts.scale > 0 ? opts.scale : 1, used in the root
// transform at line 68 as scale(<fmt(scale)>).

test("puppet gaps: scale 0, negative, NaN, undefined or absent all fall back to scale(1)", () => {
  const cases = [
    ["scale 0", { scale: 0 }],
    ["scale -2", { scale: -2 }],
    ["scale -0.5", { scale: -0.5 }],
    ["scale NaN", { scale: NaN }],
    ["scale undefined", { scale: undefined }],
    ["scale absent", {}],
  ];
  for (const [label, opts] of cases) {
    const { puppet } = setupPuppet({ reducedMotion: true, ...opts });
    try {
      assert.equal(puppet.root.getAttribute("transform"), "translate(0 0) scale(1)", label);
    } finally {
      puppet.dispose();
    }
  }

  // The fallback is conditional, not a constant: a positive scale is kept.
  const scaled = setupPuppet({ reducedMotion: true, scale: 2.5 });
  try {
    assert.equal(scaled.puppet.root.getAttribute("transform"), "translate(0 0) scale(2.5)");
  } finally {
    scaled.puppet.dispose();
  }

  // With x/y given, only the scale part falls back.
  const placed = setupPuppet({ reducedMotion: true, x: 10, y: 20 });
  try {
    assert.equal(placed.puppet.root.getAttribute("transform"), "translate(10 20) scale(1)");
  } finally {
    placed.puppet.dispose();
  }
});

// Line 262: scheduleBlink returns early when disposed. The only public path
// that calls scheduleBlink after disposal is the blink-off callback firing
// (its final step is scheduleBlink()), so dispose mid-blink and deliver the
// queued blink-off timer: it renders blink-off, then scheduleBlink() must
// schedule nothing, and blinking must never resume.

test("puppet gaps: blink-off timer firing after dispose schedules nothing new (scheduleBlink disposed guard)", () => {
  assert.equal(BLINK_HOLD_MS, 140);
  const scheduler = new QueuedAfterClearScheduler();
  const { svg, puppet } = setupPuppet({ seed: 1 }, scheduler);
  try {
    // Seed 1 first blink is scheduled at exactly 4881ms.
    assert.equal(scheduler.setCalls, 1);
    assert.deepEqual(scheduler.delays, [4881]);
    assert.equal(scheduler.size, 1);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");

    scheduler.advance(4880);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 1);

    scheduler.advance(1);
    assert.equal(puppet.root.getAttribute("data-blink"), "1");
    assert.equal(scheduler.setCalls, 2);
    assert.deepEqual(scheduler.delays, [4881, 140]);
    assert.equal(scheduler.size, 1, "the blink-off hold timer is pending");
    assert.equal(puppet.state().pendingTimers, 1);

    puppet.dispose();
    assert.equal(puppet.state().disposed, true);
    assert.equal(puppet.state().pendingTimers, 0);
    assert.equal(svg.children.length, 0);
    assert.equal(puppet.root.getAttribute("data-blink"), "1");
    assert.equal(scheduler.size, 1, "queued blink-off callback survived clearTimeout in this scheduler");

    // Deliver the queued blink-off timer after disposal. Its own render ends
    // the blink ("0"); scheduleBlink() must then return without scheduling.
    scheduler.advance(140);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 2, "scheduleBlink after dispose scheduled nothing new");
    assert.deepEqual(scheduler.delays, [4881, 140]);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.state().pendingTimers, 0);

    scheduler.advance(120000);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 2);
    assert.deepEqual(scheduler.delays, [4881, 140]);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.state().pendingTimers, 0);
  } finally {
    puppet.dispose();
  }
});

test("puppet gaps: queued blink-off timer firing after dispose with blink already off changes nothing", () => {
  assert.equal(BLINK_HOLD_MS, 140);
  const scheduler = new QueuedAfterClearScheduler();
  const { puppet } = setupPuppet({ seed: 1 }, scheduler);
  try {
    scheduler.advance(4881);
    assert.equal(puppet.root.getAttribute("data-blink"), "1");
    assert.equal(scheduler.setCalls, 2);
    assert.deepEqual(scheduler.delays, [4881, 140]);

    // Reduced motion turns the blink off and renders "0" immediately; the
    // queued blink-off callback is still delivered later by this scheduler.
    puppet.setReducedMotion(true);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(puppet.root.getAttribute("data-reduced"), "1");

    puppet.dispose();
    assert.equal(puppet.state().disposed, true);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 2);

    // The blink-off callback re-renders blink off (already "0", so data-blink
    // does not change) and calls scheduleBlink(), which must not schedule.
    scheduler.advance(140);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 2, "scheduleBlink after dispose scheduled nothing new");
    assert.deepEqual(scheduler.delays, [4881, 140]);
    assert.equal(scheduler.size, 0);
    assert.equal(puppet.state().pendingTimers, 0);

    scheduler.advance(120000);
    assert.equal(puppet.root.getAttribute("data-blink"), "0");
    assert.equal(scheduler.setCalls, 2);
    assert.equal(scheduler.size, 0);
  } finally {
    puppet.dispose();
  }
});

test("puppet gaps: a finite seed of 0 is kept (not replaced by 1); a missing or non-finite seed falls back to 1", () => {
  // breathSeconds(0) = 2.7 and breathSeconds(1) = 2.4, so the root style tells the seeds apart.
  assert.equal(setupPuppet({ seed: 0 }).puppet.root.getAttribute("style"), "--pp-breath:2.7s");
  assert.equal(setupPuppet({ seed: 1 }).puppet.root.getAttribute("style"), "--pp-breath:2.4s");
  assert.equal(setupPuppet({ seed: undefined }).puppet.root.getAttribute("style"), "--pp-breath:2.4s");
  assert.equal(setupPuppet({ seed: Number.NaN }).puppet.root.getAttribute("style"), "--pp-breath:2.4s");
  assert.equal(setupPuppet({ seed: Infinity }).puppet.root.getAttribute("style"), "--pp-breath:2.4s");
});
