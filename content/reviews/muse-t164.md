# Muse t164 — mindfulness WebKit-only drag timeout (`completes all four`)

Scope respected: only `runtime/stages/mindfulness.view.mjs`,
`runtime/stages/mindfulness.style.mjs`, `tests/v2/mindfulness/**`, and this
review. `scripts/data/*`, `scripts/build-v2.mjs`, the scene file, and
`s/mindfulness.html` untouched (see NOT_RUN on regeneration).

Evidence note: the full WebKit CI log (`webkit0.log`) is not present in this
worktree (`**/*.log` finds none, and the scratchpad-external path is denied in
this session), so no log line is quoted below. Diagnosis is from the failing
test named in the task ("dragging the remaining cards onto the panel completes
all four", `tests/v2/mindfulness/e2e.mjs:446`, timing out at its
`waitForFunction(... dataset.front === card)` on line 449) plus code
inspection, and the same mechanism previously measured for dependent/jhana in
`content/reviews/muse-fix-07.md` (WebKit minimal scroll: target bottom flush
with the 844px viewport bottom, centre ≈788–796, under the fixed source bar
whose top is 783).

## Root cause

Hypotheses considered:

1. **Drop point under the fixed source bar (primary, supported).**
   `dragCard` positioned both endpoints with `scrollIntoViewIfNeeded()`
   (`e2e.mjs`, formerly lines 102–103), which scrolls the *minimum* amount.
   On WebKit that minimal scroll does not honour `scroll-margin-bottom` the
   way Chromium's does (Chromium stops the panel bottom ≥72px above the
   viewport bottom via the old `4rem` margin; WebKit leaves it flush at 844).
   The reading panel is ≥96px tall (`min-height:96px`), so its centre lands
   at ≈790+ — at/under `barTop` (783). A real pointer release there hits the
   fixed `#source-bar`, not the panel: `elementFromPoint(centre)` is the bar,
   so a real drag cannot land there and `dataset.front` never becomes the
   dragged card — exactly the timeout. The first drags in the session can
   still pass when their particular scroll already happened to clear the
   bar; once a card is turned the panel grows (snippet + citation replace
   the empty text) and each remaining `dragCard` re-scrolls minimally into
   the same under-bar position. A real user is not bound by minimal scroll:
   there is ample content below the panel (caption, actions, readout) plus
   body bottom padding, so the user simply scrolls a little further until
   card and panel sit above the bar together (the card→panel-bottom span is
   ~340px, far inside the 783px above the bar).
2. **Pointer-capture cancellation (contributing code path, removed).**
   The view took pointer capture in `startDrag` and registered
   `lostpointercapture → endDrag(ev, true)` (cancelled: no turn, no caption).
   Whether WebKit delivers `lostpointercapture` ahead of the window
   `pointerup` (or leaks capture state into the next drag reusing the
   pointerId) is engine-dependent; if it fires first, the window listeners
   are torn down and the real `pointerup` — the event that decides the drop
   by position — is never seen. Chromium's ordering (pointerup, then
   lostpointercapture) masks this. The window listeners already existed as
   the authoritative lifecycle ("so the drop is still seen if pointer
   capture is unavailable", former `mindfulness.view.mjs:273-274`), so
   capture is now best-effort retargeting only and cannot cancel a drag.
3. **Touch-action / scroll takeover (ruled out for this failure).**
   Cards already carry `touch-action:none`
   (`mindfulness.style.mjs` `.mindfulness-card`), the panel
   `touch-action:manipulation`, and a mouse-kind window fallback exists
   alongside the pointer handlers. No change needed there.

## Change

- `tests/v2/mindfulness/e2e.mjs:99-155` — new `scrollEndpointsAboveBar(page,
  cardSel, targetSel)` helper, the tiered single-computed-scroll version
  proven in dependent/jhana (muse-fix-07 repair round 1): document
  coordinates are read once, a feasible scrollY interval is picked from
  preference tiers (panel bottom clears the bar by 12px and card fully on
  screen first; centres-only last), and one settled `window.scrollTo`
  replaces reliance on minimal/animated scroll positioning. Called in
  `dragCard` (`:161`) after the existing `scrollIntoViewIfNeeded()` calls.
  Unconditional — no browser check, no exemption.
- `tests/v2/mindfulness/e2e.mjs:162-188` — new guard in `dragCard`, in the
  same form as dependent/jhana: for card and panel alike, the centre must be
  inside the viewport, strictly above the fixed source bar top
  (`p.y < p.barTop`, "a real drag could not land there"), and hit-testable
  (`elementFromPoint(centre)` is the element itself or a descendant).
  This *adds* strictness; nothing was loosened. All pre-existing assertions
  are unchanged: bounding-box presence, drop point inside the panel box,
  highlight cleared, history/face-up checks in callers, and the failing
  test still waits for exactly the same completion state
  (`dataset.front === card` per card, then `data-all-turned === "1"` and
  the closing visible, `:446-462`).
- `tests/v2/mindfulness/harness/index.html:9-12` —
  `html { scroll-padding-bottom: 96px }` (above the bar's 61px height, 69px
  in comfort) and body bottom padding 120px → 160px, so even the last
  target can always be scrolled fully above the fixed bar.
- `runtime/stages/mindfulness.style.mjs:7-11,28` — card/reading-panel
  `scroll-margin-bottom` `4rem` → `120px` (engines that honour scroll-margin
  now stop well clear of the bar); header comment states the WebKit
  minimal-scroll caveat. Buttons already had 96px.
- `runtime/stages/mindfulness.view.mjs:273-279` (registration removed at
  the card-button loop, now `:299-307`) — the `lostpointercapture` handler
  that cancelled an active drag is removed; window
  `pointermove`/`pointerup`/`pointercancel` (and the mouse fallback) own
  the lifecycle, `setPointerCapture` remains best-effort retargeting in
  `startDrag` (`:295`). A genuine `pointercancel` still cancels; a plain
  tap still turns via the click handler (`endDrag` returns early when the
  drag never activated).

Guard strictness summary: no test skipped, no assertion deleted or loosened,
no browser-specific branch (grep of `tests/v2/mindfulness/**` finds no
`webkit`/`skip`). If even the centres-only tier is infeasible the helper
leaves the scroll alone and the guard fails the drag, as before.

## Checks run (static only — no shell/browser tool in this session)

- Re-read every edited region after editing: view drag lifecycle
  (`mindfulness.view.mjs:260-319`), style (`mindfulness.style.mjs:1-35`),
  harness (`harness/index.html:1-31`), helper + `dragCard`
  (`e2e.mjs:99-201`), and the failing test (`e2e.mjs:446-462`, completion
  wait unchanged).
- Helper syntax/semantics checked line-by-line against the proven
  dependent/jhana helper; selectors (`turnSel(card)`,
  `[data-readpanel="1"]`) match the guard's own centre selectors.
- Feasibility: at 390px the topmost card centre → panel bottom span is
  ~340px, well inside tier 1's allowance (panel bottom ≤ barTop−12 with the
  card fully on screen), for `panel` and `away` drags alike, including the
  reduced-motion and drag-then-keyboard `dragCard` callers; tier 1's
  smallest-move choice keeps positions Chromium already produced.
- Grepped `tests/v2/mindfulness/**`: no `webkit`, `.skip`, or `skip(`.
  Grepped the view: `lostpointercapture` now occurs only in the explanatory
  comment. `tests/v2/mindfulness/style.test.mjs` pins no scroll-margin
  value, so the 120px change breaks no unit assertion by inspection.
- Confirmed by inspection that generated pages do not embed the stage CSS
  or view code (no `scroll-margin`/`mindfulness-card`/`setPointerCapture`
  in `s/`; `s/mindfulness.html` loads `runtime/boot.mjs`), so this change
  set should regenerate byte-identical pages.

## NOT_RUN (gate/CI to confirm)

- Chromium e2e: `node tests/v2/mindfulness/e2e.mjs` — NOT_RUN here (no
  shell/browser tool in this session). Tier 1 is a no-move/scroll-margin
  position under Chromium, and the view change only removes a cancelling
  handler while keeping window tracking, so Chromium behaviour is not
  expected to change; the gate must confirm it stays green.
- WebKit e2e: `R11_BROWSER=webkit node tests/v2/mindfulness/e2e.mjs` —
  NOT_RUN here by design (WebKit unavailable locally per the task); this
  is the CI confirmation reserved for later.
- Unit tests: `node tests/v2/run.mjs` — NOT_RUN here; no test in
  `tests/v2/mindfulness/*.test.mjs` pins the old margin or capture handler
  (checked by grep/inspection).
- Regeneration: `node scripts/build-v2.mjs` — NOT_RUN here (no shell);
  expected no-op for this change set per the inspection above. The gate
  should run it and confirm `s/mindfulness.html` is unchanged rather than
  hand-editing the generated page.
- Real-device / real-iPhone WebKit, screen-reader, and human acceptance:
  NOT_RUN, not claimed.

## Repair round 1 — panel centre covered by "turn" on the `mind` drag (gate FAIL 56/57)

Gate result after the change above: build, unit tests, product-state,
scope and yaml all pass; mindfulness e2e 56/57 with the single failure
`dragCard(mind): panel centre is covered by "turn", not the panel itself`
in "dragging the remaining cards onto the panel completes all four".

Root cause: the previous card's return glide, not the settled layout.
On release the view clears the dragged card's inline transform
(`clearDragVisual`, `mindfulness.view.mjs:237-242`), and because
`.mindfulness-card` carries `transition:transform .35s ease`
(`mindfulness.style.mjs:32`) while `.is-dragging` suppresses it, the card
animates home over 0.35s from the drop point — i.e. starting centred
exactly on the panel centre. `dragCard`'s guard samples
`elementFromPoint(panelCentre)` before any mouse movement, and in a
sequence the next `dragCard` starts immediately (only the
`dataset.front === card` wait in between), so for `mind` after `feeling`
the guard ran mid-glide, while the feeling card's transformed rect still
covered the panel centre (`hitName` = its `data-act`, `"turn"` — the only
transformed elements on the page are the card buttons, and the settled
grid layout cannot overlap at any scroll position). The earlier drags
passed because extra `history`/`faceup` round-trips between them let the
glide clear the centre; the loop's `feeling → mind` step has none. This
is a settled-state precondition of the same kind the scroll helper
already provides: a real user dropping a second card sees the first card
land back in its slot before starting the next drag, and the product's
drop itself is coordinate-based (`overPanel` on the panel bounding box,
tracked on the window), so the product needs no change here.

Fix (`tests/v2/mindfulness/e2e.mjs:156-178` only): at the very start of
`dragCard`, before any scroll or guard evaluation, wait (5s budget) until
every `.mindfulness-card`'s computed transform is back to `none` or a
<0.5px identity matrix — the return glide has landed. The guard below
(assertions at `:201-210` after this edit) is byte-identical: centre in
viewport, `p.y < p.barTop`, and `elementFromPoint(centre)` must hit the
element itself, for card and panel alike, now evaluated on the settled
layout for every `dragCard` caller (panel, away, reduced-motion,
drag-then-keyboard). The failing test still waits for exactly the same
completion state (`dataset.front === card` per card, then
`data-all-turned === "1"` and closing visible, `:468-484`). No assertion
deleted or loosened, no skip, no browser branch (grep of
`tests/v2/mindfulness/**`: no `webkit`/`.skip`/`skip(`). No product,
style, harness, generated-page or scope-external file changed this round,
so no regeneration is needed.

Checks this round (static only — this session has no shell/browser
tool): re-read the edited `dragCard` region and the unchanged guard
after editing; confirmed the completion waits in the failing test are
unchanged; confirmed `waitForFunction(fn, arg, options)` matches the
form already used in this suite's sibling e2e files; grepped
`tests/v2/mindfulness/**` for `webkit`/skip (none). NOT_RUN here,
gate/CI to confirm: `node tests/v2/mindfulness/e2e.mjs` (Chromium),
`R11_BROWSER=webkit node tests/v2/mindfulness/e2e.mjs` (WebKit shard —
computed-transform form `matrix(...)`/`none` is the same in WebKit, and
under reduced motion the transition is already none so the wait passes
immediately), and `node scripts/build-v2.mjs` (expected no-op: only the
test file and this review changed).
