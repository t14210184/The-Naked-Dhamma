// four-authority reducer (R11 contract v1). Pure: no DOM, no clock, no random.
// The verb is 對照 (hold the scroll against a shelf). There is no approve / reject action:
// the outcome (受持 / 捨棄) follows ONLY from comparing the scroll's pattern strips with the
// shelf strips. The claimed source tag is carried in the state but never read by the rule.
import { SOURCES, SCROLLS, SHELVES, DEFAULT_CLAIMS, WITNESSES, WITNESS } from "./four-authority.data.mjs";

export const id = "four-authority";
export const GAME_EVENTS = Object.freeze(["SELECT", "SET_WITNESS", "COMPARE", "RETAG", "PARK", "UNPARK", "RECHECK"]);

const fz = Object.freeze;
const blank = () => fz({ checked: fz([]), outcome: null, parked: false });

/** makeGame lets tests supply other scrolls / claims; initialGame() uses the defaults. */
export function makeGame({ scrolls = SCROLLS, claims = DEFAULT_CLAIMS, shelves = SHELVES } = {}) {
  const n = scrolls.length;
  const board = () => fz(Array.from({ length: n }, blank));
  return fz({ witness: "pali", selected: 0, scrolls, claims: fz([...claims]), shelves, boards: fz({ pali: board(), da2: board() }) });
}
export function initialGame() { return makeGame(); }

// ---- pure comparison: patterns only, no source anywhere in the signature ----
/** Compare one band with one shelf strip: which cells differ. */
export function compareStrip(band, strip) {
  const diff = [];
  const n = Math.max(band.length, strip.length);
  for (let i = 0; i < n; i++) if (band[i] !== strip[i]) diff.push(i);
  return fz({ cells: fz(Array.from({ length: n }, (_, i) => band[i] === strip[i])), diff: fz(diff), match: diff.length === 0 });
}
/** The verdict of a scroll under a witness arrangement, from patterns alone. */
export function verdictOf(scroll, witness, shelves = SHELVES) {
  return WITNESS[witness].shelves.every((s) => compareStrip(scroll[s], shelves[s]).match) ? "kept" : "dropped";
}

const putEntry = (game, witness, index, entry) =>
  fz({ ...game, boards: fz({ ...game.boards, [witness]: fz(game.boards[witness].map((e, i) => (i === index ? entry : e))) }) });
const validIndex = (game, i) => Number.isInteger(i) && i >= 0 && i < game.scrolls.length;

export function entryOf(game, index, witness = game.witness) { return game.boards[witness][index]; }
export function isComplete(game, witness = game.witness) { return game.boards[witness].every((e) => e.outcome !== null); }
export function counts(game, witness = game.witness) {
  const b = game.boards[witness];
  return fz({ kept: b.filter((e) => e.outcome === "kept").length, dropped: b.filter((e) => e.outcome === "dropped").length, parked: b.filter((e) => e.parked).length, waiting: b.filter((e) => e.outcome === null && !e.parked).length });
}

export function reduceGame(game, event) {
  if (!event || typeof event.type !== "string") return game;
  switch (event.type) {
    case "SELECT": {
      if (!validIndex(game, event.index) || event.index === game.selected) return game;
      return fz({ ...game, selected: event.index });
    }
    case "SET_WITNESS": {
      if (!WITNESSES.includes(event.witness) || event.witness === game.witness) return game;
      return fz({ ...game, witness: event.witness });
    }
    case "COMPARE": {
      const index = event.index === undefined ? game.selected : event.index;
      const w = game.witness;
      if (!validIndex(game, index) || !WITNESS[w].shelves.includes(event.shelf)) return game;
      const e = game.boards[w][index];
      if (e.outcome !== null || e.checked.includes(event.shelf)) return game;
      const checked = fz([...e.checked, event.shelf]);
      const hit = compareStrip(game.scrolls[index][event.shelf], game.shelves[event.shelf]);
      let outcome = null;
      if (!hit.match) outcome = "dropped";
      else if (WITNESS[w].shelves.every((s) => checked.includes(s))) outcome = "kept";
      return putEntry(game, w, index, fz({ checked, outcome, parked: false }));
    }
    case "RETAG": {
      // Changing the claimed source tag never changes any board entry.
      if (!validIndex(game, event.index) || !SOURCES.includes(event.source) || game.claims[event.index] === event.source) return game;
      return fz({ ...game, claims: fz(game.claims.map((c, i) => (i === event.index ? event.source : c))) });
    }
    case "PARK": {
      const index = event.index === undefined ? game.selected : event.index;
      if (!validIndex(game, index)) return game;
      const e = game.boards[game.witness][index];
      if (e.outcome !== null || e.parked) return game;
      return putEntry(game, game.witness, index, fz({ ...e, parked: true }));
    }
    case "UNPARK": {
      const index = event.index === undefined ? game.selected : event.index;
      if (!validIndex(game, index)) return game;
      const e = game.boards[game.witness][index];
      if (!e.parked) return game;
      return putEntry(game, game.witness, index, fz({ ...e, parked: false }));
    }
    case "RECHECK": {
      const index = event.index === undefined ? game.selected : event.index;
      if (!validIndex(game, index)) return game;
      const e = game.boards[game.witness][index];
      if (e.outcome === null && e.checked.length === 0 && !e.parked) return game;
      return putEntry(game, game.witness, index, blank());
    }
    default:
      return game;
  }
}

/** Optional pure audio parameters (the view only plays them when audio is enabled). */
export function toneFor(game) {
  const e = game.boards[game.witness][game.selected];
  if (e.outcome === "kept") return { kind: "pin", freq: 330, dur: 0.12 };
  if (e.outcome === "dropped") return { kind: "set-aside", freq: 196, dur: 0.18 };
  return { kind: "hold", freq: 262, dur: 0.06 };
}
