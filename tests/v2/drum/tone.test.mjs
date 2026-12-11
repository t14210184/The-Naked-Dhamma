import test from "node:test";
import assert from "node:assert/strict";
import { MAX_PATCHES, toneFor, audioSpec, patchSpec, reduceGame, initialGame } from "../../../runtime/stages/drum.mjs";

// Exact tones as defined in runtime/stages/drum.mjs (BASE and the wood end tone).
const BASE_TONE = { lowpass: 3200, vol: 0.55, decay: 0.9, freq: 150, endFreq: 68, noise: 0.35, wood: false };
const WOOD_TONE = { lowpass: 500, vol: 0.04, decay: 0.07, freq: 0, endFreq: 0, noise: 0.12, wood: true };

test("a: toneFor is the frozen BASE constant for no game, variant \"\" and peg at patches 0, 2, MAX_PATCHES", () => {
  const cases = [
    ["no argument", toneFor()],
    ["null game", toneFor(null)],
    ["undefined game", toneFor(undefined)],
  ];
  for (const variant of ["", "peg"]) {
    for (const patches of [0, 2, MAX_PATCHES]) {
      cases.push([`${variant} patches=${patches}`, toneFor({ variant, patches })]);
    }
  }
  for (const [label, tone] of cases) {
    assert.deepEqual(tone, BASE_TONE, label);
    assert.equal(Object.isFrozen(tone), true, `${label} must be frozen`);
  }
});

test("b: toneFor hide strictly lowers lowpass, decay and noise before the end; vol/freq/endFreq unchanged", () => {
  const tones = [];
  for (let patches = 0; patches < MAX_PATCHES; patches++) {
    tones.push(toneFor({ variant: "hide", patches }));
  }

  assert.deepEqual(tones.map((t) => t.lowpass), [3200, 2700, 2200, 1700, 1200]);
  assert.deepEqual(tones.map((t) => t.decay), [0.9, 0.776, 0.652, 0.528, 0.404]);
  assert.deepEqual(tones.map((t) => t.noise), [0.35, 0.301, 0.252, 0.203, 0.154]);

  for (let i = 1; i < tones.length; i++) {
    for (const key of ["lowpass", "decay", "noise"]) {
      assert.ok(tones[i][key] < tones[i - 1][key], `${key} must strictly decrease at patches=${i}: ${tones[i - 1][key]} -> ${tones[i][key]}`);
    }
  }

  const at0 = tones[0];
  assert.deepEqual(at0, BASE_TONE);
  for (const [i, tone] of tones.entries()) {
    assert.equal(tone.vol, at0.vol, `vol at patches=${i}`);
    assert.equal(tone.freq, at0.freq, `freq at patches=${i}`);
    assert.equal(tone.endFreq, at0.endFreq, `endFreq at patches=${i}`);
    assert.equal(tone.vol, 0.55, `vol at patches=${i}`);
    assert.equal(tone.freq, 150, `freq at patches=${i}`);
    assert.equal(tone.endFreq, 68, `endFreq at patches=${i}`);
    assert.equal(tone.wood, false, `wood at patches=${i}`);
    assert.equal(Object.isFrozen(tone), true, `frozen at patches=${i}`);
  }
});

test("b: toneFor hide at/after MAX_PATCHES is the faint wood tone; negative patches behave as 0", () => {
  for (const patches of [MAX_PATCHES, MAX_PATCHES + 3]) {
    const tone = toneFor({ variant: "hide", patches });
    assert.deepEqual(tone, WOOD_TONE, `patches=${patches}`);
    assert.equal(tone.wood, true, `patches=${patches}`);
    assert.equal(tone.freq, 0, `patches=${patches}`);
    assert.equal(tone.endFreq, 0, `patches=${patches}`);
    assert.ok(tone.vol < 0.1, `vol must be below 0.1 at patches=${patches}, got ${tone.vol}`);
    assert.equal(Object.isFrozen(tone), true, `frozen at patches=${patches}`);
  }

  const at0 = toneFor({ variant: "hide", patches: 0 });
  for (const patches of [-1, -2, -100]) {
    const tone = toneFor({ variant: "hide", patches });
    assert.deepEqual(tone, at0, `negative patches=${patches} must equal patches=0`);
    assert.deepEqual(tone, BASE_TONE, `negative patches=${patches}`);
    assert.equal(tone.wood, false, `negative patches=${patches}`);
    assert.equal(tone.lowpass, 3200, `negative patches=${patches}`);
    assert.equal(tone.decay, 0.9, `negative patches=${patches}`);
    assert.equal(tone.noise, 0.35, `negative patches=${patches}`);
  }
});

test("c: audioSpec for a non-wood tone is sine osc + noise, with top-level vol/lowpass from the tone", () => {
  const tone = { lowpass: 1111, vol: 0.22, decay: 0.33, freq: 99, endFreq: 44, noise: 0.11, wood: false };
  const spec = audioSpec(tone, 42);
  assert.deepEqual(spec, {
    vol: 0.22,
    lowpass: 1111,
    layers: [
      { type: "osc", wave: "sine", freq: 99, endFreq: 44, dur: 0.33, vol: 1 },
      { type: "noise", dur: 0.08, vol: 0.11, seed: 42 },
    ],
  });
  assert.equal(spec.layers.length, 2);
  assert.equal(spec.layers[0].type, "osc");
  assert.equal(spec.layers[0].wave, "sine");
  assert.equal(spec.layers[0].dur, tone.decay);
  assert.equal(spec.layers[1].type, "noise");
  assert.equal(spec.layers[1].dur, 0.08);
  assert.equal(spec.layers[1].vol, tone.noise);
  assert.equal(spec.layers[1].seed, 42);
  assert.equal(spec.vol, tone.vol);
  assert.equal(spec.lowpass, tone.lowpass);

  // Same mapping for a real toneFor tone: peg/BASE values flow through unchanged.
  assert.deepEqual(audioSpec(toneFor({ variant: "peg", patches: 0 }), 7), {
    vol: 0.55,
    lowpass: 3200,
    layers: [
      { type: "osc", wave: "sine", freq: 150, endFreq: 68, dur: 0.9, vol: 1 },
      { type: "noise", dur: 0.08, vol: 0.35, seed: 7 },
    ],
  });

  // Default seed is 1.
  const withDefault = audioSpec(tone);
  assert.equal(withDefault.layers[1].seed, 1);
  assert.deepEqual(withDefault.layers[1], { type: "noise", dur: 0.08, vol: 0.11, seed: 1 });
});

test("c: audioSpec for a wood tone has no osc layer; top-level fields and seed still come from the tone/call", () => {
  const wood = toneFor({ variant: "hide", patches: MAX_PATCHES });
  const spec = audioSpec(wood, 99);
  assert.deepEqual(spec, {
    vol: 0.04,
    lowpass: 500,
    layers: [{ type: "noise", dur: 0.08, vol: 0.12, seed: 99 }],
  });
  assert.equal(spec.layers.length, 1);
  assert.equal(spec.layers.some((layer) => layer.type === "osc"), false);
  assert.equal(spec.layers[0].type, "noise");
  assert.equal(audioSpec(wood).layers[0].seed, 1, "default seed for a wood tone");

  // Wood suppresses the osc even when freq/endFreq are non-zero on the supplied tone.
  const customWood = { lowpass: 777, vol: 0.09, decay: 0.5, freq: 999, endFreq: 888, noise: 0.21, wood: true };
  assert.deepEqual(audioSpec(customWood, 5), {
    vol: 0.09,
    lowpass: 777,
    layers: [{ type: "noise", dur: 0.08, vol: 0.21, seed: 5 }],
  });
});

test("d: patchSpec hide/peg differ exactly in lowpass and osc freq; both have one osc, one noise with seed 7", () => {
  const hide = patchSpec("hide");
  const peg = patchSpec("peg");

  assert.deepEqual(hide, {
    vol: 0.3,
    lowpass: 1800,
    layers: [
      { type: "osc", wave: "triangle", freq: 220, endFreq: 150, dur: 0.1, vol: 0.8 },
      { type: "noise", dur: 0.05, vol: 0.5, seed: 7 },
    ],
  });
  assert.deepEqual(peg, {
    vol: 0.3,
    lowpass: 2600,
    layers: [
      { type: "osc", wave: "triangle", freq: 340, endFreq: 200, dur: 0.1, vol: 0.8 },
      { type: "noise", dur: 0.05, vol: 0.5, seed: 7 },
    ],
  });

  assert.equal(hide.lowpass, 1800);
  assert.equal(peg.lowpass, 2600);
  assert.notEqual(hide.lowpass, peg.lowpass);
  assert.equal(hide.layers.find((l) => l.type === "osc").freq, 220);
  assert.equal(peg.layers.find((l) => l.type === "osc").freq, 340);
  assert.notEqual(hide.layers.find((l) => l.type === "osc").freq, peg.layers.find((l) => l.type === "osc").freq);

  for (const [label, spec] of [["hide", hide], ["peg", peg]]) {
    assert.equal(spec.layers.filter((l) => l.type === "osc").length, 1, `${label} osc count`);
    assert.equal(spec.layers.filter((l) => l.type === "noise").length, 1, `${label} noise count`);
    assert.equal(spec.layers.find((l) => l.type === "noise").seed, 7, `${label} noise seed`);
  }
});

test("e: SWITCH_VARIANT keeps strikes, resets patches/hits, keeps intact only when intact, else cracked", () => {
  const to = (variant) => ({ type: "SWITCH_VARIANT", variant });

  for (const phase of ["cracked", "patching", "ended"]) {
    const g = Object.freeze({ variant: "peg", strikes: 7, patches: 3, hits: 4, phase });
    const next = reduceGame(g, to("hide"));
    assert.deepEqual(next, { variant: "hide", strikes: 7, patches: 0, hits: 0, phase: "cracked" }, `from ${phase}`);
    assert.notEqual(next, g, `from ${phase} must be a new state`);
    assert.equal(Object.isFrozen(next), true, `from ${phase}`);
  }

  const intact = Object.freeze({ variant: "peg", strikes: 7, patches: 3, hits: 4, phase: "intact" });
  const intactNext = reduceGame(intact, to("hide"));
  assert.deepEqual(intactNext, { variant: "hide", strikes: 7, patches: 0, hits: 0, phase: "intact" });
  assert.notEqual(intactNext, intact);
  assert.equal(Object.isFrozen(intactNext), true);

  // Switching away from no chosen line likewise keeps strikes and an intact phase intact.
  const noLine = Object.freeze({ ...initialGame(), strikes: 2, patches: 1, hits: 3 });
  assert.deepEqual(reduceGame(noLine, to("peg")), {
    variant: "peg", strikes: 2, patches: 0, hits: 0, phase: "intact",
  });
});

test("e: an unknown event type returns the very same state object", () => {
  const g = Object.freeze({ variant: "hide", strikes: 5, patches: 2, hits: 1, phase: "patching" });
  assert.equal(reduceGame(g, { type: "UNKNOWN_EVENT" }), g);
  assert.equal(reduceGame(g, { type: "switch_variant", variant: "peg" }), g);
  assert.equal(reduceGame(g, { type: "" }), g);
  assert.equal(reduceGame(g, {}), g);

  const fresh = initialGame();
  assert.equal(reduceGame(fresh, { type: "NOPE" }), fresh);
});
