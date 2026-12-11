// Stage "tracks" (R11, claim C00-007-R9-01, MN27 / MA146): pure reducer.
// No DOM, no clock, no random. The tracker walks a forest path; clues are only
// clues. A conclusion is accepted only while the elephant itself is in view.
export const id = "tracks";

// Stations along the path. 0 = start, 1..4 = clues, 5 = clearing with the elephant.
export const LAST = 5;
// witnesses: which early transmission lists the clue item (registry "differences").
// prints: named in both (大足跡). The three marks (高處摩擦, 牙痕, 折枝) are listed item by item only in MN27,
// and all three are high up on the trees, above the tracker's reach.
export const CLUES = Object.freeze([
  Object.freeze({ id: "prints", pos: 1, height: "ground", witnesses: Object.freeze(["E00-MN27", "E00-MA146"]) }),
  Object.freeze({ id: "scrape", pos: 2, height: "high", witnesses: Object.freeze(["E00-MN27"]) }),
  Object.freeze({ id: "tusk", pos: 3, height: "high", witnesses: Object.freeze(["E00-MN27"]) }),
  Object.freeze({ id: "branch", pos: 4, height: "high", witnesses: Object.freeze(["E00-MN27"]) })
]);

export const GAME_EVENTS = Object.freeze(["LOOK_AHEAD", "LOOK_BACK", "INSPECT", "STAND", "CONCLUDE"]);

export function clueAt(pos) {
  return CLUES.find(c => c.pos === pos) || null;
}

export function initialGame() {
  return Object.freeze({
    pos: 0,              // station index 0..5
    stance: "stand",     // "stand" | "inspect" (crouched / looking closely at the clue)
    dir: "fwd",          // direction of the last walk, for the puppet
    inspected: Object.freeze([]), // clue ids looked at closely, in order first looked at
    seen: false,         // the elephant has been in view at least once
    verdict: null,       // null | "held" (still cannot be sure) | "settled" (elephant in view)
    attempts: 0          // how many times a conclusion was tried; only retriggers feedback
  });
}

function next(g, patch) {
  return Object.freeze({ ...g, ...patch });
}

export function reduceGame(game, event) {
  if (!event || typeof event !== "object") return game;
  switch (event.type) {
    case "LOOK_AHEAD": {
      if (game.pos >= LAST) return game;
      const pos = game.pos + 1;
      return next(game, { pos, stance: "stand", dir: "fwd", verdict: null, seen: game.seen || pos === LAST });
    }
    case "LOOK_BACK": {
      if (game.pos <= 0) return game;
      return next(game, { pos: game.pos - 1, stance: "stand", dir: "back", verdict: null });
    }
    case "INSPECT": {
      const clue = clueAt(game.pos);
      if (!clue || game.stance === "inspect") return game;
      const inspected = game.inspected.includes(clue.id) ? game.inspected : Object.freeze([...game.inspected, clue.id]);
      return next(game, { stance: "inspect", inspected, verdict: null });
    }
    case "STAND": {
      if (game.stance !== "inspect") return game;
      return next(game, { stance: "stand" });
    }
    case "CONCLUDE": {
      if (game.pos === LAST) {
        if (game.verdict === "settled") return game;
        return next(game, { verdict: "settled", stance: "stand" });
      }
      return next(game, { verdict: "held", attempts: game.attempts + 1 });
    }
    default:
      return game;
  }
}

// Optional pure audio parameters. Sound is a modern cue (never a reconstruction);
// the view always pairs it with a caption.
export function toneFor(game, event) {
  const type = event && event.type;
  if (type === "LOOK_AHEAD" || type === "LOOK_BACK") return { kind: "step", freq: 96, dur: 0.14, gain: 0.05, wave: "triangle", repeat: 4, gap: 0.2 };
  if (type === "INSPECT") return { kind: "inspect", freq: 440, dur: 0.08, gain: 0.04, wave: "sine", repeat: 1, gap: 0 };
  if (type === "CONCLUDE") {
    return game.verdict === "settled"
      ? { kind: "settled", freq: 196, dur: 0.5, gain: 0.05, wave: "sine", repeat: 1, gap: 0 }
      : { kind: "held", freq: 150, dur: 0.18, gain: 0.04, wave: "triangle", repeat: 2, gap: 0.22 };
  }
  return null;
}
