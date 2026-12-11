# The Naked Dhamma — 新工作階段必讀

## 最高規則（持有人2026-12-02正式授權）
 
**[最高內容憲法](CONSTITUTION.md) 及 [R9施工規格與續建計畫](docs/CONSTRUCTION_R9.md) 必須先於所有舊任務閱讀與執行，且在本庫具有最高優先權。** 凡新Session、代理、排程、手動施工，讀永久Issue #11和實際HEAD後，必讀同SHA上述兩檔；不存在或與永久入口衝突即先修復，不可接舊Next。只納共同早期經藏正文／律藏，不以註釋、論書、後期經典作教法。885底稿保留但不作完成目標。現行階段以R9施工計畫唯一狀態欄為準：SCOPE_TRANSITION僅允許範圍審查及遷移；CANDIDATE_ACCEPTANCE僅允許同庫現行候選PR精確封裝，且九項產品QA成功後才依原契約進行隔離部署及獨立HTTPS驗證。任何階段均禁止繼續追查《心經》等後期文獻及自行正式發布。不得移除或降低範圍檢查來恢復舊工作；換PR必承接憲法及R9計畫。舊交接指令若衝突一律失效。

本檔是固定入口與規則，不是批次或 SHA 的快照。所有新對話、代理、排程及手動施工均遵循。

1. 先即時讀取 [永久施工入口 ACTIVE_WORKSTREAM（Issue #11）](https://github.com/t14210184/The-Naked-Dhamma/issues/11) 唯一 JSON 區塊，取得 active.pr、head_ref、base_ref、profile；再讀指定 PR 實際 HEAD、base、state，驗證 OPEN、同 repo、分支一致。不得固定 PR 編號或以最大編號猜測；不默認 main 是候選工作線。
2. 比對 PR 頂端快照與實際 HEAD；不同即過期。即使相同，仍重讀同 SHA 的 merit-qa.yml pull_request run 及逐 job 結果，查看失敗日誌與最新提交。原九項產品 QA 保持；R9範圍檢查納入既有 browser-check；同步工作不計產品QA。
3. 讀取同 SHA 的 [研究契約](docs/HISTORY_REDESIGN.md)、[研究清冊](docs/HISTORY_COVERAGE.tsv)、[續接契約](docs/WORK_PROGRESS.md)、最新提交四個交接欄位及同 SHA PR 收據；另讀隔離預覽 manifest。不要用舊附件、聊天摘要或舊 PR 文字作現況。
4. 從實際缺陷與未完成研究接續，避免重複施工。GitHub 無法取得則標未確認。並行修改以預期 SHA 比對，禁止覆蓋別人新提交。
5. 每批施工提交寫入 Work-Completed、Validation、Blockers、Next 四個單行欄位；提交後讀回 HEAD、CI、清冊，必要時追加 exact SHA 收據。自動更新 PR 頂端；同步失敗按契約處理，不等待快照才施工。

學術、品質、正式發布與真人／真機批准條件保留；內容資格依最高憲法收緊。未得原件、未讀全文、未實測不可升格；不推 main、不自行合併或部署正式站。

本檔在候選分支；從新對話或其他分支先開永久 Issue #11。接續 PR 更換時，施工者依既有授權驗證承接原契約、未完事項及同步程式後更新 Issue #11，保留舊工作線與收據；不新增人工關卡。指標無效或無法確認現行工作線則標示阻擋，不憑舊資料繼續。
