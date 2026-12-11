import test from "node:test";
import assert from "node:assert/strict";
import { createComfort, KEYS } from "../../../runtime/core/comfort.mjs";

// Minimal fake document: classList (add/remove/contains/toggle) + attributes only.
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

function winWithMedia(matchesFor) {
  return {
    matchMedia(query) { return { matches: matchesFor(query) }; },
  };
}

test("a. throwing localStorage: creation, setComfort and setTheme still work", () => {
  const doc = fakeDoc();
  const win = {
    localStorage: {
      getItem() { throw new Error("denied"); },
      setItem() { throw new Error("quota"); },
    },
  };
  let c;
  assert.doesNotThrow(() => { c = createComfort({ doc, win }); });
  assert.equal(c.on, false);
  assert.equal(doc.documentElement.classList.contains("comfort"), false);
  assert.equal(doc.documentElement.getAttribute("data-theme"), null);
  assert.doesNotThrow(() => c.setComfort(true));
  assert.equal(c.on, true);
  assert.equal(doc.documentElement.classList.contains("comfort"), true);
  assert.doesNotThrow(() => c.setTheme("dark"));
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(c.theme, "dark");
});

test("b. without matchMedia: reducedMotion follows comfort, theme falls back to light", () => {
  const { storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  assert.equal(c.on, false);
  assert.equal(c.reducedMotion, false);
  assert.equal(doc.documentElement.getAttribute("data-theme"), null);
  assert.equal(c.theme, "light");
  c.setComfort(true);
  assert.equal(c.on, true);
  assert.equal(c.reducedMotion, true);
  assert.equal(c.theme, "light");
  c.setComfort(false);
  assert.equal(c.on, false);
  assert.equal(c.reducedMotion, false);
});

test("c. matchMedia: dark colour scheme and reduced-motion queries drive fallbacks", () => {
  const darkMem = memStorage();
  const darkWin = winWithMedia((q) => q === "(prefers-color-scheme: dark)");
  const darkDoc = fakeDoc();
  const cd = createComfort({ doc: darkDoc, win: darkWin, storage: darkMem.storage });
  assert.equal(cd.on, false);
  assert.equal(darkDoc.documentElement.getAttribute("data-theme"), null);
  assert.equal(cd.theme, "dark");
  assert.equal(cd.reducedMotion, false);
  cd.setTheme("light");
  assert.equal(darkDoc.documentElement.getAttribute("data-theme"), "light");
  assert.equal(cd.theme, "light", "explicit attribute wins over dark colour scheme");

  const motionWin = winWithMedia((q) => q === "(prefers-reduced-motion: reduce)");
  const motionDoc = fakeDoc();
  const cm = createComfort({ doc: motionDoc, win: motionWin, storage: memStorage().storage });
  assert.equal(cm.on, false);
  assert.equal(cm.reducedMotion, true);
  assert.equal(motionDoc.documentElement.getAttribute("data-theme"), null);
  assert.equal(cm.theme, "light");
});

test("d. invalid stored theme is not applied and stored comfort 0 adds no class", () => {
  const bad = memStorage({ [KEYS.theme]: "blue", [KEYS.comfort]: "0" });
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage: bad.storage });
  assert.equal(doc.documentElement.getAttribute("data-theme"), null);
  assert.equal(doc.documentElement.classList.contains("comfort"), false);
  assert.equal(c.on, false);
  assert.equal(c.theme, "light");
  assert.equal(bad.mem[KEYS.theme], "blue");
  assert.equal(bad.mem[KEYS.comfort], "0");

  // Positive control on the same wiring: valid stored values do apply on load.
  const good = memStorage({ [KEYS.theme]: "dark", [KEYS.comfort]: "1" });
  const goodDoc = fakeDoc();
  const control = createComfort({ doc: goodDoc, win: {}, storage: good.storage });
  assert.equal(goodDoc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(goodDoc.documentElement.classList.contains("comfort"), true);
  assert.equal(control.on, true);
  assert.equal(control.theme, "dark");
});

test("e. setTheme with an invalid value changes nothing at all", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  const seen = [];
  c.subscribe((api) => { seen.push(api); });
  c.setTheme("blue");
  assert.equal(doc.documentElement.getAttribute("data-theme"), null);
  assert.equal(c.theme, "light");
  assert.deepEqual(mem, {});
  assert.equal(seen.length, 0);
  // Positive control: a valid theme on the same wiring does apply, write and notify.
  c.setTheme("dark");
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(mem[KEYS.theme], "dark");
  assert.equal(seen.length, 1);
  assert.equal(seen[0], c);
});

test("f. setComfort(false) writes 0, removes class; subscribers get api once per call", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  const seen = [];
  c.subscribe((api) => { seen.push(api); });

  c.setComfort(true);
  assert.equal(c.on, true);
  assert.equal(doc.documentElement.classList.contains("comfort"), true);
  assert.equal(mem[KEYS.comfort], "1");
  assert.equal(seen.length, 1);
  assert.equal(seen[0], c);

  c.setComfort(false);
  assert.equal(c.on, false);
  assert.equal(doc.documentElement.classList.contains("comfort"), false);
  assert.equal(mem[KEYS.comfort], "0");
  assert.equal(seen.length, 2);
  assert.equal(seen[1], c);

  c.setTheme("dark");
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(mem[KEYS.theme], "dark");
  assert.equal(seen.length, 3);
  assert.equal(seen[2], c);
});

test("g. a throwing subscriber does not stop later ones; unsubscribe works", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  let badCalls = 0;
  const seen = [];
  const unsubscribeBad = c.subscribe(() => { badCalls++; throw new Error("boom"); });
  const unsubscribeGood = c.subscribe((api) => { seen.push(api); });

  assert.doesNotThrow(() => c.setComfort(true));
  assert.equal(badCalls, 1);
  assert.equal(seen.length, 1);
  assert.equal(seen[0], c);
  assert.equal(c.on, true);
  assert.equal(mem[KEYS.comfort], "1");

  unsubscribeGood();
  c.setTheme("dark");
  assert.equal(badCalls, 2, "remaining subscriber still called (and still isolated)");
  assert.equal(seen.length, 1, "unsubscribed subscriber is not called again");
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");

  unsubscribeBad();
  c.setComfort(false);
  assert.equal(badCalls, 2);
  assert.equal(seen.length, 1);
  assert.equal(c.on, false);
  assert.equal(mem[KEYS.comfort], "0");
});

test("h. load() re-applies storage written after creation", () => {
  const { mem, storage } = memStorage();
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  assert.equal(doc.documentElement.getAttribute("data-theme"), null);
  assert.equal(c.on, false);
  assert.equal(c.theme, "light");

  mem[KEYS.theme] = "dark";
  mem[KEYS.comfort] = "1";
  c.load();
  assert.equal(doc.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(c.theme, "dark");
  assert.equal(c.on, true);
  assert.equal(doc.documentElement.classList.contains("comfort"), true);

  mem[KEYS.theme] = "light";
  c.load();
  assert.equal(doc.documentElement.getAttribute("data-theme"), "light");
  assert.equal(c.theme, "light");
});
