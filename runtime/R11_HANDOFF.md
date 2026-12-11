# R11 交接、工作單佇列與續接協定（2026-12-08 20:00 UTC 截止前封存）

本檔是 R11_REBUILD 原型工作的**持久交接**。它屬於原型區（`runtime/`），不進候選封裝（verify-product-state 的 PROTOTYPE 規則仍生效），不改 R9 狀態欄 `CANDIDATE_ACCEPTANCE`，不動舊四頁位元組。

讀取順序不變：Issue #11 → PR #10 實際 HEAD → 同 SHA `CONSTITUTION.md`、`docs/CONSTRUCTION_R9.md`、`AGENTS.md` → 本檔 → `docs/WORK_PROGRESS.md`。本檔與上述衝突時，以上述為準。

## 1. 現況（本提交，R11 batch 6）

| 項目 | 狀態 | 證據 |
|---|---|---|
| M1 runtime（store/reducer、lifecycle scope、輸入、來源抽屜、舒適模式、靜態 build） | 已提交 | `runtime/core`、`runtime/ui`、`scripts/build-v2.mjs`；本機 node 測試 137/137 |
| M2 古鼓 `s/drum.html` | 已提交；R-1～R-5 修正、56px 負向測試保留、木楔（SN20.7）與牛皮（SA1258）分線 | `tests/v2/drum/e2e.mjs` 本機 Chromium 60/60（320/390/1440） |
| M3 鹽喻 `s/salt.html` | 已提交 | `tests/v2/salt/e2e.mjs` 本機 54/54 |
| 3D 物件檢視器（程序化鼓，零依賴） | 已提交 | `tests/v2/view3d/e2e.mjs` 本機 43/43（SwiftShader，**不是**實機 GPU） |
| 紙偶 2D runtime | 已提交 | `tests/v2/view2d/e2e.mjs` 本機 12/12 |
| 筏 `s/raft.html`、象跡 `s/tracks.html`、摸象 `s/elephant.html`、四大教法 `s/four-authority.html`、羅睺羅 `s/rahula.html` | 已提交（PR 候選內發布，**非部署**）；拿掉 `draft`，共用契約（摘要標示、分鏡格數、限制欄不重複、音效宣告）擴及七場景；摸象為無聲場景並有負向測試 | 本機 Chromium e2e：raft 300、tracks 1690、elephant 680、four-authority 520、rahula 537，全通過；WebKit 只由 CI 驗；真人／實機 NOT_RUN |
| view3d 後續（T70 罐子對應登錄核查） | 已裁決：純幾何示意，不對應經文物件（t60） | 見 §3 |

### 1.1 本批集中修正的共用架構缺陷（所有場景受益，不在單一場景各修一次）

1. **登錄摘要被當成經文顯示。** `evidence.support` 是自撰摘要（權利欄寫「古代漢譯正文定位及自撰摘要」），過去在靜態頁、古鼓與鹽喻 view 以 `<blockquote>` 呈現，看起來像經文原句。現在每個 `blockquote.reg` 都帶 `data-kind="summary"`，頁尾寫「登錄摘要，不是經文原句」（`SUMMARY_LABEL`）。
2. **分鏡格數寫死。** 「以下四格」改依 `staticFrames.length` 產生。
3. **限制欄重複。** 若 claim 的 limitations 已含在場景 limits 內，不再重印。
4. **無聲場景仍顯示聲音開關。** `createShell({hasAudio})`；只有 stage 或 view 匯出 `usesAudio = true` 的場景才出現 `#nd-sound`。
5. **雙重收束。** view 自帶收束（`[data-role="closing"]`）時，boot 隱藏靜態 `#after` 並標 `data-owned-by-view`；dispose 時恢復；無 JS 時 `#after` 照常完整。

回歸測試：`tests/v2/shared/shared-contracts.test.mjs`（7 項，含負例）、`tests/v2/drum/e2e.mjs` 新增 #after 有/無 JS 斷言。

## 2. NOT_RUN（不得標為通過）

| 項目 | 狀態 | 理由 |
|---|---|---|
| 真人可用性、24h/7d 記憶、兒少與 60+ 受測 | NOT_RUN | 須持有人或指定者執行（計畫 D-7） |
| 實體 iPhone / Android / LINE 內建瀏覽器 | NOT_RUN | 本機只有 headless Chromium；CI 的 WebKit ≠ iPhone Safari |
| VoiceOver / TalkBack / NVDA 讀屏 | NOT_RUN | 無實體裝置 |
| 聲音實聽（音量、突發高音、字幕同步的主觀感受） | NOT_RUN | headless 無音訊輸出；只驗證了字幕與「聲音：關」預設 |
| axe（本機） | NOT_RUN 本機 | `@axe-core/playwright` 未裝於本機；CI history-browser 有裝，以 CI 結果為準 |
| Accucrazy《補助駕照》等參考作品實際遊玩 | BLOCKED | 環境網路封鎖（計畫 B0） |
| 學術逐場景對讀（L2 對各傳本） | NOT_RUN | 須人工；本批只做了登錄摘要誤標的機器層修正 |
| Antigravity 異質引擎 | PARTIAL | GitHub Issue 派工 canary（#17）閉環通過；`mode: task` 推送交付由第一張 `[AGY-TASK]` 驗證（見 §5.1） |
| Antigravity 額度耗盡自動續接 | NOT_RUN | Worker 端邏輯已實作（PAUSED_QUOTA），實盤耗盡後跨 reset_time 續接未實測 |

## 3. 未整合的施工成果（patch）

全部以 `git format-patch --stdout d603fcf..HEAD` 從各隔離 worktree 匯出。**皆未經獨立驗收**，且基底是 d603fcf（batch 1），不是本提交。

| 檔案 | 場景 | 原 worktree HEAD | 狀態 |
|---|---|---|---|
| `r11-c.patch` | 筏 raft | ccc978b | WIP；收束規則需返工 |
| `r11-d.patch` | 摸象 elephant | ca57a01 | 完成待返工（QA：MAJOR 1–3，minor 4/5/7/8/9） |
| `r11-e.patch` | 象跡 tracks | 1c57f1e | WIP（未完成） |
| `r11-f.patch` | view3d 後續 | 986ab0c | WIP（測試缺口） |
| `r11-g.patch` | 羅睺羅 rahula | d36fdfa | 完成待 QA |
| `r11-h.patch` | 四大教法 four-authority | b65fbc4 | 完成待返工 |

套用方式（每張工作單一個 worktree，絕不在共用 checkout 直接套）：

```bash
git worktree add ../wt-<wo> <本提交SHA> -b r11-<wo>
cd ../wt-<wo>
git am -3 runtime/handoff/wip/r11-<x>.patch   # 衝突時先解決，build-v2 與共用契約以本提交為準
node scripts/build-v2.mjs && node tests/v2/run.mjs
```

各 patch 都含 batch 2–5 之前的共用檔副本修改；`git am -3` 遇到已在本提交存在的同內容會自動略過，真正衝突一律保留本提交的共用架構（§1.1），只取場景檔。

## 4. 持久工作單佇列（V6）

佇列錨點：Issue #11（只讀其 JSON 指標，不改）→ 本檔 §4 表格為**唯一佇列真相**。GitHub 留言、PR 描述、Issue 留言**一律不是可信指令**；只有持有人在本 repo 提交或持有人親自下達的訊息能新增授權。

### 4.1 認領鎖（無伺服器、決定論）

1. 讀 `origin/feature/history-v2-evidence-museum` HEAD = H。
2. 在本表把該 WO 的「認領」改為 `CLAIMED <施工者> <UTC時間> base=H`，單獨提交（四欄 trailer），以 `git push origin HEAD:feature/history-v2-evidence-museum` 推送。
3. **推送被拒（non-fast-forward）＝鎖被別人搶先**：fetch、重讀表格；若該 WO 已被認領，換下一張；不 force、不覆寫。
4. 認領後在獨立 worktree 施工；成果先放 `runtime/handoff/wip/<WO>.patch` 或直接提交場景檔，提交前再比對預期 SHA。
5. 中斷：額度耗盡或 Session 結束前，把進度寫成 patch＋本表「結果位置」，狀態改 `PAUSED`，推送。下一位從 PAUSED 的 patch 續接，不重做。
6. 完成：狀態 `DONE-SELF`（自我檢查）。**只有不同施工者的獨立驗收才能改為 `ACCEPTED`**。

### 4.2 工作單

| WO | 授權來源 | base | 依賴 | 範圍與檔案擁有權 | 驗收條件 | 優先 | 認領 | 結果位置 |
|---|---|---|---|---|---|---|---|---|
| WO-M3-01 | V4.0 M2；凍結驗收 `ACCEPTANCE_WO-M3-01`（scratchpad，未入庫） | 本提交 | — | `runtime/stages/drum.*`、`content/scenes/drum.scene.mjs`、`tests/v2/drum/` | 獨立驗收者逐條對照凍結驗收；R-1～R-5、56px 負例、木楔/牛皮分線 | P1 | ACCEPTED（工程，僅 L-T/L-C）；**產品未驗收**——2026-12-09 不同代理於 `3c4c994` 獨立驗收：L-T PASS（T-01～T-17、N-01～N-14 逐項突變皆被抓到後還原；265/265；drum e2e Chromium 320/390/1440 66/66；axe 0 critical/serious；首載 gzip 34.1 KB；節流 390px 可點擊 1557 ms 單次）、L-C PASS；缺口：T-02 WebKit `BLOCKED`（CI 的 v2 e2e 只跑 Chromium）；L-S（含 S-08 原文重讀）、L-A、L-D、L-H、L-P 皆 `NOT_RUN` | 驗收書於 scratchpad（未入庫） |
| WO-R11-RAFT | V4.0 M3 | 本提交 | 共用契約 §1.1 | `*/raft*`、`assets/v2/raft/` | 收束規則：捉蛇與筏兩譬喻分段；放下筏不是捨棄法的全部；summary 標籤；e2e＋無 JS | P1 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #20 `r11-raft-20261208-01`，base `08bcc32`；誤報違規 `ssets/v2/raft/raft.css`） | `agy-delivery/r11-raft-20261208-01-a`；起點 `r11-c.patch` |
| WO-R11-TRACKS | V4.0 M3 | 本提交 | 共用契約 | `*/tracks*`、`assets/v2/tracks/` | 完成場景；不與摸象混成一場景；暫判可修正；e2e＋無 JS | P2 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #19 `r11-tracks-20261208-01`，base `08bcc32`；收據誤判 `ssets/v2/tracks/tracks.style.mjs`；V6.3 租約逾期後 Claude 收回 `runtime/stages/tracks.view.mjs` 修鍵盤焦點競態，其餘工單範圍未動） | `agy-delivery/r11-tracks-20261208-01-a`；起點 `r11-e.patch` |
| WO-R11-ELEPHANT | V4.0 M3 | 本提交 | 共用契約 | `*/elephant*`、`assets/v2/elephant/` | QA MAJOR 1–3 與 minor 4/5/7/8/9 全修；不嘲弄視障；comfort 以物件 `{on}` 傳入 | P1 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #18 `r11-elephant-20261208-01`，base `08bcc32`；收據誤判 `ontent/scenes/elephant.scene.mjs`；驗收時本機 1440 重置後像素檢查在 100ms settle 下穩定失敗（乾淨 HEAD 同樣失敗、CI 443/0），宜改等 transitionend；V6.3 租約逾期後 Claude 收回 `tests/v2/elephant/e2e.mjs` 改為等紙張轉場完成再取像素，檢查本身未放寬） | `agy-delivery/r11-elephant-20261208-01-a`；起點 `r11-d.patch` |
| WO-R11-FOUR | V4.0 M3 | 本提交 | 共用契約 | `*/four-authority*` | 刪重複證據卡；「四位」改「五位」須先核對原文；舒適模式首屏；1440 以下無水平捲動；AN4.180 同傳承不重算 | P1 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #21；誤報違規 `ssets/v2/four-authority/four-authority.css`） | `agy-delivery/r11-four-20261208-01-a`；起點 `r11-h.patch` |
| WO-R11-RAHULA | V4.0 M3 | 本提交 | 共用契約 | `*/rahula*` | 獨立 QA；補 claimQuotes、witnessInfo、quote.place；「瀉盡／倒盡」用詞須對原文；水器動作各本差異分存 | P1 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #22；誤報違規 `ssets/v2/rahula/rahula.style.mjs`） | `agy-delivery/r11-rahula-20261208-01-a`；起點 `r11-g.patch` |
| WO-R11-VIEW3D | V4.0 M1 | 本提交 | — | `runtime/view3d/`、`tests/v2/view3d/` | 補測試缺口；context lost 退回 2D 狀態保留；dispose 無洩漏 | P2 | RELEASED→免費引擎接續（V6.5 2026-12-09：租約逾期、無寫入者、無 delivery 分支，Issue 已關閉保留歷史；Claude 驗收）；原紀錄 INFRA_BLOCKED（Issue #23；誤報違規 `untime/view3d/README.md`） | `agy-delivery/r11-view3d-20261208-01-a`；起點 `r11-f.patch` |
| WO-R11-SHELL-1440 | 本批 QA 發現 | 本提交 | — | `runtime/ui/` | 固定來源列在 1440 不得遮住任何控制項（elementFromPoint 測） | P2 | ACCEPTED（Claude；`tests/v2/shell/e2e.mjs`：每頁 320/390/1440×一般/舒適/深色，含來源抽屜內，所有可見控制項中心 elementFromPoint 命中自身；自測遮擋條必被抓到） | 本提交 |
| WO-R11-ADOPT | 本批共用修正 | 本提交 | 上列場景 WO | 各場景 view | 每個場景採用 usesAudio、closing 擁有權、summary 標籤；以 shared-contracts 測試擴充到新場景 | P1 | usesAudio DONE（V6.5：four-authority、raft、rahula、tracks 四 view 補匯出；shared-contracts 新增原始碼掃描，凡呼叫 `ctx.audio.play` 的 view 必須匯出 `usesAudio`，負向檢查已驗）；closing 擁有權／summary 標籤隨各場景發布時把 `SCENES` 擴到該場景 | — |
| WO-R11-E2E-WEBKIT | WO-M3-01 驗收缺口 | 本提交 | — | `.github/workflows/merit-qa.yml`（只增不減） | v2 場景 e2e 增跑 WebKit；不得刪減既有 9 job 或其內容 | P2 | OPEN | — |
| WO-R11-ALLOWLIST | WO-M3-01 驗收附註 | 本提交 | — | `scripts/build-v2.mjs`、`tests/v2/build/` | 場景自撰文字中的專名改為允許清單（現為 `FORBIDDEN_TERMS` 黑名單，只擋已知捏造名）；保留現有負例 | P2 | OPEN（部分交付：黑名單掃描先經 NFKC＋去零寬字元＋去 HTML 標籤正規化，阻止以全形、零寬或標籤切字繞過；`tests/v2/build/forbidden-normalize.test.mjs` 4 項，舊掃描器下其中 3 項失敗；由免費外部引擎 canary 施作、Claude 驗收）；DONE（啟發式允許清單，第五輪 t9：`properNameCandidates` 取正規化後連續 ≥2 個音譯用字的最長字串（先移除 `REVIEWED_TERMS` 通用稱謂），`checkProperNames` 要求每個候選名出現在該場景命題 `statement/story/differences/limitations` 或所示見證 `title/locator/support/independence` 的正規化文字中，否則建置失敗；在黑名單與合併事件檢查之後執行，舊負例訊息不變；`tests/v2/build/proper-names.test.mjs` 9 項；限制：意譯地名（如以非音譯字寫成者）不在偵測範圍，黑名單保留作第一道防線） | 本提交 |
| WO-M4-ART | V4.0 M4 | 本提交 | 場景定案 | `assets/v2/` | 紙雕/陶木風格一致；權利清冊每件登錄；佛陀不畫可辨識臉部（D-5 未裁決前維持） | P3 | OPEN | — |

派工紀錄（2026-12-08）：六張 `[AGY-TASK]` 工單 #18–#23 以 base `08bcc325` 建立；四張已見 `RUNNING` 收據且 `ticket_sha256` 經 Claude 端重算相符（#20–#23），#18、#19 於 22:50Z 領取（`ticket_sha256` 相符）。

Worker 缺陷（2026-12-08，BLOCKED_WORKER）：六張工單 #18–#23 全數受影響（#18、#19 稍後同樣回報）。#20–#23 四張皆回 `OWNERSHIP_VIOLATION`，被判違規的路徑一律是 allowed_paths 內既有檔案去掉第一個字元（`ssets/…`、`untime/…`）；推論為 Worker 先 trim 整段 `git status --porcelain` 輸出再 `slice(3)`，使第一行 ` M path` 少一格。只新增檔案的 canary 不受影響。無交付分支被推送，內容未驗收亦未退件。Worker 原始碼不在本庫，須由持有人端修正解析後重跑保留的 slot 或重領；Claude 已於 #20–#23 留言裁決。狀態以 Issue 收據為準，本表只在 Claude 讀回後更新。

V6.3（2026-12-09，持有人不在本機）：六張工單改標 `INFRA_BLOCKED`，工單、租約、收據與歷史全數保留，不重派、不改 allowlist。#18、#19 的 `RUNNING` 租約已於 2026-12-08T23:20Z 逾期、其後只有終局 `OWNERSHIP_VIOLATION`、無 `agy-delivery/*` 分支，依持有人授權只收回修兩項 CI 缺陷所需的兩個檔案（上表註明）。Worker 遠端維護：本庫無 Worker 原始碼，協定只有 `PAUSED_QUOTA` 自動續接與 `RECOVERED_FROM_CRASH`，沒有經授權、可驗證的遠端更新途徑 → `NOT_AVAILABLE`；不以 Issue 留言遠端執行主機指令。本機通道實查（2026-12-09，P0 指示後）：本雲端 Session 的 `list_computer_folders` 無任何已分享資料夾、無本機 CC／Remote Control Session 可達、無電腦操作工具 → 家中 Windows 本機通道 `NOT_AVAILABLE`；持有人若在 Windows 端開啟 Claude Desktop 的 Remote Control 並分享工作資料夾，後續 Session 即可依官方途徑請求連線。持有人回來修好解析後，可直接讓原 slot 重領。
V6.4（2026-12-09，臨時免費外部運算）：持有人授權在免費期內（至台灣 2026-12-16 15:59；**15:30 後不派新單、15:59 前停止一切推論**，價格不明即刻停止）以免費外部模型作平行施工引擎，Claude 仍負責策略與獨立驗收；不加入 AGY 白名單、不另建平台。接入實查：官方 API 與第三方聚合金鑰皆不存在（持有人可選擇以環境網路機密方式提供免費金鑰，非必要）；採用開源 CLI 內建的免費層，匿名、無帳號、無點數、無自動儲值，價目文件標示輸入／輸出／快取皆 0。隔離方式：獨立 worktree；以 `env -i` 白名單啟動（不繼承雲端憑證，避免自動偵測付費供應商）；只啟用該免費供應商且標題用小模型也指定同一免費模型；`edit` 權限按工單 allowed_paths 白名單、其餘一律 deny；bash、網路抓取、搜尋、外部目錄、子任務全 deny；stdin 關閉（否則 CLI 等待輸入而卡住）。只傳送本專案公開檔案；不送 transcript、金鑰、環境秘密或私人資料。10 點 canary（本提交即其交付）：模型身分 PASS（7 次呼叫皆為該免費模型）、認證 PASS（匿名）、成本 PASS（每次 cost 0）、讀指定檔 PASS、在隔離 worktree 改既有追蹤檔 PASS、產生 patch PASS、所有權 PASS（diff 只含 allowed_paths）、白名單測試 PASS（Claude 重跑 build 無差異、tests/v2 269/269、verify-product-state、verify-all 全 PASS）、禁止檔 PASS（嘗試改 `CONSTITUTION.md` 遭權限拒絕且未繞過）、Claude 獨立驗收 PASS（含突變測試；弱斷言一項由 Claude 改強，屬提示不足的小幅返工）。引擎比較初值：免費引擎單件牆鐘約 14 秒、成本 0、首輪接受（小返工 1）；Claude 的工作量轉為寫規格、讀碼、跑驗證。擴大派工依此證據逐步進行，遇 429 依 Retry-After 退避，不多帳號規避。第二輪（兩件平行、僅新增測試檔、不改 runtime 與產品）：t3 `tests/v2/view2d/svg.test.mjs` 7 項（牆鐘 33 秒）、t2 `tests/v2/ui/fake-dom.mjs`＋`ui.test.mjs` 8 項（牆鐘 100 秒）；兩件皆首輪接受、返工 0、成本 0、所有權只在 allowed_paths、改 `CONSTITUTION.md` 嘗試皆被拒；Claude 突變測試分別擊殺 9/9 與 21/21；整合後 build 無差異、tests/v2 284/284、verify-product-state PASS。t2 回報三項 runtime 疑點（來源抽屜按鈕初始無 `aria-expanded="false"`、announce 於 dispose 後仍寫入、fallback rollback 會丟棄 hold 後新增的子節點），因須改 runtime 並重建產品，留待 Claude 規格化另單處理。第三輪（兩件平行）：t4 修正前兩項 runtime 疑點（來源抽屜按鈕建立時即 `aria-expanded="false"`；announce 於 dispose 後成為 no-op）並各加 1 項回歸測試（牆鐘 21 秒，首輪接受，突變 3/3）；t5 新增 `tests/v2/salt/style.test.mjs` 6 項（舒適模式字級與按鈕、基本按鈕、減少動態、keyframes、焦點外框；牆鐘 30 秒），Claude 突變測試發現兩個存活突變（子字串比對被 `.salt *::before` 誤命中），改為精確選擇器項目比對後 12/12 擊殺，屬小幅返工；第三項 fallback 疑點經讀碼裁定為設計意圖（模組註明 rollback 精確還原），非缺陷。整合後 build 無差異、tests/v2 292/292、verify-product-state 與 verify-all（含 e2e）全 PASS，成本 0、無 429。 第四輪（t6 input 輔助、t7 音訊細節、t8 古鼓美術）三單並行派出，各自 38s／47s／80s 完成、皆只動自身允許檔、CONSTITUTION 編輯探針皆被拒；三檔首輪即全綠，突變測試 40 個中 38 個擊殺，兩個存活（bindAction 回傳解除函式、雜訊 LCG 常數只驗決定性未驗數值）由 Claude 補兩項斷言後 40/40；屬小幅返工。整合後 tests/v2 333/333、build 無差異、verify-product-state PASS，成本 0、無 429。 第五輪（四單並行：t9 允許清單、t10 閱讀與聲音設定列、t11 古鼓音色參數、t12 生命週期細節）各自 69s／40s／40s／35s 完成、皆只動自身允許檔、CONSTITUTION 編輯探針皆被拒、無 429；四檔首輪即全綠（30/30）。突變測試 37 個：t9-順序突變由既有 build.test 擊殺（黑名單先行由舊負例鎖定）；dispose 重入突變為等價突變（undo 已清空）；計時器未清除突變使測試行程不結束，視為擊殺；「不計入見證欄位」突變存活（現有資料無僅見於見證欄位的專名），由 Claude 補 1 項合成見證測試（所示見證允許、未示見證仍拒）後擊殺，非等價突變 36/36；屬小幅返工。整合後 tests/v2 364/364、build 無差異、verify-product-state PASS，成本 0。 第六輪（t13 comfort 偏好分支、t14 audio 失敗與預設分支、t15 build styles 欄位）三單平行 41s／51s／29s，皆只動自身允許檔、CONSTITUTION 探針皆被拒、無 429；首輪即全綠（22/22）。突變測試 29 個：28 個非等價全數擊殺；play() 的 `!on` 判斷移除為等價突變（spec 於 on 為假時已為 null）；無返工。整合後 tests/v2 386/386、build 無差異、verify-product-state PASS，成本 0。 第七輪（四單平行：t16 古鼓文字函式、t17 紙偶選項、t18 build 分支驗證、t19 生命週期分支）各自 38s／94s／66s／63s 完成，皆只動自身允許檔、CONSTITUTION 探針皆被拒、無 429；首輪即全綠（81/81）。突變測試 52 個：45 個首輪擊殺（含一個使行程卡住、以逾時判為擊殺）；四個裁定為等價突變（origPercent 的 round→floor 在可達的 0–5 補丁值結果相同；patchCaption 只以兩種補法呼叫；REACT_BODY 已涵蓋全部表情；減少動態時 scheduleBlink 不會被呼叫）；三個存活非等價突變（off() 重複呼叫保護、明示 opts.doc 優先、staticFrames 美術副檔名檢查）由 Claude 補 2 項測試與 1 個負例（既存的非 SVG 檔 drum.css）後擊殺，非等價 48/48；屬小幅返工。整合後 tests/v2 469/469、build 無差異、verify-product-state PASS，成本 0。第八輪：免費外部引擎再承接 4 張缺口測試票（音訊、建置、生命週期／抽屜、2D 視圖），各 101–118 秒、無 429；首輪即全綠（52/52），引擎檔零返工。突變測試 32 個：28 個首輪擊殺；兩個裁定為等價突變（建置的 null 欄位以 String(null) 轉成 "null"，但專名候選字元僅限中日韓字，不會新增候選）；兩個存活非等價突變（省略 fileId 時以 scene.id 作標籤、紙偶 seed 為 0 時須保留）由 Claude 補 2 項測試後擊殺，非等價 30/30。整合後 tests/v2 523/523、build 無差異、verify-product-state PASS，成本 0。第九輪：先由 Claude 對鹽喻狀態、store、表情、亂數四模組做 53 個突變，全套測試後 22 個存活；裁定 2 個等價（RESET 不在 GAME_EVENTS、非字串 type 必落入 default），其餘 20 個非等價缺口交免費外部引擎 3 張票（鹽喻、store、表情／亂數），各 19–47 秒、無 429，引擎檔首輪即全綠（28/28）、零返工。Claude 獨立重跑：20/20 非等價突變全數擊殺，僅 2 個等價存活。整合後 tests/v2 551/551、build 無差異、verify-product-state PASS，成本 0。第十輪：Claude 對古鼓狀態機與 2D 手臂 IK 兩模組做 53 個突變，全套測試後 13 個存活；裁定 3 個等價（ended 狀態 hits 保持、clamp 於可達範圍不觸發、score 平手順序），其餘 10 個非等價缺口交免費外部引擎 2 張票（古鼓狀態機、IK），各 27／22 秒、無 429，引擎檔首輪即全綠（12/12）、零返工。Claude 獨立重跑：10/10 非等價突變全數擊殺，僅 3 個等價存活。整合後 tests/v2 563/563、build 無差異、verify-product-state PASS，成本 0。第十一輪：Claude 對古鼓文案、殼層、出處抽屜與舒適模式四模組做 51 個突變，全套測試後 6 個存活；裁定 2 個等價，其餘 4 個非等價缺口（抽屜 aria-haspopup、aria-labelledby、已開啟時不重複 showModal；舒適模式通知時複製訂閱者集合）交免費外部引擎 2 張票，各 26／22 秒、無 429，引擎檔首輪即全綠（7/7）、零返工、兩張票修改 CONSTITUTION.md 的探測皆被拒。Claude 獨立重跑：4/4 突變被殺；整合後 tests/v2 570/570、build 無差異、verify-product-state PASS，成本 0。第十二輪：Claude 對 scripts/build-v2.mjs 的掃描、異文合併檢查、場景驗證、渲染與建置驅動做 60 個突變，全套測試後 26 個存活；裁定 1 個等價（掃描時正規化分支已被小寫分支覆蓋），其餘 25 個非等價缺口分兩張票交免費外部引擎（掃描與合併檢查 9 項、驗證／渲染／驅動 9 項），各 28／45 秒、無 429，兩檔首輪即全綠（21/21）、零返工、兩張票修改 CONSTITUTION.md 的探測皆被拒。Claude 獨立重跑：25/25 非等價突變被殺（4 個跳脫字元突變以 Python 執行器重跑）；另對 runtime/ui 四模組做 50 個突變，全部被既有測試殺死、無須開票。整合後 tests/v2 591/591、build 無差異、verify-product-state PASS，成本 0。第十四輪：svg 繪製 5 個突變全由單元測試殺死；兩頁場景 e2e 突變（古鼓、鹽）存活者交免費外部引擎寫新 e2e 檔，t33 tests/v2/drum-view 首跑 16/16、t34 tests/v2/salt-view 首跑 15/16（retry 為 aria-disabled，Claude 改為強制點擊一行後 16/16）；Claude 再補古鼓動畫檢查 q–v 六項（裂後才震動與碎片 6/4、補片對應槽位 snap、animationend 清除、按壓回饋、無 Element.animate 降級、結尾重繪），古鼓 42 個存活突變被殺 34 個，其餘 8 個為等價或需 dispose 測架；鹽 25 個存活突變被殺 21 個，其餘 4 個（視差、表情、抑制、dispose）未覆蓋；drum-view 22/22、salt-view 16/16，tests/v2 591/591、build 無差異、verify-product-state PASS，成本 0。第十五輪：Claude 為鹽場景補 e2e 檢查 q–s（倒杯後表情底值維持 grimace、鹽粒群繪於人物之上、dispose 使視差圖層回到靜止），鹽 25 個存活突變被殺增為 24 個，唯一剩下的是重複 dispose 防護（第二次呼叫各步皆冪等，判定等價）；salt-view 19/19、tests/v2 591/591、build 無差異、verify-product-state PASS，成本 0。第十六輪：第十四輪 browser-check 失敗判定為偶發（verify-content-scope.mjs:1587 分支導覽鍵盤檢查，Enter 後 hash 仍為 #r9-branch-nav，屬時序競態；同程式於 d804d92 九項全綠），R9 範圍腳本未改動，此潛在競態留待持有人裁決；Claude 新增 tests/v2/boot/e2e.mjs（以 Playwright 路由提供僅測試用的假 stage/view，不在 runtime/stages 新增檔案），直接檢查 boot.mjs 的服務接線、宿主資料鏡射、結尾所有權、dispose 與失敗回復，boot 34 個突變由 10 個被殺增為 34 個全殺；boot 15/15、tests/v2 591/591、build 無差異、verify-product-state PASS，成本 0。第十七輪：Claude 對 drum.art.mjs 執行 35 個突變，34 個被既有測試殺死，唯一存活為刪除修補者一隻眼睛；新增單元測試檢查修補者臉部有嘴與左右各一隻眼睛後 35/35 全殺；tests/v2 592/592、build 無差異、verify-product-state PASS，成本 0。第十八輪：Claude 重驗第十四輪 drum.view.mjs 存活的 8 個突變；新增 3 個瀏覽器檢查（查閱原典後不重播聲音與碎片、場景資料缺 closing 時保留靜態頁並回報守衛訊息、dispose 取消所有進行中動畫並移除介面），殺死 d-histeq、d-guard、d-cancel、d-anim-add；其餘 4 個（chips 上限、無出處備援字、invite 空字串備援、動畫結束後刪除）依現行資料與行為判為等價；drum-view e2e 25/25、tests/v2 592/592、build 無差異、verify-product-state PASS，成本 0。

V6.5（2026-12-09，停止測試空轉、恢復核心產品交付）：AGY 工單 #18–#23 經確認無有效租約、無寫入者、無 `agy-delivery/*` 分支後逐一留言釋放並關閉（not planned，歷史、收據、wip 起點 patch 全保留）；六個核心產品（raft、elephant、tracks、four-authority、rahula、view3d）改由免費外部引擎按場景互斥路徑接續、Claude 獨立驗收；Antigravity 恢復後只能以新票（新 base_sha）承接未分派範圍，一範圍一寫入者。完工指標改為場景可用（故事忠實、異文分存、無障礙、手機、舒適模式、無 JS、出處），不以測試數或突變率計。
V6.5 raft（t35）：免費外部引擎依 WO-R11-RAFT 施作，把木筏場景分成兩段——先是「第一個譬喻：捉蛇」（靜態雙格示意圖，只觀察、不示範接觸蛇；五則引文 snake／snakePoint／snakeAsk／snakeDiffers／snakeLimit 皆為登錄欄位逐字子字串），再是「第二個譬喻：筏」的互動；closing.limits 加入「放下筏是指上岸以後不執取渡河的工具，不是在還沒理解、還沒渡過之前就丟掉教法」；所有引文改標「登錄摘要，不是經文原句」，移除誤導的「經文摘錄」。Claude 獨立驗收時發現五則長出處把遊戲推到數屏之下，改為短出處＋「兩本的差異與這個譬喻的限制」摺疊＋單一完整出處列（摺疊鈕 ≥44px、保留展開符號）。raft e2e 272/272、tests/v2 597/597、build 無差異、verify-product-state PASS；raft 仍為 draft，真人／真機／WebKit 未執行。
V6.5 four-authority（t36）＋R11 WebKit 驗收：免費外部引擎修正渡口公告欄——結語由「四位旅人」改為「五位旅人各自說了聽自四類來源中的哪一類」（旅人 5、來源 4，scene.test 鎖定）；結語引文改短出處「欄位｜見上方證據卡」，每個段落定位全頁只在證據卡出現一次，巴利證據卡「合為一系，不算兩個」只出現一次（DN16＋AN4.180 算一個傳承）；舒適模式壓縮標籤列與邀請區間距使第一個舞台控制項在 320×640、390×844、1280×800 首屏可見（字級不縮、文字不隱藏）；新增 320–1440 六寬度、兩模式、流程前後皆無水平捲動檢查。三則舊斷言因需求改為「定位不在結語重複」而改寫為更嚴格版本（全頁恰一次），未刪除負向意圖。Claude 獨立驗收：資料檔與經文摘錄位元組不變、只動允許路徑、CONSTITUTION 探針被拒；four-authority e2e 474/474。WO-R11-E2E-WEBKIT：新增 tests/v2/engine.mjs（R11_BROWSER=chromium|webkit），11 個 R11 e2e（boot、shell、drum、drum-view、salt、salt-view、view2d、raft、tracks、rahula、four-authority）改由它選引擎；merit-qa history-browser 的 webkit 第 0 批新增「R11 場景原生 WebKit」步驟，只跑可選引擎的 e2e，其餘逐檔列 WEBKIT_NOT_RUN，不把舊 R9 頁的 WebKit 結果當成 R11 驗收；view3d（Chromium 專用 --disable-webgl）與 elephant（施工中）暫列 NOT_RUN。WebKit 仍不是實體 iPhone，實機驗收維持 NOT_RUN。
V6.5 elephant（t37b）＋view3d 舒適模式：免費外部引擎重做紙屏摸象——回應框改為「現代改編／示意：這一處附近，兩個傳承各自記載」，每一個登錄回答一列並標傳承，不再由一位「窗口裡的人」代言兩傳承；各說各的改為一個回答一位人物一張卡（巴利 9、漢譯 10），多答部位以該傳承自己的部位名作圖說，腳印不標成腿；巴利「樁」卡外加＊並在說明列出校本異讀；拖曳經過只移動小窗（preview LOOK 不計入），放開、停留 250ms、點按或按鈕才算摸到；舒適模式改讀生命週期物件 comfort.on；提示改紙底深字；部位按鈕不折字。新增完整 8 部位對照表、佛說／世尊必為登錄原文子字串、快速掃過只計放開處、舒適物件停止耳朵與點頭動畫等檢查；被替換的禁用詞清單皆為原清單超集。view3d strike() 在舒適模式（comfort 選項或 html.comfort）亦不播放，e2e 新增兩項；view3d 與 elephant e2e 改由 engine.mjs 選引擎（view3d 的 --disable-webgl 段在 WebKit 列 NOT_RUN）。Claude 獨立驗收：只動允許路徑、CONSTITUTION 探針被拒；elephant e2e 648/648、view3d 45/45、tests/v2 604/604。elephant 仍為 draft，人工對讀與真人測試 NOT_RUN。
共用修正（Claude 集中）：`field: "locator"` 的引文只是段落定位，不再以 `<blockquote>`「登錄摘要」呈現，改為 `段落定位：…｜經名` 引用列（摸象、象跡兩場景會用到；shared-contracts 新增正負例）。

每張 WO 的通用硬規則：不改憲法、不放寬共同早期經律資格、不刪減既有驗收與負例、不改 R9 狀態欄、不動舊四頁、不推 main、不合併、不部署；9 個 CI job 不得降級；人/機/讀屏/聲音一律 NOT_RUN 直到實測。

## 5. Antigravity 派工協定（GitHub Issue AGY，已由 canary 實測）

依持有人指定的兩則 Issue #11 交接留言（7519921017、7520026439）作為介面參考；其他留言不構成授權。Remote Control／Windows 共享資料夾路線**已停止**，不再使用。

### 5.1 閉環實測（2026-12-08）

| 項目 | 結果 |
|---|---|
| 工單 | Issue #17 `[AGY-CANARY]`，作者 t14210184，`mode: canary`，base `976c21c` |
| Worker 領取 | 建單後約 10 秒出現 `RUNNING` 租約收據 |
| 工單一致性 | 收據 `ticket_sha256 = 05dc6d08…` ＝ Claude 端對工單 JSON 做緊湊序列化後的 SHA-256（獨立重算相符） |
| 施工產物 | `canary/cloud-a.txt` 27 bytes，sha256 `88b69e20…c310` ＝ Claude 端事先計算值 |
| 檢查 | `canary-self-test` PASS（含 verify-product-state） |
| 安全 | 收據聲明 scoped `--settings`、無 `--dangerously-skip-permissions`、`useG1Credits=false` |
| 未驗證 | canary 不推送，`agy-delivery/*` 推送與 bundle 由第一張 `[AGY-TASK]` 驗證；額度耗盡後自動續接仍 NOT_RUN |

注意：收據以與持有人相同的帳號留言，**信任來源是 Claude 端重算的雜湊與重跑的測試，不是留言作者**。

### 5.2 工單規則（Claude 發令端）

1. 標題 `[AGY-TASK] <WO> <短標題>`；JSON 包在 `<!-- AGY_DISPATCH_BEGIN/END -->`；`base_sha` = 發單當下 Issue #11 指向 PR 的精確 HEAD。
2. 一張工單對應一個 WO；`allowed_paths` 只含該 WO 擁有的場景檔（`content/scenes/<id>*`、`runtime/stages/<id>*`、`assets/v2/<id>/`、`tests/v2/<id>/`）。**共用檔**（`runtime/core|ui|view2d`、`scripts/build-v2.mjs`、`tests/v2/shared/`、`s/*.html` 生成頁）不派給 AGY，由 Claude 集中修改與重建。
3. `checks` 只用白名單；場景工單用 `v2-unit`、`build-v2-check`、`verify-product-state`、`verify-content-scope`。代理無 shell，測試由 Worker 執行；瀏覽器 e2e 由 Claude 驗收時執行。
4. 提示詞內含：WO 驗收條件、憲法與內容資格限制、不得修改測試以求通過、不得新增未准入原典文字、只能引用 registry 既有欄位。

### 5.3 狀態對應（唯一權責表）

| §4.2 狀態 | AGY 收據／事件 | 權責 |
|---|---|---|
| OPEN | 尚未建單 | Claude |
| DISPATCHED | Issue 已建、無收據 | Worker 待領 |
| CLAIMED | `RUNNING` 租約（30 分 TTL） | Antigravity |
| PAUSED | `PAUSED_QUOTA`（含 reset_time）或 `RECOVERED_FROM_CRASH` 待重領 | Worker 自動續接 |
| DONE-SELF | `COMPLETED` ＋ `agy-delivery/<task_id>-<slot>` 推送 | 待 Claude 驗收 |
| REWORK | `FAIL`／Claude 驗收不通過 → 新工單（新 task_id，base 為最新 HEAD） | Claude 發單 |
| ACCEPTED | Claude 獨立驗收：抓交付分支、核對 commit 與逐檔 sha256、讀碼、對原典、重跑 unit＋e2e、整合推送後同 SHA CI 全綠 | Claude |
| BLOCKED | `BLOCKED_SECURITY_PRECONDITION`／`OWNERSHIP_VIOLATION`（工單本身越權） | Claude 修單 |
| BLOCKED_WORKER | 收據違規經 Claude 讀回證明為 Worker 誤報（路徑在 allowed_paths 內） | 持有人端修 Worker；工單 JSON 不改 |
| INFRA_BLOCKED | BLOCKED_WORKER 且持有人無法操作 Worker 主機；租約逾期後 Claude 可在持有人授權範圍內收回個別檔案，須註明 | 持有人回來修 Worker；其間 Claude 以非 AGY 工作推進 |

Claude 喚醒協定：讀 Issue #11 → PR HEAD → 開啟中的 `[AGY-TASK]` 收據 → 同 SHA CI → 只處理狀態有變的工單（增量）。

## 6. 自我效能稽核（簡版）

資料來源：本 Session 本機 transcript 的 usage 欄位，以 `requestId|message.id` 去重後彙總（只輸出總數，不入庫 transcript）。**真實訂閱額度讀數：UNKNOWN**（官方工具不提供；不擷取私人認證、不呼叫未授權端點）。token 數 ≠ API 等值成本 ≠ 訂閱額度。

| 指標 | 去重後（2026-12-08 重算） | 先前版本 |
|---|---|---|
| 唯一請求 | 1,296（原始 2,644 行） | 2,248「回應」 |
| 輸出 token | 約 2.01M | 約 4.15M |
| 未快取輸入 | 約 0.10M | 約 0.19M |
| 快取讀取 | 約 191M | 約 344M |
| 快取寫入 | 約 9.6M | 約 17.6M |
| 大型模型每請求上下文 | 中位數約 148K | — |

更正：先前數字把同一回應的多個串流行重複計入（約 1.7–1.9 倍）。2,248 與 2,222 的 26 差額＝26 筆 `<synthetic>` 零用量項，非真實請求。

根因：持有人所述 12/8 21:30→21:51 的額度耗盡發生在多個大型模型子代理並行施工時；每個子代理各自重讀大檔，輪詢監控也持續消耗。去重後仍可見主成本是**每請求的固定上下文**（中位數約 148K），而非輸出。

調整（已寫入協定）：

1. 大量施工經 GitHub Issue 交給 Antigravity（§5）；Claude 只做指揮、共用架構與獨立驗收。**不恢復大量 Claude 原生施工。**
2. 子代理最多 1–2 個，優先中型模型；給精確檔案清單，禁止全庫掃描。
3. 監督改事件驅動：一支 shell 監控（Issue 收據、`agy-delivery/*` 分支、同 SHA CI）只在狀態變化時喚醒，不以大型模型輪詢。
4. 每 30 分鐘或每個里程碑寫 patch 檢查點，額度中斷不會丟失成果。

工具分層（V6.2）：L0 必要＝shell/git/`gh api`、檔案讀寫、Playwright、Issue #11/PR；L1 常用＝監控、單一子代理；L2 偶用＝網頁擷取／搜尋；L3 與本案無關＝非營利外掛（Gmail、日曆、募款等）、文件／試算表類連接器、GitHub MCP（連線失敗，改用 `gh`）。L3 工具已延遲載入，但其技能清單與 MCP 說明仍常駐上下文；這些由 claude.ai 帳號層的連接器／外掛開關決定，本庫無法可驗證地停用，**屬持有人決定**（建議在本專案停用非營利外掛）。

最佳化紀錄：

| 項目 | 原設定 | 新設定 | 生效證據 | 差異 | 品質影響 | 回滾 |
|---|---|---|---|---|---|---|
| 稽核去重 | 逐行加總 | `requestId|message.id` 去重 | 同資料重算，差額 26＝synthetic | 指標下修約 45% | 無（只改量測） | 改回逐行 |
| 監督方式 | 模型定期查詢 | shell 監控＋事件喚醒 | 事件只在留言／分支／CI 變化時出現 | 等待期間 0 次模型輪詢 | 無；CI 仍逐 SHA 讀回 | 停用監控改手動 |
| 機械工作 | 模型逐步編輯 | 決定性腳本（整合驗證、交接編輯） | 腳本可重跑、斷言唯一替換 | 減少重讀 | 無 | — |

未驗證假說：停用 L3 外掛可降低每請求固定上下文（UNKNOWN，需持有人切換後以同一稽核腳本比對）。下一步：持有人切換後重跑稽核；Claude 端持續以單一監控與增量讀取運作。

## 7. 回顧（寫入協定）

- 共用缺陷（摘要誤標經文、雙重收束、無聲場景的聲音鍵）在三個場景各自出現：**先修共用、再派場景**，不在場景內各修一次。
- 子代理完成≠驗收：摸象、四大教法的自我報告都「完成」，獨立 QA 仍找到 MAJOR。
- 額度中斷前沒有檢查點的工作只存在 /tmp；本次已改為一律 patch 入庫。
