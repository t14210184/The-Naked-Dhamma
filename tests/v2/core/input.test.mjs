import test from "node:test";
import assert from "node:assert/strict";
import { bindAction, pressFeedback, setPressed } from "../../../runtime/core/input.mjs";

// Tiny local fakes: no DOM is available under node:test.
// The fake scope records every listener/cleanup passed to on()/add().
// Fake elements keep their own listener lists so dispatch(type, event)
// fires exactly the handlers registered for that element and type.
// setAttribute stores the value verbatim (no coercion), so a test can
// distinguish the string "true" from the boolean true.

function makeElement(tagName = "BUTTON") {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  return {
    tagName,
    disabled: false,
    classList: {
      add(cls) { classes.add(cls); },
      remove(cls) { classes.delete(cls); },
      contains(cls) { return classes.has(cls); },
    },
    getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
    setAttribute(name, value) { attrs.set(name, value); },
    dispatch(type, event) {
      const fns = listeners.get(type);
      if (!fns) return;
      for (const fn of [...fns]) fn(event);
    },
    _add(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    _remove(type, fn) {
      const fns = listeners.get(type);
      if (!fns) return;
      const i = fns.indexOf(fn);
      if (i >= 0) fns.splice(i, 1);
    },
  };
}

function makeScope() {
  const listeners = [];
  const cleanups = [];
  return {
    listeners,
    cleanups,
    on(el, type, fn) {
      const entry = { el, type, fn };
      listeners.push(entry);
      el._add(type, fn);
      let live = true;
      const off = () => {
        if (!live) return;
        live = false;
        el._remove(type, fn);
        const i = listeners.indexOf(entry);
        if (i >= 0) listeners.splice(i, 1);
      };
      return off;
    },
    add(fn) {
      cleanups.push(fn);
    },
  };
}

function keyEvent(key, repeat) {
  let prevented = 0;
  return {
    key,
    repeat,
    preventDefault() { prevented++; },
    get preventedCount() { return prevented; },
  };
}

function setupBindAction() {
  const scope = makeScope();
  const button = makeElement("BUTTON");
  const received = [];
  bindAction(scope, button, (e) => { received.push(e); });
  return { scope, button, received };
}

test("bindAction throws for null and for a non-BUTTON element", () => {
  const scope = makeScope();
  const received = [];
  const fn = (e) => { received.push(e); };

  assert.throws(() => bindAction(scope, null, fn), /real <button>/);
  assert.equal(scope.listeners.length, 0, "no listener registered when bindAction throws for null");

  assert.throws(() => bindAction(scope, undefined, fn), /real <button>/);
  assert.equal(scope.listeners.length, 0, "no listener registered when bindAction throws for undefined");

  const div = makeElement("DIV");
  assert.equal(div.tagName, "DIV");
  assert.throws(() => bindAction(scope, div, fn), /real <button>/);
  assert.equal(scope.listeners.length, 0, "no listener registered when bindAction throws for DIV");

  div.dispatch("click", { type: "click" });
  div.dispatch("keydown", keyEvent("Enter", true));
  assert.equal(received.length, 0, "fn must not be callable through the rejected DIV");
});

test("bindAction blocks only auto-repeating Enter/Space keydown", () => {
  const cases = [
    ["Enter", true, 1],
    [" ", true, 1],
    ["Enter", false, 0],
    [" ", false, 0],
    ["a", true, 0],
    ["a", false, 0],
  ];
  for (const [key, repeat, expected] of cases) {
    const { button, received } = setupBindAction();
    const ev = keyEvent(key, repeat);
    button.dispatch("keydown", ev);
    assert.equal(
      ev.preventedCount,
      expected,
      `keydown key=${JSON.stringify(key)} repeat=${repeat}`,
    );
    assert.equal(received.length, 0, "keydown must not invoke the click action");
  }
});

test("bindAction registers exactly a keydown and a click listener on the button", () => {
  const { scope, button } = setupBindAction();
  assert.deepEqual(
    scope.listeners.map((l) => l.type).sort(),
    ["click", "keydown"],
  );
  assert.equal(scope.listeners.length, 2);
  for (const l of scope.listeners) assert.equal(l.el, button);
});

test("bindAction click invokes fn with the exact dispatched event", () => {
  const { button, received } = setupBindAction();
  assert.equal(button.getAttribute("aria-disabled"), null, "precondition: aria-disabled unset");
  assert.equal(button.disabled, false, "precondition: not disabled");

  const ev = { type: "click", marker: "first" };
  button.dispatch("click", ev);
  assert.equal(received.length, 1);
  assert.equal(received[0], ev, "fn receives exactly the dispatched event object");

  const ev2 = { type: "click", marker: "second" };
  button.dispatch("click", ev2);
  assert.equal(received.length, 2);
  assert.equal(received[1], ev2);
});

test("bindAction click is ignored while button.disabled is true, and works again when re-enabled", () => {
  const { button, received } = setupBindAction();

  button.disabled = true;
  button.dispatch("click", { type: "click", marker: "blocked" });
  assert.equal(received.length, 0, "disabled button must not call fn");

  button.disabled = false;
  const ev = { type: "click", marker: "allowed" };
  button.dispatch("click", ev);
  assert.equal(received.length, 1, "re-enabled button calls fn again");
  assert.equal(received[0], ev);
});

test('bindAction click is ignored when aria-disabled is "true"', () => {
  const { button, received } = setupBindAction();

  button.setAttribute("aria-disabled", "true");
  assert.equal(button.getAttribute("aria-disabled"), "true");
  button.dispatch("click", { type: "click" });
  assert.equal(received.length, 0, 'aria-disabled="true" must not call fn');

  button.setAttribute("aria-disabled", "false");
  const ev = { type: "click" };
  button.dispatch("click", ev);
  assert.equal(received.length, 1, "clearing aria-disabled to false allows fn again");
  assert.equal(received[0], ev);
});

test('bindAction click still calls fn when aria-disabled is "false"', () => {
  const { button, received } = setupBindAction();
  button.setAttribute("aria-disabled", "false");
  assert.equal(button.getAttribute("aria-disabled"), "false");
  assert.equal(button.disabled, false);

  const ev = { type: "click" };
  button.dispatch("click", ev);
  assert.equal(received.length, 1);
  assert.equal(received[0], ev);
});

test("pressFeedback adds is-pressed on pointerdown and each release event removes it", () => {
  for (const offType of ["pointerup", "pointercancel", "pointerleave", "blur"]) {
    const scope = makeScope();
    const el = makeElement("BUTTON");
    pressFeedback(scope, el);

    assert.deepEqual(
      scope.listeners.map((l) => l.type).sort(),
      ["blur", "pointercancel", "pointerdown", "pointerleave", "pointerup"],
      "pressFeedback registers pointerdown plus every release event",
    );
    assert.equal(el.classList.contains("is-pressed"), false, "no class before pointerdown");

    el.dispatch("pointerdown", { type: "pointerdown" });
    assert.equal(el.classList.contains("is-pressed"), true, `pointerdown adds the class (${offType} case)`);

    el.dispatch(offType, { type: offType });
    assert.equal(el.classList.contains("is-pressed"), false, `${offType} removes the class`);

    el.dispatch("pointerdown", { type: "pointerdown" });
    assert.equal(el.classList.contains("is-pressed"), true, `pointerdown adds again after ${offType}`);
  }
});

test("pressFeedback honours a custom target and a custom class name together", () => {
  const scope = makeScope();
  const el = makeElement("BUTTON");
  const target = makeElement("SPAN");
  pressFeedback(scope, el, target, "custom-pressed");

  assert.equal(target.classList.contains("custom-pressed"), false, "precondition: not pressed");

  el.dispatch("pointerdown", { type: "pointerdown" });
  assert.equal(target.classList.contains("custom-pressed"), true, "custom class added to custom target");
  assert.equal(target.classList.contains("is-pressed"), false, "default class is not used on the target");
  assert.equal(el.classList.contains("custom-pressed"), false, "source element does not get the custom class");
  assert.equal(el.classList.contains("is-pressed"), false, "source element does not get the default class");

  el.dispatch("pointerup", { type: "pointerup" });
  assert.equal(target.classList.contains("custom-pressed"), false, "custom class removed from custom target on pointerup");
});

test("pressFeedback honours a custom class name alone and a custom target alone", () => {
  // Custom class only: default target is the element itself.
  {
    const scope = makeScope();
    const el = makeElement("BUTTON");
    pressFeedback(scope, el, el, "held");
    el.dispatch("pointerdown", { type: "pointerdown" });
    assert.equal(el.classList.contains("held"), true);
    assert.equal(el.classList.contains("is-pressed"), false, "default class not used when a custom class is given");
    el.dispatch("pointerleave", { type: "pointerleave" });
    assert.equal(el.classList.contains("held"), false);
  }

  // Custom target only: default class is "is-pressed".
  {
    const scope = makeScope();
    const el = makeElement("BUTTON");
    const target = makeElement("SPAN");
    pressFeedback(scope, el, target);
    el.dispatch("pointerdown", { type: "pointerdown" });
    assert.equal(target.classList.contains("is-pressed"), true, "default class applied to custom target");
    assert.equal(el.classList.contains("is-pressed"), false, "source element untouched");
    el.dispatch("blur", { type: "blur" });
    assert.equal(target.classList.contains("is-pressed"), false, "blur removes the class from the custom target");
  }
});

test("pressFeedback cleanup registered via scope.add removes the class when invoked", () => {
  const scope = makeScope();
  const el = makeElement("BUTTON");
  pressFeedback(scope, el);

  assert.equal(scope.cleanups.length, 1, "exactly one cleanup is registered via scope.add");
  assert.equal(typeof scope.cleanups[0], "function");

  el.dispatch("pointerdown", { type: "pointerdown" });
  assert.equal(el.classList.contains("is-pressed"), true, "precondition: class present before cleanup");

  scope.cleanups[0]();
  assert.equal(el.classList.contains("is-pressed"), false, "invoking the scope.add cleanup removes the class");
});

test("pressFeedback scope.add cleanup removes a custom class from a custom target", () => {
  const scope = makeScope();
  const el = makeElement("BUTTON");
  const target = makeElement("SPAN");
  pressFeedback(scope, el, target, "custom-pressed");

  assert.equal(scope.cleanups.length, 1);
  el.dispatch("pointerdown", { type: "pointerdown" });
  assert.equal(target.classList.contains("custom-pressed"), true, "precondition: custom class present");

  scope.cleanups[scope.cleanups.length - 1]();
  assert.equal(target.classList.contains("custom-pressed"), false, "cleanup removes the custom class from the custom target");
});

test('setPressed sets aria-pressed to the strings "true"/"false" by truthiness', () => {
  const cases = [
    [1, "true"],
    ["x", "true"],
    [true, "true"],
    [0, "false"],
    ["", "false"],
    [null, "false"],
    [undefined, "false"],
    [false, "false"],
  ];
  for (const [input, expected] of cases) {
    const button = makeElement("BUTTON");
    assert.equal(button.getAttribute("aria-pressed"), null, "precondition: aria-pressed unset");
    setPressed(button, input);
    const actual = button.getAttribute("aria-pressed");
    assert.equal(typeof actual, "string", `aria-pressed must be a string for input ${String(input)}`);
    assert.equal(actual, expected, `input ${String(input)} should give ${JSON.stringify(expected)}`);
  }
});

test("setPressed flips aria-pressed on the same button", () => {
  const button = makeElement("BUTTON");

  setPressed(button, 1);
  assert.equal(button.getAttribute("aria-pressed"), "true");

  setPressed(button, 0);
  assert.equal(button.getAttribute("aria-pressed"), "false");

  setPressed(button, "x");
  assert.equal(button.getAttribute("aria-pressed"), "true");

  setPressed(button, null);
  assert.equal(button.getAttribute("aria-pressed"), "false");

  setPressed(button, undefined);
  assert.equal(button.getAttribute("aria-pressed"), "false");

  setPressed(button, "");
  assert.equal(button.getAttribute("aria-pressed"), "false");
});

test("bindAction returns the click unbinder: calling it stops further actions", () => {
  const scope = makeScope();
  const button = makeElement("BUTTON");
  let calls = 0;
  const off = bindAction(scope, button, () => { calls++; });
  assert.equal(typeof off, "function");
  button.dispatch("click", {});
  off();
  button.dispatch("click", {});
  assert.equal(calls, 1);
});
