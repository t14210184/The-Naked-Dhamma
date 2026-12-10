# Independent Audit 07a: `council-700`, `vinaya-money`, `vinaya-ovada`, `vinaya-parajika`

- **Auditor**: Antigravity CLI (independent read-only code & registry audit)
- **Base SHA**: `ce0c5f3080b4591a97537ff095ba48bdaa50e754`
- **Issue**: #59 (`r11-agy-audit-20261210-07a3`, Slot `a`)
- **Scope checked**: For each scene `<s>`, read `content/scenes/<s>.scene.mjs`, `runtime/stages/<s>.mjs`, `runtime/stages/<s>.view.mjs`, `runtime/stages/<s>.style.mjs`, `s/<s>.html`, `tests/v2/<s>/e2e.mjs`, `tests/v2/<s>/scene.test.mjs`, `tests/v2/<s>/harness/harness.mjs`, plus `scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`, `scripts/data/parallel-alignments.mjs`, and shared runtime modules (`runtime/core/store.mjs`, `runtime/core/comfort.mjs`, `runtime/core/lifecycle.mjs`, `runtime/ui/v2.css`, `runtime/ui/announce.mjs`, `runtime/view2d/paper.mjs`, `runtime/view2d/puppet.mjs`).
- **Execution status**: Shell/browser execution is disabled by policy in this dispatch; all unit tests (`tests/v2/<scene>/*.test.mjs`, `tests/v2/run.mjs`), Playwright e2e suites (`tests/v2/<scene>/e2e.mjs`), real-device/human/screen-reader/audio checks are **NOT_RUN**. Contrast ratios reported below are computed from exact hex/CSS values in `runtime/ui/v2.css` and each `runtime/stages/*.style.mjs`.

---

## Executive Summary

| Scene | Claim ID | Fidelity | Interaction | Accessibility & Layout | Highest Severity |
| --- | --- | --- | --- | --- | --- |
| `council-700` | `C10-003-R9-02` | Pass (1 MINOR clarity note) | Pass (2 MINOR edge/harness notes) | Pass (1 MINOR e2e gap) | **MINOR** |
| `vinaya-money` | `C11-008-R9-01` | Pass (1 MINOR `<cite>` duplication) | 1 MINOR comfort-object gap + harness note | Pass | **MINOR** |
| `vinaya-ovada` | `C11-016-R9-01` | Pass | Pass (2 MINOR edge/harness notes) | **1 BLOCKER contrast failure** (`1.22:1` light / `1.17:1` dark) | **BLOCKER** |
| `vinaya-parajika` | `C11-006-R9-01` | Pass | 1 MINOR comfort-object gap + 2 MINOR edge/harness notes | Pass | **MINOR** |

---

## 1. `council-700` (七百結集)

### Registry baseline checked
- `scripts/data/claims-registry.mjs:4715-4736` (`C10-003-R9-02`, `scopeStatus: "CORE"`): `witnessIds` = `["E56-KD22", "E56-T1428-SECOND", "E56-T1421-SECOND"]`.
- `scripts/data/evidence-registry.mjs:11370-11496` (`E56-KD22`, `E56-T1428-SECOND`, `E56-T1421-SECOND`).
- `scripts/data/parallel-alignments.mjs:1-1310`: no alignment rows for `C10-003-R9-02`.

### What was verified clean
- **Fidelity**:
  - `content/scenes/council-700.scene.mjs:26-30` (`quotes`), `:37-41` (`extras.witnessLabels`), `:44-55` (`extras.points`), `:58-62` (`extras.diffNote`), `:65-69` (`extras.limitCard`) are all exact substrings/matches of their named registry fields (`evidence.support`, `evidence.title`, `claim.differences`, `claim.limitations`).
  - `content/scenes/council-700.scene.mjs:24` (`closing.limits`) matches `claim.limitations` verbatim and accurately reflects the page (three Vinaya witnesses, fictitious 10-step editing desk, limitation card always visible).
  - `s/council-700.html:40,42,44,54-57,63-77` matches `claim.statement`, `claim.story`, `claim.differences`, `claim.limitations`, and all three evidence `title`/`locator`/`support`/`independence`/`url` verbatim.
  - Per-tradition columns stay separated (`runtime/stages/council-700.view.mjs:206-214`); no merged readings; no added Buddha speech/dialogue/attainment; `現代改編／示意` and `示意模型` labels present (`content/scenes/council-700.scene.mjs:13,74-76`, `s/council-700.html:22,27`).
- **Interaction**:
  - One verb (`查` / `CHECK`, `runtime/stages/council-700.mjs:13,34-37`) works via pointer drag of SVG token (`runtime/stages/council-700.view.mjs:334-360`), click/touch-tap on `<button data-act="check-next">`, and keyboard `Tab`/`Enter`/`Space` (`:117-121,290-295`).
  - `RESET` keeps prior history (`runtime/core/store.mjs:43-44`); `READ_OPEN` and `SOURCE_VIEW` never mutate `state.game` (`:35-42`); no score, badge, timer, or ranking (`runtime/stages/council-700.mjs`); focus moves to `closeHead` (`tabindex="-1"`) on completion (`runtime/stages/council-700.view.mjs:279`) and `bNext` on `again` (`:294`), never lost to `body`.
  - Reduced-motion (`mq.matches`, `ctx.reducedMotion`) and comfort mode (`ctx.comfort.on`, `ctx.comfort.subscribe`, `html.comfort` + `MutationObserver`) are honoured (`runtime/stages/council-700.view.mjs:159-180`, `runtime/stages/council-700.style.mjs:43-48`).
- **Accessibility & layout**:
  - `320-1440` layout wraps cleanly (`runtime/stages/council-700.style.mjs:5,17,28-29`, `overflow-wrap:anywhere`).
  - Light/dark contrast by CSS variable inspection: `--ink` on `--surface`/`--note` (`>12:1`), `--muted` on `--surface` (`9.07:1` light / `8.92:1` dark), `--on-accent` on `--accent` (`7.44:1` light / `8.46:1` dark), `button[data-idle=true]` (`--c7-muted` on `--c7-surface`: `9.07:1` light / `8.92:1` dark). No text inside `<svg>`.
  - Live-region announcements wired via `ctx.announce(msg)` (`runtime/stages/council-700.view.mjs:272,286,321`) to `runtime/ui/announce.mjs` (`role="status" aria-live="polite"`).

### Findings
1. **MINOR (Fidelity / Framing clarity)** — `content/scenes/council-700.scene.mjs:11,44-55` & `runtime/stages/council-700.view.mjs:204-215`:
   - `invite` asks the user to check ten items (`"編輯桌上有十項要逐項核查"`), and `renderReadout` labels rows `第1項`–`第10項` (`text.pointHeading`). Because `evidence.support` summarizes the narrative rather than enumerating 10 individual rules, `extras.points` slices narrative phrases into 10 rows. As a result, `第6項` displays `"存鹽首項"` / `"兩指抄食先問"` / `"鹽薑共宿首問"`, `第7項` displays `"金銀末項"`, and `第8項`–`第10項` recycle earlier phrases (`第10項` repeats `"存鹽首項、金銀末項"`). Although all snippets are literal substrings and `diffNote` warns `"不將三本強拼為十個逐字對應的現代規則"`, labeling `"存鹽首項"` as `第6項` is slightly confusing.
   - **Fix**: Label the ten rows as sequential walkthrough steps (e.g., `第N步` / `核查段落 N`) or clarify in `readoutNote` that the ten slots trace the registry summaries step-by-step rather than ten 1-to-1 numbered rules.
2. **MINOR (Interaction / Pointer drag robustness)** — `runtime/stages/council-700.view.mjs:340-360`:
   - Drag `pointermove`/`pointerup` listeners are attached only to `gx` and `art.svg`, not `window`. Line 340 catches `setPointerCapture` errors; if capture is unavailable (e.g. synthetic events) and the pointer is released outside `art.svg`, `endDrag` never runs and `dragging` remains `true`.
   - **Fix**: Attach `pointermove`/`pointerup`/`pointercancel` listeners to `win` during an active drag and remove them in `endDrag` and `dispose`.
3. **MINOR (Test coverage)** — `tests/v2/council-700/e2e.mjs`:
   - Unlike `vinaya-money`, `vinaya-ovada`, and `vinaya-parajika`, `council-700/e2e.mjs` has no `dark-theme` / theme-contrast test group.
   - **Fix**: Add a `dark-theme` contrast check (including `button[data-idle="true"]` and `.council700-always`) in `tests/v2/council-700/e2e.mjs`.
4. **MINOR (Test harness contract)** — `tests/v2/council-700/harness/harness.mjs:23`:
   - Passes `comfort: html.classList.contains("comfort")` (a bare boolean) instead of an object `{ on: ... }` as required by the lifecycle contract (`runtime/core/comfort.mjs:28-36`, `runtime/core/lifecycle.mjs:92`).
   - **Fix**: Pass a `{ get on() { return html.classList.contains("comfort"); }, ... }` object in `harness.mjs`.

---

## 2. `vinaya-money` (金銀戒條)

### Registry baseline checked
- `scripts/data/claims-registry.mjs:3574-3592` (`C11-008-R9-01`, `scopeStatus: "CORE"`): `witnessIds` = `["E11-MONEY-pali", "E11-MONEY-dharm", "E11-MONEY-mahi", "E11-MONEY-sarva", "E11-MONEY-maha", "E11-MONEY-mula"]`.
- `scripts/data/evidence-registry.mjs:7594-7742` (`E11-MONEY-*`).
- `scripts/data/parallel-alignments.mjs:1-1310`: no alignment rows for `C11-008-R9-01`.

### What was verified clean
- **Fidelity**:
  - `content/scenes/vinaya-money.scene.mjs:30-40` (`quotes`, `claimQuotes`), `:47-54` (`extras.witnessLabels`), `:58-65` (`extras.witnessCards`), `:26` (`closing.differences`), `:28` (`closing.limits`) match the registry verbatim.
  - `s/vinaya-money.html:40,42,44,54-61,67-96` matches `claim.statement`, `claim.story`, `claim.differences`, `claim.limitations`, and all 6 witness records verbatim.
  - Per-tradition blocks remain separate (one case on table at a time; 6 separate witness blocks in readout); no merged procedures; no added Buddha speech/dialogue/attainment; `現代改編／示意` and `示意模型` labels present; `closing.limits` matches page content.
- **Interaction**:
  - One verb (`放` / `PLACE`, `runtime/stages/vinaya-money.mjs:13,40-46`) works by pointer drag onto `art.slot` (`runtime/stages/vinaya-money.view.mjs:279-379`), clicking SVG tray slips (`:378`), click/touch-tap on `<button data-act="place">`, and keyboard `Tab`/`Enter`/`Space`.
  - `RESET` keeps history (`runtime/core/store.mjs:43-44`); `READ_OPEN` / `SOURCE_VIEW` never mutate `state.game`; no score/badge/timer/ranking; focus moves to `closeHead` on completion (`runtime/stages/vinaya-money.view.mjs:264`) and `caseButtons[CASES[0]]` on `again` (`:384`), never lost to `body`.
- **Accessibility & layout**:
  - `320-1440` no horizontal scroll (`clearDragVisual` at `runtime/stages/vinaya-money.view.mjs:298-302` prevents snap-back transition overflow).
  - Light/dark contrast by CSS inspection: `--ink` on `--surface`/`--note` (`>12:1`), `--on-accent` on `--accent` (`7.44:1` light / `8.46:1` dark), `.vinaya-money-note` and `blockquote cite` (`opacity: 0.85` on `--ink` over `--surface`/`--note`: `>8.3:1` in both themes). No text inside `<svg>`.
  - Note: SVG tray slips (`runtime/stages/vinaya-money.view.mjs:50-59`) are small (`16` SVG units tall) inside `role="img"`, but are purely a pointer shortcut alongside full `>=48px` (`>=56px` comfort) `<button>` controls.
  - Live-region announcements via `ctx.announce(msg)` (`runtime/stages/vinaya-money.view.mjs:259,271,320`).

### Findings
1. **MINOR (Fidelity / Citation UI duplication)** — `runtime/stages/vinaya-money.view.mjs:26-29,124,156`:
   - `sourceCaption(q)` already returns `${text.citeEvidence(...)}｜${text.witnessSource(extras.witnessLabels[q.witness])}` (line 29), and lines 124 (`tableBlocks`) and 156 (`witnessBlocks`) append `｜${text.witnessSource(extras.witnessLabels[wid])}` a second time, printing `｜證據登錄：<title>` twice in every `<cite>`.
   - **Fix**: Replace lines 124 and 156 with `el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))`.
2. **MINOR (Interaction / Comfort contract gap)** — `runtime/stages/vinaya-money.view.mjs:194-201` & `runtime/stages/vinaya-money.style.mjs:43-46`:
   - `calm()` checks only `ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches)`, ignoring `ctx.comfort.on` and `ctx.comfort.subscribe`. Style rules target only `html.comfort` (not `[data-comfort="1"]`). Under `runtime/boot.mjs` (`runtime/core/comfort.mjs`), `html.comfort` is toggled synchronously so it works in full pages, but an isolated mount passing `ctx.comfort = { on: true }` without `html.comfort` will not enter comfort/calm mode.
   - **Fix**: Read `ctx.comfort.on`, subscribe to `ctx.comfort.subscribe(applyCalm)`, set `data-comfort`, and mirror `html.comfort` CSS rules onto `.vinaya-money[data-comfort="1"]`.
3. **MINOR (Test harness contract)** — `tests/v2/vinaya-money/harness/harness.mjs:23`:
   - Passes `comfort: html.classList.contains("comfort")` (bare boolean) instead of `{ on: boolean }`.
   - **Fix**: Pass `{ get on() { return html.classList.contains("comfort"); } }`.

---

## 3. `vinaya-ovada` (半月教誡，請求與接受)

### Registry baseline checked
- `scripts/data/claims-registry.mjs:4454-4472` (`C11-016-R9-01`, `scopeStatus: "CORE"`): `witnessIds` = `["E51-PALI", "E51-DHARM", "E51-MAHI", "E51-SARVA", "E51-MAHA", "E51-MULA"]`.
- `scripts/data/evidence-registry.mjs:10419-10561` (`E51-*`).
- `scripts/data/parallel-alignments.mjs:1-1310`: no alignment rows for `C11-016-R9-01`.

### What was verified clean
- **Fidelity**:
  - `content/scenes/vinaya-ovada.scene.mjs:23-45` (`cards.request` 6 witnesses, `cards.acceptance` only `E51-DHARM` and `E51-SARVA`), `:58-68` (`quotes`, `claimQuotes`), `:75-87` (`extras.witnessLabels`, `extras.apparatus.differences`), `:56` (`closing.limits`) all match registry fields verbatim.
  - Request and acceptance are never merged (separate cards, slots, reducer guard `if (card !== into) return game` at `runtime/stages/vinaya-ovada.mjs:44`, separate readout blocks, explicit `acceptanceNote`); traditions without `"受"` wording are not given invented acceptance lines; `現代改編／示意` and `雙格示意` labels present; `s/vinaya-ovada.html` matches registry verbatim.
- **Interaction**:
  - One verb (`分` / `SEPARATE`, `runtime/stages/vinaya-ovada.mjs:18,40-48`) works via pointer drag onto `slotBtn` (`runtime/stages/vinaya-ovada.view.mjs:231-324`), click/touch-tap on card buttons, and keyboard `Tab`/`Enter`/`Space`; cross-slot drags are rejected as no-ops with `CROSS` caption/announcement.
  - `RESET` keeps history; `READ_OPEN` / `SOURCE_VIEW` never mutate `state.game`; no score/badge/timer/ranking; focus moves to `closeHead` on completion (`runtime/stages/vinaya-ovada.view.mjs:212`) and `first.cardBtn` on `again` (`:330`), never lost to `body`.
  - Reduced-motion and comfort mode (`ctx.comfort.on`, `ctx.comfort.subscribe`, `html.comfort`, `data-comfort="1"`, `MutationObserver`) are all honoured (`runtime/stages/vinaya-ovada.view.mjs:132-147`, `runtime/stages/vinaya-ovada.style.mjs:52-61`).
- **Layout & Live Region**:
  - `320-1440` no horizontal scroll (`grid-template-columns: 1fr 1fr`, `min-width: 0`, `overflow-wrap: anywhere`, `@media (max-width:560px)` compact padding); comfort-mode selectors (`(0,3,1)` / `(0,3,0)`) outrank `@media (max-width:560px)` (`(0,2,0)`).
  - Live-region announcements wired via `ctx.announce(msg)` (`runtime/stages/vinaya-ovada.view.mjs:207,222,274,322`).

### Findings
1. **BLOCKER (Accessibility / Contrast `< 4.5:1` in BOTH themes)** — `runtime/stages/vinaya-ovada.view.mjs:84-86` & `runtime/stages/vinaya-ovada.style.mjs:40,46`:
   - `slotBtn` (`class="vinaya-ovada-slot"`) contains `<span class="vinaya-ovada-note">把對應的卡拖到這裡放開，或按卡片鈕</span>` (`view.mjs:86`).
   - When placed, `slotBtn` gets `aria-pressed="true"`, which sets `background: var(--vo-accent); color: var(--vo-on-accent)` (`style.mjs:40`).
   - However, `style.mjs:46` sets `.vinaya-ovada .vinaya-ovada-note { font-size: .875em; color: var(--vo-muted) }`, overriding `var(--vo-on-accent)` inside the pressed slot button:
     - **Light theme**: `--muted` (`#54463a`, $L \approx 0.0658$) on `--accent` (`#7a4a1c`, $L \approx 0.0912$) = **1.22:1** (fails `>= 4.5:1`).
     - **Dark theme**: `--muted` (`#cdbfa9`, $L \approx 0.5310$) on `--accent` (`#e0a867`, $L \approx 0.4484$) = **1.17:1** (fails `>= 4.5:1`).
   - `tests/v2/vinaya-ovada/e2e.mjs:313,435` missed this because its contrast selector list checked `.vinaya-ovada-slotlabel` instead of `.vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note`.
   - **Fix**: Add `.vinaya-ovada .vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note{color:var(--vo-on-accent)}` in `runtime/stages/vinaya-ovada.style.mjs`, and add `.vinaya-ovada-slot[aria-pressed="true"] .vinaya-ovada-note` to the light/dark contrast assertions in `tests/v2/vinaya-ovada/e2e.mjs`.
2. **MINOR (Interaction / WebKit drag edge case)** — `runtime/stages/vinaya-ovada.view.mjs:317`:
   - `lostpointercapture` calls `endDrag(ev, true)` unconditionally without checking `if (ev.buttons) return;` (unlike `runtime/stages/vinaya-money.view.mjs:374`). On engines (e.g. WebKit) that fire `lostpointercapture` mid-drag while a button is still pressed, this cancels the live drag early.
   - **Fix**: Guard line 317 with `if (ev.buttons) return;`.
3. **MINOR (Test harness contract)** — `tests/v2/vinaya-ovada/harness/harness.mjs:23`:
   - Passes `comfort: html.classList.contains("comfort")` (bare boolean) instead of `{ on: boolean }`.
   - **Fix**: Pass `{ get on() { return html.classList.contains("comfort"); } }`.

---

## 4. `vinaya-parajika` (四重戒的對讀桌)

### Registry baseline checked
- `scripts/data/claims-registry.mjs:3445-3464` (`C11-006-R9-01`, `scopeStatus: "CORE"`): `witnessIds` = `["E11-PM-pali", "E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha", "E11-PM-mula"]`.
- `scripts/data/evidence-registry.mjs:6927-7142` (`E11-PM-*`).
- `scripts/data/parallel-alignments.mjs:1-1310`: no alignment rows for `C11-006-R9-01`.

### What was verified clean
- **Fidelity**:
  - `content/scenes/vinaya-parajika.scene.mjs:18-82` (`cards`: 7 books x 4 rule snippets), `:84-89` (`sharedRows`: 4 snippets from `claim.story`), `:102-115` (`quotes`, `claimQuotes`), `:100` (`closing.limits`), and `:122-130` (`extras.witnessLabels`) all match their named registry fields verbatim.
  - Shared rows (`sharedList`) and current book rows (`ruleList`) are rendered separately with distinct `<cite>` captions (`runtime/stages/vinaya-parajika.view.mjs:148-164`); the two Mahīśāsaka recensions (`E11-PM-mahi-a`, `E11-PM-mahi-b`) stay separate; fourth-rule `除增上慢` exclusion preserved; `現代改編／示意` and `示意模型` labels present; `s/vinaya-parajika.html` matches registry verbatim.
- **Interaction**:
  - One verb (`放` / `LAY`, `runtime/stages/vinaya-parajika.mjs:22,53-59`) works via pointer drag onto `boardBtn` (`runtime/stages/vinaya-parajika.view.mjs:232-306`), click/touch-tap on `<button data-act="lay">`, and keyboard `Tab`/`Enter`/`Space`.
  - `RESET` keeps history; `READ_OPEN` / `SOURCE_VIEW` never mutate `state.game`; no score/badge/timer/ranking; focus moves to `closeHead` on completion (`runtime/stages/vinaya-parajika.view.mjs:219`) and `first.tokenBtn` on `again` (`:317`), never lost to `body`.
- **Accessibility & layout**:
  - `320-1440` no horizontal scroll (`grid-template-columns: 1fr 1fr`, `min-width: 0`, `overflow-wrap: anywhere`, `@media (max-width:560px)` sizing).
  - Light/dark contrast by CSS inspection: `tokenlabel` and `tokenstate` inherit `var(--vp-on-accent)` when `aria-pressed="true"` (`7.44:1` light / `8.46:1` dark); `boardsub` inherits `var(--vp-ink)` even when `.is-over` sets `var(--vp-note)` background (`12.4:1` light / `11.5:1` dark); `--vp-muted` on `--vp-surface`/`--vp-note` (`7.14:1`–`9.07:1` light / `7.87:1`–`8.92:1` dark). Card SVGs are `aria-hidden="true"` with no text.
  - Live-region announcements wired via `ctx.announce(msg)` (`runtime/stages/vinaya-parajika.view.mjs:214,226,264,310`).

### Findings
1. **MINOR (Interaction / Comfort contract gap)** — `runtime/stages/vinaya-parajika.view.mjs:120-127` & `runtime/stages/vinaya-parajika.style.mjs:60-63`:
   - `calm()` checks only `ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches)`, ignoring `ctx.comfort.on` and `ctx.comfort.subscribe`, and CSS uses only `html.comfort` (not `[data-comfort="1"]`). Works under `runtime/boot.mjs` via `html.comfort`, but would not activate if `ctx.comfort = { on: true }` were passed without `html.comfort`.
   - **Fix**: Read `ctx.comfort.on`, subscribe to `ctx.comfort.subscribe(applyCalm)`, set `data-comfort`, and mirror `html.comfort` rules onto `.vinaya-parajika[data-comfort="1"]`.
2. **MINOR (Interaction / WebKit drag edge case)** — `runtime/stages/vinaya-parajika.view.mjs:305`:
   - `lostpointercapture` calls `endDrag(ev, true)` without checking `if (ev.buttons) return;`, which can cancel drag prematurely if `lostpointercapture` fires mid-press.
   - **Fix**: Guard line 305 with `if (ev.buttons) return;`.
3. **MINOR (Test harness contract)** — `tests/v2/vinaya-parajika/harness/harness.mjs:23`:
   - Passes `comfort: html.classList.contains("comfort")` (bare boolean) instead of `{ on: boolean }`.
   - **Fix**: Pass `{ get on() { return html.classList.contains("comfort"); } }`.

---

## Checks Status (`NOT_RUN`)
- `node --test tests/v2/council-700/*.test.mjs`, `tests/v2/vinaya-money/*.test.mjs`, `tests/v2/vinaya-ovada/*.test.mjs`, `tests/v2/vinaya-parajika/*.test.mjs`: **NOT_RUN** (shell disabled by policy).
- `node tests/v2/run.mjs` and Playwright `tests/v2/*/e2e.mjs`: **NOT_RUN** (shell disabled by policy).
- Human, real-device, screen-reader, and audio checks: **NOT_RUN**.
