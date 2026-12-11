// 兩端之間 (between the two ends) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: move the marker. It can stop at either end the registry text names, or at either
// step of the illustrative condition model (suffering appears with a condition present, and
// ceases when the condition ceases). Core owns RESET (game = initialGame());
// reading and source events never reach this reducer.
//
// game = { at:      null | position,                  // where the marker is right now
//          visited: { [position]: boolean }           // which places have been visited since reset
//        }
export const id = "middle";

export const POSITIONS = Object.freeze(["exists", "arises", "ceases", "nothing"]);
export const ENDS = Object.freeze(["exists", "nothing"]);

export const GAME_EVENTS = Object.freeze(["MOVE", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ exists: false, arises: false, ceases: false, nothing: false });
const INITIAL = fz({ at: null, visited: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isPosition = (p) => POSITIONS.includes(p);

// What the world shows for the current stop: the place the marker is at, or null.
export function outcome(game) {
  return game.at;
}

export const visitedCount = (game) => POSITIONS.filter((p) => game.visited[p]).length;
export const bothEndsTried = (game) => game.visited.exists && game.visited.nothing;
export const chainDone = (game) => game.visited.arises && game.visited.ceases;
export const allVisited = (game) => bothEndsTried(game) && chainDone(game);

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "MOVE": {
      const to = event.to;
      if (!isPosition(to)) return game;
      if (game.at === to) return game; // the marker is already at this place
      const visited = game.visited[to] ? game.visited : fz({ ...game.visited, [to]: true });
      return fz({ at: to, visited });
    }
    case "RETRY":
      if (game.at === null) return game;
      return fz({ at: null, visited: game.visited });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.at) return null;
  if (game.at === "arises") return { kind: "move", position: "arises", seconds: 0.55, lowpass: 900, gain: 0.1, soft: true };
  if (game.at === "ceases") return { kind: "move", position: "ceases", seconds: 0.55, lowpass: 700, gain: 0.1, soft: true };
  return { kind: "move", position: game.at, seconds: 0.4, lowpass: 1200, gain: 0.1, soft: true };
}
