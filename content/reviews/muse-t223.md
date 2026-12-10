# Muse t223 — vinaya-sima WebKit-only failures: closing horizontal overflow (`doc 401/400`) + normal-motion drag lift

Scope respected: only `runtime/stages/vinaya-sima.view.mjs`,
`runtime/stages/vinaya-sima.style.mjs`, `tests/v2/vinaya-sima/e2e.mjs`, and this
review. `scripts/data/*`, `scripts/build-v2.mjs`, scene files, harness, and all
other scenes untouched. `s/vinaya-sima.html` not hand-edited and not regenerated
(see Checks: regeneration not needed).

Evidence note: `webkit0.log` is not present in this worktree (`**/*.log` finds
none; the scratchpad-external path is denied in this session), so no log line is
quoted below. Diagnosis is from the FAIL figures quoted in the task
(horizontal overflow at closing: doc 401 vs win 320, doc 400 vs win 390,
`tests/v2/vinaya-sima/e2e.mjs` main flow), the harness/layout geometry, the view
code, and the in-repo precedents named in the task (`runtime/stages/middle.view.mjs`
snap-back fix, `tests/v2/middle/e2e.mjs` overflow diagnostic, and the
kalama/mindfulness normal-motion drag fixes, `content/reviews/muse-t162.md` /
`muse-t164.md`).

## Root cause

### 1. Closing horizontal overflow — the se button's residual drag translate

The main flow drags the `se` button onto the visible se post, then presses `sw`
(closing appears), and checks `noOverflow(page, "closing")`. The dragged button's
right edge at the instant of the drop is, by construction, the pointer x (the se
post centre) plus half the button width:

- **320px:** post buttons are one per row (flex basis `9em` = 162px at the
  harness's 18px root; two plus gap exceed the 296px container), so the se button
  is 296px wide, centre at 160. The se post centre is at
  `12 + 262/320 × 296 ≈ 254`. Residual `dx ≈ +94`; dragged right edge
  `≈ 254 + 148 = 402` — reported doc width **401**.
- **390px:** two buttons per row, each ≈177.6px wide; se is row 2, column 1
  (right edge ≈189.6, centre ≈100.8). The se post centre is at
  `12 + 262/320 × 366 ≈ 312`. Residual `dx ≈ +211`; dragged right edge
  `≈ 312 + 89 = 401` — reported doc width **400**.

Both reported widths are the dragged button's right edge, not closing text.
`clearDragVisual` removed `.is-dragging` (which carries `transition:none`)
*before* clearing the inline transform, so the `.35s` snap-back transition on
`.vinaya-sima-post` ran from that residual translate. On WebKit the transformed
rect counts toward `documentElement.scrollWidth` during that window, and the
closing check (se drag → sw press → assertions) lands inside it. This is the
middle-scene mechanism verbatim (`runtime/stages/middle.view.mjs:228-245`).

### 2. Normal-motion drag not lifting — two compounding fragilities (kalama pattern)

The normal-motion test (`e2e.mjs`, 1440×900) is the only vinaya-sima drag that
scrolls only the nw button (`scrollIntoViewIfNeeded()`), with no stage scroll
and no centre guard. As measured for kalama (`muse-t162.md`): Chromium's minimal
scroll honours `scroll-margin-bottom`, stopping the button bottom well above the
viewport bottom, so its centre is above the fixed bar (top ≈839 of 900). WebKit's
minimal scroll leaves the bottom flush with the viewport bottom (900), putting
the 48px button's centre at ≈876 — at/under the bar — so a real mouse-down there
hits `#source-bar`, no press reaches the view, and `data-dragging` stays `"0"`.
(The tall stage — 486px at 1440 — is what pushes the button below the fold;
`dragPost` drags pass because they first scroll the stage to the top.)

Even when the press lands, the view's drag was fragile to WebKit event order /
capture loss, exactly as in kalama/mindfulness:

- *Family lock-in:* `startDrag` recorded whichever of `pointerdown`/`mousedown`
  arrived first as `drag.kind`, and window move/up handlers then ignored the
  other family. If an engine delivers a mouse drag as only one family after the
  other won the press, every move is ignored and the button never lifts.
- *Capture-loss reset:* `lostpointercapture` unconditionally called
  `endDrag(ev, true)`, clearing the visual and `data-dragging="0"`. A mid-press
  capture loss (no release) would cancel a live lift even though the window
  move/up tracking — added precisely so the drop is seen when capture is
  unavailable or the pointer leaves the lagging rect — still owns the drag.

Checked and ruled out: `.vinaya-sima-post` already carries `touch-action:none`
(`vinaya-sima.style.mjs:24`), so no touch-action change was needed. The sway
animation is on the SVG tree groups (`.vs-sway`, translateY −3px), not on the
dragged button or the drop-target posts, and a grep of `runtime/stages` finds no
scene pausing a sway/idle animation on pointerdown (no `animation-play-state`
pattern exists in product code); the sway scenes that pass their normal-motion
drag tests on WebKit (kalama, mindfulness) do so with the family/capture/scroll
fixes applied below, which is the pattern followed here.

## Change

- `runtime/stages/vinaya-sima.view.mjs:276-294` — `clearDragVisual` now applies
  the proven middle-scene fix: after removing `.is-dragging`, if the dragged
  button's rect lies outside the viewport horizontally
  (`r.right > win.innerWidth || r.left < 0`), set inline `transition:none`,
  clear the transform, force a reflow (`void d.btn.offsetWidth`) so it commits,
  then restore the CSS transition. Inside-viewport drops (e.g. 1440px) keep the
  animated snap-back exactly as before.
- `runtime/stages/vinaya-sima.view.mjs:311-341` — both event families are
  accepted while a drag is live, whichever won the press (kalama pattern):
  `pointermove` still checks `pointerId` for a pointer-started drag
  (`moveDrag(ev, fromMouse)`), `mousemove` is accepted for any live drag,
  `pointerup` ends a pointer-started drag on matching `pointerId`, and `mouseup`
  is a fallback end for any live drag. A duplicate-family event for the same
  physical move recomputes the same transform/drop (idempotent); the first up
  ends the drag, removes the listeners, and arms the existing click swallow, so
  tap/keyboard/click behaviour is unchanged. The registered listener set is
  identical (pointermove/pointerup/pointercancel/mousemove/mouseup), so dispose
  listener accounting is unchanged.
- `runtime/stages/vinaya-sima.view.mjs:358-366` — `lostpointercapture` now
  cancels only when no button is pressed (`ev.buttons === 0`, i.e. the up was
  genuinely missed). A mid-press capture loss is ignored because the window
  tracking still owns the drag.
- `runtime/stages/vinaya-sima.style.mjs:3-6,23` — button `scroll-margin-bottom`
  96px → 120px (above the fixed bar's ~61px, ~69px in comfort), following the
  kalama/dependent/jhana precedent, for engines that honour scroll-margin.
  Header comment states the WebKit minimal-scroll caveat explicitly.
- `tests/v2/vinaya-sima/e2e.mjs:161-203` — new `scrollPostCentreAboveBar(page,
  sel)` helper (the kalama tiered computed-scroll helper, adapted): one
  `window.scrollTo` that scrolls as a real user would until the button centre is
  above the bar — tier 1 (button fully on screen, bottom clears the bar by 12px)
  is the smallest move, so Chromium's already-correct position is preserved
  exactly; fallback tiers relax only the helper's own bottom/top preferences,
  never the centre-above-bar requirement.
- `tests/v2/vinaya-sima/e2e.mjs:566-576` — the helper is applied in the
  normal-motion drag after `scrollIntoViewIfNeeded()`, and a new unconditional
  check *requires* the button centre to be strictly above `barTop` and
  hit-testable (`elementFromPoint`) before `mouse.down()`.
- `tests/v2/vinaya-sima/e2e.mjs:204-248` — `noOverflow` now uses the middle
  scene's self-diagnosing message (copied from `tests/v2/middle/e2e.mjs`): on
  overflow it reports `doc`, `body`, `win`, and the top 6 elements whose
  `rect.right` sticks out past `innerWidth` (tag/id/class/right/width/excess,
  position, transform, margins, computed width, pseudo content).

Not weakened: no assertion or guard was deleted, skipped, or loosened, and two
checks were added/enriched. In particular the `dragPost` guard refusing any
centre outside the viewport, at/under the fixed source-bar top, or not
hit-testable (`e2e.mjs:132-148`, including `c.y < pts.barTop` at line 134) is
byte-identical, as are the lift/drop assertions (`data-dragging "1"`,
`data-drag-over` equals the post, history grew, post marked) and the
normal-motion assertions (`data-dragging "1"` while lifted, `is-dragging`,
`"0"` on release, nothing marked on a drop elsewhere). The `noOverflow`
assertion itself is unchanged (`ok(o.doc <= o.win)`); only its message gained
the diagnostic. No browser-specific branch or exemption was introduced
(grep of `tests/v2/vinaya-sima/**`: no `skip`/`test.skip`; the only `webkit`
string is the pre-existing launcher comment at `e2e.mjs:18`).

## Checks run (static — this session has only file tools, no shell/browser)

- Re-read every edited region after editing: `clearDragVisual` and the drag
  lifecycle (`vinaya-sima.view.mjs:276-369`), the style header + button rule
  (`vinaya-sima.style.mjs:1-48`), the helper + `noOverflow` + `dragPost` guard
  (`e2e.mjs:107-248`), and the normal-motion call site and assertions
  (`e2e.mjs:559-594`). Confirmed: first-up ends the drag and removes listeners,
  swallow-click only for active drags, plain-tap path (`!d.active` early return)
  unchanged, `lostpointercapture` keeps the missed-up cleanup (`buttons === 0`),
  drag listener types/count unchanged.
- Overflow arithmetic hand-checked above: the dragged se button's right edge at
  drop is ≈401–402px at both 320 and 390 (post centre + half button width),
  matching the reported doc widths 401/400. With the fix, that rect triggers
  `outside` at both widths (401 > 320, 401 > 390) and the transform clears
  without a transition, so `scrollWidth` no longer includes it at the closing
  check; at 1440 the dragged rect is inside the viewport and behaviour is
  unchanged.
- Helper arithmetic hand-checked at 1440×900: Chromium (bottom ≥120px above the
  viewport bottom after the style change → bottom ≈780 < barTop−12 = 827) →
  tier 1 clamps to the current scroll (no-op). WebKit (bottom flush at 900) →
  tier 1 scrolls ≈73px further, centre ≈803 < barTop 839, button fully on
  screen. Content below the button (actions row, readout, body padding) gives
  the extra scroll room; if no feasible scroll existed the helper leaves the
  scroll alone and the new call-site check fails loudly.
- Grepped `tests/v2/vinaya-sima/**`: no `skip`, no new `webkit`/engine branch;
  `scrollPostCentreAboveBar` appears exactly at its definition and the one
  normal-motion call site; the `dragPost` guard lines are unchanged.
- Grepped the unit tests: neither `style.test.mjs` nor `scene.test.mjs` pins
  the old 96px scroll-margin or any drag-listener predicate, so the style/view
  changes break no unit assertion by inspection.
- Regeneration check: grepped `s/` for `scroll-margin-bottom|is-dragging|
  setPointerCapture|vinaya-sima-post` — no matches; `s/vinaya-sima.html:10-14`
  loads `runtime/boot.mjs` and embeds no stage CSS/view code, and scene/registry
  inputs are unchanged, so `node scripts/build-v2.mjs` is expected to
  regenerate byte-identical pages. The generated page was not hand-edited.

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e: NOT_RUN here. Gate command: `node tests/v2/vinaya-sima/e2e.mjs`.
  Expected unchanged on Chromium: the snap-back fix only engages when the
  dragged rect is already outside the viewport (never at 1440; at 320/390 it
  only removes the return animation, no state change); duplicate-family moves
  are idempotent recomputations and the first up ends the drag; the
  lostpointercapture guard only skips cancelling while a button is still
  pressed; helper tier 1 is a no-op at Chromium's scroll position; the 120px
  scroll-margin matches the kalama precedent already green on Chromium.
- WebKit e2e (`R11_BROWSER=webkit`, webkit0 shard): NOT_RUN here by design —
  this is the CI confirmation the task reserves. Expected: closing overflow
  gone (transform cleared without transition when outside the viewport, and
  the new diagnostic would name any remaining offender); the normal-motion
  `mouse.down()` now lands on the button (centre above the bar, hit-tested by
  the new check) and the lift registers via whichever event family WebKit
  delivers, immune to a mid-press `lostpointercapture`.
- Unit tests: NOT_RUN here. Commands:
  `node --test tests/v2/vinaya-sima/scene.test.mjs tests/v2/vinaya-sima/reducer.test.mjs tests/v2/vinaya-sima/style.test.mjs`
  (none pins the changed values/predicates; checked by inspection/grep).
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-sima.html`: NOT_RUN
  here (no shell); expected byte-identical per the grep above.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance:
  NOT_RUN, not claimed.
