# Muse t221 — vinaya-money scene: WebKit-only closing overflow + normal-motion drag lift

Scope: only `runtime/stages/vinaya-money.view.mjs`,
`runtime/stages/vinaya-money.style.mjs`, `tests/v2/vinaya-money/e2e.mjs`,
and this review. `scripts/data/*`, `scripts/build-v2.mjs`, scene files, and
all other scenes untouched. No assertion or guard was deleted, skipped, or
loosened — in particular the `dragCase` guard refusing any centre outside
the viewport, at/under the fixed source-bar top, or not hit-testable is
unchanged (`tests/v2/vinaya-money/e2e.mjs:193-198`). No browser-specific
exemption or branch was added.

Evidence note: `webkit0.log` is not present in this worktree
(`**/*.log` finds none), so the figures are those quoted in the task —
horizontal overflow at closing (`doc 375 vs win 320`), normal-motion
`drag lifted: got "0" want "1"`, and
`dragCase(pali): visible table slip is not the highlighted drop target` —
plus inspection of this scene's view/style/e2e and the in-repo precedents
for the same symptoms (`content/reviews/muse-t191.md` for the middle
snap-back overflow, `content/reviews/muse-t162.md` for the kalama
WebKit drag that reads `data-dragging="0"` in normal motion).

## Root causes

1. **Closing overflow (320px): post-drop snap-back of the dragged case
   button.** At 320px the case buttons (`flex:1 1 9em` at the harness's
   18px font = 162px basis) do not fit two to a row in the 296px content
   width, so each button is a single full-width flex row (resting right
   edge ≈308 including body padding). The flow drags `mahi` from its
   resting centre to the visible table slip centre (SVG x234/320 ≈227px),
   a residual `translateX` of ≈+67px; its transformed right edge is
   therefore ≈375 — exactly the reported `doc 375`. On release,
   `clearDragVisual()` removed `.is-dragging` (which sets
   `transition:none`) before clearing the inline transform, so the CSS
   `transition:transform .35s ease` animated the residual translate back
   over 0.35s, inflating `document.documentElement.scrollWidth` for that
   whole window. The closing `noOverflow` check runs inside it on a fast
   WebKit run (and Chromium lands past it). Reduced-motion/comfort
   disable the transition, and at 1440 the centred root has slack —
   consistent with only this closing check failing.

2. **Normal-motion drag does not lift (1440px): two compounding defects,
   the kalama t162 pair.**
   - *The press can miss the button entirely on WebKit.* The
     normal-motion test is the only vinaya-money drag that positions its
     start point with `scrollIntoViewIfNeeded()` alone (every `dragCase`
     instead centres button+slip with one computed `scrollTo`). The tall
     stage pushes the first case-button row below the fold at 1440×900;
     Chromium's minimal scroll honours `scroll-margin-bottom`, stopping
     the button clear above the fixed source bar, but WebKit's minimal
     scroll ignores it (documented in-repo at
     `tests/v2/dependent/e2e.mjs:99-104`), leaving the button bottom flush
     with the 900px viewport bottom and its centre (~876 for a ≥48px
     button) at/under the bar top (~835). The real `mouse.down()` then
     hits `#source-bar`, no `pointerdown` reaches the view, and
     `data-dragging` correctly stays `"0"`.
   - *The view's drag was fragile to WebKit event order even when the
     press lands.* `startDrag` locked the drag to whichever of
     `pointerdown`/`mousedown` arrived first, and the window handlers
     then ignored the other family (`drag.kind` gates), so a drag
     delivered in the opposite/one family never moves. And
     `lostpointercapture` unconditionally called `endDrag(ev, true)`,
     so a mid-press capture loss cancelled a live lift and reset
     `data-dragging`/`data-drag-over` — the window move/up tracking that
     exists precisely for when capture is unavailable was torn down.

3. **`dragCase(pali)` highlighted-target failure.** `data-drag-over` is
   set only inside `moveDrag` on the window listeners, so it is the
   direct downstream of defect 2's second half (moves ignored by family
   lock-in, or a capture-loss cancel clearing the highlight). It also
   runs immediately after the first normal-motion test, which aborts on
   the failed lift assertion with the mouse still down (`R.T` catches
   the throw, `tests/v2/view2d/static-server.mjs:34-38`; `mouse.up()` is
   never reached), contaminating the second drag. Fixing the lift (so
   the release actually happens) and removing the family/capture
   fragility address both paths; no independent product defect in
   `overTable` itself was found (it is a pure bounding-box test of the
   visible slip group, unchanged).

On the sway hint: the swaying elements here are the SVG trees
(`.vs-sway`, `runtime/stages/vinaya-money.style.mjs:39-40`); the dragged
button carries no idle animation, and a grep of `runtime/` for
`animationPlayState` / `animation-play-state` / `paused` finds no
precedent to copy. The proved pattern for this exact symptom in a sway
scene is kalama's (t162): family-agnostic window tracking, a
buttons-pressed guard on `lostpointercapture`, `scroll-margin-bottom`
120px, and an e2e scroll that puts the drag start centre above the bar
before pressing. `touch-action:none` was already on the case buttons
(`vinaya-money.style.mjs:24`) and is retained.

## Change

- `runtime/stages/vinaya-money.view.mjs:289-305` (`clearDragVisual`) —
  the middle t191 fix adapted: before clearing the drag transform, if
  the dragged button's rect is already outside the viewport horizontally
  (`right > innerWidth` or `left < 0`), clear it with `transition:none`
  (forced reflow commits it) and restore the CSS transition. Drops that
  stay inside the viewport (e.g. 1440) keep the animated snap-back.
- `runtime/stages/vinaya-money.view.mjs:322-351` (`moveDrag` /
  `attachDragListeners`) — the kalama t162 fix: while a drag is live both
  event families are accepted regardless of which won the press
  (`pointermove` still checks `pointerId` for a pointer-started drag;
  `mousemove` is accepted for any live drag; `pointerup` ends a
  pointer-started drag on matching id; `mouseup` is a fallback end for
  any live drag). Duplicate-family events recompute the same
  transform/drop; the first up ends the drag, removes the listeners, and
  arms the existing click swallow. The registered listener set is
  identical (pointermove/pointerup/pointercancel/mousemove/mouseup), so
  dispose accounting is unchanged.
- `runtime/stages/vinaya-money.view.mjs:368-376` (`lostpointercapture`) —
  cancels only when no button is pressed (`ev.buttons === 0`, the up was
  genuinely missed); a mid-press capture loss is ignored because the
  window tracking still owns the drag.
- `runtime/stages/vinaya-money.style.mjs:3-5,23` — button
  `scroll-margin-bottom` 96px → 120px (above the fixed bar's ~61px),
  following the kalama/mindfulness precedent, for engines that honour
  scroll-margin; the header comment states the WebKit caveat.
- `tests/v2/vinaya-money/e2e.mjs:213-257` (`noOverflow`) — middle t191
  diagnostic copied: the assertion is unchanged (`ok(o.doc <= o.win)`);
  only the message grew to report `body.scrollWidth` and the top-6
  elements past `innerWidth` with tag/class/rect/computed style, so a
  future overflow names its culprit.
- `tests/v2/vinaya-money/e2e.mjs:105-157,589-599` — new
  `scrollButtonCentreAboveBar` helper (kalama's, adapted) applied in the
  normal-motion drag after `scrollIntoViewIfNeeded()`: one computed
  `scrollTo` that scrolls as a real user would until the button centre
  is above the bar (tier 1 keeps Chromium's already-correct position
  exactly). A new check at the call site then *requires* the centre to
  be above `barTop` and hit-testable before `mouse.down()`. Unconditional
  — no browser branch, no exemption. The helper's fallback tiers relax
  only its own bottom/top preferences, never the centre-above-bar
  requirement, and the `dragCase` guard (`e2e.mjs:193-198`, including
  `cc.y < pts.barTop`) and all lift/drop assertions (`:203-206`,
  `:603-608`) are byte-identical.

## Checks run

Static, in this environment (only file tools are available here, so
browser runs are NOT_RUN below — stated plainly, not claimed):

- Re-read every edited region after editing: view snap-back + drag
  lifecycle (`vinaya-money.view.mjs:289-376`), style (whole file),
  e2e helper + `dragCase` guard (`e2e.mjs:105-257`), and the
  normal-motion call site (`e2e.mjs:585-611`).
- Confirmed the `dragCase` guard (viewport bounds, `cc.y < pts.barTop`,
  hit tests at `:193-198`) and the lift/highlight/drop assertions
  (`:203-206`) are unchanged, as are the normal-motion assertions
  (`:603-608`, lift/release/nothing-placed/dropped-away message); one
  check was added (`:599`), none loosened.
- Hand-checked the helper tiers for this geometry: Chromium with the
  120px scroll-margin already satisfies tier 1 (no-move clamp); WebKit
  bottom-flush at 900 → tier 1 scrolls ≈73px further, centre well above
  `barTop`, button fully on screen (48px button vs ~835px allowance);
  page content below the buttons (readout/closing + 120px harness bottom
  padding) makes that scroll feasible.
- Grepped `tests/v2/vinaya-money/**` for `.skip`/`skip(`/
  `R11_BROWSER`: only the pre-existing launcher comment at
  `e2e.mjs:19`; grepped `runtime/` for `animationPlayState` /
  `animation-play-state` / `paused`: no matches (no such precedent).
- Grepped the view: the five window drag listeners are registered
  exactly once each with the same types as before; button listeners
  (click/pointerdown/mousedown/lostpointercapture) unchanged in count,
  so the dispose tracker accounting is unaffected. Duplicate-family
  moves are idempotent recomputations and the first up removes the
  listeners, so plain-tap/keyboard/click behaviour is unchanged.
- Read `tests/v2/vinaya-money/style.test.mjs`: it pins comfort sizes,
  motion-off rules, keyframes, focus outline and theme variables — not
  the `scroll-margin-bottom` value — so the 96px → 120px change breaks
  no unit assertion by inspection.
- Grepped `s/vinaya-money.html` for `scroll-margin|vinaya-money-case|
  setPointerCapture`: no matches — the generated page loads the runtime
  modules and does not embed the changed view/style code, and
  scene/registry inputs are unchanged, so `node scripts/build-v2.mjs`
  regeneration is expected byte-identical (not run here; no shell).

## NOT_RUN (no shell/browser in this environment; gate/CI to confirm)

- Chromium e2e (gate must confirm stays green): `node
  tests/v2/vinaya-money/e2e.mjs`. Expected unchanged on Chromium: tier-1
  helper is a no-op at Chromium's scroll position, duplicate-family
  moves are idempotent, and at 320 the out-of-viewport drop now clears
  instantly instead of gliding (the closing check previously landed
  after the glide on Chromium, so its result is the same).
- WebKit e2e (CI confirmation): `R11_BROWSER=webkit node
  tests/v2/vinaya-money/e2e.mjs`. Expected: the press lands on the button
  (centre above the bar, hit-tested by the new check), the lift registers
  via whichever event family WebKit delivers and survives a mid-press
  capture loss, and no snap-back residual inflates `scrollWidth` at
  closing. If the overflow diagnostic now reports a different culprit,
  it names it directly.
- Unit tests: `node --test tests/v2/vinaya-money/scene.test.mjs
  tests/v2/vinaya-money/reducer.test.mjs
  tests/v2/vinaya-money/style.test.mjs`.
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-money.html`:
  expected no-op per the grep above.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance:
  NOT_RUN, not claimed.
