// 七種方法 (leaks) stage: pure reducer. No DOM, no clock, no randomness.
// Seven tools start on the shelf. PLACE puts one tool onto one situation slot; any tool may go
// onto any slot, and a tool already placed may be moved. Neither a placement nor a move is judged:
// the view only shows the registry summary for the tool that was placed. Core owns RESET.
// RETRY brings the selected tool back to the shelf and clears the selection; tried tools stay tried.
//
// game = { selected: null | toolKey,                  // the tool in front right now (this try)
//          placed: { [toolKey]: null | situationId }, // where each tool is sitting right now
//          tried: { [toolKey]: boolean }              // which tools have been placed since the last reset
//        }
export const id = "leaks";

export const METHODS = Object.freeze(["see", "guard", "use", "endure", "avoid", "remove", "develop"]);

export const SITUATIONS = Object.freeze(["s1", "s2", "s3", "s4", "s5", "s6", "s7"]);

export const GAME_EVENTS = Object.freeze(["SELECT", "PLACE", "PICK_UP", "RETRY"]);

const fz = Object.freeze;
const PLACED_NONE = fz({ see: null, guard: null, use: null, endure: null, avoid: null, remove: null, develop: null });
const TRIED_NONE = fz({ see: false, guard: false, use: false, endure: false, avoid: false, remove: false, develop: false });
const INITIAL = fz({ selected: null, placed: PLACED_NONE, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function placedCount(game) {
  let n = 0;
  for (const m of METHODS) if (game.placed[m] !== null) n += 1;
  return n;
}

// What the world shows for the current try: the selected tool, or null. Never a verdict.
export function outcome(game) {
  return game.selected;
}

export const allTried = (game) => METHODS.every((m) => game.tried[m]);

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "SELECT": {
      const tool = event.tool;
      if (!METHODS.includes(tool)) return game;
      if (game.selected === tool) return game; // already selected: re-selecting is a no-op
      return fz({ selected: tool, placed: game.placed, tried: game.tried });
    }
    case "PLACE": {
      const tool = event.tool;
      const on = event.on;
      if (!METHODS.includes(tool) || !SITUATIONS.includes(on)) return game;
      if (game.placed[tool] === on) return game; // this tool is already sitting on this situation
      const placed = fz({ ...game.placed, [tool]: on });
      const tried = game.tried[tool] ? game.tried : fz({ ...game.tried, [tool]: true });
      return fz({ selected: tool, placed, tried });
    }
    case "PICK_UP": {
      const tool = event.tool;
      if (!METHODS.includes(tool)) return game;
      if (game.placed[tool] === null) return game; // the tool is already on the shelf
      const placed = fz({ ...game.placed, [tool]: null });
      return fz({ selected: tool, placed, tried: game.tried });
    }
    case "RETRY":
      if (game.selected === null) return game;
      if (game.placed[game.selected] !== null) {
        const placed = fz({ ...game.placed, [game.selected]: null });
        return fz({ selected: null, placed, tried: game.tried });
      }
      return fz({ selected: null, placed: game.placed, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.selected !== null && game.placed[game.selected] !== null) {
    return { kind: "place", tool: game.selected, seconds: 0.4, lowpass: 1000, gain: 0.1, soft: true };
  }
  return null;
}
