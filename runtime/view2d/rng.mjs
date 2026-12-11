// Seeded deterministic randomness for puppet life-likeness. Same seed -> same schedule, always.
// (The runtime stage reducers never use this; it only drives cosmetic idle motion.)

export const BLINK_MIN_MS = 3000;
export const BLINK_MAX_MS = 6000; // exclusive
export const BLINK_HOLD_MS = 140;
export const BREATH_MIN_S = 2;
export const BREATH_MAX_S = 4;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// next() -> integer ms in [BLINK_MIN_MS, BLINK_MAX_MS)
export function blinkIntervals(seed) {
  const r = mulberry32(seed);
  return () => BLINK_MIN_MS + Math.floor(r() * (BLINK_MAX_MS - BLINK_MIN_MS));
}

// One breathing cycle length in seconds, in [BREATH_MIN_S, BREATH_MAX_S], one decimal.
export function breathSeconds(seed) {
  const r = mulberry32((seed ^ 0x9e3779b9) >>> 0)();
  return Math.round((BREATH_MIN_S + (BREATH_MAX_S - BREATH_MIN_S) * r) * 10) / 10;
}
