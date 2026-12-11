# Muse t222 — vinaya-retreat WebKit-only failures (normal-motion drag lift, dragPlace drop target)

Scope respected: only `runtime/stages/vinaya-retreat.view.mjs`,
`runtime/stages/vinaya-retreat.style.mjs`, `tests/v2/vinaya-retreat/e2e.mjs`,
`tests/v2/vinaya-retreat/harness/index.html`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, the scene file, and all other scenes
untouched. `s/vinaya-retreat.html` not hand-edited (see NOT_RUN).

Evidence note: `webkit0.log` is not present in this worktree (`**/*.log` finds
none; the scratchpad-external path is denied in this session), so no log line
is quoted below. Diagnosis is from the two FAILs quoted in the task
(`normal-motion`: drag lifted got `"0"` want `"1"`; `dragPlace(near)`: visible
plot is not the highlighted drop target), the harness/layout geometry, the
view code, and the in-repo proven precedents for the identical symptoms:
kalama (`content/reviews/muse-t162.md`), mindfulness
(`content/reviews/muse-t164.md`), dependent/jhana/dhamma-gift
(`content/reviews/muse-fix-07.md`, `content/reviews/muse-t161.md`), and the
middle snap-back overflow fix (`runtime/stages/middle.view.mjs`).

## Root cause

Two compounding defects; either alone leaves the normal-motion drag dead on
WebKit while Chromium passes. This scene's WebKit tests ran in CI for the
first time, so neither had been exercised there before.

1. **The real `mouse.down()` in the normal-motion test never lands on the
   button on WebKit (drag lifted got `"0"`).** The normal-motion drag is the
   only retreat drag that scrolls only the button itself
   (`scrollIntoViewIfNeeded()` on the near place button, then `boundingBox()`
   → `mouse.move/down`). Every other retreat drag goes through `dragPlace`,
   which first scrolls the stage into view — that extra scroll is what lifts
   the button centre clear of the fixed source bar at the narrow widths, which
   is why those drags pass on WebKit (and the reduced-motion `dragPlace`
   passes too, since it uses the same helper).
   At 1440×900 the tall stage (`aspect-ratio:320/240`, ~486px at the 36rem
   root) plus caption push the place buttons below the fold. Chromium's
   `scrollIntoViewIfNeeded` honours `scroll-margin-bottom`, stopping the
   button bottom well above the viewport bottom, so its centre sits above the
   fixed bar (top ≈839 of 900). WebKit's minimal scroll does not honour
   `scroll-margin-bottom` (documented in-repo at
   `tests/v2/dependent/e2e.mjs` and the reviews above): it leaves the button
   bottom flush with the viewport bottom (900), putting the ~50px-tall
   button's centre at ≈875 — at/under the bar top (839). A real mouse-down at
   that centre hits the fixed `#source-bar`, not the button; no
   `pointerdown`/`mousedown` reaches the view, no drag starts, and
   `data-dragging` correctly stays `0`. The view cannot set a state for a
   press it never received. The aborted first test also leaves the test's
   mouse physically down, which is how the following `dragPlace(near)` then
   lifts a drag whose release/highlight sequence is already skewed.

2. **The view's drag was fragile to WebKit event order / capture loss even
   when the press lands (visible plot is not the highlighted drop target).**
   - *Family lock-in:* `startDrag` recorded whichever of
     `pointerdown`/`mousedown` arrived first as `drag.kind`, and the window
     move/up handlers then ignored the other family (`drag.kind === "pointer"`
     / `"mouse"` gates). If an engine delivers a mouse drag as only one family
     after the other family won the press (or in the opposite order), every
     move is ignored and the button never lifts / the plot never highlights.
   - *Capture-loss reset:* `lostpointercapture` unconditionally called
     `endDrag(ev, true)`, clearing the visual, the highlighted plot
     (`data-drag-over`) and `data-dragging="0"`. A mid-press capture loss (no
     release) cancels a live lift even though the window move/up tracking —
     added precisely so the drop is still seen if pointer capture is
     unavailable or the pointer leaves the button's (lagging) rect — still
     owns the drag. Between the test's `data-dragging` read and its
     `data-drag-over` read this is exactly a drag that reads lifted but whose
     highlighted plot has been cleared.
   - *Snap-back glide (middle pattern):* `clearDragVisual` removed
     `.is-dragging` before clearing the inline transform, so the `.35s`
     snap-back transition ran from the drop point. While it runs, a residual
     +x translate can push the button past the viewport and widen the
     document at the closing check (the middle.view overflow), and the
     gliding button can sit over a plot the next drag must hit-test.

Ruled out: `touch-action` (place buttons already carry `touch-action:none`,
`vinaya-retreat.style.mjs` `.vinaya-retreat-place`); pointer capture itself
(kept, best-effort, as in every other scene); the sway animation as a layout
actor (transform-only, on SVG tree groups outside the button/zone rects —
paused during a live drag below as a defensive measure, not claimed as the
cause).

## Change

Product code (the kalama/mindfulness pattern, adapted to this scene):

- `runtime/stages/vinaya-retreat.view.mjs:349-379` — while a drag is live,
  both event families are accepted regardless of which won the press:
  `pointermove` still checks `pointerId` for a pointer-started drag
  (`moveDrag(ev, fromMouse)`), `mousemove` is accepted for any live drag,
  `pointerup` ends a pointer-started drag on matching `pointerId`, and
  `mouseup` is a fallback end for any live drag. A duplicate-family event for
  the same physical move recomputes the same transform/drop (idempotent); the
  first up ends the drag, removes the listeners, and arms the existing click
  swallow, so tap/keyboard/click behaviour is unchanged. The registered
  listener set is identical (pointermove/pointerup/pointercancel/mousemove/
  mouseup), so the dispose listener accounting is unchanged.
- `runtime/stages/vinaya-retreat.view.mjs:396-405` — `lostpointercapture` now
  cancels only when no button is pressed (`ev.buttons === 0`, i.e. the up was
  genuinely missed). A mid-press capture loss is ignored because the window
  tracking still owns the drag.
- `runtime/stages/vinaya-retreat.view.mjs:318-332` — `clearDragVisual` now
  clears the transform while `.is-dragging` (transition: none) is still
  active and commits it with a forced reflow before removing the class (the
  middle/uposatha/ovada pattern). This clears the transform without a
  transition — including the middle case where the dragged rect lies outside
  the viewport — so no snap-back glide widens the document at closing or
  covers a plot for the next drag.
- `runtime/stages/vinaya-retreat.style.mjs:25,47` — button
  `scroll-margin-bottom` 96px → 120px (above the fixed bar's ~61px, ~69px in
  comfort), following the dependent/jhana/kalama precedent, for engines that
  honour scroll-margin; header comment (lines 5-7) states the WebKit
  minimal-scroll caveat explicitly. Idle sway is paused while a drag is live
  (`.vinaya-retreat[data-dragging="1"] .vr-sway{animation-play-state:paused}`)
  so the animated SVG subtree is not repainting under pointermove tracking;
  `animationName` is unaffected, so the sway assertions are unchanged.

Test/harness code (no assertion loosened):

- `tests/v2/vinaya-retreat/e2e.mjs:159-201` — new `scrollBtnCentreAboveBar`
  helper (the kalama single-element tiered helper): one computed `scrollTo`
  that scrolls as a real user would until the button centre is above the bar
  — smallest move first, so Chromium's already-correct position is preserved
  exactly (tier 1 clamps to the current scroll when it already satisfies).
- `tests/v2/vinaya-retreat/e2e.mjs:567-578` — applied in the normal-motion
  drag after `scrollIntoViewIfNeeded()`, plus a new check at the call site
  that *requires* the centre to be above `barTop` and hit-testable
  (`elementFromPoint`) before `mouse.down()`. Unconditional — no browser
  branch, no exemption.
- `tests/v2/vinaya-retreat/e2e.mjs:203-247` — `noOverflow` now copies the
  middle e2e diagnostic verbatim: on overflow it names the top elements whose
  `rect.right` sticks out past `innerWidth` (tag/id/class/right/width/excess/
  position/transform/margins/pseudo content). The check itself is unchanged:
  `ok(o.doc <= o.win, ...)` with the same doc/win comparison.
- `tests/v2/vinaya-retreat/harness/index.html:9,11` —
  `html { scroll-padding-bottom: 96px }` (above the bar's 61px height, 69px in
  comfort) and body bottom padding 120px → 160px, mirroring
  dependent/jhana/mindfulness, so even the last control can always be
  scrolled fully above the fixed bar.

Not weakened: no assertion or guard was deleted, skipped, or loosened, and
two checks were added (centre-above-bar/hit-test at the normal-motion call
site; the richer overflow message keeps the same `doc <= win` assertion). In
particular the `dragPlace` guard refusing any centre outside the viewport,
at/under the fixed source-bar top (`c.y < pts.barTop`), or not hit-testable
(`tests/v2/vinaya-retreat/e2e.mjs:129-146`) is byte-identical, as are the
lift/drop/release assertions in the failing tests (`data-dragging "1"` while
lifted, `data-drag-over` equals the dragged place, `"0"` on release,
drop-away caption, marker on the plot after drag).

## Checks run (static — this session has only file tools, no shell/browser)

- Re-read the edited view drag code (`vinaya-retreat.view.mjs:318-414`):
  family acceptance, pointerId gates, first-up ends + removes listeners,
  swallow-click only for active drags, plain-tap path unchanged;
  `lostpointercapture` guard keeps the missed-up cleanup (`buttons === 0`);
  `clearDragVisual` clears under `transition:none` then removes the class.
- Re-read the `dragPlace` guard after editing (`e2e.mjs:129-146`): viewport
  bounds, `c.y < pts.barTop`, hit-test, lift/drop/state assertions all present
  and unchanged.
- Re-read the helper + call site (`e2e.mjs:159-201,561-595`) and hand-checked
  the tier arithmetic at 1440×900: Chromium (button bottom ≥120px above the
  viewport bottom after the style change) → tier 1 keeps the current scroll;
  WebKit (bottom flush at 900) → tier 1 scrolls ~73px further, centre ≈802 <
  barTop 839, button fully on screen (content below the actions row — readout
  plus 160px body padding — gives ample scroll room). Fallback tiers only
  relax the helper's own bottom/top preferences, never the
  centre-above-bar requirement, and the call-site check fails loudly if no
  feasible scroll exists.
- Grepped `tests/v2/vinaya-retreat/**`: no `.skip`/`test.skip`/`skip(` and no
  `R11_BROWSER`/engine branch introduced by this change (the only "WebKit"
  mention is the pre-existing launcher comment at `e2e.mjs:18`).
- Grepped `runtime/stages/vinaya-retreat.view.mjs`: the five window drag
  listeners are registered exactly once each, same types as before; button
  listeners (click/pointerdown/mousedown/lostpointercapture) unchanged in
  count, so the dispose accounting is unchanged.
- Confirmed `tests/v2/vinaya-retreat/style.test.mjs` pins no scroll-margin
  value and no sway play-state (it asserts comfort/base control sizes,
  motion-off rules, focus outline, theme vars, keyframes-defined), so the
  120px margin and the paused-sway rule break no unit assertion by inspection.
- Grepped `s/` for `scroll-margin|vinaya-retreat-place|setPointerCapture`:
  no matches — the generated page loads the runtime modules and does not
  embed the changed view/style code, and scene/registry inputs are unchanged,
  so regeneration is expected byte-identical.

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e: NOT_RUN here. Command for the gate:
  `node tests/v2/vinaya-retreat/e2e.mjs` (Chromium default). Expected
  unchanged on Chromium: tier-1 helper is a no-op at Chromium's scroll
  position, duplicate-family moves are idempotent recomputations, and the
  snap-back clear only removes a transition that previously ran after the
  drop assertions had already read the settled attributes.
- WebKit e2e (`R11_BROWSER=webkit`, webkit0 shard): NOT_RUN here by design —
  this is the CI confirmation the task reserves. Expected:
  `mouse.down()` now lands on the near button (centre above the bar,
  hit-tested by the new check, so the first normal-motion test no longer
  aborts with the mouse held down), the lift registers via whichever event
  family WebKit delivers, a mid-press `lostpointercapture` no longer clears
  the highlighted plot, and `dragPlace(near)` reads `data-drag-over === "near"`.
- Unit tests: NOT_RUN here. Commands:
  `node --test tests/v2/vinaya-retreat/scene.test.mjs tests/v2/vinaya-retreat/style.test.mjs tests/v2/vinaya-retreat/reducer.test.mjs`
  (none pins the old scroll-margin, the drag listener predicates, or sway
  play-state; checked by inspection/grep).
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-retreat.html`:
  NOT_RUN here (no shell); expected no-op per the grep above — the gate
  should run it and confirm the page is unchanged rather than hand-editing
  the generated page.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance:
  NOT_RUN, not claimed.
