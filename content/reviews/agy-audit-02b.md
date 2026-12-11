# R11 Published Scenes Audit — Slot B (`friend`, `fruit`, `giving`, `kalama`, `kamma`, `king`, `leaks`, `life`, `metta`, `raft`)

- **Audit Target**: Base SHA `4963f0f40b731c4a396dd4595297e50ea5d99f00` (Issue #30, Task `r11-agy-audit-20261209-02`, Slot `b`)
- **Audit Mode & Environment Limits**:
  - Read-only code, data-registry, style, view, and built-HTML inspection across `content/scenes/*.scene.mjs`, `runtime/stages/*.mjs`, `assets/v2/raft/raft.css`, `runtime/ui/v2.css`, `runtime/view2d/paper.mjs`, `scripts/build-v2.mjs`, `scripts/data/claims-registry.mjs`, `scripts/data/evidence-registry.mjs`, and `s/<id>.html`.
  - **Chromium E2E**: `NOT_RUN` (shell execution disabled by task policy; layout/viewport widths `320`/`390`/`1440`, keyboard focus order, pointer drag, and DOM runtime behavior were audited by source/CSS/HTML inspection only).
  - **Node Unit Tests (`tests/v2/run.mjs`)**: `NOT_RUN` (shell execution disabled by task policy).
  - **Human / Real-Device / Screen-Reader / Audio Checks**: `NOT_RUN`.

## Summary Verdicts

| Scene | Content Fidelity (A) | Interaction Quality (B) | Overall Verdict | Key Issues |
|---|---|---|---|---|
| `friend` | PASS | PASS | **PASS** | — |
| `fruit` | PASS | PASS | **PASS** | — |
| `giving` | MINOR | MINOR | **MINOR** | `saidNote` calls `support` summaries 「原句」; view `<cite>` omits claim ID |
| `kalama` | PASS | MAJOR | **MAJOR** | Dark-theme `.kalama-paneltitle` light ink (`#efe6d8`) on light paper (`#f1e6cc`, ~1.06:1); hardcoded card border hexes |
| `kamma` | PASS | PASS | **PASS** | — |
| `king` | PASS | MINOR | **MINOR** | Drag >2px on starting half snaps/commits without middle-zone drop; `text.droppedMiddle` unused |
| `leaks` | PASS | PASS | **PASS** | — |
| `life` | PASS | PASS | **PASS** | — |
| `metta` | PASS | PASS | **PASS** | — |
| `raft` | PASS (cosmetic) | MAJOR | **MAJOR** | Dark-theme contrast failures (<2:1 on `.raft-invite`/`.raft-caption`/`.raft-sound`/`.raft-choice-label`); `44px` `<summary>`; hardcoded focus `#1b6fd1`; missing `MutationObserver`/media listener; double summary prefix |

> **Cross-cutting runtime observation (non-defect under `boot.mjs`/`lifecycle.mjs`, harness note)**: In the 9 stages sharing `calm()` (`friend.view.mjs:153`, `fruit.view.mjs:152`, `giving.view.mjs:165`, `kalama.view.mjs:100`, `kamma.view.mjs:182`, `king.view.mjs:142`, `leaks.view.mjs:149`, `life.view.mjs:159`, `metta.view.mjs:160`), JS motion check evaluates `!!(ctx.reducedMotion || html.classList.contains("comfort") || (mq && mq.matches))` without directly reading `ctx.comfort && ctx.comfort.on`. Under `runtime/core/lifecycle.mjs`, `ctx.reducedMotion` and `html.comfort` are synchronized with `services.comfort`, so production runtime behavior is unaffected; only an external test harness passing `{ comfort: { on: true } }` without `reducedMotion: true` or `html.comfort` would omit `data-calm="1"` in JS.

---

## 1. `friend` (善友同行) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/friend.scene.mjs` against `R9_CORE_CLAIMS["C00-025-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-FRIEND-SN452`, `E00-FRIEND-SA768`, `E00-FRIEND-SA726`).
- All `quotes` snippets, `witnessLabels`, and `closing.limits` match the cited registry fields verbatim; Pāli vs Saṃyukta-āgama differences (including speaker/interlocutor differences) are kept separate in `differences` and `s/friend.html`.
- Modern adaptation strings (`text.tag: "現代改編／示意"`, `text.modelTag: "同行示意"`, `text.stageLabel`, static frames, readout notes) are explicitly labelled and do not invent 佛說/dialogue.
- `content/scenes/friend.scene.mjs:78`: `saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。"` accurately distinguishes summaries from modern adaptation.

### B. Interaction Quality — **PASS**
- **One verb & point**: Both `請善友走在旁邊` (`join`) and `自己走一步` (`step`) model the parable's point—the friend only walks alongside and points (`pointing-arm`), never stepping for the learner.
- **Retry / Reset / Consequence**: `回到起點` (`retry`) returns figures to station 0 while retaining tried modes; `全部重來` (`reset`) clears tried history; closing appears once both solo and accompanied walking have been tried (`bothCaption`, `closingTitle`).
- **Keyboard & Tap alternative**: All actions are native `<button>` elements (`runtime/stages/friend.view.mjs:121-127`); dragging the SVG friend figure onto the beside stone is optional.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/friend.style.mjs:4-5,18,22,41-44`: Uses theme CSS variables (`--ink`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`); controls `min-height:48px;min-width:48px` (`56px` in `html.comfort`), comfort font `max(28px,1rem)`, animations disabled in `prefers-reduced-motion`, `[data-calm="1"]`, and `html.comfort`; `overflow-wrap:anywhere` avoids horizontal overflow from 320px to 1440px.
  - Note: `paperBackground()` (`friend.view.mjs:117`) is isolated to `.friend-stage` behind the paper-cut SVG, with no HTML text placed directly over it.
  - `s/friend.html` includes full static story, version differences, quotes, closing columns, and `#sources`.

---

## 2. `fruit` (國王問修行成果) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/fruit.scene.mjs` against `R9_CORE_CLAIMS["C00-018-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-FRUIT-DN2`, `E00-FRUIT-DA27`).
- `quotes`, `extras.stepCards` (`story` substrings), `witnessLabels`, and `closing.limits` match cited registry entries verbatim; DN 2 vs DA 27 differences remain separated; `content/scenes/fruit.scene.mjs:94` labels `saidNote` accurately (`"以下是專案登錄中的摘要字句，不是現代改編。..."`); modern stage elements carry `現代改編／示意`.

### B. Interaction Quality — **PASS**
- **One verb & point**: Sequential `ask` of the four ordered questions (`servant`, `dependent`, `deeper`, `confession`) models the progressive inquiry into visible/deeper fruits of contemplative practice without merging them.
- **Retry / Reset / Consequence**: Cards move onto four slots and reveal separate readout blocks; out-of-order and cross-slot attempts give explicit feedback (`outOfOrder`, `crossSlot`); `retry` (`收起正在看的那一步`) hides only the active step readout while keeping progress; `reset` (`全部重來`) resets all cards.
- **Keyboard & Tap alternative**: Native `<button>` controls (`runtime/stages/fruit.view.mjs:112-122`); SVG card drag dispatches the same `ASK` events.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/fruit.style.mjs:4-5,18,22,41-46`: Uses theme CSS variables for all HTML text/borders/focus; `48px` (`56px` in comfort) buttons; `28px` comfort text; `prefers-reduced-motion`, `[data-calm="1"]`, and `html.comfort` disable animations/transitions; `paperBackground()` (`fruit.view.mjs:106`) stays confined to `.fruit-stage` SVG.
  - `s/fruit.html` provides complete no-JS reading and `#sources`.

---

## 3. `giving` (分給大家) — **MINOR**

### A. Content Fidelity — **MINOR**
1. **Inaccurate `saidNote` wording (`content/scenes/giving.scene.mjs:81`)**:
   - Quoted evidence (`content/scenes/giving.scene.mjs:81`):
     `saidNote: "以下是專案登錄中的原句，不是現代改編。完整故事與出處按「這段出自哪裡」。",`
   - Context (`content/scenes/giving.scene.mjs:26-29`):
     `{ witness: "E00-AN3.57", field: "support", snippet: "否認排他布施與三障" },`
     `{ witness: "E00-SA95", field: "support", snippet: "求證、否認排他布施與二障" },`
   - **Why it is a defect**: `quotes` come from each witness's `support` summary field rather than canonical verbatim scripture sentences ("原句"). Although each `<blockquote>` `<cite>` (`giving.view.mjs:150`) correctly states `（登錄摘要，非經文逐字）`, the introductory `saidNote` contradicts that notice.
   - **Suggested fix**: Change `content/scenes/giving.scene.mjs:81` to match the accurate wording in the other scenes, e.g. `"以下是專案登錄中的摘要字句（非經文逐字），不是現代改編。完整故事與出處按「這段出自哪裡」。"`.
- Other registry checks (`C00-008-R9-01`, `E00-AN3.57`, `E00-SA95`, `witnessLabels`, `closing.limits`, tradition separation, `現代改編／示意` labels) pass.

### B. Interaction Quality — **MINOR**
1. **Closing quote `<cite>` omits claim ID (`runtime/stages/giving.view.mjs:150`)**:
   - Quoted evidence (`runtime/stages/giving.view.mjs:150`):
     `` el_(doc, "cite", null, `（登錄摘要，非經文逐字）證據 ${q.witness}｜登錄欄位：${q.field}｜${text.witnessSource(extras.witnessLabels[q.witness])}`) ``
   - **Why it is a defect**: Unlike the other 9 scenes (`friend.scene.mjs:73`, `fruit.scene.mjs:88`, `kalama.view.mjs:21-24`, `kamma.scene.mjs:105`, `king.scene.mjs:76`, `leaks.scene.mjs:163`, `life.scene.mjs:135`, `metta.view.mjs:146`, `raft.scene.mjs:25-65`), the interactive closing quote citations do not display `命題 C00-008-R9-01` (though the page footer in `s/giving.html` does).
   - **Suggested fix**: Include `命題 ${scene.claim}｜` in the `<cite>` template at `runtime/stages/giving.view.mjs:150`.
- **Remaining interaction checks**: Sharing to three recipients vs hoarding in own bowl (`give-first`, `give-second`, `give-third`, `hoard`), `retry` (`收回重分`), `reset` (`全部重來`), SVG token drag + button alternatives, theme CSS variables (`runtime/stages/giving.style.mjs:4-30`), comfort mode (`giving.style.mjs:44-47`), reduced-motion (`giving.style.mjs:42-43`, `giving.view.mjs:165`), and `s/giving.html` no-JS content all look sound by inspection.

---

## 4. `kalama` (伽藍面板) — **MAJOR**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/kalama.scene.mjs` against `R9_CORE_CLAIMS["C04-001-R9-01"]` and `R9_CORE_EVIDENCE` (`E07-AN3.65`, `E07-MA16`).
- All four `cards[].snippet`, `quotes`, `claimQuotes`, `witnessLabels`, and `closing.limits` are literal substrings of the cited registry fields; AN 3.65 vs MA 16 differences are preserved separately; modern labels (`現代改編／示意`) are present; `kalama.scene.mjs:96` `saidNote` accurately labels summaries (`"以下是專案登錄中的摘要，不是經文逐字。..."`).

### B. Interaction Quality — **MAJOR**
1. **Dark-theme unreadable contrast on `.kalama-paneltitle` (`runtime/stages/kalama.view.mjs:43-44`, `runtime/stages/kalama.style.mjs:13-14`, `runtime/ui/v2.css:3-4`, `runtime/view2d/paper.mjs:15,73-77`)**:
   - Quoted evidence:
     - `runtime/stages/kalama.view.mjs:43-44`:
       `const panelTitle = el_(doc, "p", { class: "kalama-paneltitle" }, text.panelLabel, el_(doc, "span", { class: "kalama-sway", "data-sway": "1", "aria-hidden": "true" }));`
       `const panel = el_(doc, "section", { class: "kalama-panel", "aria-label": text.panelLabel, style: \`background:${paperBackground()}\` });`
     - `runtime/view2d/paper.mjs:15,73-77`:
       `cream: "#f1e6cc",` / `` return `${color} url("data:image/svg+xml,${encodeURIComponent(svg)}")`; ``
     - `runtime/stages/kalama.style.mjs:13-14`:
       `.kalama{--k-ink:var(--ink,#2a2118); ... color:var(--k-ink);`
     - `runtime/ui/v2.css:3-4`:
       `html[data-theme=dark]{--bg:#1b1713;--ink:#efe6d8;` (and `@media (prefers-color-scheme:dark){html:not([data-theme=light]){--bg:#1b1713;--ink:#efe6d8;`)
   - **Why it is a defect**: `.kalama-panel` forces a light cream inline background (`#f1e6cc`), while `.kalama-paneltitle` ("卡片與托盤面板") has a transparent background and inherits `--k-ink` (`#efe6d8` in dark theme). Light `#efe6d8` text on `#f1e6cc` background yields ~1.06:1 contrast (far below the `>=4.5:1` requirement) whenever dark theme or `prefers-color-scheme: dark` is active.
   - **Suggested fix**: Remove the inline light-only `paperBackground()` background from `.kalama-panel` and style `.kalama-panel` with theme CSS variables (e.g., `background: var(--k-surface)` or a dark-mode-aware surface), OR give `.kalama-paneltitle` an explicit `var(--k-surface)` chip/header background so it inherits matching theme contrast in both light and dark themes.
2. **Hardcoded placed-card border hex colors (`runtime/stages/kalama.style.mjs:35-36`)**:
   - Quoted evidence (`runtime/stages/kalama.style.mjs:35-36`):
     `.kalama .kalama-cardunit[data-tray="harm"] .kalama-card{border-color:#8a4a2b}`
     `.kalama .kalama-cardunit[data-tray="ease"] .kalama-card{border-color:#4a7a3a}`
   - **Why it is a defect**: These bypass theme CSS variables; in dark theme on `--k-surface` (`#26201a`), muted mid-dark borders lose visual distinction relative to `--line`/`--accent`.
   - **Suggested fix**: Use theme-aware border variables (e.g., light/dark tokens for harm/ease borders or `var(--k-accent)` + `var(--k-line)`).
- **Remaining interaction checks**: Select-then-place or drag-to-tray, `移回面板` (`return`), `全部重來` (`reset`), `>=48px` (`56px` in comfort) hit targets, `28px` comfort text, `prefers-reduced-motion`/`MutationObserver` calm handling, `overflow-wrap:anywhere` (`min-width:0`) at 320px–1440px, and `s/kalama.html` no-JS fallback are intact by code inspection.

---

## 5. `kamma` (因果與觀察) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/kamma.scene.mjs` against `R9_CORE_CLAIMS["C00-013-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-MN136`, `E00-MA171`).
- `quotes`, `extras.caseCards` (`titleSnippet`, `acceptedSnippet`, `rejectedSnippet` mapped to `C00-013-R9-01` `story`/`claims`), `witnessLabels`, and `closing.limits` match registry verbatim; MN 136 vs MA 171 differences separated; modern labels (`現代改編／示意`) present; `saidNote` (`kamma.scene.mjs:111`) accurately states `"以下是專案登錄中的摘要字句，不是現代改編。..."`.

### B. Interaction Quality — **PASS**
- **One verb & point**: Observing each of the four cases individually (`observe-first`..`observe-fourth` or dragging cards onto mats/robes) highlights that individual cases exist in the texts without justifying universal inversions, separated per case block in the readout.
- **Retry / Reset / Consequence**: `收起這一例` (`retry`) hides the active readout block while retaining observed cases; `全部重來` (`reset`) clears all observations; closing unlocks after all four cases are observed.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/kamma.style.mjs:4-53`: Theme CSS variables on all HTML surfaces/text/borders/focus; `48px` (`56px` in comfort) buttons; `28px` comfort text; `prefers-reduced-motion`, `[data-calm="1"]`, `html.comfort` disable animations; `paperBackground()` (`kamma.view.mjs:131`) stays within `.kamma-stage` SVG; `s/kamma.html` complete.

---

## 6. `king` (國王的兩問) — **MINOR**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/king.scene.mjs` against `R9_CORE_CLAIMS["C00-012-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-SN3.24`, `E00-SA1145`).
- `quotes`, `extras.trackCards`, `witnessLabels`, and `closing.limits` match registry verbatim; SN 3.24 vs SA 1145 differences separated; `king.scene.mjs:82` `saidNote` accurately labels summary snippets; modern labels present.

### B. Interaction Quality — **MINOR**
1. **Drag drop splits strictly at `SVG_W / 2` after >2px movement, making middle drop unreachable and `text.droppedMiddle` unused (`runtime/stages/king.view.mjs:240-251`, `content/scenes/king.scene.mjs:65`)**:
   - Quoted evidence:
     - `runtime/stages/king.view.mjs:243-246`:
       `const centreX = REST[d.card].x + CARD_W / 2 + d.baseDx + (d.lastX - d.startX) * scale;`
       `const into = centreX < SVG_W / 2 ? "wish" : "fruit";`
       `act({ type: "SEPARATE", card: d.card, into }, (before, ev) => ...`
     - `runtime/stages/king.view.mjs:251`:
       `if (Math.abs(e.clientX - drag.startX) > 2) drag.moved = true;`
     - `content/scenes/king.scene.mjs:65`:
       `droppedMiddle: "卡還在中間，沒有分到軌道。按鈕，或把卡拖到一條軌道上。",`
   - **Why it is a defect**: Because `REST.wish` sits left of `SVG_W / 2` (`118 + 27 = 145 < 160`) and `REST.fruit` sits right of `SVG_W / 2` (`148 + 27 = 175 > 160`), dragging either card only 3px toward its own side (while still visually in the middle of the table, far from the left/right rail at `x=14` / `x=174`) immediately commits `SEPARATE` rather than returning the card to the middle with `text.droppedMiddle`. As a result, `text.droppedMiddle` is never reachable.
   - **Suggested fix**: Hit-test dragged drops against the actual left/right track bounds (`track-wish` / `track-fruit`, matching the explicit target bounds pattern in `fruit.view.mjs` / `leaks.view.mjs` / `life.view.mjs`), and snap back with `text.droppedMiddle` when released in the center gap.
- **Remaining interaction checks**: Button controls (`把第一問分到第一條軌道`, `把第二問分到第二條軌道`, `收起這一格`, `全部重來`), theme CSS variables (`king.style.mjs:4-30`), comfort mode (`king.style.mjs:38-41`), reduced-motion (`king.style.mjs:36-37`, `king.view.mjs:142-147`), and `s/king.html` no-JS content (`s/king.html:1-78`) all pass inspection.

---

## 7. `leaks` (七種方法) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/leaks.scene.mjs` against `R9_CORE_CLAIMS["C00-024-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-LEAKS-MN2`, `E00-LEAKS-MA10`).
- `quotes`, `extras.toolCards` (`story` substrings), `extras.factorNote`, `witnessLabels`, and `closing.limits` match registry verbatim; MN 2 vs MA 10 ordering and detail differences are separated; modern situations are explicitly labelled (`leaks.scene.mjs:140` `sitNote: "下面七個情境是現代改編的示意例子，不是經文原句。..."`); `saidNote` (`leaks.scene.mjs:170`) accurately labels summary snippets.

### B. Interaction Quality — **PASS**
- **One verb & point**: Selecting a tool and placing it onto any of the 7 modern situations (`place` via buttons or dragging SVG tool tokens onto situation mats) demonstrates seven distinct approaches without scoring or prescribing one tool as universally "correct".
- **Retry / Reset / Consequence**: Tools can be moved across situations or picked up (`收回所選工具`); `全部重來` (`reset`) clears placements; trying all seven opens closing without judgment.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/leaks.style.mjs:4-44`: Theme CSS variables for all text/surfaces/borders/focus; flex-wrapping `1 1 9em` buttons (`>=48px`, `>=56px` in comfort), `28px` comfort text, `prefers-reduced-motion`/`[data-calm="1"]`/`html.comfort` motion suppression, `paperBackground()` (`leaks.view.mjs:96`) isolated to `.leaks-stage` SVG; `s/leaks.html:1-78` complete.

---

## 8. `life` (人生差異) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/life.scene.mjs` against `R9_CORE_CLAIMS["C00-014-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-MN135`, `E00-MA170`).
- `quotes`, `claimQuotes`, `extras.cards[].snippets` (`pairedReadingRows` / `story`), `witnessLabels`, and `closing.limits` match registry verbatim; MN 135 vs MA 170 differences (and exclusion of the MA 170 white-dog episode from the shared story) are explicitly recorded; `saidNote` (`life.scene.mjs:140`) accurately labels summary snippets; modern labels present.

### B. Interaction Quality — **PASS**
- **One verb & point**: Opening each of the 7 observation cards (`看：...` button or dragging SVG card onto the observation tray) displays paired behavioral contrasts alongside the non-blaming limit note.
- **Retry / Reset / Consequence**: `收起這一格` (`retry`) hides the front card readout while preserving opened cards; `全部重來` (`reset`) resets the stage; closing appears once all 7 cards are inspected.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/life.style.mjs:4-52`: Theme CSS variables on HTML text/surfaces/borders/focus; `48px` (`56px` in comfort) buttons; `28px` comfort text; `prefers-reduced-motion`/`[data-calm="1"]`/`html.comfort` motion suppression; `paperBackground()` (`life.view.mjs:105`) isolated to `.life-stage` SVG; `s/life.html:1-79` complete.

---

## 9. `metta` (百鍋／三百釜與慈心) — **PASS**

### A. Content Fidelity — **PASS**
- Checked `content/scenes/metta.scene.mjs` against `R9_CORE_CLAIMS["C00-005-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-SN20.4`, `E00-SA1253`).
- `quotes`, `witnessLabels`, and `closing.limits` match registry verbatim; 100 pots (`okkhāsataṁ` in SN 20.4) vs 300 cauldrons (SA 1253) are separated without merging or converting numbers (`differences`, `readoutNote`); `saidNote` (`metta.scene.mjs:76`) explicitly states `"以下是專案登錄的摘要文字（登錄摘要，非經文逐字），不是現代改編。..."`.

### B. Interaction Quality — **PASS**
- **One verb & point**: Viewing the long three-time food-giving track (`看三時送食那一條`) vs the brief milking-moment loving-kindness track (`看慈心片刻那一條`) makes the contrast visible without quantifying merit or scores.
- **Retry / Reset / Consequence**: `放回再選` (`retry`) clears the active track while retaining seen flags; `全部重來` (`reset`) resets both; buttons only (no drag-only path); closing unlocks once both tracks have been seen.
- **Responsive / Contrast / Comfort / Reduced-motion / No-JS (by code inspection)**:
  - `runtime/stages/metta.style.mjs:4-43`: Theme CSS variables on HTML controls/readout/closing/progress bars; `48px` (`56px` in comfort) buttons; `28px` comfort text; `prefers-reduced-motion`/`[data-calm="1"]`/`html.comfort` stop cloud animation and bar transitions; `paperBackground()` (`metta.view.mjs:123`) isolated to `.metta-stage` SVG; `s/metta.html:1-78` complete.

---

## 10. `raft` (筏與對岸) — **MAJOR**

### A. Content Fidelity — **PASS** (one cosmetic wording duplication)
- Checked `content/scenes/raft.scene.mjs` and `runtime/stages/raft.view.mjs` against `R9_CORE_CLAIMS["C00-004-R9-01"]` and `R9_CORE_EVIDENCE` (`E00-MN22`, `E00-MA200`).
- All 12 `quotes`, `witnessCards`, and `closing.limits` match registry fields verbatim; MN 22 vs MA 200 differences (9 vs 12 teaching categories, hand/foot paddling explicit to MN 22) remain separated; modern labels (`現代改編／示意`) are shown consistently including on paddle notes (`raft.view.mjs:108`) and audio captions (`raft.mjs:99-104`).
- **Cosmetic note (`runtime/stages/raft.view.mjs:138`)**:
  - Quoted evidence (`runtime/stages/raft.view.mjs:138`):
    `` <p class="raft-cite">登錄摘要，不是經文原句｜登錄摘要，非經文逐字（證據欄 support）｜... ``
  - Duplicate adjacent phrase (`登錄摘要，不是經文原句｜登錄摘要，非經文逐字`); harmless to meaning.

### B. Interaction Quality — **MAJOR**
1. **Dark-theme unreadable contrast across `.raft-root` elements (`assets/v2/raft/raft.css:2-3,25-26,36`, `runtime/stages/raft.view.mjs:75,106,108`, `runtime/ui/v2.css:3-4`)**:
   - Quoted evidence:
     - `assets/v2/raft/raft.css:2-3`:
       `.raft-root{--ink:#3a2a1c;--paper:#f6ecd2;--paper2:#efe0b8;--straw:#e6c867;--terra:#b4573a;--indigo:#2d3b6b;--moss:#5b6c36;`
       `  box-sizing:border-box;max-width:560px;margin:0 auto;padding:0 0 24px;color:var(--ink);font:16px/1.65 ...`
     - `assets/v2/raft/raft.css:26`:
       `.raft-sound{margin:0 2px 6px;font-size:.88em;color:#6a5030}`
     - `assets/v2/raft/raft.css:36`:
       `.raft-choice-label{flex:0 0 100%;font-size:.88em;font-weight:700;color:#5c4526}`
     - `runtime/ui/v2.css:3-4`:
       `html[data-theme=dark]{--bg:#1b1713;...` (and `@media (prefers-color-scheme:dark){html:not([data-theme=light]){--bg:#1b1713;...`)
   - **Why it is a defect**: `.raft-root` sets no background of its own, so it sits transparently over `body`'s `--bg` (`#1b1713` in dark theme / `prefers-color-scheme: dark`). Its children `.raft-invite` (`raft.view.mjs:75`), `.raft-caption` (`raft.view.mjs:106`), and `.raft-paddle-note` (`raft.view.mjs:108`) draw hardcoded `#3a2a1c` text on `#1b1713` (~1.25:1 contrast); `.raft-sound` draws `#6a5030` on `#1b1713` (~1.99:1); `.raft-choice-label` draws `#5c4526` on `#1b1713` (~1.67:1). All fail the `>=4.5:1` requirement in dark theme.
   - **Suggested fix**: Inherit/use `var(--ink)` and `var(--muted)` from `v2.css` for text outside paper-backed cards (e.g. `.raft-invite`, `.raft-caption`, `.raft-sound`, `.raft-paddle-note`, `.raft-choice-label`), or give `.raft-root` / those containers explicit theme-aware surface/ink CSS variables (while keeping internal SVG paper palette separate).
2. **`<summary>` target below 48px minimum in normal mode (`assets/v2/raft/raft.css:17`)**:
   - Quoted evidence (`assets/v2/raft/raft.css:17`):
     `.raft-snake-more summary{min-height:44px;padding:10px 0;box-sizing:border-box;cursor:pointer;font-weight:600;color:#5c4526}`
   - **Why it is a defect**: `44px` is below the required `>=48px` interactive control size in default mode (comfort mode raises it to `56px` in `raft.view.mjs:53` and `v2.css:32`).
   - **Suggested fix**: Change `min-height:44px` to `min-height:48px` at `assets/v2/raft/raft.css:17`.
3. **Hardcoded `:focus-visible` color (`assets/v2/raft/raft.css:45`)**:
   - Quoted evidence (`assets/v2/raft/raft.css:45`):
     `.raft-root button:focus-visible,.raft-root a:focus-visible{outline:4px solid #1b6fd1;outline-offset:3px}`
   - **Why it is a defect**: Hardcodes light-theme blue `#1b6fd1` instead of `var(--focus)` (which switches to `#8ab4ff` in dark theme for high focus-indicator contrast against `#1b1713`).
   - **Suggested fix**: Replace `#1b6fd1` with `var(--focus, #1b6fd1)`.
4. **No live observer for `html.comfort` / `prefers-reduced-motion` changes while idle (`runtime/stages/raft.view.mjs:30-32,161-162,214-216`)**:
   - Quoted evidence (`runtime/stages/raft.view.mjs:30-32,161-162,214-216`):
     `const comfortOn = () => normaliseComfort(ctx.comfort) || html.classList.contains("comfort");`
     `if (comfortOn()) root.classList.add("raft-comfort");`
     `if (ctx.reducedMotion) root.classList.add("raft-reduced");`
     `const noMotion = () => ctx.reducedMotion || comfortOn() || html.classList.contains("comfort") || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);`
   - **Why it is a defect**: Unlike the other 9 views, `raft.view.mjs` does not register a `MutationObserver` on `html` `class` or a `matchMedia` `"change"` listener. CSS rules keyed on `html.comfort` and `@media (prefers-reduced-motion:reduce)` in `raft.css:146-158` still take effect immediately, but JS `.raft-comfort` / `.raft-reduced` classes and `applyPose()` only refresh on the next state `render()`.
   - **Suggested fix**: Mirror the `MutationObserver` + `mq.addEventListener("change", ...)` pattern from the other stages to sync `.raft-comfort` / `.raft-reduced` immediately when toggled while idle.
- **Remaining interaction checks**: One verb progression (`build` -> `cross` -> `shore` -> `walk` via `gather`, `bind`, `push`, 6x `paddle`, `carry`/`setdown`, `repick`, `reset`), tap/keyboard hits for loose pieces plus `gather` fallback button, focus recovery (`keepFocus` at `raft.view.mjs:313-323`), `48px`/`56px` `.raft-btn`/`.raft-hit`, `28px` comfort text, and `s/raft.html` no-JS content look solid by inspection.
