import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../../../runtime/core/audio.mjs";

// Failure / default branches of runtime/core/audio.mjs, complementary to
// audio-detail.test.mjs (which covers normalizeSpec, the master/compressor
// chain, seeded noise, the play() envelope with explicit fields, resume on
// suspended play(), ordinary dispose(), and onChange "on"/"off").
//
// This file's fake records every created node and every AudioParam /
// start / stop call, and can be configured to throw from createBiquadFilter
// or from close(), so the failure branches can be asserted exactly.
// It deliberately has no createDynamicsCompressor: master goes straight
// to destination (that branch is exercised by audio-detail.test.mjs).
function makeFakeAudioContext(fakeOptions = {}) {
  const {
    state = "running",
    currentTime = 2.5,
    throwOnBiquadFilter = false,
    closeThrowsSync = false,
  } = fakeOptions;

  const gains = [];
  const biquads = [];
  const oscillators = [];
  const bufferSources = [];
  const buffers = [];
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

  class FakeAudioContext {
    constructor() {
      this.state = state;
      this.currentTime = currentTime;
      this.sampleRate = 8000;
      this.destination = { kind: "destination" };
      this.resumeCalls = 0;
      this.closeCalls = 0;
      this.biquadAttempts = 0;
      instances.push(this);
    }
    createGain() {
      const node = new FakeGain();
      gains.push(node);
      return node;
    }
    createBiquadFilter() {
      this.biquadAttempts += 1;
      if (throwOnBiquadFilter) throw new Error("fake createBiquadFilter failure");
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
      return Promise.resolve();
    }
    close() {
      this.closeCalls += 1;
      if (closeThrowsSync) throw new Error("fake close failure");
      this.state = "closed";
      return Promise.resolve();
    }
  }

  return { FakeAudioContext, gains, biquads, oscillators, bufferSources, buffers, instances };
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

// --- a. constructor throws --------------------------------------------------

test("a: constructor that throws makes supported false, setEnabled(true) returns false with (false, \"unsupported\"), and is never retried", () => {
  let constructions = 0;
  class ThrowingAudioContext {
    constructor() {
      constructions += 1;
      throw new Error("fake AudioContext constructor failure");
    }
  }
  const changes = [];
  const audio = createAudio({
    win: null,
    AudioContextCtor: ThrowingAudioContext,
    onChange: (enabled, reason) => changes.push([enabled, reason]),
  });

  assert.equal(audio.supported, true, "before any attempt, a supplied constructor counts as supported");
  assert.equal(constructions, 0, "construction is lazy: nothing attempted before setEnabled(true)");

  assert.equal(audio.setEnabled(true), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.supported, false, "after the throwing construction, supported must become false");
  assert.equal(constructions, 1);
  assert.deepEqual(changes, [[false, "unsupported"]]);

  assert.equal(audio.setEnabled(true), false, "a second setEnabled(true) must still return false");
  assert.equal(audio.enabled, false);
  assert.equal(audio.supported, false);
  assert.equal(constructions, 1, "the failed constructor must not be called again");
  assert.deepEqual(changes, [
    [false, "unsupported"],
    [false, "unsupported"],
  ]);
});

// --- b. webkit fallback / empty window --------------------------------------

test("b: with no AudioContextCtor, win.webkitAudioContext is used: supported is true and setEnabled(true) returns true", () => {
  const fake = makeFakeAudioContext();
  const changes = [];
  const audio = createAudio({
    win: { webkitAudioContext: fake.FakeAudioContext },
    onChange: (enabled, reason) => changes.push([enabled, reason]),
  });

  assert.equal(audio.supported, true, "webkitAudioContext alone must count as supported");
  assert.equal(fake.instances.length, 0, "still lazy before setEnabled(true)");

  assert.equal(audio.setEnabled(true), true);
  assert.equal(audio.enabled, true);
  assert.equal(audio.supported, true);
  assert.equal(fake.instances.length, 1, "exactly one context from the webkit constructor");
  assert.equal(fake.gains.length, 1, "the master gain of that context");
  assert.deepEqual(changes, [[true, "on"]]);
});

test("b: with win = {} supported is false and setEnabled(true) returns false", () => {
  const changes = [];
  const audio = createAudio({
    win: {},
    onChange: (enabled, reason) => changes.push([enabled, reason]),
  });

  assert.equal(audio.supported, false);
  assert.equal(audio.setEnabled(true), false);
  assert.equal(audio.enabled, false);
  assert.equal(audio.supported, false);
  assert.deepEqual(changes, [[false, "unsupported"]]);
});

// --- c. play() while disabled / with invalid spec ---------------------------

test("c: play(spec) returns false and constructs nothing while disabled", () => {
  const { fake, audio } = makeAudio();

  assert.equal(audio.enabled, false, "precondition: audio starts disabled");
  assert.equal(audio.play(validSpec()), false);
  assert.equal(fake.instances.length, 0, "a disabled play() must not even construct the context");
  assert.equal(fake.gains.length, 0);
  assert.equal(fake.biquads.length, 0);
  assert.equal(fake.oscillators.length, 0);
  assert.equal(fake.bufferSources.length, 0);
  assert.equal(fake.buffers.length, 0);
});

test("c: play(null) and play(42) return false when enabled and construct no new nodes", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  assert.equal(fake.instances.length, 1);
  const before = {
    gains: fake.gains.length,
    biquads: fake.biquads.length,
    oscillators: fake.oscillators.length,
    bufferSources: fake.bufferSources.length,
    buffers: fake.buffers.length,
  };
  assert.equal(before.gains, 1, "precondition: only the master gain exists after enabling");

  assert.equal(audio.play(null), false);
  assert.equal(audio.play(42), false);

  assert.equal(fake.instances.length, 1);
  assert.equal(fake.gains.length, before.gains);
  assert.equal(fake.biquads.length, before.biquads);
  assert.equal(fake.oscillators.length, before.oscillators);
  assert.equal(fake.bufferSources.length, before.bufferSources);
  assert.equal(fake.buffers.length, before.buffers);
  assert.equal(audio.enabled, true, "invalid specs must not disable audio");

  // Control: the same enabled instance does play a valid spec, so the
  // false results above are due to the invalid spec, not a broken play().
  assert.equal(audio.play(validSpec()), true);
  assert.equal(fake.biquads.length, before.biquads + 1);
  assert.equal(fake.oscillators.length, before.oscillators + 1);
});

// --- d. createBiquadFilter throws inside play -------------------------------

test("d: when createBiquadFilter throws inside play, play returns false and does not throw", () => {
  const { fake, audio } = makeAudio({ throwOnBiquadFilter: true });
  assert.equal(audio.setEnabled(true), true, "enabling creates only the master gain, so it must succeed");
  const ac = fake.instances[0];
  assert.equal(ac.biquadAttempts, 0, "no filter attempted before play()");
  const gainsBefore = fake.gains.length;
  assert.equal(gainsBefore, 1, "precondition: only the master gain exists after enabling");

  let result;
  assert.doesNotThrow(() => {
    result = audio.play(validSpec());
  }, "play() must swallow a createBiquadFilter throw");
  assert.equal(result, false);
  assert.equal(ac.biquadAttempts, 1, "exactly one (throwing) filter attempt");
  assert.equal(fake.biquads.length, 0, "the throwing factory produced no filter node");
  assert.equal(fake.gains.length, gainsBefore + 1, "the output gain was created before the filter attempt, then play aborted");
  assert.equal(fake.oscillators.length, 0, "no layer starts after the filter failure");
  assert.equal(fake.bufferSources.length, 0);
  assert.equal(audio.enabled, true, "a failed play() must not disable audio");
});

// --- e. osc layer defaults ----------------------------------------------------

test("e: osc layer with no wave/freq/endFreq/dur defaults to sine, 120 Hz, no frequency ramp, stop at t + 0.2 + 0.03, and gain 1 without vol", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  assert.notEqual(t, 0, "precondition: a non-zero currentTime so stop/start times are meaningful");
  const gainsBefore = fake.gains.length;

  // Layers specs bypass normalizeSpec, so these layer defaults are play()'s own.
  const spec = { vol: 0.4, lowpass: 3000, layers: [{ type: "osc" }] };
  assert.equal(audio.play(spec), true);

  assert.equal(fake.oscillators.length, 1);
  const osc = fake.oscillators[0];
  assert.equal(osc.type, "sine", "missing wave must default to \"sine\"");
  assert.deepEqual(
    osc.frequency.calls,
    [{ method: "setValueAtTime", value: 120, time: t }],
    "missing freq must default to setValueAtTime(120, t) and missing endFreq must add no exponentialRampToValueAtTime",
  );
  assert.deepEqual(osc.startTimes, [t]);
  assert.deepEqual(osc.stopTimes, [t + 0.2 + 0.03], "missing dur must default stop to t + 0.2 + 0.03");

  // Gains created by play(): output gain first, then the per-layer gain.
  assert.equal(fake.gains.length, gainsBefore + 2);
  const layerGain = fake.gains[gainsBefore + 1];
  assert.equal(layerGain.gain.value, 1, "a layer without vol must get gain 1");
  assert.deepEqual(layerGain.gain.calls, [], "layer gain is set by value assignment, not automation");
  assert.equal(layerGain.connections[0], fake.biquads[0], "the defaulted layer still routes through the filter");
  assert.equal(osc.connections[0], layerGain, "the oscillator still routes through its layer gain");
});

// --- f. spec-level defaults in play ------------------------------------------

test("f: a layers spec without vol uses peak 0.5 in the output ramp", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);
  const t = fake.instances[0].currentTime;
  const gainsBefore = fake.gains.length;

  // Layers spec (bypasses normalizeSpec's 0.25 simple-spec default):
  // play() itself must fall back to peak 0.5 when spec.vol is absent.
  const spec = { lowpass: 3000, layers: [{ type: "osc", freq: 220, dur: 0.2 }] };
  assert.equal(audio.play(spec), true);

  const out = fake.gains[gainsBefore];
  assert.deepEqual(out.gain.calls, [
    { method: "setValueAtTime", value: 0.0001, time: t },
    { method: "exponentialRampToValueAtTime", value: 0.5, time: t + 0.008 },
    { method: "exponentialRampToValueAtTime", value: 0.0001, time: t + 0.2 },
  ]);
});

test("f: a spec with lowpass 10 sets the filter frequency to 80", () => {
  const { fake, audio } = makeAudio();
  assert.equal(audio.setEnabled(true), true);

  // Layers spec again: normalizeSpec would clamp 10 -> 200, but play()'s
  // own floor is Math.max(80, lowpass), so 10 must land on exactly 80.
  const spec = { vol: 0.5, lowpass: 10, layers: [{ type: "osc", freq: 220, dur: 0.2 }] };
  assert.equal(audio.play(spec), true);

  assert.equal(fake.biquads.length, 1);
  assert.equal(fake.biquads[0].type, "lowpass");
  assert.equal(fake.biquads[0].frequency.value, 80);
  assert.deepEqual(fake.biquads[0].frequency.calls, [], "filter frequency is set by value assignment, not automation");
});

// --- g. dispose() with synchronously throwing close --------------------------

test("g: dispose() when ac.close throws synchronously does not throw, and enabled is false afterwards", () => {
  const { fake, audio } = makeAudio({ closeThrowsSync: true });
  assert.equal(audio.setEnabled(true), true);
  assert.equal(audio.enabled, true, "precondition: enabled before dispose");
  const ac = fake.instances[0];

  assert.doesNotThrow(() => {
    audio.dispose();
  }, "dispose() must swallow a synchronous close() throw");
  assert.equal(audio.enabled, false);
  assert.equal(ac.closeCalls, 1, "close was attempted exactly once");

  // The context reference is dropped even though close() threw, so a
  // second dispose() must not attempt close() again.
  assert.doesNotThrow(() => {
    audio.dispose();
  });
  assert.equal(ac.closeCalls, 1);
  assert.equal(audio.enabled, false);
});

// --- h. resume on setEnabled(true) with a suspended context ------------------

test("h: setEnabled(true) on a suspended context calls resume exactly once per call, and not on a running context", () => {
  // Suspended context. (audio-detail.test.mjs covers resume on suspended
  // play(); here the per-call count on setEnabled(true) itself is pinned,
  // with a running context as the negative control.)
  const suspended = makeAudio({ state: "suspended" });
  assert.equal(suspended.audio.setEnabled(true), true);
  const suspendedAc = suspended.fake.instances[0];
  assert.equal(suspendedAc.state, "running", "the fake resume() un-suspends, so a second call needs a re-suspend below");
  assert.equal(suspendedAc.resumeCalls, 1, "setEnabled(true) must resume a suspended context exactly once");

  suspendedAc.state = "suspended";
  assert.equal(suspended.audio.setEnabled(true), true);
  assert.equal(suspendedAc.resumeCalls, 2, "a second setEnabled(true) while suspended resumes exactly once more");

  // Negative control: a running context must not be resumed at all.
  const running = makeAudio({ state: "running" });
  assert.equal(running.audio.setEnabled(true), true);
  assert.equal(running.fake.instances[0].resumeCalls, 0, "setEnabled(true) must not resume a running context");
});
