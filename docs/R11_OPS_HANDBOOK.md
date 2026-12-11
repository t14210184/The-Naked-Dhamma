# R11 施工營運手冊（無人值守監督版）

本檔是 R11_REBUILD 施工的**營運規格**：誰做什麼、何時喚醒裁決者、遇到什麼狀況如何處理。內容資格以 [CONSTITUTION.md](../CONSTITUTION.md) 與 [CONSTRUCTION_R9.md](CONSTRUCTION_R9.md) 為最高依據，本檔不放寬任何一條。

## ★ 2026-12-11 Antigravity Gemini 4 Neon HIGH 接管與 v2.3 確定性監督啟動（V8.2）

- **控制器狀態**：`policy/planner-state.json` = `NEON_PRIMARY`（Opus 5h 額度耗盡後由持有人手動交接至 Gemini 4 Neon HIGH；本環境未提供可靠的自動模型切換，絕不假裝已自動化）。
- **已修復並以離線演練 68/68 PASS 驗收（`drill/receipt-v2.3.txt`）**：
  1. `r11d.sh`、`commit-push.sh`、`ci-chain.sh`、`agy-post.sh`、`autopilot.sh`、`restore.sh`、`ws.sh`、`muse-guard.sh`、`muse/dispatch.sh` 全面升級至 v2.3。
  2. 永久禁止新 AGY/Hydrogen 派工（`policy/NO_NEW_AGY` 預設拒絕，`agy-post.sh`、`agy_post`、`agy_audit`/`seed-audit`、`agy_fail` 重派、`muse_rework` 上限均不開新 AGY 票，改寫 `planner/escalations.tsv`）；既有 `#71`/`#72` 收件與綠燈結案保留。
  3. `muse_fix_from_audit` 依場景聚合去重、冪等、按實際輪次計數；`quest` 已 3/3 時保留全部 finding 於 `planner/unresolved-audit-<sha8>-quest.md` 交總控裁決，不跑第 4 輪、不轉 Hydrogen。
  4. `muse_poll` 修復無 PID 時 `kill -0 0` 誤判；`restore.sh` 還原 `queues/running` TSV/RC 並棄用舊 PID；`muse-guard.sh` 強制台北時窗（12/16 15:30 停派、15:59 停推論）、精確 pin `opencode/muse-ember-1.1-free` 與零費用驗證；`autopilot.sh` 保留最多 4 個 Muse 並行並以 `gate.lock` 序列跑本地 gate 防 2 vCPU 爭搶；`cycle_close` 結束後觸發 `summary-unpushed` 立即持久化狀態至 GitHub。
  5. 舊 `r11d.major`（12-11 00:06/00:08 已解決事件）已依 §7 移入 `logs/r11d.major.resolved-20261211`。
- **雲端確定性流水線**：`r11d.sh` v2.3 以背景常駐啟動，自動依序執行：(1) `muse_poll` 恢復 `q04`（t313–t316 既有補丁，零重推論）與 `agy_check` 收件 `#72`（併入已 staged `a-71`）；(2) `cycle_close` 整合六份交付、跑全 gate、推送新 SHA、確定性等九項產品 QA 綠燈才關 `#71`/`#72`、轉出合併後 `friend` 修正票並保留 `quest` 三條未解 finding 給總控；(3) 續跑 `fx-*` 與 `q05`–`q09`（唯用 `opencode/muse-ember-1.1-free`）。
- **雲端宿主生命週期**：本 Remote Agent VM 非永久主機（無 crontab/user systemd）。每次週期結束與每 2 小時摘要自動 `ops_commit` 持久化至 GitHub；若容器回收，新 Session 依下方 5 分鐘重建指令 `restore.sh` 即可接續，不遺失成果。

## ★ 2026-12-11 Antigravity Opus 接管進度（V8.2；Claude 額度保全中途保存，Neon HIGH 可直接接續）

- **已完成並保存（content/ops/r11）**：`ws.sh`（由 Issue #11 動態解析 PR/分支並驗證 OPEN、同 repo，失敗即拒絕）；`muse-guard.sh`（每次 Muse 請求前驗證台北時窗 12/16 15:30 停派、15:59 停推論、精確 pin `opencode/muse-ember-1.1-free`、Zen 供應及 models.dev 零價格；不明即 DENY）；`muse/dispatch.sh` v2.3（呼叫 guard、timeout 不超過推論截止、事後由 OpenCode 日誌驗證 providerID/modelID，否則丟棄補丁）；`restore.sh` v2.3（還原 `queues/running` 的 TSV/RC 至 `muse/running`，舊 PID 只存 `.pid.stale` 不作存活證據；還原 policy/planner；預設建立 `policy/NO_NEW_AGY`）；`muse/oc1.sh`/`oc.sh` CA 預設改為 `/etc/ssl/certs/ca-certificates.crt`；`policy/NO_NEW_AGY`。Muse Canary 實測 PASS（`canary/RESULT.md`）。
- **尚未完成（下一位總控依序做，不重做上列）**：
  1. `r11d.sh` 尚為 v2.2.8，**不可啟動**。需改：(a) 讀 `cycle/ws.env`（ws.sh）取代硬編分支/PR #10（ls-remote、ops_commit、receipt、agy_post target_ref；`ci-chain.sh` 的 `CI_PR`；`commit-push.sh` 的 BR 與 Claude 身分/Session 尾註→真實控制者 `R11_CONTROLLER` 記錄）；(b) `agy_post`、`agy_audit`、`agy_fail` 重派、`muse_rework` integ2 診斷在 `policy/NO_NEW_AGY` 存在時改寫 `planner/escalations.tsv`，不入 agy/queue；`agy-post.sh` 亦須拒絕；(c) `muse_fix_from_audit` 依場景聚合去重 FIX 行，每場景每 SHA 一票、fixcount 每實際輪次只加一次且冪等，超過3輪→planner（quest 已=3：#72 三條 quest finding 保留為未解，不得第4輪）；(d) `muse_poll` 無 pid 檔時 `kill -0 0` 誤判存活，須改為 pid 檔存在且 >1 才檢查；(e) `ops_sync` 持久化 `policy/`、`planner/`、`ws.sh`、`muse-guard.sh`、`agy/hold`；(f) `muse_start` 前呼叫 `muse-guard.sh dispatch`。
  2. 跑 `drill/drill.sh` 44 項＋新增負測（running 還原 round-trip、NO_NEW_AGY 全入口、FIX 聚合、時窗/價格 DENY）。
  3. 整合：a-71（`ready/a-71.diff`）、#72 交付 `agy-delivery/r11-agy-audit-b9d42cff-aa192cb5-a@70b16c0a`（agy-verify 後 stage）、q04 t313–t316 既有 patch（`r11d.sh 0 muse-finish muse/running/q04.tsv`，不重推論）→ cycle gate → 新 SHA 九項 QA 綠才關 #71/#72。
  4. q05–q09：先1–2張 Canary 票，通過後最多4並行；只用 muse-ember-1.1-free。
- **環境重建（約5分鐘）**：`bash content/ops/r11/restore.sh content/ops/r11 ~/r11s`；`npm --prefix ~/r11s/muse/oc ci && (cd ~/r11s/muse/oc/node_modules/opencode-ai && node postinstall.mjs)`；`npm --prefix ~/r11s install --no-save playwright@1.57.0 @axe-core/playwright@4.10.2 && (cd ~/r11s && npx playwright install --with-deps chromium)`；`sudo apt-get install -y fonts-noto-cjk python3-pil python3-yaml`；`git -C <repo> worktree add --detach ~/r11s/wt-int2 origin/<head_ref>`。容器非永久：本雲端 VM 無 crontab/user systemd，背景 daemon 只在 VM 存活期間有效。
- **Opus→Neon**：本環境未驗證有可靠自動模型接棒；不得假裝自動切換。人工接管指令：「讀 Issue #11 → PR HEAD → 本節，從『尚未完成』第1項接續；不重做已保存項目；不派 Hydrogen；不等 CI 輪詢。」

## ★ 2026-12-11 Claude 停機交接（新總控：Gemini 4 Neon）

**狀態：Claude Cloud 監督器 r11d v2.2.8 已以 `r11d.stop` 正常停止；Claude 不再自行啟動第二套整合者。** Claude 只保留為重大事故與獨立裁決備援。

- **已整合（GitHub 實際 HEAD，勿重做）**：`aa192cb5` = m-t309..t312（CI 9/9 綠，run 48714394819）；之前 643ab2e(runwin01)、b9d42cf(quest)、ca235a0 皆綠。已整合票見 `content/ops/r11/ready/done/*/` 與 git log。
- **未整合但已完成（可恢復，勿重派）**：
  1. Muse 批 q04（t313 fruit、t314 intention、t315 jhana、t316 kamma）：rc=0，四票 round1 gate PASS（`muse/state/verdicts.tsv`），尚未 staged；補丁在 `content/ops/r11/tickets/t31[3-6]/patch.diff`，批檔在 `queues/running/q04.{tsv,rc}`。接手者還原後走原 muse_finish→staging→cycle_close 流程（重新跑 contrast gate），不重新施工。
  2. AGY #71（task `r11-agy-audit-aa192cb5-aa192cb5`）：COMPLETED、遠端 `agy-delivery/r11-agy-audit-aa192cb5-aa192cb5-a@b9fa9d0f`（父 aa192cb5，1 檔）、supervisor VERIFIED，已 staged 為 `ready/a-71.diff`+`.meta`。待 cycle_close 整合→CI 綠→以 completed 關閉 #71。其 `FIX friend:` 兩行（calm() 未讀 ctx.comfort；drag 監聽應掛 window）經 Claude 讀碼確認，整合時由 muse_fix_from_audit 自動轉 Muse 票。
- **仍有效租約（防重複認領）**：AGY **#72**（task `r11-agy-audit-b9d42cff-aa192cb5`，quest 稽核）OPEN，記錄於 `agy/open.tsv`；交付預期在 `agy-delivery/r11-agy-audit-b9d42cff-aa192cb5-a`。AGY_MAX_OPEN=1：#72 終態前不得再派 AGY。Muse：無執行中程序；待派 q05–q09（`queues/pending/`）。
- **擱置（逐張放回）**：`agy/held` 中 audit-7019d9a、audit-ad835192、audit-ca235a02、r1-a0-infra、r1-audit-22175cf2、r1-audit-3324d1db、r1-audit-3e7d8ac6（未鏡像者以 ops 前次提交為準）。
- **返工計數**：fixcount quest=3（已達上限，再失敗即升級裁決）、anatta=1、dead=1、jhana=1。Muse 返工上限 3 輪不變。
- **不變約束**：AGY 四項 mandatory checks（v2-unit、build-v2-check、verify-product-state、verify-content-scope）；R3-A 路徑限制（AGY 不得改 tests/v2/run.mjs、tests/v2/shared/、scripts/）；AGY 唯一模型 gemini-4-hydrogen-high、禁止自動備援及付費；Muse 僅用既有免費模型與授權期限；空交付不算；最多 4 平行；不改憲法、不推 main、不合併、不部署、真人/裝置驗收維持 NOT_RUN。
- **接手步驟**：讀 Issue #11→PR #10 實際 HEAD（預期為本 ops 提交，父 aa192cb5）→ `restore.sh`（會建 `r11d.stop`，不自動啟動）→ 確認 #72 狀態 → 由單一控制器恢復；同時間只能有一個整合者推送本分支（commit-push.sh 的遠端 SHA 比對會拒絕過期基準）。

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
   - **Worker端v2-unit（v2.2.5）**：#69首次真正寫檔（12,655 bytes），其餘三項PASS，僅v2-unit在Windows Worker失敗；Linux同基準2,939/2,939通過。輸出止於檔案清單、無任何測試輸出：`tests/v2/run.mjs`以絕對路徑把全部測試檔放在單一命令列，200檔（26eca8d4）通過、245／249檔失敗，符合Windows命令列32,767字元上限。修正交Muse（runwin01：相對路徑＋分批、每批皆執行、任一批失敗即失敗、不刪不略任何測試）；AGY依R3-A不得改此檔。修正整合前以`agy/hold`暫停AGY派發，避免票券在同一原因上耗盡唯一重派。
   - **稽核票只列真實場景（v2.2.6）**：#70（audit-643ab2e2）empty_diff，原因為監督程式工單缺陷：稽核場景清單含`contrast`（主題對比測試套件，非場景，`content/scenes/contrast.scene.mjs`不存在），來自Muse佇列列欄位而未經`scenes_of`過濾。cycle_close現只保留存在`content/scenes/<名>.scene.mjs`者；稽核提示改為「先建立含標題與空結果表的交付檔，再邊讀邊填；缺檔場景列NOT_RUN並註明原因」。#70以not_planned結案、不重派（工單缺陷非Worker責任），證據與工作樹保留。runwin01整合後實測2,939/2,939（Muse自評過度陳述，以本機獨立實測為準）。
   - **序列閘門不得餓死AGY（v2.2.7）**：muse_finish逐票執行gate（每票約4–7分鐘），期間主迴圈的agy_check／agy_post不會執行，導致audit-b9d42cff重啟後未張貼、終態工單不能即時收件。現於每票閘門前先執行agy_check與agy_post（變數已核對無衝突）。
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
