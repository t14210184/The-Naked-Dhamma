# Fix Report — Audit 05b MINOR Findings, Audit 05a Drum MAJOR, and Contrast Gate

- **Task ID**: `r11-agy-fix-20261210-07` (Slot `a`, Issue `#41`)
- **Base SHA**: `8c1aabb1238137b2f059e7693e7bcf9722be6521`
- **Source Audits**: `content/reviews/agy-audit-05b.md`, `content/reviews/agy-audit-05a.md` (Finding 5.1)

---

## Findings & Changes

### 1. `three-merits` — Comfort-mode 320px card grid squeezing
- **Finding (`agy-audit-05b.md` §1)**: At `320px` in comfort mode (`28px` base), `.merits .merits-cards` stayed a 3-column grid (`repeat(3,1fr)`), squeezing `.merits-card` inner width to ~51px and forcing character-by-character wrapping.
- **Changes**:
  - `runtime/stages/three-merits.style.mjs:57`: Added `html.comfort .merits .merits-cards{grid-template-columns:1fr}` inside `@media (max-width:560px)` so the three cards stack vertically at narrow widths in comfort mode while keeping `min-height:56px;min-width:56px` (`runtime/stages/three-merits.style.mjs:56`).
  - `tests/v2/three-merits/e2e.mjs:360-377`: Added comfort-mode assertions at `320px` and `390px` checking that all three `.merits-card` buttons stack vertically (`top` increases), have `innerW >= 28 * 4`, and do not wrap `.merits-cardlabel`/`.merits-cardstate` across multiple lines.

### 2. `vinaya-uposatha` — `claimQuotes[1]` missing tradition attribution prefix
- **Finding (`agy-audit-05b.md` §3)**: `claimQuotes[1]` sliced `C11-009-R9-01.story` after `"巴利律及四分律另明說："`, dropping which traditions state the missing-fourth-person rule when displayed standalone.
- **Changes**:
  - `content/scenes/vinaya-uposatha.scene.mjs:90`: Updated `claimQuotes[1].snippet` to `"巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數"` (a literal substring of `C11-009-R9-01.story`).
  - `tests/v2/vinaya-uposatha/e2e.mjs:351-353`: Added closing assertions verifying that the standalone `story` claimQuote begins with `"巴利律及四分律另明說："` and remains a literal substring of `claim.story`.
  - **Build note**: `s/vinaya-uposatha.html` is build output of `scripts/build-v2.mjs` and was not hand-edited; `node scripts/build-v2.mjs` must be run to regenerate `s/vinaya-uposatha.html` (see `NOT_RUN` below) before `tests/v2/vinaya-uposatha/scene.test.mjs` checks `s/vinaya-uposatha.html`.

### 3. `vinaya-sima` — Duplicated witness label in readout citations
- **Finding (`agy-audit-05b.md` §4)**: `runtime/stages/vinaya-sima.view.mjs:149` appended `｜${text.witnessSource(extras.witnessLabels[wid])}` after `sourceCaption({ witness: wid, field: entry.field })`, which already appends `｜證據登錄：...`, duplicating the witness label on every readout blockquote `<cite>`.
- **Changes**:
  - `runtime/stages/vinaya-sima.view.mjs:149`: Changed `<cite>` text to `sourceCaption({ witness: wid, field: entry.field })` so `｜證據登錄：...` appears once.
  - `tests/v2/vinaya-sima/e2e.mjs:271-273`: Added assertions verifying that `證據登錄：` and `extras.witnessLabels[wid]` each appear once in each readout `<cite>`.

### 4. `council-500` & `four-truths` — `aria-disabled="true"` on operable buttons & `opacity:.55` contrast drop
- **Findings (`agy-audit-05b.md` §5, §6 Finding 2)**: `bRetry` (and `bTurn` in `council-500`) remained operable to announce guidance messages, yet carried `aria-disabled="true"` and `button[aria-disabled=true]{opacity:.55}`, dropping light-theme button contrast below `4.5:1`.
- **Changes**:
  - `runtime/stages/council-500.view.mjs:260-263`: Replaced `aria-disabled` on `bTurn` and `bRetry` with `data-idle` (`bTurn` keeps `aria-pressed`).
  - `runtime/stages/council-500.style.mjs:21`: Replaced `.council button[aria-disabled=true]{opacity:.55}` with `.council button[data-idle="true"]{border-style:dashed}` (full `opacity: 1`).
  - `tests/v2/council-500/e2e.mjs:185-203,237-240`: Added assertions verifying zero `[aria-disabled]` controls, `data-idle` states on `bRetry`/`bTurn`, `opacity === "1"`, and light-theme contrast `>= 4.5:1`.
  - `runtime/stages/four-truths.view.mjs:268-270`: Replaced `aria-disabled` on `bRetry` with `data-idle`.
  - `runtime/stages/four-truths.style.mjs:21`: Replaced `.four-truths button[aria-disabled=true]{opacity:.55}` with `.four-truths button[data-idle="true"]{border-style:dashed}` (full `opacity: 1`).
  - `tests/v2/four-truths/e2e.mjs:174-187,207-208`: Added assertions verifying zero `[aria-disabled]` controls, `data-idle` transitions on `bRetry`, `opacity === "1"`, and light-theme contrast `>= 4.5:1`.

### 5. `four-truths` — `"原句"` vs `"摘要"` wording & silent off-target drag
- **Findings (`agy-audit-05b.md` §6 Finding 1, Finding 3)**: `text.quoteNote` and `text.saidNote` called registry summaries `"原句"`, and dropping a dragged SVG tile outside the four plates gave no visible caption or announcement.
- **Changes**:
  - `content/scenes/four-truths.scene.mjs:69`: Added `text.droppedOff` (`"牌還沒有放到空位上。請拖到四個空位之一，或用下面的按鈕選牌再放。"`).
  - `content/scenes/four-truths.scene.mjs:80,91`: Updated `text.quoteNote` and `text.saidNote` to label the registry summaries as `"專案登錄中的摘要，不是經文逐字，也不是現代改編"`.
  - `runtime/stages/four-truths.view.mjs:348`: Added `else if (ev && !cancelled) { setCaption(text.droppedOff); ctx.announce(text.droppedOff); }` in `endDrag`.
  - `tests/v2/four-truths/e2e.mjs:188-189,247,288-296`: Added assertions verifying `quoteNote` and `saidNote` contain `"專案登錄中的摘要"` and not `"原句"`, and verifying that an off-target drag leaves history unchanged and shows `"還沒有放到空位上"` in `.four-truths-caption`.

### 6. Contrast Gate (`tests/v2/contrast/e2e.mjs`)
- **Requirement**: Make `PAPER_PROBE` also measure controls carrying `aria-disabled="true"` (compositing element and ancestor opacity into the text colour) and fail below `4.5:1`, with a self-test negative case.
- **Changes**:
  - `tests/v2/contrast/e2e.mjs:26-84`: Extended `PAPER_PROBE` with `composite()` (Porter-Duff `source-over` compositing of element and ancestor `backgroundColor` and `opacity` onto the canvas) and added a scan of all visible text on or inside `[aria-disabled="true"]` controls alongside the existing paper-background scan (never lowering the `4.5:1` threshold).
  - `tests/v2/contrast/e2e.mjs:106-114`: Added self-test negative case verifying that both an `aria-disabled="true"` button with direct `opacity:.55` (`dimbtn`) and an `aria-disabled="true"` button inside an `opacity:.55` ancestor (`nestbtn`) are flagged, while a full-opacity button (`fullbtn`) passes. Existing paper-background self-test at lines `97-105` is preserved unchanged.
  - `tests/v2/contrast/e2e.mjs:133`: Updated the per-page probe test label to reflect both paper-background and `aria-disabled` coverage.

### 7. `drum` — Claim-level `differences` misattribution & missing field name in live closing (`agy-audit-05a.md` Finding 5.1, MAJOR)
- **Finding (`agy-audit-05a.md` §5)**: `runtime/stages/drum.view.mjs:311-312` resolved `qt.witness === "claim"` to the active witness object `wit` and omitted `qt.field` from every closing `<footer>`.
- **Changes**:
  - `runtime/stages/drum.view.mjs:308-318`: Resolved `claimId` from `scene.claim`, prevented fallback to `wit` when `qt.witness === "claim"` (`src = isClaim ? null : scene.witnesses[qt.witness]`), and formatted every closing `<footer>` with `命題 <claimId>` or `證據 <witness>`, `登錄欄位：<field>`, and `出處：命題說明（登錄）` (for claim quotes) or `出處：<title>｜<locator>` (for witness quotes), matching `s/drum.html`.
  - `tests/v2/drum/e2e.mjs:240-249,281-290`: Added assertions in both the `peg` and `hide` closing checks verifying witness footers carry `證據 <id>` + `登錄欄位：support` + witness title/locator, and claim `differences` footers carry `命題 C02-001-R9-01` + `登錄欄位：differences` + `出處：命題說明（登錄）` without witness title/locator.

---

## Checks Status (`NOT_RUN` / Policy Blocker)

Per dispatch policy, shell commands, URL execution, MCP tools, and browser/device runs were disabled during this run (`STRICT RULES #2`), and hand-editing `s/*.html` is forbidden (`never hand-edit them` / `Do not create or edit pages under s/`).

- **Blocker on `v2-unit` (`node tests/v2/run.mjs`)**: Updating `content/scenes/vinaya-uposatha.scene.mjs:90` (to keep `"巴利律及四分律另明說："` in `claimQuotes[1].snippet`) changes the deterministic build output of `s/vinaya-uposatha.html`. Until `node scripts/build-v2.mjs` runs to regenerate `s/vinaya-uposatha.html`, `tests/v2/build/build.test.mjs:125` and `tests/v2/vinaya-uposatha/scene.test.mjs:268` fail against the un-rebuilt `s/vinaya-uposatha.html`. Inside this sandbox, `node scripts/build-v2.mjs` cannot be executed (shell commands disabled by policy) and `s/vinaya-uposatha.html` must not be hand-edited.
- `node scripts/build-v2.mjs` (to regenerate `s/vinaya-uposatha.html` after editing `content/scenes/vinaya-uposatha.scene.mjs` and verify no build regressions across `s/*.html`): **NOT_RUN**
- `node tests/v2/run.mjs` and per-scene unit tests (`tests/v2/three-merits/*.test.mjs`, `tests/v2/vinaya-uposatha/*.test.mjs`, `tests/v2/vinaya-sima/*.test.mjs`, `tests/v2/council-500/*.test.mjs`, `tests/v2/four-truths/*.test.mjs`, `tests/v2/drum/*.test.mjs`): **NOT_RUN** (reported **FAILED** by external verifier on attempt 1; see blocker above)
- Browser E2E suites (`tests/v2/three-merits/e2e.mjs`, `tests/v2/vinaya-uposatha/e2e.mjs`, `tests/v2/vinaya-sima/e2e.mjs`, `tests/v2/council-500/e2e.mjs`, `tests/v2/four-truths/e2e.mjs`, `tests/v2/drum/e2e.mjs`): **NOT_RUN**
- Contrast gate (`tests/v2/contrast/e2e.mjs` including `PAPER_PROBE` self-tests and light/dark `390px`/`1440px` checks): **NOT_RUN**
- Real-device, human, keyboard/touch/screen-reader, and audio playback checks: **NOT_RUN**
