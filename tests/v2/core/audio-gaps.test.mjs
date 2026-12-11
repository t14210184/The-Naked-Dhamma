import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../../../runtime/core/audio.mjs";

// Gap branches of runtime/core/audio.mjs not covered by audio-detail.test.mjs
// or audio-branches.test.mjs. Same recording-fake style: every created node,
// AudioParam assignment/automation call and start/stop time is captured so
// assertions can pin exact values. No createDynamicsCompressor here, so the
// master gain connects straight to destination (covered elsewhere).
function makeFakeAudioContext(fakeOptions = {}) {
  const { state = "running", currentTime = 1 } = fakeOptions;

  const gains = [];
  const biquads = [];
  const oscillators = [];
  const bufferSources = [];
  const buffers = [];
  const instances = [];
  const control = {
    constructionAttempts: 0,
    failNextConstruction: false,
    resumeRejects: false,
    closeRejects: false,
    onClose: null,
  };

  class FakeParam {
    constructor() {
      this.value = 0;
      this.calls = [];
    }
    setValueAtTime(value, time) {
      this.calls.push({ method: "setValueAtTime", value, time });
    }
    exponentialRampToValueAtTime(value, time) {
      this.calls.push({ method: "exponentialRampToValueAtTime", value, time });
    }
  }

  class FakeNode {
    constructor(kind) {
      this.kind = kind;
      this.connections = [];
    }
    connect(target) {
      this.connections.push(target);
      return target;
    }
  }

  class FakeGain extends FakeNode {
    constructor() {
      super("gain");
      this.gain = new FakeParam();
    }
  }

  class FakeBiquadFilter extends FakeNode {
    constructor() {
      super("biquad");
      this.type = "";
      this.frequency = new FakeParam();
    }
  }

  class FakeOscillator extends FakeNode {
    constructor() {
      super("oscillator");
      this.type = "";
      this.frequency = new FakeParam();
      this.startTimes = [];
      this.stopTimes = [];
    }
    start(time) {
      this.startTimes.push(time);
    }
    stop(time) {
      this.stopTimes.push(time);
    }
  }

  class FakeBufferSource extends FakeNode {
    constructor() {
      super("buffer-source");
      this.buffer = null;
      this.startTimes = [];
      this.stopTimes = [];
    }
    start(time) {
      this.startTimes.push(time);
    }
    stop(time) {
      this.stopTimes.push(time);
    }
  }

  class FakeAudioContext {
    constructor() {
      control.constructionAttempts += 1;
      if (control.failNextConstruction) {
        throw new Error("fake AudioContext construction failure (armed)");
      }
      this.state = state;
      this.currentTime = currentTime;
      this.sampleRate = 8000;
      this.destination = { kind: "destination" };
      this.resumeCalls = 0;
      this.closeCalls = 0;
      instances.push(this);
    }
    createGain() {
      const node = new FakeGain();
      gains.push(node);
      return node;
    }
    createBiquadFilter() {
      const node = new FakeBiquadFilter();
      biquads.push(node);
      return node;
    }
    createOscillator() {
      const node = new FakeOscillator();
      oscillators.push(node);
      return node;
    }
    createBufferSource() {
      const node = new FakeBufferSource();
      bufferSources.push(node);
      return node;
    }
    createBuffer(numberOfChannels, length, sampleRate) {
      const channelData = new Float32Array(length);
      const buffer = {
        numberOfChannels,
        length,
        sampleRate,
        channelData,
        getChannelData(channel) {
          if (channel !== 0) throw new Error(`fake buffer only has channel 0, got ${channel}`);
          return channelData;
        },
      };
      buffers.push(buffer);
      return buffer;
    }
    resume() {
      this.resumeCalls += 1;
      this.state = "running";
      if (control.resumeRejects) return Promise.reject(new Error("fake resume rejection"));
      return Promise.resolve();
    }
    close() {
      this.closeCalls += 1;
      if (control.onClose) control.onClose();
      if (control.closeRejects) return Promise.reject(new Error("fake close rejection"));
      this.state = "closed";
      return Promise.resolve();
    }
  }

  return { FakeAudioContext, gains, biquads, oscillators, bufferSources, buffers, instances, control };
}

function makeAudio(fakeOptions = {}, onChange) {
  const fake = makeFakeAudioContext(fakeOptions);
  const audio = createAudio({ win: null, AudioContextCtor: fake.FakeAudioContext, onChange });
  return { fake, audio };
}

function validSpec() {
  return {
    vol: 0.5,
    lowpass: 3000,
    layers: [{ type: "osc", wave: "sine", freq: 220, endFreq: 110, dur: 0.2, vol: 1 }],
  };
}

// --- a. noise seed fallback: (seed >>> 0) || 1 --------------------------------

function playNoiseData(seed) {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const gainsBefore = fake.gains.length;
  assert.equal(gainsBefore, 1, "precondition: only the master gain exists after enabling");
  assert.equal(
    audio.play({ vol: 0.5, lowpass: 3000, layers: [{ type: "noise", dur: 0.05, vol: 1, seed }] }),
    true,
  );
  assert.equal(fake.buffers.length, 1);
  assert.equal(fake.bufferSources.length, 1);
  assert.equal(fake.bufferSources[0].buffer, fake.buffers[0], "the buffer source plays the generated buffer");
  assert.equal(fake.gains.length, gainsBefore + 2, "play() creates the output gain then the layer gain");
  const data = fake.buffers[0].getChannelData(0);
  assert.equal(data.length, Math.floor(8000 * 0.05));
  return Array.from(data);
}

function expectedNoiseSamples(seed, length) {
  let s = (seed >>> 0) || 1;
  const out = [];
  for (let i = 0; i < length; i += 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    out.push(((s / 4294967296) * 2 - 1) * (1 - i / length));
  }
  return out;
}

test("a: seed 0 and seeds whose >>> 0 is 0 generate exactly the seed 1 noise", () => {
  const seed1 = playNoiseData(1);
  assert.ok(seed1.some((value) => value !== 0), "seed 1 noise must be non-trivial, not silence");

  // Pin seed 1 itself to the LCG formula in the source (Float32 storage
  // rounds the double result, hence the sub-1e-6 tolerance per sample).
  const expected = expectedNoiseSamples(1, seed1.length);
  for (let i = 0; i < 5; i += 1) {
    assert.ok(
      Math.abs(seed1[i] - expected[i]) < 1e-6,
      `seed 1 sample ${i}: got ${seed1[i]}, expected ${expected[i]}`,
    );
  }

  // 0 is falsy, so play() substitutes 1 before noiseBuffer is reached.
  // 4294967296, 8589934592 and -4294967296 are truthy, reach noiseBuffer,
  // and exercise its own (seed >>> 0) || 1 fallback there.
  for (const seed of [0, 4294967296, 8589934592, -4294967296]) {
    assert.equal(seed >>> 0, 0, `precondition: seed ${seed} must reduce to 0 under >>> 0`);
  }
  for (const seed of [0, 4294967296, 8589934592, -4294967296]) {
    assert.deepEqual(playNoiseData(seed), seed1, `seed ${seed} must generate exactly the seed 1 data`);
  }

  assert.notDeepEqual(playNoiseData(2), seed1, "seed 2 must differ from seed 1, so the equality above is not vacuous");
});

// --- b. createAudio defaults ---------------------------------------------------

function assertNoCtorDefaults(audio) {
  assert.equal(audio.supported, false);
  assert.equal(audio.enabled, false);
  // Each setEnabled/toggle call below invokes the default onChange
  // (a no-op arrow function). If that default were missing, calling it
  // would throw a TypeError and these assertions would fail outright.
  assert.equal(audio.setEnabled(false), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.setEnabled(true), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.supported, false);
  assert.equal(audio.toggle(), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.play(validSpec()), false);
  assert.doesNotThrow(() => audio.dispose());
  assert.equal(audio.enabled, false);
}

test("b: createAudio() with no argument and with options lacking win/AudioContextCtor/onChange use the defaults without throwing", () => {
  assertNoCtorDefaults(createAudio());
  assertNoCtorDefaults(createAudio({}));
  assertNoCtorDefaults(createAudio(undefined));
  assertNoCtorDefaults(createAudio({ win: undefined, AudioContextCtor: undefined, onChange: undefined }));
  assertNoCtorDefaults(createAudio({ win: {} }));
});

test("b: options with win.AudioContext but no AudioContextCtor/onChange construct from win and the default onChange is callable on every transition", () => {
  const fake = makeFakeAudioContext();
  const audio = createAudio({ win: { AudioContext: fake.FakeAudioContext } });

  assert.equal(audio.supported, true, "win.AudioContext alone must count as supported");
  assert.equal(fake.instances.length, 0, "construction stays lazy until setEnabled(true)");

  assert.equal(audio.setEnabled(true), true);
  assert.equal(audio.enabled, true);
  assert.equal(fake.instances.length, 1, "exactly one context, from win.AudioContext");
  assert.equal(fake.control.constructionAttempts, 1);
  assert.equal(fake.gains.length, 1, "only the master gain exists before any play()");

  assert.equal(audio.setEnabled(false), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.toggle(), true);
  assert.equal(audio.enabled, true);
  assert.equal(fake.instances.length, 1, "re-enabling reuses the cached context");
  assert.equal(fake.control.constructionAttempts, 1);

  audio.dispose();
  assert.equal(audio.enabled, false);
});

test("b: options with AudioContextCtor but no win/onChange use the supplied constructor and the default onChange is callable", () => {
  const fake = makeFakeAudioContext();
  const audio = createAudio({ AudioContextCtor: fake.FakeAudioContext });

  assert.equal(audio.supported, true);
  assert.equal(audio.setEnabled(true), true);
  assert.equal(audio.enabled, true);
  assert.equal(fake.instances.length, 1);
  assert.equal(fake.control.constructionAttempts, 1);

  assert.equal(audio.setEnabled(false), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.toggle(), true);
  assert.equal(audio.enabled, true);
  assert.equal(fake.instances.length, 1, "re-enabling reuses the cached context");

  audio.dispose();
  assert.equal(audio.enabled, false);
});

// --- c. play() with no obtainable AudioContext (line 67) -----------------------

test("c: play() returns false when no AudioContext can be obtained, even though enabled is true", () => {
  // Normally enabled=true implies a cached context exists, so ensure()
  // cannot return null inside play(). The one reachable exception: a
  // close() hook that re-enables during dispose(). dispose() sets
  // on=false, calls ac.close(), and only afterwards clears ac/master;
  // re-enabling inside close() flips on back to true, and dispose()
  // then drops ac anyway. Arming the constructor to fail next makes
  // play()'s ensure() return null on exactly that state.
  let audio;
  const fake = makeFakeAudioContext();
  const changes = [];
  audio = createAudio({
    win: null,
    AudioContextCtor: fake.FakeAudioContext,
    onChange: (enabled, reason) => changes.push([enabled, reason]),
  });
  fake.control.onClose = () => {
    audio.setEnabled(true);
  };

  assert.equal(audio.setEnabled(true), true);
  assert.equal(fake.control.constructionAttempts, 1);
  assert.equal(fake.gains.length, 1, "precondition: only the master gain exists");

  fake.control.failNextConstruction = true;
  audio.dispose();

  assert.equal(audio.enabled, true, "precondition: re-enabled inside close(), so play() passes the on/spec checks");
  assert.equal(fake.control.constructionAttempts, 1, "the re-enable inside close() reused the cached context");

  let result;
  assert.doesNotThrow(() => {
    result = audio.play(validSpec());
  }, "play() must return false, not throw, when ensure() yields no context");
  assert.equal(result, false);
  assert.equal(fake.control.constructionAttempts, 2, "play() attempted exactly one new construction");
  assert.equal(fake.instances.length, 1, "the throwing construction produced no context");
  assert.equal(audio.supported, false, "the failed construction marks audio unsupported");
  assert.equal(fake.gains.length, 1, "no output gain was created");
  assert.equal(fake.biquads.length, 0);
  assert.equal(fake.oscillators.length, 0);
  assert.equal(fake.bufferSources.length, 0);
  assert.equal(fake.buffers.length, 0);

  // failed is now latched, so a second play() short-circuits in ensure()
  // without another construction attempt and still returns false.
  assert.equal(audio.play(validSpec()), false);
  assert.equal(fake.control.constructionAttempts, 2, "a latched failure must not retry construction");
  assert.deepEqual(changes, [
    [true, "on"],
    [true, "on"],
  ]);
});

// --- d. lowpass default 4000 and floor 80 --------------------------------------

test("d: a layers spec without lowpass sets the filter frequency to exactly 4000", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);

  // Layers spec (no lowpass key at all): normalizeSpec returns it as-is,
  // so play()'s own `spec.lowpass || 4000` fallback must supply 4000.
  const spec = { vol: 0.5, layers: [{ type: "osc", wave: "sine", freq: 220, dur: 0.2 }] };
  assert.equal(Object.hasOwn(spec, "lowpass"), false, "precondition: lowpass key absent");
  assert.equal(audio.play(spec), true);

  assert.equal(fake.biquads.length, 1);
  assert.equal(fake.biquads[0].type, "lowpass");
  assert.equal(fake.biquads[0].frequency.value, 4000);
  assert.deepEqual(fake.biquads[0].frequency.calls, [], "filter frequency is set by value assignment, not automation");
});

test("d: lowpass 0 uses 4000, and lowpass below 80 is clamped to exactly 80", () => {
  const cases = [
    [0, 4000],
    [79, 80],
    [80, 80],
    [81, 81],
    [3000, 3000],
  ];
  for (const [lowpass, expected] of cases) {
    const { fake, audio } = makeAudio();
    assert.equal(audio.setEnabled(true), true);
    const spec = { vol: 0.5, lowpass, layers: [{ type: "osc", wave: "sine", freq: 220, dur: 0.2 }] };
    assert.equal(audio.play(spec), true, `lowpass ${lowpass} must play`);
    assert.equal(fake.biquads.length, 1);
    assert.equal(fake.biquads[0].type, "lowpass");
    assert.equal(fake.biquads[0].frequency.value, expected, `lowpass ${lowpass} must set frequency to exactly ${expected}`);
    assert.deepEqual(fake.biquads[0].frequency.calls, []);
  }
});

// --- e. layers loops: empty / missing / vanishing layers, dur defaults ---------

test("e: a spec with an empty layers array schedules nothing, does not throw, and ramps out at t + 0.05", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;
  assert.equal(gainsBefore, 1, "precondition: only the master gain exists after enabling");

  let result;
  assert.doesNotThrow(() => {
    result = audio.play({ vol: 0.5, lowpass: 3000, layers: [] });
  });
  assert.equal(result, true);

  assert.equal(fake.biquads.length, 1, "the output chain (filter + gain) is still created");
  assert.equal(fake.biquads[0].frequency.value, 3000);
  assert.equal(fake.oscillators.length, 0, "no oscillator scheduled");
  assert.equal(fake.bufferSources.length, 0, "no buffer source scheduled");
  assert.equal(fake.buffers.length, 0);
  assert.equal(fake.gains.length, gainsBefore + 1, "only the output gain was added, no layer gains");
  assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.05 },
  ]);
});

test("e: a spec with no layers property is synthesised by normalizeSpec into one sine osc layer", () => {
  // Ordinary missing-layers specs never reach play()'s loops layer-less:
  // normalizeSpec replaces the absent array with one osc layer
  // (freq 220, endFreq 220 * 0.6, dur 0.3). Pin that exact synthesis.
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;

  const spec = { vol: 0.5, lowpass: 3000 };
  assert.equal(Object.hasOwn(spec, "layers"), false, "precondition: layers key absent");
  assert.equal(audio.play(spec), true);

  assert.equal(fake.biquads.length, 1);
  assert.equal(fake.biquads[0].frequency.value, 3000);
  assert.equal(fake.oscillators.length, 1);
  assert.equal(fake.bufferSources.length, 0);
  const osc = fake.oscillators[0];
  assert.equal(osc.type, "sine");
  assert.deepEqual(osc.frequency.calls, [
    { method: "setValueAtTime", value: 220, time: t },
    { method: "exponentialRampToValueAtTime", value: 220 * 0.6, time: t + 0.3 },
  ]);
  assert.deepEqual(osc.startTimes, [t]);
  assert.deepEqual(osc.stopTimes, [t + 0.3 + 0.03]);
  assert.equal(fake.gains.length, gainsBefore + 2, "output gain plus the synthesised layer gain");
  assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.3 },
  ]);
});

test("e: layers disappearing after normalizeSpec exercises the spec.layers || [] fallback in both loops", () => {
  // normalizeSpec always supplies an array for ordinary specs, so the
  // `|| []` fallbacks are reachable only if layers vanishes between
  // normalizeSpec's Array.isArray check and play()'s loops. A getter
  // returning the array on first access and undefined afterwards
  // simulates exactly that, pinning both fallbacks: play() must
  // schedule nothing, throw nothing, and keep longest at its 0.05 floor.
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;

  let layersAccesses = 0;
  const spec = { vol: 0.5, lowpass: 3000 };
  Object.defineProperty(spec, "layers", {
    enumerable: true,
    configurable: true,
    get() {
      layersAccesses += 1;
      return layersAccesses === 1 ? [{ type: "osc", wave: "sine", freq: 220, dur: 0.2 }] : undefined;
    },
  });

  let result;
  assert.doesNotThrow(() => {
    result = audio.play(spec);
  });
  assert.equal(result, true);
  assert.equal(layersAccesses, 3, "normalizeSpec check plus the two play() loops read layers exactly three times");

  assert.equal(fake.biquads.length, 1);
  assert.equal(fake.biquads[0].frequency.value, 3000);
  assert.equal(fake.oscillators.length, 0, "the vanished layer must not be scheduled");
  assert.equal(fake.bufferSources.length, 0);
  assert.equal(fake.buffers.length, 0);
  assert.equal(fake.gains.length, gainsBefore + 1, "only the output gain was added");
  assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.05 },
  ]);
});

test("e: an osc layer without dur uses 0.1 for the longest-duration envelope but 0.2 for its own stop time", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;

  const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "osc", wave: "sine", freq: 220, vol: 1 }] };
  assert.equal(audio.play(spec), true);

  assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.1 },
  ], "missing dur must contribute exactly 0.1 to the longest-duration computation");

  assert.equal(fake.oscillators.length, 1);
  const osc = fake.oscillators[0];
  assert.deepEqual(osc.startTimes, [t]);
  assert.deepEqual(osc.stopTimes, [t + 0.2 + 0.03], "the osc stop default is the separate 0.2");
});

test("e: a noise layer without dur uses 0.1 for the envelope and 0.08 for its buffer length", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;

  const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "noise", vol: 1, seed: 7 }] };
  assert.equal(audio.play(spec), true);

  assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.1 },
  ]);
  assert.equal(fake.buffers.length, 1);
  assert.equal(fake.buffers[0].length, Math.floor(8000 * 0.08));
  assert.equal(fake.bufferSources.length, 1);
  assert.deepEqual(fake.bufferSources[0].startTimes, [t]);
  assert.deepEqual(fake.bufferSources[0].stopTimes, [], "noise sources are never stopped by play()");
  assert.equal(fake.oscillators.length, 0);
});

test("e: without-dur default 0.1 does not shorten a longer explicit dur, and dur 0 also falls back to 0.1", () => {
  // Longer explicit dur wins the max().
  {
    const { fake, audio } = makeAudio();
    assert.equal(audio.setEnabled(true), true);
    const t = fake.instances[0].currentTime;
    const gainsBefore = fake.gains.length;
    const spec = {
      vol: 0.5,
      lowpass: 3000,
      layers: [
        { type: "osc", wave: "sine", freq: 220, dur: 0.3 },
        { type: "noise", vol: 1, seed: 7 },
      ],
    };
    assert.equal(audio.play(spec), true);
    assert.deepEqual(fake.gains[gainsBefore].gain.calls, [
      { method: "setValueAtTime", value: 0.0001, time: t },
      { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
      { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.3 },
    ]);
    assert.equal(fake.buffers[0].length, Math.floor(8000 * 0.08), "the dur-less noise layer still buffers 0.08s");
  }

  // dur: 0 is falsy, so both the envelope (0.1) and osc stop (0.2)
  // fall back exactly as a missing dur does.
  {
    const { fake, audio } = makeAudio();
    assert.equal(audio.setEnabled(true), true);
    const t = fake.instances[0].currentTime;
    const gainsBefore = fake.gains.length;
    const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "osc", wave: "sine", freq: 220, dur: 0 }] };
    assert.equal(audio.play(spec), true);
    assert.deepEqual(fake.gains[gainsBefore].gain.calls[2], {
      method: "exponentialRampToValueAtTime",
      value: 0.0001,
      time: t + 0.1,
    });
    assert.deepEqual(fake.oscillators[0].stopTimes, [t + 0.2 + 0.03]);
  }
});

// --- f. endFreq ramp -------------------------------------------------------------

test("f: an osc layer with endFreq and dur ramps frequency to endFreq at t + dur", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;

  const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "osc", wave: "sine", freq: 220, endFreq: 110, dur: 0.4 }] };
  assert.equal(audio.play(spec), true);

  assert.equal(fake.oscillators.length, 1);
  const osc = fake.oscillators[0];
  assert.deepEqual(osc.frequency.calls, [
    { method: "setValueAtTime", value: 220, time: t },
    { method: "exponentialRampToValueAtTime", value: 110, time: t + 0.4 },
  ]);
  assert.deepEqual(osc.startTimes, [t]);
  assert.deepEqual(osc.stopTimes, [t + 0.4 + 0.03]);
});

test("f: an osc layer with endFreq but no dur ramps to endFreq at t + 0.2, as does dur 0", () => {
  for (const layer of [
    { type: "osc", wave: "sine", freq: 220, endFreq: 99 },
    { type: "osc", wave: "sine", freq: 220, endFreq: 99, dur: 0 },
  ]) {
    const { fake, audio } = makeAudio();
    assert.equal(audio.setEnabled(true), true);
    const t = fake.instances[0].currentTime;
    assert.equal(audio.play({ vol: 0.5, lowpass: 3000, layers: [layer] }), true);
    assert.equal(fake.oscillators.length, 1);
    const osc = fake.oscillators[0];
    assert.deepEqual(osc.frequency.calls, [
      { method: "setValueAtTime", value: 220, time: t },
      { method: "exponentialRampToValueAtTime", value: 99, time: t + 0.2 },
    ]);
    assert.deepEqual(osc.stopTimes, [t + 0.2 + 0.03]);
  }
});

test("f: an osc layer without endFreq (or with endFreq 0) schedules no frequency ramp", () => {
  for (const layer of [
    { type: "osc", wave: "sine", freq: 220, dur: 0.4 },
    { type: "osc", wave: "sine", freq: 220, endFreq: 0, dur: 0.4 },
  ]) {
    const { fake, audio } = makeAudio();
    assert.equal(audio.setEnabled(true), true);
    const t = fake.instances[0].currentTime;
    assert.equal(audio.play({ vol: 0.5, lowpass: 3000, layers: [layer] }), true);
    assert.equal(fake.oscillators.length, 1);
    const osc = fake.oscillators[0];
    assert.deepEqual(osc.frequency.calls, [
      { method: "setValueAtTime", value: 220, time: t },
    ], "no exponentialRampToValueAtTime may be scheduled without a truthy endFreq");
    assert.deepEqual(osc.startTimes, [t]);
    assert.deepEqual(osc.stopTimes, [t + 0.4 + 0.03]);
  }
});

// --- g. anonymous .catch callbacks and the default onChange ----------------------
//
// audio.mjs has no onended/cleanup callbacks. Its anonymous callbacks are
// the default onChange (line 41, exercised in section b above) and the
// () => {} rejection handlers attached to resume() in setEnabled (line
// 109) and play() (line 69), and to close() in dispose() (line 115).
// Returning rejected promises from the fake triggers those handlers;
// attaching an unhandledRejection collector makes a missing .catch
// observable as a test failure instead of a silent pass.

async function flushTurns() {
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
}

function collectUnhandledRejections() {
  const reasons = [];
  const handler = (reason) => {
    reasons.push(reason instanceof Error ? reason.message : String(reason));
  };
  process.on("unhandledRejection", handler);
  return {
    reasons,
    stop() {
      process.off("unhandledRejection", handler);
    },
  };
}

test("g: setEnabled(true) on a suspended context swallows a resume() rejection via its .catch callback", async () => {
  const changes = [];
  const { fake, audio } = makeAudio({ state: "suspended" }, (enabled, reason) => changes.push([enabled, reason]));
  const ac = fake.instances[0];
  assert.equal(ac, undefined, "precondition: context is lazy, nothing constructed yet");

  fake.control.resumeRejects = true;
  const collector = collectUnhandledRejections();
  try {
    let result;
    assert.doesNotThrow(() => {
      result = audio.setEnabled(true);
    });
    assert.equal(result, true);
    assert.equal(audio.enabled, true);
    assert.equal(fake.instances.length, 1);
    assert.equal(fake.instances[0].resumeCalls, 1, "setEnabled(true) resumed the suspended context exactly once");
    assert.deepEqual(changes, [[true, "on"]]);
    await flushTurns();
    assert.deepEqual(collector.reasons, [], "the resume() rejection must be handled by the .catch callback");
  } finally {
    collector.stop();
  }
});

test("g: play() on a suspended context swallows a resume() rejection via its .catch callback and still plays", async () => {
  const { fake, audio } = makeAudio({ state: "suspended" });
  assert.equal(audio.setEnabled(true), true);
  const ac = fake.instances[0];
  assert.equal(ac.resumeCalls, 1, "precondition: setEnabled(true) resumed once");
  const t = ac.currentTime;

  fake.control.resumeRejects = true;
  ac.state = "suspended";
  ac.resumeCalls = 0;

  const collector = collectUnhandledRejections();
  try {
    let result;
    assert.doesNotThrow(() => {
      result = audio.play(validSpec());
    });
    assert.equal(result, true);
    assert.equal(ac.resumeCalls, 1, "play() resumed the suspended context exactly once");
    assert.equal(fake.oscillators.length, 1, "the layer was still scheduled despite the rejected resume()");
    assert.deepEqual(fake.oscillators[0].startTimes, [t]);
    await flushTurns();
    assert.deepEqual(collector.reasons, [], "the resume() rejection must be handled by the .catch callback");
  } finally {
    collector.stop();
  }
});

test("g: dispose() swallows a close() rejection via its .catch callback", async () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const ac = fake.instances[0];
  assert.equal(audio.enabled, true, "precondition: enabled before dispose");

  fake.control.closeRejects = true;
  const collector = collectUnhandledRejections();
  try {
    assert.doesNotThrow(() => {
      audio.dispose();
    });
    assert.equal(audio.enabled, false);
    assert.equal(ac.closeCalls, 1, "close() was attempted exactly once");
    assert.equal(audio.supported, true, "a rejected close() does not latch the failed flag");
    await flushTurns();
    assert.deepEqual(collector.reasons, [], "the close() rejection must be handled by the .catch callback");

    // The context reference was dropped, so a second dispose() must not
    // attempt close() (and its rejection) again.
    audio.dispose();
    assert.equal(ac.closeCalls, 1);
  } finally {
    collector.stop();
  }
});
