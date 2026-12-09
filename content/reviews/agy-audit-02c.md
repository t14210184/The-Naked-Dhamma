# Independent Audit Report — Group 02c (`rahula` .. `velama`)

- **Task ID**: `r11-agy-audit-20261209-02` | **Slot**: `c`
- **Verified Base SHA**: `4963f0f40b731c4a396dd4595297e50ea5d99f00`
- **Audited Scenes (11)**: `rahula`, `robe`, `salt`, `saw`, `sigala`, `sivaka`, `teacher`, `ten-deeds`, `tracks`, `two-arrows`, `velama`
- **Audit Method & `NOT_RUN` Scope**:
  - **Audited by reading only**: All 11 scene descriptors (`content/scenes/<id>.scene.mjs`), stage reducers/views/models/art (`runtime/stages/<id>*.mjs`), stage styles (`assets/v2/rahula/rahula.style.mjs`, `assets/v2/tracks/tracks.style.mjs`, `runtime/stages/<id>.style.mjs`), built pages (`s/<id>.html`), shared runtime/CSS (`scripts/build-v2.mjs`, `runtime/boot.mjs`, `runtime/ui/v2.css`, `runtime/core/*`, `runtime/ui/*`, `runtime/view2d/paper.mjs`), and data registries (`scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`, `scripts/data/parallel-alignments.mjs`).
  - **Chromium e2e (`NOT_RUN`)**: Shell commands are disabled by dispatch policy, so Chromium headless rendering, computed styles at 320/390/1440px, and DOM runtime interaction tests were not executed.
  - **Unit tests (`NOT_RUN`)**: `tests/v2/<scene>/*.test.mjs` and `tests/v2/run.mjs` were not executed (shell commands disabled by policy).
  - **Human / real-device / screen-reader / audio checks (`NOT_RUN`)**.

---

## Summary Table

| Scene | Claim ID | Witnesses | Verdict | Key Findings |
| :--- | :--- | :--- | :--- | :--- |
| `rahula` | `C05-001-R9-01` | `E08-MN61`, `E08-MA14`, `E08B-T1442` | **PASS** | Content and interaction criteria satisfied by reading; runtime/e2e `NOT_RUN`. |
| `robe` | `C00-006-R9-01` | `E00-MN142`, `E00-MA180` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/robe.style.mjs:22`). |
| `salt` | `C00-011-R9-01` | `E00-AN3.100`, `E00-MA11` | **MINOR** | `saidNote` mislabels registry summaries as `原句` (`content/scenes/salt.scene.mjs:75`); `opacity:.55` on idle button (`runtime/stages/salt.style.mjs:21`). |
| `saw` | `C13-005-R9-01` | `E81-MN21`, `E81-MA193` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/saw.style.mjs:21`). |
| `sigala` | `C15-001-R9-01` | `E22-DN31`, `E22-DA16`, `E22-MA135` | **MAJOR** | Active compass marker `<text>` hard-codes `fill:"#3a2a1c"` (`runtime/stages/sigala.view.mjs:87`) over `--s-accent` (`#7a4a1c` in light mode), ~2.1:1 contrast; `opacity:.55` on idle button (`runtime/stages/sigala.style.mjs:24`). |
| `sivaka` | `C00-019-R9-01` | `E00-SIVAKA-SN3621`, `E00-SIVAKA-SA977` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/sivaka.style.mjs:35`). |
| `teacher` | `C03-001-R9-01` | `E06-MN47`, `E06-MA186` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/teacher.style.mjs:21`). |
| `ten-deeds` | `C00-016-R9-01` | `E00-AN10.176`, `E00-SA1039`, `E00-MN41`, `E00-SA1042` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/ten-deeds.style.mjs:21`). |
| `tracks` | `C00-007-R9-01` | `E00-MN27`, `E00-MA146` | **MAJOR** | Hard-coded light palette in `assets/v2/tracks/tracks.style.mjs` fails dark-mode and light-mode contrast: `.tk-board h3` uses `#556530` on `#1b1713` (~2.5:1); `.tk-chip` uses `#b5573a` on `#fff1e6` (~4.3:1). |
| `two-arrows` | `C00-023-R9-01` | `E00-ARROWS-SN366`, `E00-ARROWS-SA470` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/two-arrows.style.mjs:25`). |
| `velama` | `C00-002-R9-01` | `E00-AN9.20`, `E00-MA155` | **MINOR** | Idle clickable retry/rest control uses `opacity:.55` (`runtime/stages/velama.style.mjs:22`). |

---

## Per-Scene Audit Details

### 1. `rahula` — Verdict: **PASS**

- **A. Content fidelity**:
  - Claim `C05-001-R9-01` and witnesses `E08-MN61`, `E08-MA14`, `E08B-T1442` are all `CORE` entries.
  - All blockquotes in `s/rahula.html:56-80` match their cited `support`, `independence`, `differences`, `story`, and `limitations` fields verbatim and carry the `登錄摘要，不是經文原句` footer.
  - Vessel sequences are kept separated under their respective source titles: MN 61 Pali (`ṭhapetvā、chaḍḍetvā、nikkujjitvā、ukkujjitvā`, matching `scripts/data/parallel-alignments.mjs:720`), MA 14 Chinese (`瀉留少水、盡瀉棄、覆著地、發令仰`, matching `scripts/data/parallel-alignments.mjs:732`), and T1442 (`留少水、瀉盡、傾側、覆地`, matching `E08B-T1442.support` with explicit erratum `登錄書目作卷24，依X-1勘誤`, `s/rahula.html:32,98-99`).
  - Elephant simile (`王象護鼻／連鼻也用的比喻`) and verse distribution differences are preserved without fabricating interactive elephant scenes (`s/rahula.html:33`). Modern 7-frame storyboard and broken-cup analogy are labelled `現代改編／示意` (`s/rahula.html:27-35`). No invented Buddha face (`runtime/stages/rahula.art.mjs:3-4`) or invented dialogue.
- **B. Interaction quality (by reading)**:
  - Two connected stages use one primary verb each (`傾` for emptying the vessel step-by-step; `照` for inspecting pre-act, mid-act, and post-act reflection without rewriting past events). Supports retry (`RESET_VESSEL` / `RESET_MIRROR`) and full `RESET`.
  - Real `<button>` controls provide keyboard path and tap alternative to drag; `runtime/stages/rahula.view.mjs` layers theme variables (`--ink`, `--surface`, `--note`, `--accent`) and dark-mode overrides over `assets/v2/rahula/rahula.style.mjs`. Comfort mode (`>=28px` text, `>=56px` controls) and reduced motion are supported; verified `runtime/stages/rahula.art.mjs:1-188` contains zero `<text>` SVG elements that `html.comfort .rh *` could oversize. Complete no-JS reading in `s/rahula.html:26-100`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**: None.

---

### 2. `robe` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-006-R9-01` and witnesses `E00-MN142`, `E00-MA180` are `CORE`.
  - Quoted witness snippets (`"新衣三求、養育與法恩"`, `"新金縷衣三求、養育與法恩"`, `s/robe.html:54-55,76`) are literal substrings of `E00-MN142.support` and `E00-MA180.support`, labelled `登錄摘要，不是經文原句`.
  - Speaker divergence (Ānanda vs Buddha stating Dharma benefits) and differing list orders/counts (`十四私施`/`七施眾` vs `施眾`/`私施`) are kept separated (`s/robe.html:44`). All storyboard frames and `你看到的` explicitly state `（示意）` / `現代改編／示意` (`s/robe.html:27-34,53`).
- **B. Interaction quality (by reading)**:
  - Single verb (lifting the robe toward Buddha vs toward Saṅgha to compare individual vs communal giving flows without ranking or comparing outcomes). Visible state change, retry/reset, real `<button>` keyboard controls, theme CSS variables for light/dark contrast, comfort mode, reduced motion, and complete no-JS fallback (`s/robe.html:26-76`).
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/robe.style.mjs:22` applies `opacity:.55` when the retry/rest button is in its idle state, yet the button remains clickable to announce why nothing happened (~3.6:1 contrast in light mode, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/robe.style.mjs:22` with full-opacity `--ink` text and a dashed border or `--note` fill to convey idle state while keeping contrast >= 4.5:1 in both themes.

---

### 3. `salt` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-011-R9-01` and witnesses `E00-AN3.100`, `E00-MA11` are `CORE`.
  - Quoted snippets (`"受報與修習條件、鹽塊與恆河"`, `"修身戒心慧、壽命短長、少水恆河"`, `s/salt.html:54-55,76`) are literal substrings of the cited `support` fields, and `runtime/stages/salt.view.mjs:153` explicitly cites them with `"登錄摘要，不是經文原句｜"`.
  - **Defect**: `content/scenes/salt.scene.mjs:75` sets `saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。"`, describing the quotes as `原句` rather than `摘要`. Similarly, `content/scenes/salt.scene.mjs:19` (`s/salt.html:33`) states `"鹽水是比喻，經文原句見下方出處。（示意）"`. Calling `evidence.support` summaries `原句` contradicts `runtime/stages/salt.view.mjs:153` (`"登錄摘要，不是經文原句"`) and `scripts/build-v2.mjs`.
- **B. Interaction quality (by reading)**:
  - Single verb (pouring one fixed measure of salt into a small cup vs a river) carries the parable's point directly with clear visual and textual consequence, explicit disclaimer that concentration math is illustrative rather than karmic measurement (`s/salt.html:53,56`), retry/reset, keyboard `<button>` path, theme variables, comfort mode, reduced motion, and complete no-JS fallback (`s/salt.html:26-76`).
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Registry summaries mislabelled as `原句`**:
     - `content/scenes/salt.scene.mjs:75`: `saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。"`
     - `runtime/stages/salt.view.mjs:153`: `... "登錄摘要，不是經文原句｜" + text.witnessSource(...)`
     - `s/salt.html:33`: `"鹽水是比喻，經文原句見下方出處。（示意）"`
  2. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/salt.style.mjs:21` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Change `原句` in `content/scenes/salt.scene.mjs:75` (`saidNote`) and `content/scenes/salt.scene.mjs:19` (`staticFrame` 5) to `摘要` / `登錄摘要（非經文逐字）` (matching the wording pattern used in `saw`/`sigala`/`sivaka`/`teacher`/`two-arrows`), and rebuild `s/salt.html`.
  - Replace `opacity:.55` at `runtime/stages/salt.style.mjs:21` with >= 4.5:1 idle button styling.

---

### 4. `saw` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C13-005-R9-01` and witnesses `E81-MN21`, `E81-MA193` are `CORE`.
  - Quoted snippets (`"三次晚起令平日溫和名聲破滅"`, `"三次晚起及名聲逆轉"`, `s/saw.html:54-55,76`) match `E81-MN21.support` and `E81-MA193.support` verbatim and are labelled `登錄摘要，不是經文原句`.
  - MN21 vs MA193 variations (five speech criteria order, simile order, ending) are preserved separately; explicit safeguard states the saw simile does not endorse enduring violence (`絕非要求受害者忍受暴力、放棄逃離、求援、依法處理或辨別事實`, `s/saw.html:56`), and violence is not depicted (`s/saw.html:53`). Modern storyboard and panels are labelled `（示意）` / `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Sequential panel placement with both click/tap and button placement alternatives, displaying the saw-limit safeguard directly beside panel 3, retry/reset, keyboard `<button>` controls, theme variables, comfort mode, reduced motion, and no-JS reading in `s/saw.html:26-76`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/saw.style.mjs:21` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/saw.style.mjs:21` with >= 4.5:1 idle button styling.

---

### 5. `sigala` — Verdict: **MAJOR**

- **A. Content fidelity**:
  - Claim `C15-001-R9-01` and witnesses `E22-DN31`, `E22-DA16`, `E22-MA135` are `CORE`.
  - All 3 `quotes` (`"父臨終囑咐、清晨禮六方與佛陀問答"`, `"善生沐浴後禮方、父親遺命、佛陀解說"`, `"父親遺教、沐浴著新衣持草葉向六方行禮"`, `s/sigala.html:54-56,82`) match `support` verbatim. All 18 direction-duty rows keep DN31, DA16, and MA135 strictly separated (including MA135 swapping North/Down vs DN31/DA16 and differing item counts, `s/sigala.html:44,53`). Modern framing is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Single verb (selecting each direction to inspect the paired reciprocal duties within the chosen witness, and switching texts without merging) carries the parable's point; retry/reset, keyboard `<button>` path, comfort mode, reduced motion, and no-JS reading (`s/sigala.html:26-82`) are present.
  - **Defect**: In `runtime/stages/sigala.style.mjs:40`, `.sigala [data-active="1"] .s-marker-dot{fill:var(--s-accent)}` changes the SVG circle fill to `var(--s-accent)` (`#7a4a1c` in light mode per `runtime/ui/v2.css:2`), while `runtime/stages/sigala.view.mjs:87` hard-codes the direction label inside that circle to `fill: "#3a2a1c"`. Dark brown `#3a2a1c` on `#7a4a1c` yields ~2.1:1 contrast in light theme, failing >= 4.5:1.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MAJOR — Active compass marker `<text>` fails light-theme contrast (~2.1:1)**:
     - `runtime/stages/sigala.view.mjs:87`: `const t = h(doc, "text", { x: p.x, y: p.y + 4, "text-anchor": "middle", "font-size": "12", fill: "#3a2a1c" });`
     - `runtime/stages/sigala.style.mjs:40`: `.sigala [data-active="1"] .s-marker-dot{fill:var(--s-accent)}`
     - `runtime/ui/v2.css:2`: `:root{...--accent:#7a4a1c;--on-accent:#fff;...}`
  2. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/sigala.style.mjs:24` applies `opacity:.55` on the idle clickable button.
- **Suggested fix**:
  - In `runtime/stages/sigala.style.mjs`, add `.sigala [data-active="1"] text{fill:var(--on-accent,#fff)}` (and ensure `--s-accent` / `--on-accent` contrast >= 4.5:1 in both light and dark modes).
  - Replace `opacity:.55` at `runtime/stages/sigala.style.mjs:24` with >= 4.5:1 idle button styling.

---

### 6. `sivaka` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-019-R9-01` and witnesses `E00-SIVAKA-SN3621`, `E00-SIVAKA-SA977` are `CORE`.
  - All 3 `quotes` (`"膽汁等、親知與世間所知"`, `"自害他害、節氣等與駁一切宿因"`, `"不能把一切感受武斷地歸為過去所作"`, `s/sivaka.html:54-56,77`) match cited `support` / `statement` fields verbatim and carry `登錄摘要，不是經文原句`. SN 36.21 vs SA 977 lists and endings (lay follower vs monastic liberation) remain separated (`s/sivaka.html:44`). Modern case-file cards and storyboards are labelled `（示意）` / `現代改編`.
- **B. Interaction quality (by reading)**:
  - Placing condition cards onto the board shows karma as one condition among observable factors rather than sole cause; supports button/tap alternative to drag, undo/remove card, reset, keyboard `<button>` controls, theme CSS variables, comfort mode, reduced motion, and no-JS reading in `s/sivaka.html:26-77`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/sivaka.style.mjs:35` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/sivaka.style.mjs:35` with >= 4.5:1 idle button styling.

---

### 7. `teacher` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C03-001-R9-01` and witnesses `E06-MN47`, `E06-MA186` are `CORE`.
  - All 4 `quotes` (`"不能知他心而查驗如來"`, `"親問、聞法與親身理解，建立有根據的信心"`, `"不知他心，眼知色耳聞聲"`, `"問理由、聞法與理解而生靖信"`, `s/teacher.html:54-57,78`) match `E06-MN47.support` and `E06-MA186.support` verbatim. MA 186 variant `"非為災患故入此禪也"` is preserved without emendation (`s/teacher.html:44`). Modern notebook framing is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Single verb (recording observable eye/ear speech-and-conduct notes across three time spans, showing inner mind cannot be directly read) carries the parable's point; retry/reset, keyboard `<button>` controls, theme variables, comfort mode, reduced motion, and no-JS reading in `s/teacher.html:26-78`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/teacher.style.mjs:21` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/teacher.style.mjs:21` with >= 4.5:1 idle button styling.

---

### 8. `ten-deeds` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-016-R9-01` and witnesses `E00-AN10.176`, `E00-SA1039`, `E00-MN41`, `E00-SA1042` are `CORE`.
  - All 4 `quotes` (`"觸地、牛糞、青草等不能取代身語意行為"`, `"清淨儀式與身語意行為的區分"`, `"分別列身三、語四、意三的不善與善"`, `"十不善與十善以首末省略中間各項"`, `s/ten-deeds.html:54-57,88`) match cited `support` fields verbatim. SA 1042's elision (`首末省略`) is not filled from MN 41 or late Mahāyāna texts (`s/ten-deeds.html:44,81`). Modern tray/card UI is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Sorting action cards into body/speech/mind trays (with button/tap alternative to drag), returning misplaced items with registry explanation, retry/reset, keyboard `<button>` path, theme variables, comfort mode, reduced motion, and no-JS reading in `s/ten-deeds.html:26-88`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/ten-deeds.style.mjs:21` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/ten-deeds.style.mjs:21` with >= 4.5:1 idle button styling.

---

### 9. `tracks` — Verdict: **MAJOR**

- **A. Content fidelity**:
  - Claim `C00-007-R9-01` and witnesses `E00-MN27`, `E00-MA146` are `CORE`.
  - `quotes`, `witnessLabels`, and MN 27 / MA 146 distinctions match cited registry entries literally without merging traditions; tracker-notebook framing is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Single verb (examining elephant-track clues step by step while withholding premature certainty `還不能確定`), reset, real `<button>` controls, keyboard reachability, comfort mode, reduced motion, and no-JS reading in `s/tracks.html`.
  - **Defect**: `assets/v2/tracks/tracks.style.mjs:4` overrides root/theme colors with hard-coded light palette tokens (`--ink:#3b2a1a;--paper:#fff8e3;--paper2:#f6e8c2;--edge:#8a5a3c;--ochre:#c8923f;--moss:#556530;--ind:#35457a;--terra:#b5573a`) instead of inheriting `runtime/ui/v2.css` theme variables:
    1. `<section class="tk-board">` (`runtime/stages/tracks.view.mjs:118`) has no background fill, so in dark theme (`html[data-theme=dark]` `--bg:#1b1713` from `runtime/ui/v2.css:3`), `.tk-board h3` (`assets/v2/tracks/tracks.style.mjs:41`, `color:var(--moss)`, `#556530`) renders directly on `#1b1713` (~2.5:1 contrast, failing >= 4.5:1).
    2. `.tk-chip` (`assets/v2/tracks/tracks.style.mjs:16`) sets `color:var(--terra);background:#fff1e6` (`#b5573a` on `#fff1e6`, ~4.3:1 contrast, below 4.5:1).
    3. `.tk-note` (`assets/v2/tracks/tracks.style.mjs:52`) sets `color:#8a7a68` on `rgba(255,253,240,.6)`, though only decorative `…` is shown before `data-on="1"`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MAJOR — Hard-coded light-mode colors fail contrast in dark mode and on chip**:
     - `assets/v2/tracks/tracks.style.mjs:4`: `.tk-root{--ink:#3b2a1a;--paper:#fff8e3;--paper2:#f6e8c2;--edge:#8a5a3c;--ochre:#c8923f;--moss:#556530;--ind:#35457a;--terra:#b5573a;`
     - `assets/v2/tracks/tracks.style.mjs:41`: `.tk-lit h3,.tk-board h3,.tk-closing h3{margin:0 0 4px;font-size:1em;color:var(--moss)}`
     - `runtime/stages/tracks.view.mjs:118`: `<section class="tk-board" aria-label="${esc(U.noteHeading)}"><h3>${esc(U.noteHeading)}</h3>`
     - `runtime/ui/v2.css:3`: `html[data-theme=dark]{--bg:#1b1713;--ink:#efe6d8;--muted:#cdbfa9;--surface:#26201a;...}`
     - `assets/v2/tracks/tracks.style.mjs:16`: `.tk-chip{display:inline-block;border:2px dashed var(--terra);color:var(--terra);background:#fff1e6;...}`
- **Suggested fix**:
  - Map `.tk-root` text/surface/accent variables to `runtime/ui/v2.css` theme variables (`var(--ink)`, `var(--surface)`, `var(--note)`, `var(--line)`, `var(--accent)`) with explicit `html[data-theme=dark]` support, give `.tk-board` an opaque `var(--surface)` background or lightened dark-mode `--moss` (>= 4.5:1 on `#1b1713`), and darken `.tk-chip` text (or use `var(--ink)` / `#8f3b22`) on `#fff1e6` so contrast is >= 4.5:1.

---

### 10. `two-arrows` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-023-R9-01` and witnesses `E00-ARROWS-SN366`, `E00-ARROWS-SA470` are `CORE`.
  - Quoted snippets (`"明分身受及心受；苦受後瞋恚、欲樂貪著、對不苦不樂受的無明"`, `"正文以雙毒箭、一毒箭比較身受與心受，明列貪使、恚使、癡使及受的集滅味患離"`, `s/two-arrows.html:54-55,76`) match `support` fields verbatim. Differences (`先瞋恚再轉向欲樂` vs `先貪使再恚使` and `雙毒箭／一毒箭`) are kept separate; non-medical/non-blaming limits are preserved (`s/two-arrows.html:44,56`). Modern paper-card staging is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Separating first-arrow physical pain and second-arrow added mental distress clearly demonstrates the parable's distinction (physical discomfort remains even without the second arrow); retry/reset, keyboard `<button>` controls, theme variables, comfort mode, reduced motion, and no-JS reading in `s/two-arrows.html:26-76`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/two-arrows.style.mjs:25` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/two-arrows.style.mjs:25` with >= 4.5:1 idle button styling.

---

### 11. `velama` — Verdict: **MINOR**

- **A. Content fidelity**:
  - Claim `C00-002-R9-01` and witnesses `E00-AN9.20`, `E00-MA155` are `CORE`.
  - Quoted snippets (`"隨藍大施及過去世，供養、僧房、三歸五戒慈心與無常想"`, `"至心施、大施及過去世、四方僧房、三歸受戒"`, `s/velama.html:54-55,76`) match `support` fields verbatim. AN 9.20 and MA 155 gift lists and comparison ladders remain strictly separated (notably preserving that MA 155 stops its house-building comparison at `百辟支佛` and avoiding turning `女子` into a playful gift token, `s/velama.html:42,44`). Modern table/card staging is labelled `現代改編／示意`.
- **B. Interaction quality (by reading)**:
  - Placing each tradition's gift list onto separate left/right table slots alongside registry comparison cards lets readers compare lists without conflating traditions; retry/reset, keyboard `<button>` controls, theme variables, comfort mode, reduced motion, and no-JS reading in `s/velama.html:26-76`.
  - Chromium e2e, unit tests, and human/device checks: `NOT_RUN`.
- **Findings**:
  1. **MINOR — Low contrast on idle operable retry/rest button**: `runtime/stages/velama.style.mjs:22` applies `opacity:.55` on the idle clickable button (~3.6:1 light-mode contrast, below 4.5:1).
- **Suggested fix**:
  - Replace `opacity:.55` at `runtime/stages/velama.style.mjs:22` with >= 4.5:1 idle button styling.
