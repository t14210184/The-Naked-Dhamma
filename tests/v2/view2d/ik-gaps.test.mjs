import test from "node:test";
import assert from "node:assert/strict";
import { handPosition, solveArm } from "../../../runtime/view2d/ik.mjs";

function near(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) < 1e-3,
    `${label}: expected ${expected} +/- 1e-3, got ${actual}`,
  );
}

test("solveArm: 0.01 reach margin makes exactly l1+l2 unreached but 19.985 reached", () => {
  assert.equal(solveArm(10, 10, 0, 20).reached, false);
  assert.equal(solveArm(10, 10, 0, 19.985).reached, true);
});

test("solveArm: target at l1+l2 clamps to the same solution as l1+l2-0.01", () => {
  const atLimit = solveArm(10, 10, 0, 20);
  const clamped = solveArm(10, 10, 0, 19.99);
  near(atLimit.upper, clamped.upper, "upper");
  near(atLimit.elbow, clamped.elbow, "elbow");
  near(atLimit.elbowPoint.x, clamped.elbowPoint.x, "elbowPoint.x");
  near(atLimit.elbowPoint.y, clamped.elbowPoint.y, "elbowPoint.y");
});

test("solveArm: 1.6-weighted elbow choice picks (-3.9282, 9.1962) for (6, 8) with outward 1", () => {
  const s = solveArm(10, 10, 6, 8, 1);
  assert.equal(s.reached, true);
  near(s.elbowPoint.x, -3.9282, "elbowPoint.x");
  near(s.elbowPoint.y, 9.1962, "elbowPoint.y");
  near(s.upper, 23.1301, "upper");
  near(s.elbow, -120, "elbow");
});

test("solveArm: (6, 8) gives the same 1.6-weighted result with outward -1", () => {
  const s = solveArm(10, 10, 6, 8, -1);
  const outwardPlus = solveArm(10, 10, 6, 8, 1);
  assert.equal(s.reached, true);
  near(s.elbowPoint.x, -3.9282, "elbowPoint.x");
  near(s.elbowPoint.y, 9.1962, "elbowPoint.y");
  near(s.upper, 23.1301, "upper");
  near(s.elbow, -120, "elbow");
  near(s.upper, outwardPlus.upper, "upper vs outward 1");
  near(s.elbow, outwardPlus.elbow, "elbow vs outward 1");
  near(s.elbowPoint.x, outwardPlus.elbowPoint.x, "elbowPoint.x vs outward 1");
  near(s.elbowPoint.y, outwardPlus.elbowPoint.y, "elbowPoint.y vs outward 1");
});

test("solveArm: (-6, -8) with outward 1 picks elbow (-9.9282, 1.1962)", () => {
  const s = solveArm(10, 10, -6, -8, 1);
  assert.equal(s.reached, true);
  near(s.elbowPoint.x, -9.9282, "elbowPoint.x");
  near(s.elbowPoint.y, 1.1962, "elbowPoint.y");
  near(s.upper, 83.1301, "upper");
  near(s.elbow, 120, "elbow");
});

test("handPosition: solutions for cases (b) and (c) return the target within 1e-3", () => {
  const cases = [
    [6, 8, 1],
    [6, 8, -1],
    [-6, -8, 1],
  ];
  for (const [tx, ty, outward] of cases) {
    const s = solveArm(10, 10, tx, ty, outward);
    const hand = handPosition(10, 10, s.upper, s.elbow);
    near(hand.x, tx, `hand.x for (${tx}, ${ty}) outward=${outward}`);
    near(hand.y, ty, `hand.y for (${tx}, ${ty}) outward=${outward}`);
  }
});
