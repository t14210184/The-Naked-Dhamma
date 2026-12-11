# The Naked Dhamma｜看見更多

**最高內容準則｜2026-12-02：** [專案最高內容憲法](CONSTITUTION.md) · [R9.0施工規格、現況交接與續建計畫](docs/CONSTRUCTION_R9.md)。所有篇章僅以不同早期佛教部派共同傳承的經藏正文與律藏為教法基礎；排除論書、註疏及不具共同早期傳承資格的後期經典。科學、考古、文獻比較為外部查證。舊R8.5候選尚在範圍遷移，不能當合格產品；885底稿清冊只用於保存，不是完成分母。

**從生活中的判斷開始，親自觀察，再回到可查證的早期文獻。**

這是一個繁體中文優先、免費閱讀、適合手機與年長讀者的互動探索專案。第一個作品是《你看見的，就是全部嗎？》：以井底之蛙、四種看似矛盾的結果、鹽水比喻與生活練習，呈現「觀察到部分真相，不等於知道全部原因」的問題。

## 新工作階段／施工接續

**[GitHub 永久施工入口（Issue #11）](https://github.com/t14210184/The-Naked-Dhamma/issues/11)** · [代理必讀 AGENTS.md](AGENTS.md) · [續接契約](docs/WORK_PROGRESS.md)。每次先核對實際 PR HEAD、同 SHA CI 與清冊；正文歷史紀錄及聊天附件不代表現況。

## 立即體驗

第三篇 v2.0 候選重建（[現行工作線](https://github.com/t14210184/The-Naked-Dhamma/issues/11)，候選依既有批准規則發布）：雙頁同鏈架構（大眾互動探索館 `history.html` × 學術證據研究詳頁 `history-research.html`）、四幕目錄、22 站獨立實作互動、持續擴充的證據登錄、命題級正反評估與逐單元覆蓋清冊（數量依即時施工狀態）、95 個舊版連結追查清冊，以及暖紙／柔光雙主題與 16–28px 字級。實際驗收以對應 SHA 的 Chromium／WebKit、axe、全矩陣實測為準；模擬 WebKit 不代表 iPhone 或 LINE 真機通過，`AC-17`／`AC-18`（跨年齡真人與實機讀屏）未測前維持 `NOT_RUN`。

- **第三篇《這真的是佛陀說的嗎？》**：[線上正式 v1.1 入口](https://t14210184.github.io/The-Naked-Dhamma/history.html)／候選原始碼 [`history.html`](./history.html) 與 [`history-research.html`](./history-research.html)（由 `scripts/data/*` 與 `scripts/build-history.mjs` 建置）。22 個探索站點與可追溯證據來源，涵蓋早期四大教法（含 DN 16／DA 2／EA 28.5 異文區分）、古鼓雙版本、導師查證、伽藍經、阿育王石刻、犍陀羅手稿、口傳與寫本年代切分。R8.5另有後期經典及宗派史內容，現依R9進行範圍隔離，不再列為產品特色；女眾共同經律重新審查、七步查證法。來源三軸分層並標示 `PRIMARY_CHECKED`、`FULLTEXT_CHECKED`、`ABSTRACT_ONLY`、`CATALOG_ONLY`、`ACCESS_BLOCKED` 等實際查核狀態。

- 正式網站原始檔：[`index.html`](./index.html)（已推送，GitHub 可直接讀取）。
- **第二篇《功德不是價目表》互動故事館（擴充版）**：[開啟網頁](https://t14210184.github.io/The-Naked-Dhamma/merit.html)／[完整單檔原始碼](./merit.html)。改以八組原典故事／譬喻帶領讀者：隨藍財富故事與佛陀前世、清晨大鍋飯、養母親手縫衣、反壟斷布施及牛群毛色、花雨中的最高供養、供養亡者的條件、波斯匿王請教及五種大布施。結合原創 SVG 插畫、點選牛群、巴漢大鍋數量切換、情境問答、字級調整與無 JavaScript 仍完整可讀的正文；部署狀態必須以同 SHA GitHub Pages 工作及公網讀回判定。
- **第二篇文獻分層**：目前選編 13 組可查證早期材料，其中 6 組有巴漢平行記載（P1）、7 組以單一早期經典核對（P2）。此為R8歷史選編，非聲稱已窮盡所有功德相關經藏經文；7組P2不得直接列為R9核心，P1亦須逐命題重核。詳細差異見 [新篇來源索引](docs/SOURCE_INDEX.md#第二篇功德不是價目表選編與平行經校勘2026-10-28)。
- **網頁品質檢查**：[`scripts/verify-merit.mjs`](scripts/verify-merit.mjs) 透過 GitHub Actions 的原生 Chrome 進行六種螢幕寬度、放大字級、互動、頁內連結與無 JavaScript 閱讀檢查。這是瀏覽器自動化測試，不能替代 iPhone Safari 與一般長者實測。
- **[立即玩互動網站（GitHub Pages）](https://t14210184.github.io/The-Naked-Dhamma/)**：GitHub 官方部署工作 [#39354211114](https://github.com/t14210184/The-Naked-Dhamma/actions/runs/39354211114) 對網站 SHA `c5fda9ba438a629af65adcecf8ae3babc9163b8b` 已回報 `success`，並提供正式網址；獨立 HTTP 與真實 iPhone／長者操作驗收另行追蹤。
- [本次對話的網站演進歷史](docs/SESSION_EVOLUTION.md)／[十個主要歷史版本](docs/VERSION_ARCHIVE.md)。
- [GitHub 專案 Issues](https://github.com/t14210184/The-Naked-Dhamma/issues)：部署驗收、原典稽核、長者實測、授權決策。

## 專案定位

- **優先提供好讀、好玩的體驗**：不要求讀者有宗教信仰或熟悉典籍。深色、大字、明顯的操作提示；即使不點互動圖卡，也能連續閱讀主要內容。
- **文獻可追溯**：僅以巴利《尼柯耶》、漢譯《阿含經》、不同部派律藏及其他合格早期平行傳本的共同內容為核心；指出平行、異文與證據限制。正文用白話；精確出處放在「閱讀更多」。
- **不假借科學背書**：第一人稱體驗可用來認識自己的身心現象，但不等於已由現代科學證成來世業報等主張。早期文獻與現代認知科學是可比較的不同研究對象，不是同一套已驗證的理論。
- **獨立思辨**：反對從單一觀察武斷推定所有個案，亦不把歷史佛陀的逐字言論、故事人物遭遇或年代當成未經驗證的歷史事實。

## 四個逐步發展的方向

1. **故事探索**：生活情境、視野挑戰、可直接閱讀的白話圖解。
2. **身心觀察**：自願參與的短時呼吸／感受記錄；不蒐集私人健康資料，亦不宣稱療效。
3. **機制地圖**：將早期經文談到的經驗過程製作成可操作的輔助模型，明確註明哪些是比喻。
4. **證據探索**：早期平行經對勘、譯文差異、經典記載與考古材料分層，公開更正錯誤。

## 專案文件

- [願景、目的及非目標](docs/PROJECT_CHARTER.md)
- [內容與證據準則](docs/EVIDENCE_STANDARD.md)
- [公開文獻與查證索引](docs/SOURCE_INDEX.md)
- [互動設計及長者友善驗收準則](docs/UX_ACCESSIBILITY.md)
- [後續產品路線圖](docs/ROADMAP.md)
- [架構與部署](docs/ARCHITECTURE.md)
- [參與協作與勘誤](CONTRIBUTING.md)

## 授權狀態

目前為公開儲存庫，**但尚未選定程式碼及原創內容的開源授權條款**。公開瀏覽不等於自動允許再製、商用或改作。正式授權需由專案持有人決定後加上 `LICENSE` 或其他相應授權檔。

> 研究文獻來源的著作權及原文翻譯授權，應分別依其來源管理；不得因網站公開而誤稱第三方資料可自由再授權。
