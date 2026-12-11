# Muse t201 — dhamma-gift scene: intermittent WebKit-only "board centre is a reachable hit target"

Scope: only `tests/v2/dhamma-gift/e2e.mjs` and this review.
`scripts/data/*` and `scripts/build-v2.mjs` untouched. No assertion or
guard was deleted, skipped, or loosened; no browser-specific exemption;
no test-only smooth-scroll disabling.

Evidence note: `webkit0.log` is not present in this worktree
(`**/*.log` finds none), so the diagnosis is from the failing check
quoted in the task — `board centre is a reachable hit target (its own
bounding box)` in "w320/w390 a card and the board are in the viewport
together at narrow width" (`e2e.mjs:376`) — plus inspection of
`e2e.mjs`, `runtime/stages/dhamma-gift.view.mjs`,
`dhamma-gift.style.mjs`, and the harness.

## Suspected race (non-text)

The assertions run in order on one snapshot: card and board fully in
the viewport, then `board.bottom <= barTop + 0.5`, then the board-centre
hit test. `ok()` throws on the first failure, so in the failing run the
board *was* in the viewport and *was* above the fixed source bar at
measure time — the settled layout is not the defect. What can still be
moving between the scroll computation (`scrollIntoView` +
`scrollEndpointsAboveBar`) and the measuring `evaluate` round-trip:

1. **Drag glide-back (primary suspect).** Cards carry
   `transition:transform .35s ease` (`dhamma-gift.style.mjs:30`). The
   flow test drags `uv-craving` onto the board centre; on release
   `clearDragVisual()` clears the inline transform and the card glides
   home over 0.35s, still transformed over the board centre it was
   dropped on. The narrow co-visibility test measures immediately after
   the remaining taps, so on a fast WebKit run it can sample inside that
   window: `elementFromPoint` then returns the gliding card, not the
   board — exactly the reported failure, with the preceding assertions
   passing. The sibling `mindfulness` e2e documents and waits out this
   same glide-back before its drag guard
   (`tests/v2/mindfulness/e2e.mjs:157-178`); dhamma-gift's narrow test
   had no such precondition.
2. **Scroll / font settling (contributing).** CI installs
   `fonts-noto-cjk` (`merit-qa.yml` "Install Chinese fonts"), and the
   harness stacks `system-ui,"Noto Sans TC"`; a late font swap or a
   WebKit scroll-into-view still in progress moves boxes between the
   scroll computation and the measure, so the computed scroll target no
   longer matches the layout being hit-tested.

Chromium always passing is consistent with round-trip timing landing
past the 0.35s glide; nothing engine-specific is branched on.

## Change (`tests/v2/dhamma-gift/e2e.mjs` only)

Added `waitLayoutSettled(page, sels)`: a bounded (5000ms, `raf`-polled)
`waitForFunction` that returns true only when (a) `document.fonts.status`
is `"loaded"`, (b) every `.dhamma-gift-card` computed transform is
none/identity (no glide in flight), and (c) the measured boxes and
`scrollX/scrollY` are identical across two consecutive animation frames.

Call sites, assertions and guards unchanged:

- Narrow co-visibility test: wait before `scrollIntoView` (so the scroll
  computation uses the final layout) and again after scrolling, before
  the measuring `evaluate`. All four `ok(...)` assertions — viewport
  containment, board clears the source bar, board-centre hit test, card
  not under the board — are byte-identical.
- `dragCard`: same wait at entry, before scrolling/guarding (mirrors the
  mindfulness precondition). The guard refusing centres outside the
  viewport, at/under the fixed source bar, or not hit-testable is
  unchanged and still applies to the settled layout.

No product CSS/DOM change: the glide-back is intended motion, and the
settled narrow layout already clears the fixed bar (existing
`scroll-margin-bottom`, harness bottom padding, and
`scrollEndpointsAboveBar`). Waiting for the settled state a user pauses
in is the whole fix.

## Checks run

Static, in this environment (no shell/browser tool is available here,
so browser runs are NOT_RUN below — stated plainly, not claimed):

- Re-read both edited regions (`e2e.mjs:160-189`, `e2e.mjs:354-378`):
  the four narrow-width assertions and the `dragCard` guard are
  untouched; the new helper only polls readiness/stability and never
  scrolls, styles, or skips anything.
- Inspected `dhamma-gift.style.mjs` / `.view.mjs`: the 0.35s transform
  transition and release-path transform clearing confirm the glide
  window; reduced-motion/comfort paths disable the transition, so the
  wait passes immediately there (identity transform).
- Argument for Chromium staying green: with no drag glide in flight, no
  font load pending, and no scroll moving, the predicate's two-frame
  equality is satisfied on the first frames, adding no behaviour change
  beyond a few animation frames; under reduced motion the transforms are
  already `none`.

NOT_RUN here (no shell/browser in this environment; gate/CI to confirm):

- Chromium e2e (expected green per the argument above):
  `node tests/v2/dhamma-gift/e2e.mjs`
- WebKit e2e (CI confirmation of this fix):
  `R11_BROWSER=webkit node tests/v2/dhamma-gift/e2e.mjs`
- Scene unit tests:
  `node --test tests/v2/dhamma-gift/style.test.mjs tests/v2/dhamma-gift/scene.test.mjs tests/v2/dhamma-gift/reducer.test.mjs`
- Real-device / real-iPhone WebKit, screen-reader, and human
  acceptance: NOT_RUN, not claimed.
