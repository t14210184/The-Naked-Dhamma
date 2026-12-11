// Two-link arm solver (pure). Angles are CSS/SVG clockwise degrees applied to a limb that
// hangs straight down (+y) at 0deg: a limb at angle a points along (-sin a, cos a).
const RAD = Math.PI / 180;
const norm = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const toAngle = (vx, vy) => Math.atan2(-vx, vy) / RAD; // inverse of (-sin a, cos a)

// Reach target (tx,ty) relative to the shoulder with limbs of length l1 and l2.
// outward = +1 prefers the elbow on the +x side, -1 on the -x side.
export function solveArm(l1, l2, tx, ty, outward = 1) {
  const minD = Math.abs(l1 - l2) + 0.01;
  const maxD = l1 + l2 - 0.01;
  const raw = Math.hypot(tx, ty);
  const d = Math.min(maxD, Math.max(minD, raw));
  const k = raw < 1e-9 ? 0 : d / raw;
  const x = tx * k, y = ty * k;
  const base = Math.atan2(y, x);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  let best = null;
  for (const dir of [base + a, base - a]) {
    const ex = Math.cos(dir) * l1, ey = Math.sin(dir) * l1;
    const score = outward * ex + 1.6 * ey; // elbows hang low and out, not raised
    if (!best || score > best.score) best = { dir, ex, ey, score };
  }
  const upper = toAngle(Math.cos(best.dir), Math.sin(best.dir));
  const lower = toAngle(x - best.ex, y - best.ey);
  return { upper: norm(upper), elbow: norm(lower - upper), elbowPoint: { x: best.ex, y: best.ey }, reached: raw <= maxD && raw >= minD };
}

// Forward kinematics, used by tests and to place props: hand position from the angles.
export function handPosition(l1, l2, upper, elbow) {
  const u = upper * RAD, t = (upper + elbow) * RAD;
  return { x: -Math.sin(u) * l1 - Math.sin(t) * l2, y: Math.cos(u) * l1 + Math.cos(t) * l2 };
}
