# Independent Content-Fidelity & Interaction Audit — Group A

- **Task ID**: `r11-agy-audit-20261210-05a` (Issue `#36`, Slot `a`)
- **Base SHA**: `26eca8d4b261aa59cb9d1763c3691951d34e154c`
- **Method**: Static code and content inspection against `CONSTITUTION.md`, `docs/CONSTRUCTION_R9.md`, `scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`, `runtime/ui/v2.css`, `runtime/core/lifecycle.mjs`, `runtime/boot.mjs`, and each scene's `content/scenes/<id>.scene.mjs`, `runtime/stages/<id>*.mjs`, `assets/v2/<id>/*`, and `s/<id>.html`.
- **Execution Status**: Shell test runs (`tests/v2/run.mjs`, per-scene unit tests), headless/real browser rendering, pixel-level `320`/`390`/`1440` viewport checks, computed contrast checks, screen-reader checks, audio playback, and human/device evaluations are **NOT_RUN** (shell and browser execution disabled by policy / outside static review scope).

---

## Summary Table

| # | Scene (`<id>`) | Verdict | Category A (Content Fidelity) | Category B (Interaction Quality, code inspection) | Runtime / Browser / Human Checks |
|---|---|---|---|---|---|
| 1 | `angulimala` | **PASS** | Pass | Pass | NOT_RUN |
| 2 | `arrow` | **PASS** | Pass | Pass | NOT_RUN |
| 3 | `brahma` | **PASS** | Pass | Pass | NOT_RUN |
| 4 | `dead` | **PASS** | Pass | Pass | NOT_RUN |
| 5 | `drum` | **MAJOR** | **MAJOR** (`runtime/stages/drum.view.mjs:311-312`) | Pass (by code inspection) | NOT_RUN |
| 6 | `eight-thoughts` | **PASS** | Pass | Pass | NOT_RUN |
| 7 | `elephant` | **PASS** | Pass | Pass | NOT_RUN |
| 8 | `empty-world` | **PASS** | Pass | Pass | NOT_RUN |
| 9 | `food` | **PASS** | Pass | Pass | NOT_RUN |
| 10 | `four-authority` | **PASS** | Pass | Pass | NOT_RUN |

**Overall**: 9 **PASS**, 1 **MAJOR** (`drum`), 0 **MINOR**.

---

## Scene-by-Scene Audit

### 1. `angulimala` — **PASS**

- **Files inspected**: `content/scenes/angulimala.scene.mjs`, `runtime/stages/angulimala.mjs`, `runtime/stages/angulimala.view.mjs`, `runtime/stages/angulimala.style.mjs`, `s/angulimala.html`, `scripts/data/claims-registry.mjs` (`C00-015-R9-01`), `scripts/data/evidence-registry.mjs` (`E00-MN86`, `E00-SA1077`).
- **A. Content fidelity**:
  - Claim `C00-015-R9-01` and witnesses `E00-MN86` / `E00-SA1077` match registry entries cleanly; Pali and Han differences are separated; no invented 佛說 or merged traditions; modern adaptation is labelled 「現代改編／示意」.
- **B. Interaction quality (by reading code)**:
  - The core verb carries the parable's distinction (physical pursuit vs stopping harm); visible consequence, retry/reset, keyboard `<button>` controls, full no-JS reading in `s/angulimala.html`, theme CSS variables (`--ink`, `--surface`, `--line`, `--accent`, etc.), comfort-mode motion suppression and text/button sizing observed in `runtime/stages/angulimala.view.mjs` and `runtime/stages/angulimala.style.mjs`.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 2. `arrow` — **PASS**

- **Files inspected**: `content/scenes/arrow.scene.mjs`, `runtime/stages/arrow.mjs`, `runtime/stages/arrow.view.mjs`, `runtime/stages/arrow.style.mjs`, `s/arrow.html`, `scripts/data/claims-registry.mjs` (`C00-003-R9-01`), `scripts/data/evidence-registry.mjs` (`E00-MN63`, `E00-MA221`).
- **A. Content fidelity**:
  - Quoted snippets and witness metadata match `C00-003-R9-01`, `E00-MN63`, and `E00-MA221` literally; no invented dialogue or merged traditions; modern illustration/adaptation labelled 「現代改編／示意」.
- **B. Interaction quality (by reading code)**:
  - Choosing between unanswered speculative questions vs pulling/treating the arrow expresses the parable's point; visible consequence, retry/reset, keyboard `<button>` controls, no-JS reading in `s/arrow.html`, theme CSS variables, and comfort-mode support present.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 3. `brahma` — **PASS**

- **Files inspected**: `content/scenes/brahma.scene.mjs`, `runtime/stages/brahma.mjs`, `runtime/stages/brahma.view.mjs`, `runtime/stages/brahma.style.mjs`, `s/brahma.html`, `scripts/data/claims-registry.mjs` (`C00-017-R9-01`), `scripts/data/evidence-registry.mjs` (`E00-BRAHMA-DN1`, `E00-BRAHMA-DA21`).
- **A. Content fidelity**:
  - All quoted strings and witness labels match `C00-017-R9-01`, `E00-BRAHMA-DN1`, and `E00-BRAHMA-DA21`; Pali/Han specifics stay separated; modern adaptation labelled 「現代改編／示意」.
- **B. Interaction quality (by reading code)**:
  - Stepping through arrival order demonstrates the temporal-order fallacy central to the text; visible consequence, retry/reset, keyboard `<button>` controls, no-JS reading in `s/brahma.html`, theme CSS variables, and comfort-mode handling present.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 4. `dead` — **PASS**

- **Files inspected**: `content/scenes/dead.scene.mjs`, `runtime/stages/dead.mjs`, `runtime/stages/dead.view.mjs`, `runtime/stages/dead.style.mjs`, `s/dead.html`, `scripts/data/claims-registry.mjs` (`C00-009-R9-01`), `scripts/data/evidence-registry.mjs` (`E00-AN10.177`, `E00-SA1041`).
- **A. Content fidelity**:
  - Snippets, witness titles/locators, differences, and limitations match `C00-009-R9-01`, `E00-AN10.177`, and `E00-SA1041`; modern illustration labelled 「現代改編／示意」.
- **B. Interaction quality (by reading code)**:
  - Leaning/habit vs external prayer action carries the simile's point; visible consequence, retry/reset, keyboard `<button>` controls, no-JS reading in `s/dead.html`, theme CSS variables, and comfort-mode handling present.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 5. `drum` — **MAJOR**

- **Files inspected**: `content/scenes/drum.scene.mjs`, `runtime/stages/drum.mjs`, `runtime/stages/drum.view.mjs`, `runtime/stages/drum.art.mjs`, `runtime/stages/drum.text.mjs`, `assets/v2/drum/drum.css`, `s/drum.html`, `scripts/data/claims-registry.mjs` (`C02-001-R9-01`), `scripts/data/evidence-registry.mjs` (`E05-SN20.7`, `E05-SA1258`).
- **A. Content fidelity**:
  - **Finding 5.1 (MAJOR — Claim `differences` quotes misattributed to individual witness `title` + `locator`, and `field` omitted in live JS closing)**
    - **Location**: `runtime/stages/drum.view.mjs:308-313` (reading `content/scenes/drum.scene.mjs:34-40`).
    - **Exact quoted evidence**:
      - `content/scenes/drum.scene.mjs:35-40`:
        - `{ witness: "E05-SN20.7", field: "support", snippet: "1.2–1.5 敘述鼓與木楔", line: "peg" }`
        - `{ witness: "claim", field: "differences", snippet: "巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。", line: "peg" }`
        - `{ witness: "E05-SA1258", field: "support", snippet: "古鼓裂壞、牛皮修補、聚木", line: "hide" }`
        - `{ witness: "claim", field: "differences", snippet: "漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。", line: "hide" }`
        - `{ witness: "claim", field: "differences", snippet: "這些版本特有細節不能合併為共有。", line: "both" }`
      - `runtime/stages/drum.view.mjs:308-313`:
        ```js
        for (const qt of scene.quotes.filter((x) => x.line === v || x.line === "both")) {
          const bq = h(doc, "blockquote", "reg");
          bq.append(h(doc, "p", "", qt.snippet));
          const src = qt.witness === "claim" ? wit : scene.witnesses[qt.witness];
          bq.append(h(doc, "footer", "", `登錄摘要，不是經文原句｜出處：${src ? `${src.title}｜${src.locator}` : "命題說明（登錄）"}`));
          c2.append(bq);
        }
        ```
    - **Why this is a defect**:
      1. In `runtime/stages/drum.view.mjs:311`, `qt.witness === "claim"` resolves to `wit` (the active witness object `E05-SN20.7` or `E05-SA1258`) instead of attributing the quote to claim `C02-001-R9-01` (`"命題說明（登錄）"`). Consequently, editorial claim-level `differences` statements (e.g., `"這些版本特有細節不能合併為共有。"`) are labelled in the DOM footer as coming from `src.title` and `src.locator` of `E05-SN20.7` or `E05-SA1258`.
      2. Line 312 omits `qt.field` (both for witness quotes and claim quotes), contrary to the requirement that every presented quote carry its cited registry field name. By contrast, `s/drum.html` includes the claim/evidence ID and `登錄欄位：...`.
    - **Suggested fix**: In `runtime/stages/drum.view.mjs:311-312`, do not fall back to `wit` when `qt.witness === "claim"` (`const src = qt.witness === "claim" ? null : scene.witnesses[qt.witness];`), and include the registry identifier and field name in the `<footer>`, e.g. `qt.witness === "claim" ? \`命題 \${scene.claim}｜登錄欄位：\${qt.field}｜出處：命題說明（登錄）\` : \`證據 \${qt.witness}｜登錄欄位：\${qt.field}｜出處：\${src.title}｜\${src.locator}\``.
- **B. Interaction quality (by reading code)**:
  - Patching the drum by tradition line, visible stage changes, reset/switch, keyboard controls, and no-JS reading in `s/drum.html` are present.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 6. `eight-thoughts` — **PASS**

- **Files inspected**: `content/scenes/eight-thoughts.scene.mjs`, `runtime/stages/eight-thoughts.mjs`, `runtime/stages/eight-thoughts.view.mjs`, `runtime/stages/eight-thoughts.style.mjs`, `s/eight-thoughts.html`, `scripts/data/claims-registry.mjs` (`C06-002-R9-01`), `scripts/data/evidence-registry.mjs` (`E06-THOUGHTS-AN830`, `E06-THOUGHTS-MA74`).
- **A. Content fidelity**:
  - Witness quotes (`"七念及不戲論、四禪"` from `E06-THOUGHTS-AN830` `support`; `"佛陀補不戲、四禪"` from `E06-THOUGHTS-MA74` `support`), `thoughtCards` (`"少欲／無欲"`..`"不戲論／不戲"` from `C06-002-R9-01.eightThoughtsRows`), `differences`, and `limitations` match the registries literally and carry field citations in both `runtime/stages/eight-thoughts.view.mjs:141-151,194-196` and `s/eight-thoughts.html:54-56`.
  - Modern illustration/stage clearly labelled (`text.tag`, `text.modelTag` at `runtime/stages/eight-thoughts.view.mjs:113`; `s/eight-thoughts.html:27,53`).
- **B. Interaction quality (by reading code)**:
  - Packing/unpacking eight items into the travel bag with no right/wrong order carries the non-scored exploration; visible token placement, bag fill state (`data-full="1"`), readout list, and closing reveal (`eight-thoughts.view.mjs:177-250`).
  - Tap/keyboard alternative: every item has a real `<button type="button">` (`packButtons[k]`) alongside `bUnpackAll`, `bReset`, `bAgain` (`eight-thoughts.view.mjs:120-130,143`); drag drops onto `art.bag`/`art.table` bounding boxes dispatch the exact same `PACK`/`UNPACK` events (`eight-thoughts.view.mjs:298-322`).
  - Styling/themes/comfort: `runtime/stages/eight-thoughts.style.mjs:4,18,41-46` uses theme CSS variables (`--ink`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`), sets `min-height:48px;min-width:48px` (`56px` in `html.comfort`), scales `html.comfort` text to `max(28px,1rem)`/`max(28px,1em)`, disables animation/transition on `prefers-reduced-motion`, `[data-calm="1"]`, and `html.comfort`; `svg` uses `paperBackground()` with no `<text>` elements.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 7. `elephant` — **PASS**

- **Files inspected**: `content/scenes/elephant.scene.mjs`, `runtime/stages/elephant.mjs`, `runtime/stages/elephant.view.mjs`, `runtime/stages/elephant.data.mjs`, `runtime/stages/elephant.style.mjs`, `runtime/stages/elephant.art.mjs`, `s/elephant.html`, `scripts/data/claims-registry.mjs` (`C00-010-R9-01`), `scripts/data/evidence-registry.mjs` (`E00-UD6.4`, `E00-DA30`).
- **A. Content fidelity**:
  - Every `a.text` in `runtime/stages/elephant.data.mjs:26-33` (`"鼻如犁轅"`, `"牙如樁（本電子校本 khīlo，其他校本異讀）"`, `"頭如罐"`, `"耳如簸箕"`, `"身如倉"`, `"足如柱"`, `"大腿如臼"`, `"尾如杵"`, `"尾端如掃帚"` and the ten DA30 items `"鼻如曲轅"`..`"尾如絙"`) is a literal substring of `C00-010-R9-01.differences` (`scripts/data/claims-registry.mjs:3114`), and every `a.loc` matches `elephantReading.segments` in `E00-UD6.4` (`evidence-registry.mjs:6103-6158`) and `E00-DA30` (`evidence-registry.mjs:6186-6247`).
  - `runtime/stages/elephant.view.mjs:93-97` keeps Pali (`巴利本`) and Han (`漢譯本`) answers strictly separated under distinct lists (`data-witness-group="pali"` / `"han"`), cites `C00-010-R9-01` + `differences（登錄摘要，非經文逐字）`, and explicitly warns against merging.
  - Modern staging, paper screen, lamp, and figures are labelled 「現代改編／示意」 (`elephant.view.mjs:36,90-97,121,143`; `s/elephant.html:27,29-33,53`).
- **B. Interaction quality (by reading code)**:
  - Verb `摸` behind a single-hole paper screen directly embodies partial contact vs full elephant; visible consequence (lit aperture, revealed part behind screen, dual-witness answer card, optional "各說各的" view with no fighting, full-elephant screen lift, closing).
  - Keyboard/tap alternative to stage drag: eight part `<button type="button" data-act="look">` controls, `argue`/`calm`, `lift`/`lower`, `witness`, `reset` (`elephant.view.mjs:28-40,214-225`); stage also supports click/tap in addition to drag (`elephant.view.mjs:262-270`).
  - Styling/themes/comfort: `runtime/stages/elephant.style.mjs:3-4,63-109` scopes its own paper palette (`--ink:#2b2118` on explicit `--paper:#f6ead0`, `--paper2:#ecd9a8`, `#f3e3b8`, `#f7efd8`) to every text container so dark theme does not invert into unreadable text; SVG art (`elephant.art.mjs`) contains no `<text>`; `min-width:48px;min-height:48px` (`56px` under `[data-comfort]` and `html.comfort`), `[data-comfort]` and `html.comfort` set `28px` text and disable animations/transitions; `comfortOn()` at `elephant.view.mjs:16` accepts both `{ on: true }` (`ctx.comfort?.on`) and `html.comfort`.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/device checks.

---

### 8. `empty-world` — **PASS**

- **Files inspected**: `content/scenes/empty-world.scene.mjs`, `runtime/stages/empty-world.mjs`, `runtime/stages/empty-world.view.mjs`, `runtime/stages/empty-world.style.mjs`, `s/empty-world.html`, `scripts/data/claims-registry.mjs` (`C13-004-R9-01`), `scripts/data/evidence-registry.mjs` (`E77-SN35.85`, `E77-SA232`).
- **A. Content fidelity**:
  - `scene.quotes` (`"眼、色、眼識、眼觸及意觸因緣三受空於我、我所"` from `E77-SN35.85.support`; `"三受空、常恒不變易法空、我所空"` from `E77-SA232.support`), `extras.windowCards` (each citing `sourceId` + `field` via `citeFor` at `empty-world.view.mjs:144`), `story`, `differences`, and `limitations` match `C13-004-R9-01`, `E77-SN35.85`, and `E77-SA232` literally.
  - Modern six-window illustration clearly labelled (`empty-world.view.mjs:126`; `s/empty-world.html:27,53`).
- **B. Interaction quality (by reading code)**:
  - Opening each of the six sense windows shows persistent sensory experience while inspecting non-ownership, directly conveying the sutta point; `CLOSE`, `RESET`, and `bAgain` support retry/reset (`empty-world.view.mjs:252-259`).
  - Tap/keyboard alternative to cover drag: six `<button type="button">` open buttons + close + reset (`empty-world.view.mjs:134-142`); drag onto `art.frames[sense].getBoundingClientRect()` dispatches the same `OPEN` event (`empty-world.view.mjs:264-294`).
  - Styling/themes/comfort: `runtime/stages/empty-world.style.mjs:4,18,37-42` uses `v2.css` theme variables, `48px` buttons (`56px` in comfort), `max(28px,1rem)`/`1em` text in `html.comfort`, disables motion on `prefers-reduced-motion`, `[data-calm="1"]`, and `html.comfort`; SVG art has `paperBackground()` and zero `<text>` elements.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 9. `food` — **PASS**

- **Files inspected**: `content/scenes/food.scene.mjs`, `runtime/stages/food.mjs`, `runtime/stages/food.view.mjs`, `runtime/stages/food.style.mjs`, `s/food.html`, `scripts/data/claims-registry.mjs` (`C15-002-R9-01`), `scripts/data/evidence-registry.mjs` (`E23-KD6`, `E23-T1428`, `E23-T1435`).
- **A. Content fidelity**:
  - `scene.quotes` and `extras.checkCards` match literal substrings of `E23-KD6.support`, `E23-T1428.support`, and `E23-T1435.support`, citing witness ID, field (`support`), and witness label (`food.view.mjs:143,152`; `s/food.html:54-56`); `differences` and `limitations` match `C15-002-R9-01` verbatim.
  - Bowl contents remain unchanged while inspecting the three criteria cards; modern adaptation labelled (`food.view.mjs:121`; `s/food.html:27,53`).
- **B. Interaction quality (by reading code)**:
  - Three check verbs (`seen`, `heard`, `suspected`) with an unchanged bowl directly carry the Vinaya rule's point without scoring or inspecting bowl contents; `RETRY`, `RESET`, and `bAgain` support retry/reset (`food.view.mjs:250-256`).
  - Tap/keyboard alternative to card drag: real `<button type="button">` controls for all three checks, retry, and reset; dragging a card onto `art.bowl.getBoundingClientRect()` dispatches the same `CHECK` action (`food.view.mjs:262-280`).
  - Styling/themes/comfort: `runtime/stages/food.style.mjs:4,18,36-41` uses theme CSS variables, `48px` controls (`56px` in comfort), `max(28px,1rem)`/`1em` text in `html.comfort`, stops animations on reduced-motion / `[data-calm="1"]` / `html.comfort`; SVG art has no `<text>` elements.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.

---

### 10. `four-authority` — **PASS**

- **Files inspected**: `content/scenes/four-authority.scene.mjs`, `runtime/stages/four-authority.mjs`, `runtime/stages/four-authority.view.mjs`, `runtime/stages/four-authority.data.mjs`, `runtime/stages/four-authority.art.mjs`, `assets/v2/four-authority/four-authority.css`, `s/four-authority.html`, `scripts/data/claims-registry.mjs` (`C01-001-R9-01`), `scripts/data/evidence-registry.mjs` (`E01-DN16-F`, `E01-AN4.180-F`, `E02-DA2-F`).
- **A. Content fidelity**:
  - `SOURCE_LABEL` (`"親聞佛陀"`, `"親聞某處僧團"`, `"親聞多位通達經律者"`, `"親聞一位通達經律者"`), `SOURCE_NOTE` (`"明稱長老、持法、持律、持本母等"`, `"眾多／一比丘持法、持律、持律儀者"`), and `TRAY_LIMIT` match `C01-001-R9-01` `story`/`differences`/`limitations` verbatim (`four-authority.data.mjs:9-19,49`); `WITNESS` locators and `independence` match `E01-DN16-F`, `E01-AN4.180-F`, and `E02-DA2-F` (`four-authority.data.mjs:26-46`); Pali (2 shelves: `經`, `律`) and DA2 (3 shelves: `經`, `律`, `法`) are displayed separately and never merged into one tradition or two Pali families.
  - All quotes, trays, and modern design elements carry explicit citations and 「現代改編／示意」 labels (`four-authority.view.mjs:49-50,82,239-246,256-258,277`; `s/four-authority.html:27,52-62`).
- **B. Interaction quality (by reading code)**:
  - Verb `對照` with no approve/reject button and source retagging (`RETAG`) leaving verdicts unchanged directly embodies the four-authority principle; visible shelf cell comparison (`MARK_OK`/`MARK_GAP`), board sorting (`kept`/`dropped`/`tray`), `RECHECK`, `PARK`/`UNPARK`, and `RESET`.
  - Tap/keyboard alternative to scroll drag: every queue chip, shelf (`fa-shelf`), retag, park, recheck, reset, and witness toggle is a real `<button type="button">`; dragging `.fa-scrollobj` onto `.fa-shelf` triggers `doCompare` (`four-authority.view.mjs:321-401`).
  - Styling/themes/comfort: `assets/v2/four-authority/four-authority.css` scopes light-paper/straw palette (`--fa-ink:#2b2418` on explicit `--fa-straw`/`--fa-paper`/`#fffaf0` surfaces) with dark-mode `--accent`/`--on-accent` override for `.fa-caplabel` (lines 71–72), wraps grids/cells at `<=440px` and `<=340px`, sets button targets `>=48px` (`fa-chip` `58x64px`, `fa-tog` / `fa-shelf` `min-height:64px`, `fa-btn` `min-height:48px`), and in `html.comfort` (lines 204–246) scales text `>=28px`, controls `>=56px`, cells to `56px` in single-column shelves/zones, and disables all animations/transitions; SVG art (`four-authority.art.mjs`) has no `<text>` elements.
- **Findings**: None.
- **Checks NOT_RUN**: Test suite execution, live DOM/CSS layout at 320/390/1440px, computed contrast, screen-reader/audio/device checks.
