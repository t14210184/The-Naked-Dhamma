# CI defect fix — dead scene drag after retry (`3e7d8ac6`)

FAIL (CI job 149639426988, `content/ops/r11/ci-logs/3e7d8ac6/fails-149639426988.tsv`):

```
FAIL drag dragging the offering to a mat sets it beside that card; to a card face too; elsewhere changes nothing :: drag again after retry: got "" want "hungry"
```

## Root cause

The first three drags in the test passed (token stationary at home / heaven / hell);
only the drag immediately after clicking **retry** failed. Two product-side defects
combine there, plus a page-position condition the helper did not control:

1. **Grab tested the destination, not the visible token.** `placeToken()` sets
   `currentSpot` to the *destination* the moment a render starts the 0.7s CSS travel.
   After retry the offering is travelling hell (36,188) → home (160,216). The old
   forgiving-grab accepted only presses within 30 SVG units of `currentSpot` (home),
   and `beginDrag` recorded `spot = currentSpot`. A real press aimed at the offering
   the player sees mid-travel therefore either missed the grab entirely (no drag
   starts → `data-beside` stays `""`, exactly the FAIL) or, if it hit the token,
   snapped the token to its destination instead of freezing it where grabbed.
2. **Drop depended on pointer capture on the SVG `<g>`.** Move/up were handled only on
   the token/svg elements, with `lostpointercapture` cancelling the drag. If capture
   is unavailable or the release lands over another element (mat/card/source bar),
   the up never reached the handlers. Sibling scenes (middle/eightfold) already track
   move/up on `window` for this reason; dead did not.
3. **Retry click auto-scrolls differently per browser.** Clicking retry scrolls it
   into view. Chromium scrolls minimally (stage stays in view); WebKit's minimal
   scroll can leave the stage top offscreen — the same WebKit class documented in
   `tests/v2/vinaya-money/e2e.mjs:105` and `tests/v2/dhamma-gift/e2e.mjs:100` — so a
   mouse-down aimed at the offering's rect centre lands outside the viewport and no
   drag starts. A real user scrolls until the offering and the mat are visible first;
   the dead helper neither scrolled nor checked endpoint visibility/hit-testability.

Also: the token's invisible grab box was only 34×28 SVG units, so a press aimed at
the moving offering could miss its hit area between rect sampling and mouse-down.

## Change

Product (`runtime/stages/dead.view.mjs`, `runtime/stages/dead.art.mjs`):

- `visualSpot()`: grab spot is the token's **live visual centre** (bounding box mapped
  into SVG coords), not `currentSpot`. `beginDrag` freezes the token at the grabbed
  spot (transition off, then re-put that spot in the same task), so an in-flight
  travel neither snaps to the destination nor keeps easing under the pointer.
- Forgiving grab (stage press that hits no token child) now accepts presses within
  the visual hit box (+ slack: |dx| ≤ 36, |dy| ≤ 32 SVG units around the visual
  centre) **or** within 30 units of the destination spot.
- Move/up/cancel are tracked on `window` while a drag is live (pointer kind matched
  by `pointerId`; mouse kind for pointer-less presses), removed on end/dispose.
  Pointer capture remains best-effort. `lostpointercapture` no longer cancels a drag
  whose buttons are still pressed (pointerup always precedes a real capture loss;
  a loss with buttons pressed is spurious).
- Token hit rect enlarged 34×28 → **44×36** SVG units, centre unchanged (still
  inside the stage at every spot: hell x≥14, heaven x≤290, home y≤234).

Test helper (`tests/v2/dead/e2e.mjs`, `dragTo` only — no assertion touched):

- Scrolls the **stage** (stable geometry, unlike the travelling token) into the
  usable viewport in one computed step: stage top ≥12px below the viewport top and
  stage bottom ≥12px above the fixed source-bar top, minimal scroll change. For the
  `@[x,y]` "elsewhere" target the point's stage-relative offset is preserved across
  that scroll.
- Adds strict guards before the mouse moves: offering and target centres must be
  inside the viewport, above the source-bar top, and hit-testable
  (`elementFromPoint` must return the element, a descendant, or its `.paper-piece`
  sibling graphic — the layered mats paint a grain copy over the named shape).
  The elsewhere point must likewise be inside the viewport and above the bar.
- The drag itself is unchanged: real `mouse.move` to the offering centre,
  `mouse.down()`, `mouse.move(target, {steps:12})`, `mouse.up()` on the visible
  target, with the existing rect-stability polling untouched.

No content, scene, registry, or `s/dead.html` changes (the page loads
`runtime/stages/dead.*` via `runtime/boot.mjs`, so no rebuild is needed).

## Local checks

This worktree session has no shell/execution tool, so the browser suites could not
be run here — **no local pass is claimed**. WebKit is CI-only in any case; Chromium
must be confirmed by CI on the new SHA. Static verification done instead:

- Read back both edited regions (`dead.view.mjs` drag section, `e2e.mjs` `dragTo`)
  and re-checked brace balance, identifier renaming (`dragging`/`dragStart` fully
  replaced by the `drag` object — grep returns no leftovers in `dead.view.mjs`),
  and that `dispose()` removes the window drag listeners (`endDragListeners()`).
- Geometry arithmetic: enlarged hit box fits inside the 320×240 stage at hell
  (36−22=14), heaven (268+22=290) and home (216+18=234 ≤ 240); its centre is the
  parcel centre, so existing centre-aimed drags and `data-t` expectations
  (e.g. hungry = `translate(50.0px,…)`) are unaffected.
- Scroll-step arithmetic at 390×844: stage (≈275px tall) fits the usable height
  (844 − source-bar ≈ 783) with margin at 320/390/1440 stage sizes, so
  `lo ≤ hi` holds and endpoints land inside the viewport above the bar; at page
  top (scroll 0, drags 1–3) the computed scroll is a no-op, preserving the
  previously passing behaviour.
- Guard fairness checked against the art: token centre hit-tests inside the token
  `<g>`; mat centres hit the grain sibling in the same `.paper-piece`; card-face
  centre hit-tests inside the card `<g>` — none can false-fail when uncovered,
  and a centre under the fixed bar or another element still fails loudly.
- Compared against the established sibling pattern (`middle.view.mjs` /
  `eightfold.view.mjs` window tracking; `middle/e2e.mjs` centre guards;
  `dhamma-gift`/`vinaya-money` one-step scroll above the bar).

CI acceptance for this fix: `dead` e2e drag group green in Chromium and WebKit
(the FAIL line above gone), with the new guards passing rather than being bypassed.
