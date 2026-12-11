# Muse ci3e7d8acquest — quest drag-without-pointer-capture WebKit FAIL (tracking outside stage)

- **Failing SHA**: `3e7d8ac60f4dd4c0c58184f0e48f0b7c76a5e04a`
- **Exact FAIL** (`content/ops/r11/ci-logs/3e7d8ac6/fails-149639427050.tsv:1`):
  `FAIL drag drag without pointer capture still tracks outside the stage and ends cleanly on release :: token moved while outside stage without pointer capture: translate(0.0px,0px)`
- **Scope**: only `runtime/stages/quest.view.mjs` changed, plus this review. No test, scene
  (`content/scenes/quest.scene.mjs`), registry, style, art, or generated-page change; no dialogue
  invented, no versions merged. `s/quest.html` embeds no view code (grep-verified: no
  `quest.view`/`beginDrag`/`attachDragListeners` in `s/quest.html`; it loads `runtime/boot.mjs`),
  so regeneration via `scripts/build-v2.mjs` is expected to be a no-op (NOT_RUN here — see Checks).

## Root cause

The failing test (`tests/v2/quest/e2e.mjs:378-416`, unchanged) stubs `setPointerCapture` on the
token to throw, presses the traveller, moves the real mouse to a point below `.quest-stage`
(over `.quest-caption`, `stageBox.y + stageBox.height + 40`), and asserts while the button is
still held that the token's `data-t` has moved off its home transform. At this SHA it read
`translate(0.0px,0px)` — no outside-stage step ever updated the token, even though the preceding
with-pointer drag test and inside-stage drags passed in the same run.

The previous ticket's fix (`content/reviews/muse-ciefd2762quest.md`) deliberately took no pointer
capture (capture + `lostpointercapture` leaked into and cancelled the *next* drag in WebKit) and
tracked outside-stage moves only through `pointermove`/`pointerup`/`pointercancel` listeners
attached to `window` *inside* `pointerdown` (`attachDragListeners`, former `quest.view.mjs:278-285`),
with an id-strict `pointerId` check in `moveDrag`/`endDrag`. That is the only outside-stage feed:
inside the SVG the token/svg handlers (`quest.view.mjs:304-318`) carry every step, which is why
inside-stage drags pass while the first step over the page below the stage is lost in WebKit.
Two delivery gaps in that design explain the exact symptom (token still reading its home
transform while held outside):

1. **Mid-gesture window feed.** The only handlers that can see a step retargeted to the caption
   were added to `window` during the `pointerdown` dispatch itself. In WebKit those outside
   steps never reached `moveDrag`. The proven in-repo pattern for the same situation is
   permanent window registration at mount, removed in `dispose` (`runtime/stages/fruit.view.mjs:367-372`),
   plus best-effort capture with window tracking as backstop in the sibling button scenes
   (`runtime/stages/council-700.view.mjs:287-313`, `anatta.view.mjs:316-331`), whose
   outside-release tests pass on WebKit.
2. **Id-strict guard on retargeted mouse moves.** `moveDrag`/`endDrag` dropped any event whose
   `pointerId` differed from the `pointerdown` id. For a single mouse pointer that check can
   only discard real steps when WebKit presents an outside-stage move under a different id;
   there is no second mouse to guard against. Touch/pen keep the strict check.

Ruled out by the log/code: hit geometry and drag start (the preceding drag test in the same
WebKit run dragged the same token to `stop-first`/`stop-deer` and dropped on empty sky
successfully; the token's own `pointerdown` and the forgiving-grab handler are unchanged),
test strictness (no assertion changed), snap-back (the instant snap-back from the previous fix
runs only in `endDrag`, after the failing read), and `setPointerCapture` stubbing (the view no
longer calls it, so the stub is inert either way).

## Change (`runtime/stages/quest.view.mjs` only, drag section)

- Window `pointermove`/`pointerup`/`pointercancel` are now registered **permanently at mount**
  into `offs` (removed by the existing `dispose` loop) instead of being attached inside
  `pointerdown` and removed in `endDrag`; `attachDragListeners`/`dragOffs`/`endDragListeners`
  are gone. Every handler still no-ops unless a drag is live (`dragIdx >= 0`), and
  `moveDrag`/`endDrag` keep their own guards, so mount-time registration changes nothing on
  any path except that outside-stage steps can now arrive.
- A `mousemove`/`mouseup` pair rides alongside on `window` (same guards, same client
  coordinates, idempotent for identical coordinates): whichever event family WebKit delivers
  for steps over the page below the stage, `moveDrag` sees it. Compat mouse events carry no
  `pointerId`, so they are treated as the dragging pointer.
- New `samePointer(ev)` helper (`quest.view.mjs:244-249`) replaces the inline id checks in
  `moveDrag`/`endDrag`: an event with no `pointerId`, or from a mouse drag
  (`dragStart.pointerType === "mouse"`), is accepted; touch/pen events must match the pressing
  pointer's id exactly. `beginDrag` now records `pointerType` alongside `p`/`spot`/`id`.
- Untouched, deliberately carried over from the previous fix: no `setPointerCapture` call and no
  `lostpointercapture` handler (capture loss must never cancel a live or the next drag), instant
  transition-less snap-back on non-landed drops (the next grab always finds the traveller at
  its home spot), `zoneAt` drop hit-test against each stop disc's own bounding box, forgiving
  grab, and all button/keyboard/render paths.

Test strictness: `tests/v2/quest/**` is byte-unchanged — the `elementFromPoint` hit-target
check and the real `mouse.down/move/up` drag assertions (including the failing
`token moved while outside stage` read) are exactly as strict as before.

## Local checks (this session has file tools only — no shell/browser)

- Re-read the edited drag region after editing (`quest.view.mjs:236-347`): `samePointer` guards
  both `moveDrag` and `endDrag`; permanent window pointer+mouse handlers are pushed into `offs`
  after the svg handlers and before `applyCalm()`; `dispose` still removes every `offs` entry
  (so the dispose test's listener accounting — live while mounted, back to baseline after —
  is unaffected in kind: the five window handlers are counted while mounted and removed on
  dispose, exactly like the fruit scene's permanent window handlers).
- Grepped `tests/v2/quest/*.test.mjs`: no unit test pins `setPointerCapture`,
  `lostpointercapture`, `attachDragListeners`, or the old inline pointerId check (only the
  e2e stub itself references `setPointerCapture`).
- Confirmed by grep that `s/quest.html` embeds no view code (loads `../runtime/boot.mjs`), so
  `scripts/build-v2.mjs` should regenerate byte-identical output.
- Widths: the drag group runs at 390 in `e2e.mjs`; 320/390/1440 tap/click/keyboard flows use
  `render`/`placeToken` and the button handlers, which are unchanged. The new window handlers
  no-op whenever `dragIdx < 0`, including during the comfort-live synthetic `pointermove`
  dispatch test and the dispose/remount flow.

## NOT_RUN (gate/CI to confirm)

- Chromium: `node tests/v2/quest/e2e.mjs` — NOT_RUN here (no shell/browser tool in this
  session). Expected unchanged: inside-stage steps still arrive via token/svg handlers, the
  landed-drop glide and instant snap-back are preserved, and release outside the stage still
  ends via the window handlers.
- WebKit: `R11_BROWSER=webkit node tests/v2/quest/e2e.mjs` — NOT_RUN here by design (WebKit is
  CI-only per the task). This is the shard that produced the FAIL; it must confirm
  `drag without pointer capture …` passes all three reads (tracks outside, ends cleanly with
  `沒有停靠` + snap-back, next drag to `stop-first` views it), with the preceding drag test and
  zero-console-error checks still green.
- Unit tests: `node tests/v2/run.mjs` — NOT_RUN here; no quest unit test pins the changed
  drag-listener wiring (grep-verified above).
- Regeneration: `node scripts/build-v2.mjs` — NOT_RUN here; expected no-op per inspection above.
- Real-device / touch drag, screen-reader, and human acceptance: NOT_RUN, not claimed.
