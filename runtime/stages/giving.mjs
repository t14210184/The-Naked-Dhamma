// 分給大家 (giving) stage: pure reducer. No DOM, no clock, no randomness.
// One tray of portions can be handed out, one recipient at a time, to three people in front,
// or kept all together in one's own bowl. The player may try sharing and hoarding, in either order.
// Core owns RESET (game = initialGame()).
//
// game = { mode: null | "sharing" | "hoarding",        // what is happening on this try
//          gifted: { first: boolean, second: boolean, third: boolean }, // who has a portion now
//          held: number,                                 // portions still on the tray / in the own bowl
//          tried: { sharing: boolean, hoarding: boolean } // which ways have been tried since the last reset
//        }
export const id = "giving";

export const RECIPIENTS = Object.freeze(["first", "second", "third"]);

// Model settings for the labelled 「示意模型」 readout. These are design numbers, NOT numbers from
// scripture: a tray holding three portions, one for each of the three people in front.
export const PORTION_COUNT = 3;

export const GAME_EVENTS = Object.freeze(["HAND_OUT", "HOARD", "RETRY"]);

const fz = Object.freeze;
const GIFTED_NONE = fz({ first: false, second: false, third: false });
const TRIED_NONE = fz({ sharing: false, hoarding: false });
const INITIAL = fz({ mode: null, gifted: GIFTED_NONE, held: PORTION_COUNT, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export function givenCount(game) {
  let n = 0;
  for (const r of RECIPIENTS) if (game.gifted[r]) n += 1;
  return n;
}

export const allGiven = (game) => givenCount(game) === RECIPIENTS.length;

// What the world shows for the current try. "shared" = portions handed out; "hoarded" = all kept in one's own bowl.
export function outcome(game) {
  if (game.mode === "sharing") return "shared";
  if (game.mode === "hoarding") return "hoarded";
  return null;
}

export const bothTried = (game) => game.tried.sharing && game.tried.hoarding;

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "HAND_OUT": {
      const to = event.to;
      if (!RECIPIENTS.includes(to)) return game;
      if (game.gifted[to]) return game; // this person already has a portion
      const gifted = fz({ ...game.gifted, [to]: true });
      // Handing out after hoarding starts sharing on this try (same as retry + hand out).
      const tried = game.tried.sharing ? game.tried : fz({ ...game.tried, sharing: true });
      let held = PORTION_COUNT;
      for (const r of RECIPIENTS) if (gifted[r]) held -= 1;
      return fz({ mode: "sharing", gifted, held, tried });
    }
    case "HOARD":
      if (game.mode === "hoarding") return game;
      if (givenCount(game) > 0) return game; // portions already handed out: retry first
      return fz({ mode: "hoarding", gifted: game.gifted, held: PORTION_COUNT, tried: fz({ ...game.tried, hoarding: true }) });
    case "RETRY":
      if (game.mode === null) return game;
      return fz({ mode: null, gifted: GIFTED_NONE, held: PORTION_COUNT, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (game.mode === "sharing") return { kind: "handout", mode: "sharing", seconds: 0.4, lowpass: 1500, gain: 0.12, plink: true };
  if (game.mode === "hoarding") return { kind: "handout", mode: "hoarding", seconds: 0.7, lowpass: 700, gain: 0.1, plink: false };
  return null;
}
