# The Naked Dhamma — 新工作階段必讀

本檔是固定入口與規則，不是批次或 SHA 的快照。所有新對話、代理、排程及手動施工均遵循。

1. 即時讀取 [PR #10](https://github.com/t14210184/The-Naked-Dhamma/pull/10) 的實際 HEAD、base、state；候選分支為 feature/history-v2-evidence-museum，不默認 main 是候選工作線。
2. 比對 PR 頂端快照與實際 HEAD；不同即過期。即使相同，仍重讀同 SHA 的 merit-qa.yml pull_request run 及逐 job 結果，查看失敗日誌與最新提交。僅原九項產品 QA 計入驗收。
3. 讀取同 SHA 的 [研究契約](docs/HISTORY_REDESIGN.md)、[研究清冊](docs/HISTORY_COVERAGE.tsv)、[續接契約](docs/WORK_PROGRESS.md)、最新提交四個交接欄位及同 SHA PR 收據；另讀隔離預覽 manifest。不要用舊附件、聊天摘要或舊 PR 文字作現況。
4. 從實際缺陷與未完成研究接續，避免重複施工。GitHub 無法取得則標未確認。並行修改以預期 SHA 比對，禁止覆蓋別人新提交。
5. 每批施工提交寫入 Work-Completed、Validation、Blockers、Next 四個單行欄位；提交後讀回 HEAD、CI、清冊，必要時追加 exact SHA 收據。自動更新 PR 頂端；同步失敗按契約處理，不等待快照才施工。

研究、品質、正式發布與真人／真機批准條件不變。未得原件、未讀全文、未實測不可升格；不推 main、不自行合併或部署正式站。

本檔在候選分支；從新對話或其他分支先開固定 PR #10。
