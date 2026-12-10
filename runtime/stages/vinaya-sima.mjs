// 畫出界域 (marking a boundary) stage: pure reducer. No DOM, no clock, no randomness.
// One verb: mark a corner post. The four corner posts of a simple monastery plan can be
// marked in any order; edge lines join adjacent marked posts in the view. Core owns RESET
// (game = initialGame()); reading and source events never reach this reducer.
//
// game = { front:  null | postId,                    // the post most recently marked this try
//          marked: { [postId]: boolean },            // which posts are marked right now
//          tried:  { [postId]: boolean }             // which posts have been marked since the last reset
//        }
export const id = "vinaya-sima";

export const POSTS = Object.freeze(["nw", "ne", "se", "sw"]);

// Adjacent pairs that the view joins with an edge line once both ends are marked.
export const EDGES = Object.freeze([
  Object.freeze(["nw", "ne"]),
  Object.freeze(["ne", "se"]),
  Object.freeze(["se", "sw"]),
  Object.freeze(["sw", "nw"]),
]);

export const GAME_EVENTS = Object.freeze(["MARK", "RETRY"]);

const fz = Object.freeze;
const blank = () => fz({ nw: false, ne: false, se: false, sw: false });
const INITIAL = fz({ front: null, marked: blank(), tried: blank() });

// One shared frozen value: a reset of an untouched game is the same object (a true no-op for the view).
export function initialGame() {
  return INITIAL;
}

export const isPost = (post) => POSTS.includes(post);

export function isMarked(game, post) {
  return isPost(post) ? game.marked[post] === true : false;
}

export const markedCount = (game) => POSTS.filter((p) => game.marked[p]).length;
export const triedCount = (game) => POSTS.filter((p) => game.tried[p]).length;
export const allMarked = (game) => markedCount(game) === POSTS.length;
export const allTried = (game) => triedCount(game) === POSTS.length;

// Both ends of an edge pair are marked on the plan.
export function edgeJoined(game, a, b) {
  return isPost(a) && isPost(b) ? game.marked[a] === true && game.marked[b] === true : false;
}

// What the world shows for the current try: "complete" once the frame is closed, else the post in front.
export function outcome(game) {
  return allMarked(game) ? "complete" : game.front;
}

export function reduceGame(game, event) {
  switch (event && event.type) {
    case "MARK": {
      const post = event.post;
      if (!isPost(post)) return game;
      if (game.marked[post]) return game; // this post is already marked
      const marked = fz({ ...game.marked, [post]: true });
      const tried = game.tried[post] ? game.tried : fz({ ...game.tried, [post]: true });
      return fz({ front: post, marked, tried });
    }
    case "RETRY":
      if (game.front === null) return game;
      return fz({ front: null, marked: fz({ ...game.marked, [game.front]: false }), tried: game.tried });
    default:
      return game;
  }
}

// Optional pure audio parameters (soft, short, quiet). The view passes this to ctx.audio.play only when sound is on.
export function toneFor(game) {
  if (!game || !game.front) return null;
  if (allMarked(game)) return { kind: "mark", post: game.front, complete: true, seconds: 0.55, lowpass: 900, gain: 0.1, soft: true };
  return { kind: "mark", post: game.front, seconds: 0.4, lowpass: 1100, gain: 0.1, soft: true };
}
