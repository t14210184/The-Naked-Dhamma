# Independent Content-Fidelity & Interaction-Quality Audit (07b)

- **Repository**: `t14210184/The-Naked-Dhamma`
- **Issue / Task**: `#60` — `r11-agy-audit-20261210-07b3` (Slot `a`)
- **Verified Base SHA**: `ce0c5f3080b4591a97537ff095ba48bdaa50e754`
- **Scenes Audited**: `vinaya-quorum`, `vinaya-retreat`, `vinaya-pavarana`, `vinaya-training`
- **Method**: Static source inspection across `content/scenes/*.scene.mjs`, `runtime/stages/*.{mjs,view.mjs,art.mjs,style.mjs}`, `runtime/ui/*`, `runtime/core/*`, `s/*.html`, `scripts/data/{claims-registry,evidence-registry,parallel-alignments}.mjs`, `tests/v2/run.mjs`, and `tests/v2/vinaya-*/*`.

> **Verification Status (`NOT_RUN`)**:
> Because shell commands, URL execution, MCP tools, and browser/runtime execution are disabled by task policy, all runtime checks are **NOT_RUN**:
> - Unit & runner checks (`tests/v2/run.mjs`, `tests/v2/vinaya-*/scene.test.mjs`, `reducer.test.mjs`): `NOT_RUN` (also note `tests/v2/vinaya-*/stage.test.mjs` and `tests/v2/vinaya-quorum/view.test.mjs` do not exist in the repository).
> - Playwright / headless browser E2E checks (`tests/v2/vinaya-*/e2e.mjs`), live rendered 320px–1440px scrollWidth checks, computed contrast checks, live reduced-motion/comfort checks: `NOT_RUN`.
> - Human, real-device, screen-reader, and audio checks: `NOT_RUN`.

---

## Executive Summary

- **BLOCKER**: 0
- **MAJOR**: 4 (1 cross-scene harness contract bug + 2 view `ctx.comfort.on` lifecycle omissions + 1 scene omitting `closing.differences` in interactive closing)
- **MINOR**: 10 (cross-scene `closing.limits` wording mismatch vs R11 props; static HTML `經文說的` heading mismatch; scene-specific interaction, SVG layout/capture, duplicate witness citation, and E2E test-coverage gaps)

No fabricated 佛說/世尊 speech, invented dialogue, attainment claims, merged tradition readings, or forbidden score/badge/timer/ranking mechanics were found in any of the four scenes.

---

## Findings Summary Table

| ID | Scene(s) | Severity | Category | File:Line Evidence | Summary |
|---|---|---|---|---|---|
| X-1 | All 4 (`quorum`, `retreat`, `pavarana`, `training`) | MAJOR | Interaction / Contract | `tests/v2/vinaya-*/harness/harness.mjs:23` vs `runtime/core/lifecycle.mjs:92` | Test harnesses pass `comfort` as a bare boolean instead of `{ on: boolean }`. |
| X-2 | `vinaya-quorum`, `vinaya-training` | MAJOR | Interaction / Comfort | `runtime/stages/vinaya-quorum.view.mjs:119`; `runtime/stages/vinaya-training.view.mjs:186`; `runtime/stages/vinaya-training.style.mjs:43-46` | Views ignore `ctx.comfort.on` / `ctx.comfort.subscribe`, checking only `html.comfort` class & `ctx.reducedMotion`; `vinaya-training.style.mjs` checks `html.comfort` without `[data-comfort="1"]`. |
| P-1 | `vinaya-pavarana` | MAJOR | Fidelity / Closing | `content/scenes/vinaya-pavarana.scene.mjs:21-25,75,77`; `runtime/stages/vinaya-pavarana.view.mjs:68-77`; `s/vinaya-pavarana.html:44` | Interactive closing omits `claim.differences` (from `C11-015-R9-01`, present in `s/vinaya-pavarana.html:44`); `saidHeading` is `"經文說的"` instead of `"登錄說的"`, and `saidNote` omits `"不是經文逐字"`. |
| X-3 | All 4 | MINOR | Fidelity (`closing.limits`) | `content/scenes/vinaya-quorum.scene.mjs:77`; `vinaya-retreat.scene.mjs:29`; `vinaya-pavarana.scene.mjs:24`; `vinaya-training.scene.mjs:70` | `closing.limits` copies `claim.limitations` verbatim, referencing legacy stage props (`人數桌`, `社區共學路線模型`, `圖書室`, `志工培訓模型`) rather than the R11 props rendered on page. |
| X-4 | All 4 | MINOR | Fidelity / Copy | `s/vinaya-{quorum,retreat,pavarana,training}.html:54` | Static HTML `#after` sections use `<h3>經文說的</h3>` while interactive views for `quorum`, `retreat`, and `training` use `"登錄說的"`. |
| Q-1 | `vinaya-quorum` | MINOR | Interaction / Live Region | `runtime/stages/vinaya-quorum.view.mjs:176` | `messageFor` checks `prev.seated > 0` instead of `triedCount(prev) > 0`; resetting after unseating all figures to `0` announces `startCaption` instead of `resetCaption`. |
| Q-2 | `vinaya-quorum` | MINOR | Interaction / Input & Tests | `runtime/stages/vinaya-quorum.view.mjs:259,283-287,298,305`; `tests/v2/vinaya-quorum/e2e.mjs:353` | `swallowClick` is not cleared when a drag ends off `seatBtn` without a subsequent click (potentially swallowing the next keyboard activation); `moveDrag` locks to `drag.kind`; `e2e.mjs` tests `#source-stub` only and omits `READ_OPEN` and `bAgain` focus-return checks. |
| R-1 | `vinaya-retreat` | MINOR | Fidelity / UI Copy | `runtime/stages/vinaya-retreat.view.mjs:31-34,165` | `sourceCaption(...)` already appends `｜證據登錄：${label}`, and line 165 appends `text.witnessSource(...)` again, duplicating `證據登錄：...` in every witness row `<cite>`. |
| R-2 | `vinaya-retreat` | MINOR | Interaction & A11y Test | `runtime/stages/vinaya-retreat.view.mjs:344,391,407-410`; `tests/v2/vinaya-retreat/e2e.mjs:706` | `swallowClick` is not reset on non-click completion or cleared in keyboard path; `e2e.mjs:706` excludes `<svg>` text from automated contrast checks. |
| P-2 | `vinaya-pavarana` | MINOR | Interaction / SVG & A11y | `runtime/stages/vinaya-pavarana.view.mjs:52,139,183,204-207,231-249`; `runtime/stages/vinaya-pavarana.art.mjs:14,18,203`; `tests/v2/vinaya-pavarana/e2e.mjs:277-279` | `bRetry` sets `aria-disabled="true"` when `front === null` yet keeps an active click handler for `nothingToRetry` (and misleadingly disables when earlier panels remain open after closing `front`); open shutters (`SHUTTER_OPEN_DY = -48`) clip 10 SVG units above row 0 and overlap row 0 from row 1 (inflating `art.slots[id].getBoundingClientRect()`); SVG token drag lacks `setPointerCapture` and mouse fallback; `e2e.mjs` omits `READ_OPEN`. |
| T-1 | `vinaya-training` | MINOR | Fidelity / UI Copy | `runtime/stages/vinaya-training.view.mjs:32-35,150` | Same duplicate `｜證據登錄：...｜證據登錄：...` string in witness `<cite>` rows as `vinaya-retreat`. |
| T-2 | `vinaya-training` | MINOR | Interaction / Drag & Comfort | `runtime/stages/vinaya-training.view.mjs:218,274,315,364,379` | Drag hit-tests `art.discs[stop]` (`274`) whereas click listens on `art.stations[id]` (`379`); `swallowClick` is set at `315,364` but `art.stations` click at `379` never checks/clears it (and keyboard activation can be swallowed); `art.marker` sets inline transform directly (`218`) without `data-t`. |

---

## Cross-Scene Findings

### X-1 [MAJOR] Test harnesses pass `comfort` as a bare boolean instead of `{ on: boolean }`
- **Evidence**:
  - `runtime/core/lifecycle.mjs:92`: `comfort: services.comfort || { on: false },`
  - `tests/v2/vinaya-quorum/harness/harness.mjs:23`: `comfort: html.classList.contains("comfort"),`
  - `tests/v2/vinaya-retreat/harness/harness.mjs:23`: `comfort: html.classList.contains("comfort"),`
  - `tests/v2/vinaya-pavarana/harness/harness.mjs:23`: `comfort: html.classList.contains("comfort"),`
  - `tests/v2/vinaya-training/harness/harness.mjs:23`: `comfort: html.classList.contains("comfort"),`
- **Impact**: Harnesses pass a bare boolean (`true`/`false`) instead of `{ on: boolean }` matching `lifecycle.mjs:92`. In scenes that read `ctx.comfort.on` (`vinaya-retreat.view.mjs:197-200`, `vinaya-pavarana.view.mjs:84-96`), `ctx.comfort.on` evaluates to `undefined` under the standalone test harness, forcing fallback to `html.classList.contains("comfort")` and failing to exercise the real lifecycle object contract.
- **Concrete Fix**: Update line 23 of all four `tests/v2/vinaya-*/harness/harness.mjs` files to pass `comfort: { on: html.classList.contains("comfort"), subscribe: () => () => {} }` (or wire to the actual comfort service in the harness).

### X-2 [MAJOR] `vinaya-quorum` and `vinaya-training` views ignore `ctx.comfort.on` / `ctx.comfort.subscribe`
- **Evidence**:
  - `runtime/stages/vinaya-quorum.view.mjs:119`: `calm()` checks `ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches)` and never reads `ctx.comfort?.on` or subscribes to `ctx.comfort?.subscribe`.
  - `runtime/stages/vinaya-training.view.mjs:186`: `calm()` checks `ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches)` and never reads `ctx.comfort?.on` or `ctx.comfort?.subscribe`.
  - `runtime/stages/vinaya-training.style.mjs:43-46`: Comfort CSS selectors only match `html.comfort`, not `[data-comfort="1"]`.
- **Contrast**: `vinaya-retreat.view.mjs:197-200,210` and `vinaya-pavarana.view.mjs:84-96` properly read `ctx.comfort.on` and subscribe to changes.
- **Concrete Fix**: Update `calm()` in `vinaya-quorum.view.mjs:119` and `vinaya-training.view.mjs:186` to check `Boolean(ctx.comfort && ctx.comfort.on)` alongside `html.classList.contains("comfort")`, subscribe to `ctx.comfort?.subscribe?.(...)` with cleanup on unmount, and support `[data-comfort="1"]` in `vinaya-training.style.mjs:43-46` if comfort CSS triggers via attribute or class.

### X-3 [MINOR] `closing.limits` copies `claim.limitations` verbatim and describes legacy props instead of the R11 props rendered on page
- **Evidence**:
  - `content/scenes/vinaya-quorum.scene.mjs:77` (`closing.limits === claim.limitations` in `scripts/data/claims-registry.mjs:3613-3647`): refers to `"人數桌"` and `"不計入席位為明示的虛構假設"`, whereas the interactive stage shows a mat and wooden figures (`墊子和人偶`).
  - `content/scenes/vinaya-retreat.scene.mjs:29` (`closing.limits === claim.limitations` in `scripts/data/claims-registry.mjs:4436-4453`): states `"下方為虛構社區共學路線模型，不是安居羯磨、教誡或罪責判定。"`, whereas the interactive stage shows a map with two open plots (`簡單地圖`).
  - `content/scenes/vinaya-pavarana.scene.mjs:24` (`closing.limits === claim.limitations` in `scripts/data/claims-registry.mjs:4352-4369`): states `"下方圖書室是明示虛構的查證練習"`, whereas the interactive stage shows a wooden wall with six shuttered panels (`木板牆上有六格面板`).
  - `content/scenes/vinaya-training.scene.mjs:70` (`closing.limits === claim.limitations` in `scripts/data/claims-registry.mjs:4474-4491`): states `"下方志工培訓模型純屬現代虛構，不是僧團儀式或授具資格判定。"`, whereas the interactive stage shows a wooden board, peg, and three discs (`木板與圓盤`).
- **Concrete Fix**: Keep the exact `claim.limitations` citation in the registry citation block or `source` drawer if tests require verbatim `claim.limitations`, and add a scene-accurate limitation sentence (or align `closing.limits` with `tests/v2/*/scene.test.mjs`) describing the actual R11 props (`墊子與人偶`, `地圖空地`, `木板牆六格面板`, `木板圓盤`) so the closing disclaimer matches what the user actually interacts with on the page. *(Note: do not loosen existing tests without explicit approval; check whether `scene.test.mjs` / `e2e.mjs` currently assert exact `=== claim.limitations` equality.)*

### X-4 [MINOR] Static fallback HTML uses `<h3>經文說的</h3>` instead of `登錄說的`
- **Evidence**:
  - `s/vinaya-quorum.html:54`, `s/vinaya-retreat.html:54`, `s/vinaya-pavarana.html:54`, `s/vinaya-training.html:54` all render `<h3>經文說的</h3>` in `#after`, whereas `vinaya-quorum.scene.mjs:142-144`, `vinaya-retreat.scene.mjs:99`, and `vinaya-training.scene.mjs:127` intentionally changed the runtime heading to `saidHeading: "登錄說的"` to avoid presenting project registry summaries as literal scripture text.
- **Concrete Fix**: Update `saidHeading` in `vinaya-pavarana.scene.mjs:75` and regenerate the `#after` heading in `s/vinaya-*.html:54` (via authorized build/HTML update outside this audit) to `"登錄說的"`.

---

## Scene 1: `vinaya-quorum` (`C11-010-R9-01`)

### Checked Files
- `content/scenes/vinaya-quorum.scene.mjs` (1–153)
- `runtime/stages/vinaya-quorum.mjs` (1–72), `vinaya-quorum.view.mjs` (1–331), `vinaya-quorum.style.mjs` (1–65)
- `assets/v2/vinaya-quorum/figures.svg` (1)
- `s/vinaya-quorum.html` (1–97)
- `scripts/data/claims-registry.mjs:3613-3647` (`C11-010-R9-01`), `scripts/data/evidence-registry.mjs:7894-8052` (`E11-QUORUM-{pali,dharm,mahi,maha,mula}`)
- `tests/v2/vinaya-quorum/{scene.test.mjs,reducer.test.mjs,e2e.mjs}`, `harness/harness.mjs`

### 1. Fidelity
- **Verified Clean**:
  - `sizes` (`four`, `five`, `ten`, `twenty`, `vinaya-quorum.scene.mjs:19-64`), `quotes`, and `claimQuotes` (`79-88`) are exact literal substrings of `C11-010-R9-01` and `E11-QUORUM-{pali,dharm,mahi,maha,mula}`.
  - `witnessLabels` (`95-101`) match each record's `evidence.title`.
  - Per-tradition quorum thresholds (`4`, `5`, `10`, `20`) and regional/act rules are kept distinct by tradition and act type, not merged or generalized to all traditions without witness backing.
  - `closing.differences` (`75`) matches `claim.differences`.
  - No invented Buddha speech, dialogue, or attainment claims.
  - Modern-adaptation / model framing (`現代改編／示意`, `示意模型`) and `saidHeading: "登錄說的"` (`142-144`) are present.
- **Findings**:
  - See **X-3** (`MINOR`): `closing.limits` (`77`) mentions `"人數桌"` and `"不計入席位為明示的虛構假設"` instead of the mat/figures on screen.
  - See **X-4** (`MINOR`): `s/vinaya-quorum.html:54` says `<h3>經文說的</h3>`.
  - *(Note: `draft: true` is not present in `vinaya-quorum.scene.mjs`, consistent with its existing `s/vinaya-quorum.html` build.)*

### 2. Interaction
- **Verified Clean**:
  - One verb (`seat`/`unseat` figures up to quorum stops) works via pointer drag, click/touch-tap on `seatBtn` and figures, and keyboard.
  - `RESET` in `runtime/core/store.mjs:43-44` appends `{ type: "RESET" }` and preserves `state.history`.
  - `READ_OPEN` / `SOURCE_VIEW` do not mutate game state.
  - No score, badge, timer, or ranking.
  - Focus moves cleanly to `closeHead` when closing reveals (`vinaya-quorum.view.mjs:217`) and `bAgain` returns focus to `seatBtn` (`311-314`).
- **Findings**:
  - **X-2** (`MAJOR`): `vinaya-quorum.view.mjs:119` does not read `ctx.comfort.on` or subscribe to `ctx.comfort.subscribe`.
  - **X-1** (`MAJOR`): `tests/v2/vinaya-quorum/harness/harness.mjs:23` passes `comfort` as a bare boolean.
  - **Q-1** (`MINOR`): `vinaya-quorum.view.mjs:176` (`messageFor`) checks `prev && prev.seated > 0 ? text.resetCaption : text.startCaption`. If a user seats figures (`tried` becomes non-zero), manually unseats back to `seated === 0`, and then clicks reset, `prev.seated > 0` is `false` and the live region announces `startCaption` instead of `resetCaption`. **Fix**: Check `triedCount(prev) > 0` (or `prev.tried.length > 0`) instead of `prev.seated > 0`.
  - **Q-2** (`MINOR`): `vinaya-quorum.view.mjs:259,283-287,298,305`: `swallowClick` is set on pointer drag, and if a drag releases off `seatBtn` (without triggering a `click` event on `seatBtn`), `swallowClick` remains `true` until the next `click`, which can swallow a subsequent keyboard `Enter`/`Space` activation (which synthesizes `click` without `pointerdown`). Also `moveDrag` (`283-287`) locks to `drag.kind`, and `e2e.mjs:353` tests `#source-stub` (`SOURCE_VIEW`) without dispatching `READ_OPEN` or verifying `bAgain` returns focus to `seatBtn`. **Fix**: Clear `swallowClick` on `pointercancel`, via microtask/timeout after `endDrag`, and inside `keydown` (`Enter`/`Space`), or handle `swallowClick` only within the same pointer gesture; add `e2e.mjs` assertions for `READ_OPEN` state invariance and `bAgain` focus restoration.

### 3. Accessibility & Layout
- **Verified Clean**:
  - Uses CSS theme variables from `runtime/ui/v2.css:2-3` (`--ink`/`--surface`/`--note`/`--bg` >= 11:1; `--muted` `#54463a` on `#fff` = 8.87:1 light, `#cdbfa9` on `#26201a` = 8.87:1 dark; `--on-accent` on `--accent` ~7.6:1 light, ~8.1:1 dark). `.vinaya-quorum-panel .vinaya-quorum-note` (`vinaya-quorum.style.mjs:52`) explicitly sets `color:var(--vq-ink)` on `paperBackground("var(--note,#f1e6cc)")` (`view.mjs:64`).
  - Avoids `aria-disabled` on idle buttons by using `data-idle` (`view.mjs:189-193`).
- **Runtime / Layout Verification**: `NOT_RUN` (live 320px–1440px scrollWidth and Playwright contrast suite could not be executed).

---

## Scene 2: `vinaya-retreat` (`C11-014-R9-01`)

### Checked Files
- `content/scenes/vinaya-retreat.scene.mjs` (1–109)
- `runtime/stages/vinaya-retreat.mjs` (1–55), `vinaya-retreat.view.mjs` (1–435), `vinaya-retreat.style.mjs` (1–54)
- `s/vinaya-retreat.html` (1–103)
- `scripts/data/claims-registry.mjs:4436-4453` (`C11-014-R9-01`), `scripts/data/evidence-registry.mjs:10275-10417` (`E49-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}`)
- `tests/v2/vinaya-retreat/{scene.test.mjs,reducer.test.mjs,e2e.mjs}`, `harness/harness.mjs`

### 1. Fidelity
- **Verified Clean**:
  - `quotes`, `claimQuotes` (`vinaya-retreat.scene.mjs:31-41`), `witnessLabels`, and `witnessCards` (`48-65`) are exact literal substrings/values of `C11-014-R9-01` and `E49-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}`.
  - Per-tradition boundary/distance rules (six witnesses) are kept separate, with `closing.differences === claim.differences` (`27`).
  - No invented Buddha speech, dialogue, or attainment claims.
  - Map labels carry explicit model markers (`"靠近的空地（示意）"`, `"離得遠的空地（示意）"`, `"比丘住處（示意）"`, `view.mjs:69,70,77`), and `saidHeading` is `"登錄說的"` (`scene.mjs:99`).
- **Findings**:
  - **R-1** (`MINOR`): `runtime/stages/vinaya-retreat.view.mjs:165` duplicates `"｜證據登錄：${label}"` in every witness card's `<cite>`. `sourceCaption` (`31-34`) already formats `｜證據登錄：${label}`, and line 165 appends `text.witnessSource(extras.witnessLabels[wid])` a second time, producing `"｜證據登錄：...｜證據登錄：..."`. **Fix**: Pass only the citation/snippet string or call `sourceCaption` once without appending `text.witnessSource(...)` twice.
  - See **X-3** (`MINOR`): `closing.limits` (`scene.mjs:29`) refers to `"下方為虛構社區共學路線模型"` rather than the map/plots on the page.
  - See **X-4** (`MINOR`): `s/vinaya-retreat.html:54` says `<h3>經文說的</h3>`.

### 2. Interaction
- **Verified Clean**:
  - Plot placement / comparison works by pointer drag, click/tap on zones (`view.mjs:407-410`), and keyboard controls.
  - `RESET` keeps history (`runtime/core/store.mjs:43-44`); `READ_OPEN` / `SOURCE_VIEW` do not alter game state; no score, badge, timer, or ranking.
  - Supports `ctx.comfort.on` + `.subscribe` AND `html.comfort` (`view.mjs:197-200,210`).
- **Findings**:
  - **X-1** (`MAJOR`): `tests/v2/vinaya-retreat/harness/harness.mjs:23` passes `comfort` as a bare boolean.
  - **R-2** (`MINOR`): `vinaya-retreat.view.mjs:344,391,408`: `swallowClick = true` set in `endDrag` is only cleared on `click` (`408`), so a drag release that does not trigger `click` on `art.zones[place]` leaves `swallowClick = true` and can swallow a subsequent keyboard activation. **Fix**: Clear `swallowClick` in a short post-pointerup reset and on keyboard activation (`Enter`/`Space`), rather than letting `swallowClick` persist indefinitely across interaction modalities.

### 3. Accessibility & Layout
- **Verified Clean**:
  - CSS palette (`--vr-muted` on `--vr-surface` at `vinaya-retreat.style.mjs:29`, `--vr-ink` on `--vr-surface`/`--vr-note`) inherits from `v2.css` (>= 4.5:1 in both themes).
  - Static contrast computation on SVG labels: `#3a2a1c` (`view.mjs:37`, `style.mjs:22`) over the ground `#cfa354` (`shade(palette.ochre, 0.18)`) is ~5.90:1; near the top moss strip (`y=0..26`, `view.mjs:52-53`) the label sits at `y=36` (`view.mjs:77`) with ~4.58:1 against the blended strip and >= 5.9:1 on the ground below.
- **Findings**:
  - **R-2 (test gap)** (`MINOR`): `tests/v2/vinaya-retreat/e2e.mjs:706` skips `<svg>` elements in `checkContrast()`. **Fix**: Include `<svg> text` elements against their painted background fills in `e2e.mjs` contrast checks, and ensure `y=36` SVG labels remain clear of the `y=0..26` top band across responsive scaling (or lighten the ground fill slightly to increase margin above 4.5:1).
- **Runtime / Layout Verification**: `NOT_RUN`.

---

## Scene 3: `vinaya-pavarana` (`C11-015-R9-01`)

### Checked Files
- `content/scenes/vinaya-pavarana.scene.mjs` (1–81)
- `runtime/stages/vinaya-pavarana.mjs` (1–64), `vinaya-pavarana.view.mjs` (1–267), `vinaya-pavarana.art.mjs` (1–236), `vinaya-pavarana.style.mjs` (1–47)
- `s/vinaya-pavarana.html` (1–102)
- `scripts/data/claims-registry.mjs:4352-4369` (`C11-015-R9-01`), `scripts/data/evidence-registry.mjs:10019-10161` (`E50-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}`)
- `tests/v2/vinaya-pavarana/{scene.test.mjs,reducer.test.mjs,e2e.mjs}`, `harness/harness.mjs`

### 1. Fidelity
- **Verified Clean**:
  - Six panel `quotes` (`vinaya-pavarana.scene.mjs:26-33`) and `witnessLabels` (`40-47`) are literal substrings/titles from `E50-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}` and `C11-015-R9-01`.
  - Per-tradition pavāraṇā procedures (timing/scope/order across six traditions) are separated into six distinct shuttered panels.
  - No invented Buddha speech, dialogue, or attainment claims.
  - Uses explicit `分格示意` / model framing.
- **Findings**:
  - **P-1** (`MAJOR`): Interactive closing (`content/scenes/vinaya-pavarana.scene.mjs:21-25` and `runtime/stages/vinaya-pavarana.view.mjs:68-77`) completely omits `claim.differences` (`closing` has only `saw` and `limits`, whereas `s/vinaya-pavarana.html:44` includes `claim.differences` from `C11-015-R9-01`, and the other three scenes all include `closing.differences`). In addition, `vinaya-pavarana.scene.mjs:75` sets `saidHeading: "經文說的"` instead of `"登錄說的"`, and line `77` (`saidNote`) states `"以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。"` without explicitly clarifying `"不是經文逐字"`. **Fix**: Add `closing.differences = citeClaim(claim, "differences")` to `vinaya-pavarana.scene.mjs` and render it in `vinaya-pavarana.view.mjs:68-77`; update `saidHeading` (`75`) to `"登錄說的"` and add `不是經文逐字` to `saidNote` (`77`).
  - See **X-3** (`MINOR`): `closing.limits` (`24`) refers to `"下方圖書室"` instead of the six shuttered wall panels.
  - See **X-4** (`MINOR`): `s/vinaya-pavarana.html:54` says `<h3>經文說的</h3>`.

### 2. Interaction
- **Verified Clean**:
  - Inspection of panels works via token drag/placement, click/tap, and keyboard controls.
  - `RESET` preserves history; `SOURCE_VIEW` leaves state unchanged; no score, badge, timer, or ranking.
  - Reads `ctx.comfort.on` and subscribes to `ctx.comfort.subscribe` (`view.mjs:84-96`).
- **Findings**:
  - **X-1** (`MAJOR`): `tests/v2/vinaya-pavarana/harness/harness.mjs:23` passes `comfort` as a bare boolean.
  - **P-2** (`MINOR`):
    1. **Disabled semantics & `RETRY` confusion (`view.mjs:52,139,183`, `style.mjs:25`)**: `bRetry` sets `aria-disabled="true"` when `game.front === null` (styling `cursor: not-allowed` with `--s-muted`), yet line `183` attaches `onNode(bRetry, "click", ...)` expecting clicks on the `aria-disabled` button to announce `nothingToRetry` (`"現在沒有打開的這一格"`). Meanwhile, `runtime/core/input.mjs:10-13` blocks button activation if `aria-disabled="true"`. Furthermore, if multiple panels are opened and `RETRY` closes `front`, `front` becomes `null` while earlier panels stay open, causing `aria-disabled="true"` and `"現在沒有打開的這一格"` even though panels remain open. **Fix**: Either replace `aria-disabled="true"` with `data-idle="true"` (matching `vinaya-quorum` and `vinaya-retreat`) so `input.mjs` and assistive tech agree it is still actionable to give feedback, or use a real disabled state with a clear label and track open panels cleanly so `front` / previous open panel state is accurate.
    2. **SVG shutter clipping & hit-box inflation (`art.mjs:14,18,203`, `view.mjs:204-207`)**: With `PANEL_YS = [36, 104]`, `PANEL_H = 56`, and `SHUTTER_OPEN_DY = -48`, opening row-0 shutters moves them to `y = 38 - 48 = -10..42` (clipping 10 SVG units above `viewBox="0 0 320 240"`), and opening row-1 shutters moves them to `y = 106 - 48 = 58..110` (overlapping row-0 panels at `y = 36..92`). Because `view.mjs:204-207` hit-tests `art.slots[id].getBoundingClientRect()` and the lifted shutter sits inside each slot group, an open row-1 slot's bounding box expands upward into row 0 and can intercept drops intended for row 0. **Fix**: Reduce `SHUTTER_OPEN_DY` or hinge/fold shutters within each panel's own bounds (or separate the shutter outside the drop hit-target rect and hit-test the static panel rect instead of the animated group bounding box).
    3. **Pointer capture / mouse fallback & missing `READ_OPEN` E2E (`view.mjs:231-249`, `e2e.mjs:277-279`)**: Token drag uses `pointer*` events only without `setPointerCapture` or mouse event fallback; `e2e.mjs:277-279` clicks `#source-stub` (`SOURCE_VIEW`) without dispatching `READ_OPEN`. **Fix**: Call `setPointerCapture` on `pointerdown` (with `try/catch` and `pointercancel` cleanup) plus mouse fallback if needed, and add a `READ_OPEN` invariance assertion to `e2e.mjs`.

### 3. Accessibility & Layout
- **Verified Clean**:
  - `vinaya-pavarana.style.mjs:25` sets `button[aria-disabled=true]{color:var(--s-muted);border-color:var(--s-line);cursor:not-allowed}`, using `--muted` (`#54463a` on `#fff` = 8.87:1 light, `#cdbfa9` on `#26201a` = 8.87:1 dark >= 4.5:1).
- **Runtime / Layout Verification**: `NOT_RUN`.

---

## Scene 4: `vinaya-training` (`C11-017-R9-01`)

### Checked Files
- `content/scenes/vinaya-training.scene.mjs` (1–138)
- `runtime/stages/vinaya-training.mjs` (1–61), `vinaya-training.view.mjs` (1–403), `vinaya-training.style.mjs` (1–47)
- `s/vinaya-training.html` (1–104)
- `scripts/data/claims-registry.mjs:4474-4491` (`C11-017-R9-01`), `scripts/data/evidence-registry.mjs:10562-10706` (`E52-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}`)
- `tests/v2/vinaya-training/{scene.test.mjs,reducer.test.mjs,e2e.mjs}`, `harness/harness.mjs`

### 1. Fidelity
- **Verified Clean**:
  - Every `claimSnippet` and `witness` snippet across the three `stops` (`elapsed`, `learned`, `ordained`, `vinaya-training.scene.mjs:20-57`), plus `quotes` and `claimQuotes` (`72-83`) and `witnessLabels` (`90-97`), are exact literal substrings/titles of `C11-017-R9-01` and `E52-{PALI,DHARM,MAHI,SARVA,MAHA,MULA}`.
  - Per-tradition differences across the six Vinayas (age/years/training conditions) are kept strictly separated; `closing.differences === claim.differences` (`68`).
  - No invented Buddha speech, dialogue, or attainment claims.
  - Model framing and `saidHeading: "登錄說的"` (`127`) are present.
- **Findings**:
  - **T-1** (`MINOR`): `runtime/stages/vinaya-training.view.mjs:150` duplicates `"｜證據登錄：${label}"` in every witness row `<cite>` for the same reason as `vinaya-retreat` (`sourceCaption` at `32-35` already appends `｜證據登錄：${label}`, then line `150` appends `text.witnessSource(...)` again). **Fix**: Avoid calling/appending `witnessSource` a second time on top of `sourceCaption`.
  - See **X-3** (`MINOR`): `closing.limits` (`70`) mentions `"下方志工培訓模型純屬現代虛構"` instead of the wooden board/peg/three discs shown on the page.
  - See **X-4** (`MINOR`): `s/vinaya-training.html:54` says `<h3>經文說的</h3>`.

### 2. Interaction
- **Verified Clean**:
  - Placing discs onto stops works via drag, click/tap on stations, and keyboard controls.
  - `RESET` preserves `state.history` (`runtime/core/store.mjs:43-44`); `READ_OPEN` / `SOURCE_VIEW` do not alter game state; no score, badge, timer, or ranking.
- **Findings**:
  - **X-2** (`MAJOR`): `vinaya-training.view.mjs:186` ignores `ctx.comfort.on` / `ctx.comfort.subscribe`, checking only `ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches)`; `vinaya-training.style.mjs:43-46` only checks `html.comfort` without `[data-comfort="1"]`.
  - **X-1** (`MAJOR`): `tests/v2/vinaya-training/harness/harness.mjs:23` passes `comfort` as a bare boolean.
  - **T-2** (`MINOR`):
    1. **Drag vs click hit-target mismatch (`view.mjs:274` vs `379`)**: Drag drop hit-testing at `274` checks `art.discs[stop]` only, while click handling at `379` listens on `art.stations[id]` (which includes the wider outer station ring). Thus dropping a disc slightly outside the disc center onto the station ring fails even though clicking the same ring succeeds. **Fix**: Hit-test `art.stations[stop]` (consistent with the station click target).
    2. **`swallowClick` inconsistency (`view.mjs:315,364,379`)**: `swallowClick` is set at `315,364`, yet `art.stations[id]` click listener (`379`) never checks or clears `swallowClick`, whereas another click handler can still have a stale `swallowClick = true` swallow a keyboard `Enter`/`Space` activation if a prior drag ended without hitting that button. **Fix**: Unify click suppression cleanly inside the drag gesture end / pointerup lifecycle and reset it before keyboard activations.
    3. **Marker transform without `data-t` (`view.mjs:218`)**: `art.marker.style.transform` is assigned directly at line `218` without updating `data-t` alongside it (unlike managed SVG position helpers elsewhere). **Fix**: Use the shared transform/position helper or keep `data-t` synchronized for reduced-motion/comfort and test inspection.

### 3. Accessibility & Layout
- **Verified Clean**:
  - `.vinaya-training-note` (`vinaya-training.style.mjs:29`) inherits foreground color (`color:inherit`) over surface/note backgrounds, preserving theme contrast from `runtime/ui/v2.css:2-3` (>= 4.5:1 in both themes).
  - `tests/v2/vinaya-training/e2e.mjs:700-774` contains `checkContrast()` at 320px and 1440px viewports.
- **Runtime / Layout Verification**: `NOT_RUN`.
