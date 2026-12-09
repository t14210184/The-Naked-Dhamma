import test from "node:test";
import assert from "node:assert/strict";
import { createComfort, KEYS } from "../../../runtime/core/comfort.mjs";

// Minimal fake document: classList (add/remove/contains/toggle) + attributes only.
// Copied in shape from tests/v2/core/comfort-detail.test.mjs.
function fakeDoc() {
  const classes = new Set();
  const attrs = new Map();
  return {
    documentElement: {
      classList: {
        add(name) { classes.add(name); },
        remove(name) { classes.delete(name); },
        contains(name) { return classes.has(name); },
        toggle(name, force) {
          if (force === undefined) {
            if (classes.has(name)) classes.delete(name);
            else classes.add(name);
          } else if (force) {
            classes.add(name);
          } else {
            classes.delete(name);
          }
          return classes.has(name);
        },
      },
      getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
      setAttribute(name, value) { attrs.set(name, String(value)); },
    },
  };
}

function memStorage(initial = {}) {
  const mem = { ...initial };
  return {
    mem,
    storage: {
      get(k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
      set(k, v) { mem[k] = v; },
    },
  };
}

test("a. setComfort notify uses a snapshot: subscriber added mid-notify runs only on the next notify", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });

  let aCalls = 0;
  let bCalls = 0;
  const aSeen = [];
  const bSeen = [];
  let subscribedB = false;

  const b = (api) => { bCalls++; bSeen.push(api); };
  const a = (api) => {
    aCalls++;
    aSeen.push(api);
    if (!subscribedB) {
      subscribedB = true;
      c.subscribe(b);
    }
  };
  c.subscribe(a);

  assert.equal(aCalls, 0);
  assert.equal(bCalls, 0);
  assert.equal(subscribedB, false);

  c.setComfort(true);
  assert.equal(c.on, true);
  assert.equal(doc.documentElement.classList.contains("comfort"), true);
  assert.equal(mem[KEYS.comfort], "1");
  // B really was subscribed during A's run in this notification...
  assert.equal(subscribedB, true);
  // ...but the snapshot taken before A ran did not include B.
  assert.equal(aCalls, 1);
  assert.equal(bCalls, 0);
  assert.equal(aSeen.length, 1);
  assert.equal(aSeen[0], c);
  assert.equal(bSeen.length, 0);

  c.setComfort(false);
  assert.equal(c.on, false);
  assert.equal(doc.documentElement.classList.contains("comfort"), false);
  assert.equal(mem[KEYS.comfort], "0");
  assert.equal(aCalls, 2);
  assert.equal(bCalls, 1);
  assert.equal(aSeen.length, 2);
  assert.equal(aSeen[1], c);
  assert.equal(bSeen.length, 1);
  assert.equal(bSeen[0], c);
});

test("b. setTheme notify uses a snapshot: subscriber added mid-notify runs only on the next setTheme", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });

  let firstCalls = 0;
  let secondCalls = 0;
  const firstSeen = [];
  const secondSeen = [];
  let subscribedSecond = false;

  const second = (api) => { secondCalls++; secondSeen.push(api); };
  const first = (api) => {
    firstCalls++;
    firstSeen.push(api);
    if (!subscribedSecond) {
      subscribedSecond = true;
      c.subscribe(second);
    }
  };
  c.subscribe(first);

  assert.equal(firstCalls, 0);
  assert.equal(secondCalls, 0);
  assert.equal(subscribedSecond, false);

  c.setTheme("dark");
  assert.equal(c.theme, "dark");
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(mem[KEYS.theme], "dark");
  // Second really was subscribed during first's run in this notification...
  assert.equal(subscribedSecond, true);
  // ...but the snapshot taken before first ran did not include second.
  assert.equal(firstCalls, 1);
  assert.equal(secondCalls, 0);
  assert.equal(firstSeen.length, 1);
  assert.equal(firstSeen[0], c);
  assert.equal(secondSeen.length, 0);

  c.setTheme("light");
  assert.equal(c.theme, "light");
  assert.equal(doc.documentElement.getAttribute("data-theme"), "light");
  assert.equal(mem[KEYS.theme], "light");
  assert.equal(firstCalls, 2);
  assert.equal(secondCalls, 1);
  assert.equal(firstSeen.length, 2);
  assert.equal(firstSeen[1], c);
  assert.equal(secondSeen.length, 1);
  assert.equal(secondSeen[0], c);
});

test("c. a subscriber unsubscribing itself mid-notify does not stop later subscribers in that notify", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });

  let xCalls = 0;
  let yCalls = 0;
  const xSeen = [];
  const ySeen = [];

  let unsubscribeX;
  const x = (api) => {
    xCalls++;
    xSeen.push(api);
    unsubscribeX();
  };
  const y = (api) => { yCalls++; ySeen.push(api); };

  unsubscribeX = c.subscribe(x);
  c.subscribe(y);

  assert.equal(xCalls, 0);
  assert.equal(yCalls, 0);

  c.setComfort(true);
  assert.equal(c.on, true);
  assert.equal(mem[KEYS.comfort], "1");
  // X unsubscribed itself during its run, yet Y (subscribed after X) still ran.
  assert.equal(xCalls, 1);
  assert.equal(yCalls, 1);
  assert.equal(xSeen.length, 1);
  assert.equal(xSeen[0], c);
  assert.equal(ySeen.length, 1);
  assert.equal(ySeen[0], c);

  c.setComfort(false);
  assert.equal(c.on, false);
  assert.equal(mem[KEYS.comfort], "0");
  // X is gone for the next notification; Y runs again.
  assert.equal(xCalls, 1);
  assert.equal(yCalls, 2);
  assert.equal(xSeen.length, 1);
  assert.equal(ySeen.length, 2);
  assert.equal(ySeen[1], c);
});
