import test from "node:test";
import assert from "node:assert/strict";
import { createAudio, normalizeSpec } from "../../../runtime/core/audio.mjs";

// A recording fake AudioContext. It captures every node the production code
// creates, every connect() target, every AudioParam automation call and every
// start/stop time so tests can assert on the exact graph and envelope.
function makeFakeAudioContext({ withCompressor = true, state = "running" } = {}) {
  const gains = [];
  const biquads = [];
  const oscillators = [];
  const bufferSources = [];
  const buffers = [];
  const compressors = [];
  const instances = [];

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

  class FakeCompressor extends FakeNode {
    constructor() {
      super("compressor");
    }
  }

  class FakeAudioContext {
    constructor() {
      this.state = state;
      this.currentTime = 1;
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
    createDynamicsCompressor() {
      const node = new FakeCompressor();
      compressors.push(node);
      return node;
    }
    createOscillator() {
      const node = new FakeOscillator();
      oscillators.push(node);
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
    createBufferSource() {
      const node = new FakeBufferSource();
      bufferSources.push(node);
      return node;
    }
    resume() {
      this.resumeCalls += 1;
      this.state = "running";
      return Promise.resolve();
    }
    close() {
      this.closeCalls += 1;
      this.state = "closed";
      return Promise.resolve();
    }
  }

  if (!withCompressor) delete FakeAudioContext.prototype.createDynamicsCompressor;

  return { FakeAudioContext, gains, biquads, oscillators, bufferSources, buffers, compressors, instances };
}

function enabledAudio(fakeOptions = {}, onChange) {
  const fake = makeFakeAudioContext(fakeOptions);
  const audio = createAudio({ win: null, AudioContextCtor: fake.FakeAudioContext, onChange });
  return { fake, audio };
}

// --- a. normalizeSpec -----------------------------------------------------

test("normalizeSpec clamps dur to [0.05, 1.5] and uses seconds when dur is missing", () => {
  assert.equal(normalizeSpec({ dur: 0 }).layers[0].dur, 0.05);
  assert.equal(normalizeSpec({ dur: 9 }).layers[0].dur, 1.5);
  assert.equal(normalizeSpec({ dur: 0.7 }).layers[0].dur, 0.7);
  assert.equal(normalizeSpec({ seconds: 0.8 }).layers[0].dur, 0.8);
  assert.equal(normalizeSpec({ dur: 0.2, seconds: 0.9 }).layers[0].dur, 0.2, "dur takes precedence over seconds");
});

test("normalizeSpec clamps freq to [40, 1200], uses hz when freq is missing, and defaults endFreq to freq * 0.6", () => {
  assert.equal(normalizeSpec({ freq: 1 }).layers[0].freq, 40);
  assert.equal(normalizeSpec({ freq: 99999 }).layers[0].freq, 1200);
  assert.equal(normalizeSpec({ freq: 440 }).layers[0].freq, 440);
  assert.equal(normalizeSpec({ hz: 500 }).layers[0].freq, 500);
  assert.equal(normalizeSpec({ freq: 300, hz: 900 }).layers[0].freq, 300, "freq takes precedence over hz");

  const withDefaultEnd = normalizeSpec({ freq: 500 });
  assert.equal(withDefaultEnd.layers[0].freq, 500);
  assert.equal(withDefaultEnd.layers[0].endFreq, 300);
});

test("normalizeSpec clamps gain to 0.6 and uses vol when gain is missing", () => {
  assert.equal(normalizeSpec({ gain: 5 }).vol, 0.6);
  assert.equal(normalizeSpec({ gain: 0.35 }).vol, 0.35);
  assert.equal(normalizeSpec({ vol: 0.4 }).vol, 0.4);
  assert.equal(normalizeSpec({ gain: 0.3, vol: 0.5 }).vol, 0.3, "gain takes precedence over vol");
});

test("normalizeSpec clamps lowpass to [200, 8000]", () => {
  assert.equal(normalizeSpec({ lowpass: 10 }).lowpass, 200);
  assert.equal(normalizeSpec({ lowpass: 99999 }).lowpass, 8000);
  assert.equal(normalizeSpec({ lowpass: 3000 }).lowpass, 3000);
});

test("normalizeSpec falls back to defaults for non-finite or non-number fields", () => {
  for (const bad of [NaN, Infinity, "3"]) {
    const primary = normalizeSpec({ dur: bad, freq: bad, gain: bad, lowpass: bad });
    assert.equal(primary.layers[0].dur, 0.3, `dur must default for ${String(bad)}`);
    assert.equal(primary.layers[0].freq, 220, `freq must default for ${String(bad)}`);
    assert.equal(primary.vol, 0.25, `vol must default for ${String(bad)}`);
    assert.equal(primary.lowpass, 2400, `lowpass must default for ${String(bad)}`);

    const aliased = normalizeSpec({ seconds: bad, hz: bad, vol: bad, lowpass: bad });
    assert.equal(aliased.layers[0].dur, 0.3, `seconds must default for ${String(bad)}`);
    assert.equal(aliased.layers[0].freq, 220, `hz must default for ${String(bad)}`);
    assert.equal(aliased.vol, 0.25, `vol alias must default for ${String(bad)}`);
    assert.equal(aliased.lowpass, 2400, `lowpass alias case must default for ${String(bad)}`);
  }
});

test("normalizeSpec returns null for null/non-objects and returns layers specs by identity", () => {
  for (const bad of [null, undefined, 0, 42, "spec", true]) {
    assert.equal(normalizeSpec(bad), null, `normalizeSpec(${String(bad)}) must be null`);
  }
  assert.equal(normalizeSpec(() => {}), null);

  const layered = { vol: 3, lowpass: 3000, layers: [{ type: "noise", dur: 0.1, seed: 7 }] };
  assert.equal(normalizeSpec(layered), layered, "a spec with a layers array is returned as the same object");
  assert.equal(normalizeSpec(layered).vol, 3, "layers specs bypass simple-spec normalisation unchanged");
});

// --- b. master chain ------------------------------------------------------

test("setEnabled(true) creates a 0.5 master gain connected through a compressor to destination", () => {
  const { fake, audio } = enabledAudio();
  assert.equal(audio.setEnabled(true), true);

  assert.equal(fake.instances.length, 1);
  const ac = fake.instances[0];
  assert.equal(fake.gains.length, 1, "only the master gain exists before any play()");
  const master = fake.gains[0];
  assert.equal(master.gain.value, 0.5);

  assert.equal(fake.compressors.length, 1);
  const compressor = fake.compressors[0];
  assert.equal(master.connections.length, 1);
  assert.equal(master.connections[0], compressor);
  assert.equal(compressor.connections.length, 1);
  assert.equal(compressor.connections[0], ac.destination);
});

test("without createDynamicsCompressor the master gain connects directly to destination", () => {
  const { fake, audio } = enabledAudio({ withCompressor: false });
  assert.equal(audio.setEnabled(true), true);

  const ac = fake.instances[0];
  assert.equal(typeof ac.createDynamicsCompressor, "undefined", "fake precondition: no compressor factory");
  assert.equal(fake.compressors.length, 0);
  const master = fake.gains[0];
  assert.equal(master.gain.value, 0.5);
  assert.equal(master.connections.length, 1);
  assert.equal(master.connections[0], ac.destination);
});

// --- c. seeded noise determinism + fade-out -------------------------------

function playNoise(seed) {
  const { fake, audio } = enabledAudio();
  assert.equal(audio.setEnabled(true), true);
  const dur = 0.05;
  assert.equal(
    audio.play({ vol: 0.5, lowpass: 3000, layers: [{ type: "noise", dur, vol: 1, seed }] }),
    true,
  );
  assert.equal(fake.buffers.length, 1);
  assert.equal(fake.bufferSources.length, 1);
  assert.equal(fake.bufferSources[0].buffer, fake.buffers[0], "the buffer source plays the generated buffer");
  const data = fake.buffers[0].getChannelData(0);
  assert.equal(data.length, Math.floor(8000 * dur));
  assert.ok(data.length >= 100, "chosen dur must give at least 100 samples at 8000 Hz");
  return data;
}

test("noise layer with the same seed produces identical data across instances, different data for a different seed", () => {
  const first = playNoise(42);
  const second = playNoise(42);
  const differentSeed = playNoise(43);

  assert.notEqual(first, second, "each instance generates its own buffer");
  assert.deepEqual(Array.from(first), Array.from(second));
  assert.notDeepEqual(Array.from(first), Array.from(differentSeed));
});

test("noise samples are all within [-1, 1] and fade out by the last sample", () => {
  const data = playNoise(42);
  for (let i = 0; i < data.length; i += 1) {
    assert.ok(Math.abs(data[i]) <= 1, `sample ${i} magnitude ${Math.abs(data[i])} exceeds 1`);
  }
  const firstNonZeroIndex = data.findIndex((value) => value !== 0);
  assert.notEqual(firstNonZeroIndex, -1, "noise must contain a non-zero sample");
  assert.ok(
    Math.abs(data[data.length - 1]) < Math.abs(data[firstNonZeroIndex]),
    "last sample must be smaller in magnitude than the first non-zero sample (fade-out)",
  );
});

// --- d. play() envelope ---------------------------------------------------

function playAndCaptureOutGain(spec) {
  const { fake, audio } = enabledAudio();
  assert.equal(audio.setEnabled(true), true);
  const gainsBefore = fake.gains.length;
  assert.equal(audio.play(spec), true);
  assert.ok(fake.gains.length > gainsBefore, "play() must create its output gain");
  // play() creates the output gain first, then the per-layer gains.
  return { fake, audio, out: fake.gains[gainsBefore] };
}

test("play() ramps the output gain to the clamped vol then to 0.0001 at currentTime + longest dur", () => {
  const layers = [
    { type: "osc", wave: "sine", freq: 220, endFreq: 110, dur: 0.25 },
    { type: "noise", dur: 0.1, seed: 5 },
  ];
  const longest = 0.25;

  for (const [specVol, expectedVol] of [[3, 1], [0, 0.0002]]) {
    const { out } = playAndCaptureOutGain({ vol: specVol, lowpass: 3000, layers });
    assert.deepEqual(out.gain.calls, [
      { method: "setValueAtTime", value: 0.0001, time: 1 },
      { method: "exponentialRampToValueAtTime", value: expectedVol, time: 1 + 0.008 },
      { method: "exponentialRampToValueAtTime", value: 0.0001, time: 1 + longest },
    ]);
  }
});

test("play() stops an osc layer's oscillator at currentTime + dur + 0.03", () => {
  const dur = 0.4;
  const { fake } = playAndCaptureOutGain({
    vol: 0.5,
    lowpass: 3000,
    layers: [{ type: "osc", wave: "sine", freq: 330, endFreq: 165, dur }],
  });
  assert.equal(fake.oscillators.length, 1);
  const osc = fake.oscillators[0];
  assert.deepEqual(osc.startTimes, [1]);
  assert.deepEqual(osc.stopTimes, [1 + dur + 0.03]);
});

// --- e. resume on suspended play + dispose --------------------------------

test("play() resumes a suspended context; dispose() closes it and disables further play", () => {
  const { fake, audio } = enabledAudio({ state: "suspended" });
  const spec = { vol: 0.5, lowpass: 3000, layers: [{ type: "osc", freq: 220, endFreq: 110, dur: 0.2 }] };
  assert.equal(audio.setEnabled(true), true);

  const ac = fake.instances[0];
  assert.equal(ac.resumeCalls, 1, "setEnabled(true) resumes a suspended context");

  // Isolate play()'s own resume: suspend again and reset the counter.
  ac.state = "suspended";
  ac.resumeCalls = 0;
  assert.equal(audio.play(spec), true);
  assert.equal(ac.resumeCalls, 1, "play() must call resume() on a suspended context");

  audio.dispose();
  assert.equal(ac.closeCalls, 1, "dispose() must call close()");
  assert.equal(audio.enabled, false);

  const gainsAfterDispose = fake.gains.length;
  const oscillatorsAfterDispose = fake.oscillators.length;
  assert.equal(audio.play(spec), false, "play() after dispose() must return false");
  assert.equal(fake.gains.length, gainsAfterDispose, "play() after dispose() must not create nodes");
  assert.equal(fake.oscillators.length, oscillatorsAfterDispose);
});

// --- f. onChange reasons --------------------------------------------------

test("onChange receives (true, \"on\") then (false, \"off\") for setEnabled(true) then toggle()", () => {
  const changes = [];
  const { audio } = enabledAudio({}, (enabled, reason) => changes.push([enabled, reason]));

  assert.equal(audio.setEnabled(true), true);
  assert.equal(audio.enabled, true);
  assert.equal(audio.toggle(), false);
  assert.equal(audio.enabled, false);

  assert.deepEqual(changes, [[true, "on"], [false, "off"]]);
});

test("seed 42 noise matches the documented LCG golden samples (pins the generator, not just its determinism)", () => {
  const data = playNoise(42); // 400 samples; sample i is scaled by (1 - i/400)
  const golden = [-0.49530965043231845, -0.821690534404479, 0.1537895844806917];
  golden.forEach((v, i) => assert.ok(Math.abs(data[i] - v) < 1e-6, `sample ${i}: ${data[i]} vs ${v}`));
});
