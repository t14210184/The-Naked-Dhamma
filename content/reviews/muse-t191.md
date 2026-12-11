# Muse t191 — middle scene: WebKit-only "horizontal overflow at closing"

Scope: only `tests/v2/middle/e2e.mjs` (failure message only),
`runtime/stages/middle.view.mjs` (drag release), and this review.
`scripts/data/*` and `scripts/build-v2.mjs` untouched. No assertion or
guard was deleted, skipped, or loosened; no browser-specific exemption;
nothing is clipped (`overflow:hidden`/`overflow-x` was not added).

Evidence note: `webkit0.log` is not present in this worktree
(`**/*.log` finds none), so the figures are those quoted in the task —
`doc 342 vs win 320` and `doc 425 vs win 390` (excess 22px / 35px) at
`noOverflow(page, "closing")` — plus inspection of
`runtime/stages/middle.view.mjs`, `middle.style.mjs`, and the harness.

## Suspected cause (non-text)

The closing DOM (`middle.view.mjs:81-93`) is all `width:auto` blocks, so
it can only overflow via min-content text (ruled out: the t163/t180
wrapping fixes did not change the figures, and a fixed-width token's
excess would *shrink* as the viewport grows, not grow 22px → 35px), via
margins (no negative margins; a UA blockquote inline margin reappearing
would shrink an auto-width box, not push it out), or via a transform.
Inventory of `middle.*` at the closing state: no `vw` widths, no
absolutely/fixed positioned decorations, no SVG, no `visibility:hidden`/
`opacity:0` laid-out elements (the hidden closing is
`display:none!important`, `middle.style.mjs:19`), the sway keyframes are
`translateY` only, and the focused closing heading has `outline:none`
(`middle.style.mjs:58`).

The one proportional horizontal transform is the marker's post-drag
snap-back. The marker bar is `width:100%` with
`transition:transform .35s ease` (`middle.style.mjs:38`). The e2e flow
drags it from its resting centre to the "arises" place button, whose
centre is ~25% of the panel width further right — an offset that grows
with viewport width (≈69px at 320, ≈87px at 390 from the panel
geometry). On release, `clearDragVisual()` cleared the inline transform
and the CSS transition animated the residual `translateX` back to 0 over
0.35s; during that window the marker's rect extends past `innerWidth`
(rest right edge is only ~24px inside the viewport at narrow widths:
body padding + panel border/padding) and inflates
`document.documentElement.scrollWidth`. The observed excesses imply a
residual of ~46px at 320 and ~59px at 390 — both ≈2/3 of the drag
offset, i.e. the same elapsed fraction of the 0.35s transition when the
closing check runs. WebKit's taps/evaluates complete fast enough to land
inside that window; Chromium is slower and lands past it. At 1440 the
root is centred with ~396px slack, at "start" no drag has happened yet,
and comfort/reduced-motion disable the transition — all consistent with
only 320/390 "closing" failing. The e2e itself already acknowledges this
window (`e2e.mjs` waits for the marker to be at rest before measuring
co-visibility, because "the marker's snap-back transition (.35s) may
still be running") — the closing `noOverflow` check simply ran inside it.

## Change

1. **Self-diagnosing failure message** (`tests/v2/middle/e2e.mjs`,
   `noOverflow`): the assertion is byte-identical in effect
   (`ok(o.doc <= o.win, …)`); only the message grew. It now reports
   `documentElement.scrollWidth` ("doc"), `body.scrollWidth` ("body"),
   `window.innerWidth` ("win"), and the 6 elements whose
   `getBoundingClientRect().right` exceeds `innerWidth` by the most,
   each with tag, id, class, rect right, rect width, excess, computed
   position / transform / margin-right / width, and its `::before` /
   `::after` computed content when one exists (pseudo association is
   otherwise unknown for an element rect). Permanent instrumentation —
   if this fix is wrong, the next WebKit failure names the real culprit.
2. **Snap-back fix** (`runtime/stages/middle.view.mjs`,
   `clearDragVisual`): before clearing the drag transform, if the
   dragged marker rect is already outside the viewport horizontally
   (`right > innerWidth` or `left < 0`), clear it with
   `transition:none` (committed by a forced reflow) and restore the CSS
   transition afterwards. Drops that stay inside the viewport (e.g.
   1440, drop-away) keep the animated snap-back unchanged. No CSS rules
   were changed, so `middle.style.mjs` and its pinned tests are
   untouched.

## Checks run

Static, in this environment (no shell/browser tool is available here,
so browser runs are NOT_RUN below — stated plainly, not claimed):

- Re-read both edited regions (`e2e.mjs:147-191`,
  `middle.view.mjs:228-245`): the overflow check still asserts
  `doc <= win` with no skip/relaxation; the view change only touches
  the release path and restores `style.transition` synchronously.
- Grepped `tests/v2/middle` for `transition|snap|clearDragVisual|
  style.transform|innerWidth`: no test pins a post-drag transition at
  narrow width; the comfort/reduced-motion `transitionDuration` checks
  are unaffected (their `!important` rules still dominate, and the
  inline transition is restored to `""`). The existing wait-for-rest
  guard before the co-visibility measurement still passes (marker now
  at rest immediately after an out-of-viewport drop).
- Grepped `runtime/stages/middle.*` for `vw`, positioned decorations,
  SVG, negative margins, `translateX/scale`: none in the closing state
  other than the marker drag/snap-back described above.
- Chromium expectation (argument, not a run): at 320/390 the drop rect
  is outside the viewport, so the transform now clears instantly and
  the closing check cannot observe a residual; at 1440 and for
  drop-away releases the rect is inside, so behaviour is unchanged;
  diagnostics only enrich the failure message.

NOT_RUN here (no shell/browser in this environment; gate/CI to confirm):

- Chromium e2e (the reserved local gate, expected green per above):
  `node tests/v2/middle/e2e.mjs`
- WebKit e2e (CI confirmation of this fix):
  `R11_BROWSER=webkit node tests/v2/middle/e2e.mjs`
- Unit tests:
  `node --test tests/v2/middle/style.test.mjs tests/v2/middle/scene.test.mjs tests/v2/middle/reducer.test.mjs tests/v2/middle/middle-gaps.test.mjs`
- Real-device / real-iPhone WebKit, screen-reader, and human
  acceptance: NOT_RUN, not claimed.
