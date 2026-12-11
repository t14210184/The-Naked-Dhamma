// 善生禮六方 (saluting the six directions) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: bow toward a direction and read, for that one relationship, the two-way duties of the
// one witness currently chosen. Each witness keeps its own seen-set and its own duty texts; the view
// only ever shows one witness at a time, so the three lists are never merged into one table.
// The player may bow in any order, rest, and switch witness at any moment. Core owns RESET
// (game = initialGame()).
//
// game = { witness: "E22-DN31" | "E22-DA16" | "E22-MA135", // the one witness whose texts are shown
//          directionKey: null | "parent" | "teacher" | "spouse" | "friend" | "worker" | "practitioner",
//          seen: { <witnessId>: { <key>: boolean } }        // directions already bowed, per witness
//        }
export const id = "sigala";

export const WITNESSES = Object.freeze(["E22-DN31", "E22-DA16", "E22-MA135"]);
export const KEYS = Object.freeze(["parent", "teacher", "spouse", "friend", "worker", "practitioner"]);

export const GAME_EVENTS = Object.freeze(["BOW", "CHOOSE_WITNESS", "REST"]);

const fz = Object.freeze;
const seenNone = () => fz({ parent: false, teacher: false, spouse: false, friend: false, worker: false, practitioner: false });
const SEEN_NONE = fz({ "E22-DN31": seenNone(), "E22-DA16": seenNone(), "E22-MA135": seenNone() });
const INITIAL = fz({ witness: "E22-DN31", directionKey: null, seen: SEEN_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// How many directions have been bowed to in the given witness (default: the current one). A count of
// looks, never a score: there is no correct list to match against.
export function countSeen(game, witness = game.witness) {
  if (!WITNESSES.includes(witness)) return 0;
  const mine = game.seen[witness];
  let n = 0;
  for (const k of KEYS) if (mine[k]) n += 1;
  return n;
}

export const allSeen = (game) => countSeen(game) === KEYS.length;

// The relationship key being bowed to right now, or null when resting at the centre.
export function outcome(game) {
  return game.directionKey || null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "BOW": {
      const key = event.key;
      if (!KEYS.includes(key)) return game;
      if (game.directionKey === key) return game; // already bowing to this relationship
      const mine = game.seen[game.witness];
      const seen = mine[key] ? game.seen : fz({ ...game.seen, [game.witness]: fz({ ...mine, [key]: true }) });
      return fz({ witness: game.witness, directionKey: key, seen });
    }
    case "CHOOSE_WITNESS": {
      const witness = event.witness;
      if (!WITNESSES.includes(witness)) return game;
      if (game.witness === witness) return game; // this witness is already the one shown
      // Keep the bowed relationship and every seen-set: only which witness's texts are shown changes.
      return fz({ witness, directionKey: game.directionKey, seen: game.seen });
    }
    case "REST":
      if (game.directionKey === null) return game;
      return fz({ witness: game.witness, directionKey: null, seen: game.seen });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game.directionKey) return null;
  return { kind: "bow", key: game.directionKey, witness: game.witness, seconds: 0.35, gain: 0.06 };
}
