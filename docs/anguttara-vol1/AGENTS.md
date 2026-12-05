# AN-V1｜給所有接手 AI AGENT 的唯一專用入口

PROJECT_ID=AN_V1_ZH_TW; CONTRACT=AN-V1.0; MODE=RESEARCH_ONLY / NO_RELEASE

這是 The Naked Dhamma 持有人於 2026-12-06 明確指示成立的《巴利語佛經譯注：增支部（一）》獨立研究與臺灣白話翻譯工作包。不是替換全站工作線，也不是另建宗派教義或全站管理平台。僅有在持有人明確指派本工作包時才進入；一般「繼續施工」仍使用 Issue #11 的 ACTIVE_WORKSTREAM。

## 每次開工，必須依序執行（不可只寫報告）
1. 開啟 https://github.com/t14210184/The-Naked-Dhamma/issues/11；解析唯一 ACTIVE_WORKSTREAM；實讀指定 OPEN PR 最新 HEAD、同 SHA 根 CONSTITUTION.md、AGENTS.md、docs/CONSTRUCTION_R9.md、docs/WORK_PROGRESS.md、研究清冊及命題／證據登錄、CI jobs、最新收據及隔離 manifest。確認發布鎖。憲法與持有人最新明示優先；沒有工作線或憲法則停止相關施工，記錄實際阻擋。不要以本文件的歷史基線代替 LIVE。
2. 由本工作包專用入口（專用 draft PR 及其固定連結）讀取實際 head/base/state，確認同 repo、專用 branch、未合併、與主工作線互相隔離；讀同 SHA 本目錄四份契約、input-manifest.json、inventory.tsv、seed-cases.tsv 與後續已提交的研究案卷、最近交接及實際測試。專用分支繼承憲法；若 upstream 憲法變更，先依最新憲法重審；不可改 Issue #11 指標來搶佔主工作線。若接手入口無效，報阻擋而非猜 PR。
3. 依 EXECUTION_PLAN.md 找出最早尚未完成的交付閘門與最高優先的未認領經群。先修本工作包實際失敗及 P0 缺陷；不為等不相關主線 CI 重寫成果。每次 session 做實質工作（原典讀取、比對、翻譯、審查或生成驗收），不是只檢查進度、發報告、增加文件。
4. 工作目錄限 docs/anguttara-vol1/；可在其內新增案卷、清冊、腳本、測試、候選閱讀版與驗收輸出。不得寫主線頁面、root AGENTS、憲法、原清冊／registry、既有 workflow、發布白名單、正式或預覽庫；不得把待查正文漏入公開主線。跨工作線引用以 immutable SHA + ID，候選成果僅列整合提案。R9 SCOPE_TRANSITION 未解除前完全不發布，不新增網站入口。若本工作包未具備公開許可，不意味可直接公開其研究材料；本 repo 任何可見內容仍須遵守權利與研究層界線。
5. 以最新專用 HEAD 為基礎，claim 經群，分工研究／翻譯／獨立審查；預期 SHA compare-and-swap，禁止 force push 覆蓋、避免同檔多人寫。遇他人先提交，讀新 HEAD、保留成果、重跑受影響檢查、再安全提交。
6. 每一個提交有 Work-Completed、Validation、Blockers、Next 四欄（同 SHA 實際證據）；另於專用 PR 留必要收據，清冊才是經文狀態權威。提交後讀回 HEAD、diff、清冊與同 SHA CI 狀態；沒有 CI run 就 NOT_RUN/NOT_TRIGGERED，主線九綠燈不能算本工作包測試。不得自行合併、正式發版、啟用 auto-merge、更新 main 或解除發布鎖。
7. 一個經群受阻先保存具體 URL、版本、錯誤、嘗試與下一可驗證動作，再做其他 READY 經群；不空轉、假裝全文核對或逐批向持有人索取批准。全案達成終止條件或所有剩餘工作都有實質外部阻擋才停止。未獲人類驗收不能寫最終接受。

立即讀：[施工規格](SPEC.md)、[執行計畫](EXECUTION_PLAN.md)、[案卷與驗收規格](DOSSIER_AND_QA.md)、[來源指紋](input-manifest.json)、[逐號盤點](inventory.tsv)、[第一批候選](seed-cases.tsv)。第一個接手代理先完成 W00、W01，接著 W02 的原文實際對讀；不是再生一份規格。
