# Muse cica235a0quest — quest drag-without-pointer-capture WebKit FAIL (round 3)

- **Failing SHA**: `ca235a0278e5f17aff28307640979825b36d8e91`
- **Exact FAIL**:
  `FAIL drag drag without pointer capture still tracks outside the stage and ends cleanly on release :: token moved while outside stage without pointer capture: translate(0.0px,0px)`
- **Scope**: `runtime/stages/quest.view.mjs`, `runtime/stages/quest.style.mjs`,
  `tests/v2/quest/e2e.mjs` (additions only, this one test), plus this review. No scene content
  (`content/scenes/quest.scene.mjs` untouched), no registry/version/dialogue change, no
  `s/*.html` edit (`s/quest.html` loads `runtime/boot.mjs` and embeds no view code, so no
  `scripts/build-v2.mjs` regeneration is expected).

## Root cause (code reading at ca235a0; trace below decides if still red)

`moveDrag` writes `translate((nx-START.x).toFixed(1)px,0px)` and `placeToken()` is a no-op while
`dragIdx >= 0`. The test's first 2–3 of 8 mouse steps are still inside the SVG, so any live drag
would already show a non-zero x. The observed value is exactly the home value
`translate(0.0px,0px)`. The drag therefore either never began in WebKit, or began and was ended
at once (snap-back via `placeToken`). The earlier with-capture test "dragging the traveller to a
stop marker" passes in WebKit on the same press geometry, so what differs here is the sequence:
press right after `reset` (0.8s `.q-tx`/`.q-ty` return transition + `scrollIntoView`), a native
WebKit drag/selection gesture starting from the press, or a retargeted/missing `pointerdown`.

Most probable single mechanism: WebKit fires `pointercancel` in the same gesture right after
`pointerdown` (native drag/selection start). The old `endDrag(ev, cancelled)` cleared `dragIdx`
and snapped the traveller home, so every following move no-oped (`dragIdx < 0`) and `data-t`
stayed at the home transform. Nothing in the old view suppressed the native gestures that
provoke this (`user-select`/`-webkit-user-drag`/`-webkit-touch-callout`, `dragstart`/
`selectstart` prevention), and if `pointerdown` itself was retargeted there was no mouse-event
path to start the drag at all. This is a hypothesis from the exact home value; the trace added
this round is built to confirm or refute it per-hypothesis below.

## Change

Diagnostics — `tests/v2/quest/e2e.mjs`, inside this test only, additions only (no existing
`ok`/`eq`/mouse line moved, weakened, or deleted; the settle loop, the `setPointerCapture`
stub, and the real `mouse.down/move/up` sequence are byte-identical):

- `pressX/pressY` (token-rect centre) saved before the press; a capture-phase window recorder
  installed via `page.evaluate` **before** `mouse.down()` for `pointerdown, pointermove,
  pointerup, pointercancel, mousedown, mousemove, mouseup, dragstart, selectstart,
  lostpointercapture`, pushing `{type, target tag, closest [data-part], pointerId,
  pointerType, clientX, clientY, defaultPrevented}`.
- Right before the existing `ok()` on `movedT`, one `QUEST-DRAG-TRACE <JSON>` line (in a
  try/catch that can never mask the assertion): first 40 recorded events, token rect,
  `document.elementFromPoint` at the press point (tag + closest `data-part`), the view's
  `data-drag` state, the press point, and `movedT`. It prints whether the test passes or fails.
  Recorder listeners are removed in the existing `finally`.

Hardening — product code only:

- `runtime/stages/quest.style.mjs:20-21`: stage svg, all svg descendants (incl. the token hit
  rect), and `.q-token` get `user-select:none; -webkit-user-select:none; -webkit-user-drag:none;
  -webkit-touch-callout:none`; any svg `image` gets `pointer-events:none; -webkit-user-drag:none`.
- `runtime/stages/quest.view.mjs:43-45`: defensive — any `<image>` in the mounted art (none
  exists today) gets `draggable="false"` and `pointer-events="none"`.
- `runtime/stages/quest.view.mjs:339-340`: `dragstart` and `selectstart` on the art svg always
  `preventDefault()` (the stage has no draggable/selectable content).
- `runtime/stages/quest.view.mjs:344-351`: `mousedown` fallback on token/svg — when no
  `pointerdown` started a drag (missing/retargeted), a mousedown within the same 30-unit
  `currentSpot` reach rule starts the identical drag; guarded by `dragIdx`, so a
  pointerdown-started drag is untouched. The permanent window `mousemove`/`mouseup` feed then
  tracks/releases it exactly like a pointer drag.
- `runtime/stages/quest.view.mjs:253-270`: a mouse `pointercancel` (incl. no-`pointerType`
  compat events) no longer ends the drag or snaps back — it records `data-drag=cancel:<type>`
  and returns, leaving tracking to the following moves and `pointerup`/`mouseup`. Touch/pen
  `pointercancel` keeps the previous strict semantics bit-for-bit (same-pointers check, no
  caption, instant snap-back).
- `data-drag` (display-only, stage root, `quest.view.mjs:31,265,269,318`):
  `idle` at mount, `live` in `beginDrag`, `cancel:<event type>` /
  `end:<event type>` in `endDrag`. No behaviour reads it.

Expected after the fix (either browser): `pointerdown` on the token, moves tracking,
`data-drag=live` (or `cancel:pointercancel` if WebKit fired the spurious cancel and the drag
survived it), `movedT` non-home at the trace point, then the unchanged release assertions
(`沒有停靠` caption, snap-back to `translate(0.0px,0px)`, re-drag to `stop-first` views it).

## What the trace shows for each hypothesis (if this round still fails, the CI log decides)

- **H1 — spurious mouse `pointercancel` right after the press** (the fix's target): events show
  `pointerdown` (target part `token`) then `pointercancel` before/without moves; pre-fix this
  snapped home. Post-fix signature of a *passed* cancel: `dragState=cancel:pointercancel`,
  move events continue after it, `movedT` moved. If the test still fails with exactly this
  shape, the cancel is being honoured somewhere else or moves after it stop arriving (compare
  recorded move targets/ids after the cancel).
- **H2 — press never reached the token / `pointerdown` retargeted** (reset transition,
  `scrollIntoView`, covering element): `pointerdown`/`mousedown` target part is not `token`
  (or `pressFromPoint.part != token` at the saved press point), `dragState=idle`, `movedT`
  home. If now fixed by the fallback, look for `mousedown` with part `token`/svg starting the
  drag (moves then track) while `pointerdown` missed. Recorder `pointerdown` client coords
  vs `tokenRect` in the same line show whether the measured centre was stale at press time.
- **H3 — `beginDrag` reached but `svgPoint` returned null** (zero-size svg rect at press):
  `pointerdown` target part `token`, move events present, but `dragState=idle` and no
  `pointercancel`/`dragstart`. The mousedown fallback shares `svgPoint`, so both paths failing
  with this exact shape isolates the rect, not the event family.
- **H4 — drag live but moves rejected/not delivered to the view**: `dragState=live`,
  `pointerdown` part `token`, recorder (window capture) shows `pointermove`/`mousemove`
  steps, yet `movedT` home. Recorded `pointerId`/`pointerType` differing from the down event
  on every move points at the `samePointer` gate; moves absent from the recorder entirely
  point at the browser/driver not delivering the gesture (e.g. H5).
- **H5 — native drag replaced the mouse gesture**: a `dragstart` event in the trace (target
  token/svg) followed by an end to pointer/mouse move events. `defaultPrevented` is sampled
  in capture phase on window, before target/bubble handlers run, so read it as "already
  prevented before the view saw it", not as the view's own prevention. Post-fix the view
  preventDefaults `dragstart` at the svg and suppresses gesture sources via CSS; if H5's
  shape persists despite that, WebKit is starting the native drag from outside the svg subtree.
- **H6 — drag ended early by a spurious up**: `dragState=end:pointerup` (or `end:mouseup`)
  already at trace time — i.e. before the test's own `mouse.up()` — with a matching
  `pointerup`/`mouseup` in the recorder ahead of the remaining steps. Distinct from H1's
  `cancel:*` state.
- **H7 — press during the 0.8s return transition**: recorder `pointerdown` part `token` but
  its client coords sit outside the trace-time `tokenRect` (or `pressFromPoint` at trace time
  differs from the recorded down-target), with `dragState=idle`. The settle loop exits on
  <0.5px/60ms rect stability, so this shape means the token/browser still moved between the
  last poll, the `boundingBox()` call, and `mouse.down()`.

## Checks

- Static (done this round): re-read every patched region in `quest.view.mjs`,
  `quest.style.mjs`, `e2e.mjs`; all pre-existing `ok`/`eq` lines and the mouse sequence in the
  failing test are present verbatim and in order (diagnostics are pure insertions; recorder
  removed in `finally`); new view listeners are all in the `offs` dispose list; touch/pen
  cancel path unchanged by construction; `style.test.mjs` exact-rule selectors untouched by
  the two added CSS rules (no `animation` declarations added).
- NOT RUN in this session: no shell/execution tool is available here, so neither the unit
  tests nor the Chromium e2e were executed locally — not claimed as passed. To run:
  `node --test tests/v2/quest/` (scene/reducer/style/quest-gaps) and
  `node tests/v2/quest/e2e.mjs` (Chromium 320/390/1440, prints `QUEST-DRAG-TRACE` in the drag
  group). WebKit is CI-only; the CI log line is the H1–H7 arbiter above.
- `content/ops/r11/ci-logs/ca235a02/` was not present in this worktree, so no raw log beyond
  the quoted FAIL line was inspected.
