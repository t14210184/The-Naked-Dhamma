# Muse t251 — vinaya-retreat: harness comfort object (X-1), duplicate witness caption (R-1), swallowClick lifetime + SVG-text contrast (R-2)

Scope: only `tests/v2/vinaya-retreat/harness/harness.mjs`,
`runtime/stages/vinaya-retreat.view.mjs`,
`tests/v2/vinaya-retreat/e2e.mjs`, and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, scene/registry files, `s/*`, and all
other scenes untouched. No assertion or guard was deleted, skipped, or
loosened; every test change below is additive (the contrast check only gains
elements and a non-vacuity guard, threshold stays `>= 4.5:1` in both themes).
No browser-specific exemption or branch was added.

Execution note: this session has no shell/exec tool (file tools only), so
nothing was executed. Browser/unit runs are recorded as **NOT_RUN** below
with the exact commands; they were not fabricated as passing. What was done
instead: pre-fix confirmation reads of every cited line, post-edit re-reads
of all changed regions, greps, hand-computed WCAG ratios, and
flow-by-flow static traces against the already-green in-repo precedents
(`tests/v2/vinaya-quorum/harness/harness.mjs` +
`tests/v2/vinaya-quorum/e2e.mjs`, `runtime/stages/vinaya-training.view.mjs`
+ `tests/v2/vinaya-training/e2e.mjs`, `runtime/stages/eightfold.view.mjs`).

## X-1 [MAJOR] Harness passes `comfort` as a bare boolean — CONFIRMED

Root cause: `runtime/core/lifecycle.mjs:92` mounts scenes with
`comfort: services.comfort || { on: false }`, and the real service
(`runtime/core/comfort.mjs:28-49`) is an object with live `get on()`,
`get reducedMotion()`, `subscribe()` and `setComfort()`. The retreat harness
instead passed `comfort: html.classList.contains("comfort")`
(pre-fix `harness.mjs:23`) — a boolean snapshot taken when `ctx()` was built.
The view's dual-mode read (`vinaya-retreat.view.mjs:197-200`,
`typeof ctx.comfort === "object" ? ctx.comfort.on : ctx.comfort`) masked the
bug in production-shaped code paths, but under this harness
`ctx.comfort.on` was `undefined` on a boolean, the `subscribe` branch
(`view.mjs:210`) was never exercised, and the harness did not test the real
lifecycle contract at all.

Change (`tests/v2/vinaya-retreat/harness/harness.mjs`):

- `:18-30` — a live comfort object mirroring `comfort.mjs`: `get on()` reads
  the `html.comfort` class on every access, `get reducedMotion()` is
  `on || prefers-reduced-motion`, `subscribe(fn)` registers and returns an
  unsubscribe, `setComfort(v)` toggles the class and notifies subscribers.
- `:38` — `ctx()` now passes that object plus a live
  `get reducedMotion()` on ctx (as lifecycle does), instead of the boolean
  and a mount-time media snapshot.
- `:56` — the comfort toggle now calls `comfort.setComfort(!comfort.on)`
  (class toggle + subscriber notification) instead of toggling the class
  directly; the view's MutationObserver path is unchanged.
- `:59` — `window.__h` additionally exposes `comfort` and `setComfort`
  (additive; existing `__h` fields unchanged).

E2E (`tests/v2/vinaya-retreat/e2e.mjs`, comfort-live group):

- `:533` asserts `typeof window.__h.comfort === "object"`;
- `:534` asserts `comfort.on === false` at start;
- `:539` asserts `comfort.on === true` after toggling comfort on;
- `:543` asserts it follows the class back to `false` after toggling off.
  All pre-existing lines of that test are preserved.

Checks: post-edit full re-read of `harness.mjs`; grep confirms the
bare-boolean pattern `comfort: html` no longer exists anywhere under
`tests/v2/vinaya-retreat/`. Chromium e2e for this assertion: **NOT_RUN**
(see below).

## R-1 [MINOR] Witness `<cite>` rows duplicate `證據登錄：` — CONFIRMED

Root cause: `sourceCaption` (`vinaya-retreat.view.mjs:31-34`) already
appends the evidence source for non-claim witnesses:
`` `${text.citeEvidence(...)}｜${text.witnessSource(...)}` ``, where
`text.witnessSource(label)` is `` `證據登錄：${label}` ``
(`content/scenes/vinaya-retreat.scene.mjs:103`). The witness-block builder
(pre-fix `view.mjs:165`) then appended
`` `｜${text.witnessSource(extras.witnessLabels[wid])}` `` a second time, so
every witness cite rendered `…｜證據登錄：《…》｜證據登錄：《…》`. The other
`sourceCaption` call sites (statement cite `:156`, closing cites `:178`)
used the helper alone and were already correct; only the witness rows at
`:165` double-appended.

Change:

- `runtime/stages/vinaya-retreat.view.mjs:165` — the witness cite is now
  exactly `sourceCaption({ witness: wid, field: entry.field })`, rendering
  `證據登錄：` once. No other call site changed.

E2E (`tests/v2/vinaya-retreat/e2e.mjs`):

- Readout test: for each witness block, the `<cite>` text is extracted and
  asserted to contain `證據登錄：` exactly once
  (`citeText.split("證據登錄：").length - 1 === 1`).
- Closing test: the `evaluateAll` extraction now also carries each
  blockquote's cite text (additive field; `who`/`field`/`t` unchanged), and
  every non-claim (witness) closing cite is asserted to carry it exactly
  once. Scope note: "each cite" here means each *witness* cite, matching the
  finding and the `vinaya-training` precedent (`e2e.mjs:216` there). The
  claim/statement cite contains zero occurrences by design — `citeClaim`
  has no witness label to cite — and no assertion was added or changed to
  claim otherwise.

Checks: post-edit grep shows `witnessSource` now occurs in
`vinaya-retreat.view.mjs` only inside the `sourceCaption` definition
(`:34`), so no render path can append it twice. The static page
`s/vinaya-retreat.html` contains no `證據登錄：` string at all (its footers
use a different single `出處：…` caption), so no `s/` regeneration was
needed or performed. Chromium e2e: **NOT_RUN**.

## R-2 [MINOR] Stale `swallowClick` + SVG text excluded from contrast — CONFIRMED (both parts)

### Swallow lifetime

Root cause: pre-fix `endDrag` set `swallowClick = true` for every active
drag — including cancelled completions (`pointercancel` /
lost-capture cancel), after which no click ever follows — and the flag was
only ever cleared by a subsequent click reaching the place-button or zone
handlers (`view.mjs` pre-fix `:391`, `:408`) or by a fresh pointer/mouse
press in `startDrag` (pre-fix `:382`). Two activation paths therefore ate a
stale flag: (1) keyboard activation (Enter/Space generate a click with no
preceding press, so nothing cleared the flag and the click handler returned
without placing); (2) any completion that generated no click on either
handler (e.g. a mouse/pointer up away from both targets, or a cancelled
drag), which left the flag armed indefinitely for the next real activation.

Change (`runtime/stages/vinaya-retreat.view.mjs`, adapting the
`vinaya-training`/`vinaya-quorum`/`eightfold` centralised pattern, with the
cancelled-completion reset the task requires):

- `:299`, `:307-329` — new `swallowBtn`, `swallowTimer`,
  `keyboardClickPending`, plus `clearSwallowClick()` (also clears the
  timer), `armSwallowClick(btn)` (arms for one button with a 350 ms
  backstop timer), and `consumeSwallow(ev, btn)`: a keyboard-made click
  (`keyboardClickPending` + `detail === 0`) proceeds and clears; a pointer
  click on the dragged button consumes the flag exactly once; a pointer
  click on another control clears the stale flag and proceeds.
- `:373` — a non-active drag end (plain tap) clears instead of arming.
- `:377` — a **cancelled** completion clears and returns without arming:
  a cancel generates no trailing click, so there is nothing to swallow.
- `:378` — completed (non-cancelled) active drags arm via
  `armSwallowClick(d.btn)` before placing / dropped-away, preserving the
  trailing-click suppression for real pointer/mouse drags.
- `:415-416` — `startDrag` resets `keyboardClickPending` and clears the
  flag (fresh press supersedes).
- `:424-427` — place-button click now goes through `consumeSwallow`.
- `:445-451` — zone click keeps its consume-once semantics for a trailing
  click landing on the plot, with the same keyboard exception.
- `:457-461` — root `keydown` (Enter/Space/Spacebar) marks the impending
  click as keyboard-made and clears the flag; root `pointerdown` /
  `mousedown` clear it on any new press inside the view.
- `:477` — `dispose()` clears the flag and timer, so no timer can outlive
  the view (the dispose e2e's timer snapshot stays meaningful).
- Deliberately **no** `focusin` clear (unlike eightfold/quorum): completing
  a drag that reaches both plots focuses the closing heading inside the
  drag's own `placeAt` dispatch, before the trailing click arrives;
  clearing there would let that click place again and overwrite the placed
  caption. This follows the documented `vinaya-training.view.mjs:294-296`
  rationale.

Known residual, unchanged from the precedented scenes: a purely
programmatic `.click()` (no preceding press or keydown) on the same button
within 350 ms after a click-less drag completion is indistinguishable from
that drag's own trailing click and is consumed once; every real activation
is preceded by a press or activation keydown, both of which now clear the
flag first, and the timer bounds the window regardless.

E2E — new `drag-then-keyboard` group (`e2e.mjs:605-685`), three tests, each
asserting keyboard and click registrations after the drag:

1. `:608` real pointer drag (mouse down/move/up) released off the plots:
   nothing placed, dropped-away caption, then keyboard Enter on *far*
   registers, then a real click on *near* registers (both tried).
2. `:636` completed synthetic pointer drag (PointerEvent
   down/move/up, pointerId 77) that generates **no** click — the
   discriminating regression case (`vinaya-training/e2e.mjs:731`
   precedent): nothing placed, then keyboard Space on *near* registers,
   then a real click on *far* registers.
3. `:662` synthetic pointer drag ended by `pointercancel` (pointerId 78),
   a non-click completion: nothing placed, then keyboard Enter on *far*
   registers, then a real click on *near* registers.
   Plus the group's zero-console-errors test. All pre-existing tests are
   unchanged; static traces of the existing flows (tap, `dragPlace` onto a
   plot, zone clicks, keyboard group, comfort taps, dispose) against the
   new handlers were done by reading `:299-477` end-to-end — plain taps
   clear-and-proceed, plot drops arm-then-suppress the trailing click,
   keyboard clicks proceed via the pending flag.

### SVG-text contrast

Root cause: the theme-contrast probe skipped everything inside `<svg>`
(pre-fix `e2e.mjs:706`, `n.closest("svg, style, [hidden]")`), so the three
rendered SVG labels (plot labels and `比丘住處（示意）`, fill `#3a2a1c` from
`view.mjs:37` and `vinaya-retreat.style.mjs:22`) were never measured in
either theme. The art is fixed light paper in both themes (fixed palette
fills, `paperBackground()` cream stage), so the measurement has to be
against the painted art under the text, not the themed page background.

Change (`e2e.mjs:793-860`, inside the existing light+dark
`checkContrast`): the `svg` exclusion is replaced by an SVG branch —
non-text SVG elements are still skipped, but every rendered `<text>` with
own text is now measured:

- foreground = its actual computed `fill` (unmeasurable/transparent fill is
  reported as bad, not skipped);
- the text is scrolled into the centre (`behavior:"instant"`) so hit-testing
  is in-viewport, then sampled at 30%/50%/70% of its box width;
- background at each sample = `document.elementsFromPoint` hit stack
  restricted to layers painted **below** the text in document (paint)
  order — SVG shapes contribute their computed fill (else stroke) times
  computed opacity, HTML layers their `backgroundColor` — composited
  bottom-up over the existing ancestor-background walk. Layers painted
  over the text (e.g. the corner trees appended after the house label) are
  occluders, not background, and are excluded by the paint-order test.
- any sample `< 4.5:1` is reported with fill, measured background and
  sample fraction; a run that checks zero SVG texts is itself reported bad,
  so the inclusion cannot silently regress to vacuous.
- The HTML-text branch, the 4.5 threshold, both themes, and all three
  states (start / near / far-closing) are unchanged.

Hand-computed ratios for the actual paints (WCAG luminance, ink
`#3a2a1c` L≈0.0264): on the ground `shade(#c58f2f, +0.18)` = `#cfa354`
(L≈0.401) ≈ **5.9:1**; on the top moss strip
`shade(#5d7a3a, +0.22)` at opacity 0.7 composited over the ground
(≈`rgb(152,155,96)`, L≈0.310) ≈ **4.7:1**; on the plot patch `#f3e6c8`
and on the cream stage fallback ≈ **11:1**. All ≥4.5:1 in both themes,
since neither fill nor art colours are theme-dependent. As elsewhere in
this repo's probes, the measurement uses the solid painted fill under the
text; the paper-fibre filter grain is texture over that fill and is not
pixel-sampled. Chromium contrast run: **NOT_RUN**.

## Checks run

Executed in this session (file-tool based, all completed):

- Pre-fix confirmation reads: `lifecycle.mjs:92`, `comfort.mjs:28-49`,
  harness `:23`, `view.mjs:31-34`, `:165`, `:299-410` (old numbering),
  scene `text.witnessSource` (`vinaya-retreat.scene.mjs:103`), e2e contrast
  exclusion (pre-fix `:706`).
- Post-edit re-reads: full `harness.mjs`; `view.mjs:31-39`, `:158-171`,
  `:295-469`; `e2e.mjs:600-699` (new group), `:790-885` (contrast).
- Greps: `witnessSource` in `vinaya-retreat.view.mjs` only at `:34`;
  bare-boolean `comfort: html` absent under `tests/v2/vinaya-retreat/`;
  swallow helper wiring present at `view.mjs:299-477`; `證據登錄：` absent
  from `s/vinaya-retreat.html` (no regeneration needed).
- Hand WCAG arithmetic above (ink on ground/moss-strip/patch/cream).
- Precedent cross-reads: quorum harness + comfort-live assertions,
  training swallow helpers + click-less-drag e2e + cite-once assertion,
  eightfold helpers (adapted; focusin variant deliberately not copied).

**NOT_RUN** (no shell/exec tool available in this session — stated, not
claimed green):

- `node tests/v2/vinaya-retreat/e2e.mjs` (Chromium e2e, incl. the new
  X-1/R-1/R-2 assertions and both-theme SVG-text contrast).
- Unit suites `tests/v2/vinaya-retreat/{scene,reducer,style}.test.mjs`.
  Static inspection indicates they are unaffected (they cover the scene
  data, the pure reducer module, and the CSS text respectively — none of
  the changed view/harness lines), but they were not executed.
- `node scripts/build-v2.mjs` — not run and not needed: no changed string
  is embedded in `s/*.html` (see R-1 above), and no `s/` file was edited.

The changes were built to keep the Chromium e2e green by construction
(each new assertion traces through the modified code paths above, and all
pre-existing flows were re-traced), but per the evidence rule this review
makes no pass claim for code that was not run.
