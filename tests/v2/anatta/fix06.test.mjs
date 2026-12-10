import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import scene, { text } from "../../../content/scenes/anatta.scene.mjs";
import { R9_CORE_CLAIMS } from "../../../scripts/data/claims-registry.mjs"; // read-only

const claim = R9_CORE_CLAIMS.find((c) => c.id === "C11-002-R9-02");

// Audit-06 (content/reviews/agy-audit-06.md) regression checks that fit the node unit runner.
// The behavioural drag/keyboard/focus checks live in e2e.mjs; these pin the view wiring so the
// unit suite still fails if the fixes are removed.
const viewSrc = readFileSync(new URL("../../../runtime/stages/anatta.view.mjs", import.meta.url), "utf8");
const styleSrc = readFileSync(new URL("../../../runtime/stages/anatta.style.mjs", import.meta.url), "utf8");
const e2eSrc = readFileSync(new URL("./e2e.mjs", import.meta.url), "utf8");

test("fix06: a stale drag-up swallow is cleared on keydown, focus change and any new press, and keyboard clicks never consult it", () => {
  assert.ok(viewSrc.includes('"keydown"'), "view clears the swallow on keydown");
  assert.ok(viewSrc.includes('"focusin"'), "view clears the swallow on focus change");
  assert.ok(viewSrc.includes('"pointerdown"') && viewSrc.includes('"mousedown"'), "view clears the swallow on any new press");
  assert.ok(viewSrc.includes("keyboardClickPending"), "keyboard Enter/Space clicks are recognised and never consult the swallow flag");
  assert.ok(viewSrc.includes("clearSwallowClick"), "swallow clearing is centralised (incl. dispose backstop)");
  // negative sensitivity: the old code had no keydown/focusin clearing paths at all
  assert.ok(viewSrc.includes("armSwallowClick()"), "endDrag arms the swallow via the centralised helper");
});

test("fix06(ci7019d9a): a mid-press lostpointercapture does not cancel a live drag, and the narrow stage stays capped above the source bar", () => {
  assert.ok(viewSrc.includes("if (ev.buttons) return;"), "lostpointercapture with a button still pressed must not end the drag (WebKit can fire one mid-press)");
  assert.ok(styleSrc.includes("max-height:34vw"), "narrow stage height is capped so tile centres start above the fixed source bar");
  assert.ok(e2eSrc.includes("formation centre is hit-testable"), "fix06 drag setup refuses a covered formation centre (elementFromPoint guard, unchanged drag assertions)");
});

test("fix06: completion does not jump focus to the closing heading; a 看收束 control does that on activation", () => {
  assert.ok(!viewSrc.includes("if (closingJustShown) closeHead.focus()"), "no immediate focus jump on completion");
  assert.ok(viewSrc.includes('"see-closing"'), "view has a 看收束 control");
  assert.ok(viewSrc.includes("bSeeClosing"), "completion fallback lands on the 看收束 control, not body");
  assert.equal(text.seeClosing, "看收束");
  assert.equal(scene.closing.limits, claim.limitations);
});
