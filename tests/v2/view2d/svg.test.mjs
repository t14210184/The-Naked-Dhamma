import test from "node:test";
import assert from "node:assert/strict";
import { SVG_NS, h, put, fmt } from "../../../runtime/view2d/svg.mjs";
import { FakeDocument, FakeNode } from "./fake-dom.mjs";

// FakeDocument.createElementNS ignores its namespace argument, so record it
// (and the raw values passed to setAttribute) locally instead.
class RecordingNode extends FakeNode {
  constructor(tag, doc) {
    super(tag, doc);
    this.rawAttrs = new Map();
  }
  setAttribute(name, value) {
    this.rawAttrs.set(name, value);
    super.setAttribute(name, value);
  }
}

class RecordingDocument {
  constructor() {
    this.calls = [];
  }
  createElementNS(ns, tag) {
    this.calls.push([ns, tag]);
    return new RecordingNode(tag, this);
  }
}

test("h creates the element via createElementNS with SVG_NS", () => {
  const doc = new RecordingDocument();
  const node = h(doc, "circle", { cx: 1 });
  assert.equal(SVG_NS, "http://www.w3.org/2000/svg");
  assert.deepEqual(doc.calls, [[SVG_NS, "circle"]]);
  assert.deepEqual(doc.calls, [["http://www.w3.org/2000/svg", "circle"]]);
  assert.equal(node.tagName, "circle");
  assert.equal(node.children.length, 0);
});

test("h stringifies attribute values", () => {
  const doc = new RecordingDocument();
  const node = h(doc, "rect", { x: 5, y: -2.5, label: "hi" });
  assert.equal(node.rawAttrs.get("x"), "5");
  assert.equal(typeof node.rawAttrs.get("x"), "string");
  assert.equal(node.rawAttrs.get("y"), "-2.5");
  assert.equal(typeof node.rawAttrs.get("y"), "string");
  assert.equal(node.rawAttrs.get("label"), "hi");
  assert.equal(node.getAttribute("x"), "5");
  assert.equal(node.getAttribute("y"), "-2.5");
});

test("h skips null, undefined and false attributes but keeps 0 and empty string", () => {
  const doc = new RecordingDocument();
  const node = h(doc, "rect", {
    missingNull: null,
    missingUndef: undefined,
    missingFalse: false,
    zero: 0,
    empty: "",
    present: "x",
  });
  for (const name of ["missingNull", "missingUndef", "missingFalse"]) {
    assert.equal(node.attrs.has(name), false, name);
    assert.equal(node.rawAttrs.has(name), false, name);
    assert.equal(node.getAttribute(name), null, name);
  }
  assert.equal(node.attrs.has("zero"), true);
  assert.equal(node.rawAttrs.get("zero"), "0");
  assert.equal(typeof node.rawAttrs.get("zero"), "string");
  assert.equal(node.getAttribute("zero"), "0");
  assert.equal(node.attrs.has("empty"), true);
  assert.equal(node.rawAttrs.get("empty"), "");
  assert.equal(typeof node.rawAttrs.get("empty"), "string");
  assert.equal(node.getAttribute("empty"), "");
  assert.equal(node.getAttribute("present"), "x");
});

test("h appends children in order, flattens nested arrays, and skips falsy children", () => {
  const doc = new RecordingDocument();
  const childDoc = new FakeDocument();
  const a = childDoc.createElementNS(SVG_NS, "a");
  const b = childDoc.createElementNS(SVG_NS, "b");
  const c = childDoc.createElementNS(SVG_NS, "c");
  const d = childDoc.createElementNS(SVG_NS, "d");
  const node = h(doc, "g", null, a, null, [b, c], undefined, false, d);
  assert.equal(node.children.length, 4);
  assert.equal(node.children[0], a);
  assert.equal(node.children[1], b);
  assert.equal(node.children[2], c);
  assert.equal(node.children[3], d);
  for (const child of [a, b, c, d]) assert.equal(child.parentNode, node);

  const e = childDoc.createElementNS(SVG_NS, "e");
  const f = childDoc.createElementNS(SVG_NS, "f");
  const plain = h(doc, "g", {}, e, f);
  assert.equal(plain.children.length, 2);
  assert.equal(plain.children[0], e);
  assert.equal(plain.children[1], f);
});

test("put sets data-t and the CSS transform when style.setProperty exists, without a transform attribute", () => {
  const doc = new FakeDocument();
  const node = doc.createElementNS(SVG_NS, "g");
  const calls = [];
  const original = node.style.setProperty;
  node.style.setProperty = (k, v) => {
    calls.push([k, v]);
    original(k, v);
  };
  const transform = "translate(10 20) scale(2)";
  put(node, transform);
  assert.equal(node.getAttribute("data-t"), transform);
  assert.deepEqual(calls, [["transform", transform]]);
  assert.equal(node.style.props.transform, transform);
  assert.equal(node.getAttribute("transform"), null);
  assert.equal(node.attrs.has("transform"), false);
});

test("put falls back to the transform attribute when there is no usable style", () => {
  const doc = new FakeDocument();
  const transform = "rotate(45)";

  const noStyle = doc.createElementNS(SVG_NS, "g");
  noStyle.style = undefined;
  put(noStyle, transform);
  assert.equal(noStyle.getAttribute("data-t"), transform);
  assert.equal(noStyle.getAttribute("transform"), transform);
  assert.equal(noStyle.attrs.has("transform"), true);

  const bareStyle = doc.createElementNS(SVG_NS, "g");
  bareStyle.style = {};
  put(bareStyle, transform);
  assert.equal(bareStyle.getAttribute("data-t"), transform);
  assert.equal(bareStyle.getAttribute("transform"), transform);
  assert.equal(bareStyle.attrs.has("transform"), true);
  assert.deepEqual(bareStyle.style, {});

  const nonFunctionStyle = doc.createElementNS(SVG_NS, "g");
  nonFunctionStyle.style = { setProperty: "nope" };
  put(nonFunctionStyle, transform);
  assert.equal(nonFunctionStyle.getAttribute("data-t"), transform);
  assert.equal(nonFunctionStyle.getAttribute("transform"), transform);
});

test("fmt rounds to at most two decimals and returns a string", () => {
  const cases = [
    [1, "1"],
    [2.5, "2.5"],
    [1 / 3, "0.33"],
    [-1.239, "-1.24"],
    [10, "10"],
    [0, "0"],
  ];
  for (const [input, expected] of cases) {
    assert.equal(typeof fmt(input), "string", `fmt(${input})`);
    assert.equal(fmt(input), expected, `fmt(${input})`);
    assert.match(fmt(input), /^-?\d+(\.\d{1,2})?$/, `fmt(${input})`);
  }
  const approx = fmt(1.005);
  assert.equal(typeof approx, "string");
  assert.match(approx, /^-?\d+(\.\d{1,2})?$/);
});
