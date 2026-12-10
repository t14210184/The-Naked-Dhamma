# muse-fix-06-01 — audit-06 MINOR fixes for anatta / dependent / eightfold

- Scope: ONLY `anatta`, `dependent`, `eightfold` (scene, view, style, tests for those three).
  No other scene touched. No registry, shared runtime, build script, or other shared file edited.
  `draft` flags unchanged (none of the three scenes set `draft`).
- Content qualification unchanged: no Buddha speech, dialogue, merged variant readings, or
  attainment claims added. Every changed snippet below is an exact substring of its named
  registry witness reading (`statement` for anatta aggregates, `story` for dependent cards),
  verified by reading `scripts/data/claims-registry.mjs` directly. Modern text is labelled
  `示意模型` / `現代改編／示意` as before.
- Audit read in full first: `content/reviews/agy-audit-06.md` (base `87306c5…`).

## Rework round 2 (central ruling)

- `closing.limits` is restored in anatta and eightfold to exactly the registry text
  (`claim.limitations` for C11-002-R9-02 / C11-002-R9-03), copied verbatim character for
  character. No replacement limits text is authored in this ticket. Dependent's
  `closing.limits` was already the verbatim registry field and is unchanged (its scene-test
  name was normalized to the exact required test name, assertion identical).
- Every other round-1 fix is kept unchanged: anatta/dependent snippet boundaries, dependent
  320px comfort grid, eightfold active-card readings tie-in, stale-`swallowClick` clearing,
  and the no-focus-jump / `看收束` behaviour (views, styles and their tests untouched in
  round 2 except the limits assertions named below).
- The stale scenario wording inside the registry `limitations` fields themselves is a
  data-owner issue outside this ticket's scope; it is recorded under
  “Blocked: registry limitations wording” below instead of being worked around in the scenes.

## Findings → change → test

### anatta (C11-002-R9-02)

| # | Finding (audit-06) | Change | Test |
|---|---|---|---|
| A1 | `aggregates[1..4].snippet` cut mid-clause (`…經文共同教導`, `…以無常`, `…以無常、苦`, `…來觀察` without `。`) | Each of aggregates[1..4] now ends at the sentence boundary: the exact statement suffix `…經文共同教導以無常、苦、變易與非我來觀察。` (still starts with its own label, still distinct, still a literal substring of `claim.statement`). aggregates[0] unchanged. | Existing `tests/v2/anatta/scene.test.mjs` literal/distinct/starts-with tests still apply. NEW boundary test in the same file: aggregates[1..4] end with `。`/`，` or are immediately before one in `claim.statement`, plus a sensitivity check that the old mid-clause ending fails that check. |
| A2 | `closing.limits` contains stale `虛構茶杯案` wording (no tea-cup case on this 五類觀察窗 page) | REWORK ROUND 2: `closing.limits` reverted to the verbatim registry `limitations` field for `C11-002-R9-02`, copied character for character (central ruling — no replacement limits text authored). The stale `虛構茶杯案` wording therefore remains only because it is inside the read-only registry field; see “Blocked: registry limitations wording”. The `示意模型` label remains on the page via the scene labels / `text.modelTag`. The round-1 `// AGY-NOTE:` departure note was removed from the scene file. | Restored exactly: `scene.test.mjs` test `closing.limits is the registry limitations field, verbatim` asserting `assert.equal(scene.closing.limits, claim.limitations)`; `e2e.mjs` assertion `eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim")`. Every `notEqual(scene.closing.limits, claim.limitations)` assertion removed; the limits assertion in `fix06.test.mjs` likewise replaced with verbatim equality against the registry claim. |
| A3 | Stale `swallowClick` can swallow a later keyboard activation | `runtime/stages/anatta.view.mjs`: drag-up swallow is now armed via `armSwallowClick()` (with a 350 ms backstop timer, cleared on dispose) and cleared by `clearSwallowClick()` on keydown (Enter/Space), on `focusin`, and on any new `pointerdown`/`mousedown` inside the view (plus the existing fresh-press clear in `startDrag`). Tile/window click handlers never consult the flag for a keyboard-made click (`keyboardClickPending` + `detail === 0`); a pointer click still consumes an armed flag exactly once. | NEW e2e group `fix06-drag-then-keyboard` in `tests/v2/anatta/e2e.mjs`: (1) real mouse drag of the `formation` tile released away from the window, then Tab+Enter on `feeling` registers (front = feeling); (2) synthetic pointerdown → pointermove → pointercancel on `perception`, then Enter on `consciousness` registers. NEW unit `tests/v2/anatta/fix06.test.mjs` pins the wiring (keydown/focusin/pointerdown clearing, `keyboardClickPending`, centralised arm/clear helpers). Behavioural e2e NOT_RUN in this agent session (see NOT_RUN). |
| A4 | Focus jumped to closing heading on the 5th tile, past the newly revealed window block | No immediate `closeHead.focus()` on completion. Completion is announced through the existing live region (`ctx.announce` + caption) with an appended `可以按「看收束」看收束。` hint. A real `<button data-act="see-closing">看收束</button>` (scene `text.seeClosing`, hidden until the closing is shown) moves focus to the closing heading only when activated. Fallback: if focus would otherwise be lost (activeElement is body/html/null/disconnected) it lands on the `看收束` button — never body after the last activation. | Updated e2e main flow: after the last activation, `document.activeElement` is the activated control (or the `看收束` fallback), not body and not the closing heading; then activating `see-closing` moves focus to the heading. Updated e2e keyboard flow: focus stays on the `consciousness` tile, then Enter on `看收束` moves focus to the heading. NEW unit `fix06.test.mjs` asserts no `if (closingJustShown) closeHead.focus()` remains. NOT_RUN here (no browser in this session). |

### dependent (C11-004-R9-01)

| # | Finding | Change | Test |
|---|---|---|---|
| D1 | `cards[10..11].snippet` spilled past the sentence boundary (`…的集起。巴利` / `…的集起。巴利分析經`) | Both trimmed to end at `說明整體苦聚的集起` (immediately before the `。` in `claim.story`), keeping earlier same-sentence text so each stays distinct (birth starts `取、有、生、…`, agingdeath starts `有、生、老死，…`). Exact `story` substrings; no paraphrase. | Existing literal/distinct/label tests still apply. NEW test in `tests/v2/dependent/scene.test.mjs`: neither snippet contains `。巴`, both end `說明整體苦聚的集起`, and the next character in `claim.story` is `。`; sensitivity check that the old spilling string contains `。巴`. |
| D2 | 3-column card grid at 320px in comfort mode wraps CJK one character per line | `runtime/stages/dependent.style.mjs`: under `html.comfort`, `.dependent-cards` is `repeat(2, minmax(0, 1fr))` at `@media (max-width:560px)` and `1fr` (single column) at `@media (max-width:360px)`, so at 320px comfort nothing wraps character-by-character. Non-comfort grid unchanged. | NEW test in `tests/v2/dependent/style.test.mjs` parses the CSS and asserts the 2-column rule inside max-width:560px and the exact `1fr` rule inside max-width:360px. Updated e2e comfort group: computed `gridTemplateColumns` track count is 1 at 320px and 2 at 390px in comfort mode. NOT_RUN here. |
| D3 | Stale `swallowClick` (as A3) | Same fix pattern in `runtime/stages/dependent.view.mjs` (arm/clear helpers, keydown/`focusin`/`pointerdown`/`mousedown` clearing, keyboard clicks never consult the flag, timer backstop cleared on dispose). | NEW e2e group `fix06-drag-then-keyboard`: real mouse drag of `volition` released away from the board (links nothing), then Enter on `ignorance` registers (linked-count 1); synthetic pointerdown/move/pointercancel on `volition`, then Enter on `volition` registers (linked-count 2). NEW unit `tests/v2/dependent/fix06.test.mjs`. NOT_RUN here. |
| D4 | Focus jumped past `ceaseBlock` (`止息字句`) on UNLINK completion | Same fix pattern: no immediate heading focus; completion announced via live region with the `看收束` hint; `data-act="see-closing"` button (hidden until done) focuses the closing heading only when activated; body-fallback lands on that button. The cessation block stays readable in place. | Updated e2e main flow (after take-away: focus is activated control/`看收束` fallback, not body/heading; activating `see-closing` then focuses the heading) and keyboard flow (focus stays on the `unlink` button; Enter on `看收束` focuses the heading). NEW unit `fix06.test.mjs`. NOT_RUN here. |

Dependent `closing.limits` is unchanged (verbatim registry text; the audit raised no stale-scenario
finding for dependent).

### eightfold (C11-002-R9-03)

| # | Finding | Change | Test |
|---|---|---|---|
| E1 | `closing.limits` contains stale `下面的群組訊息情境…` wording (page shows eight factor cards on a ring, no group-chat scenario) | REWORK ROUND 2: `closing.limits` reverted to the verbatim registry `limitations` field for `C11-002-R9-03`, copied character for character (central ruling — no replacement limits text authored). The stale `下面的群組訊息情境…` wording therefore remains only because it is inside the read-only registry field; see “Blocked: registry limitations wording”. The `示意模型` label remains on the page via the scene labels / `text.modelTag`. The round-1 `// AGY-NOTE:` departure note was removed from the scene file. | Restored exactly: `scene.test.mjs` test `closing.limits is the registry limitations field, verbatim` asserting `assert.equal(scene.closing.limits, claim.limitations)`; `e2e.mjs` assertion `eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim")`. Every `notEqual(scene.closing.limits, claim.limitations)` assertion removed; the limits assertion in `fix06.test.mjs` likewise replaced with verbatim equality against the registry claim. |
| E2 | All 24 witness readings rendered statically with no tie-in to the placed/active card, despite `卡旁邊的出處` wording | Tie-in (preferred option): `runtime/stages/eightfold.view.mjs` stores each card's readings block and `render()` sets `data-active="1"` on the front (most recently placed, still on-ring) card's `.eightfold-cardreadings` block and `""` on all others. `runtime/stages/eightfold.style.mjs` adds `.eightfold-cardreadings[data-active="1"]` with a 3px outline in `var(--ef-focus)` and surface background (theme variables; contrast-safe in both themes). All readings stay visible (highlight, not filtering/hiding). Wording updated to match: `placedCaption` now says the placed card's summary is marked in the list below (`下方出處列表中，這一張的摘要會標出來…`). | Updated e2e main flow: after placing `view`, only view's block has `data-active="1"`; after dragging `speech`, highlight moves to speech; after retry, no block is highlighted; NEW drag-then-keyboard group also asserts highlight after keyboard placement. NEW unit `tests/v2/eightfold/fix06.test.mjs` pins `data-active` wiring + the focus-variable highlight rule; new scene test asserts the caption wording + `text.seeClosing`. NOT_RUN here. |
| E3 | Stale `swallowClick` | Same fix pattern in `runtime/stages/eightfold.view.mjs`. | NEW e2e group `fix06-drag-then-keyboard`: real mouse drag of `intention` released away from the ring (places nothing), then Enter on `speech` registers and highlights speech's readings; synthetic pointerdown/move/pointercancel on `action`, then Enter on `action` registers and highlights action's readings. NEW unit `fix06.test.mjs`. NOT_RUN here. |
| E4 | Focus jumped to the closing heading on the 8th card | Same fix pattern as A4 (`看收束` button, live-region announcement, body-fallback to that button). | Updated e2e main flow and keyboard flow (focus stays on `concentration` after completion; Enter/click on `看收束` focuses the heading). NEW unit `fix06.test.mjs`. NOT_RUN here. |

### Cross-cutting: `看收束` control (all three scenes)

- Added `text.seeClosing = "看收束"` to each scene's view text, a real `<button type="button"
  data-act="see-closing">` in each view, `hidden` until the closing state is shown
  (`bSeeClosing.hidden = !done` in render), and a click handler that focuses the closing
  heading. It inherits the existing button sizing (≥48px; ≥56px in comfort) and focus outline,
  and uses theme CSS variables only.

### Test conflicts (focus assertions updated to the new required behaviour; limits assertions restored in round 2)

The focus assertions in item 3 encoded the exact behaviour audit-06/ticket require changing, so
they were updated in place to assert the new required behaviour at equal or greater strength —
nothing weakened, skipped, or deleted; all negative tests (wrong-witness binding, mutation,
forbidden terms, invented dialogue, no-number/no-person scans) are untouched. Items 1–2 record
the round-2 restoration of the verbatim limits tests:

1. **REWORK ROUND 2 — restored, no longer superseded.** `tests/v2/anatta/scene.test.mjs` +
   `tests/v2/eightfold/scene.test.mjs` again contain the test
   `closing.limits is the registry limitations field, verbatim` asserting
   `assert.equal(scene.closing.limits, claim.limitations)`; the round-1 `// AGY-NOTE:`
   departure notes were removed from both scene files and every
   `notEqual(scene.closing.limits, claim.limitations)` assertion was removed. Dependent's
   verbatim test was normalized to the same exact test name (assertion unchanged). The
   stale-wording issue is recorded under “Blocked: registry limitations wording” below
   instead of a scene-side rewrite.
2. **REWORK ROUND 2 — restored.** `tests/v2/anatta/e2e.mjs` + `tests/v2/eightfold/e2e.mjs`
   again assert
   `eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim")`.
   The incidental limits assertions added in round 1 inside the three `fix06.test.mjs` files
   were aligned to the same verbatim-equality requirement (anatta/eightfold now assert
   `scene.closing.limits` equals the registry claim's `limitations`; dependent's
   model-label assertion is untouched and still passes via `text.modelTag`).
3. All three `e2e.mjs`: `focus moved to the closing heading` on completion → focus stays on the
   activated control/`看收束` fallback (never body), and the heading receives focus only via
   `看收束`.

### Blocked: registry limitations wording

- `anatta` — the registry field `C11-002-R9-02.limitations` (`scripts/data/claims-registry.mjs`,
  read-only and outside this ticket's allowed paths) contains
  `虛構茶杯案只是觀察條件和記錄的示意`, but the current page is a five-tile observation-window
  scene with no tea-cup case.
- `eightfold` — the registry field `C11-002-R9-03.limitations` (same read-only registry)
  contains `下面的群組訊息情境是現代虛構演練，僅操作查證、言語與改正`, but the current page shows
  eight factor cards placed on a ring, not that scenario.
- Per the round-2 central ruling neither scene authors replacement limits text: both
  `closing.limits` values are the registry fields verbatim, and the restored tests pin that
  equality. Correcting the stale scenario wording therefore requires a separate registry
  ticket owned by the data owner (amend `C11-002-R9-02.limitations` /
  `C11-002-R9-03.limitations` in `scripts/data/claims-registry.mjs`, then re-copy verbatim).
  No scene-side workaround is applied here, and no other content of those fields is changed.

### NOT_RUN / residual

- **NOT_RUN — build and test execution in this session.** This agent environment provides no
  shell execution, so `scripts/build-v2.mjs`, `tests/v2/run.mjs` (`v2-unit`), the per-scene unit
  tests, and the Playwright e2e suites were **not executed here** and no pass is claimed for
  them. Consequently `s/anatta.html`, `s/dependent.html`, `s/eightfold.html` were **not**
  regenerated by hand (hand-editing generated pages is forbidden); the gate must rebuild them
  with `scripts/build-v2.mjs` from the updated scenes/views/styles and then run the unit + e2e
  suites. If the gate's `v2-unit` fails, record the exact failing test file, test name and first
  assertion message there and treat this delivery's validation as failed until fixed.
- **NOT_RUN — live rendering/contrast/screen-reader/audio/human checks.** 320px comfort grid
  behaviour, focus behaviour in a real browser, drag hit-testing, computed contrast in light and
  dark themes, and screen-reader announcement operability are covered only by the new/updated
  e2e and unit tests listed above, which still need a gate run. No real-device, screen-reader,
  or audio acceptance is claimed.
- Known residual (round 2 — blocked on the data owner, see “Blocked: registry limitations
  wording” above): `scene.closing.limits` and the static-page apparatus that
  `scripts/build-v2.mjs` (uneditable here) appends are now the same verbatim registry
  `limitations` field for anatta/eightfold, so the stale scenario wording (`虛構茶杯案` /
  `下面的群組訊息情境…`) is shown exactly as recorded in the read-only registry until a separate
  registry ticket aligns `C11-002-R9-02.limitations` / `C11-002-R9-03.limitations` and the
  scenes re-copy the amended field verbatim. No scene-side `// AGY-NOTE:` workaround remains.
- PRE-EXISTING/ENVIRONMENT test failures: none identified by static inspection. Because no test
  could be executed in this environment, this cannot be confirmed here; if the gate sees a
  failure that also occurs on the untouched base commit in its environment (e.g. Windows path
  separators), it should be reported as PRE-EXISTING/ENVIRONMENT per the ticket, without editing
  that test or anything under `tests/v2/build/**`.

## Receipt

- Work-Completed: anatta/dependent/eightfold audit-06 MINOR fixes (snippets, dependent comfort grid, eightfold readings tie-in, stale-swallow clearing, 看收束 focus behaviour) with unit + e2e regression tests; REWORK ROUND 2: closing.limits in anatta/eightfold restored to the verbatim registry limitations field and the deleted verbatim tests restored exactly (dependent test name normalized, assertion unchanged), all other round-1 fixes kept.
- Validation: static inspection only in this session — build-v2, v2-unit and e2e NOT_RUN (no shell/browser available to the agent); gate rebuild + test run required, see NOT_RUN above.
- Blockers: registry limitations wording for anatta (`虛構茶杯案`) and eightfold (`下面的群組訊息情境…`) is blocked on a separate data-owner registry ticket — see “Blocked: registry limitations wording”; validation execution remains blocked in-session (no shell/browser available to this agent), so build-v2, v2-unit and e2e are NOT_RUN here and the gate must rebuild `s/anatta.html`, `s/dependent.html`, `s/eightfold.html` and run the suites.
- Next: gate rebuilds s/anatta.html, s/dependent.html, s/eightfold.html via scripts/build-v2.mjs, runs tests/v2/run.mjs and the three e2e suites, and records any exact v2-unit failure (file, test name, first assertion) or PRE-EXISTING/ENVIRONMENT failures against the untouched base.
