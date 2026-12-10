# Independent Content-Fidelity and Interaction Audit (Batch 15)

- **Task ID**: `r11-agy-audit-20261210-05b` (Slot `a`)
- **Base SHA**: `26eca8d4b261aa59cb9d1763c3691951d34e154c`
- **Scope**: Read-only static code & registry audit of `three-merits`, `vaccha`, `vinaya-uposatha`, `vinaya-sima`, `council-500`, `four-truths`.
- **Registries verified against (read-only)**: `scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`.

## Execution & Verification Status (`NOT_RUN`)

Per policy, shell commands, URL execution, MCP tools, and browser/device runs were disabled during this audit. The following checks are **NOT_RUN**:
- Unit & integration test suites (`tests/v2/<scene>/*.test.mjs`, `tests/v2/run.mjs`): **NOT_RUN**
- Live browser layout verification at `320px`, `390px`, and `1440px` widths (horizontal overflow, hit-target boxes, focus scroll): **NOT_RUN**
- Computed contrast measurement in light and dark themes: **NOT_RUN** (assessed by static inspection of CSS tokens and opacity rules)
- Real keyboard navigation, pointer/touch drag interaction, screen-reader announcement, Web Audio playback, and human/device checks: **NOT_RUN**

---

## Summary Table

| Scene | Claim ID | Witnesses | Verdict | Key Findings |
| --- | --- | --- | --- | --- |
| `three-merits` | `C00-021-R9-01` | `E00-THREE-AN836`, `E00-THREE-DA9` | **MINOR** | Content fidelity PASS; 3-column `.merits-cards` grid at 320px in 28px comfort mode squeezes card content width to ~51.4px, forcing character-by-character wrapping. |
| `vaccha` | `C20-003-R9-01` | `E64-MN73`, `E64-SA964` | **PASS** | All 6 question headers and 12 witness answers match `dialogueHeaders` and `segmentReadings` verbatim; interaction, dark theme, comfort mode, and no-JS HTML are consistent. |
| `vinaya-uposatha` | `C11-009-R9-01` | `E11-UP-pali`, `E11-UP-dharm`, `E11-UP-mahi-a`, `E11-UP-sarva`, `E11-UP-maha`, `E11-UP-mula` | **MINOR** | Per-tradition numbers/rules stay witness-bound; `claimQuotes[1]` omits the `"巴利律及四分律另明說："` attribution prefix from `story` when rendered standalone. |
| `vinaya-sima` | `C11-011-R9-01` | `E11-SIMA-pali`, `E11-SIMA-dharm`, `E11-SIMA-mahi`, `E11-SIMA-sarva`, `E11-SIMA-maha`, `E11-SIMA-mula` | **MINOR** | Per-tradition boundary limits/river rules stay witness-bound; `vinaya-sima.view.mjs:149` duplicates `｜證據登錄：...` in every witness readout citation. |
| `council-500` | `C10-003-R9-01` | `E56-KD21`, `E56-T1428-FIRST`, `E56-T1421-FIRST` | **MINOR** | Content fidelity and per-tradition dissent counts PASS; `bRetry` (and `bTurn`) use `aria-disabled="true"` despite remaining operable for feedback, and `opacity:.55` dims light-theme contrast below 4.5:1. |
| `four-truths` | `C11-002-R9-01` | `E17-SN5611`, `E17-SA379` | **MINOR** | Quote/task texts match verbatim; `bRetry` uses `aria-disabled="true"` with `opacity:.55` (light-theme contrast < 4.5:1), `quoteNote`/`saidNote` say `"原句"` rather than `"摘要"`, and off-target drag gives no caption. |

---

## 1. `three-merits` (`三種福業事`) — **MINOR**

### Files Inspected
- `content/scenes/three-merits.scene.mjs`
- `runtime/stages/three-merits.mjs`
- `runtime/stages/three-merits.view.mjs`
- `runtime/stages/three-merits.style.mjs`
- `s/three-merits.html`

### A. Content Fidelity — PASS
- **Registry alignment**: `claim: "C00-021-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E00-THREE-AN836", "E00-THREE-DA9"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:3922-3952`).
- **Card snippets** (`content/scenes/three-merits.scene.mjs:23-45`):
  - `giving`: `"三種福業事，布施所成、戒所成"` is a literal substring of `E00-THREE-AN836.support` (`"三種福業事，布施所成、戒所成、修習所成。"`, `scripts/data/evidence-registry.mjs:8693`); `"三福業：施業、平等業"` is a literal substring of `E00-THREE-DA9.support` (`"三福業：施業、平等業、思惟業；並列位置與巴利眾集經清單相應。"`, `scripts/data/evidence-registry.mjs:8740`).
  - `conduct`: `"布施所成、戒所成、修習所成"` (`E00-THREE-AN836.support`) and `"三福業：施業、平等業、思惟業"` (`E00-THREE-DA9.support`) are literal substrings.
  - `cultivation`: `"三種福業事，布施所成、戒所成、修習所成"` (`E00-THREE-AN836.support`) and `"平等業、思惟業；並列位置"` (`E00-THREE-DA9.support`) are literal substrings.
  - Card labels `"布施"`, `"持戒"`, `"修習"` occur literally in `C00-021-R9-01.story` (`scripts/data/claims-registry.mjs:3942`).
- **Quotes & apparatus**: `quotes` (`content/scenes/three-merits.scene.mjs:58-61`), `claimQuotes` (`"修福不只有布施：早期經文並列三類修福之事"`, substring of `claim.statement`), `closing.limits` (verbatim `claim.limitations`), and `extras.witnessLabels` (`"《增支部》8.36 福業事經"`, `"《長阿含》第9經《眾集經》"`) all match the registry verbatim. Both traditions' wordings remain in separate `<p>` blocks with individual `data-srcwitness` and `<cite>` labels (`runtime/stages/three-merits.view.mjs:58-61`).
- **Modern adaptation labelling & no-JS page**: All non-registry strings are marked `現代改編／示意`, `示意模型`, or `（示意）`. `s/three-merits.html:38-77` contains `statement`, `story`, `differences`, `limitations`, `closing.saw`, `staticFrames`, `quotes`, and both `#sources` cards verbatim.

### B. Interaction Quality & Accessibility
- **One verb & consequence**: Verb `放` places the three merit cards side by side onto one shelf level without ranking or amounts (`runtime/stages/three-merits.mjs:41-50`). Consequence updates `aria-pressed`, `stateSpan`, `readout`, caption, and sound; `RETRY` (`收回這一張`) removes only `game.front` while keeping `tried`; `RESET` (`全部重來`) resets state.
- **Keyboard & tap parity**: All cards and shelf/action controls are real `<button>` elements (`runtime/stages/three-merits.view.mjs:53,63,70,71,86`); pointer/mouse drag onto `shelfBtn` dispatches the identical `PLACE` event (`runtime/stages/three-merits.view.mjs:219`).
- **Dark theme & motion**: `panel` uses `paperBackground("var(--note,#f1e6cc)")` (`runtime/stages/three-merits.view.mjs:44`) and all UI colours use `--tm-*` CSS variables mapped to shared theme variables (`runtime/stages/three-merits.style.mjs:8`). Motion stops via `prefers-reduced-motion`, `data-calm="1"`, and `html.comfort`.
- **Finding 1 (MINOR — Comfort-mode narrow-width wrapping)**:
  - **Location**: `runtime/stages/three-merits.style.mjs:26,53-57`
  - **Evidence**:
    - Line 26: `.merits .merits-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin:.4em 0}`
    - Line 53: `html.comfort .merits{font-size:max(28px,1rem)}`
    - Line 55: `html.comfort .merits .merits-tag,...,html.comfort .merits .merits-cardstate,...{font-size:max(28px,1em)}`
    - Line 57: `@media (max-width:560px){.merits .merits-panel{padding:.45em .55em .6em}.merits .merits-cards{gap:.35rem;margin:.3em 0}.merits .merits-card{padding:.25em .4em}...}`
  - **Issue**: At `320px` viewport in comfort mode (`28px` base), `main` inner width is `288px`, `.merits-panel` inner width is `~253.2px`, and a 3-column grid with `0.35rem` (`9.8px`) gaps leaves `~77.8px` per column (`~51.4px` inside `.merits-card` after `0.4em` horizontal padding and `2px` borders). At `28px` font size, even 2-character labels (`"布施"`, `"持戒"`, `"修習"`) and 4-character states (`"還在桌上"`, `"在架上"`) cannot fit 2 characters on a line (`56px > 51.4px`), forcing `overflow-wrap: anywhere` to break labels and status strings character by character. (Live rendering **NOT_RUN**.)
  - **Suggested fix**: Collapse `.merits .merits-cards` to `grid-template-columns: 1fr` (or `repeat(auto-fit, minmax(7.5rem, 1fr))`) under `html.comfort` at `@media (max-width:560px)` in `runtime/stages/three-merits.style.mjs`.

---

## 2. `vaccha` (`六次追問`) — **PASS**

### Files Inspected
- `content/scenes/vaccha.scene.mjs`
- `runtime/stages/vaccha.mjs`
- `runtime/stages/vaccha.view.mjs`
- `runtime/stages/vaccha.style.mjs`
- `s/vaccha.html`

### A. Content Fidelity — PASS
- **Registry alignment**: `claim: "C20-003-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E64-MN73", "E64-SA964"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:4422-4434`).
- **Question headers & per-witness answers**:
  - `extras.questions` (`content/scenes/vaccha.scene.mjs:50-99`) follows `C20-003-R9-01.dialogueHeaders` order (`monks`, `nuns`, `laymen-celibate`, `laywomen-celibate`, `laymen-house`, `laywomen-house`) with verbatim `dialogueHeaders[].label` values (`"比丘"`, `"比丘尼"`, `"在家修梵行的男性"`, `"在家修梵行的女性"`, `"有家庭欲樂的男性"`, `"有家庭欲樂的女性"`, `scripts/data/claims-registry.mjs:4372-4403`).
  - Each answer's `locator` and `snippet` is an exact verbatim copy of its witness's `segmentReadings[].locator` and `segmentReadings[].answer` (`scripts/data/evidence-registry.mjs:10164-10195` for `E64-MN73`, `10220-10251` for `E64-SA964`), displayed in separate `<blockquote>` blocks captioned with `segmentReadings[].answer` and locator (`runtime/stages/vaccha.view.mjs:132-136`). Neither tradition's wording or gender-specific lay fruit details are merged.
- **Quotes & apparatus**: `quotes` (`"明說眾多比丘尼於現法漏盡心解脫慧解脫"`, `"246c12–16 比丘尼眾多漏盡"`), `claimQuotes` (`"出家與在家男女都有朝向解脫的修行道路"`), `extras.differences` (verbatim `claim.differences`), `closing.limits` (verbatim `claim.limitations`), and `extras.witnessLabels` (`"《中部》第73經 Mahāvacchasutta（大婆蹉經）"`, `"《雜阿含經》第964經（婆蹉出家）"`) all match the registry verbatim.
- **No-JS page**: `s/vaccha.html:38-77` renders `statement`, `story`, `differences`, `limitations`, `closing.saw`, `staticFrames`, `quotes`, and both `#sources` cards verbatim.

### B. Interaction Quality & Accessibility — PASS
- **One verb & consequence**: Verb `問` enforces sequential progression (`question === nextQuestion(game)` in `runtime/stages/vaccha.mjs:57`), illuminating SVG path stations, toggling `aria-pressed`, revealing per-witness answers for that station, and giving `outOfOrder` guidance when clicked out of order (`runtime/stages/vaccha.view.mjs:271`). `RETRY` (`收回這一站`) and `RESET` (`全部重來`) work cleanly.
- **Keyboard, tap, dark theme, comfort mode**: All actions are real `<button>` elements; `.vaccha-cards` uses a 2-column grid (`vaccha.style.mjs:29`) that keeps comfortable text widths even at `320px` in comfort mode; all HTML text uses `--vc-*` theme CSS variables; `vaccha-stage` SVG contains no `<text>`; `bRetry` uses `data-idle` rather than `aria-disabled` (`runtime/stages/vaccha.view.mjs:235`); motion stops via `prefers-reduced-motion`, `data-calm="1"`, and `html.comfort`.

---

## 3. `vinaya-uposatha` (`布薩的人數骨架`) — **MINOR**

### Files Inspected
- `content/scenes/vinaya-uposatha.scene.mjs`
- `runtime/stages/vinaya-uposatha.mjs`
- `runtime/stages/vinaya-uposatha.view.mjs`
- `runtime/stages/vinaya-uposatha.style.mjs`
- `assets/v2/vinaya-uposatha/figures.svg`
- `s/vinaya-uposatha.html`

### A. Content Fidelity & Vinaya Per-Tradition Attribution
- **Registry alignment**: `claim: "C11-009-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E11-UP-pali", "E11-UP-dharm", "E11-UP-mahi-a", "E11-UP-sarva", "E11-UP-maha", "E11-UP-mula"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:3466-3483`).
- **Per-tradition numbers & rules**: All 24 rows across `sizes` (`one`, `two`, `three`, `four` in `content/scenes/vinaya-uposatha.scene.mjs:18-67`) are literal substrings of each witness's own `support` field (`scripts/data/evidence-registry.mjs:7144-7328`) and are rendered as 6 separate `<li>` rows with each witness's own ID, `support` field, and title (`runtime/stages/vinaya-uposatha.view.mjs:159-162`). Tradition-specific quorum/proxy rules (e.g., `E11-UP-pali` `26.10`, `E11-UP-dharm` `三人不得受第四人欲清淨而白說戒`, `E11-UP-sarva` `二至四人不取與清淨，過四人另有病者條件`, `E11-UP-mula` `滿四人如法長淨、不取欲淨；五人以上有因緣另有開許`) are never merged or attributed to other traditions.
- **Quotes, labels, limits**: All 6 `quotes`, `claimQuotes[0]`, `closing.limits`, and `extras.witnessLabels` match the registry verbatim. `assets/v2/vinaya-uposatha/figures.svg` has no `<text>` and no facial features, and is embedded verbatim in `s/vinaya-uposatha.html:29`.
- **Finding 1 (MINOR — Standalone `claimQuotes[1]` omits witness attribution prefix)**:
  - **Location**: `content/scenes/vinaya-uposatha.scene.mjs:90` and `s/vinaya-uposatha.html:61`
  - **Evidence**:
    - `C11-009-R9-01.story` (`scripts/data/claims-registry.mjs:3469`): `"巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數；不能因為一個傳話就當成一個到場者。"`
    - `content/scenes/vinaya-uposatha.scene.mjs:90`: `{ field: "story", snippet: "若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數" }`
    - `s/vinaya-uposatha.html:61`: `<blockquote class="reg" data-kind="summary"><p>若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數</p><footer>登錄摘要，不是經文原句｜命題 C11-009-R9-01｜登錄欄位：story｜出處：命題說明（登錄）</footer></blockquote>`
  - **Issue**: While `#story` (`s/vinaya-uposatha.html:42`) and the `four` skeleton rows keep the rule bound to Pali and Dharmaguptaka, slicing `claimQuotes[1]` after `"巴利律及四分律另明說："` leaves the standalone `經文說的` blockquote without specifying which traditions state that proxy rule.
  - **Suggested fix**: Extend the `claimQuotes[1]` snippet in `content/scenes/vinaya-uposatha.scene.mjs:90` (and rebuild `s/vinaya-uposatha.html`) to `"巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數"` (still a literal substring of `C11-009-R9-01.story`).

### B. Interaction Quality & Accessibility — PASS
- **One verb & consequence**: Verb `擺` (`SET_OUT`) sets 1, 2, 3, or 4 faceless figures on the seats (`runtime/stages/vinaya-uposatha.mjs:16,42-48`), never rounding 3 up to 4 or adding an absent figure. Updating the count updates seat fills, `aria-pressed`, `readoutCurrent`, `triedList`, and the 6 separate `skeletonList` rows. `RETRY` and `RESET` work as designed.
- **Keyboard, tap, dark theme, comfort mode**: Real `<button>` elements for all tokens, board, and actions; `--vu-*` CSS variables ensure light/dark contrast (`vinaya-uposatha.style.mjs:10`); `.vinaya-uposatha-srcs` collapses from 2 columns to `1fr` below `560px`; `bRetry` uses `data-idle` instead of `aria-disabled`; motion stops in `prefers-reduced-motion`, `data-calm="1"`, and `html.comfort`.

---

## 4. `vinaya-sima` (`畫出界域`) — **MINOR**

### Files Inspected
- `content/scenes/vinaya-sima.scene.mjs`
- `runtime/stages/vinaya-sima.mjs`
- `runtime/stages/vinaya-sima.view.mjs`
- `runtime/stages/vinaya-sima.style.mjs`
- `s/vinaya-sima.html`

### A. Content Fidelity & Vinaya Per-Tradition Attribution
- **Registry alignment**: `claim: "C11-011-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E11-SIMA-pali", "E11-SIMA-dharm", "E11-SIMA-mahi", "E11-SIMA-sarva", "E11-SIMA-maha", "E11-SIMA-mula"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:3594-3611`).
- **Per-tradition boundary sizes, water/bridge rules & witnesses**:
  - `quotes` (`content/scenes/vinaya-sima.scene.mjs:30-37`) and `extras.witnessCards` (`58-65`) are all literal substrings of each witness's own `support` field (`scripts/data/evidence-registry.mjs:7744-7892`).
  - Specific measurements and exceptions stay strictly attached to their own witness (`E11-SIMA-pali`: `三由旬`, `常船或常橋`; `E11-SIMA-dharm`: `820a22–25 是不失衣界的隔急流河常橋條件`; `E11-SIMA-mahi`: `界量至三由旬`, `河湖海不得結作界，水中另列自然界條件`; `E11-SIMA-sarva`: `一至十拘盧舍`, `空處方一拘盧舍`; `E11-SIMA-maha`: `河水三處、河中有洲五處`, `指定三由旬內另設共同布薩界`; `E11-SIMA-mula`: `兩瑜膳那半`, `圍界有指定例外`).
  - `closing.differences` and `closing.limits` match `claim.differences` and `claim.limitations` verbatim, and `s/vinaya-sima.html:38-97` presents `statement`, `story`, `differences`, `limitations`, `quotes`, and all 6 `#sources` verbatim.
- **Finding 1 (MINOR — Duplicated witness label in readout card citations)**:
  - **Location**: `runtime/stages/vinaya-sima.view.mjs:30-33,148-149`
  - **Evidence**:
    - Lines 30–33:
      ```js
      const sourceCaption = (q) =>
        q.witness === "claim" || !q.witness
          ? text.citeClaim(scene.claim, q.field)
          : `${text.citeEvidence(scene.claim, q.witness, q.field)}｜${text.witnessSource(extras.witnessLabels[q.witness])}`;
      ```
    - Lines 148–149:
      ```js
      el_(doc, "blockquote", { "data-witness-quote": wid }, entry.snippet,
        el_(doc, "cite", null, `${sourceCaption({ witness: wid, field: entry.field })}｜${text.witnessSource(extras.witnessLabels[wid])}`)));
      ```
  - **Issue**: `sourceCaption` already appends `｜證據登錄：${label}`, and line 149 appends `｜${text.witnessSource(extras.witnessLabels[wid])}` a second time, producing duplicated source labels (e.g. `｜證據登錄：巴利律 布薩犍度 Kd2｜證據登錄：巴利律 布薩犍度 Kd2`) on every witness block in `readout`.
  - **Suggested fix**: Change line 149 in `runtime/stages/vinaya-sima.view.mjs` to `el_(doc, "cite", null, sourceCaption({ witness: wid, field: entry.field }))`.

### B. Interaction Quality & Accessibility — PASS
- **One verb & consequence**: Verb `標` marks the 4 corner posts in any order, joining adjacent edges until the frame closes and reveals the 6 separate per-witness cards and closing. `RETRY` (`收回這一根`) and `RESET` (`全部重來`) work cleanly.
- **Keyboard, tap, dark theme, comfort mode**: Four real `<button>` post controls (`runtime/stages/vinaya-sima.view.mjs:125`) duplicate SVG post clicking/dragging; `bRetry` uses `data-idle` (`runtime/stages/vinaya-sima.view.mjs:224`); all HTML text uses `--vs-*` theme CSS variables; SVG has no `<text>`; `.vinaya-sima-post { flex: 1 1 9em }` wraps cleanly at `320px` in comfort mode; motion stops via `prefers-reduced-motion`, `data-calm="1"`, and `html.comfort`.

---

## 5. `council-500` (`五百結集`) — **MINOR**

### Files Inspected
- `content/scenes/council-500.scene.mjs`
- `runtime/stages/council-500.mjs`
- `runtime/stages/council-500.view.mjs`
- `runtime/stages/council-500.style.mjs`
- `s/council-500.html`

### A. Content Fidelity & Vinaya Per-Tradition Attribution — PASS
- **Registry alignment**: `claim: "C10-003-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E56-KD21", "E56-T1428-FIRST", "E56-T1421-FIRST"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:4691-4713`).
- **Quotes & per-tradition differences**:
  - `quotes` (`content/scenes/council-500.scene.mjs:26-30`) are literal substrings of each witness's `support` field (`scripts/data/evidence-registry.mjs:11275,11315,11355`):
    - `E56-KD21`: `"集經律，阿難入選與漏盡"`
    - `E56-T1428-FIRST`: `"王舍城集會、阿難受責、問優波離戒起因與阿難諸經；富羅那提出八事異議"`
    - `E56-T1421-FIRST`: `"王舍城問經律、四阿含與雜藏編排"`
  - `extras.limitCard.snippet` (`"共同誦出經律，不等於所有異議消失或現存藏經當時已全部定稿"`) is a literal substring of `C10-003-R9-01.statement`.
  - `extras.witnessLabels` match `evidence(id).title` verbatim; `closing.limits` matches `claim.limitations` verbatim.
  - Per-tradition numbers and details (Pali `Kd21` listing no number of Purāṇa's dissent items, `T1428` listing `八事`, `T1421` listing `七條`, Subhadda vs `跋難陀`, and differing canon classifications) stay explicitly separated in `s/council-500.html:44,63-77` and on the 3 separate witness cards.

### B. Interaction Quality & Accessibility
- **One verb & consequence**: Verb `放` lays the 3 tradition cards onto 3 separate table slots before unlocking the limitation card (`runtime/stages/council-500.mjs:45-55`). Visible consequences include animated/calm token placement, puppet gaze/expression, readout rows, caption, sound, and closing unlock. `RETRY` (`收起卡片`) and `RESET` (`全部重來`) work cleanly.
- **Dark theme & comfort mode**: Stage uses `paperBackground()` for SVG only (no `<text>` in SVG); HTML uses `--c-*` theme variables; `.council-lay { flex: 1 1 9em }` wraps cleanly at `320px` in comfort mode; `applyCalm()` updates both `puppet.setReducedMotion(c)` and `parallax.setReducedMotion(c)` (`runtime/stages/council-500.view.mjs:169-174`).
- **Finding 1 (MINOR — `aria-disabled="true"` on operable `bRetry`/`bTurn` + `opacity:.55` contrast drop)**:
  - **Location**: `runtime/stages/council-500.view.mjs:260-261,316-317` and `runtime/stages/council-500.style.mjs:21`
  - **Evidence**:
    - `council-500.view.mjs:260-261`:
      ```js
      bTurn.setAttribute("aria-disabled", String(game.limitTurned));
      bRetry.setAttribute("aria-disabled", String(laidCount(game) === 0 && !game.limitTurned));
      ```
    - `council-500.view.mjs:316-317`:
      ```js
      on(bTurn, "click", () => act({ type: "TURN_LIMIT" }, turnNoop())),
      on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingToRetry)),
      ```
    - `council-500.style.mjs:21`: `.council button[aria-disabled=true]{opacity:.55}`
  - **Issue**: Unlike `three-merits`, `vaccha`, `vinaya-uposatha`, and `vinaya-sima` (which intentionally avoided `aria-disabled` on `bRetry` and used `data-idle` so `bRetry` remains operable to announce why nothing can be taken back), `council-500` marks `bRetry` (when idle) and `bTurn` (when turned) with `aria-disabled="true"`. Assistive technologies treat `aria-disabled="true"` as disabled, and `.council button[aria-disabled=true]{opacity:.55}` reduces light-theme `--ink` (`#2a2118`) on `--surface` (`#fff`) contrast below `4.5:1` (~`3.95:1` by static calculation; live contrast **NOT_RUN**).
  - **Suggested fix**: Replace `aria-disabled` on `bRetry` (and `bTurn`, or keep `aria-pressed="true"` on `bTurn`) with `data-idle` styled via border style (e.g. `border-style: dashed`, matching sibling stages) while keeping full `opacity: 1`.

---

## 6. `four-truths` (`四項任務`) — **MINOR**

### Files Inspected
- `content/scenes/four-truths.scene.mjs`
- `runtime/stages/four-truths.mjs`
- `runtime/stages/four-truths.view.mjs`
- `runtime/stages/four-truths.style.mjs`
- `assets/v2/four-truths/wheel.svg`
- `s/four-truths.html`

### A. Content Fidelity
- **Registry alignment**: `claim: "C11-002-R9-01"` (`scopeStatus: "CORE"`), `witnessesShown: ["E17-SN5611", "E17-SA379"]` matches `claim.witnessIds` (`scripts/data/claims-registry.mjs:4013-4046`).
- **Quotes & task texts**:
  - `quotes` (`content/scenes/four-truths.scene.mjs:26-29`): `"知、應知／斷／證／修與已完成"` (`E17-SN5611.support`, `scripts/data/evidence-registry.mjs:8886`) and `"應知、斷、作證、修"` (`E17-SA379.support`, `scripts/data/evidence-registry.mjs:8964`) are literal substrings.
  - `extras.truths` (`content/scenes/four-truths.scene.mjs:42-47`): labels `"苦"`, `"苦的集起"`, `"苦的止息"`, `"走向止息的道路"` and `taskText`s `"苦應充分認識"`, `"苦的集起應斷除"`, `"苦的止息應親自證知"`, `"走向止息的道路應修習"` are all literal substrings of `C11-002-R9-01.story` (`scripts/data/claims-registry.mjs:4016`), captioned with `命題 C11-002-R9-01｜登錄欄位：story`.
  - `extras.witnessLabels` match `evidence(id).title` verbatim; `closing.limits` matches `claim.limitations` verbatim.
  - `assets/v2/four-truths/wheel.svg` has no `<text>` and is embedded verbatim in `s/four-truths.html:29-49`; `s/four-truths.html:58-96` preserves `statement`, `story`, `differences`, `limitations`, `quotes`, and `#sources` verbatim.
- **Finding 1 (MINOR — `quoteNote`/`saidNote` wording `"登錄中的原句"` vs `"登錄摘要，非經文逐字"`)**:
  - **Location**: `content/scenes/four-truths.scene.mjs:79,90`
  - **Evidence**:
    - Line 79: `quoteNote: "牌面與位置名稱是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。"`
    - Line 90: `saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。"`
    - Line 159 (`four-truths.view.mjs`): `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜...`
  - **Issue**: Calling the registry summaries/story excerpts `"專案登錄中的原句"` right above `<cite>` tags reading `"（登錄摘要，非經文逐字）"` is slightly ambiguous compared to sibling scenes (`"以下是專案登錄中的摘要，不是經文逐字"`), since the `support` and `story` fields are project-authored summaries rather than verbatim canonical sentences.
  - **Suggested fix**: Align `text.quoteNote` and `text.saidNote` in `content/scenes/four-truths.scene.mjs:79,90` with `"專案登錄中的摘要，不是經文逐字"` wording.

### B. Interaction Quality & Accessibility
- **One verb & consequence**: Verb `配` (`PLACE`) lets users pair the 4 task tiles with the 4 truth positions by drag or 2-step button selection (`SELECT_TASK` -> `PLACE`), showing the registry task for the target position without scores or failure states (`runtime/stages/four-truths.mjs:44-49,58-78`). `RETRY` (`收回重配`) and `RESET` (`全部重來`) work cleanly.
- **Dark theme & comfort mode**: Stage uses `paperBackground()` for SVG only (no `<text>` in SVG); HTML uses `--ft-*` theme variables; `.four-truths-place, .four-truths-select { flex: 1 1 9em }` wraps cleanly at `320px` in comfort mode; `applyCalm()` and CSS stop wheel rotation and pennant sway in `prefers-reduced-motion`, `data-calm="1"`, and `html.comfort`.
- **Finding 2 (MINOR — `aria-disabled="true"` on operable `bRetry` + `opacity:.55` contrast drop)**:
  - **Location**: `runtime/stages/four-truths.view.mjs:268,314` and `runtime/stages/four-truths.style.mjs:21`
  - **Evidence**:
    - `four-truths.view.mjs:268`: `bRetry.setAttribute("aria-disabled", String(placedCount(game) === 0 && !game.selectedTask));`
    - `four-truths.view.mjs:314`: `offs.push(on(bRetry, "click", () => act({ type: "RETRY" }, text.nothingPlaced)));`
    - `four-truths.style.mjs:21`: `.four-truths button[aria-disabled=true]{opacity:.55}`
  - **Issue**: Same as `council-500`: `bRetry` is marked `aria-disabled="true"` when idle even though clicking it is meant to announce `text.nothingPlaced`, and `opacity:.55` drops light-theme button text contrast below `4.5:1` (live contrast **NOT_RUN**).
  - **Suggested fix**: Replace `aria-disabled` on `bRetry` with `data-idle` (dashed border at full opacity).
- **Finding 3 (MINOR — Silent off-target drag drop)**:
  - **Location**: `runtime/stages/four-truths.view.mjs:338-348`
  - **Evidence**: `const truth = ev && !cancelled ? zoneAt(ev) : null; if (truth) dragPlace(truth, TASKS[i]); placeTokens(ctx.getState().game);`
  - **Issue**: Unlike the other 5 stages, dropping a dragged SVG tile outside all 4 plates snaps the tile back without updating `caption` or calling `ctx.announce(...)` to guide the user to drop on a plate or use the buttons.
  - **Suggested fix**: Add an `else if (ev && !cancelled)` branch that sets a brief caption/announcement guiding the user to drop on one of the four positions or use the buttons.
