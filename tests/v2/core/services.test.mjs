import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../../../runtime/core/audio.mjs";
import { createComfort, KEYS } from "../../../runtime/core/comfort.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";
import { bindAction } from "../../../runtime/core/input.mjs";

function fakeAC() {
  const made = { osc: 0, noise: 0, closed: false };
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  class AC {
    constructor() { this.state = "running"; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; }
    createGain() { return { gain: param(), connect() {} }; }
    createBiquadFilter() { return { type: "", frequency: param(), connect() {} }; }
    createDynamicsCompressor() { return { connect() {} }; }
    createOscillator() { made.osc++; return { type: "", frequency: param(), connect() {}, start() {}, stop() {} }; }
    createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; }
    createBufferSource() { made.noise++; return { connect() {}, start() {} }; }
    resume() { return Promise.resolve(); }
    close() { made.closed = true; return Promise.resolve(); }
  }
  return { AC, made };
}
const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "osc", freq: 150, endFreq: 70, dur: 0.2 }, { type: "noise", dur: 0.05, vol: 0.3, seed: 3 }] };

test("audio is OFF by default and play() is a no-op until the user enables it", () => {
  const { AC, made } = fakeAC();
  const a = createAudio({ win: null, AudioContextCtor: AC });
  assert.equal(a.enabled, false);
  assert.equal(a.play(spec), false);
  assert.equal(made.osc, 0);
  assert.equal(a.setEnabled(true), true);
  assert.equal(a.play(spec), true);
  assert.equal(made.osc, 1); assert.equal(made.noise, 1);
  a.toggle();
  assert.equal(a.enabled, false);
  assert.equal(a.play(spec), false);
  a.dispose();
  assert.equal(made.closed, true);
});

test("audio is failure-safe: no AudioContext, constructor throws, node graph throws", () => {
  const none = createAudio({ win: {}, AudioContextCtor: null });
  assert.equal(none.supported, false);
  assert.equal(none.setEnabled(true), false);
  assert.equal(none.enabled, false);
  assert.equal(none.play(spec), false);
  const reasons = [];
  const thrower = createAudio({ win: null, AudioContextCtor: class { constructor() { throw new Error("blocked"); } }, onChange: (on, why) => reasons.push(why) });
  assert.equal(thrower.setEnabled(true), false);
  assert.deepEqual(reasons, ["unsupported"]);
  const { AC } = fakeAC();
  AC.prototype.createOscillator = () => { throw new Error("graph"); };
  const bad = createAudio({ win: null, AudioContextCtor: AC });
  bad.setEnabled(true);
  assert.equal(bad.play(spec), false, "play never throws");
});

function fakeDoc() {
  const classes = new Set(); const attrs = {};
  return { documentElement: { classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c), toggle(c, f) { (f ? classes.add(c) : classes.delete(c)); } }, setAttribute: (k, v) => { attrs[k] = v; }, getAttribute: (k) => attrs[k] ?? null }, classes, attrs };
}

test("comfort mode and theme persist, and apply on load", () => {
  const mem = {};
  const storage = { get: (k) => mem[k] ?? null, set: (k, v) => { mem[k] = v; } };
  const doc = fakeDoc();
  const c = createComfort({ doc, win: {}, storage });
  assert.equal(c.on, false);
  c.setComfort(true); c.setTheme("dark");
  assert.equal(mem[KEYS.comfort], "1"); assert.equal(mem[KEYS.theme], "dark");
  assert.equal(c.reducedMotion, true, "comfort implies no non-essential motion");
  const doc2 = fakeDoc();
  const c2 = createComfort({ doc: doc2, win: {}, storage });
  assert.equal(c2.on, true); assert.equal(c2.theme, "dark");
  c2.setTheme("purple");
  assert.equal(c2.theme, "dark", "invalid theme ignored");
  assert.deepEqual(Object.keys(mem).sort(), ["nd-comfort", "nd-theme"], "only comfort and theme are stored");
});

test("play works when storage throws", () => {
  const win = { get localStorage() { throw new Error("denied"); } };
  const doc = fakeDoc();
  const c = createComfort({ doc, win });
  assert.doesNotThrow(() => c.setComfort(true));
  assert.equal(c.on, true);
  assert.doesNotThrow(() => c.setTheme("dark"));
  const win2 = { localStorage: { getItem() { throw new Error("x"); }, setItem() { throw new Error("quota"); } } };
  const c3 = createComfort({ doc: fakeDoc(), win: win2 });
  assert.doesNotThrow(() => c3.setComfort(true));
});

test("bindAction needs a real <button>, ignores disabled, blocks key auto-repeat", () => {
  const scope = createScope();
  assert.throws(() => bindAction(scope, { tagName: "DIV" }, () => {}), /real <button>/);
  const t = new EventTarget();
  const btn = Object.assign(t, { tagName: "BUTTON", disabled: false, getAttribute: () => null });
  let n = 0;
  bindAction(scope, btn, () => { n++; });
  t.dispatchEvent(new Event("click"));
  assert.equal(n, 1);
  let prevented = false;
  const ev = Object.assign(new Event("keydown", { cancelable: true }), { key: "Enter", repeat: true });
  const orig = ev.preventDefault.bind(ev); ev.preventDefault = () => { prevented = true; orig(); };
  t.dispatchEvent(ev);
  assert.equal(prevented, true);
  btn.disabled = true;
  t.dispatchEvent(new Event("click"));
  assert.equal(n, 1);
  scope.dispose();
  btn.disabled = false;
  t.dispatchEvent(new Event("click"));
  assert.equal(n, 1, "listeners gone after dispose");
});

test("audio tolerates simple stage specs ({kind, freq, dur}) and ignores unknown fields; still off by default", async () => {
  const { normalizeSpec } = await import("../../../runtime/core/audio.mjs");
  const { AC, made } = fakeAC();
  const a = createAudio({ win: null, AudioContextCtor: AC });
  assert.equal(a.play({ kind: "pour", freq: 300, dur: 0.2 }), false, "off by default");
  a.setEnabled(true);
  assert.equal(a.play({ kind: "pour", freq: 300, dur: 0.2, mystery: { x: 1 } }), true);
  assert.equal(a.play({ kind: "x", seconds: 0.4, lowpass: 900, gain: 0.2 }), true);
  assert.equal(a.play({}), true, "empty object gets a soft default tone");
  assert.equal(a.play(null), false);
  assert.equal(a.play("nope"), false);
  assert.equal(made.osc, 3);
  const n = normalizeSpec({ freq: 1e9, seconds: 99, gain: 50 });
  assert.ok(n.layers[0].freq <= 1200 && n.layers[0].dur <= 1.5 && n.vol <= 0.6, "clamped: no sudden loud peaks");
});
