# GitHub 即時施工續接契約

> **2026-12-02最高憲法（R9.0）優先：** [CONSTITUTION.md](../CONSTITUTION.md) 與 [新版施工規格](CONSTRUCTION_R9.md) 取代本檔所有衝突的舊要求。保存底稿不等於公開或必須深化；只准共同早期經律為核心，排除後期經典、論書與註疏；R9遷移與候選交付階段以同SHA施工計畫唯一狀態欄為準。

每次解析永久指標與HEAD後先讀 CONSTITUTION.md（根目錄）及 CONSTRUCTION_R9.md（docs）；以最新有效憲法及R9未完階段裁決舊Next。SCOPE_TRANSITION期間拒絕候選封裝；CANDIDATE_ACCEPTANCE依現行計畫只准同庫PR精確封裝，九項產品QA成功後方得隔離部署及獨立HTTPS驗證；九項產品QA保留，範圍檢查納入 browser-check，正式release始終拒絕。自動PR快照的885、SEMANTIC_VERIFIED僅為舊底稿核證計數，非R9完成率；每次續接仍需另讀實際資格狀態、CI及交接。換PR必須承接憲法、R9計畫與其範圍驗收。

適用現行候選工程及R9遷移；保留既有正式發布與產品接受批准，新增內容範圍前置檢查。

| 資料 | 權威位置 | 更新方式 |
|---|---|---|
| 工作線、HEAD、base、PR | 永久 Issue #11 指標 → 指定 PR API | 每次即時讀取 |
| CI | 同 SHA merit-qa.yml pull_request run 與 jobs | GitHub 原生狀態 |
| 研究進度 | exact HEAD 的 HISTORY_COVERAGE.tsv、兩個 registry、corpus | 施工提交保存 |
| 隔離預覽 | preview repo release-manifest.json 及另行 HTTPS 驗收收據 | 分開讀取 |
| 完成、阻擋、下一步 | exact SHA commit 交接欄位、PR 歷史收據 | 每批施工者記錄 |
| 易讀快照 | 現行 PR 頂端 WORK_PROGRESS_LIVE 區塊 | QA 開始／結束時自動重讀 |
| 長期契約 | HISTORY_REDESIGN、EVIDENCE_STANDARD、HUMAN_DECISIONS | 只在規則真實改變時修訂 |

固定入口：[永久施工入口 ACTIVE_WORKSTREAM（Issue #11）](https://github.com/t14210184/The-Naked-Dhamma/issues/11)。由唯一機器可讀指標解析 active.pr、head_ref、base_ref、profile，取得該 PR 即時 HEAD／Checks；不是固定 PR 編號。根目錄 AGENTS.md 為跨代理必讀入口。SESSION_EVOLUTION、舊附件及聊天摘要永遠不是即時資料。

## 自動同步

既有 merit-qa.yml 新增 progress-start（與原九項產品 QA 平行）及 progress-finish（等待前者與原 QA 結束後，即使 QA 失敗也嘗試更新）。兩者只處理同 repo pull_request，禁外部 fork，不用 pull_request_target。同步程式讀 Issue #11，核對事件 PR 與指標、實際 OPEN 狀態及 head/base repo 和分支，非指定 PR 不寫入。只有記錄工作具 pull-requests:write、actions:read、issues:read；Issue #11 僅讀，原 QA 權限與定義不變。checkout 不保留憑證，無額外 secrets 或第三方依賴；不提交檔案、不推分支、不改 PR state/base/title、不合併、不觸發 Pages。記錄工作非九項產品 QA、非額外發布關卡。

scripts/sync-history-progress.mjs 直接讀 exact SHA 清冊、登錄、原稿 blob、提交、同 SHA QA jobs 與公開隔離預覽 manifest。解析宣告而非執行 registry。公開預覽 manifest 先讀不帶 token 的 GitHub API；若傳輸失敗，改讀固定公開 preview repo 的 main 分支 raw 檔（不傳 token、不跟隨重新導向、不接受其他 repo／channel、無有效 SHA、檔案數不符、重複或不合法路徑及雜湊格式）。已讀回但內容不合法時不以 raw 遮掩缺陷；兩路均失敗才保留 UNKNOWN 與雙重錯誤。讀取方式顯示於快照，且只代表倉庫 manifest，並非公開 HTTPS 檔案雜湊或部署驗收。缺失值 UNKNOWN，缺失 job 不能算成功。885精確單元與歷史對應分開，既有核證標籤不等於全篇／產品完成；不推定真人、真機或 HTTPS 通過。

只替換 PR 頂端 WORK_PROGRESS_LIVE_BEGIN 至 WORK_PROGRESS_LIVE_END 管理區塊；首次遷移保留舊正文並標歷史。共用 concurrency 序列化；PATCH 前重讀永久指標及 state/head/body，過期 HEAD、錯誤標記拒絕寫入，PATCH 後讀回；正文接近上限則拒絕，不刪歷史。GitHub PR body API 無本程序可保證的原子比較更新，極短人工競爭仍可能發生，避免同時編輯管理區塊；讀回異常即重查 live HEAD。取消、權限失效、API 故障等可能延遲快照；**即時 API 才是權威**，不因快照未刷新停止施工。

## 工作線遷移（PR 編號不是固定入口）

1. 依既有授權建立下一個接續 PR，確認來源及目標同 repo、OPEN、分支一致、承接原契約與未完成事項，且含 AGENTS.md、續接契約、同步程式與對應 QA 工作流程。維持 history-r8 profile 直到真正更換品質契約；新 profile 需同步實作對應清冊及 QA，不套用舊分母。
2. 更新永久 Issue #11 的唯一 ACTIVE_WORKSTREAM JSON 區塊：active.pr、head_ref、base_ref、profile 及 previous；讀回確認後在新 PR 留下交接收據。不要以最大編號、最後更新時間或模型記憶自動選 PR。不得自行合併或正式發布。
3. 指標缺失、格式錯、已關閉、指向不符：如有已授權的接續工作可修復指標；否則揭露阻擋、不猜測。自動同步不修改 Issue 指標；新的候選提交觸發 QA 並更新該 PR。指標遷移過程舊工作同步在 PATCH 前二次比對，偵測變動即拒絕；極短競爭仍以即時指標為準。
4. 永久 Issue #11 不隨工作 PR 結束而關閉。聊天專案指令只需固定此入口。現行 profile 的自動同步依候選 PR 內工作流程執行，若新階段未繼承工作流程或不符合 QA 觸發路徑，快照不會自動刷新，仍須直接讀 API 並補齊工作流程。

## 每批施工的結構化交接

提交標題保留批次（例如 R8.5 batch N），commit message 正文以四個單行欄位記錄：

```text
Work-Completed: 具體成果、定位或檔案
Validation: 已實跑檢查、尚未執行項目；CI 以同 SHA live 結果為準
Blockers: 未解缺陷、來源限制；確實無阻擋才填 NONE
Next: 按優先順序可直接執行的下一步
```

長篇原典、反例、驗收收據保存為同 SHA PR 留言；提交與工作日誌是可追溯歷史。不要每批另提交含自身 HEAD 的追蹤檔，避免自指 SHA、CI 循環及版本漂移。同步工作缺失時先讀 API 後續作；可用現有連線工具補寫管理區塊，保留區塊外歷史並讀回。不得新增人工批准作為施工前提。

## 驗證與恢復

node scripts/sync-history-progress.mjs --self-test 不連網：測試錯誤 PR、fork、舊 HEAD 拒絕、九 QA 與記錄分離、missing/pending/failure/cancelled 分開、同 SHA 與指定 PR/run ID、管理區塊重入／保留／錯誤標記拒絕、清冊去重、登錄 ID、模擬 PATCH／讀回、施工途中 HEAD／永久指標移動不寫入、以模擬新 PR #42 證明無固定 PR #10 依賴、非活動 PR 不寫入。另測公開 API 403 後無憑證 raw fallback、雙路失敗、錯誤 manifest 身分、重複檔名、無效數量、超量回應與已取得無效資料不得 fallback。遠端權限及執行仍須以實際 Actions 日誌、PR 讀回確認；不把模擬測試稱為線上成功。

### R9 即時進度同步補強

沿用原 history-r8 工作線協定（僅為同步解析識別，不代表R8內容契約優先）；PR自動快照新增同SHA憲法與R9計畫直連、實際文件blob與計畫階段、browser-check範圍步驟實際結果及歷史底稿指標標籤。缺文件、階段或步驟不得推定合格，標UNKNOWN並重讀。既有九項產品QA、舊記錄保留及唯一永久入口不變。

## 持有人 M0 裁決紀錄（2026-12-09，延續 V6.8；不修改最高憲法、不新增人工關卡）
- D-2：新場景最終取代舊四頁，須先完成全部既有學術、工程、美術、真人及真機驗收；本裁決不等於批准立即替換或正式發布。
- D-3：暫不引入 Three.js 與 esbuild；現有架構不足時才依實證重新提出評估。
- D-4：美術方向為立體紙雕、陶土與木質 3D 物件；先完成鼓場景樣品及品質驗收，再擴展全站。
- D-5：佛陀不呈現可辨識具體面容；不將藝術想像冒充歷史事實。
- D-6：參考錄影未提供；先完成不依賴錄影的工程，不得虛構參考資料。
- D-7：真人、兒少、60 歲以上長者及實體裝置驗收維持 NOT_RUN，不阻擋其他已授權施工；先完成測試方案、候選產品與操作流程。
- X-1：外包原典查證（大正藏原文、可靠數位版本、其他早期傳承），確認 MA14 水器「倒盡／瀉盡」差異；不得依模型猜測裁決。
- X-3：授權修復分支導覽鍵盤時序競態，以實際狀態及事件完成作等待條件、保留有界超時；禁止降低或刪除原有測試要求。
