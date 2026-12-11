// 四項任務 (four truths) stage: pure reducer. No DOM, no clock, no randomness.
// Four tiles sit on a shelf. Each tile can be placed onto one of four positions, or onto another
// position later (the tile moves). A placement only records where a tile sits; the view shows the
// registry text for that position either way. Core owns RESET (game = initialGame()).
//
// game = { placed: { suffering: null | taskKey, origin: ..., cessation: ..., path: ... },
//                                        // which tile sits on each position right now
//          selectedTask: null | taskKey, // tile chosen with the tap alternative, awaiting a position
//          tried: { suffering: boolean, origin: boolean, cessation: boolean, path: boolean }
//                                        // which positions have had a tile since the last reset
//        }
export const id = "four-truths";

export const TRUTHS = Object.freeze(["suffering", "origin", "cessation", "path"]);
export const TASKS = TRUTHS;

export const GAME_EVENTS = Object.freeze(["PLACE", "SELECT_TASK", "RETRY"]);

const fz = Object.freeze;
const PLACED_NONE = fz({ suffering: null, origin: null, cessation: null, path: null });
const TRIED_NONE = fz({ suffering: false, origin: false, cessation: false, path: false });
const INITIAL = fz({ placed: PLACED_NONE, selectedTask: null, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// The tile that belongs to a position, by the registry pairing (same key). The reducer only records
// placement; whether a placement is the registry pairing is for the view to describe in words.
export function ownTask(truth) {
  return TRUTHS.includes(truth) ? truth : null;
}

export function placedCount(game) {
  let n = 0;
  for (const t of TRUTHS) if (game.placed[t]) n += 1;
  return n;
}

export const allPlaced = (game) => placedCount(game) === TRUTHS.length;

// "own" when the position holds its registry tile, "other" when it holds a different tile, null when empty.
export function pairStatus(game, truth) {
  if (!TRUTHS.includes(truth)) return null;
  const held = game.placed[truth];
  if (!held) return null;
  return held === truth ? "own" : "other";
}

// What the world shows right now.
export function outcome(game) {
  if (allPlaced(game)) return "all-placed";
  if (placedCount(game) > 0) return "placing";
  return null;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const truth = event.truth;
      const task = event.task;
      if (!TRUTHS.includes(truth) || !TASKS.includes(task)) return game;
      if (game.placed[truth] === task) return game; // this tile already sits on this position
      // A tile sits on one position at a time: placing it here lifts it from wherever it was.
      let placed = game.placed;
      for (const t of TRUTHS) if (placed[t] === task) placed = fz({ ...placed, [t]: null });
      placed = fz({ ...placed, [truth]: task });
      const tried = game.tried[truth] ? game.tried : fz({ ...game.tried, [truth]: true });
      const selectedTask = game.selectedTask === task ? null : game.selectedTask;
      return fz({ placed, selectedTask, tried });
    }
    case "SELECT_TASK": {
      const task = event.task;
      if (!TASKS.includes(task)) return game;
      if (game.selectedTask === task) return game; // already selected: same-value re-select is a no-op
      return fz({ placed: game.placed, selectedTask: task, tried: game.tried });
    }
    case "RETRY":
      if (placedCount(game) === 0 && game.selectedTask === null) return game;
      return fz({ placed: PLACED_NONE, selectedTask: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (placedCount(game) > 0) return { kind: "place", seconds: 0.4, lowpass: 1400, gain: 0.12, plink: true };
  return null;
}
