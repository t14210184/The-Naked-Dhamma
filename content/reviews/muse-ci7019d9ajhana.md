# Muse CI 7019d9a9 — jhana w320 shelf hit-test (drag) + readout cascade

Scope respected: only `runtime/stages/jhana.view.mjs` and this review.
`content/scenes/jhana.scene.mjs` and the registries untouched (no text,
dialogue or version changes); `tests/v2/jhana/**` untouched;
`s/jhana.html` not hand-edited (see Local checks). Exact FAIL lines on
`7019d9a94ea42a1efff09acd4a70650cdd5e5124` (both engine jobs,
`content/ops/r11/ci-logs/7019d9a9/fails-*.tsv`):

```
FAIL w320 readout lists every tried card on its own shelf layer :: formula-second in readout
FAIL w320 tap flow: formula card, shelf hint, drag simile to its shelf, wrong-shelf drag refused, retry, then all tried :: dragCard(simile-lotus): shelf centre is covered by "set-on", not the shelf itself; a real mouse-down there would miss
```

## Root cause — drag FAIL (product defect, not a stale expectation)

1. The tap-flow test (`tests/v2/jhana/e2e.mjs:306-356`) does two real
   mouse drags back to back: `simile-cloth → simile` (correct shelf),
   then immediately `simile-lotus → formula` (wrong-shelf refusal).
2. On drop, the old `clearDragVisual`
   (`runtime/stages/jhana.view.mjs`, before this change) removed the
   `.is-dragging` class **first** and cleared the inline `transform`
   second. `.jhana-card` carries `transition:transform .35s ease`
   (`runtime/stages/jhana.style.mjs:32`) and `.is-dragging` sets
   `transition:none` (`jhana.style.mjs:33`), so removing the class
   re-enabled the transition and the dragged card **glided back** from
   the drop point to its home slot over 0.35s instead of snapping.
3. At ≤560px the shelves stack in one column
   (`jhana.style.mjs:64`: `.jhana-shelves{grid-template-columns:1fr}`),
   formula on top, simile below. The cloth card's glide path from the
   simile shelf (bottom) back up to its home passes straight across
   the **formula shelf centre**, and its horizontal offset (dropped at
   the full-width shelf centre, home in the right-hand card column)
   puts its rect over that centre x for most of the transition.
4. The next `dragCard` guard (`e2e.mjs:168-192`) evaluates
   `elementFromPoint(formulaShelfCentre)` while the cloth card is
   still gliding: it returns the cloth card button
   (`data-act="set-on"`), so the guard correctly refuses — a real
   mouse-down there would indeed have hit the gliding card, not the
   shelf. At 1440 the shelves sit side by side, so the glide path
   never crosses the formula centre; CI reported the failure only at
   w320, in both engines, consistent with the stacked-shelf geometry
   plus the sub-0.35s gap between the two drags.

This is a known shared hazard with an established fix in sibling
scenes: `runtime/stages/vinaya-retreat.view.mjs:348-359` ("the gliding
button can sit over a plot the next drag must hit-test"),
`runtime/stages/vinaya-ovada.view.mjs:250-258`, and
`runtime/stages/four-authority.view.mjs:393-397` (WebKit snap-back).
Jhana's `clearDragVisual` was missing that ordering.

## Root cause — readout FAIL (cascade, no rendering defect)

`makeRunner` catches each test and continues on the same page
(`tests/v2/view2d/static-server.mjs:34-40`). The tap-flow test aborted
at the drag guard above, **before** its later steps placed
`formula-fourth/second/third`, `simile-bath/spring/lotus`
(`e2e.mjs:332-339`). The tried set therefore held only
`formula-first` + `simile-cloth` when the next test ran. That test
(`e2e.mjs:358-363`) loops `scene.cards` in order and checks each
label in the readout: `formula-first` present, `formula-second`
（第二禪） first missing → exactly the reported `formula-second in
readout`. `renderReadout` (`jhana.view.mjs:136-146`) lists every
`tried` card with no width-dependent logic, so once the drag flow
completes and all 8 cards are tried, the readout lists all 8. No
readout code change was needed or made.

## Change (`runtime/stages/jhana.view.mjs:267-279` only)

`clearDragVisual` now clears the transform **while `.is-dragging`
(`transition:none`) is still active**, forces a reflow
(`void d.btn.offsetWidth`) to commit it, and only then removes the
class — the retreat/ovada pattern verbatim. The dropped card snaps
straight back to its slot with no glide, so no card can ever sit over
a shelf centre (or any other hit target) after a drop, at any width
or in either engine. When a drag never activated (plain tap), the
transform is already empty and the class absent, so the same code is
a no-op. CSS, reducer, scene text and announcements are unchanged;
`endDrag` still hit-tests the drop point against the shelf bounding
boxes and dispatches the same `SET_ON` event afterwards.

Strictness preserved in full: no test file was edited. The
`dragCard` guard still asserts both centres inside the viewport,
`p.y < p.barTop`, `elementFromPoint(centre)` hits the element
itself, and the real `mouse.down/move/up` drag with drag-lift,
drop-target and state-change assertions (`e2e.mjs:184-205`). No
assertion deleted, skipped, loosened or browser-exempted; no
browser-specific branch added.

## Local checks (static only — this session has no shell/browser tool)

- Re-read the edited `clearDragVisual` and its call site in
  `endDrag` (`jhana.view.mjs:267-297`): class removal now follows the
  committed transform clear; `shelfAt`/`setOnCard` order and the
  swallow/cancelled handling are unchanged (shelf rects are layout
  boxes, unaffected by the card's transform).
- Compared against the three sibling scenes above; the ordering and
  forced reflow match them line-for-line in effect.
- Grepped `tests/v2/jhana/e2e.mjs`: guard lines (`elementFromPoint`,
  `p.y < p.barTop`, shelf-centre-covered message) unchanged in this
  worktree — this change set touches no test file.
- `s/jhana.html`: generated by `scripts/build-v2.mjs` from the scene
  + registries only (stage code is loaded at runtime via
  `runtime/boot.mjs`, not embedded; grep finds no `clearDragVisual` /
  `is-dragging` in `s/jhana.html`), so a view-only change regenerates
  to byte-identical pages. Not hand-edited; regeneration NOT_RUN
  here, expected no-op for CI to confirm.

## NOT_RUN (gate/CI to confirm)

- Chromium e2e at 320/390/1440: NOT_RUN here (no shell/browser).
  Gate command: `node tests/v2/jhana/e2e.mjs`. Expected: the
  cloth→simile drag now settles instantly, the lotus→formula guard
  hit-tests the formula shelf itself, the wrong-shelf refusal and
  all-tried steps run, and the readout lists all 8 cards.
- WebKit e2e: CI-only by design (per task); NOT_RUN here. The forced
  reflow while `transition:none` is active is the same mechanism
  `four-authority.view.mjs:393-397` documents for WebKit snap-back.
- Unit tests: NOT_RUN here. Gate: `node --test
  tests/v2/jhana/scene.test.mjs tests/v2/jhana/reducer.test.mjs
  tests/v2/jhana/style.test.mjs` (none pin the old clear order; CSS
  and reducer unchanged).
- `node scripts/build-v2.mjs`: NOT_RUN here; expected no-op per the
  inspection above.
- Real-device / screen-reader / human acceptance: NOT_RUN, not
  claimed.
