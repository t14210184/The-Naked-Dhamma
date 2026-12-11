import test from "node:test";
import assert from "node:assert/strict";
import { EXPRESSIONS, FACE, MOUTHS, REACT_BODY, faceReduce, gazeVector, initialFace, shown } from "../../../runtime/view2d/expression.mjs";

test("the five required expressions exist and each has face data and a known mouth", () => {
  assert.deepEqual([...EXPRESSIONS], ["neutral", "curious", "surprised", "grimace", "content"]);
  for (const e of EXPRESSIONS) {
    assert.ok(FACE[e], e);
    assert.ok(MOUTHS.includes(FACE[e].mouth), e);
    assert.equal(typeof REACT_BODY[e], "string");
  }
  assert.equal(new Set(EXPRESSIONS.map((e) => FACE[e].mouth)).size, 5, "each expression has its own mouth piece");
});

test("SET changes base and clears a running reaction; same value is the same object", () => {
  const f0 = initialFace();
  const f1 = faceReduce(f0, { type: "SET", name: "content" });
  assert.equal(shown(f1), "content");
  assert.equal(faceReduce(f1, { type: "SET", name: "content" }), f1);
  const f2 = faceReduce(f1, { type: "REACT", name: "surprised" });
  assert.equal(shown(f2), "surprised");
  assert.equal(f2.base, "content");
  const f3 = faceReduce(f2, { type: "SET", name: "grimace" });
  assert.equal(f3.reaction, null);
  assert.equal(shown(f3), "grimace");
});

test("REACT is a one-shot that returns to the prior base state", () => {
  let f = faceReduce(initialFace(), { type: "SET", name: "curious" });
  f = faceReduce(f, { type: "REACT", name: "grimace" });
  assert.equal(shown(f), "grimace");
  f = faceReduce(f, { type: "REACT_END" });
  assert.equal(shown(f), "curious");
  assert.equal(faceReduce(f, { type: "REACT_END" }), f, "ending nothing is a no-op");
});

test("invalid events and names return the same object", () => {
  const f = initialFace();
  assert.equal(faceReduce(f, { type: "SET", name: "furious" }), f);
  assert.equal(faceReduce(f, { type: "REACT", name: "" }), f);
  assert.equal(faceReduce(f, { type: "NOPE" }), f);
  assert.equal(faceReduce(f, null), f);
  assert.equal(faceReduce(f, { type: "BLINK", on: false }), f);
});

test("BLINK toggles independently of the expression", () => {
  let f = faceReduce(initialFace(), { type: "SET", name: "content" });
  f = faceReduce(f, { type: "BLINK", on: true });
  assert.equal(f.blinking, true);
  assert.equal(shown(f), "content");
  assert.equal(faceReduce(f, { type: "BLINK", on: true }), f);
});

test("every transition is pure: input objects are frozen and never mutated", () => {
  const f = initialFace();
  assert.ok(Object.isFrozen(f));
  const snapshot = JSON.stringify(f);
  for (const name of EXPRESSIONS) { faceReduce(f, { type: "SET", name }); faceReduce(f, { type: "REACT", name }); }
  assert.equal(JSON.stringify(f), snapshot);
});

test("gazeVector: zero at the point, clamps to unit length, closer targets turn less", () => {
  assert.deepEqual(gazeVector(10, 10, 10, 10), { x: 0, y: 0 });
  const far = gazeVector(0, 0, 300, 0);
  assert.equal(far.x, 1); assert.equal(far.y, 0);
  const near = gazeVector(0, 0, 15, 0);
  assert.ok(near.x > 0 && near.x < 1);
  const diag = gazeVector(0, 0, 1000, 1000);
  assert.ok(Math.hypot(diag.x, diag.y) <= 1.0000001);
  assert.deepEqual(gazeVector(0, 0, NaN, 3), { x: 0, y: 0 });
});
