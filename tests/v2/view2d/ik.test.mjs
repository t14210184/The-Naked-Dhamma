import test from "node:test";
import assert from "node:assert/strict";
import { handPosition, solveArm } from "../../../runtime/view2d/ik.mjs";

test("solveArm: forward kinematics of the solution reaches reachable targets", () => {
  for (const [tx, ty] of [[-20, -18], [10, 30], [0, 50], [-30, 5], [25, -10], [0, -20]]) {
    for (const outward of [1, -1]) {
      const s = solveArm(29, 27, tx, ty, outward);
      assert.equal(s.reached, true, `${tx},${ty}`);
      const hand = handPosition(29, 27, s.upper, s.elbow);
      assert.ok(Math.hypot(hand.x - tx, hand.y - ty) < 0.01, `${tx},${ty} -> ${hand.x},${hand.y}`);
    }
  }
});

test("solveArm: hanging straight down is 0/0 and out-of-reach targets clamp", () => {
  const s = solveArm(30, 28, 0, 57.98, 1);
  assert.ok(Math.abs(s.upper) < 4 && Math.abs(s.elbow) < 8);
  const far = solveArm(30, 28, 0, 500, 1);
  assert.equal(far.reached, false);
  assert.ok(Number.isFinite(far.upper) && Number.isFinite(far.elbow));
});

test("outward flag picks the elbow on the requested side", () => {
  const a = solveArm(29, 27, 0, 40, 1);
  const b = solveArm(29, 27, 0, 40, -1);
  assert.ok(a.elbowPoint.x > b.elbowPoint.x);
});
