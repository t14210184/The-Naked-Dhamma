// Procedural WebAudio. Default OFF. Only the user's toggle turns it on, and a caption is always
// shown by the caller whether or not sound plays. If AudioContext is missing or throws, the
// toggle simply stays off: nothing else in the product depends on audio.
//
// play(spec): spec = { vol, lowpass, layers:[
//   { type:"osc", wave, freq, endFreq, dur, vol },
//   { type:"noise", dur, vol, seed } ] }
// All numbers come from the stage (pure). Nothing here is a scripture claim.

const MASTER = 0.5; // headroom: no sudden loud peaks

const num = (v, d) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Accept the drum-style spec ({vol, lowpass, layers}) or any simple stage spec
 *  ({kind, freq, endFreq, dur|seconds, lowpass, gain|vol}); unknown fields are ignored. */
export function normalizeSpec(spec) {
  if (!spec || typeof spec !== "object") return null;
  if (Array.isArray(spec.layers)) return spec;
  const dur = clamp(num(spec.dur, num(spec.seconds, 0.3)), 0.05, 1.5);
  const freq = clamp(num(spec.freq, num(spec.hz, 220)), 40, 1200);
  return {
    vol: clamp(num(spec.gain, num(spec.vol, 0.25)), 0.0002, 0.6),
    lowpass: clamp(num(spec.lowpass, 2400), 200, 8000),
    layers: [{ type: "osc", wave: "sine", freq, endFreq: clamp(num(spec.endFreq, freq * 0.6), 30, 1200), dur, vol: 1 }],
  };
}

function noiseBuffer(ac, dur, seed) {
  const n = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const d = buf.getChannelData(0);
  let s = (seed >>> 0) || 1;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0; // seeded LCG: same spec, same noise
    d[i] = ((s / 4294967296) * 2 - 1) * (1 - i / n);
  }
  return buf;
}

export function createAudio({ win = typeof window !== "undefined" ? window : null, AudioContextCtor = null, onChange = () => {} } = {}) {
  const Ctor = AudioContextCtor || (win && (win.AudioContext || win.webkitAudioContext)) || null;
  let ac = null;
  let master = null;
  let on = false;
  let failed = false;

  function ensure() {
    if (ac) return ac;
    if (!Ctor || failed) return null;
    try {
      ac = new Ctor();
      master = ac.createGain();
      master.gain.value = MASTER;
      if (typeof ac.createDynamicsCompressor === "function") {
        const comp = ac.createDynamicsCompressor();
        master.connect(comp); comp.connect(ac.destination);
      } else master.connect(ac.destination);
    } catch { failed = true; ac = null; }
    return ac;
  }

  function play(rawSpec) {
    const spec = on ? normalizeSpec(rawSpec) : null;
    if (!on || !spec) return false;
    const c = ensure();
    if (!c) return false;
    try {
      if (c.state === "suspended" && typeof c.resume === "function") c.resume().catch(() => {});
      const t = c.currentTime;
      const out = c.createGain();
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = Math.max(80, spec.lowpass || 4000);
      lp.connect(out); out.connect(master);
      const vol = Math.max(0.0002, Math.min(1, spec.vol == null ? 0.5 : spec.vol));
      let longest = 0.05;
      for (const l of spec.layers || []) longest = Math.max(longest, l.dur || 0.1);
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, t + longest);
      for (const l of spec.layers || []) {
        const g = c.createGain();
        g.gain.value = l.vol == null ? 1 : l.vol;
        g.connect(lp);
        if (l.type === "noise") {
          const src = c.createBufferSource();
          src.buffer = noiseBuffer(c, l.dur || 0.08, l.seed || 1);
          src.connect(g); src.start(t);
        } else {
          const o = c.createOscillator();
          o.type = l.wave || "sine";
          o.frequency.setValueAtTime(l.freq || 120, t);
          if (l.endFreq) o.frequency.exponentialRampToValueAtTime(l.endFreq, t + (l.dur || 0.2));
          o.connect(g); o.start(t); o.stop(t + (l.dur || 0.2) + 0.03);
        }
      }
      return true;
    } catch { return false; }
  }

  const api = {
    get supported() { return !!Ctor && !failed; },
    get enabled() { return on; },
    /** Must be called from a user gesture (the toggle button). Returns the resulting state. */
    setEnabled(v) {
      if (v && !ensure()) { on = false; onChange(false, "unsupported"); return false; }
      on = !!v;
      if (on && ac && ac.state === "suspended" && typeof ac.resume === "function") ac.resume().catch(() => {});
      onChange(on, on ? "on" : "off");
      return on;
    },
    toggle() { return api.setEnabled(!on); },
    play,
    dispose() { on = false; if (ac && typeof ac.close === "function") { try { ac.close().catch(() => {}); } catch { /* ignore */ } } ac = null; master = null; },
  };
  return api;
}
