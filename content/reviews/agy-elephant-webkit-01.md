# 摸象 elephant：WebKit 間歇性競態診斷與最小修復報告（Issue #32）

- **任務 ID**：`r11-agy-elephant-webkit-20261209-03`（Slot `a`）
- **基準 SHA**：`1a7d7b32d7e7110f33e640442f1b1e4138298242`
- **目標檔案**：`runtime/stages/elephant*.mjs`、`tests/v2/elephant/e2e.mjs`

---

## 1. 靜態程式碼檢查：產品非同步提交與測試競態盤點

經逐行檢視 `runtime/stages/elephant.mjs`（純同步 reducer）、`runtime/stages/elephant.view.mjs`、`runtime/stages/elephant.style.mjs` 與 `tests/v2/elephant/e2e.mjs`：

- **產品狀態提交與宣告時序**：`elephant.view.mjs:155-211` 在 `update()` 中**先同步更新** `root.dataset.*`、`say.innerHTML`、`aria-pressed`、`.seen`、`quarrel`、`closing`，最後才呼叫 `ctx.announce(msg)`（`elephant.view.mjs:210`），未在提交前提前宣告。
- **產品唯一的非同步視覺提交**：
  1. `later(..., 380)`（`elephant.view.mjs:58, 170-174`）：正常動態＋降幕模式下，切換部位時先設 `data-flying`、隱藏舊部位，380ms 後才加回 `.p.on` 並移除 `data-flying`（此飛行狀態由 `e2e.mjs` 第 465 / 551 行明確斷言，屬刻意設計）。
  2. `dwellTimer`（`DWELL_MS = 250`，`elephant.view.mjs:10, 61-65`）：拖曳停留 250ms 後 dispatch `LOOK`。
  3. CSS 轉場／動畫（`elephant.style.mjs`）：
     - `.ele-paper-wrap` `transform` 轉場 `0.8s`（`elephant.style.mjs:17-18`）
     - `.ele-hole` / `.ele-ring` / `.ele-glowpos` / `.ele-pointer` `transform` 轉場 `0.42s`（`elephant.style.mjs:14`）
     - `.p.on` 淡入動畫 `ele-arrive` `0.28s`（從 380ms 後起算至 660ms 結束，`elephant.style.mjs:44, 55`）
     - `.fig-head.react` 點頭動畫 `0.6s`（`elephant.style.mjs:57`）、`.fig-arm` `0.4s`（`elephant.style.mjs:26`）、常駐 `ele-ear` 等無限動畫（`elephant.style.mjs:36-59`）。
- **結論**：無需修改產品碼；所有間歇性競態皆位於 `tests/v2/elephant/e2e.mjs` 讀取 DOM／像素／計時器前未等待對應可觀測狀態。

---

## 2. 競態候選清單與 WebKit 失敗交錯分析（依可能性排序）

### 候選 1（可能性最高）：拉繩升起→立即放下後，未等紙屏 `0.8s` CSS 轉場結束即擷取像素
- **證據**：
  - 產品：`runtime/stages/elephant.style.mjs:17-18`（`.ele-paper-wrap` `transition:transform .8s cubic-bezier(.55,0,.25,1)`）、`runtime/stages/elephant.view.mjs:159, 268`
  - 測試：`tests/v2/elephant/e2e.mjs:127-132`（基線行號）、`tests/v2/elephant/e2e.mjs:90-102`（`pixel()` 僅固定等待 `30ms`）
- **WebKit 失敗交錯**：
  1. 第 127 行點擊／輕觸拉繩觸發 `LIFT`（`data-screen="up"`）；第 128 行 `await state(page)` 進行 IPC 往返期間，WebKit 提交畫面並啟動 `.ele-paper-wrap` 向 `scaleY(.02)` 的 `0.8s` 轉場。
  2. 第 129 行立即點擊拉繩觸發 `LOWER`（`data-screen="down"`），`.ele-paper-wrap` 反向轉場回 `scaleY(1)`。
  3. 第 132 行未呼叫 `paperSettled(page)` 即直接執行 `pixel(page, 266, 190)`（僅等 30ms）。只要紙屏尚未回落至 `uy = 190` 以下（`scaleY < (190 - 22) / (226 - 22) ≈ 0.824`），`(266, 190)` 仍露出後方牆面下部漸層 `#c4a770`（`r ≈ 196 < 205`），導致 `isPaper()`（要求 `r > 205`）回傳 `false`。（全檔其餘升降／重設後的檢測皆有 `paperSettled`，唯獨第 132 行遺漏。）
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:132`（`${tag}: elephant hidden behind paper at start`）。

### 候選 2（可能性高）：`LOOK ear` 僅等 `520ms`＋`partOn`，早於 `ele-arrive`（`380ms + 280ms = 660ms`）完成即擷取象耳像素
- **證據**：
  - 產品：`runtime/stages/elephant.view.mjs:174`（`later(..., 380)`）、`runtime/stages/elephant.style.mjs:14`（`.ele-hole` `0.42s`）、`runtime/stages/elephant.style.mjs:44, 55`（`ele-arrive` `0.28s` `opacity: 0 -> 1`）
  - 測試：`tests/v2/elephant/e2e.mjs:109, 134, 147-151`（基線行號）
- **WebKit 失敗交錯**：
  1. 在非舒適模式（`!comfort`）下，第 134 行點按 `button[data-part=ear]` 啟動 380ms 飛行計時器。
  2. 若 CI 排程使 `setTimeout(..., 380)` 延遲超過 `settle(page, 520)`，或 WebKit 於下一個 rAF 才啟動 `ele-arrive` 動畫，`partOn(page, "ear")` 在 `.p-ear` 剛加上 `.on`（`opacity ≈ 0`）的瞬間即結束等待（即使未逾時，`520ms` 時 `ele-arrive` 也僅進行約一半）。
  3. 第 148 行立即擷取 4 點像素，此時象耳尚近乎透明，與第 150 行隱藏部位後的差值總和 `<= 40`。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:151`（`${tag}: window really shows the ear (opening differs when parts are removed)`）。

### 候選 3（可能性高）：觸控 `tap({ force: true })` 後未等合成 `click` 提交即讀取 `data-flying`／`timers`，同時與 `380ms` 計時器雙向競態
- **證據**：
  - 產品：`runtime/stages/elephant.view.mjs:170-174, 214-218`
  - 測試：`tests/v2/elephant/e2e.mjs:41`（`act()` 在 `vp.touch` 為真時呼叫 `l.tap({ force: true })`）、`tests/v2/elephant/e2e.mjs:457-466`（`comfortObjectChecks`）、`tests/v2/elephant/e2e.mjs:550-551`（`motionChecks`）、`tests/v2/elephant/e2e.mjs:560-562`（`disposeChecks`）
- **WebKit 失敗交錯**：
  1. **合成 `click` 尚未派送**：WebKit `tap()` 分派 `touchstart`/`touchend` 後，若合成 `click` 非同步排隊且在 `tap()` 返回後才執行，緊接的 `page.evaluate()` 讀到舊狀態（`data-flying=false`、`part=false`、`timers=0`）。
  2. **CI 延遲超過 380ms**：`act()` 與後續 `page.evaluate()` 兩段 IPC 往返若耗時 `>= 380ms`，`later(..., 380)` 已提前觸發並清除 `data-flying` 與 `timers`。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:460, 465, 551, 562`。

### 候選 4（可能性中高）：觸控連續點按後未等前一次狀態／版面提交即點下一個按鈕，及 `CALM` 未等狀態提交
- **證據**：
  - 產品：`runtime/stages/elephant.view.mjs:184, 195, 214-221`
  - 測試：`tests/v2/elephant/e2e.mjs:192-193`（`CALM`）、`tests/v2/elephant/e2e.mjs:378-384`（`multiAnswerChecks`，`vp.touch: true`）
- **WebKit 失敗交錯**：
  1. 第 192 行觸控 `calm` 按鈕後無等待直接讀 `state(page).argued`，若 WebKit 合成 `click` 晚於 IPC，仍為 `true`。
  2. 第 379 行連點 `tail`、`foreleg`、`body`、`argue`：前一次點按改變 `.ele-say` 高度並把下方按鈕往下推，若在合成 `click` 尚未或正要重排時執行下一次 `scrollIntoViewIfNeeded()` + `tap()`，或 `argue` 在 `seen.length >= 2` 尚未提交（`aria-disabled="true"`）時被點到，`argue` 成 no-op，`quarrel` 維持隱藏。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:193`（`CALM`）、`tests/v2/elephant/e2e.mjs:383`（`quarrel pali`）。

### 候選 5（可能性中）：`motionChecks` 依固定 `900ms` 採樣 `ele-ear` `transform`，及 `.catch(() => {})` 吞掉逾時
- **證據**：
  - 產品：`runtime/stages/elephant.style.mjs:36, 48`（`ele-ear` 3.8s：`0%` `scaleX(1)` → `45%` `scaleX(.8)` → `60%` `scaleX(.84)` → `100%` `scaleX(1)`）
  - 測試：`tests/v2/elephant/e2e.mjs:524-535`
- **WebKit 失敗交錯**：
  - `38%`（`1.44s`）與 `60%`（`2.28s`）相距 `0.84s`（接近 `900ms`）且經反折點前後對稱，若採樣落在對稱時刻或 WebKit 在捲動後節流動畫，可能出現 `t1 === t2`；第 529 行 `partOn(...).catch(() => {})` 若逾時則將失敗延後到第 531 行。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:527, 531, 535`。

### 候選 6（可能性中低）：Node 端 `waitForTimeout(380)` 與頁面內 `DWELL_MS = 250ms` 計時器競態，及 `pixel()` `30ms` 固定等待
- **證據**：`runtime/stages/elephant.view.mjs:10, 61-65`、`tests/v2/elephant/e2e.mjs:92, 292, 335`
- **WebKit 失敗交錯**：WebKit 主執行緒忙碌時，頁面內 `250ms` `setTimeout` 可能晚於測試端 Node 的 `380ms` 計時器觸發。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:296, 337`。

### 候選 7（可能性低）：`pointerFlow` 拖曳時 `to(200, 118)` 次像素座標四捨五入
- **證據**：`runtime/stages/elephant.view.mjs:228, 254`、`tests/v2/elephant/e2e.mjs:303-305`
- **WebKit 失敗交錯**：若 `e.clientX` 經整數化或 `rect.left` 偏移導致 `Math.round(...)` 得出 `199` 或 `201`，將不符 `mid.t.includes("200")`。
- **破壞斷言**：`tests/v2/elephant/e2e.mjs:305`。

---

## 3. 已執行的最小修復（僅改 `tests/v2/elephant/e2e.mjs`）

所有修改均以**可觀測狀態**取代競態點或固定休眠，未弱化、跳過或刪除任何斷言：

1. **新增 `partSettled(page, id)`**（`tests/v2/elephant/e2e.mjs:47-54`）：等待 `.p-${id}.on` 出現、`data-flying` 移除，且 `.p-${id}`（`ele-arrive`）與 `.ele-hole` 無 `running`/`pending` 動畫／轉場。
2. **新增 `flightProbe(page)`**（`tests/v2/elephant/e2e.mjs:55-64`）：等待 `window.__h.store.getState().game.at === "ear"` 提交後，於同一次瀏覽器求值中立即讀取 `{ flying, react, part, timers, flap }`，消除 WebKit `tap()` 與合成 `click` 時序競態並省去一次額外 IPC 往返。
3. **修復候選 1**（`tests/v2/elephant/e2e.mjs:150`）：在 `LIFT`→`LOWER` 後的初始像素檢查前補上 `await paperSettled(page);`。
4. **修復候選 2**（`tests/v2/elephant/e2e.mjs:153`）：將 `LOOK ear` 後的 `await settle(page, wait); await partOn(page, "ear");` 改為 `await partSettled(page, "ear");`。
5. **修復候選 3**（`tests/v2/elephant/e2e.mjs:484, 576-577`）：`comfortObjectChecks` 與 `motionChecks` 改用 `await flightProbe(...)` 驗證飛行啟動狀態，保留所有原始斷言。
6. **修復候選 4**（`tests/v2/elephant/e2e.mjs:212, 398-410`）：`CALM` 後等待 `!game.argued` 提交；`multiAnswerChecks` 依序等待 `reset`、各部位 `LOOK`、`ARGUE` 與 `SET_WITNESS` 的實際 store 狀態提交後再進行下一步。

---

## 4. 未執行項目（`NOT_RUN`）與後續確認步驟

因本次任務受策略限制（禁止執行 shell 指令、URL 與外部工具），以下項目均為 **`NOT_RUN`**：
- `NOT_RUN`：`node tests/v2/run.mjs`（單元測試）
- `NOT_RUN`：`node tests/v2/elephant/e2e.mjs`（Chromium）
- `NOT_RUN`：`R11_BROWSER=webkit node tests/v2/elephant/e2e.mjs`（WebKit）
- `NOT_RUN`：實體 iPhone Safari 真機測試（依專案契約維持 `NOT_RUN`）

### Claude 須執行的確認步驟
1. 執行單元測試確認無退化：`node tests/v2/run.mjs`
2. 執行 Chromium 基線：`node tests/v2/elephant/e2e.mjs`
3. 在 CI（或等效 Linux WebKit 環境）連續執行 **20 次** WebKit e2e 以驗證間歇性失敗已消除：
   ```bash
   for i in $(seq 1 20); do
     echo "=== WebKit run $i/20 ==="
     R11_BROWSER=webkit node tests/v2/elephant/e2e.mjs || exit 1
   done
   ```
4. 實體 iPhone Safari 仍保持 `NOT_RUN`（不得推定通過）。
