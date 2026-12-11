// 古鼓工坊 stage: pure reducer. No DOM, no clock, no randomness.
// Strike counts, patch counts and tone numbers are MODEL SETTINGS (現代設計), not scripture.
//
// Two repair lines, never one event:
//   peg  = 木楔 (SN 20.7)  : the original wood is replaced; the SOUND NEVER CHANGES here
//   hide = 牛皮 (SA 1258)  : hide wraps on, the sound fades, the hide falls away, only wood is left
const fz = Object.freeze;

export const id = "drum";
export const VARIANTS = fz(["peg", "hide"]);
export const MAX_PATCHES = 5; // model setting
export const CRACK_AFTER_STRIKES = 2; // model setting
export const GAME_EVENTS = fz(["STRIKE", "PATCH", "SWITCH_VARIANT"]);

export function initialGame() {
  return fz({
    variant: null, // null | "peg" | "hide"
    strikes: 0,
    patches: 0,
    hits: 0, // strikes on the current crack (drives how wide it looks; resets with every patch)
    phase: "intact", // intact | cracked | patching | ended
  });
}

/** Share (0..1) of the drum that is still the original object. Derived, never stored. */
export const originalRatio = (g) => Math.round((1 - Math.min(g.patches, MAX_PATCHES) / MAX_PATCHES) * 100) / 100;
/** Hide line only: after the last patch the hide drops off and only wood is left. */
export const fellAway = (g) => g.variant === "hide" && g.patches >= MAX_PATCHES;
export const soundLost = fellAway;

export function reduceGame(g, event) {
  switch (event && event.type) {
    case "STRIKE": {
      const strikes = g.strikes + 1;
      const crackedNow = g.phase === "intact" && strikes >= CRACK_AFTER_STRIKES;
      const onCrack = g.phase === "cracked" || g.phase === "patching";
      return fz({ ...g, strikes, hits: onCrack ? g.hits + 1 : 0, phase: crackedNow ? "cracked" : g.phase });
    }
    case "PATCH": {
      // needs a chosen line and a drum that is cracked and not finished
      if (!g.variant || (g.phase !== "cracked" && g.phase !== "patching")) return g;
      const patches = g.patches + 1;
      return fz({ ...g, patches, hits: 0, phase: patches >= MAX_PATCHES ? "ended" : "patching" });
    }
    case "SWITCH_VARIANT": {
      const v = event.variant;
      if (!VARIANTS.includes(v) || v === g.variant) return g; // same value: no-op, same object
      // A switch starts the other line afresh. It is another version's detail, not the next
      // step of the same event. Strikes are kept; patches start again from zero.
      return fz({
        variant: v,
        strikes: g.strikes,
        patches: 0,
        hits: 0,
        phase: g.phase === "intact" ? "intact" : "cracked",
      });
    }
    default:
      return g;
  }
}

// ---- audio parameters, pure --------------------------------------------------------------
const BASE = fz({ lowpass: 3200, vol: 0.55, decay: 0.9, freq: 150, endFreq: 68, noise: 0.35, wood: false });

/**
 * Tone for one strike. R-5: on the peg line (and before any line is chosen) the tone is a
 * constant that does not read patches at all. Only the hide line changes, monotonically:
 * duller, quieter, shorter with every patch, and at the end only a faint wood tap.
 */
export function toneFor(game) {
  if (!game || game.variant !== "hide") return BASE;
  const p = Math.min(Math.max(game.patches | 0, 0), MAX_PATCHES) / MAX_PATCHES;
  if (p >= 1) return fz({ lowpass: 500, vol: 0.04, decay: 0.07, freq: 0, endFreq: 0, noise: 0.12, wood: true });
  return fz({
    lowpass: Math.round(3200 - 2500 * p),
    vol: BASE.vol,
    decay: Math.round((0.9 - 0.62 * p) * 1000) / 1000,
    freq: BASE.freq,
    endFreq: BASE.endFreq,
    noise: Math.round(0.35 * (1 - p * 0.7) * 1000) / 1000,
    wood: false,
  });
}

/** Convert a tone to the generic audio spec used by runtime/core/audio.mjs. */
export function audioSpec(tone, seed = 1) {
  const layers = [];
  if (!tone.wood) layers.push({ type: "osc", wave: "sine", freq: tone.freq, endFreq: tone.endFreq, dur: tone.decay, vol: 1 });
  layers.push({ type: "noise", dur: 0.08, vol: tone.noise, seed });
  return { vol: tone.vol, lowpass: tone.lowpass, layers };
}
export const patchSpec = (variant) => ({
  vol: 0.3,
  lowpass: variant === "hide" ? 1800 : 2600,
  layers: [
    { type: "osc", wave: "triangle", freq: variant === "hide" ? 220 : 340, endFreq: variant === "hide" ? 150 : 200, dur: 0.1, vol: 0.8 },
    { type: "noise", dur: 0.05, vol: 0.5, seed: 7 },
  ],
});
