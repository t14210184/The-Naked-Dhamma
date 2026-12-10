# Independent Content-Fidelity and Interaction Audit — Issue #45 (ag-06)

- **Audit Scope**: Read-only code and data inspection of `anatta`, `dependent`, `eightfold`, `mindfulness`, and `jhana` (`content/scenes/<id>.scene.mjs`, `runtime/stages/<id>*.mjs`, `s/<id>.html`; `assets/v2/<id>/*` has no referenced CSS or SVG frame assets in any of the five scenes) against `scripts/data/claims-registry.mjs` and `scripts/data/evidence-registry.mjs`.
- **Base SHA**: `87306c5cd05c160b140f0e04ba5f9ad79e9504f6`
- **NOT_RUN Declaration**: Shell commands, URL execution, live browser rendering (`320px`/`390px`/`1440px`), computed contrast measurement, pointer/touch/keyboard DOM execution, `tests/v2/<scene>/*.test.mjs`, `tests/v2/run.mjs`, `scripts/build-v2.mjs`, screen-reader checks, audio playback, and human/real-device acceptance are **NOT_RUN** in this session (disabled by policy / read-only environment). All findings below come directly from static inspection of the listed source files.

---

## Summary Verdicts

| Scene | Claim ID | Verdict | Key Findings |
|---|---|---|---|
| `anatta` | `C11-002-R9-02` | **MINOR** | Content faithful; truncated mid-clause snippets on `aggregates[1..4]`, `closing.limits` mentions `"虛構茶杯案"`, stale `swallowClick` before keyboard activation, and immediate focus jump away from the 5th tile's window block. |
| `dependent` | `C11-004-R9-01` | **MINOR** | Content faithful and labelled `示意模型` with no ranking/score; `cards[10..11].snippet` cut across sentence boundary (`"。巴利"` / `"。巴利分析經"`), 3-col grid at `320px` comfort mode forces character-level wrapping, stale `swallowClick`, and focus jump past `ceaseBlock`. |
| `eightfold` | `C11-002-R9-03` | **MINOR** | Content faithful and labelled `示意模型` with no ranking/score; all 24 witness readings stay statically rendered with no active-card tie-in despite `"卡旁邊的出處"` wording, `closing.limits` mentions `"下面的群組訊息情境"`, stale `swallowClick`, and focus jump on 8th card. |
| `mindfulness` | `C11-003-R9-01` | **MINOR** | Content faithful with no attainment claim; `readpanel` attaches a `click` handler to a non-focusable `<div>`, active card snippet is duplicated in both `readpanel` and `srcsHost`, focus jumps off the 4th card immediately, stale `swallowClick`, and `closing.limits` mentions `"虛構自修室"`. |
| `jhana` | `C11-003-R9-02` | **MINOR** | Content faithful and formula/simile layers strictly separated in data, reducer, and shelves; `.jhana-srcs` renders all 8 snippets in one flat grid without layer headings, stale `swallowClick`, focus jump on 8th card, and `closing.limits` mentions `"圖形覆蓋程度"`. |

---

## Cross-Scene Interaction Findings (All Five Views)

1. **Stale `swallowClick` flag can swallow a subsequent keyboard activation (MINOR)**
   - **Locations**:
     - `runtime/stages/anatta.view.mjs:234, 266, 275, 283`
     - `runtime/stages/dependent.view.mjs:261, 293, 302, 310`
     - `runtime/stages/eightfold.view.mjs:220, 252, 261, 269`
     - `runtime/stages/mindfulness.view.mjs:230, 262, 271, 279`
     - `runtime/stages/jhana.view.mjs:246, 279, 288, 297`
   - **Evidence**: Each view executes `swallowClick = true;` in `endDrag()` when `d.active` is true, and relies on `startDrag()` (`swallowClick = false;`) or the ensuing `click` handler (`if (swallowClick) { swallowClick = false; return; }`) to clear it.
   - **Impact**: If a pointer/mouse drag ends outside the originating button without the browser dispatching a `click` event to that button (or the target button), `swallowClick` remains `true`. A subsequent keyboard `Enter`/`Space` press (which dispatches `click` without `pointerdown`/`mousedown`, bypassing `startDrag`) has its first activation silently ignored.
   - **Suggested Fix**: Clear `swallowClick` on a `setTimeout(..., 0)` / next macrotask inside `endDrag`, or bind `swallowClick` to the specific dragged button and reset it via `queueMicrotask` / `setTimeout(..., 0)` after the browser's click dispatch window.

2. **Immediate focus jump (`closeHead.focus()`) on completing the final card/step (MINOR)**
   - **Locations**:
     - `runtime/stages/anatta.view.mjs:193`
     - `runtime/stages/dependent.view.mjs:197`
     - `runtime/stages/eightfold.view.mjs:179`
     - `runtime/stages/mindfulness.view.mjs:189`
     - `runtime/stages/jhana.view.mjs:194`
   - **Evidence**: `if (closingJustShown) closeHead.focus();`
   - **Impact**: Immediately upon opening/turning/placing the final item (or triggering `UNLINK` in `dependent`), focus and viewport scroll jump down to `<h2 data-closing-title="1">收束</h2>`, moving focus past the newly revealed 5th window block (`anatta`), 4th reading panel (`mindfulness`), or `ceaseBlock` (`dependent`: `"止息字句"`). Keyboard and screen-reader users must navigate backward to read that final card's text or cessation quote.
   - **Suggested Fix**: Keep focus on the user's triggered control (or announce completion via `caption` / `ctx.announce` with a visible jump link/button to `#closing`) instead of forcibly moving focus on completion.

3. **Shared dark-theme / comfort-mode baseline (PASS)**
   - **Evidence**: All five `.style.mjs` files derive colours from CSS variables (`--ink`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`) defined in `runtime/ui/v2.css:2-4`, and `panel` uses `paperBackground("var(--note,#f1e6cc)")` (`runtime/view2d/paper.mjs:73-78`), which composites translucent noise over `var(--note)` (`#33291d` in dark mode). No `staticFrames` entry uses SVG art (`f.art`), so there are no fixed paper-art SVG text fills. All five views watch `html.classList.contains("comfort")`, `ctx.reducedMotion`, and `prefers-reduced-motion: reduce` (`data-calm="1"`), and `comfort` sets `font-size: max(28px, 1rem)` and `button { min-height: 56px; min-width: 56px }`.

---

## 1. `anatta` — 五類觀察窗 (`C11-002-R9-02`) — Verdict: **MINOR**

### A. Content Fidelity
- **Claim & Witnesses**: `content/scenes/anatta.scene.mjs:10-11` cites `C11-002-R9-02` and `["E17-SN2259", "E17-SA34", "E17-DG-VIN", "E17-MAHI-VIN", "E17-MSV-VIN"]`, matching `scripts/data/claims-registry.mjs:4086-4097` (`scopeStatus: "CORE"`).
- **Literal Substring Verification**:
  - `aggregates[0..4].snippet` (`content/scenes/anatta.scene.mjs:26, 38, 50, 61, 72`, `field: "statement"`): all 5 strings are literal substrings of `C11-002-R9-02.statement` (`scripts/data/claims-registry.mjs:4087`: `"色、受、想、行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。"`).
  - `witnessQuotes` (`content/scenes/anatta.scene.mjs:28-30, 40-42, 52-53, 63-64, 74-75`) and `quotes` (`91-97`): all 15 snippets (`field: "support"`) are literal substrings of their cited witness's `support` field (`scripts/data/evidence-registry.mjs:9042, 9093, 9144, 9195, 9240`).
  - `closing.limits` (`content/scenes/anatta.scene.mjs:89`): verbatim match to `C11-002-R9-02.limitations` (`scripts/data/claims-registry.mjs:4090`).
  - `extras.witnessLabels` (`content/scenes/anatta.scene.mjs:104-110`): all 5 titles match `evidence-registry.mjs:9038, 9089, 9140, 9191, 9236` verbatim.
- **Traditions, Attainment, Adaptation Labels**: Witnesses are kept in separate `<blockquote>` elements with `<cite>` (`runtime/stages/anatta.view.mjs:69-75, 95-98`); SA34's `"不得／得"` reversal is preserved without alteration (`s/anatta.html:44, 55`); no invented 佛說/dialogue; modern adaptation is labelled (`labels: ["示意模型", "現代改編"]`, `text.tag: "現代改編／示意"`); no attainment claim (`content/scenes/anatta.scene.mjs:142`: `"這裡只呈現打開了哪一格，不判定修證。"`).
- **Findings**:
  1. **Mid-clause truncated `aggregates` snippets (MINOR)** — `content/scenes/anatta.scene.mjs:38, 50, 61, 72`:
     - Quoted strings: `"受、想、行、識五類身心經驗，經文共同教導"`, `"想、行、識五類身心經驗，經文共同教導以無常"`, `"行、識五類身心經驗，經文共同教導以無常、苦"`, `"識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察"`.
     - Although literal substrings of `statement`, slicing mid-phrase produces grammatically broken clauses in the window block (e.g., `"識五類身心經驗..."`).
     - **Suggested Fix**: Quote the complete `claim.statement` string on each window (or bind each tile to its own witness `support` substrings without slicing `claim.statement` mid-list).
  2. **Legacy metaphor mismatch in `closing.limits` (MINOR)** — `content/scenes/anatta.scene.mjs:89` and `s/anatta.html:59`:
     - Quoted string: `"虛構茶杯案只是觀察條件和記錄的示意，不驗證非我、不判定修證，也不把五蘊當成五個固定器官。"`
     - Copied verbatim from `claims-registry.mjs:4090`, but the scene shows tile cards and an observation window (`五類觀察窗`), not a tea cup case.
     - **Suggested Fix**: Update `C11-002-R9-02.limitations` in the registry (via separate registry ticket) or note in `closing.saw` if left verbatim.

### B. Interaction Quality
- **Verb & State**: One verb `OPEN` (`runtime/stages/anatta.mjs:41-47`) opens one aggregate window at a time; `RETRY` (`收起這一格`) clears `front` while keeping `viewed`; `RESET` (`全部重來`) resets to `INITIAL`.
- **Keyboard & Tap Alternative**: Every tile, `windowBtn`, `bRetry`, `bReset`, and `bAgain` is a `<button>`. Tapping/pressing a tile dispatches the same `OPEN` event as dragging to `windowBtn` (`runtime/stages/anatta.view.mjs:236, 274-277`).
- **No-JS Reading**: `s/anatta.html:25-92` contains the 5 static frames, `#story`, `#after`, and `#sources`.
- **Widths (`320/390/1440`), Dark Theme, Comfort**: `runtime/stages/anatta.style.mjs:27` uses `grid-template-columns: 1fr 1fr` with `min-width: 0` on `.anatta-tileunit` and `overflow-wrap: anywhere` on `.anatta`; `html.comfort` keeps all buttons `>= 56px` and text `>= 28px` (lines 54-57), though `.anatta-tiles` uses `1fr 1fr` instead of `repeat(2, minmax(0, 1fr))` (`runtime/stages/anatta.style.mjs:27`).
- **Interaction Findings**: Cross-scene findings #1 (`swallowClick`, `runtime/stages/anatta.view.mjs:234,266,275,283`) and #2 (`closeHead.focus()`, `runtime/stages/anatta.view.mjs:193`).
- **Unverified / NOT_RUN**: Live browser rendering at 320/390/1440px, pointer drag hit-testing, contrast calculation, screen reader, audio, unit tests.

---

## 2. `dependent` — 緣起十二支 (`C11-004-R9-01`) — Verdict: **MINOR**

### A. Content Fidelity
- **Claim & Witnesses**: `content/scenes/dependent.scene.mjs:10-11` cites `C11-004-R9-01` and `["E17-SN122", "E17-SA298", "E33-SA296", "E33-SA299"]`, matching `scripts/data/claims-registry.mjs:4106-4170` (`scopeStatus: "CORE"`).
- **Literal Substring Verification**:
  - `cards[0..11]` (`content/scenes/dependent.scene.mjs:18-31`): labels match `dependentPresentation.headers` (`claims-registry.mjs:4111-4160`) in order; all 12 `snippet` strings (`field: "story"`) are literal substrings of `C11-004-R9-01.story` (`claims-registry.mjs:4107`).
  - `extras.ceaseCard.snippet` (`content/scenes/dependent.scene.mjs:66`): `"無明無餘離貪而止息時，行止息，乃至苦聚止息"` is a literal substring of `C11-004-R9-01.story`.
  - `quotes` (`45-48`) and `claimQuotes` (`51`): all 5 snippets are literal substrings of their cited `support` / `story` fields (`evidence-registry.mjs:9291, 9378, 9464, 9488`; `claims-registry.mjs:4107`).
  - `closing.limits` (`42`): verbatim match to `C11-004-R9-01.limitations` (`claims-registry.mjs:4109`).
  - `extras.witnessLabels` (`59-64`): all 4 titles match `evidence-registry.mjs:9287, 9375, 9461, 9485` verbatim.
- **Special Checks (`示意模型`, Framework vs Score/Ranking, Attainment)**:
  - Explicitly labelled `示意模型` (`labels: ["示意模型", "現代改編"]` at `dependent.scene.mjs:14`; `text.modelTag: "示意模型"` at `72`; `closing.saw` at `40`: `"畫面是示意模型"`; `readoutNote` at `103`: `"這是示意模型，不是機械式的因果公式，也不是用來逐環推算的工具。"`).
  - Presented as an illustrative condition-sequence framework, with no scores, rankings, points, or timers (`closing.saw`: `"連起來的樣子只是在圖上排次序，不是量測，也不是機械式的因果公式。"`).
  - Never implies meditative attainment (`closing.limits`: `"非心理學實驗、修證分數或現實苦痛的療效保證"`).
- **Findings**:
  1. **Card snippets spill past sentence boundary (MINOR)** — `content/scenes/dependent.scene.mjs:29-30`:
     - Quoted strings:
       - `birth`: `"取、有、生、老死，說明整體苦聚的集起。巴利"`
       - `agingdeath`: `"有、生、老死，說明整體苦聚的集起。巴利分析經"`
     - Both strings cross the period `。` into the next sentence (`"巴利分析經逐支解說後..."`), leaving dangling fragments `"。巴利"` and `"。巴利分析經"` inside `dependent-cardsrc`.
     - **Suggested Fix**: End both snippets at `"說明整體苦聚的集起"` (starting earlier in the same sentence so each snippet stays meaningful and `>= 10` chars without spilling past `。`, or reference `dependentPresentation.headers` / `story` sentence cleanly).

### B. Interaction Quality
- **Verb & State**: `LINK` links the 12 cards sequentially (`expectedCard`), and `UNLINK` (`拿走一環`) removes `ignorance` once `allLinked(game)` is true, revealing `ceaseBlock` (`extras.ceaseCard`) and `closing`. Out-of-order clicks announce `text.notYet` (`dependent.view.mjs:215`). `RESET` (`全部重來`) restores all cards.
- **Keyboard & Tap Alternative**: Cards, `boardBtn`, `bUnlink`, `bReset`, `bAgain` are `<button>`s; tapping a card dispatches `LINK` directly. `chainSpan` has `aria-hidden="true"` (`dependent.view.mjs:62`) so the button label stays concise.
- **No-JS Reading**: `s/dependent.html:25-87` has complete static frames, `#story`, `#after`, and `#sources`.
- **Findings**:
  1. **3-column card grid at `320px` in comfort mode forces mid-word character wrapping (MINOR)** — `runtime/stages/dependent.style.mjs:27, 57, 62`:
     - `.dependent-cards` sets `grid-template-columns: repeat(3, minmax(0, 1fr))` below `560px`. At `320px` viewport in comfort mode (`html.comfort`, `font-size: 28px`), `main` (`32px` horizontal padding) and `.dependent-panel` (`4px` border + `.55em`×2 = `30.8px` padding) leave `~253.2px` for 3 columns + two `.35rem` gaps (`~19.6px`), giving `~77.8px` per card button and `~45.8px` inner text width (`28px` border+padding subtracted). Because `.dependent-cardlabel` (`1em` = `28px`) and `.dependent-cardstate` (`max(28px, 1em)` = `28px`) are `28px` wide per character, 2-character labels (`"無明"`, `"名色"`, `"老死"`) and 3-character states (`"在卡池"`, `"已連上"`, `"已拿走"`) break character-by-character across multiple lines.
     - **Suggested Fix**: Under `html.comfort` at `@media (max-width:560px)`, switch `.dependent .dependent-cards` to `grid-template-columns: repeat(2, minmax(0, 1fr))` (or `1fr` below `360px`).
  2. Cross-scene findings #1 (`swallowClick`, `runtime/stages/dependent.view.mjs:261,293,302,310`) and #2 (`closeHead.focus()` jumps past `ceaseBlock`, `runtime/stages/dependent.view.mjs:197`).
- **Unverified / NOT_RUN**: Live browser rendering at 320/390/1440px, pointer drag, contrast check, screen reader, audio, unit tests.

---

## 3. `eightfold` — 八張卡放在一起 (`C11-002-R9-03`) — Verdict: **MINOR**

### A. Content Fidelity
- **Claim & Witnesses**: `content/scenes/eightfold.scene.mjs:11-12` cites `C11-002-R9-03` and `["E17-SN458", "E17-SA783", "E17-SA784", "E17-MA189"]`, matching `scripts/data/claims-registry.mjs:4196-4247` (`scopeStatus: "CORE"`).
- **Literal Substring Verification**:
  - `cards[0..7]` (`content/scenes/eightfold.scene.mjs:20-85`): `id`, `label`, `gloss` match `C11-002-R9-03.pathHeaders` (`claims-registry.mjs:4200-4241`) 1-to-1. All 24 `readings[].snippet` strings match `evidence[w].pathReading.segments[key].answer` verbatim (`evidence-registry.mjs:9519-9560, 9617-9658, 9686-9727`), each kept in its own `<blockquote>` under its own witness (`eightfold.view.mjs:57-59`). `E17-SA783` is rightly omitted from per-factor readings (`pathFramework` notes it lists the eight factors without per-factor definitions, `evidence-registry.mjs:9580`).
  - `quotes` (`99-102`) and `claimQuotes` (`105`): all 5 snippets are literal substrings of their cited `support` / `story` fields (`evidence-registry.mjs:9511, 9586, 9610, 9679`; `claims-registry.mjs:4197`).
  - `closing.limits` (`96`): verbatim match to `C11-002-R9-03.limitations` (`claims-registry.mjs:4199`).
  - `extras.witnessLabels` (`113-118`): all 4 titles match `evidence-registry.mjs:9507, 9583, 9607, 9675` verbatim.
- **Special Checks (`示意模型`, Framework vs Score/Ranking, Attainment)**:
  - Explicitly labelled `示意模型` (`labels: ["示意模型", "現代改編"]` at `eightfold.scene.mjs:15`; `text.modelTag: "示意模型"` at `124`).
  - Framed as a non-ranked, non-scored framework (`claim.statement`: `"八正道的八支是兩早期傳承共同保留的修行框架，並非八種得分。"`; `closing.saw`: `"八張卡都放在同一個圓環上，沒有哪一張排在前面，也沒有哪一張被單獨挑出來。"`; `readoutNote`: `"卡片都放在同一個圓環上，不替卡分前後；各本摘要分開列，不併成一句。"`).
  - Never implies meditative attainment (`closing.limits`: `"不代表證得正念、禪定或其他修證"`).
- **Findings**:
  1. **Legacy scenario mismatch in `closing.limits` (MINOR)** — `content/scenes/eightfold.scene.mjs:96` and `s/eightfold.html:59`:
     - Quoted string: `"下面的群組訊息情境是現代虛構演練，僅操作查證、言語與改正，不代表證得正念、禪定或其他修證。"`
     - Copied verbatim from `claims-registry.mjs:4199`, but the UI is eight factor cards placed on a ring, not a group-chat scenario.
     - **Suggested Fix**: Align `C11-002-R9-03.limitations` in the registry (via separate registry ticket).

### B. Interaction Quality
- **Verb & State**: `PLACE` places any card onto the ring (`eightfold.mjs:43-50`) in any order; `RETRY` (`收回這一張`) takes `game.front` back to the pool; `RESET` (`全部重來`) resets all cards.
- **Keyboard & Tap Alternative**: All 8 cards, `ringBtn`, `bRetry`, `bReset`, `bAgain` are `<button>`s.
- **No-JS Reading**: `s/eightfold.html:25-87` has complete static frames, `#story`, `#after`, and `#sources`.
- **Findings**:
  1. **Per-card readings in `.eightfold-srcs` are static and unaffected by placing a card (MINOR)** — `runtime/stages/eightfold.view.mjs:57-65, 139-162` vs `content/scenes/eightfold.scene.mjs:88, 134`:
     - All 8 `.eightfold-cardreadings` blocks (24 blockquotes) are rendered unhidden inside `.eightfold-srcs` from initial load, and `render(game)` never highlights, filters, or marks the active/placed card's reading block—even though `staticFrames[1]` states `"把一張卡放到圓環上，卡停在環邊，卡旁列出各本登錄摘要和欄位。（示意）"` and `placedCaption` announces `"「${label}」放到圓環上了。卡旁邊的出處寫著欄位和證據編號。"`.
     - **Suggested Fix**: Visually mark or bring forward the active card's `.eightfold-cardreadings` block (e.g., `data-active="1"` highlight or showing placed/selected card readings clearly) so placing a card produces a direct reading consequence in the panel.
  2. Cross-scene findings #1 (`swallowClick`, `runtime/stages/eightfold.view.mjs:220,252,261,269`) and #2 (`closeHead.focus()`, `runtime/stages/eightfold.view.mjs:179`).
- **Unverified / NOT_RUN**: Live browser rendering at 320/390/1440px, pointer drag, contrast check, screen reader, audio, unit tests.

---

## 4. `mindfulness` — 身受心法 (`C11-003-R9-01`) — Verdict: **MINOR**

### A. Content Fidelity
- **Claim & Witnesses**: `content/scenes/mindfulness.scene.mjs:10-11` cites `C11-003-R9-01` and `["E17-MN10", "E17-MA98"]`, matching `scripts/data/claims-registry.mjs:4272-4280` (`scopeStatus: "CORE"`).
- **Literal Substring Verification**:
  - `cards[0..3]` (`content/scenes/mindfulness.scene.mjs:18-21`, `field: "mindfulnessRows"`): `label` and `snippet` match `C11-003-R9-01.mindfulnessRows[key].label` and `.common` verbatim (`claims-registry.mjs:4284-4305`).
  - `quotes` (`36-37`) and `claimQuotes` (`40`): all 3 snippets are literal substrings of their cited `support` / `statement` fields (`evidence-registry.mjs:9745, 9799`; `claims-registry.mjs:4273`).
  - `closing.limits` (`33`): verbatim match to `C11-003-R9-01.limitations` (`claims-registry.mjs:4276`).
  - `extras.witnessLabels` (`48-51`): both titles match `evidence-registry.mjs:9741, 9796` verbatim.
- **Special Checks (Attainment, Adaptation Labels, Traditions)**:
  - Never claims or implies meditative attainment (`mindfulness.scene.mjs:31`: `"本頁不測量心情，也不判定修習程度。"`; `82`: `"這裡只記錄你把哪張卡翻開讀過，不測量心情，也不判定修習程度。"`; `33`: `"不測量讀者的心、不判定五蓋已永斷、不承諾修證。"`).
  - Modern adaptation labelled (`labels: ["現代改編", "翻卡示意"]`, `text.tag: "現代改編／示意"`, `text.modelTag: "翻卡示意"`).
- **Findings**:
  1. **Legacy metaphor mismatch in `closing.limits` (MINOR)** — `content/scenes/mindfulness.scene.mjs:33` and `s/mindfulness.html:57`:
     - Quoted string: `"虛構自修室只是辨識與留存記錄的示意；不測量讀者的心、不判定五蓋已永斷、不承諾修證。"`
     - Copied verbatim from `claims-registry.mjs:4276`, whereas the scene presents four cards on a table (`"桌上放著四張卡"`), not a study room (`自修室`).
     - **Suggested Fix**: Align `C11-003-R9-01.limitations` in the registry (via separate registry ticket).

### B. Interaction Quality
- **Verb & State**: `TURN` turns one card face-up at a time; `RETRY` (`把這張翻回去`) flips it back while keeping `turned`; `RESET` (`全部重來`) resets all four.
- **No-JS Reading**: `s/mindfulness.html:25-75` has complete static frames, `#story`, `#after`, and `#sources`.
- **Findings**:
  1. **`readpanel` attaches a `click` listener to a non-keyboard-focusable `<div>` (MINOR)** — `runtime/stages/mindfulness.view.mjs:69, 278-282`:
     - Line 69 creates `const readpanel = el_(doc, "div", { class: "mindfulness-readpanel", "data-readpanel": "1", "data-act-panel": "read" }, ...)`, and line 278 binds `on(readpanel, "click", ...)` to set `caption` and announce `text.readHint`.
     - Unlike `windowBtn`, `boardBtn`, `ringBtn`, and `shelfBtns` in the other four scenes—which are `<button>` elements—`readpanel` is a plain `<div>` without `tabindex` or `role="button"`, violating the file header contract (`mindfulness.view.mjs:2`: `"Every action is a real <button>"`) and leaving mouse-click hint feedback unreachable by keyboard.
     - **Suggested Fix**: Either make `readpanel` a `<button type="button">` (matching `windowBtn`/`boardBtn`/`ringBtn`/`shelfBtn`) or remove the `click` handler if it is purely a static reading region + drop zone.
  2. **Duplicate rendering of the active card's snippet (MINOR)** — `runtime/stages/mindfulness.view.mjs:57-58, 66-68, 154-160`:
     - Turning a card updates `readText`/`readCite` inside `readpanel` AND sets `u.src.hidden = false` directly below `readpanel` (`srcsHost`), displaying the identical `card.snippet` and `sourceCaption(card)` twice consecutively.
     - **Suggested Fix**: Remove the redundant `srcsHost` (`u.src`) copy since `readpanel` already renders the active card's snippet and citation.
  3. Cross-scene findings #1 (`swallowClick`, `runtime/stages/mindfulness.view.mjs:230,262,271,279`) and #2 (`closeHead.focus()` immediately pulls focus off the 4th card's `readpanel` upon turning the 4th card, `runtime/stages/mindfulness.view.mjs:189`).
- **Unverified / NOT_RUN**: Live browser rendering at 320/390/1440px, pointer drag, contrast check, screen reader, audio, unit tests.

---

## 5. `jhana` — 四禪 (`C11-003-R9-02`) — Verdict: **MINOR**

### A. Content Fidelity
- **Claim & Witnesses**: `content/scenes/jhana.scene.mjs:10-11` cites `C11-003-R9-02` and `["E17-MN39-JHANA", "E17-MA98-JHANA", "E17-DN33-JHANA", "E17-DA9-JHANA", "E17-SN458-JHANA"]`, matching `scripts/data/claims-registry.mjs:4309-4320` (`scopeStatus: "CORE"`).
- **Literal Substring Verification**:
  - `cards[0..7]` (`content/scenes/jhana.scene.mjs:20-27`, `field: "story"`): all 8 snippets (4 formula summaries + 4 simile summaries) are literal substrings of `C11-003-R9-02.story` (`claims-registry.mjs:4311`).
  - `quotes` (`42-46`): all 5 snippets (`field: "support"`) are literal substrings of their cited witness's `support` field (`evidence-registry.mjs:9853, 9907, 9961, 9984, 10009`).
  - `closing.limits` (`39`): verbatim match to `C11-003-R9-02.limitations` (`claims-registry.mjs:4313`).
  - `extras.witnessLabels` (`54-60`): all 5 titles match `evidence-registry.mjs:9849, 9904, 9957, 9980, 10005` verbatim.
- **Special Checks (Formula & Simile Layer Separation, Attainment, Adaptation Labels)**:
  - **Formula vs. simile separation**: Enforced across data, reducer, and UI:
    - `jhana.scene.mjs:19-28` partitions `cards` with `shelf: "formula"` vs `shelf: "simile"`.
    - `runtime/stages/jhana.mjs:28-37, 85` enforces `if (CARD_SHELF[card] !== shelf) return game;`.
    - `runtime/stages/jhana.view.mjs:52-81, 207-212` separates card groups (`公式卡`, `譬喻卡`) and shelf buttons (`公式架`, `譬喻架`), announcing `wrongShelfFormula` / `wrongShelfSimile` on cross-layer drops.
    - `jhana.scene.mjs:37, 99` explicitly explain that the two layers and their texts are kept separate and never merged.
  - **Attainment**: Explicitly disclaimed (`closing.limits`: `"譬喻是古代教學文學，不是操作指令或腦科學模型；圖形覆蓋程度不測量禪定，不以點擊、時間或感受給修證評級。"`).
  - **Modern adaptation labelled**: `labels: ["示意模型", "現代改編"]`, `text.tag: "現代改編／示意"`, `text.modelTag: "示意模型"`.
- **Findings**:
  1. **Legacy phrasing in `closing.limits` (MINOR)** — `content/scenes/jhana.scene.mjs:39` and `s/jhana.html:59`:
     - Quoted string: `"圖形覆蓋程度不測量禪定，不以點擊、時間或感受給修證評級。"`
     - Copied verbatim from `claims-registry.mjs:4313`, referring to `"圖形覆蓋程度"` while the current UI uses two shelves (`公式架`/`譬喻架`) rather than a coverage graphic.
     - **Suggested Fix**: Align `C11-003-R9-02.limitations` in the registry (via separate registry ticket).

### B. Interaction Quality
- **Verb & State**: `SET_ON` places each card onto its matching shelf (`formula` or `simile`); `RETRY` (`收回這一張`) returns `game.front` to the table; `RESET` (`全部重來`) resets all 8 cards.
- **Keyboard & Tap Alternative**: All 8 cards, both `shelfBtns`, `bRetry`, `bReset`, and `bAgain` are `<button>`s. Pressing a card button dispatches `SET_ON` with `shelfOf(card)`.
- **No-JS Reading**: `s/jhana.html:25-92` has complete static frames, `#story`, `#after`, and `#sources`.
- **Findings**:
  1. **`.jhana-srcs` lists all 8 card snippets in one flat grid without layer headings (MINOR)** — `runtime/stages/jhana.view.mjs:50, 62-67`:
     - `srcsHost` appends all 8 `<p class="jhana-cardsrc">` items directly into `.jhana-srcs` (`grid-template-columns: 1fr 1fr`, `jhana.style.mjs:44`) without subheadings separating `"公式卡"` snippets from `"譬喻卡"` snippets (unlike `cardsHost`, which inserts `.jhana-grouphead` headings at `jhana.view.mjs:57`). Each `<p>` remains separate and unmerged, so this is a minor visual/structural clarity gap.
     - **Suggested Fix**: Add `"公式架｜出處摘要"` and `"譬喻架｜出處摘要"` group headings (or separate containers) inside `srcsHost` to mirror the two-layer shelf separation.
  2. Cross-scene findings #1 (`swallowClick`, `runtime/stages/jhana.view.mjs:246,279,288,297`) and #2 (`closeHead.focus()`, `runtime/stages/jhana.view.mjs:194`).
- **Unverified / NOT_RUN**: Live browser rendering at 320/390/1440px, pointer drag, contrast check, screen reader, audio, unit tests.
