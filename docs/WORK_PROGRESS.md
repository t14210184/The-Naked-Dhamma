# GitHub 即時施工續接契約

適用第三篇 R8.5 候選工程；不新增正式發布或產品接受關卡。

| 資料 | 權威位置 | 更新方式 |
|---|---|---|
| 工作線、HEAD、base、PR | PR #10 API | 每次即時讀取 |
| CI | 同 SHA merit-qa.yml pull_request run 與 jobs | GitHub 原生狀態 |
| 研究進度 | exact HEAD 的 HISTORY_COVERAGE.tsv、兩個 registry、corpus | 施工提交保存 |
| 隔離預覽 | preview repo release-manifest.json 及另行 HTTPS 驗收收據 | 分開讀取 |
| 完成、阻擋、下一步 | exact SHA commit 交接欄位、PR 歷史收據 | 每批施工者記錄 |
| 易讀快照 | PR #10 頂端 WORK_PROGRESS_LIVE 區塊 | QA 開始／結束時自動重讀 |
| 長期契約 | HISTORY_REDESIGN、EVIDENCE_STANDARD、HUMAN_DECISIONS | 只在規則真實改變時修訂 |

固定入口：[PR #10](https://github.com/t14210184/The-Naked-Dhamma/pull/10)／[即時 Checks](https://github.com/t14210184/The-Naked-Dhamma/pull/10/checks)。根目錄 AGENTS.md 為跨代理必讀入口。SESSION_EVOLUTION、舊附件及聊天摘要永遠不是即時資料。

## 自動同步

既有 merit-qa.yml 新增 progress-start（與原九項產品 QA 平行）及 progress-finish（等待前者與原 QA 結束後，即使 QA 失敗也嘗試更新）。兩者只允許指定同 repo 分支對 main 的 PR #10 pull_request，禁外部 fork，不用 pull_request_target。只有記錄工作具 pull-requests:write、actions:read；原 QA 權限與定義不變。checkout 不保留憑證，無額外 secrets 或第三方依賴；不提交檔案、不推分支、不改 PR state/base/title、不合併、不觸發 Pages。記錄工作非九項產品 QA、非額外發布關卡。

scripts/sync-history-progress.mjs 直接讀 exact SHA 清冊、登錄、原稿 blob、提交、同 SHA QA jobs 與公開隔離預覽 manifest。解析宣告而非執行 registry。缺失值 UNKNOWN，缺失 job 不能算成功。885精確單元與歷史對應分開，既有核證標籤不等於全篇／產品完成；不推定真人、真機或 HTTPS 通過。

只替換 PR 頂端 WORK_PROGRESS_LIVE_BEGIN 至 WORK_PROGRESS_LIVE_END 管理區塊；首次遷移保留舊正文並標歷史。共用 concurrency 序列化；PATCH 前重讀 state/head/body，過期 HEAD、錯誤標記拒絕寫入，PATCH 後讀回；正文接近上限則拒絕，不刪歷史。GitHub PR body API 無本程序可保證的原子比較更新，極短人工競爭仍可能發生，避免同時編輯管理區塊；讀回異常即重查 live HEAD。取消、權限失效、API 故障等可能延遲快照；**即時 API 才是權威**，不因快照未刷新停止施工。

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

node scripts/sync-history-progress.mjs --self-test 不連網：測試錯誤 PR、fork、舊 HEAD 拒絕、九 QA 與記錄分離、missing/pending/failure/cancelled 分開、同 SHA run、管理區塊重入／保留／錯誤標記拒絕、清冊去重、登錄 ID、模擬 PATCH／讀回、施工途中 HEAD 移動不寫入。遠端權限及執行仍須以實際 Actions 日誌、PR 讀回確認；不把模擬測試稱為線上成功。
