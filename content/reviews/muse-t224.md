# Muse t224 — vinaya-training scene: WebKit-only "horizontal overflow at closing"

Scope respected: only `runtime/stages/vinaya-training.view.mjs`,
`runtime/stages/vinaya-training.style.mjs`,
`tests/v2/vinaya-training/e2e.mjs`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, scene files, and all other scenes
untouched. No assertion or guard was deleted, skipped, or loosened (in
particular `dragStop`'s guard refusing any button/disc centre outside the
viewport, at/under the fixed source-bar top, or not hit-testable,
`tests/v2/vinaya-training/e2e.mjs:131-136`, is byte-identical); no
browser-specific exemption was added; nothing is clipped
(`overflow:hidden`/`overflow-x` was not added).

Evidence note: `webkit0.log` is not present in this worktree, so the
figures are those quoted in the task — `doc 382 vs win 320` and
`doc 393 vs win 390` at `noOverflow(page, "closing")` — plus inspection
of the view/style/harness and the in-repo precedents
`content/reviews/muse-t191.md` (middle snap-back overflow, same fix,
proven on WebKit) and `content/reviews/muse-t162.md` /
`muse-t164.md` (kalama/mindfulness WebKit drag-lift failures).

## Root cause (overflow)

The closing DOM is all `width:auto` blocks, so it can only overflow via
min-content text, margins, or a transform. The one proportional
horizontal transform in the scene is the stop button's post-drag
snap-back: `.vinaya-training-stop` carries
`transition:transform .35s ease` (`vinaya-training.style.mjs:20`) and the
flow test drags the `ordained` button from its resting centre onto the
ordained disc. At 320px the geometry is decisive: body padding puts the
resting button row's right edge at 308px, the ordained disc centre is
≈75px right of the (full-width) ordained button's centre, so at the drop
the dragged rect's right edge is ≈383px — the observed `doc 382`. On
release `clearDragVisual()` cleared the inline transform and the CSS
transition animated the residual `translateX` back to 0 over 0.35s;
during that window the rect inflates
`document.documentElement.scrollWidth`, and the closing `noOverflow`
check runs inside it (excess 62px at 320 = residual ≈74px − 12px inset;
the 390px excess of 3px is the same residual sampled late in the same
0.35s window). WebKit's evaluates complete fast enough to land inside
the window; Chromium lands past it. At 1440 the root is centred with
hundreds of px of slack, and comfort/reduced-motion disable the
transition — consistent with only 320/390 "closing" failing. This is
exactly the mechanism proven for `middle` in muse-t191.

## Root cause (normal-motion drag lift)

The normal-motion group is the only vinaya-training drag that relies on
`scrollIntoViewIfNeeded()` alone plus a real `mouse.down()` at the
button centre, and the view's drag lifecycle had the same three
WebKit fragilities already documented and fixed for kalama
(muse-t162) and mindfulness (muse-t164), scenes whose sway/idle
animation likewise runs only under normal motion:

1. **Family lock-in:** `startDrag` recorded whichever of
   `pointerdown`/`mousedown` arrived first as `drag.kind`, and the
   window move/up handlers then ignored the other family. If WebKit
   delivers the mouse drag primarily as the other family (or in the
   opposite order), every move is ignored and `data-dragging` stays
   `"0"` while lifted.
2. **Capture-loss reset:** `lostpointercapture` unconditionally
   cancelled the drag. A mid-press capture loss (no release) — which
   WebKit can fire without an up — resets `data-dragging` to `"0"`
   even though the window move/up tracking still owns the drag.
3. **Press landing under the fixed bar:** WebKit's minimal
   `scrollIntoViewIfNeeded` does not honour `scroll-margin-bottom`
   (documented in-repo at `tests/v2/dependent/e2e.mjs` and muse-t162):
   it can leave the button bottom flush with the viewport bottom with
   its centre at/under `#source-bar`'s top, so the real mouse-down
   hits the bar, never reaches the button, and no drag starts. The
   running `.vt-sway` SVG animation is left contending during the
   press; other scenes' dragged controls already carry
   `touch-action:none` (this scene's stop buttons do too,
   `vinaya-training.style.mjs:20` — verified, no change needed).

## Change

- `runtime/stages/vinaya-training.view.mjs` (`clearDragVisual`, copied
  from `middle.view.mjs:228-245`): before clearing the drag transform,
  if the dragged button's rect is already outside the viewport
  horizontally (`right > innerWidth` or `left < 0`), clear it with
  `transition:none` (committed by a forced reflow) and restore the CSS
  transition afterwards. Drops that stay inside the viewport (e.g.
  1440, drop-away) keep the animated snap-back unchanged.
- `tests/v2/vinaya-training/e2e.mjs` (`noOverflow`, copied from
  `tests/v2/middle/e2e.mjs:147-191`): the assertion is unchanged
  (`ok(o.doc <= o.win, …)`); only the message grew. It now reports
  `documentElement.scrollWidth` ("doc"), `body.scrollWidth` ("body"),
  `window.innerWidth` ("win"), and the 6 elements whose
  `getBoundingClientRect().right` exceeds `innerWidth` by the most,
  each with tag, id, class, rect right, rect width, excess, computed
  position/transform/margin-right/width, and `::before`/`::after`
  content. If this fix is wrong, the next WebKit failure names the
  real culprit.
- `runtime/stages/vinaya-training.view.mjs` (drag lifecycle, kalama
  pattern `kalama.view.mjs:326-380`): while a drag is live, both event
  families are accepted (`moveDrag(ev, fromMouse)`; `pointermove`
  still checks `pointerId` for a pointer-started drag, `mousemove`
  accepted for any live drag, `pointerup` ends a pointer-started drag
  on matching `pointerId`, `mouseup` is a fallback end for any live
  drag). A duplicate-family event recomputes the same transform/drop;
  the first up ends the drag, removes the listeners, and arms the
  existing click swallow, so tap/keyboard/click behaviour is
  unchanged. The registered window listener set is identical
  (pointermove/pointerup/pointercancel/mousemove/mouseup), so dispose
  listener accounting is unchanged. `lostpointercapture` now cancels
  only when no button is pressed (`ev.buttons === 0`); a mid-press
  capture loss is ignored because the window tracking owns the drag.
- `runtime/stages/vinaya-training.view.mjs` + `.style.mjs` (sway
  paused on press): `startDrag` sets `data-pressing="1"` on the root
  and `clearDragVisual` removes it; the new CSS rule
  `.vinaya-training[data-pressing="1"] .vt-sway{animation-play-state:paused}`
  pauses the decorative tree sway for exactly the press/drag lifetime
  and resumes it on release. `animationName` is unaffected, so the
  normal-motion/comfort-live sway assertions still read
  `vinaya-training-sway` (and `none` under calm, whose `!important`
  rules still dominate).
- `tests/v2/vinaya-training/e2e.mjs` (normal-motion call site,
  kalama pattern `scrollCardCentreAboveBar`): new
  `scrollBtnCentreAboveBar(page, sel)` helper applied after
  `scrollIntoViewIfNeeded()` — one computed `scrollTo` (tiered
  preferences, smallest move first, so Chromium's already-correct
  position is preserved exactly) that scrolls as a real user would
  until the button centre is above the bar. A new check at the call
  site then *requires* the centre to be strictly above `barTop` and
  hit-testable (`elementFromPoint`) before `mouse.down()`.
  Unconditional — no browser branch, no exemption. The helper only
  relaxes its own scroll preferences in fallback tiers, never the
  centre-above-bar requirement; if no feasible scroll exists the new
  check fails loudly.

Not weakened: no assertion or guard was deleted, skipped, or
loosened, and one check was added. `dragStop`'s guard (viewport
bounds, `c.y < pts.barTop`, hit-tests, lift/drop/state assertions) and
the normal-motion lift/drop/release assertions (`data-dragging "1"`
while lifted, `is-dragging`, `"0"` on release, dropped-away message)
are unchanged.

## Checks run

Static, in this environment (only file tools are available here — no
shell/browser — so browser/unit/build runs are NOT_RUN below, stated
plainly, not claimed):

- Re-read every edited region after editing: view drag code
  (`vinaya-training.view.mjs:286-395`), style
  (`vinaya-training.style.mjs:38-39`), e2e helper + diagnostic + call
  site (`e2e.mjs:151-201,225-269,600-631`), and the unchanged
  `dragStop` guard (`e2e.mjs:106-149`): overflow check still asserts
  `doc <= win`; snap-back fix touches only the release path and
  restores `style.transition` synchronously; family acceptance is
  idempotent, first-up ends + removes listeners, swallow-click only
  for active drags, plain-tap path unchanged; `lostpointercapture`
  keeps the missed-up cleanup (`buttons === 0`); `data-pressing` is
  set in `startDrag` and cleared in `clearDragVisual`, which every
  `endDrag` path calls.
- Hand-checked the helper's tier arithmetic against the kalama
  precedent: tier 1 clamps to the current scroll when it already
  satisfies (Chromium no-op); on WebKit's flush-bottom minimal scroll
  it scrolls just enough further for the centre to clear `barTop`.
- Grepped `tests/v2/vinaya-training/**`: no `.skip`/`test.skip` and
  no `R11_BROWSER`/engine branch introduced (the only `R11_BROWSER`
  hit is the pre-existing launcher comment at `e2e.mjs:18`).
  Grepped the view: the five window drag listeners are registered
  exactly once each, same types as before.
- Confirmed `tests/v2/vinaya-training/style.test.mjs` pins no
  scroll-margin value, no `animation-play-state`, and no
  `data-pressing` rule (checked by inspection/grep); the pinned
  comfort/motion-off/focus/theme rules are byte-unchanged, and the
  CSS parser ignores the new `animation-play-state` declaration when
  collecting animation names.
- Confirmed `s/vinaya-training.html` loads `runtime/boot.mjs`
  (`s/vinaya-training.html:13-14`) and embeds no stage CSS/view code
  (no `VINAYA_TRAINING_CSS`/`vt-sway`/`data-pressing` in the page);
  scene/registry inputs are unchanged, so regeneration is expected
  byte-identical. NOT_RUN here (no shell) — gate to confirm with
  `node scripts/build-v2.mjs`.
- Chromium expectation (argument, not a run): at 320/390 the drop
  rect is outside the viewport, so the transform now clears instantly
  and the closing check cannot observe a residual; at 1440 and for
  drop-away releases the rect is inside, so behaviour is unchanged;
  the tier-1 helper is a no-op at Chromium's scroll position; the
  view's duplicate-family moves are idempotent recomputations.

NOT_RUN here (gate/CI to confirm):

- Chromium e2e for this scene (expected green per above):
  `node tests/v2/vinaya-training/e2e.mjs`
- WebKit e2e (CI confirmation of this fix):
  `R11_BROWSER=webkit node tests/v2/vinaya-training/e2e.mjs`
- Unit tests:
  `node --test tests/v2/vinaya-training/style.test.mjs tests/v2/vinaya-training/scene.test.mjs tests/v2/vinaya-training/reducer.test.mjs`
- `node scripts/build-v2.mjs` regeneration of `s/vinaya-training.html`
  (expected byte-identical; see above).
- Real-device / real-iPhone WebKit, screen-reader, and human
  acceptance: NOT_RUN, not claimed.
