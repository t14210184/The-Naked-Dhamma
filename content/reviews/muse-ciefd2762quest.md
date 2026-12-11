# Muse ciefd2762quest — quest drag-without-pointer-capture WebKit FAIL

- **Failing SHA**: `efd27623b6356a385d837df8586e1fa015ab0e1d`
- **Exact FAIL** (`content/ops/r11/ci-logs/efd27623/fails-149303147023.tsv:1`, WebKit job 149303147023):
  `FAIL drag drag without pointer capture still tracks outside the stage and ends cleanly on release :: drag without pointer capture to stop-first still views it: got "" want "first"`
- **Scope**: only `runtime/stages/quest.view.mjs` changed, plus this review. No test, scene
  (`content/scenes/quest.scene.mjs`), registry, style, art, or generated-page change; no dialogue
  invented, no versions merged. `s/quest.html` loads `runtime/boot.mjs` and embeds no view code
  (checked by grep/read), so regeneration via `scripts/build-v2.mjs` is expected to be a no-op
  (NOT_RUN here — see Checks).

## Root cause

The failing test (`tests/v2/quest/e2e.mjs:378-416`, unchanged) stubs `setPointerCapture` on the
token to throw, drags the traveller outside the stage, asserts it tracks and ends cleanly with
`沒有停靠` + snap-back, then immediately drags again (same stub) to `stop-first` and expects
`data-at="first"`. In the WebKit CI log the first half passed and the second drag left
`data-at=""` — the drag never landed. Two product defects in the drag lifecycle explain this,
both previously measured and fixed in sibling scenes:

1. **Pointer-capture leak into the next drag (primary).** `beginDrag` took pointer capture on
   the token (`art.token.gx.setPointerCapture`, former `quest.view.mjs:281`) and registered
   `lostpointercapture → endDrag(ev, true)` unconditionally (former `:290`). The
   `lostpointercapture` that follows a finished drag can leak into the NEXT drag — the mouse
   `pointerId` is reused, so the stale event passes the `pointerId` check in `endDrag` and
   cancels the live drag (`cancelled=true` also suppresses the drop-zone walk) before the real
   `pointerup` is seen. This is exactly the mechanism documented for `fruit` at
   `runtime/stages/fruit.view.mjs:261-267` ("exactly what happened after an outside drop here")
   and removed the same way in `mindfulness`; Chromium's up-then-lost ordering masks it, which
   is why the Chromium job passed this test and WebKit did not. A `buttons`-guarded lost handler
   (the `anatta`/`council-700` variant) was considered and rejected here: a stale lost event
   from the previous drag carries `buttons=0`, indistinguishable from a genuine missed-up for
   the next drag reusing the pointerId. The window `pointerup`/`pointercancel` tracking already
   in the view is the authoritative lifecycle, so capture loss must not be able to cancel a drag.
2. **Animated snap-back raced the next grab (contributing).** After a dropped-elsewhere release,
   `endDrag` cleared the inline `transition:none` and called `placeToken`, so the traveller
   glided back over 0.8s (`.q-tx`/`.q-ty` CSS transitions). `data-t` already read the home
   transform while the visual token was still travelling, so an immediate next grab measured a
   moving target. The `fruit` fix for the identical symptom is an instant (transition-less)
   snap-back on non-landed drops only; landed walks keep their glide through the store update.

Ruled out by the log/code: hit geometry (first drag tracked outside the stage and the
preceding with-capture drag test passed in the same WebKit run, `stop-first` disc centre is
inside its own bounding box), test strictness (no assertion changed), and scroll/bar coverage
(stage is scrolled to centre by the test; drop point is mid-stage).

## Change (`runtime/stages/quest.view.mjs` only)

- `beginDrag` (`:286-295`): no longer calls `setPointerCapture` (test stub now harmless either
  way; window listeners attach as before).
- Removed the `lostpointercapture → endDrag(ev, true)` registration on the token. Genuine
  cancellation still arrives as `pointercancel` (token, svg, window handlers retained).
  Comment at `:273-277` states why no capture is taken.
- `endDrag` (`:242-262`): landed drops restore the CSS transition before `walk()` so the
  traveller glides to its stop spot as before; non-landed/cancelled drops snap back instantly
  (`transition:none`, `placeToken`, `getBoundingClientRect()` flush, transition restored), so
  the traveller is at its home spot the moment the drag ends.
- Untouched: `zoneAt` drop hit-test against each stop disc's own bounding box, `moveDrag`
  tracking, forgiving grab, button/keyboard paths, render/`placeToken` for tap/click walks.

Test strictness: `tests/v2/quest/**` is byte-unchanged — the `elementFromPoint` hit-target
check and the real `mouse.down/move/up` drag assertions are exactly as strict as before; the
existing failing test is itself the regression test for this sequence (outside drop → next drag).

## Local checks (this session has file tools only — no shell/browser)

- Re-read the edited drag region after editing (`quest.view.mjs:236-315`): landed path clears
  transition then walks; missed path captions `沒有停靠`, places instantly, flushes, restores.
- Grepped `runtime/stages/quest.view.mjs`: `setPointerCapture`/`lostpointercapture` now occur
  only in the explanatory comment; no unit test in `tests/v2/quest/*.test.mjs` pins either
  (checked by grep; style test scans CSS only, unchanged).
- Confirmed by inspection that `s/quest.html` embeds no view/CSS code (loads
  `../runtime/boot.mjs`), so `scripts/build-v2.mjs` should regenerate byte-identical output.
- Widths: the drag group runs at 390 in `e2e.mjs`; 320/390/1440 tap/click flows use
  `render`/`placeToken`, which are unchanged (walk transitions preserved — the 1440
  normal-motion `data-t` expectation is unaffected).

## NOT_RUN (gate/CI to confirm)

- Chromium: `node tests/v2/quest/e2e.mjs` — NOT_RUN here (no shell/browser tool in this
  session). Expected unchanged: window tracking already owned outside-stage release, and the
  landed-drop glide is preserved.
- WebKit: `R11_BROWSER=webkit node tests/v2/quest/e2e.mjs` — NOT_RUN here by design (WebKit is
  CI-only per the task). This is the shard that produced the FAIL; it must confirm
  `drag without pointer capture …` passes, with the preceding drag test and zero-console-error
  checks still green.
- Unit tests: `node tests/v2/run.mjs` — NOT_RUN here; no quest unit test pins the removed
  capture/lost behaviour (grep-verified above).
- Regeneration: `node scripts/build-v2.mjs` — NOT_RUN here; expected no-op per inspection above.
- Real-device / touch drag, screen-reader, and human acceptance: NOT_RUN, not claimed.
