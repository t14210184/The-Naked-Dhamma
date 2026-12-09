// 亡者布施 (dead) stage: pure reducer. No DOM, no clock, no randomness.
// One offering can be set beside one card at a time on a modern table. Setting it beside a
// card only adds that card's row to the comparison list; it stays on the table beside the card.
// The player may set it beside every card, in any order. Core owns RESET (game = initialGame()).
//
// game = { beside: null | beneficiary id,             // which card the offering is beside now
//          tried: { hell, animal, human, hungry, heaven } // which cards have been tried since reset
//        }
export const id = "dead";

export const BENEFICIARIES = Object.freeze(["hell", "animal", "human", "hungry", "heaven"]);

export const GAME_EVENTS = Object.freeze(["PLACE", "RETRY"]);

const fz = Object.freeze;
const TRIED_NONE = fz({ hell: false, animal: false, human: false, hungry: false, heaven: false });
const INITIAL = fz({ beside: null, tried: TRIED_NONE });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

// What the world shows for the current try: only where the offering rests on the table.
export function outcome(game) {
  return game.beside;
}

export const allTried = (game) => BENEFICIARIES.every((b) => game.tried[b]);

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "PLACE": {
      const to = event.to;
      if (!BENEFICIARIES.includes(to)) return game;
      if (game.beside === to) return game; // the offering is already beside this card
      const tried = game.tried[to] ? game.tried : fz({ ...game.tried, [to]: true });
      return fz({ beside: to, tried });
    }
    case "RETRY":
      if (game.beside === null) return game;
      return fz({ beside: null, tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game.beside) return null;
  return { kind: "place", beside: game.beside, seconds: 0.4, lowpass: 1300, gain: 0.12, plink: true };
}
