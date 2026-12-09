// Pure reducer for the elephant scene (contract: no DOM, no clock, no random).
// Same object is returned for every no-op so the store records no history entry.
import { PART_IDS, WITNESS_KEYS } from "./elephant.data.mjs";

export const id = "elephant";
export const GAME_EVENTS = Object.freeze(["LOOK", "SET_WITNESS", "ARGUE", "CALM", "LIFT", "LOWER"]);
export const MIN_TO_ARGUE = 2;

export function initialGame() {
  return Object.freeze({ screen: "down", at: null, seen: Object.freeze([]), witness: "pali", argued: false });
}

const next = (game, patch) => Object.freeze({ ...game, ...patch });

export function reduceGame(game, event) {
  if (!event || typeof event.type !== "string") return game;
  switch (event.type) {
    case "LOOK": {
      if (!PART_IDS.includes(event.part)) return game;
      // A preview LOOK (window swept past during a drag) moves the window only; a part
      // counts as seen when a settled LOOK rests on it (pointerup, dwell, tap or button).
      // Touching is exploration, never scored: the order is kept only so the closing can name what was touched.
      const seen = event.preview !== true && game.screen === "down" && !game.seen.includes(event.part) ? Object.freeze([...game.seen, event.part]) : game.seen;
      if (game.at === event.part && !game.argued && seen === game.seen) return game;
      return next(game, { at: event.part, seen, argued: false });
    }
    case "SET_WITNESS":
      return WITNESS_KEYS.includes(event.witness) && event.witness !== game.witness ? next(game, { witness: event.witness }) : game;
    case "ARGUE":
      return game.argued || game.seen.length < MIN_TO_ARGUE ? game : next(game, { argued: true });
    case "CALM":
      return game.argued ? next(game, { argued: false }) : game;
    case "LIFT":
      return game.screen === "up" ? game : next(game, { screen: "up" });
    case "LOWER":
      return game.screen === "down" ? game : next(game, { screen: "down" });
    default:
      return game;
  }
}

// Optional pure audio parameters (sound is off by default; every sound has a caption in the view).
export function toneFor(game) {
  if (game.screen === "up") return { kind: "lift", caption: "紙屏升起的輕響" };
  if (game.argued) return { kind: "murmur", caption: "幾個人各說各的" };
  if (game.at) return { kind: "tap", partIndex: PART_IDS.indexOf(game.at), caption: "輕輕一點" };
  return null;
}
