// Unit tests for runtime/stages/drum.art.mjs: look(), order constants, drumSvg(),
// applyGame(), backdropSvg() and patcherSvg(). The static storyboard-frame
// comparison lives in drum.test.mjs and is deliberately not duplicated here.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_PATCHES, fellAway } from "../../../runtime/stages/drum.mjs";
import {
  W,
  H,
  CENTER,
  PLANK_ORDER,
  BAND_ORDER,
  SLOTS,
  look,
  drumSvg,
  applyGame,
  backdropSvg,
  patcherSvg,
} from "../../../runtime/stages/drum.art.mjs";

const range = (n) => Array.from({ length: n }, (_, i) => i);
const numSort = (values) => [...values].sort((a, b) => a - b);

// Entries such as <g class="pegp on" data-plank="0"> in a generated svg string.
function classEntries(svg, base, attr) {
  const re = new RegExp(`class="${base}( on)?" ${attr}="(\\d+)"`, "g");
  return [...svg.matchAll(re)].map((m) => ({ on: m[1] !== undefined, id: Number(m[2]) }));
}

// ---- a. look() ---------------------------------------------------------------

test("look(): peg patches reveal PLANK_ORDER in order with no bands; hide reveals BAND_ORDER with no pegs", () => {
  for (let k = 0; k <= MAX_PATCHES; k++) {
    const peg = look({ variant: "peg", patches: k, phase: "patching", hits: 0 });
    assert.equal(peg.variant, "peg", `peg patches=${k}`);
    assert.equal(peg.patches, k, `peg patches=${k}`);
    assert.deepEqual(peg.pegs, PLANK_ORDER.slice(0, k), `peg patches=${k}`);
    assert.deepEqual(peg.bands, [], `peg patches=${k}`);

    const hide = look({ variant: "hide", patches: k, phase: "patching", hits: 0 });
    assert.equal(hide.variant, "hide", `hide patches=${k}`);
    assert.equal(hide.patches, k, `hide patches=${k}`);
    assert.deepEqual(hide.bands, BAND_ORDER.slice(0, k), `hide patches=${k}`);
    assert.deepEqual(hide.pegs, [], `hide patches=${k}`);
  }

  // Without a chosen line neither group appears, however many patches are claimed.
  for (const variant of ["", null, undefined]) {
    const l = look({ variant, patches: 3, phase: "patching", hits: 0 });
    assert.equal(l.variant, "");
    assert.deepEqual(l.pegs, []);
    assert.deepEqual(l.bands, []);
  }
});

test("look(): patches above MAX_PATCHES are capped", () => {
  for (const patches of [MAX_PATCHES + 1, MAX_PATCHES + 9]) {
    const peg = look({ variant: "peg", patches, phase: "cracked", hits: 1 });
    assert.equal(peg.patches, MAX_PATCHES, `peg patches=${patches}`);
    assert.deepEqual(peg.pegs, PLANK_ORDER.slice(0, MAX_PATCHES), `peg patches=${patches}`);
    assert.deepEqual(peg.pegs, [0, 4, 1, 3, 2], `peg patches=${patches}`);
    assert.equal(peg.marks, MAX_PATCHES, `peg patches=${patches}`);
    assert.equal(peg.crackSlot, -1, `peg patches=${patches}: capped means no next crack`);

    const hide = look({ variant: "hide", patches, phase: "patching", hits: 1 });
    assert.equal(hide.patches, MAX_PATCHES, `hide patches=${patches}`);
    assert.deepEqual(hide.bands, BAND_ORDER.slice(0, MAX_PATCHES), `hide patches=${patches}`);
    assert.deepEqual(hide.bands, [2, 1, 3, 0, 4], `hide patches=${patches}`);
    assert.equal(hide.marks, MAX_PATCHES, `hide patches=${patches}`);
    assert.equal(hide.crackSlot, -1, `hide patches=${patches}: capped means no next crack`);
  }
});

test("look(): grow is min(hits, 2)", () => {
  for (const [hits, expected] of [[0, 0], [1, 1], [2, 2], [3, 2], [10, 2]]) {
    for (const variant of ["peg", "hide"]) {
      const l = look({ variant, patches: 1, phase: "cracked", hits });
      assert.equal(l.grow, expected, `${variant} hits=${hits}`);
      assert.equal(l.grow, Math.min(hits, 2), `${variant} hits=${hits}`);
    }
  }
});

test('look(): crackSlot is patches only in "cracked"/"patching" below the cap, else -1', () => {
  for (const phase of ["cracked", "patching", "intact", "ended", "something-else"]) {
    for (const patches of [0, 1, MAX_PATCHES - 1, MAX_PATCHES, MAX_PATCHES + 3]) {
      const capped = Math.min(patches, MAX_PATCHES);
      const expected = (phase === "cracked" || phase === "patching") && capped < MAX_PATCHES ? capped : -1;
      const l = look({ variant: "peg", patches, phase, hits: 0 });
      assert.equal(l.patches, capped, `phase=${phase} patches=${patches}`);
      assert.equal(l.crackSlot, expected, `phase=${phase} patches=${patches}`);
    }
  }
  // No phase at all defaults to "intact", so no crack is shown.
  assert.equal(look({ variant: "peg", patches: 0, hits: 0 }).phase, "intact");
  assert.equal(look({ variant: "peg", patches: 0, hits: 0 }).crackSlot, -1);
});

test("look(): fell equals fellAway({variant, patches})", () => {
  const table = [
    [{ variant: "hide", patches: MAX_PATCHES }, true],
    [{ variant: "hide", patches: MAX_PATCHES - 1 }, false],
    [{ variant: "hide", patches: MAX_PATCHES + 2 }, true],
    [{ variant: "peg", patches: MAX_PATCHES }, false],
    [{ variant: "peg", patches: MAX_PATCHES + 2 }, false],
    [{ variant: "", patches: MAX_PATCHES }, false],
    [{ variant: null, patches: MAX_PATCHES }, false],
    [{ variant: "hide", patches: 0 }, false],
  ];
  for (const [game, expected] of table) {
    const l = look(game);
    assert.equal(l.fell, expected, JSON.stringify(game));
    assert.equal(l.fell, fellAway({ variant: game.variant, patches: Math.min(game.patches, MAX_PATCHES) }), JSON.stringify(game));
    assert.equal(l.fell, fellAway({ variant: l.variant, patches: l.patches }), JSON.stringify(game));
  }
});

test('look(): no argument returns phase "intact", variant "", patches 0', () => {
  const l = look();
  assert.equal(l.phase, "intact");
  assert.equal(l.variant, "");
  assert.equal(l.patches, 0);
  assert.deepEqual(l, {
    variant: "",
    phase: "intact",
    patches: 0,
    pegs: [],
    bands: [],
    fell: false,
    crackSlot: -1,
    grow: 0,
    marks: 0,
  });
  assert.deepEqual(look({}), l);
  assert.deepEqual(look(undefined), l);
});

// ---- b. order constants and slots --------------------------------------------

test("art constants: PLANK_ORDER and BAND_ORDER are permutations of 0..4; SLOTS clear the strike zone", () => {
  assert.equal(W, 320);
  assert.equal(H, 260);
  assert.deepEqual(CENTER, [160, 130]);

  // The exact replacement order is behaviour, not just the permutation property.
  assert.deepEqual(PLANK_ORDER, [0, 4, 1, 3, 2]);
  assert.deepEqual(BAND_ORDER, [2, 1, 3, 0, 4]);

  for (const order of [PLANK_ORDER, BAND_ORDER]) {
    assert.equal(order.length, 5);
    assert.equal(new Set(order).size, 5, "no repeated index");
    assert.deepEqual([...order].sort((a, b) => a - b), [0, 1, 2, 3, 4]);
    for (const v of order) assert.ok(Number.isInteger(v) && v >= 0 && v <= 4, `index ${v}`);
  }

  assert.equal(SLOTS.length, 5);
  assert.deepEqual(SLOTS, [[50, 142, 6], [270, 142, -6], [52, 186, -8], [268, 186, 8], [66, 208, -10]]);

  const threshold = 0.25 * Math.min(W, H);
  assert.equal(threshold, 65);
  SLOTS.forEach((slot, i) => {
    assert.ok(Array.isArray(slot), `slot ${i}`);
    assert.equal(slot.length, 3, `slot ${i}: [x, y, rotation]`);
    const [x, y] = slot;
    assert.ok(Number.isFinite(x) && Number.isFinite(y), `slot ${i}: finite point`);
    const distance = Math.hypot(x - CENTER[0], y - CENTER[1]);
    assert.ok(distance > threshold, `slot ${i} distance ${distance} must be > ${threshold}`);
    assert.ok(distance > 0.25 * Math.min(320, 260), `slot ${i} distance ${distance} must clear 0.25*min(W,H)`);
  });
});

// ---- c. drumSvg() ------------------------------------------------------------

const svgGames = [
  { variant: "peg", patches: 2, phase: "cracked", hits: 1 },
  { variant: "peg", patches: 0, phase: "cracked", hits: 0 },
  { variant: "hide", patches: 3, phase: "patching", hits: 2 },
  { variant: "hide", patches: 0, phase: "patching", hits: 0 },
  { variant: "hide", patches: MAX_PATCHES, phase: "ended", hits: 2 },
  { variant: "peg", patches: MAX_PATCHES, phase: "ended", hits: 0 },
  { variant: "peg", patches: MAX_PATCHES + 3, phase: "cracked", hits: 1 },
  { variant: null, patches: 0, phase: "intact", hits: 0 },
];

test('drumSvg(game, {p: "x"}): root attrs, prefixed ids, and exactly the "on" groups look() predicts', () => {
  for (const game of svgGames) {
    const label = JSON.stringify(game);
    const svg = drumSvg(game, { p: "x" });
    const l = look(game);

    const root = svg.match(/^<svg\b[^>]*>/);
    assert.ok(root, label);
    assert.ok(root[0].includes(`viewBox="0 0 ${W} ${H}"`), label);
    assert.ok(root[0].includes('viewBox="0 0 320 260"'), label);
    assert.ok(root[0].includes('aria-hidden="true"'), label);
    assert.ok(root[0].includes('focusable="false"'), label);
    assert.ok(root[0].includes(`data-phase="${l.phase}"`), label);
    assert.ok(root[0].includes(`data-variant="${l.variant}"`), label);
    assert.ok(root[0].includes(`data-patches="${l.patches}"`), label);
    assert.ok(root[0].includes(`data-grow="${l.grow}"`), label);

    // Ids use the given prefix, and no default-prefixed id leaks in.
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual([...ids].sort(), ["x-clip", "x-shade"], label);
    assert.ok(svg.includes('id="x-clip"'), label);
    assert.ok(svg.includes('id="x-shade"'), label);
    assert.ok(svg.includes("url(#x-clip)"), label);
    assert.ok(svg.includes("url(#x-shade)"), label);
    assert.ok(!svg.includes("d-clip"), label);
    assert.ok(!svg.includes("d-shade"), label);
    const urls = [...svg.matchAll(/\burl\(#([^)]+)\)/g)].map((m) => m[1]);
    assert.deepEqual([...urls].sort(), ["x-clip", "x-clip", "x-shade"], label);

    // Pegs: exactly look().pegs carry class "pegp on".
    const pegEntries = classEntries(svg, "pegp", "data-plank");
    assert.equal(pegEntries.length, PLANK_ORDER.length, label);
    assert.deepEqual(numSort(pegEntries.map((e) => e.id)), [0, 1, 2, 3, 4], label);
    assert.deepEqual(numSort(pegEntries.filter((e) => e.on).map((e) => e.id)), numSort(l.pegs), label);
    assert.equal(pegEntries.filter((e) => e.on).length, l.pegs.length, label);

    // Bands: exactly look().bands carry class "band on".
    const bandEntries = classEntries(svg, "band", "data-band");
    assert.equal(bandEntries.length, BAND_ORDER.length, label);
    assert.deepEqual(numSort(bandEntries.map((e) => e.id)), [0, 1, 2, 3, 4], label);
    assert.deepEqual(numSort(bandEntries.filter((e) => e.on).map((e) => e.id)), numSort(l.bands), label);
    assert.equal(bandEntries.filter((e) => e.on).length, l.bands.length, label);

    // Crack: only the crack at crackSlot is on, and only when crackSlot >= 0.
    const crackEntries = classEntries(svg, "crack", "data-slot");
    assert.equal(crackEntries.length, SLOTS.length, label);
    assert.deepEqual(numSort(crackEntries.map((e) => e.id)), [0, 1, 2, 3, 4], label);
    assert.deepEqual(
      crackEntries.filter((e) => e.on).map((e) => e.id),
      l.crackSlot >= 0 ? [l.crackSlot] : [],
      label,
    );

    // Marks: the number of "mark on" equals patches (slots 0..patches-1).
    const markEntries = classEntries(svg, "mark", "data-slot");
    assert.equal(markEntries.length, SLOTS.length, label);
    const markOn = markEntries.filter((e) => e.on).map((e) => e.id);
    assert.equal(markOn.length, l.patches, label);
    assert.deepEqual(markOn, range(l.patches), label);

    // data-fell="1" appears iff look().fell.
    assert.equal(svg.split('data-fell="1"').length - 1, l.fell ? 1 : 0, label);
    assert.equal(svg.includes('data-fell="1"'), l.fell, label);
  }
});

// ---- d. drumSvg() determinism ------------------------------------------------

test("drumSvg(): deterministic for the same input; different prefixes differ only in ids", () => {
  for (const game of svgGames) {
    const a = drumSvg(game, { p: "alpha" });
    const b = drumSvg({ ...game }, { p: "alpha" });
    const c = drumSvg(game, { p: "alpha" });
    assert.equal(a, b, JSON.stringify(game));
    assert.equal(b, c, JSON.stringify(game));
  }
  assert.equal(drumSvg({ variant: "peg", patches: 1, phase: "cracked", hits: 1 }), drumSvg({ variant: "peg", patches: 1, phase: "cracked", hits: 1 }));

  const game = { variant: "hide", patches: 3, phase: "patching", hits: 1 };
  const alpha = drumSvg(game, { p: "alpha" });
  const beta = drumSvg(game, { p: "beta" });
  assert.notEqual(alpha, beta, "the prefix must actually be used");
  assert.ok(alpha.includes('id="alpha-clip"'));
  assert.ok(alpha.includes('id="alpha-shade"'));
  assert.ok(beta.includes('id="beta-clip"'));
  assert.ok(beta.includes('id="beta-shade"'));
  assert.ok(!alpha.includes("beta"));
  assert.ok(!beta.includes("alpha"));
  assert.deepEqual([...alpha.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]).sort(), ["alpha-clip", "alpha-shade"]);
  assert.deepEqual([...beta.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]).sort(), ["beta-clip", "beta-shade"]);

  // Rewriting every "<prefix>-" occurrence collapses the two strings to one:
  // nothing outside the ids (and url(#...) references to them) may differ.
  const stripPrefix = (s, p) => s.split(`${p}-`).join("P-");
  assert.equal(stripPrefix(alpha, "alpha"), stripPrefix(beta, "beta"));
});

// ---- e. applyGame() ----------------------------------------------------------

function makeFakeNode(dataset) {
  const node = { dataset, on: false, toggleCalls: [], classList: null };
  node.classList = {
    toggle(name, force) {
      node.toggleCalls.push([name, force]);
      if (name === "on") node.on = force === true;
    },
  };
  return node;
}

function makeFakeSvg() {
  const groups = {
    ".pegp": range(5).map((i) => makeFakeNode({ plank: String(i) })),
    ".band": range(5).map((i) => makeFakeNode({ band: String(i) })),
    ".crack": range(5).map((i) => makeFakeNode({ slot: String(i) })),
    ".mark": range(5).map((i) => makeFakeNode({ slot: String(i) })),
  };
  const svg = {
    groups,
    attrs: new Map(),
    setCalls: [],
    removeCalls: [],
    queryCalls: [],
    setAttribute(name, value) {
      svg.setCalls.push([name, String(value)]);
      svg.attrs.set(name, String(value));
    },
    removeAttribute(name) {
      svg.removeCalls.push(name);
      svg.attrs.delete(name);
    },
    getAttribute(name) {
      return svg.attrs.has(name) ? svg.attrs.get(name) : null;
    },
    querySelectorAll(selector) {
      svg.queryCalls.push(selector);
      return groups[selector] ?? [];
    },
  };
  return svg;
}

function expectedOn(selector, node, l) {
  switch (selector) {
    case ".pegp": return l.pegs.includes(Number(node.dataset.plank));
    case ".band": return l.bands.includes(Number(node.dataset.band));
    case ".crack": return l.crackSlot === Number(node.dataset.slot);
    case ".mark": return Number(node.dataset.slot) < l.marks;
    default: throw new Error(`unexpected selector ${selector}`);
  }
}

function onIds(svg, selector, key) {
  return svg.groups[selector].filter((n) => n.on).map((n) => Number(n.dataset[key]));
}

function assertApplyGame(svg, game) {
  for (const node of Object.values(svg.groups).flat()) node.toggleCalls.length = 0;
  svg.setCalls.length = 0;
  svg.removeCalls.length = 0;
  svg.queryCalls.length = 0;

  const returned = applyGame(svg, game);
  const expected = look(game);

  // Returns the look() object for this game.
  assert.deepEqual(returned, expected);

  // Root attributes mirror look().
  assert.equal(svg.getAttribute("data-phase"), expected.phase);
  assert.equal(svg.getAttribute("data-variant"), expected.variant);
  assert.equal(svg.getAttribute("data-patches"), String(expected.patches));
  assert.equal(svg.getAttribute("data-grow"), String(expected.grow));
  assert.equal(svg.setCalls.length, expected.fell ? 5 : 4);
  if (expected.fell) {
    assert.equal(svg.getAttribute("data-fell"), "1");
    assert.deepEqual(svg.setCalls.filter(([name]) => name === "data-fell"), [["data-fell", "1"]]);
    assert.deepEqual(svg.removeCalls, []);
  } else {
    assert.equal(svg.getAttribute("data-fell"), null);
    assert.deepEqual(svg.setCalls.filter(([name]) => name === "data-fell"), []);
    assert.deepEqual(svg.removeCalls, ["data-fell"]);
  }

  // Every group is queried exactly once.
  assert.deepEqual([...svg.queryCalls].sort(), [".band", ".crack", ".mark", ".pegp"]);

  // Every node receives exactly one toggle("on", predicted) and ends in that state.
  for (const [selector, nodes] of Object.entries(svg.groups)) {
    assert.equal(nodes.length, 5, selector);
    for (const node of nodes) {
      const want = expectedOn(selector, node, expected);
      assert.deepEqual(node.toggleCalls, [["on", want]], `${selector} ${JSON.stringify(node.dataset)}`);
      assert.equal(node.on, want, `${selector} ${JSON.stringify(node.dataset)}`);
    }
  }
  return returned;
}

test("applyGame(): sets root attrs, sets then removes data-fell, toggles the predicted nodes, returns look()", () => {
  const svg = makeFakeSvg();

  // 1. Fell state: data-fell is set; all bands and marks on; no pegs, no crack.
  const fellGame = { variant: "hide", patches: MAX_PATCHES, phase: "ended", hits: 7 };
  const r1 = assertApplyGame(svg, fellGame);
  assert.equal(r1.fell, true);
  assert.deepEqual(r1, look(fellGame));
  assert.equal(svg.getAttribute("data-fell"), "1");
  assert.equal(svg.getAttribute("data-phase"), "ended");
  assert.equal(svg.getAttribute("data-variant"), "hide");
  assert.equal(svg.getAttribute("data-patches"), String(MAX_PATCHES));
  assert.equal(svg.getAttribute("data-grow"), "2");
  assert.deepEqual(onIds(svg, ".pegp", "plank"), []);
  assert.deepEqual(onIds(svg, ".band", "band"), [0, 1, 2, 3, 4]);
  assert.deepEqual(onIds(svg, ".crack", "slot"), []);
  assert.deepEqual(onIds(svg, ".mark", "slot"), [0, 1, 2, 3, 4]);

  // 2. Back to a non-fell state on the same svg: data-fell must be removed,
  // and the previously-on bands/marks must switch off.
  const pegGame = { variant: "peg", patches: 2, phase: "cracked", hits: 1 };
  const r2 = assertApplyGame(svg, pegGame);
  assert.equal(r2.fell, false);
  assert.deepEqual(r2, look(pegGame));
  assert.deepEqual(r2.pegs, PLANK_ORDER.slice(0, 2));
  assert.deepEqual(r2.bands, []);
  assert.equal(svg.getAttribute("data-fell"), null);
  assert.deepEqual(svg.removeCalls, ["data-fell"]);
  assert.equal(svg.getAttribute("data-phase"), "cracked");
  assert.equal(svg.getAttribute("data-variant"), "peg");
  assert.equal(svg.getAttribute("data-patches"), "2");
  assert.equal(svg.getAttribute("data-grow"), "1");
  assert.deepEqual(numSort(onIds(svg, ".pegp", "plank")), numSort(r2.pegs));
  assert.deepEqual(onIds(svg, ".band", "band"), []);
  assert.deepEqual(onIds(svg, ".crack", "slot"), [r2.crackSlot]);
  assert.equal(r2.crackSlot, 2);
  assert.deepEqual(onIds(svg, ".mark", "slot"), [0, 1]);

  // 3. A single hide patch while patching.
  const hideGame = { variant: "hide", patches: 1, phase: "patching", hits: 0 };
  const r3 = assertApplyGame(svg, hideGame);
  assert.equal(r3.fell, false);
  assert.equal(svg.getAttribute("data-fell"), null);
  assert.equal(svg.getAttribute("data-variant"), "hide");
  assert.deepEqual(numSort(onIds(svg, ".pegp", "plank")), []);
  assert.deepEqual(numSort(onIds(svg, ".band", "band")), numSort(r3.bands));
  assert.deepEqual(onIds(svg, ".crack", "slot"), [1]);
  assert.deepEqual(onIds(svg, ".mark", "slot"), [0]);

  // 4. Over the cap on the hide line: capped to MAX_PATCHES and fell again.
  const fellAgain = { variant: "hide", patches: MAX_PATCHES + 3, phase: "cracked", hits: 2 };
  const r4 = assertApplyGame(svg, fellAgain);
  assert.equal(r4.fell, true);
  assert.equal(r4.patches, MAX_PATCHES);
  assert.equal(r4.crackSlot, -1);
  assert.equal(svg.getAttribute("data-fell"), "1");
  assert.equal(svg.getAttribute("data-patches"), String(MAX_PATCHES));
  assert.deepEqual(onIds(svg, ".band", "band"), [0, 1, 2, 3, 4]);
  assert.deepEqual(onIds(svg, ".crack", "slot"), []);
  assert.deepEqual(onIds(svg, ".mark", "slot"), [0, 1, 2, 3, 4]);

  // 5. Intact with no line chosen: everything off, data-fell removed again.
  const intactGame = { variant: null, patches: 0, phase: "intact", hits: 0 };
  const r5 = assertApplyGame(svg, intactGame);
  assert.deepEqual(r5, look(intactGame));
  assert.equal(r5.variant, "");
  assert.equal(svg.getAttribute("data-fell"), null);
  assert.equal(svg.getAttribute("data-variant"), "");
  assert.equal(svg.getAttribute("data-phase"), "intact");
  assert.equal(svg.getAttribute("data-patches"), "0");
  assert.equal(svg.getAttribute("data-grow"), "0");
  assert.deepEqual(onIds(svg, ".pegp", "plank"), []);
  assert.deepEqual(onIds(svg, ".band", "band"), []);
  assert.deepEqual(onIds(svg, ".crack", "slot"), []);
  assert.deepEqual(onIds(svg, ".mark", "slot"), []);
});

// ---- f. backdropSvg() and patcherSvg() ---------------------------------------

test('backdropSvg() and patcherSvg(): aria-hidden, focusable="false", no script/image/href/text', () => {
  for (const [name, make] of [["backdropSvg", backdropSvg], ["patcherSvg", patcherSvg]]) {
    const svg = make();
    assert.equal(typeof svg, "string", name);
    assert.ok(svg.length > 0, name);
    assert.ok(svg.startsWith("<svg"), name);
    assert.ok(svg.endsWith("</svg>"), name);

    const root = svg.match(/^<svg\b[^>]*>/);
    assert.ok(root, name);
    assert.match(root[0], /aria-hidden="true"/, name);
    assert.match(root[0], /focusable="false"/, name);
    assert.match(svg, /^<svg\b[^>]*\baria-hidden="true"[^>]*\bfocusable="false"/, name);

    assert.doesNotMatch(svg, /<script\b/i, name);
    assert.doesNotMatch(svg, /<image\b/i, name);
    assert.doesNotMatch(svg, /href\s*=/i, name);
    assert.doesNotMatch(svg, /<text\b/i, name);

    // No text nodes at all: stripping every tag leaves only whitespace.
    assert.equal(svg.replace(/<[^>]*>/g, "").trim(), "", `${name} contains a text node`);
  }
  assert.notEqual(backdropSvg(), patcherSvg());
});

test("patcherSvg(): the patcher's face has a mouth and two eyes, one on each side of the face centre", () => {
  const head = patcherSvg().match(/<g class="p-head">([\s\S]*?)<\/g>/);
  assert.ok(head, "p-head group");
  const face = head[1].match(/<circle class="p-skin" cx="([\d.]+)"/);
  assert.ok(face, "p-skin circle");
  const cx = Number(face[1]);
  const eyes = [...head[1].matchAll(/<circle class="p-eye" cx="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.equal(eyes.length, 2, "two eyes");
  assert.equal(eyes.filter((x) => x < cx).length, 1, "one eye left of centre");
  assert.equal(eyes.filter((x) => x > cx).length, 1, "one eye right of centre");
  assert.match(head[1], /class="p-mouth"/, "mouth");
});

// ---- g. D-4 paper-cut workshop & motif hygiene -------------------------------

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

test("D-4 (a): backdropSvg() has >= 3 paper layers with paper-piece elements and paperDefs/grain", () => {
  const bg = backdropSvg();
  const layers = [...bg.matchAll(/<g\b[^>]*\bdata-layer="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(layers.length >= 3, `expected >= 3 data-layer groups, got ${layers.length}: ${layers.join(", ")}`);
  assert.ok(bg.includes('class="paper-piece"'), "expected paperPiece elements in backdrop");
  assert.ok(bg.includes("<filter ") && bg.includes("<pattern "), "expected paperDefs filter and grainPattern");
});

test("D-4 (b): peg and hide patches use different fills from the original stave fills", () => {
  const svg = drumSvg({ variant: "peg", patches: 3, phase: "patching", hits: 0 });
  const plankFills = new Set([...svg.matchAll(/class="plank"[^>]*\bfill="([^"]+)"/g)].map((m) => m[1]));
  const pegFills = new Set([...svg.matchAll(/<g class="pegp[^"]*"[^>]*><rect[^>]*\bfill="([^"]+)"/g)].map((m) => m[1]));
  const mkPegFills = new Set([...svg.matchAll(/<g class="mk-peg"><rect[^>]*\bfill="([^"]+)"/g)].map((m) => m[1]));
  const mkHideFills = new Set([...svg.matchAll(/<g class="mk-hide"><ellipse[^>]*\bfill="([^"]+)"/g)].map((m) => m[1]));
  const drumCss = readFileSync(join(ROOT, "assets/v2/drum/drum.css"), "utf8");
  const bandCssFill = drumCss.match(/\.band path\{[^}]*fill:([^;}\s]+)/)?.[1];

  assert.ok(plankFills.size > 0, "stave fills present");
  assert.ok(pegFills.size > 0, "peg fills present");
  assert.ok(mkPegFills.size > 0, "mk-peg fills present");
  assert.ok(mkHideFills.size > 0, "mk-hide fills present");
  assert.ok(bandCssFill, "band CSS fill present");
  for (const f of [...pegFills, ...mkPegFills, ...mkHideFills, bandCssFill]) {
    assert.ok(!plankFills.has(f), `patch fill ${f} must differ from stave fills ${[...plankFills].join(",")}`);
  }
});

test("D-4 (c): no hard-coded #e6cb92/#ecd8ad remain in drum.view.mjs", () => {
  const src = readFileSync(join(ROOT, "runtime/stages/drum.view.mjs"), "utf8");
  assert.doesNotMatch(src, /#e6cb92|#ecd8ad/i, "drum.view.mjs must not hard-code #e6cb92 or #ecd8ad");
});

test("D-4 (d): SVG outputs contain no forbidden motifs in ids, classes, or markup", () => {
  const BANNED = /(halo|lotus|throne|temple|gold|buddha)/i;
  const svgs = [
    ["backdropSvg", backdropSvg()],
    ["patcherSvg", patcherSvg()],
    ...svgGames.map((g, i) => [`drumSvg[${i}]`, drumSvg(g)]),
  ];
  for (const [label, svg] of svgs) {
    for (const m of svg.matchAll(/\b(?:id|class)="([^"]+)"/g)) {
      assert.doesNotMatch(m[1], BANNED, `${label} attr ${m[0]}`);
    }
    assert.doesNotMatch(svg, BANNED, `${label} markup`);
  }
});

test("D-4 (e): backdropSvg(), patcherSvg(), and drumSvg() are deterministic and <= 30 KB", () => {
  assert.equal(backdropSvg(), backdropSvg());
  assert.equal(patcherSvg(), patcherSvg());
  assert.ok(Buffer.byteLength(backdropSvg(), "utf8") <= 30 * 1024);
  assert.ok(Buffer.byteLength(patcherSvg(), "utf8") <= 30 * 1024);
  for (const g of svgGames) {
    const a = drumSvg(g);
    const b = drumSvg({ ...g });
    assert.equal(a, b);
    assert.ok(Buffer.byteLength(a, "utf8") <= 30 * 1024);
  }
});
