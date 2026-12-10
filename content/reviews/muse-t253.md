# muse-t253 — vinaya-money audit fixes (audit 07a, base ce0c5f3)

Scope: `vinaya-money` only. All three MINOR findings confirmed against current code before fixing; none refuted.

## 1. Witness `<cite>` duplicated “證據登錄” — CONFIRMED

- Root cause: `runtime/stages/vinaya-money.view.mjs` `sourceCaption()` already appends
  `｜${text.witnessSource(label)}` (= `證據登錄：<label>`) for witness quotes, and the table-card
  cite (was line 124) and readout witness cite (was line 156) appended `witnessSource(...)` a second
  time. Closing cites (via `sourceCaption(q)` only) rendered it once — the duplication was local to
  those two call sites (12 cites).
- Change: both cites now render `sourceCaption({ witness: wid, field: entry.field })` alone.
- Assertion added (e2e, stricter — nothing loosened): new test counts `證據登錄` / `證據登錄：` in
  every `blockquote cite` in the DOM — exactly 1 for all 6 table, 6 readout and 6 closing witness
  cites; exactly 0 for the statement cite and the closing claim cite.

## 2. View/style ignored `ctx.comfort` — CONFIRMED

- Root cause: view `calm()` read only `ctx.reducedMotion`, `html.comfort` class and the
  reduced-motion media query; no `ctx.comfort` read, no subscription, no `data-comfort` attribute.
  Style keyed all comfort sizing on `html.comfort` only, so comfort arriving via the lifecycle
  object (`runtime/core/lifecycle.mjs` passes `services.comfort` = `{ on, subscribe, … }` from
  `runtime/core/comfort.mjs`) without the html class would neither calm nor resize the scene.
  Existing e2e `comfort-live` only toggled the html class (via the MutationObserver path).
- Change, mirroring `vinaya-retreat.view.mjs` (and the `vinaya-training`/`salt` style pattern):
  - View: `isComfort()` = `ctx.comfort.on` when object (bare boolean tolerated) OR `html.comfort`;
    `calm()` includes it; `applyCalm()` also sets `data-comfort`; subscribe via
    `ctx.comfort.subscribe(applyCalm)`; unsubscribe in `dispose()`; root gains `data-comfort="0"`.
  - Style: every comfort rule keeps its `html.comfort …` selector and gains the parallel
    `.vinaya-money[data-comfort="1"] …` selector (28px text, 56px controls, no animation/transition),
    so ctx-only comfort resizes identically.
- Assertions added: e2e `comfort-live` now also asserts `data-comfort` flips and the harness getter
  follows both toggles; new e2e group `comfort-object` (`?comfortObj=1`, no html class) asserts
  harness shape, `data-comfort/data-calm = 1`, all scene buttons ≥56px, all scene text ≥28px, sway +
  transitions off, no overflow, then toggles ctx-only comfort off/on via `setObjectOnly` (subscribe
  path, html class never changes) asserting calm/comfort/sway restore and re-apply.
  `style.test.mjs` gains a test requiring the `[data-comfort="1"]` 28px/56px/no-motion rules
  (added only; all existing exact-selector tests unchanged and still satisfiable because the
  `html.comfort …` selectors are retained verbatim in each selector list).

## 3. Harness comfort was a bare boolean snapshot — CONFIRMED

- Root cause: `tests/v2/vinaya-money/harness/harness.mjs` passed
  `comfort: html.classList.contains("comfort")` — evaluated once when `ctx()` was built, no `on`
  getter, no `subscribe`, so it could neither track later toggles nor represent the lifecycle
  object contract; `window.__h` did not expose it for assertion.
- Change: harness now provides a comfort object mirroring `createComfort`
  (`get on()` live from class or ctx-only state, `get reducedMotion()`, `subscribe()` returning an
  unsubscribe, `setComfort(v)` toggling class + notifying, `setObjectOnly(v)` notifying without the
  class, `?comfortObj=1` initial ctx-only-on), `ctx()` passes that object and a live
  `get reducedMotion()`, the `#comfort-toggle` uses `setComfort(!comfort.on)`, and `window.__h`
  exposes `comfort`. Pattern copied from the already-fixed `vinaya-training` harness.
- Assertions: e2e asserts `typeof __h.comfort === "object"`, `on` boolean live value before/after
  toggles (html-class path and ctx-only path), `subscribe`/`setComfort` are functions.

## Scope / non-changes

- Only vinaya-money scope files changed: `runtime/stages/vinaya-money.view.mjs`,
  `runtime/stages/vinaya-money.style.mjs`, `tests/v2/vinaya-money/harness/harness.mjs`,
  `tests/v2/vinaya-money/e2e.mjs`, `tests/v2/vinaya-money/style.test.mjs`.
- No assertion or guard deleted, skipped or loosened; additions only (exact cite counts, `data-comfort`,
  ctx-only comfort group, style rules test). No browser-specific exemptions added.
- `scripts/data/*` and `scripts/build-v2.mjs` untouched. `s/vinaya-money.html` does not embed the
  view/style (checked: no view/style/`證據登錄` content), and scene data is unchanged, so no rebuild
  was needed.

## Checks

- NOT_RUN in this session: no shell/exec tool is available here, so
  `node --test tests/v2/vinaya-money/*.test.mjs` and the Chromium e2e
  (`node tests/v2/vinaya-money/e2e.mjs`) could not be executed; do not treat this review as a green run.
  Re-run both (Chromium) before merge/acceptance.
- Static verification performed instead: re-read every edited region; confirmed the patterns are
  byte-for-byte the proven `vinaya-retreat.view.mjs` comfort block and the `vinaya-training`
  style/harness/e2e comfort-object pattern; confirmed existing style-test exact selectors remain in
  the selector lists; confirmed dispose unsubscribes; confirmed no other call site relied on the
  duplicated cite suffix (only table/readout cites changed, closing/statement cites untouched).
