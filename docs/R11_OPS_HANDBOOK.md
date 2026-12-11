# R11 施工營運手冊（無人值守監督版）

本檔是 R11_REBUILD 施工的**營運規格**：誰做什麼、何時喚醒裁決者、遇到什麼狀況如何處理。內容資格以 [CONSTITUTION.md](../CONSTITUTION.md) 與 [CONSTRUCTION_R9.md](CONSTRUCTION_R9.md) 為最高依據，本檔不放寬任何一條。

## 0. 新 Session 初始化（不得略過）

只讀 Issue #11 與本手冊**不足以**開工。依序：

1. `AGENTS.md`（固定入口）。
2. 永久 Issue #11 唯一 JSON：active.pr、head_ref、base_ref、profile。
3. 該 PR 實際 HEAD、base、state（OPEN、同 repo、分支一致）。
4. **同 SHA** 的 `CONSTITUTION.md` 與 `docs/CONSTRUCTION_R9.md`（唯一狀態欄），之後才讀其他文件。
5. 同 SHA 的 `docs/HISTORY_REDESIGN.md`、`docs/HISTORY_COVERAGE.tsv`、`docs/WORK_PROGRESS.md`、最新提交四欄。
6. 同 SHA 的 CI 實際逐 job 結果（不是 PR 文字快照）。
7. 最後才讀本手冊與 `content/ops/r11/`（監督系統實體與狀態）。

## 1. 角色分工

| 角色 | 職責 | 不做 |
|---|---|---|
| 裁決者（Opus） | 架構與品質裁決、處理升級事件、寫規格 | 逐批監工、反覆讀完整日誌、親自做標準場景 |
| 監督程式（確定性腳本） | 派工、套用、整合 gate、提交推送、讀 CI、排獨立稽核、記錄升級 | 任何判斷內容真偽或美術品質的決定 |
| Muse（OpenCode） | 標準場景施工（D-4 美術、e2e 圖層檢查、審查紀錄） | 改 `scripts/data/*`、`scripts/build-v2.mjs`、刪斷言 |
| Antigravity（AGY） | 複雜缺陷根因、Muse 三次失敗後的中央診斷、獨立內容忠實度／互動／對比稽核、高品質美術 | 與 Muse 同時寫同一路徑 |

## 2. 監督迴圈（`content/ops/r11/r11d.sh` v2.2.3）

監督程式本身不呼叫任何模型。

- **唯一整合者**：只有 r11d.sh（`R11_INTEGRATOR=1`，持 `integrator.lock`）可經 `commit-push.sh` 推送；其他呼叫者 exit 7（`ERR:not-integrator`）。autopilot.sh 不再呼叫舊 persist.sh。共同基準只由整合者前移。
- **路徑**：所有腳本以環境變數 `SCRATCH` 定位（未設時取腳本所在目錄）；agy-post.sh 的 Python 以 `os.environ["SCRATCH"]` 讀取。

1. **共同基準週期**：每個 epoch 以當時 PR HEAD 為 `cycle/base`。AGY 工單一律以此為 `base_sha`。Muse 通過的補丁與已驗證的 AGY 交付先放入 `ready/`，**週期中不推送**，所以 Muse 不會讓施工中的 AGY 工單過期。
   - 週期在 `ready/` 非空，且「AGY 有效工單為 0」或「週期 ≥6 小時」時結束。
   - 週期滿 4 小時後不再派新 AGY 工單。
   - **週期結束不丟棄未完成 AGY 成果**：仍在執行的工單留在 `agy/open.tsv` 跨週期續收；基準過期而無法套用的 AGY 交付移入 `ready/held/`（留言標 HELD，非丟棄、非成功），下個 epoch 以新基準重試，至多 2 次後升級 minor。
   - 週期中若 HEAD 只因持久化提交（僅 `content/ops/r11/`、本手冊）前進，基準自動前移，不視為他人移動。
   - **基準同步（v2.2）**：每輪迴圈先執行 `epoch_sync`。`ready/` 為空時，只要基準不是 HEAD 或週期已滿 4 小時，就以 HEAD 開新 epoch；過期週期不會永久卡住派工。
2. **AGY 收件**：只看最後收據狀態。
   - RUNNING／CLAIMED／QUEUED／PENDING／LEASED 與暫停狀態（PAUSED_QUOTA、HOST_PAUSED、`PAUSED*`、`*_PAUSED`、SUSPENDED）算有效並行，佔名額；暫停只記入 `agy/paused.log` 並升級 minor 一次，**不判失敗、不關閉**。GitHub API 讀取失敗時工單維持原狀。
   - 終態非 COMPLETED（OWNERSHIP_VIOLATION、NODELIVERY、EMPTY、FAILED、REJECTED），或驗證失敗、diff 為空、刪除斷言：
     - 發布失敗裁決留言，以 not_planned 關閉，保留收據與分支；
     - 寫入 `agy/rulings.tsv`，釋放名額；
     - 原工單只重派一次（`r1-<原檔名>`，標題只帶一個 `-r1`）；重派額度以**原始工單身份**記於 `agy/requeued`，r1 工單再失敗不再重派，寫入摘要。Muse 返工同理以 `muse/<票>/orig` 的原始票號計算，`-r1`、`ia` 等新名稱不重新取得額度。
   - agy-post.sh 讀取開放工單失敗時一律不派工（`ERR:api-failure`），不以未知數量當 0。
   - **絕不標成功。**
3. **AGY 派工**：
   - 上限 3 張有效工單，派工時持有 `agy-dispatch.lock`（<1200 秒）。監督程式另以 `AGY_MAX_OPEN`（預設 1）限制：先完成一張工單的完整閉環（領取、施工、交付、遠端 SHA、收件、整合、CI），再由裁決者調高。
   - **task_id（v2.2）**：取自原始工單檔名（去除 `r1-` 重派前綴，以 `-r1` 標記層級），加基準 SHA 前 8 碼，例如 `r11-agy-a0-infra-efd27623`；絕不取自標題。派發前必須符合 Worker 安全 slug `[a-z0-9]+(-[a-z0-9]+)*`、長度 ≤64，且不與 `agy/task_ids.txt`（本地紀錄＋全部 `[AGY-TASK]` issue 本文）重複；重複時加 `-n2`…；不合格則不派發，移入 `agy/blocked/` 並升級 minor。不放寬 Worker 檢查。
   - **R3-A**：AGY 不得自主修改 `tests/v2/run.mjs`、`tests/v2/shared/`、`scripts/`。任何允許路徑觸及上述者，監督程式不派發，移入 `agy/blocked/` 並升級 minor。基礎設施問題只派「限定範圍根因診斷＋修復方案」（只寫 `content/reviews/`），由具權限的整合者實作。不得解除 R3-A。
   - **檢查項（v2.2.3）**：每張AGY票一律帶四項 `v2-unit`、`build-v2-check`、`verify-product-state`、`verify-content-scope`（Worker OWNER_GATE_POLICY強制；#67以兩項被REJECTED_VALIDATION）。v2.2.1的審查票兩項例外已撤回，不得放寬Worker限制；審查票範圍仍由allowed_paths／expected_files限定。#66實為a0-infra票`empty_diff`，非檢查項造成。
   - **交付守則（v2.2.4）**：#66（407秒）、#68（92秒）四項檢查下皆`empty_diff`。比對唯一完成的#59／#60：當時提示含〔Delivery guard〕與共同硬規則（約4 KB），監督程式生成的提示僅約1 KB且缺此段。v2.2.4起每張票提示末尾逐字附加`agy/common-guard.txt`（取自#33已驗證文字）及〔Deliverable〕段：必須以檔案編輯工具寫入每個expected file，聊天回覆或分析不算交付；Worker不提供shell，未執行項目寫NOT_RUN。審查票另列每場景須讀的檔案。不改Worker限制、模型或檢查項。
   - 模型只能是 `gemini-4-hydrogen-high`，effort 只能是 `high`；禁止其他模型、其他等級、自動備援與付費模式。工單本文明載此限制。
4. **Muse**：
   - 逐佇列（每佇列 4 場景）在週期基準上施工。autopilot 以分離程序執行（`muse/running/<佇列>.tsv/.pid/.rc`），監督迴圈每輪只輪詢，**AGY 收件、裁決與摘要不等待 Muse**。程序無結束碼即消失（容器回收）時，已有判定者照常進 gate，未完成票只重新排入一次（`<佇列>-resume`）。
   - 已執行過的佇列可用 `r11d.sh 0 muse-finish <佇列>` 只做 gate 與入 `ready/`，不重新施工。
   - PASS 且刪除斷言 0 的票，在獨立 worktree 跑該場景＋深淺主題對比 gate，通過才進 `ready/`。
   - 失敗帶失敗行返工，最多 2 次，然後轉 AGY 中央診斷。
5. **週期整合**：
   - 在同一基準上先套 AGY、再套 Muse 補丁（`s/*.html` 不套，改由 `scripts/build-v2.mjs` 重生）。
   - 跑一次全 gate：build 無過期 `s/`、unit、product、scope、yaml、所有觸及場景 chromium e2e 與 contrast。
   - 失敗則逐補丁累積隔離，只退回失敗者。
   - 然後一次提交（四欄）並推送，同提交同步 `content/ops/r11`。
6. **CI（逐 job 分流）**：
   - 判定沿用 `ci-chain.sh` 的精確九產品 QA 規則：該 SHA 的 pull_request run 中，`browser-check` 與 `history-browser (chromium|webkit, 0..3)` 九個名稱各取最新 job 皆 success 才是 `CI_GREEN`。API 失敗、JSON 不完整、缺任一 job、無 PR run 一律 `CI_UNKNOWN`（重查 `CI_UNKNOWN_MAX` 次後升級，**絕不當綠**）；紅燈但讀不到失敗 job 亦為 UNKNOWN。
   - 週期整合後只有 CI_GREEN 才以 completed 關閉 AGY 工單；否則留言說明、不關閉，記入 `agy/ci-wait.tsv`，待後續綠燈 SHA（含該 SHA 為祖先）自動釋放。
   - 基礎設施 job（install／setup／fonts／cache／checkout 步驟失敗，或測試前取消／逾時）：同 SHA 單 job 重跑，最多 2 次；**不派 Muse**。重試用盡升級 minor。
   - 產品 job（測試步驟失敗）：原始日誌 gzip 保存於 `content/ops/r11/ci-logs/<sha8>/`；以 `##[group]` 段落把 FAIL 行歸屬到場景，每場景開 Muse 修正票（同場景上限 3 輪），票文引用原 FAIL 行並**禁止刪除或弱化 hit-test（elementFromPoint）與真實滑鼠拖曳斷言**。
   - **歸屬修正（v2.2.1）**：日誌目錄 `muse/ci-<sha7>/` 先建立；縮排的 `  FAIL` 行（如 elephant）同樣歸屬。bf175d39 的 MAJOR 因舊版兩個缺陷誤判「無可歸屬 FAIL」，原始日誌保留於 `ci-logs/bf175d39/`。
- 「延後停機（v2.2.2）」：`ci()`發現無法歸屬的產品失敗時只設`CI_HALT`，待`cycle_close`完成ready歸檔、AGY稽核及新週期後才停機；bf175d39因舊順序在推送後中斷，記帳已由Opus手動補完（quest→ready/done/bf175d39）。
   - 只有無法歸屬場景的失敗或超過 3 輪才停機喚醒裁決者。
   - **持久化不等待 CI**：`ops_commit` 只提交 `content/ops/r11/`＋本手冊，不等 CI，紅燈不阻斷。
7. **稽核閉環**：整合後自動為新美術場景排 AGY 稽核。稽核檔中的 `FIX <scene>: …` 行自動變成 Muse 修正票，同場景最多 3 輪，之後排 AGY 診斷。不喚醒裁決者。
8. **摘要**：每 2 小時由腳本寫入 `logs/summary-*.md`，同步到 `content/ops/r11/summaries/`。推送失敗時保留 `cycle/summary-unpushed`，每輪重試 `ops_commit`，直到摘要確實在 PR 分支上。

## 3. 何時喚醒裁決者

| 等級 | 檔案 | 例子 | 動作 |
|---|---|---|---|
| minor | `r11d.escalate` | 重派後仍失敗、斷言被刪的票、FIX 超過 3 輪 | 只寫入摘要，**不喚醒** |
| major | `r11d.major` + `r11d.halt` | 無法歸屬場景的 CI 失敗或同場景超過 3 輪、遠端被他人移動、整合推送失敗、整合後組合 gate 仍失敗、憑證掃描命中、IDLE | 停機並喚醒裁決者；**同時留持久收據**：PR #10 留言（原因、HEAD、NOT_RUN），分支未變時另做 ops 提交 |

裁決者不固定喚醒、不讀完整日誌。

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
| 監督腳本不持久 | 獨立於 CI 的 `ops_commit`；每次週期提交也都把實際腳本、佇列、票、AGY 狀態、裁決、CHECKPOINT、摘要同步到 `content/ops/r11/`（路徑改寫為 `$SCRATCH`，提交前掃描憑證） |
| Windows 長命令列／生成頁越權（#62／#63） | AGY `a0-infra` 僅作診斷（R3-A），交付 `content/reviews/agy-infra-diag.md`；整合者實作。整合時 `s/*.html` 一律由 build 重生 |
| CI 基礎設施失敗被誤當產品缺陷 | 逐 job 分類；基礎設施只重跑、不派 Muse |
| 停機只寫 /tmp | 停機必留 PR 留言與 ops 提交收據 |

## 5. 剩餘工作（截至本檔提交）

| 類別 | 項目 |
|---|---|
| Muse D-4 美術（29 場景，8 佇列） | anatta、brahma、council-500、council-700、dead、dependent、dhamma-gift、eight-thoughts、eightfold、empty-world、food、friend、fruit、intention、jhana、kamma、leaks、life、mindfulness、sivaka、ten-deeds、three-merits、twin-sala、vaccha、vinaya-money、vinaya-pavarana、vinaya-retreat、vinaya-sima、vinaya-training |
| 已裁決失敗（非成功） | #62、#63 OWNERSHIP_VIOLATION（velama、angulimala 美術改交 Muse q09）；#64 NODELIVERY（king／giving／saw／quest 稽核重派） |
| CI 7019d9a | chromium shard 0：字型／PIL 安裝逾時＝基礎設施，單 job 重跑；WebKit shard 0 jhana（320px simile-lotus 被 set-on 遮擋、formula-second readout）與 browser-check anatta fix06（拖曳後 Enter）＝產品缺陷，交 Muse，不降斷言 |
| AGY 待派 | a0-infra 診斷（R3-A，只寫 review：Windows 長命令列、生成頁越權根因、共用契約測試 36→55 修復方案）；elephant／two-arrows／teacher／sigala 稽核；king／giving／saw／quest 稽核；anatta／brahma／council-500／council-700 稽核 |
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

## 7. 恢復程序

1. 依 §0 初始化（憲法、R9、Issue #11、PR HEAD、同 SHA CI 均須讀）。
2. 依 `content/ops/r11/DEPS.md` 準備工具（node、gh、python3、flock；`npm --prefix $SCRATCH/muse/oc ci` 重建 OpenCode；playwright 與 @axe-core/playwright 版本同 CI）。
3. `bash content/ops/r11/restore.sh content/ops/r11 <新SCRATCH>`：為 ops_sync 的精確反向，還原腳本、Muse 佇列與票（含未整合補丁 `patch.diff`/`base.patch`、返工計數、orig）、`ready/` diff 與 meta、held/rejected、AGY 狀態、CI 日誌、摘要；並建立 `r11d.stop`，不會自動啟動。
4. 建立整合 worktree `$SCRATCH/wt-int2` 指向 PR HEAD。
5. 可先跑離線演練：`bash content/ops/r11/drill/drill.sh content/ops/r11`（stub gh／opencode，不連網、不耗模型額度；涵蓋還原、AGY 派工、API 失敗、額度暫停、原始身份重派、CI 精確九項／UNKNOWN、唯一整合者、容器中斷）。收據見 `content/ops/r11/drill/`。
6. 若 `agy/open.tsv` 中的工單仍在執行或暫停，保留不動。
7. 啟動：刪除 `r11d.stop` 後 `SCRATCH=$SCRATCH setsid nohup bash $SCRATCH/r11d.sh 24 > $SCRATCH/logs/r11d.out 2>&1 < /dev/null &`
   - 停止：`touch $SCRATCH/r11d.stop`
   - 單次指令：`r11d.sh 0 summary`、`r11d.sh 0 ci <sha>`、`r11d.sh 0 ops-sync <worktree>`、`r11d.sh 0 ops-commit [tag]`（只持久化，不等 CI）
8. 若 `r11d.major` 存在：讀其內容與 PR #10 最新停機留言，處置後將其移入 `logs/` 再啟動。

## 8. 不可違反

- 不改最高憲法；不放寬共同早期經律資格；不刪除或降低既有驗收與負向測試。
- 不覆寫他人成果；不 force push；不推 main；不合併；不正式發布或部署。
- 不使用付費 API 或額外點數；不外流任何憑證。
- 不解除 AGY R3-A；AGY 唯一自主模型為 `gemini-4-hydrogen-high`（high）。
- 未執行的真人、實機或學術驗收，一律標 NOT_RUN。
