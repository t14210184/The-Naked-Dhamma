// Pure expression state machine and face data for the paper puppets. No DOM, no clock.
// face = { base, reaction, blinking }. The shown expression is reaction ?? base.
// Every transition that changes nothing returns the SAME object.

export const EXPRESSIONS = Object.freeze(["neutral", "curious", "surprised", "grimace", "content"]);
export const REACT_HOLD_MS = 1100;

const fz = Object.freeze;

export function initialFace() {
  return fz({ base: "neutral", reaction: null, blinking: false });
}

export const shown = (face) => face.reaction !== null ? face.reaction : face.base;

export function faceReduce(face, ev) {
  switch (ev && ev.type) {
    case "SET": // explicit, persistent; an explicit set also ends any running one-shot
      if (!EXPRESSIONS.includes(ev.name)) return face;
      if (face.base === ev.name && face.reaction === null) return face;
      return fz({ ...face, base: ev.name, reaction: null });
    case "REACT": // brief one-shot over the base; base is remembered untouched
      if (!EXPRESSIONS.includes(ev.name) || face.reaction === ev.name) return face;
      return fz({ ...face, reaction: ev.name });
    case "REACT_END":
      return face.reaction === null ? face : fz({ ...face, reaction: null });
    case "BLINK": {
      const on = !!ev.on;
      return face.blinking === on ? face : fz({ ...face, blinking: on });
    }
    default:
      return face;
  }
}

// Body motion that goes with a one-shot (CSS animation; skipped under reduced motion).
export const REACT_BODY = Object.freeze({
  surprised: "hop",
  grimace: "recoil",
  curious: "tilt",
  content: "nod",
  neutral: "",
});

// Face-piece parameters per expression. Units are head-local (head radius ~15).
// lid: how far the upper lid covers the eye (0 open .. 1 closed). eyeScale: eye size factor.
// brow: dy (up is negative) and rotation in degrees for left/right brow (positive = clockwise).
export const FACE = fz({
  neutral: fz({ lid: 0, eyeScale: 1, browL: fz({ dy: 0, rot: 0 }), browR: fz({ dy: 0, rot: 0 }), mouth: "line", cheeks: false }),
  curious: fz({ lid: 0, eyeScale: 1.05, browL: fz({ dy: -2.6, rot: -9 }), browR: fz({ dy: 0, rot: 0 }), mouth: "smirk", cheeks: false }),
  surprised: fz({ lid: 0, eyeScale: 1.3, browL: fz({ dy: -3.4, rot: -3 }), browR: fz({ dy: -3.4, rot: 3 }), mouth: "open", cheeks: false }),
  grimace: fz({ lid: 0.5, eyeScale: 0.95, browL: fz({ dy: 1, rot: 15 }), browR: fz({ dy: 1, rot: -15 }), mouth: "teeth", cheeks: false }),
  content: fz({ lid: 0.38, eyeScale: 1, browL: fz({ dy: -0.6, rot: -6 }), browR: fz({ dy: -0.6, rot: 6 }), mouth: "smile", cheeks: true }),
});

export const MOUTHS = Object.freeze(["line", "smirk", "open", "teeth", "smile"]);

// Gaze: unit-ish vector (each axis in [-1,1]) from a puppet head toward a target point.
// Looks fully sideways once the target is 60 units away; closer targets turn the eyes less.
export function gazeVector(headX, headY, targetX, targetY, reach = 60) {
  const dx = targetX - headX;
  const dy = targetY - headY;
  const dist = Math.hypot(dx, dy);
  if (!Number.isFinite(dist) || dist < 1e-6) return { x: 0, y: 0 };
  const mag = Math.min(1, dist / reach);
  return { x: (dx / dist) * mag, y: (dy / dist) * mag };
}
