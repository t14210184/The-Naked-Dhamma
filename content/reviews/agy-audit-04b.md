# Independent Content-Fidelity and Interaction Audit (Batch 12 + Quest)

- **Audit Target**: `dhamma-gift`, `intention`, `middle`, `twin-sala`, `quest`
- **Base SHA**: `a78ab8e801c0160f099d2a00d38f3d6e3275a8ce`
- **Method**: Static read-only code & registry inspection (`scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`, `content/scenes/*.scene.mjs`, `runtime/stages/*.mjs`, `assets/v2/middle/track.svg`, `s/*.html`, `runtime/ui/v2.css`, `runtime/view2d/paper.mjs`).
- **Execution Status (`NOT_RUN`)**:
  - Unit tests (`tests/v2/<scene>/*.test.mjs`, `tests/v2/run.mjs`): **NOT_RUN** (shell commands disabled by policy).
  - Build / static scanner (`scripts/build-v2.mjs`): **NOT_RUN** (shell commands disabled by policy).
  - Live browser rendering & computed-style checks (320px / 390px / 1440px widths, light & dark themes, comfort mode, `prefers-reduced-motion`, drag-and-drop, keyboard focus): **NOT_RUN** (no browser/shell execution).
  - Human, real-device, screen-reader, and Web Audio playback checks: **NOT_RUN**.

---

## Summary Verdicts

| Scene | Content Fidelity (A) | Interaction Quality (B) | Overall Verdict | Key Findings |
| :--- | :--- | :--- | :--- | :--- |
| `dhamma-gift` | PASS | MAJOR | **MAJOR** | `.dhamma-gift-panel` sets inline `background:#f1e6cc` via `paperBackground()` while inheriting dark-mode `--ink` (`#efe6d8`), breaking contrast on panel text. |
| `intention` | PASS | MINOR | **MINOR** | Comfort-mode CSS rule `.intention-point{min-width:0}` overrides `button{min-width:56px}` by specificity; `calm()` does not read `ctx.comfort.on` directly. |
| `middle` | PASS | MAJOR | **MAJOR** | `.middle-panel` sets inline `background:#f1e6cc` via `paperBackground()` while inheriting dark-mode `--ink` (`#efe6d8`), breaking contrast on panel text. |
| `twin-sala` | PASS | MAJOR | **MAJOR** | `.twin-sala-panel` sets inline `background:#f1e6cc` via `paperBackground()` while inheriting dark-mode `--ink` (`#efe6d8`), breaking contrast on panel text. |
| `quest` | PASS | MINOR | **MINOR** | Operable `bReturn` button sets `aria-disabled="true"` when `game.at === null` instead of `data-idle`; drag listeners lack `window` fallback; `calm()` does not read `ctx.comfort.on` directly. |

---

## 1. `dhamma-gift`（法施與止息）

**Files Audited**:
- `content/scenes/dhamma-gift.scene.mjs`
- `runtime/stages/dhamma-gift.mjs`
- `runtime/stages/dhamma-gift.view.mjs`
- `runtime/stages/dhamma-gift.style.mjs`
- `s/dhamma-gift.html`

**Overall Verdict**: **MAJOR**

### A. Content Fidelity — PASS
- **Claim & Witnesses**: `content/scenes/dhamma-gift.scene.mjs:11-12` cites `C00-022-R9-01` and `["E00-DHAMMA-DHP354", "E00-DHAMMA-UV2631"]`, matching `R9_CORE_CLAIMS` (`scripts/data/claims-registry.mjs:3954-4011`).
- **Points & Cards**:
  - `points` (`dhamma-gift.scene.mjs:17-23`) match `C00-022-R9-01.meritComparison.rows` (`法施`, `法味`, `喜法`, `忍耐之力`, `渴愛止息`).
  - All 10 `cards` (`dhamma-gift.scene.mjs:27-38`) are exact `meritReading.rows[*].body` strings from `E00-DHAMMA-DHP354` (`evidence-registry.mjs:8757,8763,8769,8775,8781`) and `E00-DHAMMA-UV2631` (`evidence-registry.mjs:8816,8822,8828,8834,8840`), placed in separate tradition columns and never merged.
- **Quotes, Labels, Apparatus**:
  - `quotes` (`dhamma-gift.scene.mjs:51-54`) are literal substrings of `E00-DHAMMA-DHP354.support` (`"法施、法味、法喜與渴愛止息四句"`) and `E00-DHAMMA-UV2631.support` (`"兩讀均比較法施與喜法、忍耐之力、渴愛止息"`).
  - `claimQuotes[0]` (`dhamma-gift.scene.mjs:55-57`) is a literal substring of `C00-022-R9-01.differences` (`"梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本"`).
  - `extras.witnessLabels` (`dhamma-gift.scene.mjs:64-67`) match `evidence.title` verbatim (`"《法句經》第354偈"`, `"Udānavarga 涅槃品第31偈"`).
  - `extras.differences` (`dhamma-gift.scene.mjs:69`) and `closing.limits` (`dhamma-gift.scene.mjs:49`) match `C00-022-R9-01.differences` and `C00-022-R9-01.limitations` verbatim.
  - `s/dhamma-gift.html` renders the verbatim `statement`, `story`, `differences`, `limitations`, and witness cards. Modern adaptation UI is labelled `現代改編／示意` / `示意模型` / `（登錄摘要，非經文逐字）`.

### B. Interaction Quality — MAJOR
- **MAJOR — Hardcoded light paper background breaks dark-theme text contrast**:
  - **Location**: `runtime/stages/dhamma-gift.view.mjs:48`, `runtime/stages/dhamma-gift.style.mjs:10-11,20`, `runtime/view2d/paper.mjs:15,73-78`, `runtime/ui/v2.css:3-4`
  - **Evidence**:
    - `dhamma-gift.view.mjs:48`: `const panel = el_(doc, "section", { class: "dhamma-gift-panel", "aria-label": text.panelLabel, style: \`background:${paperBackground()}\` });`
    - `paper.mjs:15,73`: `paperBackground(color = PAPER.cream, seed = 5)` hardcodes `#f1e6cc`.
    - `dhamma-gift.style.mjs:10-11`: `.dhamma-gift{--dg-ink:var(--ink,#2a2118); ... color:var(--dg-ink); ...}` and `.dhamma-gift-panel` sets no `color` override.
    - `v2.css:3-4`: In dark theme, `--ink` is `#efe6d8`.
    - Inside `.dhamma-gift-panel`, `panelTitle` (`"偈句卡與對照表"`, line 47) and `.dhamma-gift-note` (`"可以用手拖卡片到對照表放開，也可以按卡片鈕，效果一樣。"`, line 63, with `opacity:.85`) render `#efe6d8` text directly onto `#f1e6cc` background (~1.01:1 contrast, far below 4.5:1).
  - **Suggested Fix**: Remove `style="background:${paperBackground()}"` from `.dhamma-gift-panel` and style `.dhamma-gift-panel` with `background: var(--dg-surface); color: var(--dg-ink);` in `dhamma-gift.style.mjs` (matching the pattern used in `intention.style.mjs:23`).
- **MINOR — `calm()` does not directly inspect `ctx.comfort.on`**:
  - **Location**: `runtime/stages/dhamma-gift.view.mjs:118`
  - **Evidence**: `const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));`
  - **Suggested Fix**: Check `!!(ctx.reducedMotion || (ctx.comfort && ctx.comfort.on) || html.classList.contains("comfort") || (mq && mq.matches))` so a harness passing `ctx.comfort = { on: true }` without `reducedMotion` or `html.comfort` still sets `data-calm="1"`.
- **Other Interaction Checks (by code reading)**:
  - One verb (`放` / `PLACE`), side-by-side non-merged rows, visible consequences, `RETRY` (`data-idle`), `RESET`, `<button>` tap/keyboard alternatives to drag, no-JS `s/dhamma-gift.html`, `overflow-wrap:anywhere` / `min-width:0` on 2-column grids, and comfort-mode motion/size rules are all present in code. Runtime execution is **NOT_RUN**.

---

## 2. `intention`（意向）

**Files Audited**:
- `content/scenes/intention.scene.mjs`
- `runtime/stages/intention.mjs`
- `runtime/stages/intention.view.mjs`
- `runtime/stages/intention.style.mjs`
- `s/intention.html`

**Overall Verdict**: **MINOR**

### A. Content Fidelity — PASS
- **Claim & Witnesses**: `content/scenes/intention.scene.mjs:10-11` cites `C00-020-R9-01` and `["E00-INTENT-AN663", "E00-INTENT-MA111"]`, matching `R9_CORE_CLAIMS` (`claims-registry.mjs:3866-3920`).
- **Points**:
  - `arising` (`intention.scene.mjs:20`): `"兩本都以接觸（漢譯更樂）為業生起的條件"` -> literal substring of `C00-020-R9-01.story` (`claims-registry.mjs:3910`).
  - `diversity` (`intention.scene.mjs:21`): `"共同的起因、差異、止息和八正道骨架可以並讀"` -> literal substring of `C00-020-R9-01.differences` (`claims-registry.mjs:3911`).
  - `result` (`intention.scene.mjs:22`): `"有何差異與果報"` -> literal substring of `C00-020-R9-01.story` (`claims-registry.mjs:3910`).
  - `cessation` (`intention.scene.mjs:23`): `"指出觸的止息與業的止息"` -> literal substring of `C00-020-R9-01.story` (`claims-registry.mjs:3910`).
  - `path` (`intention.scene.mjs:24`): `"止息及通向止息之道"` -> literal substring of `C00-020-R9-01.statement` (`claims-registry.mjs:3909`).
- **Quotes, Labels, Apparatus**:
  - `quotes` (`intention.scene.mjs:38-41`): `"33.3–5 意向與身語意"` (`E00-INTENT-AN663.support`, `evidence-registry.mjs:8576`) and `"600a23–26 思、已思業、更樂"` (`E00-INTENT-MA111.support`, `evidence-registry.mjs:8640`).
  - `claimQuotes[0]` (`intention.scene.mjs:43`): `"意向與有意行為是重要內容"` (`C00-020-R9-01.statement`, `claims-registry.mjs:3909`).
  - `extras.witnessLabels` (`intention.scene.mjs:51-54`) match `evidence.title` verbatim (`"《增支部》6.63 Nibbedhikasutta"`, `"《中阿含經》第111經《達梵行經》"`).
  - `extras.differences` (`intention.scene.mjs:56`) and `closing.limits` (`intention.scene.mjs:36`) match `C00-020-R9-01.differences` and `C00-020-R9-01.limitations` verbatim.
  - `s/intention.html` matches registry fields verbatim; modern adaptation is labelled (`現代改編／示意`, `示意模型`, `（登錄摘要，非經文逐字）`).

### B. Interaction Quality — MINOR
- **MINOR — Comfort-mode `min-width: 0` overrides `min-width: 56px` on `.intention-point`**:
  - **Location**: `runtime/stages/intention.style.mjs:61-62`
  - **Evidence**:
    - Line 61: `html.comfort .intention button{min-height:56px;min-width:56px}` (specificity `(0,2,2)`)
    - Line 62: `html.comfort .intention .intention-point{min-width:0}` (specificity `(0,3,1)`)
    - Line 62 has higher specificity than line 61 (and `v2.css:32`), resetting `min-width` to `0` on `.intention-point` buttons in comfort mode. At 320px–1440px the `1fr 1fr` grid track is wider than 56px (~125px+ inside `main`), so computed width should still exceed 56px, but the explicit rule weakens the `>=56px` guarantee.
  - **Suggested Fix**: Remove `html.comfort .intention .intention-point{min-width:0}` (`.intention-pointunit` already has `min-width:0` to prevent grid blowout, or apply `min-width:56px` to `.intention-point` in comfort mode).
- **MINOR — `calm()` does not directly inspect `ctx.comfort.on`**:
  - **Location**: `runtime/stages/intention.view.mjs:104`
  - **Evidence**: `const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));`
  - **Suggested Fix**: Also check `ctx.comfort && ctx.comfort.on`.
- **Other Interaction Checks (by code reading)**:
  - Dark-theme contrast is properly handled (`intention.style.mjs:9-10,23` uses `background:var(--it-surface);color:var(--it-ink);` with no `paperBackground()` and no opacity reduction).
  - One verb (`打開` / `OPEN`), single-point focus, separate `differences` block, `RETRY` (`data-idle`), `RESET`, real `<button>` alternatives to drag, no-JS `s/intention.html`, and 320–1440 responsive wrapping are present in code. Runtime execution is **NOT_RUN**.

---

## 3. `middle`（兩端之間）

**Files Audited**:
- `content/scenes/middle.scene.mjs`
- `runtime/stages/middle.mjs`
- `runtime/stages/middle.view.mjs`
- `runtime/stages/middle.style.mjs`
- `assets/v2/middle/track.svg`
- `s/middle.html`

**Overall Verdict**: **MAJOR**

### A. Content Fidelity — PASS
- **Claim & Witnesses**: `content/scenes/middle.scene.mjs:10-11` cites `C13-004-R9-02` and `["E78-SN12.15", "E78-SA301"]`, matching `R9_CORE_CLAIMS` (`claims-registry.mjs:4661-4689`).
- **Stations**:
  - `exists` (`middle.scene.mjs:20`): `"不固守一切有或一切無"` -> literal substring of `C13-004-R9-02.statement` (`claims-registry.mjs:4678`).
  - `arises` (`middle.scene.mjs:21`): `"以無明為條件的苦聚生起"` -> literal substring of `C13-004-R9-02.story` (`claims-registry.mjs:4679`).
  - `ceases` (`middle.scene.mjs:22`): `"以及無明止息的苦聚止息"` -> literal substring of `C13-004-R9-02.story` (`claims-registry.mjs:4679`).
  - `nothing` (`middle.scene.mjs:23`): `"明列一切有、一切無兩端；緣起鏈中有"` -> literal substring of `C13-004-R9-02.differences` (`claims-registry.mjs:4680`, where the full clause is `"明列一切有、一切無兩端；緣起鏈中有 …pe… 略文。"`). *(Note: the snippet ends mid-clause before `…pe… 略文`, though it is a valid literal substring and marked as a registry summary.)*
- **Quotes, Labels, Apparatus, Assets**:
  - `quotes` (`middle.scene.mjs:37-40`): `"世間集滅、執取、苦的生滅、有無二邊與無明條件"` (`E78-SN12.15.support`, `evidence-registry.mjs:11195`) and `"離二邊、此有故彼有及無明集滅"` (`E78-SA301.support`, `evidence-registry.mjs:11242`).
  - `claimQuotes[0]` (`middle.scene.mjs:42`): `"不固守一切有或一切無，觀察苦如何依條件生起與止息"` (`C13-004-R9-02.statement`, `claims-registry.mjs:4678`).
  - `extras.witnessLabels` (`middle.scene.mjs:50-53`) match `evidence.title` verbatim (`"《相應部》SN 12.15 Kaccānagottasutta"`, `"《雜阿含經》第301經〈迦旃延〉"`).
  - `closing.limits` (`middle.scene.mjs:35`) matches `C13-004-R9-02.limitations` verbatim.
  - `assets/v2/middle/track.svg` is a plain geometric line/circle diagram (`aria-hidden="true"`), no invented text or figures. `s/middle.html` matches registry fields verbatim.

### B. Interaction Quality — MAJOR
- **MAJOR — Hardcoded light paper background breaks dark-theme text contrast**:
  - **Location**: `runtime/stages/middle.view.mjs:45`, `runtime/stages/middle.style.mjs:9-10,19`, `runtime/view2d/paper.mjs:15,73-78`, `runtime/ui/v2.css:3-4`
  - **Evidence**:
    - `middle.view.mjs:45`: `const panel = el_(doc, "section", { class: "middle-panel", "aria-label": text.panelLabel, style: \`background:${paperBackground()}\` });`
    - `paperBackground()` sets `#f1e6cc` inline on `.middle-panel`, while `.middle` sets `color:var(--m-ink)` (`#efe6d8` in dark mode) and `.middle-panel` sets no `color`.
    - Inside `.middle-panel`, `panelTitle` (`"標記與兩端"`, line 44) and `.middle-note` (`"可以用手拖標記到說法鈕上放開，也可以按說法鈕，效果一樣。"`, line 69, with `opacity:.85`) render `#efe6d8` text on `#f1e6cc` background in dark theme (~1.01:1 contrast, unreadable).
  - **Suggested Fix**: Remove `style="background:${paperBackground()}"` from `.middle-panel` and style `.middle-panel` with `background: var(--m-surface); color: var(--m-ink);` in `middle.style.mjs`.
- **MINOR — `calm()` does not directly inspect `ctx.comfort.on`**:
  - **Location**: `runtime/stages/middle.view.mjs:100`
  - **Evidence**: `const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));`
  - **Suggested Fix**: Also check `ctx.comfort && ctx.comfort.on`.
- **Other Interaction Checks (by code reading)**:
  - One verb (`移` / `MOVE`), illustrative lamp (`arises` / `ceases`), `RETRY` (`data-idle`), `RESET`, `<button>` tap/keyboard alternatives to dragging `markerBtn`, no-JS `s/middle.html`, responsive grids (`1fr 1fr` -> `1fr` for `.middle-srcs` below 560px), and comfort-mode motion/size rules are present in code. Runtime execution is **NOT_RUN**.

---

## 4. `twin-sala`（雙樹之間）

**Files Audited**:
- `content/scenes/twin-sala.scene.mjs`
- `runtime/stages/twin-sala.mjs`
- `runtime/stages/twin-sala.view.mjs`
- `runtime/stages/twin-sala.style.mjs`
- `s/twin-sala.html`

**Overall Verdict**: **MAJOR**

### A. Content Fidelity — PASS
- **Claim & Witnesses**: `content/scenes/twin-sala.scene.mjs:10-11` cites `C00-001-R9-01` and `["E01-DN16-W", "E02-DA2-W"]`, matching `R9_CORE_CLAIMS` (`claims-registry.mjs:2685-2718`).
- **Quotes & Kind Cards**:
  - `quotes` (`twin-sala.scene.mjs:27-30`): `"四眾如法修行乃最高供養"` (`E01-DN16-W.support`, `evidence-registry.mjs:4780`) and `"受法能行；另偈以陰界入無我稱第一供"` (`E02-DA2-W.support`, `evidence-registry.mjs:4804`).
  - `extras.kindCards` (`twin-sala.scene.mjs:43-46`): `"花供養不是最深的禮敬"` and `"實際受持並依教法修行才是所強調的供養"` — both literal substrings of `C00-001-R9-01.statement` (`claims-registry.mjs:2707`), rendered in separate blocks (`twin-sala.view.mjs:141-147`) and never merged.
- **Labels & Apparatus**:
  - `extras.witnessLabels` (`twin-sala.scene.mjs:37-40`) match `evidence.title` verbatim (`"《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta"`, `"《長阿含經》第2經〈遊行經〉"`).
  - `closing.limits` (`twin-sala.scene.mjs:25`) matches `C00-001-R9-01.limitations` verbatim.
  - `s/twin-sala.html` matches registry fields verbatim; SVG (`twin-sala.view.mjs:28-94`) draws only trees, petals, music notes, and an open book (no human figure), labelled `現代改編／示意` / `雙樹示意`.

### B. Interaction Quality — MAJOR
- **MAJOR — Hardcoded light paper background breaks dark-theme text contrast**:
  - **Location**: `runtime/stages/twin-sala.view.mjs:133`, `runtime/stages/twin-sala.style.mjs:4-5,16`, `runtime/view2d/paper.mjs:15,73-78`, `runtime/ui/v2.css:3-4`
  - **Evidence**:
    - `twin-sala.view.mjs:133`: `const panel = el_(doc, "section", { class: "twin-sala-panel", "aria-label": text.panelLabel, style: \`background:${paperBackground()}\` }, panelTitle, el_(doc, "p", { class: "twin-sala-note", "data-drag-hint": "1" }, text.dragHint), cardsHost, groundHost);`
    - `paperBackground()` sets `#f1e6cc` inline on `.twin-sala-panel`, while `.twin-sala` sets `color:var(--t-ink)` (`#efe6d8` in dark mode) and `.twin-sala-panel` sets no `color`.
    - Inside `.twin-sala-panel`, `panelTitle` (`"兩種擺法"`, line 118) and `.twin-sala-note` (`"可以用手拖一種擺法到空地放開，也可以按鈕，效果一樣。"`, line 134, with `opacity:.85`) render `#efe6d8` text on `#f1e6cc` background in dark theme (~1.01:1 contrast, unreadable).
    - *(Note: `.twin-sala-stage` at line 114 also uses `paperBackground()`, but contains only the full-bleed SVG illustration with no HTML text.)*
  - **Suggested Fix**: Remove `style="background:${paperBackground()}"` from `.twin-sala-panel` and style `.twin-sala-panel` with `background: var(--t-surface); color: var(--t-ink);` in `twin-sala.style.mjs`.
- **MINOR — `calm()` does not directly inspect `ctx.comfort.on`**:
  - **Location**: `runtime/stages/twin-sala.view.mjs:169`
  - **Evidence**: `const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));`
  - **Suggested Fix**: Also check `ctx.comfort && ctx.comfort.on`.
- **Other Interaction Checks (by code reading)**:
  - One verb (`擺` / `LAY_OUT`), one kind displayed at a time, `RETRY` (`data-idle`), `RESET`, real `<button>` alternatives to drag, no-JS `s/twin-sala.html`, responsive layout, and comfort-mode motion/size rules are present in code. Runtime execution is **NOT_RUN**.

---

## 5. `quest`（求道之路）

**Files Audited**:
- `content/scenes/quest.scene.mjs`
- `runtime/stages/quest.mjs`
- `runtime/stages/quest.view.mjs`
- `runtime/stages/quest.style.mjs`
- `s/quest.html`

**Overall Verdict**: **MINOR**

### A. Content Fidelity — PASS
- **Claim & Witnesses**: `content/scenes/quest.scene.mjs:18-19` cites `C13-003-R9-01` and `["E74-MN26", "E74-MA204"]`, matching `R9_CORE_CLAIMS` (`claims-registry.mjs:4780-4844`). Note: `content/scenes/quest.scene.mjs` does not have `draft: true` and `s/quest.html` is present.
- **Stage Cards** (`quest.scene.mjs:51-58`): All 6 `stageCards` are literal substrings of `C13-003-R9-01.story` (`claims-registry.mjs:4834`):
  - `door`: `"佛陀站在門外等他們談完，才清嗓敲門"`
  - `first`: `"兩本都記載他達到無所有處"`
  - `second`: `"經文記載他證得非想非非想處"`
  - `forest`: `"見林地宜人、河水可親近，認為適合精勤修行，便留下"`
  - `five`: `"五人起初仍直呼其名，以同輩相稱"`
  - `deer`: `"便如能離開捕捉處的鹿"`
- **Quotes, Labels, Apparatus**:
  - `quotes` (`quest.scene.mjs:35-38`): `"兩次學習與離開、所求涅槃、鹿野園教導及五欲鹿喻皆可定位"` (`E74-MN26.support`, `evidence-registry.mjs:11669`) and `"共享兩師、兩次離開、五比丘教導與鹿喻"` (`E74-MA204.support`, `evidence-registry.mjs:11740`).
  - `extras.witnessLabels` (`quest.scene.mjs:45-48`) match `evidence.title` verbatim.
  - `closing.limits` (`quest.scene.mjs:33`) uses `questClaim.limitations` directly from `R9_CORE_CLAIMS`.
  - `s/quest.html` matches registry fields verbatim.
- **Classical `成就` Check**:
  - `quest.scene.mjs`, `quest.mjs`, `quest.view.mjs`, and `quest.style.mjs` contain **zero** occurrences of `成就`.
  - `s/quest.html` contains `成就` only inside verbatim `C13-003-R9-01.story` (`s/quest.html:42`) and `C13-003-R9-01.limitations` (`s/quest.html:56`), where it is classical scripture/apparatus wording (attainment), never a game reward/achievement mechanic.

### B. Interaction Quality — MINOR
- **MINOR — Operable `bReturn` button sets `aria-disabled="true"` when at start**:
  - **Location**: `runtime/stages/quest.view.mjs:270,308`, `runtime/stages/quest.style.mjs:21`
  - **Evidence**:
    - `quest.view.mjs:270`: `bReturn.setAttribute("aria-disabled", String(game.at === null));`
    - `quest.view.mjs:308`: `on(bReturn, "click", () => act({ type: "RETURN_START" }, text.nothingToReturn))`
    - Unlike the other 4 scenes (which explicitly document avoiding `aria-disabled` on operable retry buttons and use `data-idle` instead), `bReturn` sets `aria-disabled="true"` when `game.at === null` while still attaching a live click handler to announce `text.nothingToReturn`. Assistive tech and aria-aware callers treat `aria-disabled="true"` as non-operable.
  - **Suggested Fix**: Replace `aria-disabled` on `bReturn` with `data-idle` (matching `dhamma-gift`, `intention`, `middle`, and `twin-sala`), and update `.quest button[data-idle="true"]{opacity:.55}` (or `border-style:dashed`) in `quest.style.mjs`.
- **MINOR — Drag listeners lack `window` fallback when pointer capture is unavailable**:
  - **Location**: `runtime/stages/quest.view.mjs:359-378`
  - **Evidence**: `pointermove`/`pointerup`/`pointercancel` are attached only to `art.token.gx` and `art.svg` (not `win`). If `setPointerCapture` fails or is unsupported and the pointer is released outside `art.svg`, drag will not end until the pointer re-enters `art.svg`.
  - **Suggested Fix**: Attach active drag move/up/cancel listeners to `win` during an active drag and remove them on end/dispose (as done in `dhamma-gift.view.mjs:264-273`).
- **MINOR — `calm()` does not directly inspect `ctx.comfort.on`**:
  - **Location**: `runtime/stages/quest.view.mjs:196`
  - **Evidence**: `const calm = () => !!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches));`
  - **Suggested Fix**: Also check `ctx.comfort && ctx.comfort.on`.
- **Other Interaction Checks (by code reading)**:
  - Dark-theme contrast is intact: `paperBackground()` at `quest.view.mjs:152` is only on `.quest-stage` behind the full-bleed SVG, and all HTML text surfaces use `--q-ink` / `--q-surface` / `--q-note`.
  - One verb (`走` / `WALK_TO`), replay invariance, `RESET`, real `<button>` tap/keyboard alternatives, parallax + CSS motion stopping in comfort/reduced-motion (`quest.view.mjs:198-207`, `quest.style.mjs:52-57`), and no-JS `s/quest.html` are present in code. Runtime execution is **NOT_RUN**.
