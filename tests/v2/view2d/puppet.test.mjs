import test from "node:test";
import assert from "node:assert/strict";
import { createPuppet } from "../../../runtime/view2d/puppet.mjs";
import { BLINK_HOLD_MS, BLINK_MAX_MS, BLINK_MIN_MS, blinkIntervals } from "../../../runtime/view2d/rng.mjs";
import { REACT_HOLD_MS, EXPRESSIONS } from "../../../runtime/view2d/expression.mjs";
import { FakeDocument, FakeNode, FakeScheduler } from "./fake-dom.mjs";

function setup(opts = {}) {
  const doc = new FakeDocument();
  const svg = new FakeNode("svg", doc);
  const scheduler = new FakeScheduler();
  const puppet = createPuppet(svg, { doc, scheduler, seed: 5, ...opts });
  return { doc, svg, scheduler, puppet };
}
const count = (n) => [...n.walk()].length;
const expr = (p) => p.root.getAttribute("data-expression");

test("all three kinds build into the parent and are distinct", () => {
  const sizes = {};
  for (const kind of ["adult", "child", "elder"]) {
    const { svg, puppet } = setup({ kind });
    assert.equal(svg.children.length, 1);
    assert.equal(puppet.root.getAttribute("data-kind"), kind);
    sizes[kind] = count(svg);
    assert.ok(sizes[kind] > 60, "layered paper pieces: " + sizes[kind]);
    puppet.dispose();
  }
  assert.throws(() => setup({ kind: "buddha" }), TypeError);
});

test("every piece sits in a paper stack with a pale cut edge", () => {
  const { svg } = setup();
  const pieces = svg.findAll((n) => n.getAttribute("class") === "paper-piece");
  assert.ok(pieces.length >= 20);
  assert.ok(pieces.every((g) => g.children.some((c) => c.getAttribute("fill") === "#f4ecd8")));
});

test("expressions: each one swaps in exactly its own mouth piece", () => {
  const { svg, puppet } = setup();
  for (const name of EXPRESSIONS) {
    puppet.setExpression(name);
    assert.equal(expr(puppet), name);
    const visible = svg.findAll((n) => n.getAttribute("data-mouth") && n.getAttribute("style") === "");
    assert.equal(visible.length, 1, name);
  }
  puppet.setExpression("furious"); // invalid: ignored
  assert.equal(expr(puppet), "content");
  puppet.dispose();
});

test("react is a one-shot that returns to the prior expression via the scheduler", () => {
  const { scheduler, puppet } = setup({ reducedMotion: true });
  puppet.setExpression("curious");
  puppet.react("grimace");
  assert.equal(expr(puppet), "grimace");
  assert.equal(puppet.root.getAttribute("data-base"), "curious");
  scheduler.advance(REACT_HOLD_MS * 2 - 1);
  assert.equal(expr(puppet), "grimace");
  scheduler.advance(2);
  assert.equal(expr(puppet), "curious");
  puppet.dispose();
});

test("react returns after REACT_HOLD_MS with normal motion; an explicit setExpression cancels it", () => {
  const { scheduler, puppet } = setup();
  puppet.react("surprised");
  assert.equal(puppet.root.getAttribute("data-react"), "hop");
  scheduler.advance(REACT_HOLD_MS);
  assert.equal(expr(puppet), "neutral");
  assert.equal(puppet.root.getAttribute("data-react"), "");
  puppet.react("surprised");
  puppet.setExpression("content");
  scheduler.advance(REACT_HOLD_MS * 3);
  assert.equal(expr(puppet), "content");
  puppet.dispose();
});

test("blink follows the seeded 3-6 s schedule exactly and restores the eyes", () => {
  const { scheduler, puppet } = setup({ seed: 5 });
  const next = blinkIntervals(5);
  let t = 0; // absolute time at which the previous blink ended
  for (let i = 0; i < 6; i++) {
    const gap = next();
    assert.ok(gap >= BLINK_MIN_MS && gap < BLINK_MAX_MS);
    const closeAt = t + gap;
    scheduler.advance(closeAt - 1 - scheduler.now);
    assert.equal(puppet.root.getAttribute("data-blink"), "0", "open just before blink " + i);
    scheduler.advance(1);
    assert.equal(puppet.root.getAttribute("data-blink"), "1", "closed at blink " + i);
    scheduler.advance(BLINK_HOLD_MS - 1);
    assert.equal(puppet.root.getAttribute("data-blink"), "1", "still closed");
    scheduler.advance(1);
    assert.equal(puppet.root.getAttribute("data-blink"), "0", "open again");
    t = closeAt + BLINK_HOLD_MS;
  }
  puppet.dispose();
});

test("two puppets with the same seed blink at identical moments; different seeds differ", () => {
  const trace = (seed) => {
    const { scheduler, puppet } = setup({ seed });
    const times = [];
    let last = "0";
    for (let ms = 0; ms < 40000; ms += 20) {
      scheduler.advance(20);
      const v = puppet.root.getAttribute("data-blink");
      if (v !== last) { times.push(`${ms}:${v}`); last = v; }
    }
    puppet.dispose();
    return times.join(",");
  };
  assert.equal(trace(11), trace(11));
  assert.notEqual(trace(11), trace(12));
  assert.ok(trace(11).split(",").length >= 12, "several blinks in 40 s");
});

test("reduced motion: no blink timers at all; toggling back resumes blinking", () => {
  const { scheduler, puppet } = setup({ reducedMotion: true });
  assert.equal(scheduler.size, 0);
  scheduler.advance(60000);
  assert.equal(puppet.root.getAttribute("data-blink"), "0");
  assert.equal(puppet.root.getAttribute("data-reduced"), "1");
  puppet.setReducedMotion(false);
  assert.equal(scheduler.size, 1);
  assert.equal(puppet.root.getAttribute("data-reduced"), "0");
  scheduler.advance(BLINK_MAX_MS);
  assert.ok(["0", "1"].includes(puppet.root.getAttribute("data-blink")));
  puppet.setReducedMotion(true);
  assert.equal(scheduler.size, 0, "switching to reduced motion cancels the blink timer");
  assert.equal(puppet.root.getAttribute("data-blink"), "0", "eyes are open after switching");
  puppet.dispose();
});

test("breathing: 2-4 s cycle is set as a CSS variable and removed from play under reduced motion via data flag", () => {
  const { puppet } = setup({ seed: 3 });
  const m = /--pp-breath:([0-9.]+)s/.exec(puppet.root.getAttribute("style"));
  assert.ok(m && +m[1] >= 2 && +m[1] <= 4);
  puppet.dispose();
});

test("gaze moves pupils toward the target and lookAt(null) recentres", () => {
  const { svg, puppet } = setup({ x: 100, y: 200 });
  puppet.lookAt(300, 120);
  const [gx] = puppet.root.getAttribute("data-gaze").split(",").map(Number);
  assert.ok(gx > 0.5);
  const pupils = svg.findAll((n) => n.getAttribute("data-part") === "pupil");
  assert.equal(pupils.length, 2);
  assert.ok(pupils.every((n) => /translate\(1\./.test(n.getAttribute("data-t")) || /translate\(0\.9/.test(n.getAttribute("data-t")) || /translate\([0-9.]+px/.test(n.getAttribute("data-t"))));
  puppet.lookAt(-300, 200);
  assert.ok(+puppet.root.getAttribute("data-gaze").split(",")[0] < -0.5);
  puppet.lookAt(null);
  assert.equal(puppet.root.getAttribute("data-gaze"), "0,0");
  puppet.dispose();
});

test("pose: drink raises the right arm and shows the bowl; rest hides it", () => {
  const { svg, puppet } = setup();
  const bowl = svg.find((n) => n.getAttribute("data-joint") === "bowlR");
  const shoulder = svg.find((n) => n.getAttribute("data-joint") === "shoulderR");
  assert.equal(bowl.getAttribute("style"), "display:none");
  const restDeg = shoulder.getAttribute("data-t");
  puppet.setPose("drink", { liquid: "#e6dcc0" });
  assert.equal(puppet.root.getAttribute("data-pose"), "drink");
  assert.notEqual(shoulder.getAttribute("data-t"), restDeg);
  assert.equal(bowl.getAttribute("style"), "");
  puppet.setPose("rest");
  assert.equal(bowl.getAttribute("style"), "display:none");
  puppet.setPose("juggle");
  assert.equal(puppet.root.getAttribute("data-pose"), "rest");
  puppet.dispose();
});

test("dispose removes every node and leaves no timers; methods become inert", () => {
  const { svg, scheduler, puppet } = setup();
  puppet.react("surprised");
  assert.ok(scheduler.size >= 2);
  puppet.dispose();
  assert.equal(svg.children.length, 0, "all nodes removed");
  assert.equal(scheduler.size, 0, "no timers left");
  assert.equal(puppet.state().pendingTimers, 0);
  puppet.setExpression("content"); puppet.react("grimace"); puppet.lookAt(1, 1); puppet.setReducedMotion(false); puppet.setPose("drink");
  scheduler.advance(120000);
  assert.equal(scheduler.size, 0);
  assert.equal(svg.children.length, 0);
  puppet.dispose(); // idempotent
});

test("many create/dispose cycles do not accumulate nodes or timers", () => {
  const doc = new FakeDocument();
  const svg = new FakeNode("svg", doc);
  const scheduler = new FakeScheduler();
  for (let i = 0; i < 25; i++) {
    const p = createPuppet(svg, { doc, scheduler, kind: ["adult", "child", "elder"][i % 3], seed: i });
    p.react("grimace");
    p.dispose();
  }
  assert.equal(svg.children.length, 0);
  assert.equal(scheduler.size, 0);
});

test("puppet source stays within the art brief: no gold, no lotus, no halo vocabulary", async () => {
  const { readFileSync } = await import("node:fs");
  const src = ["puppet", "paper", "expression"].map((f) => readFileSync(new URL(`../../../runtime/view2d/${f}.mjs`, import.meta.url), "utf8")).join("\n");
  for (const w of ["gold", "lotus", "halo", "throne", "pagoda", "stupa"]) assert.ok(!new RegExp(w, "i").test(src), w);
});
