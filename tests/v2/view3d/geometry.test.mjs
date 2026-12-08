import test from "node:test";
import assert from "node:assert/strict";
import {
  lathe, cylinder, box, prism, merge, computeNormals, transform, bounds, assertGeometry,
  drumGeometry, potGeometry, raftGeometry, drumSlot, drumWrapY, DRUM_LIMITS, RAFT_LIMITS,
} from "../../../runtime/view3d/geometry.mjs";

const vcount = g => g.positions.length / 3;

function checkGeometry(g, label) {
  assertGeometry(g, label);
  const n = g.normals;
  for (let v = 0; v < n.length; v += 3) {
    const len = Math.hypot(n[v], n[v + 1], n[v + 2]);
    assert.ok(Math.abs(len - 1) < 1e-4, `${label}: normal ${v / 3} has length ${len}`);
  }
  for (const x of g.positions) assert.ok(Number.isFinite(x), `${label}: finite positions`);
  for (const x of g.uvs) assert.ok(x >= 0 && x <= 1, `${label}: uv in [0, 1]`);
  for (let k = 0; k < g.indices.length; k++) assert.ok(g.indices[k] < vcount(g), `${label}: index in range`);
}

// For every non-degenerate triangle the face normal must agree with its vertex normals:
// proves the CCW-outward winding the viewer's back-face culling depends on.
function checkWinding(g, label, minAgree = 0.98) {
  const p = g.positions, n = g.normals, I = g.indices;
  let tested = 0, agree = 0;
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3];
    const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], w = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const fl = Math.hypot(...f);
    if (fl < 1e-10) continue;
    const vn = [n[a] + n[b] + n[c], n[a + 1] + n[b + 1] + n[c + 1], n[a + 2] + n[b + 2] + n[c + 2]];
    tested++;
    if ((f[0] * vn[0] + f[1] * vn[1] + f[2] * vn[2]) > 0) agree++;
  }
  assert.ok(tested > 0, `${label}: has triangles`);
  assert.ok(agree / tested >= minAgree, `${label}: winding agrees with normals for ${agree}/${tested}`);
}

test("lathe: vertex and index counts", () => {
  const prof = [[0.2, 0], [0.4, 0.5], [0.3, 1]];
  const g = lathe(prof, 12);
  assert.equal(vcount(g), 3 * 13);
  assert.equal(g.indices.length, 2 * 12 * 6);
  assert.ok(g.indices instanceof Uint16Array);
  checkGeometry(g, "lathe"); checkWinding(g, "lathe", 1);
  // poles drop the degenerate triangle of each quad; a repeated point is a crease (no faces)
  const closed = lathe([[0, 0], [0.5, 0], [0.5, 0], [0.5, 1], [0.5, 1], [0, 1]], 8);
  assert.equal(vcount(closed), 6 * 9);
  assert.equal(closed.indices.length, 8 * 3 + 8 * 6 + 8 * 3);
  checkGeometry(closed, "closed lathe"); checkWinding(closed, "closed lathe", 1);
});

test("lathe: normals point outward on outer walls and up on the top cap", () => {
  const g = cylinder({ radius: 1, height: 2, segments: 16 });
  const p = g.positions, n = g.normals;
  for (let v = 0; v < p.length; v += 3) {
    const r = Math.hypot(p[v], p[v + 2]);
    if (Math.abs(p[v + 1] - 1) < 1e-6 && n[v + 1] > 0.5) assert.ok(n[v + 1] > 0.99, "top cap faces up");
    else if (Math.abs(r - 1) < 1e-6 && Math.abs(n[v + 1]) < 1e-6) assert.ok(n[v] * p[v] + n[v + 2] * p[v + 2] > 0.99, "wall faces out");
  }
  const b = bounds(g);
  assert.deepEqual(b.min.map(x => +x.toFixed(5)), [-1, -1, -1]);
  assert.deepEqual(b.max.map(x => +x.toFixed(5)), [1, 1, 1]);
  checkWinding(g, "cylinder", 1);
});

test("box / prism / merge / transform / computeNormals", () => {
  const b = box({ width: 2, height: 1, depth: 0.5 });
  assert.equal(vcount(b), 24); assert.equal(b.indices.length, 36);
  checkGeometry(b, "box"); checkWinding(b, "box", 1);
  const m = merge([b, b]);
  assert.equal(vcount(m), 48); assert.equal(m.indices.length, 72);
  assert.equal(m.indices[36], b.indices[0] + 24);
  checkGeometry(m, "merge");
  const t = transform(b, { scale: [1, 2, 1], rotate: [0.3, 1.1, -0.4], translate: [5, 0, 0] });
  checkGeometry(t, "transform"); checkWinding(t, "transform", 1);
  assert.ok(Math.abs(bounds(t).center[0] - 5) < 1e-5);
  const mirrored = transform(b, { scale: [-1, 1, 1] });
  checkWinding(mirrored, "mirrored transform keeps outward winding", 1);
  const smooth = computeNormals(lathe([[0.2, 0], [0.4, 0.5], [0.3, 1]], 10));
  checkGeometry(smooth, "computeNormals");
  checkWinding(smooth, "computeNormals", 1);
  const wedge = prism([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-0.2, -0.5, 1], [0.2, -0.5, 1], [0.2, 0.5, 1], [-0.2, 0.5, 1]]);
  checkGeometry(wedge, "wedge prism"); checkWinding(wedge, "wedge prism", 1);
});

test("deterministic: same input gives byte-identical output", () => {
  const eq = (a, b) => a.length === b.length && a.every((g, i) => g.name === b[i].name && g.material === b[i].material &&
    ["positions", "normals", "uvs", "indices"].every(k => Buffer.compare(Buffer.from(g.geometry[k].buffer), Buffer.from(b[i].geometry[k].buffer)) === 0));
  assert.ok(eq(drumGeometry({ cracks: 7, pegs: 4, hideWraps: 3 }), drumGeometry({ cracks: 7, pegs: 4, hideWraps: 3 })));
  assert.ok(eq(potGeometry({ shape: "cup" }), potGeometry({ shape: "cup" })));
  assert.ok(eq(raftGeometry(6), raftGeometry(6)));
  assert.deepEqual(drumSlot(5), drumSlot(5));
});

test("drumGeometry: groups follow cracks, pegs and hide wraps", () => {
  const base = drumGeometry();
  assert.deepEqual(base.map(g => g.name), ["body", "head", "rim"]);
  assert.deepEqual(base.map(g => g.material), ["wood", "hide", "cord"]);
  const names = o => drumGeometry(o).map(g => g.name);
  assert.equal(names({ pegs: 3 }).filter(n => n.startsWith("peg-")).length, 3);
  assert.equal(names({ pegs: 4 }).filter(n => n.startsWith("peg-")).length, 4);
  assert.equal(names({ hideWraps: 2 }).filter(n => n.startsWith("wrap-")).length, 2);
  assert.equal(names({ hideWraps: 5 }).filter(n => n.startsWith("wrap-")).length, 5);
  // peg k fills crack k: filled cracks are no longer drawn
  assert.deepEqual(names({ cracks: 4, pegs: 0 }).filter(n => n.startsWith("crack-")), ["crack-0", "crack-1", "crack-2", "crack-3"]);
  assert.deepEqual(names({ cracks: 4, pegs: 2 }).filter(n => n.startsWith("crack-")), ["crack-2", "crack-3"]);
  assert.equal(drumGeometry({ cracks: 3, pegs: 5, hideWraps: 1 }).length, 3 + 0 + 5 + 1);
  // adding a peg never moves the earlier ones (stable slots)
  const a = drumGeometry({ pegs: 2 }).find(g => g.name === "peg-1").geometry.positions;
  const b = drumGeometry({ pegs: 6 }).find(g => g.name === "peg-1").geometry.positions;
  assert.deepEqual(Array.from(a), Array.from(b));
  assert.equal(drumWrapY(0), 0);
  const full = drumGeometry({ cracks: DRUM_LIMITS.cracks, pegs: 20, hideWraps: DRUM_LIMITS.hideWraps });
  for (const g of full) { checkGeometry(g.geometry, g.name); checkWinding(g.geometry, g.name, 0.97); }
  // pegs stand proud of the shell (visible inserts)
  const shellR = bounds(drumGeometry()[0].geometry).max[0];
  const peg = full.find(g => g.name === "peg-0").geometry;
  let maxR = 0; for (let v = 0; v < peg.positions.length; v += 3) maxR = Math.max(maxR, Math.hypot(peg.positions[v], peg.positions[v + 2]));
  assert.ok(maxR > shellR - 0.05 && maxR < shellR + 0.08, "peg head near the shell surface");
});

test("potGeometry and raftGeometry", () => {
  for (const shape of ["pot", "cup", "bowl"]) {
    const g = potGeometry({ shape });
    assert.deepEqual(g.map(x => x.material), ["clay", "clay-band"]);
    for (const x of g) { checkGeometry(x.geometry, shape + ":" + x.name); checkWinding(x.geometry, shape + ":" + x.name, 0.97); }
    assert.ok(bounds(g).min[1] >= -1e-6, shape + " sits on y = 0");
  }
  const r3 = raftGeometry(3), r7 = raftGeometry(7);
  assert.equal(r3.filter(g => g.name.startsWith("bundle-")).length, 3);
  assert.equal(r7.filter(g => g.name.startsWith("bundle-")).length, 7);
  assert.ok(r3.some(g => g.name === "ties") && r3.some(g => g.name === "poles"));
  assert.ok(!raftGeometry(1).some(g => g.name === "poles"));
  for (const x of r7) { checkGeometry(x.geometry, "raft:" + x.name); checkWinding(x.geometry, "raft:" + x.name, 0.97); }
  const bb = bounds(r7);
  assert.ok(bb.max[0] - bb.min[0] > bb.max[1] - bb.min[1], "raft lies flat along X");
});

test("invalid input throws", () => {
  assert.throws(() => lathe([[0, 0]], 8), TypeError);
  assert.throws(() => lathe("nope", 8), TypeError);
  assert.throws(() => lathe([[0, 0], [-1, 1]], 8), RangeError);
  assert.throws(() => lathe([[0, 0], [1, NaN]], 8), RangeError);
  assert.throws(() => lathe([[0, 0], [1, 1]], 2), RangeError);
  assert.throws(() => lathe([[0, 0], [1, 1]], 3.5), RangeError);
  assert.throws(() => lathe([[1, 1], [1, 1]], 8), RangeError);
  assert.throws(() => cylinder({ radius: 0 }), RangeError);
  assert.throws(() => box({ width: -1 }), RangeError);
  assert.throws(() => box(null), TypeError);
  assert.throws(() => prism([[0, 0, 0]]), TypeError);
  assert.throws(() => merge([]), TypeError);
  assert.throws(() => merge([{ positions: [1, 2, 3] }]), TypeError);
  assert.throws(() => computeNormals({}), TypeError);
  assert.throws(() => transform(box(), { scale: 0 }), RangeError);
  const bad = box(); bad.indices[0] = 999;
  assert.throws(() => assertGeometry(bad), RangeError);
  assert.throws(() => drumGeometry({ pegs: -1 }), RangeError);
  assert.throws(() => drumGeometry({ pegs: 1.5 }), RangeError);
  assert.throws(() => drumGeometry({ cracks: DRUM_LIMITS.cracks + 1 }), RangeError);
  assert.throws(() => drumGeometry({ hideWraps: "2" }), RangeError);
  assert.throws(() => drumGeometry([]), TypeError);
  assert.throws(() => potGeometry({ shape: "vase" }), RangeError);
  assert.throws(() => raftGeometry(0), RangeError);
  assert.throws(() => raftGeometry(RAFT_LIMITS.bundles + 1), RangeError);
});
