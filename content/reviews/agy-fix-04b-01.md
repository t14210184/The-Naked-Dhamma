# Fix Report: `intention` and `quest` MINOR Findings from Audit 04b

- **Issue**: #39 (`[AGY-TASK] Fix MINOR findings from audit 04b: intention and quest`)
- **Audit Reference**: `content/reviews/agy-audit-04b.md`
- **Base SHA**: `26eca8d4b261aa59cb9d1763c3691951d34e154c`
- **Scope**: `runtime/stages/intention.style.mjs`, `runtime/stages/intention.view.mjs`, `runtime/stages/quest.style.mjs`, `runtime/stages/quest.view.mjs`, `tests/v2/intention/e2e.mjs`, `tests/v2/quest/e2e.mjs` (reducer, events, scripture/registry text, and existing assertions unchanged).

---

## Findings and Changes

### 1. `intention`: Comfort-mode `.intention-point{min-width:0}` defeated the 56px minimum
- **Change (`runtime/stages/intention.style.mjs:61-62`)**: Removed `html.comfort .intention .intention-point{min-width:0}`. In comfort mode, `html.comfort .intention button{min-height:56px;min-width:56px}` (`runtime/stages/intention.style.mjs:61`, specificity `(0,2,2)`) now applies to `.intention-point` buttons without being overridden, while `.intention .intention-pointunit` (`runtime/stages/intention.style.mjs:32`) retains `min-width:0` to prevent `1fr 1fr` grid track blowout.
- **E2E Assertion (`tests/v2/intention/e2e.mjs:400-419`)**: Added test verifying that every visible `.intention button` (including `.intention-point`) has computed `minWidth >= 56` and `minHeight >= 56` in comfort mode, and remains `>= 56x56` when `width:auto !important;padding:0 !important` is injected alongside `16px` text.

### 2. `quest`: Operable `bReturn` button carried `aria-disabled="true"` at the start
- **Change (`runtime/stages/quest.view.mjs:270-272`)**: Replaced `bReturn.setAttribute("aria-disabled", String(game.at === null))` with `bReturn.setAttribute("data-idle", String(game.at === null))` so the always-operable button keeps accurate semantics and announces `text.nothingToReturn` when pressed at the start (matching `dhamma-gift`, `intention`, `middle`, and `twin-sala`).
- **Change (`runtime/stages/quest.style.mjs:21`)**: Replaced `.quest button[aria-disabled=true]{opacity:.55}` with `.quest button[data-idle="true"]{border-style:dashed}`, preserving full `--q-ink` text contrast (`>= 4.5:1`) in both light and dark themes.
- **E2E Assertion (`tests/v2/quest/e2e.mjs:204-218`)**: Added test across `320` / `390` / `1440` viewports verifying `return-start` has no `aria-disabled`, transitions `data-idle` between `"true"` (at start / after returning) and `"false"` (at a stop), and announces `"還在路起點"` when pressed at the start.

### 3. `quest`: Drag listeners lacked `window` fallback when pointer capture is unavailable
- **Change (`runtime/stages/quest.view.mjs:334-383, 406-417`)**: Added `dragOffs`, `endDragListeners()`, and `attachDragListeners()` to register `pointermove`, `pointerup`, and `pointercancel` listeners on `win` during an active drag (`beginDrag`), track `dragStart.id` (`ev.pointerId`) across `moveDrag`/`endDrag`, and clean up active `win` drag listeners in both `endDrag` and `dispose`. Existing `<button>` tap/click/keyboard paths and SVG-level handlers remain intact.
- **E2E Assertion (`tests/v2/quest/e2e.mjs:334-372`)**: Added test in `R.group("drag")` stubbing `setPointerCapture` on `[data-part="token"]` to throw `NotSupportedError`, dragging outside `.quest-stage` onto `.quest-caption`, verifying the token tracks (`data-t` updates), releasing outside the stage ends the drag with `"沒有停靠"` and snaps the token back, and confirming a subsequent drag without pointer capture to `stop-first` still works.

### 4. `intention` & `quest`: `calm()` did not inspect `ctx.comfort.on`
- **Change (`runtime/stages/intention.view.mjs:104`)**: Updated `calm()` to `!!(ctx.reducedMotion || (ctx.comfort && ctx.comfort.on) || html.classList.contains("comfort") || (mq && mq.matches))`.
- **Change (`runtime/stages/quest.view.mjs:196`)**: Updated `calm()` to `!!(ctx.reducedMotion || (ctx.comfort && ctx.comfort.on) || html.classList.contains("comfort") || (mq && mq.matches))`.
- **E2E Assertions**:
  - `tests/v2/intention/e2e.mjs:447-471`: Added test in `R.group("comfort-live")` mounting `intention.view.mjs` with `comfort: { on: true }` (without `html.comfort` or `reducedMotion`) and asserting `data-calm="1"` and `animationName === "none"` on `[data-sway]`.
  - `tests/v2/quest/e2e.mjs:472-501`: Added test in `R.group("comfort-live")` mounting `quest.view.mjs` with `comfort: { on: true }` (without `html.comfort` or `reducedMotion`) and asserting `data-calm="1"`, `animationName === "none"` on all 4 `.q-sway` elements, and parallax disabled (`transform` remains `null` on `[data-layer="far"]` after `pointermove`).

---

## Checks Status (`NOT_RUN`)

Shell commands, URL execution, and browser execution are disabled by dispatch policy in this environment; all changes were verified by static code inspection only:

- `tests/v2/intention/e2e.mjs` (Chromium E2E at 320 / 390 / 1440, comfort 56px, `ctx.comfort.on`): **NOT_RUN** (shell commands disabled by policy).
- `tests/v2/quest/e2e.mjs` (Chromium E2E at 320 / 390 / 1440, `data-idle` / `aria-disabled`, drag without pointer capture, `ctx.comfort.on`): **NOT_RUN** (shell commands disabled by policy).
- `tests/v2/intention/*.test.mjs`, `tests/v2/quest/*.test.mjs`, and `tests/v2/run.mjs`: **NOT_RUN** (shell commands disabled by policy).
- `scripts/build-v2.mjs` / static build scan: **NOT_RUN** (shell commands disabled by policy).
- Human, real-device, screen-reader, and Web Audio checks: **NOT_RUN**.
