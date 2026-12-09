// 雙樹之間 (twin sala trees) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: lay out one kind of honouring at a time between the trees — the flowers-and-music
// kind ("flowers") or the living-by-the-teaching kind ("teaching"). Either kind may be laid out
// first; the latest one stays in front while both laid-out flags are remembered. Core owns RESET.
// RETRY takes the kind in front back off the ground and keeps what has been laid out.
//
// game = { front: null | "flowers" | "teaching",            // the kind in front right now (this try)
//          laidOut: { flowers: boolean, teaching: boolean } // which kinds have been laid out since the last reset
//        }
export const id = "twin-sala";

export const KINDS = Object.freeze(["flowers", "teaching"]);

export const GAME_EVENTS = Object.freeze(["LAY_OUT", "RETRY"]);

const fz = Object.freeze;
const NONE = fz({ flowers: false, teaching: false });
const INITIAL = fz({ front: null, laidOut: NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const bothLaidOut = (game) => game.laidOut.flowers && game.laidOut.teaching;

// What the world shows for the current try: the kind in front, or null. Never a merged answer.
export function outcome(game) {
  return game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "LAY_OUT": {
      const kind = event.kind;
      if (!KINDS.includes(kind)) return game;
      if (game.front === kind) return game; // this kind is already in front
      const laidOut = game.laidOut[kind] ? game.laidOut : fz({ ...game.laidOut, [kind]: true });
      return fz({ front: kind, laidOut });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, laidOut: game.laidOut });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.front === "flowers") return { kind: "lay-out", way: "flowers", seconds: 0.5, lowpass: 1200, gain: 0.1, soft: true };
  if (game.front === "teaching") return { kind: "lay-out", way: "teaching", seconds: 0.65, lowpass: 850, gain: 0.1, soft: true };
  return null;
}
