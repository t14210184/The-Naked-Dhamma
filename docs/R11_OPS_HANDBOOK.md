# R11 施工營運手冊（無人值守監督版）

本檔是 R11_REBUILD 施工的**營運規格**：誰做什麼、何時喚醒裁決者、遇到什麼狀況如何處理。內容資格以 [CONSTITUTION.md](../CONSTITUTION.md) 與 [CONSTRUCTION_R9.md](CONSTRUCTION_R9.md) 為最高依據，本檔不放寬任何一條。

## 1. 角色分工

| 角色 | 職責 | 不做 |
|---|---|---|
| 裁決者（Opus） | 架構與品質裁決、處理升級事件、寫規格 | 逐批監工、反覆讀完整日誌、親自做標準場景 |
| 監督程式（確定性腳本） | 派工、套用、整合 gate、提交推送、讀 CI、排獨立稽核、記錄升級 | 任何判斷內容真偽或美術品質的決定 |
| Muse（OpenCode） | 標準場景施工（D-4 美術、e2e 圖層檢查、審查紀錄） | 改 `scripts/data/*`、`scripts/build-v2.mjs`、刪斷言 |
| Antigravity（AGY） | 複雜缺陷根因、Muse 三次失敗後的中央診斷、獨立內容忠實度／互動／對比稽核、高品質美術 | 與 Muse 同時寫同一路徑 |

## 2. 監督迴圈

1. **AGY 收件**：讀每張開啟工單的最終狀態。只有 `COMPLETED` 且通過交付驗證（交付分支 SHA、允許路徑、manifest 雜湊）才套用。空交付、未驗證、刪除斷言、套用衝突或 gate 失敗，一律不計完成並升級。
2. **AGY 派工**：佇列中的工單以**當下即時 HEAD** 為 `base_sha` 發出。同時開啟的 AGY 工單上限為 3。派工期間持有短期互斥鎖（逾 1200 秒自動失效），推送前必須確認鎖不存在或已逾時，且遠端 HEAD 等於本地 base。
3. **Muse 佇列**：每佇列 4 個場景，每場景 1 張票，最多 3 輪返工。
   - 只有 `PASS` 且未刪除任何斷言行的票，才進入整合。
   - 整合後跑完整 gate：build（不得有過期的 `s/`）、unit、product、scope、yaml、各場景 chromium e2e，以及深淺主題對比。
   - 若整合失敗，逐票隔離重跑：通過者保留，失敗者帶失敗行重新派給 Muse，最多 2 次；之後轉為 AGY 中央診斷。
4. **提交**：每批提交都寫 Work-Completed／Validation／Blockers／Next 四欄，推送到候選分支，然後等同 SHA 的 CI。CI 不綠即**停機**。
5. **獨立稽核**：每批 Muse 美術推送後，自動排一張 AGY 稽核票。稽核內容：
   - 內容忠實度；
   - D-5、D-6、歷史道具；
   - 尊嚴與兒童安全；
   - 互動、鍵盤、減少動態、對比（含 SVG 文字填色與背景圖）；
   - 人體與動物解剖。

   稽核結果中的 `FIX` 行會升級給裁決者。

## 3. 何時喚醒裁決者

| 事件 | 檔案 | 監督程式的動作 |
|---|---|---|
| 需裁決（三次失敗、斷言被刪、AGY 空交付或未驗證、稽核 FIX、IDLE） | `r11d.escalate` | 繼續其他工作 |
| 必須停機（CI 紅、遠端被他人移動、推送／提交失敗、禁止路徑） | `r11d.halt` | 立即停止，不覆寫他人成果 |

此外不定期喚醒：裁決者約每 2 小時看一次摘要即可，**不讀完整日誌**；完整日誌留給免費代理分析。

## 4. 風險登錄與應對

| 風險 | 應對 |
|---|---|
| 派工與持久化之間的 HEAD 競態（#33／#34 被拒的原因） | 短期互斥鎖；推送前比對遠端 HEAD；不放寬 SHA 驗證 |
| 空交付被誤算為完成 | 只認「已驗證交付＋gate 通過＋已推送」三者皆成立 |
| 返工時刪除或弱化測試 | 自動計數被刪除的斷言行，>0 即拒收並升級 |
| 深色主題對比失敗（固定米色紙背景） | 舞台若在兩種主題都固定淺色紙底，舞台內須使用固定深色墨水變數（「固定紙島」） |
| WebKit 間歇性競態 | 只在 CI 跑；本地不模擬；交給 AGY 診斷 |
| 同一路徑多重寫入 | Muse 票與 AGY 票的允許路徑必須互斥；AGY 美術票所涵蓋的場景，不排入 Muse |
| 額度耗盡 | AGY 開單上限 3；Muse 依序施工；裁決者不輪詢 |
| 監督腳本不持久 | 本機暫存目錄中的腳本會隨容器回收而消失；本檔是可重建的規格，續接時依本檔重寫 |

## 5. 剩餘工作（截至本檔提交）

| 類別 | 項目 |
|---|---|
| Muse D-4 美術（29 場景，8 佇列） | anatta、brahma、council-500、council-700、dead、dependent、dhamma-gift、eight-thoughts、eightfold、empty-world、food、friend、fruit、intention、jhana、kamma、leaks、life、mindfulness、sivaka、ten-deeds、three-merits、twin-sala、vaccha、vinaya-money、vinaya-pavarana、vinaya-retreat、vinaya-sima、vinaya-training |
| AGY 進行中 | velama、angulimala 美術；king／giving／saw／quest 稽核 |
| AGY 待派 | elephant／two-arrows／teacher／sigala 稽核 |
| 阻擋 | X-3 舊道具用語、anatta／eightfold／mindfulness／jhana 的登錄限制（待資料擁有者）、robe 美術（保留） |
| 未執行（NOT_RUN，不阻擋） | 真人、兒童、60+ 與實體裝置驗收 |

## 6. 各場景內容禁區（美術票必附）

| 場景 | 禁區 |
|---|---|
| dead | 不畫可怕的死後景象或鬼魂 |
| kamma、life | 業不作數量、不責怪受苦者、不畫地獄刑罰 |
| jhana、mindfulness | 不畫光暈、飄浮、頭光，不暗示互動即證得 |
| food、vinaya-money | 樸素袈裟與缽；錢只作為被拒絕之物 |
| brahma | 不用後期造物神或寺院圖像 |
| council-500、council-700 | 只有口誦，不出現書本或貝葉 |
| twin-sala | 佛陀只見背影或遠景，無金色頭光 |
| vinaya-* | 比丘尼與比丘同等尊重 |
| fruit | 不畫弒父情節 |
| sivaka | 不見血 |
| anatta、dependent、eightfold | 不用生死輪等時代錯置符號 |

## 7. 不可違反

- 不改最高憲法；不放寬共同早期經律資格；不刪除或降低既有驗收與負向測試。
- 不覆寫他人成果；不 force push；不推 main；不合併；不正式發布或部署。
- 不使用付費 API 或額外點數；不外流任何憑證。
- 未執行的真人、實機或學術驗收，一律標 NOT_RUN。
