// Act 2 (Stations 08–12): Unobstructed Archaeology, 6-Step Oral Lab, Dark-Contrast Maps, Jigsaw & Maritime Relay (R8)
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const SRI_LANKA_COMPARISON = `<details class="story-more" id="srilanka-primary-comparison"><summary>進一步查證｜一座島的佛教制度為何不會兩千年不變？</summary><p>如果只讀大寺派編年史，可能看不見競爭僧團與跨國交流。請把不同年代、不同作者的四份證據並讀。下列是2026-11-30指定段落的研究摘要，並非逐字引文。</p><div class="table-wrap"><table role="table"><caption>斯里蘭卡：行記、較早石碑與王權統合石刻</caption><thead><tr><th scope="col">史料</th><th scope="col">精確定位</th><th scope="col">直接來源</th><th scope="col">支持及限制</th></tr></thead><tbody><tr><th scope="row" data-label="史料">法顯｜約5世紀初</th><td data-label="精確定位">T2085，T51.0864c23–27、0865b12–16、0865c24–26</td><td data-label="直接來源"><a href="https://cbetaonline.dila.edu.tw/zh/T2085" target="_blank" rel="noopener noreferrer">高僧法顯傳</a></td><td data-label="支持及限制">無畏山寺與大寺各有僧眾；法顯另記獲得彌沙塞律、長阿含、雜阿含及雜藏。僧數屬行記報告，不是現代人口普查；取得的各書未逐一標出寺院。</td></tr><tr><th scope="row" data-label="史料">玄奘｜7世紀</th><td data-label="精確定位">T2087，T51.0934a14–19</td><td data-label="直接來源"><a href="https://cbetaonline.dila.edu.tw/zh/T2087" target="_blank" rel="noopener noreferrer">大唐西域記</a></td><td data-label="支持及限制">記大寺住部排斥大乘、無畏山住部兼學兩乘。玄奘未親訪該島，須視為其蒐集的報告；不證明每位僧人持同一主張。</td></tr><tr><th scope="row" data-label="史料">較早石碑｜約1137–1153</th><td data-label="精確定位">Vēḷäikkāra IN03103 行5–15、16–21；Epigraphia Zeylanica 2, pp.253–255</td><td data-label="直接來源"><a href="https://siddham.network/inscription/in03103/?section=translation" target="_blank" rel="noopener noreferrer">石碑校譯</a></td><td data-label="支持及限制">記毗闍耶巴胡一世請阿羅摩那僧並整頓三僧團；同碑也提到無畏山寺。碑的推定年代與所敘國王在位年分不可混同。</td></tr><tr><th scope="row" data-label="史料">王權統合｜1153–1186</th><td data-label="精確定位">Gal-Vihāra IN03104 行9–18、18–24、25–30；Epigraphia Zeylanica 2, pp.273–283</td><td data-label="直接來源"><a href="https://siddham.network/inscription/in03104/?section=translation" target="_blank" rel="noopener noreferrer">石刻校譯</a></td><td data-label="支持及限制">王室自述邀請摩訶迦葉等僧人整合三僧團，後段列學習、背誦、禪修及生活規範。可直接查制度變革的記述，不證明所有成員實際服從或另兩寺文獻盡毀。</td></tr></tbody></table></div><p>IN03104 又以阿育王故事為統合正當性的先例，這是十二世紀王權如何援引舊傳統的證據，而非阿育王當代第三次結集的直接紀錄。<a href="https://doi.org/10.60018/AcAsVa.lrct5018" target="_blank" rel="noopener noreferrer">Max Deeg (2024) 研究正文入口</a>另提醒不宜只依巴利編年史重建無畏山寺歷史。<a href="./history-research.html#c12-001">研究命題 C12-001</a>。</p></details><details class="story-more" id="srilanka-perspective-lab"><summary>史料判讀挑戰｜只剩勝方的文獻，就等於歷史只有一種聲音嗎？</summary><p>試著替三張展牌找出證據能支持的範圍，再展開判讀。以下是現代研究方法練習，不是古代事件的角色扮演或實際測驗紀錄。</p><details id="srilanka-perspective-a"><summary>展牌甲：兩部編年史都如此記載，所以一定是兩份完全獨立的證詞？</summary><p><strong>不成立。</strong>《島史》與《大史》均有大寺背景，敘事又非完全相同。共同立場不等於獨立目擊，應檢查年代、文獻關係與其他來源。Deeg 2024 pp.8–9。</p></details><details id="srilanka-perspective-b"><summary>展牌乙：王權統合三寺，是否證明全體僧人服從、異派經書一律被燒毀？</summary><p><strong>不成立。</strong> IN03104 行9–24 的公開校譯見證王室統合與規範；不能由宣告直接推知實行比例、全部文本命運。對照 IN03103 行5–15 可見此前三僧團並存。</p></details><details id="srilanka-perspective-c"><summary>展牌丙：今日巴利經藏仍然珍貴，是否可以同時承認古代傳承比今日更為多元？</summary><p><strong>可以。</strong> 文獻的古老性與後世機構的統一是兩個問題。Deeg 2024 pp.6–8 指出無畏山寺文獻範圍及部派歸屬未能全部確定。承認多元歷史不等於否定巴利經藏的研究價值。</p></details><p><a href="./history-research.html#e69">研究證據 E69：Deeg 2024 指定正文</a> · <a href="./history-research.html#e36">史料 E36：行記與碑銘校譯</a></p></details><details class="story-more" id="visuddhimagga-layer-lab"><summary>解結檔案｜一首經偈，如何成為後世修行手冊的開場？</summary><p>你是展館的文獻整理員，面前有三張書頁。先找共有的解結線索，再辨認論師多解釋了什麼。以下為指定段落的自撰摘要，非佛陀與覺音同時代對話。</p><div class="table-wrap"><table role="table"><caption>同一解結主題，三種文獻層次</caption><thead><tr><th scope="col">材料</th><th scope="col">內容及定位</th><th scope="col">可成立的判斷</th></tr></thead><tbody><tr><th scope="row" data-label="材料">巴利早期經偈</th><td data-label="內容及定位"><a href="https://suttacentral.net/sn1.23/pli/ms" target="_blank" rel="noopener noreferrer">SN 1.23:1.1–4.4</a>：內外纏結之問、戒心慧與精勤之答，另述貪瞋癡盡及名色等止息。</td><td data-label="可成立的判斷">不能推出整本後世修行手冊已存在。</td></tr><tr><th scope="row" data-label="材料">漢譯平行經</th><td data-label="內容及定位"><a href="https://cbetaonline.dila.edu.tw/zh/T0099" target="_blank" rel="noopener noreferrer">SA 599 T02.160b13–26</a>：戒、心慧與精勤，首偈「外纏結非纏」及結尾與巴利有別。</td><td data-label="可成立的判斷">共同主題不等於逐字一致。</td></tr><tr><th scope="row" data-label="材料">後世論著</th><td data-label="內容及定位"><a href="https://gretil.sub.uni-goettingen.de/gretil/2_pali/4_comm/buvismpu.htm" target="_blank" rel="noopener noreferrer">《清淨道論》序論 PTS pp.1–4</a>：引巴利偈、自述依大寺教學，詳解心為定、慧為觀。</td><td data-label="可成立的判斷">論著詮釋有早期依據，亦有自己的解說層；並非第三份獨立早期傳本。</td></tr></tbody></table></div><details id="visuddhimagga-layer-a"><summary>展牌甲：這句解結偈首次出現在《清淨道論》？</summary><p><strong>不成立。</strong> SN 1.23 與 SA 599 均有共同解結偈，不能把引用當成首創。</p></details><details id="visuddhimagga-layer-b"><summary>展牌乙：既然引用佛經，整本論著都是佛陀親口所說？</summary><p><strong>不成立。</strong> 序論自身有論師的解釋及大寺傳承依據。須分辨引用、詮釋與學術年代判斷。</p></details><details id="visuddhimagga-layer-c"><summary>展牌丙：後出論著能否同時保留古老教法並發展後世解釋？</summary><p><strong>可以。</strong> 共同經偈與後世詮釋並不矛盾，不能以宗派立場代替文獻比較。</p></details><p><a href="./history-research.html#c12-008">研究命題 C12-008</a> · <a href="./history-research.html#e70">原典定位 E70</a> · <a href="./history-research.html#e71">現代研究 E71（公開導論及指定正文，非全部全文）</a>。</p></details><details class="story-more" id="ordination-letter-comparison"><summary>原典展牌｜1753 受戒、1756 書信、1800–1801 赴緬受戒：為何不能混為一個年份？</summary><p>兩封歷史書信與校譯所能證明的是不同階段的制度交流，不是佛陀教法全部失傳或重新創造。</p><div class="table-wrap"><table role="table"><caption>跨境受戒文書：事件、文書與研究日期分開</caption><thead><tr><th scope="col">日期與材料</th><th scope="col">已查定位</th><th scope="col">可成立範圍與限制</th></tr></thead><tbody><tr><th scope="row" data-label="日期與材料">1753 暹羅助復戒</th><td data-label="已查定位">Filliozat (2021) pp.44–45、註6</td><td data-label="可成立範圍與限制">所引近現代研究記優波離長老一行於5月抵達、7月傳戒；不是1756書信的成文日期。</td></tr><tr><th scope="row" data-label="日期與材料">1756 Syāmasandesa</th><td data-label="已查定位"><a href="https://jocbs.org/index.php/jocbs/article/download/246/340" target="_blank" rel="noopener noreferrer">公開巴利校錄</a> pp.51–52、65–67，fols 1–4、34–37</td><td data-label="可成立範圍與限制">外交書信與附存羯磨殘文：三皈兩種誦音、依止及具足戒資格問答。附存殘文可能在蘭卡後來黏接；不把附文等同1753當日完整戒壇紀錄。</td></tr><tr><th scope="row" data-label="日期與材料">1800–1801 阿摩羅補羅受戒</th><td data-label="已查定位"><a href="https://hasp.ub.uni-heidelberg.de/journals/jpts/article/download/28259/27650/57502" target="_blank" rel="noopener noreferrer">Borgland (2025)</a> §5.2 p.33、§§14–21、33</td><td data-label="可成立範圍與限制">緬甸僧王書信英譯記六人約1800-10-30受具、第七人約1801-04-24受具。後者晚於書信所稱完成日約一天；現代曆法換算有疑點，1803後續建派須另核。</td></tr></tbody></table></div><p>後世種姓限制的政策與社會背景仍須查其原始政令；不要將受戒中斷、出家人仍否存在、佛典流傳與一宗派創立等同。<a href="./history-research.html#e37">來源與核證界線 E37</a>。</p></details>
<details class="story-more" id="thai-act-1902"><summary>進一步查證｜1902年暹羅如何用法律管理僧團？</summary><p>把一份近代法令和古代律藏放在同一張桌上，不表示兩者的權威來源、目的或年代相同。以下是<a href="https://law.onab.go.th/th/file/get/file/20210721391a9037e153158d1a8519b06b6e0f69203300.pdf" target="_blank" rel="noopener noreferrer">泰國國家佛教辦公室公開重排法令</a>第1–2頁、前言及第1–7條的研究摘要（2026-12-01已讀文字與頁面影像）。原始皇家公報掃描尚未取回。</p><div class="table-wrap"><table role="table"><caption>1902年僧團法：指定條文及不能推出的結論</caption><thead><tr><th scope="col">法條</th><th scope="col">制度設計</th><th scope="col">推論界線</th></tr></thead><tbody><tr><th scope="row" data-label="法條">第1–2條</th><td data-label="制度設計">各地施行以公告為準；施行地相牴觸的舊規不再適用。</td><td data-label="推論界線">制定日不等於各地同日實施。</td></tr><tr><th scope="row" data-label="法條">第3–4條</th><td data-label="制度設計">宗派原有特有事務依原權限；共同治理受新法規範。高階共同裁決有五位以上長老等條件。</td><td data-label="推論界線">不是宣布所有宗派消失或全部教義一致。</td></tr><tr><th scope="row" data-label="法條">第5–7條</th><td data-label="制度設計">區分王室寺院、民間寺院及尚未獲王室授界的僧住處；分辨寺地、寺產、收益捐贈等，並規範宗教財產保護。</td><td data-label="推論界線">法定土地制度不等於古代律藏允許一切個人收財。</td></tr></tbody></table></div><details class="story-more" id="thai-act-boundary-check"><summary>自查｜近代國家把僧團納入共同治理，就代表所有佛典被改寫了嗎？</summary><p>不能。第1–7條所證的是近代行政制度設計；教義、經文版本及實際制度落實要另找證據。</p></details><p>原始公報書目：卷19第13期（1902-06-29）頁214–223，<a href="https://commons.wikimedia.org/wiki/File:%E0%B8%9E%E0%B8%A3%E0%B8%9A_%E0%B8%84%E0%B8%93%E0%B8%B0%E0%B8%AA%E0%B8%87%E0%B8%86%E0%B9%8C_%E0%B9%91%E0%B9%92%E0%B9%91_(%E0%B9%91).pdf" target="_blank" rel="noopener noreferrer">掃描本書目入口</a>；<a href="https://ratchakitcha.soc.go.th/DATA/PDF/2445/013/214.PDF" target="_blank" rel="noopener noreferrer">原始公報連結（本輪未取回）</a>。<a href="./history-research.html#c12-005">研究命題 C12-005</a> · <a href="./history-research.html#e42">法令 E42</a></p></details>
<details class="story-more" id="amarapura-formation"><summary>進一步查證｜受戒成功，就表示新宗派已被承認、所有種姓障礙都消失了嗎？</summary><p>你是一名整理斯里蘭卡寺院檔案的研究員。先將不同年份的受戒、地方僧界、政治承認與社會權利放回各自的檔案位置。以下取自<a href="https://noolaham.net/project/810/80970/80970.pdf#page=110" target="_blank" rel="noopener noreferrer">Malalgoda（1976）指定頁及文書節錄</a>與<a href="./history-research.html#e37">1801緬甸僧王書信</a>。前者原始檔案及PDF頁面影像尚未取得，1803與1825為學術歷史重建而非原件讀回。</p><div class="table-wrap"><table role="table"><caption>受戒傳承的形成與種姓權利的分離</caption><thead><tr><th scope="col">年代</th><th scope="col">事件</th><th scope="col">材料層級</th><th scope="col">可成立範圍</th></tr></thead><tbody><tr><th scope="row" data-label="年代">1772、1798</th><td data-label="事件">本島授具嘗試</td><td data-label="材料層級">Malalgoda pp.97–98（歷史重建）</td><td data-label="可成立範圍">受排斥群體嘗試自行授戒，但康提權威不接受；不是由1803才開始一切反抗。</td></tr><tr><th scope="row" data-label="年代">1800–1801</th><td data-label="事件">赴緬受具</td><td data-label="材料層級">E37 1801書信指定校譯</td><td data-label="可成立範圍">先在緬甸取得大戒，不能與1803返島傳戒混為一年。</td></tr><tr><th scope="row" data-label="年代">1803</th><td data-label="事件">返島結界與傳戒</td><td data-label="材料層級">Malalgoda p.98（歷史重建）</td><td data-label="可成立範圍">巴拉皮提亞（Balapiṭiya）設僧界並傳戒；建立新傳承不等於立刻取得殖民政府承認。</td></tr><tr><th scope="row" data-label="年代">1814</th><td data-label="事件">個人榮銜證書</td><td data-label="材料層級">Malalgoda p.99，C.N.A. 5/63/45/(2)（刊載節錄）</td><td data-label="可成立範圍">承認Kapugama Dhammakkhandha在英屬地使用緬甸授與榮銜等，受既有規定限制；並非直接承認全宗派。</td></tr><tr><th scope="row" data-label="年代">1825</th><td data-label="事件">較正式的宗派承認</td><td data-label="材料層級">Malalgoda p.99（歷史重建）</td><td data-label="可成立範圍">作者以1825任命作為宗派承認的轉折；本館未取回任命原件。</td></tr><tr><th scope="row" data-label="年代">1829</th><td data-label="事件">種姓權利呈請</td><td data-label="材料層級">Malalgoda pp.148–149，C.O.416/30 petition 190（刊載節錄）</td><td data-label="可成立範圍">Vilegoda Puññasara爭取其群體享有宗教權利與領導安排；表示1803沒有一舉消除所有種姓隔閡。</td></tr></tbody></table></div><p>1764種姓王令常見於後世記述，但本輪尚未取得原令與可核日期。不要把反對種姓限制的歷史，誤作所有社會差異在某一年完全消失。<a href="./history-research.html#c12-006">研究命題 C12-006</a> · <a href="./history-research.html#e43">史料 E43</a></p></details>
<details class="story-more" id="mongkut-sima-letter"><summary>進一步查證｜1844年，一封跨海的巴利書信為何討論如何重新受戒？</summary><p>蒙固（Mongkut，後來的拉瑪四世）仍為比丘Vajirañāṇa時，與法宗派（Dhammayuttika）長老回覆斯里蘭卡的Dhīrānanda。<a href="https://www.lirilumbini.com/images/lirilumbini/virtual_library_pdf/a_pali_letter_by_petra_kieffer_pulz.pdf" target="_blank" rel="noopener noreferrer">Kieffer-Pülz（2011）《Sīmāvicāraṇa》</a>羅馬字校訂本保存可查的巴利文字，以下僅摘要指定段落，沒有親驗全部底本或取得PDF頁面截圖。</p><div class="table-wrap"><table role="table"><caption>十九世紀僧團改革：書信原文、研究背景與限制</caption><thead><tr><th scope="col">材料</th><th scope="col">直接支持</th><th scope="col">不能推出</th></tr></thead><tbody><tr><th scope="row" data-label="材料">Letter 2 pp.32–33，Se1 CVI / Se2 XXXV</th><td data-label="直接支持">加固受戒（daḷhīkamma）未直接記在律正文及註釋，作者以類推支持；認為適當水界有助排除結界疑慮，另有羯磨文句及僧眾清淨問題。</td><td data-label="不能推出">這不是佛世明文命令，也不能證明任何水界都有效。</td></tr><tr><th scope="row" data-label="材料">Letter 2 pp.35–38，Se1 CXIII–CXXVI</th><td data-label="直接支持">談斯里蘭卡緬甸戒脈、水界、各地舊界與誦讀發音，反映當時律學論辯。</td><td data-label="不能推出">不代表各地僧團同意作者看法或其他傳承皆無效。</td></tr><tr><th scope="row" data-label="材料"><a href="https://doi.org/10.1017/S0026749X20000207" target="_blank" rel="noopener noreferrer">Reeder研究</a>、<a href="https://watbowon.org/the-history-of-wat-bowonniwet-vihara/history/" target="_blank" rel="noopener noreferrer">Wat Bowonniwet寺史</a></th><td data-label="直接支持">研究記1824受戒、約1833公開重受戒、1837任命；寺史記1836受邀遷寺。</td><td data-label="不能推出">兩個年份表述不擅自合一；未讀原始任命公文。1902法令是另一次國家治理改革。</td></tr></tbody></table></div><p>校訂本p.33末明示這是己方師長見解。現存早期律典、後來的解釋與近代國家法令要分開。<a href="./history-research.html#c12-007">研究命題 C12-007</a> · <a href="./history-research.html#e44">書信 E44</a></p></details>`;

export const COUNCIL_COMPARISON = `<details class="story-more" id="council-source-comparison"><summary>進一步查證｜四次結集其實不是四份相同的歷史紀錄</summary><p>以下是限定閱讀的原典定位與現代白話摘要；比較的是各傳統實際記載，不把後世敘事當成同時代的獨立證據。2026-11-30 至 12-01 查閱。</p><div class="table-wrap"><table role="table"><caption>結集敘事與證據邊界</caption><thead><tr><th scope="col">事件／傳統</th><th scope="col">指定原文段落</th><th scope="col">原典入口</th><th scope="col">支持與限制</th></tr></thead><tbody><tr data-council-witness="first"><th scope="row" data-label="事件／傳統">第一次結集／王舍城</th><td data-label="原典定位">Kd21 1.2.2–7、1.4.3–14、1.6.1–6、1.7.7–37、1.8.8–19、1.11.1–7；四分律 T22.968a02–968c17</td><td data-label="固定版與查閱入口"><a href="https://suttacentral.net/pli-tv-kd21" target="_blank" rel="noopener noreferrer">巴利律 Kd21</a>（blob 78bd33f3f2df96babaded6cc29b909054a55c91f）<br><a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T22/T22n1428.xml" target="_blank" rel="noopener noreferrer">四分律 T1428 固定版</a>（blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89）</td><td data-label="異同與限制">兩本同記五百結集與阿難、優波離答問。巴利律記五部與兩分別；四分律另列四阿含、雜藏、阿毘曇藏及三藏。富樓那保留親聞，四分律另載八事爭論。不能據此證明今日經律逐字定稿。</td></tr><tr data-council-witness="second"><th scope="row" data-label="事件／傳統">第二次結集／毘舍離</th><td data-label="原典定位">Kd22 1.1.1–18、2.8.126、2.9.1；四分律 T22.968c19–28、971b26–971c02</td><td data-label="固定版與查閱入口"><a href="https://suttacentral.net/pli-tv-kd22" target="_blank" rel="noopener noreferrer">巴利律 Kd22</a>（blob 06fba165e8f3be3a4e953d7c06c9430041842e94）<br><a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T22/T22n1428.xml" target="_blank" rel="noopener noreferrer">四分律 T1428 固定版</a>（blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89）</td><td data-label="異同與限制">兩本同記佛滅百年、十事爭議（含金銀）及七百結集；確認的是律藏記載，不是獨立年代證明、實際人數、相對歷史可信度或立即部派分裂。</td></tr><tr><th scope="row" data-label="事件／傳統">第三次｜南傳</th><td data-label="指定原文段落">《島史》VII.40、43、49–59（Oldenberg 1879 校本及譯文）：目犍連子帝須、七論、《論事》、千人、九個月。</td><td data-label="原典入口"><a href="https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/07-Third-Council.htm" target="_blank" rel="noopener noreferrer">島史第七章</a></td><td data-label="支持與限制">證明晚出編年史如何敘述第三次結集；與鹿野苑分裂詔令 D–H 分開，不可把千人、九個月或論書形成當作碑銘直接證實。</td></tr><tr><th scope="row" data-label="事件／傳統">第四次｜斯里蘭卡</th><td data-label="指定原文段落">《島史》XX.20–21；《大史》XXXIII.100–101（Geiger 1912）：傳述三藏及註釋從口傳轉為書寫。</td><td data-label="原典入口"><a href="https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/20-Tissa.htm" target="_blank" rel="noopener noreferrer">島史第二十章</a> ／ <a href="https://www.vipassana.org/resources/mahavamsa/mhv33.html" target="_blank" rel="noopener noreferrer">大史第三十三章</a></td><td data-label="支持與限制">兩部史書敘事相近、非兩個獨立同時代見證。所查段落未命名第四次結集、未提供阿盧寺會場或參與人數；非現存最初寫本。</td></tr><tr><th scope="row" data-label="事件／傳統">第四次｜北傳</th><td data-label="指定原文段落">《大唐西域記》T2087，T51.0886b23–c19、0887a05–15：迦膩色迦王、脇尊者、集眾，編釋經律論三藏及赤銅鏤寫敘事。</td><td data-label="原典入口"><a href="https://cbetaonline.dila.edu.tw/zh/T2087" target="_blank" rel="noopener noreferrer">大唐西域記</a>（CBETA XML blob 4b8759598a03254a7dc73e57ab0cc27d2a97f82c）</td><td data-label="支持與限制">玄奘七世紀的回顧敘事，並非迦膩色迦時期出土會議紀錄；銅板敘述不等於已驗證銅板實物。與斯里蘭卡書寫傳統非同一事件。</td></tr><tr data-council-witness="missions"><th scope="row" data-label="事件／傳統">使團：誰派遣、誰到過？</th><td data-label="指定原文段落">《島史》VIII.1–13；增廣《大史》XII.1–9；第十三大岩詔法勝與使節段（Dhammika 1993 英譯）。</td><td data-label="原典入口"><a href="https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/08-Missions.htm" target="_blank" rel="noopener noreferrer">島史第八章</a> ／ <a href="https://ancient-buddhist-texts.net/Texts-and-Translations/Asokan-Missions/12-01.htm" target="_blank" rel="noopener noreferrer">增廣大史第十二章</a> ／ <a href="https://accesstoinsight.org/lib/authors/dhammika/wheel386.html" target="_blank" rel="noopener noreferrer">阿育王岩詔 XIII</a></td><td data-label="支持與限制">兩史將派遣動作歸於目犍連子帝須；《島史》VIII.6 未具名 Rakkhita 所往地，增廣《大史》XII.4 明列 Vanavāsī。岩詔是王室法勝的自述，沒有列出這些僧侶名冊，且提到使節未到之地。不能據此畫出已證實的使團航線或斷定皈依人數。</td></tr><tr data-council-witness="building"><th scope="row" data-label="事件／傳統">八萬四千：僧院還是塔？</th><td data-label="指定原文段落">《島史》VII.7、10–12；《阿育王經》T2043 T50.147c14–23（固定 XML blob 4607e8c5509f0681533ab1cb6585c3b0db471f7b）。</td><td data-label="原典入口"><a href="https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/07-Third-Council.htm" target="_blank" rel="noopener noreferrer">島史第七章</a> ／ <a href="https://github.com/cbeta-org/xml-p5/blob/dbdea41071e1e260ad84b72faefd4587333cf76d/T/T50/T50n2043.xml" target="_blank" rel="noopener noreferrer">阿育王經固定版</a> ／ <a href="./history-research.html#e11">既有尼迦利薩格爾石柱資料</a></td><td data-label="支持與限制">《島史》用 vihāra、ārāma（僧院），《阿育王經》記塔；這些是後世敘事的數量，不是考古清冊。尼迦利薩格爾碑銘記特定佛塔的擴建，不能外推八萬四千座。未取得可驗證的同時代總數。</td></tr></tbody></table></div><p>若要證明確實發生的事件，仍須尋找獨立、年代可辨識的資料；若只要確認一部古籍怎麼記載，則應直接讀該書的指定段落。兩種問題不能交換答案。</p></details>`;

export const VINAYA_COMPARISON = `<details class="story-more" id="vinaya-four-defeats"><summary>進一步查證｜六部傳承的戒律，四條重戒真的一樣嗎？</summary><p>想像你是文獻修復員。有人說只有自己宗派保存真正的戒律。先找六個傳承各自的比丘戒本，逐條查閱原典，再把共同戒條與各本不同的文字分開。四條波羅夷的共同主題是：未捨戒而行性交、達重罪條件的不與取、故意斷人命或致死、未證而自稱上人法。以下為研究摘要及原典定位，並非逐字引文或現代法律判決。</p><div class="table-wrap"><table role="table"><caption>六傳承、七個現存戒本文獻：逐條定位（2026-12-01 再核）</caption><thead><tr><th scope="col">傳承與戒本</th><th scope="col">第一・淫</th><th scope="col">第二・盜</th><th scope="col">第三・斷命</th><th scope="col">第四・虛稱證法</th><th scope="col">異文及後果</th></tr></thead><tbody><tr><th scope="row" data-label="傳承與戒本">南傳上座部<br><a href="https://suttacentral.net/pli-tv-bu-pm" target="_blank" rel="noopener noreferrer">巴利比丘波羅提木叉</a><br><span class="small">固定電子版 blob：<code>727da35672597c9668f3cfac5c545d9f37aaf694</code></span></th><td data-label="第一・淫">9.1</td><td data-label="第二・盜">10.1–3</td><td data-label="第三・斷命">11.1–4</td><td data-label="第四・虛稱證法">12.1–4</td><td data-label="異文及後果">asaṁvāso（不共住）；第4條排除 adhimāna（增上慢）。</td></tr><tr><th scope="row" data-label="傳承與戒本">法藏部<br><a href="https://cbetaonline.dila.edu.tw/zh/T1429" target="_blank" rel="noopener noreferrer">四分律比丘戒本 T1429</a><br><span class="small">固定電子版 blob：<code>6c84cf822f3424a77c79aad7ea700a40f35315d0</code></span></th><td data-label="第一・淫">T22.1015c06–08</td><td data-label="第二・盜">1015c09–12</td><td data-label="第三・斷命">1015c13–16</td><td data-label="第四・虛稱證法">1015c17–21</td><td data-label="異文及後果">不共住；明列實無所知、自稱得上人法，除增上慢。</td></tr><tr><th scope="row" data-label="傳承與戒本">化地部<br><a href="https://cbetaonline.dila.edu.tw/zh/T1422a" target="_blank" rel="noopener noreferrer">彌沙塞五分戒本 T1422a</a><br><span class="small">固定電子版 blob：<code>8661b10679f119ed13f7abe5fb87dd6a91dc4d3c</code></span></th><td data-label="第一・淫">T22.195a08–10</td><td data-label="第二・盜">195a10–12</td><td data-label="第三・斷命">195a12–16</td><td data-label="第四・虛稱證法">195a16–20</td><td data-label="異文及後果">不共住；第3條列若人、若似人，第4條除增上慢。</td></tr><tr><th scope="row" data-label="傳承與戒本">化地部（另一戒本）<br><a href="https://cbetaonline.dila.edu.tw/zh/T1422b" target="_blank" rel="noopener noreferrer">五分戒本 T1422b</a><br><span class="small">固定電子版 blob：<code>c6054b62f579bf7f0ee6667a0972802c512c635a</code></span></th><td data-label="第一・淫">T22.200c20–22</td><td data-label="第二・盜">200c23–27</td><td data-label="第三・斷命">200c28–201a02</td><td data-label="第四・虛稱證法">201a03–06</td><td data-label="異文及後果">不應共事；第2條另見曠野中物、輸金罪，第4條除增上慢。</td></tr><tr><th scope="row" data-label="傳承與戒本">說一切有部<br><a href="https://cbetaonline.dila.edu.tw/zh/T1436" target="_blank" rel="noopener noreferrer">十誦比丘波羅提木叉戒本 T1436</a><br><span class="small">固定電子版 blob：<code>e6e1b0446fb082b05f963ff0c3121d56a06e22b6</code></span></th><td data-label="第一・淫">T23.471a04–06</td><td data-label="第二・盜">471a07–11</td><td data-label="第三・斷命">471a12–16</td><td data-label="第四・虛稱證法">471a17–21</td><td data-label="異文及後果">不應共事；第2條另列輸金罪，第4條除增上慢。</td></tr><tr><th scope="row" data-label="傳承與戒本">大眾部<br><a href="https://cbetaonline.dila.edu.tw/zh/T1426" target="_blank" rel="noopener noreferrer">摩訶僧祇律大比丘戒本 T1426</a><br><span class="small">固定電子版 blob：<code>ecd629514d97485737ac249f4b29a7c48dd46052</code></span></th><td data-label="第一・淫">T22.549b27–29</td><td data-label="第二・盜">549c04–07</td><td data-label="第三・斷命">549c12–15</td><td data-label="第四・虛稱證法">549c20–24</td><td data-label="異文及後果">不共住；四條後各附制戒時地、人物等敘事（非獨立年代證明）。</td></tr><tr><th scope="row" data-label="傳承與戒本">根本說一切有部<br><a href="https://cbetaonline.dila.edu.tw/zh/T1454" target="_blank" rel="noopener noreferrer">根本說一切有部戒經 T1454</a><br><span class="small">固定電子版 blob：<code>3edb1758ac58e4e274b8489e446ee5f0de31f635</code></span></th><td data-label="第一・淫">T24.501a08–10</td><td data-label="第二・盜">501a10–15</td><td data-label="第三・斷命">501a15–20</td><td data-label="第四・虛稱證法">501a20–25</td><td data-label="異文及後果">不應共住；第3條明列人或人胎，第4條除增上慢。</td></tr></tbody></table></div><p>六傳承的四條共同核心支持早期僧團已有相近的重戒制度；並不表示各本解釋、構成要件、例外、制戒故事或所有其他戒條完全一致。尤其第四條是虛稱殊勝證悟，不等於所有不實話語均是波羅夷；各本均另排除增上慢情形。戒本不是整部廣律；不能以此判定全部僧團財產規則、受戒傳承、現代案件或佛陀逐字原話。電子文本依 SuttaCentral Mahāsaṅgīti 及 CBETA XML，館內不重製整部戒本。<a href="./history-research.html#c11-006">研究命題與限制</a></p></details>
<details class="story-more" id="vinaya-institutions"><summary>進一步查證｜如果規矩是為了保護修行，六部廣律怎麼說？</summary><p>你受託整理六座古寺的制度展牌。先別急著把同一個故事印上六張牌：戒本是條文綱要，廣律還保存制戒緣起、解釋、案例與處理程序。下面是 2026-12-01 直接閱讀的指定段落及自撰摘要（非逐字全文）；各傳承的文本與事件真實性必須分開。</p><div class="table-wrap"><table role="table"><caption>六傳承廣律：十項制戒目的與故事位置</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典定位與入口</th><th scope="col">所核差異</th></tr></thead><tbody><tr><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典定位與入口"><a href="https://suttacentral.net/pli-tv-bu-vb-pj1" target="_blank" rel="noopener noreferrer">比丘廣律第一波羅夷，pli-tv-bu-vb-pj1:5.9.9–38、5.10、5.11.1–36</a></td><td data-label="所核差異">須提那（Sudinna）與家族要求留後的敘事；十利置於召集僧眾、呵責之後，第5.11.31–32列十項，末為正法住立與助益律。固定 Mahāsaṅgīti 原文 blob bda178b354b054222563491de3b18c14b5dc0b45。</td></tr><tr><th scope="row" data-label="傳承">法藏部</th><td data-label="原典定位與入口"><a href="https://deerpark.app/cbeta/T1428/1" target="_blank" rel="noopener noreferrer">《四分律》T1428 卷1，須提那因緣後「集十句義」</a></td><td data-label="所核差異">先列攝受僧眾、歡喜、安樂，接著未信與已信兩項，才列難調、慚愧；末項為正法久住。卷1另記捨戒的後續規定。</td></tr><tr><th scope="row" data-label="傳承">化地部</th><td data-label="原典定位與入口"><a href="https://deerpark.app/cbeta/T1421/1" target="_blank" rel="noopener noreferrer">《彌沙塞部和醯五分律》T1421 卷1，須提那因緣後「以十利故」</a></td><td data-label="所核差異">首列僧和合與攝僧；先列調伏、安樂及現世、後世之漏，再列信心；末列法久住及分別毘尼梵行久住。</td></tr><tr><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典定位與入口"><a href="https://jnbooks.oss-cn-qingdao.aliyuncs.com/books/cbeta2016html/T/%E5%8D%81%E8%AA%A6%E5%BE%8B%20T1435.html" target="_blank" rel="noopener noreferrer">《十誦律》T1435 卷1，須提那加蘭陀子因緣後「以十利故」</a></td><td data-label="所核差異">現有可讀 CBETA 2016 HTML 鏡像列十項，含折伏高心人；末項為梵行久住。另提供 CBETA 正式書目 T1435，未將鏡像當成獨立傳本。</td></tr><tr><th scope="row" data-label="傳承">大眾部</th><td data-label="原典定位與入口"><a href="https://zh.wikisource.org/zh-hant/%E6%91%A9%E8%A8%B6%E5%83%A7%E7%A5%87%E5%BE%8B/%E5%8D%B7%E7%AC%AC_01" target="_blank" rel="noopener noreferrer">《摩訶僧祇律》T1425 卷1，耕田林舍利弗問十事利益，後接耶舍故事</a></td><td data-label="所核差異">十利在舍利弗問答段落；其後另記毘舍離耶舍、迦蘭陀子及留嗣的故事。末項包含為諸天人開甘露門的表述。不能把此本人物直接換成須提那。</td></tr><tr><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典定位與入口"><a href="https://deerpark.app/cbeta/T1442/1" target="_blank" rel="noopener noreferrer">《根本說一切有部毘奈耶》T1442 卷1，蘇陣那因緣後「我觀十利」</a></td><td data-label="所核差異">列攝取、歡喜、安住、降伏破戒、慚者安、信心與現在未來之漏；末項為梵行久住。其後明示創制與隨制之區別。</td></tr></tbody></table></div><p class="small">漢譯閱讀入口的版次與可用行號不同，本次以卷次、可搜尋語句定位。正式 CBETA 書目：<a href="https://cbetaonline.dila.edu.tw/zh/T1421" target="_blank" rel="noopener noreferrer">T1421</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1425" target="_blank" rel="noopener noreferrer">T1425</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">T1428</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1435" target="_blank" rel="noopener noreferrer">T1435</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1442" target="_blank" rel="noopener noreferrer">T1442</a>。未取得大型 XML 本文，不冒稱固定電子版全文校勘。</p><h3>一枚錢幣如何成為僧團的制度問題？</h3><p>巴利律金銀戒 <a href="https://suttacentral.net/pli-tv-bu-vb-np18" target="_blank" rel="noopener noreferrer">pli-tv-bu-vb-np18</a>：故事記載施主原留食物，後因家人需要改以金錢相代；優波難陀接受金錢，受到批評（1.1–27）。第1.28.1規定自取、使人取或接受為自己存放金銀，屬應捨而悔過的戒罪；2.5–14解釋金銀及三種行為，2.15–52列僧中捨物、悔過、在家人處置與僧團指定棄置者的程序。指定條件包含不因偏愛、瞋、癡、怖而偏離，並有反對可發言的規定。2.59.1–63另有例外，包括為物主保管遺物等。固定巴利原文 blob <code>ee44cd469ef05a1572f56a96820fdd725fcc5997</code>。這不是現代銀行帳戶、寺院法人財產或五部漢譯財務制度已全面核對的證明。</p><h3>文獻修復練習：先自行判斷，再翻開對應證據</h3><details class="story-more" id="vinaya-check-purpose"><summary>展牌甲：六本十利排列完全相同，可以只印一種版本？</summary><p>應修正。四分律信心項前置、五分律首列和合、大眾部在舍利弗問答段落展開。共有目的不能取代異文。回到上方三本原典查驗。</p></details><details class="story-more" id="vinaya-check-story"><summary>展牌乙：共同戒條就能證明六本制戒故事的每個細節？</summary><p>應修正。大眾部卷1稱耶舍，其他所核本有須提那或蘇陣那的記載；即使共享留嗣故事骨架，也不能把它們當作六份佛世目擊紀錄。異文也不能直接證明某一版必然較晚。</p></details><details class="story-more" id="vinaya-check-money"><summary>展牌丙：巴利律金銀戒只禁止親手收錢，叫別人代收就一定沒問題？</summary><p>應修正。np18:1.28.1 與 2.9–14 同時列自取、使人取與接受存放；2.15–52另列處置程序。不得由這一條外推五部漢譯或現代寺院所有個案。這三題僅為可反覆自查的閱讀練習，不計入既有第11站完成條件。</p></details><p><a href="./history-research.html#c11-007">研究命題 C11-007、正反證據與限制</a> · <a href="./history-research.html#e38">來源 E38</a></p></details>
<details class="story-more" id="vinaya-money-comparison"><summary>進一步查證｜同樣禁止收金銀，六部律如何處置財物？</summary><p>有人捐了一筆錢給寺院，個人收受、使他人收受、交由僧團處置與寺院公用財物是不同問題。六部律共同保存限制個人收受金銀的制度，卻不能只用一句「不捉金銀」取代全部條件。以下是2026-12-01指定原典段落的自撰摘要，並非逐字全文或當代戒律裁決。</p><div class="table-wrap"><table role="table"><caption>六傳承廣律：金銀收受、捨墮、處置及例外</caption><thead><tr><th scope="col">傳承與原典</th><th scope="col">戒條範圍</th><th scope="col">處置及所有界線</th><th scope="col">異文／例外及限制</th></tr></thead><tbody><tr id="money-source-pali"><th scope="row" data-label="傳承與原典">南傳上座部<br><a href="https://suttacentral.net/pli-tv-bu-vb-np18" target="_blank" rel="noopener noreferrer">巴利比丘廣律 np18:1.28.1、2.5–52、2.59.1–63</a></th><td data-label="戒條範圍">自取、使人取、接受為自己存放；金銀涵蓋通用貨幣。</td><td data-label="處置及所有界線">僧中捨物、悔過；在家人可處理為合宜物品，犯者不分享；不成則棄置，可由僧團指定處理者。</td><td data-label="異文／例外及限制">所核遺物例外等見末段。固定巴利 blob ee44cd469ef05a1572f56a96820fdd725fcc5997。</td></tr><tr id="money-source-dharm"><th scope="row" data-label="傳承與原典">法藏部<br><a href="https://deerpark.app/cbeta/T1428/8" target="_blank" rel="noopener noreferrer">四分律 T1428 卷8，三十捨墮第18、19事</a></th><td data-label="戒條範圍">自取金銀錢、教人取或置地接受皆屬捨墮。</td><td data-label="處置及所有界線">可交守園人或信樂優婆塞；以對方所有之物的身分由淨人管理，或取得合宜衣鉢等；另有施主不肯返還時的處置。</td><td data-label="異文／例外及限制">第19事另外列為佛法僧的特定交換例外；不是任意代收即合法。CBETA 電子閱讀。</td></tr><tr id="money-source-mahi"><th scope="row" data-label="傳承與原典">化地部<br><a href="https://zh.wikisource.org/wiki/彌沙塞部和醯五分律/卷第_05" target="_blank" rel="noopener noreferrer">五分律 T1421 卷5，初分捨墮法第29、30事</a></th><td data-label="戒條範圍">第30事自取、使人取、發心接受；處理回指第29事金銀買賣。</td><td data-label="處置及所有界線">僧中捨，非個別一至三人；白二羯磨指定棄置者。若換取僧所需衣食，犯者不得分。</td><td data-label="異文／例外及限制">第29事另以 SAT T22.37a05–26 交叉核對。並未由此證成一切僧團資產皆須拋棄。</td></tr><tr id="money-source-sarva"><th scope="row" data-label="傳承與原典">說一切有部<br><a href="https://deerpark.app/cbeta/T1435/7" target="_blank" rel="noopener noreferrer">十誦律 T1435 卷7，十八事取寶戒</a></th><td data-label="戒條範圍">金、銀自取或使他取屬捨墮；所列鐵、銅、木等錢自取屬突吉羅。</td><td data-label="處置及所有界線">少量寶物棄置；多則有同心淨人處理，若無則作四方僧臥具；須入僧中發露，僧確認捨物。</td><td data-label="異文／例外及限制">突吉羅不是無罪；勿把此處輕重分類套到其他五部。</td></tr><tr id="money-source-maha"><th scope="row" data-label="傳承與原典">大眾部<br><a href="https://deerpark.app/cbeta/T1425/10" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 卷10，明三十尼薩耆波夜提法之三，生色似色戒</a></th><td data-label="戒條範圍">自取、教人取舉且貪著為捨墮；敘事還制止把錢繫於衣角的規避方式。</td><td data-label="處置及所有界線">僧中捨後不返還、不分配；多者入無盡物，利息可作房舍中衣而不得食用。</td><td data-label="異文／例外及限制">病者有使淨人持物而不貪著的開許；亦區分地方通行貨幣與外地非通行物。</td></tr><tr id="money-source-mula"><th scope="row" data-label="傳承與原典">根本說一切有部<br><a href="https://deerpark.app/cbeta/T1442/21" target="_blank" rel="noopener noreferrer">根本說一切有部毘奈耶 T1442 卷21，捉金銀等學處第18</a></th><td data-label="戒條範圍">自手或教他捉金銀錢屬捨墮；另列十八種指示他人取得、移動、放置的犯相。</td><td data-label="處置及所有界線">本段指示捨悔法參照前文；本批不補寫未逐段核對的完整處置流程。</td><td data-label="異文／例外及限制">六眾苾芻與修營房舍故事不等於同時代事件證明。電子原文另見維基文庫卷21。</td></tr></tbody></table></div><p class="small">核對入口補充：<a href="https://21dzk.l.u-tokyo.ac.jp/SAT/ddb-sat2.php?key=%E4%BE%86&amp;mode=detail&amp;useid=1421_%2C22%2C0037" target="_blank" rel="noopener noreferrer">SAT 五分律 T22.37a05–26</a>；<a href="https://zh.wikisource.org/zh-hant/根本說一切有部毘奈耶/卷第_21" target="_blank" rel="noopener noreferrer">根本有部卷21電子文本鏡像</a>；<a href="https://cbetaonline.dila.edu.tw/zh/T1421" target="_blank" rel="noopener noreferrer">T1421</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1425" target="_blank" rel="noopener noreferrer">T1425</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">T1428</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1435" target="_blank" rel="noopener noreferrer">T1435</a> ／ <a href="https://cbetaonline.dila.edu.tw/zh/T1442" target="_blank" rel="noopener noreferrer">T1442</a>。漢譯以卷次、戒次與可搜尋語句定位，未稱固定 XML 全文校勘。</p><p>這組證據可反駁兩種相反的過度推論：不能因為淨人可代管合宜財物，就推論任何個人授意收錢均無犯；也不能因戒律限制個人收受，就推論古代僧團完全不存在公用財物或集體管理。<a href="./history-research.html#c11-008">研究命題 C11-008</a> · <a href="./history-research.html#e39">原典證據 E39</a></p></details>
<details class="story-more" id="vinaya-uposatha-comparison"><summary>進一步查證｜古代僧團只有一、二、三、四人，如何進行布薩？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>布薩（uposatha）是僧團定期誦戒、表明清淨等作法，不等於每一項羯磨（僧團法定作法）。以下是2026-12-01指定段落的研究摘要。注意共同的人數骨架與不同傳本的程序細節。</p><div class="table-wrap"><table role="table"><caption>六傳承比丘布薩人數與作法比較</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典定位與入口</th><th scope="col">所核人數及差異</th></tr></thead><tbody><tr><th scope="row" data-label="傳承">南傳上座部</th><td data-label="原典定位與入口"><a href="https://suttacentral.net/pli-tv-kd2" target="_blank" rel="noopener noreferrer">巴利 Kd2:26.1–10；固定電子版 blob 82dc229964497c1fa32a14434f13b2d8b1ccac02</a></td><td data-label="所核人數及差異">四人誦戒；三人、二人相向表明清淨；一人整備、等待後自行決意。26.10 明定不能以傳達清淨補足不足定數；三人與二人的宣告程序不同。</td></tr><tr><th scope="row" data-label="傳承">法藏部</th><td data-label="原典定位與入口"><a href="https://deerpark.app/cbeta/T1428/36" target="_blank" rel="noopener noreferrer">四分律 T1428 卷36 說戒揵度下</a></td><td data-label="所核人數及差異">四人以上作白誦戒；二、三人對首，獨住一人作心念口言。不得以傳達清淨使不足定數者作較多人數的作法。</td></tr><tr><th scope="row" data-label="傳承">化地部</th><td data-label="原典定位與入口"><a href="https://deerpark.app/cbeta/T1421/18" target="_blank" rel="noopener noreferrer">五分律 T1421 卷18 布薩法</a></td><td data-label="所核人數及差異">四人以上廣布薩；二、三人互說清淨；一人等待其他比丘，仍獨住則自行作法。該卷所列五種布薩不可誤讀為五人定數。</td></tr><tr><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典定位與入口"><a href="https://hermit.place/zh-TW/canon/t/t23n1435/juan-22/" target="_blank" rel="noopener noreferrer">十誦律 T1435 卷22 布薩法（CBETA 文本鏡像）</a></td><td data-label="所核人數及差異">四人誦戒；二、三人相向；一人整備等待。二至四人不得取與清淨，多於四人另有病者傳達清淨條件。</td></tr><tr><th scope="row" data-label="傳承">大眾部</th><td data-label="原典定位與入口"><a href="https://hermit.place/zh-TW/canon/t/t22n1425/juan-27/" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 卷27 四布薩、四說（CBETA 文本鏡像）</a></td><td data-label="所核人數及差異">按一、二、三、四人的受持、相向與誦戒分類；並見憶罪及相向悔過規範。不能因共同人數結構推定全部措辭相同。</td></tr><tr><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典定位與入口"><a href="https://cbetaonline.dila.edu.tw/zh/T24n1453_p0469a21" target="_blank" rel="noopener noreferrer">百一羯磨 T1453 卷3 T24.469a21–b09；固定XML blob ee9aee049028434587335b2ff6ba5ad71d6a7424</a></td><td data-label="所核人數及差異">一人心念口言；二、三人相向；四人如法長淨、不取欲淨；五人以上另有欲淨條件。469a17–20區別其他羯磨；469b10–24分辨憶罪、疑罪。</td></tr></tbody></table></div><p><strong>自查一：</strong>三位比丘是否可以僅憑第四人的清淨傳達就按四人誦戒？</p><details class="story-more"><summary>展開證據與限制</summary><p>巴利 Kd2:26.10 禁止用這種方式替代所需定數；四分律卷36也有相應限制。這不是對所有種類缺席傳達的全面禁止。</p></details><p><strong>自查二：</strong>四人可以進行布薩，是否表示四人就能完成所有僧團羯磨？</p><details class="story-more"><summary>展開證據與限制</summary><p>不能。根有百一羯磨區別布薩與其他羯磨；各種作法、資格、定數與結界條件必須分別核讀。此處不認證現代儀軌效力。</p></details><p>六傳承共同規範不等於六份佛世實錄，也不表示其字句與儀軌完全相同。根有此次核的是 T1453 羯磨文獻，而非整部 T1442 廣律。<a href="./history-research.html#c11-009">研究命題與限制</a></p></details>
<details class="story-more" id="vinaya-quorum-comparison"><summary>進一步查證｜四個人、五個人、十個人與二十個人，可以做同一件事嗎？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>布薩人數只回答特定作法，不能替所有僧事訂一個數字。假設你要整理古寺的會議檔案：先辨認是誦戒、自恣、授具或出罪（僧殘處理後的復歸作法），再查該傳本的人數、資格、地區與程序。以下為2026-12-01限定原典摘要，非當代戒律裁決。</p><div class="table-wrap"><table role="table"><caption>四部羯磨定數總表與兩部邊地受具材料</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典定位</th><th scope="col">制度與限制</th></tr></thead><tbody><tr><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典定位"><a href="https://suttacentral.net/pli-tv-kd9" target="_blank" rel="noopener noreferrer">Kd9:4.1.1–10、4.2；固定 blob 774537dc26f65ebebc6ee14016af2fe870aaf2b2</a></td><td data-label="制度與限制">列四、五、十、二十及二十以上；四人不作具足戒、自恣、出罪；五人不作中地具足戒與出罪；十人不作出罪。4.2另列不合足數者。</td></tr><tr><th scope="row" data-label="傳承">法藏部</th><td data-label="原典定位"><a href="https://deerpark.app/cbeta/T1428/44" target="_blank" rel="noopener noreferrer">T1428 卷44 瞻波揵度第十（CBETA電子閱讀）</a></td><td data-label="制度與限制">四、五、十、二十人相同例外骨架；不足定數或以該條列舉不合格者充數不成。另區別白二、白四不依法作法等情形。</td></tr><tr><th scope="row" data-label="傳承">大眾部</th><td data-label="原典定位"><a href="https://deerpark.app/cbeta/T1425/24" target="_blank" rel="noopener noreferrer">T1425 卷24 明雜誦跋渠法之二（另見卷23）</a></td><td data-label="制度與限制">四人布薩等，五人自恣、輸那邊地受具及尼薩耆作法；十人受具，二十人阿浮呵那。卷24區別增減人數與作法次第；卷23另列受具足數問題。</td></tr><tr><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典定位"><a href="https://cbetaonline.dila.edu.tw/zh/T24n1453_p0468b12" target="_blank" rel="noopener noreferrer">百一羯磨 T1453 T24.468b12–19；固定 blob ee9aee049028434587335b2ff6ba5ad71d6a7424</a></td><td data-label="制度與限制">四人除隨意、近圓、二十眾出罪；五人除中地近圓與出罪；十人除出罪；二十及以上可秉各種羯磨（仍須符合其他條件）。</td></tr><tr><th scope="row" data-label="傳承">化地部</th><td data-label="原典定位"><a href="https://deerpark.app/cbeta/T1421/21" target="_blank" rel="noopener noreferrer">五分律 T1421 卷21 皮革法，億耳請五法</a></td><td data-label="制度與限制">指定邊地比丘稀少處，允許持律五人授具足戒。本次只核此例外，不補寫尚未直接取得的完整定數總表。</td></tr><tr><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典定位"><a href="https://deerpark.app/cbeta/T1435/56" target="_blank" rel="noopener noreferrer">十誦律 T1435 卷56 國土淨法；另 T1441 卷7</a></td><td data-label="制度與限制">十誦律明列邊地持律者為第五人得授具足戒；另部文獻《薩婆多部毘尼摩得勒伽》卷7列四、五、十、二十及比丘尼二部四十。兩書不能當作同一段廣律。</td></tr></tbody></table></div><p>補充定位：<a href="https://deerpark.app/cbeta/T1425/23" target="_blank" rel="noopener noreferrer">大眾部卷23</a>、<a href="https://deerpark.app/cbeta/T1441/7" target="_blank" rel="noopener noreferrer">薩婆多部毘尼摩得勒伽卷7</a>。古代「中國／中地」是文獻的地理概念，不能直譯成今日中華人民共和國，也不能據此認定任一現代國家皆為邊地。</p><details class="story-more" id="quorum-five-check"><summary>自查｜五人能做邊地受具，所以任何地方五人都能授戒？</summary><p>不能。Kd9:4.1、四分卷44、百一羯磨區分中地；五分卷21、十誦卷56的邊地條件也不能省略。還須核對其他資格、結界及程序。</p></details><details class="story-more" id="quorum-number-check"><summary>自查｜十人到場，就能完成需要二十人的出罪？</summary><p>不能。四部總表均區分十與二十；部分人本身也不合足數。人數只是必要條件之一。</p></details><p><a href="./history-research.html#c11-010">研究命題 C11-010</a> · <a href="./history-research.html#e41">原典 E41</a></p></details>
<details class="story-more" id="vinaya-sima-comparison"><summary>進一步查證｜明天要共同誦戒，洪水把兩座寺院隔開了，怎麼辦？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>古代僧人不是只要畫一條線就能共同作法。你先看清楚哪一份律典、哪一種界、哪些人必須集會，再決定展覽要如何說明。以下是2026-12-01指定原典的自撰摘要；巴利、根有羯磨、十誦及僧祇固定電子版，四分與五分指定電子原文已讀；六傳承均限指定段，不能當六部全卷核證。</p><div class="table-wrap"><table role="table"><caption>六傳承指定結界材料：共同骨架、不同條件與存取界線</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典及核對定位</th><th scope="col">可成立範圍</th></tr></thead><tbody><tr id="sima-source-pali"><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典及核對定位"><a href="https://suttacentral.net/pli-tv-kd2" target="_blank" rel="noopener noreferrer">Kd2:6.1–2、7.1–2、12.5–7、13.1–2；固定 blob 82dc229964497c1fa32a14434f13b2d8b1ccac02</a></td><td data-label="可成立範圍">先唱山、石、林、樹、路、蟻丘、河、水等標相，再由僧團作法；上限三由旬。跨河須有常設船或橋；無作法界時另有村界、曠野與擲水所及的範圍。後結界不得重疊、覆蓋先界，需留間隔；先解衣界再解同住布薩界。</td></tr><tr id="sima-source-dharm"><th scope="row" data-label="傳承">法藏部</th><td data-label="原典及核對定位"><a href="https://deerpark.app/cbeta/T1428/35" target="_blank" rel="noopener noreferrer">四分律 T1428 卷35 說戒揵度上；自「爾時諸比丘聞佛聽」至卷末</a></td><td data-label="可成立範圍">四方唱相、僧眾集會作白二羯磨，結大界時不受欲；界相相接須標幟、錯涉須留間隔。共同說戒跨河須船橋，另可提前出發；合併二住處先解原界。此段未列三由旬數值，不從其他律補入。</td></tr><tr id="sima-source-mahi"><th scope="row" data-label="傳承">化地部</th><td data-label="原典及核對定位"><a href="https://deerpark.app/cbeta/T1421/18" target="_blank" rel="noopener noreferrer">五分律 T1421 卷18 第三分之四布薩法；自阿練若自然界至不失衣界段</a></td><td data-label="可成立範圍">不許無限界域，最大三由旬；不唱相、用眾生或煙火作界相、並界或交疊均不成。河湖海不能結作法界；水中另以有力者灑水所及作自然界。合併須先解舊界。</td></tr><tr id="sima-source-sarva"><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典及核對定位"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0158b07" target="_blank" rel="noopener noreferrer">十誦律 T1435 卷22 布薩法 T23.158b07–17、159a08–22；固定 blob 58691aad3a043ad8438fdbf54640b135554ce7f3</a></td><td data-label="可成立範圍">指定作法界列一至十拘盧舍及垣、林、樹、山、石、道、河、池等四方相；縮界或廣界先捨本界。聚落初建僧坊未結界，依聚落界；無聚落空處則方一拘盧舍，界內不得別作布薩與僧羯磨。不能把未結界規定當已作法界的最大值。</td></tr><tr id="sima-source-maha"><th scope="row" data-label="傳承">大眾部</th><td data-label="原典及核對定位"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0295b12" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 大正藏卷8 T22.295b12–27、296a16–296b07；固定 blob 7ad27a9ea7b2e962f27712501d855f295a30d60b</a></td><td data-label="可成立範圍">所核廣界段分無河一處、跨河三處、河中有洲五處羯磨；水漲事故另述上下水三由旬作標識。避難移往三由旬內精舍、再移先捨舊界；突發難事來不及作法而離去有例外。不能把避難或河段界量當所有結界的通則，更不能把古代程序當現代涉水安全指引。</td></tr><tr id="sima-source-mula"><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典及核對定位"><a href="https://cbetaonline.dila.edu.tw/zh/T24n1453_p0467a17" target="_blank" rel="noopener noreferrer">百一羯磨 T1453 T24.467a17–b28、467b29–c28、468a01–29；固定 blob ee9aee049028434587335b2ff6ba5ad71d6a7424</a></td><td data-label="可成立範圍">稱大小界四方久住標相；指定大界定量兩瑜膳那半。不得不解舊界重結或相涉入；圍界有列舉例外。河間有橋可通結，橋破另有七日與修復意願條件。不作法界另有村及蘭若規定。</td></tr></tbody></table></div><div class="note"><strong>不要把地圖當成戒律裁決：</strong>由旬與拘盧舍為古代單位，各地解釋不同；不把上限換成固定公里數。水中不作法界、跨河共同作法及後代水界見解也是不同問題，參照<a href="./history-research.html#c12-007">1844書信</a>，不混成一條古代規則。</div><details class="story-more"><summary>沒有 JavaScript 也能自查｜跨河、重疊、換算與證據限制</summary><p>洪水阻路且無常船橋：巴利 Kd2:7.2 不許如此跨河結界，不能因人數足夠就忽略。舊界尚在而新界相涉：Kd2:13 與五分卷18要求避免相涉，不能靠後結覆蓋先結。百一羯磨兩瑜膳那半不等於其他各律三由旬；十誦未結界的方一拘盧舍不是已作法界的最大值；僧祇的跨河三處、河中有洲五處不是巴利常設船橋條件的同一句規則。已核指定段不等於整卷或現代羯磨有效性。這些是文本限定研究，不是現代授戒裁決。</p></details><p><a href="./history-research.html#c11-011">研究命題 C11-011</a> · <a href="./history-research.html#e45">原典 E45</a></p></details>
<details class="story-more" id="vinaya-nuns-comparison"><summary>進一步查證｜五百位女性走到佛陀面前，六部律真的講了同一個故事嗎？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>一位展館整理員拿到六種古律，想把大愛道（亦稱大世主喬答彌）的出家、八敬法與後來受具寫成同一則故事。請先辨認各本實際記載，再決定展牌是否成立。以下是2026-12-01指定段落的研究摘要，不是逐字原文，也不是佛世現場紀錄。</p><div class="table-wrap"><table role="table"><caption>六傳承比丘尼創立敘事與受具程序：指定原典比較</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典、定位及電子版</th><th scope="col">限定核對結果</th></tr></thead><tbody><tr id="nuns-source-pali"><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典、定位及電子版"><a href="https://suttacentral.net/pli-tv-kd20" target="_blank" rel="noopener noreferrer">Kd20:1.3.15–16、1.4.3–19、2.1.7、2.2.15、17.2.4</a><br><span class="small">固定電子版 blob：<code>f8f14b6cec02e837bf04713dac8af8b2928ad40b</code></span></td><td data-label="限定核對結果">女性能證四果；大愛道受八法即受具；先有比丘授具的許可，另見二年六法後求二部受具及先於尼僧中清淨、再由比丘僧授具的程序。敘事順序不是獨立年代證明。</td></tr><tr id="nuns-source-dharm"><th scope="row" data-label="傳承">法藏部</th><td data-label="原典、定位及電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1428_p0923a22" target="_blank" rel="noopener noreferrer">四分律 T1428 T22.923a22–c12、649a02–22</a><br><span class="small">固定電子版 blob：<code>865c13852d4a4201d8835499a9a852f83ce29ed7</code></span></td><td data-label="限定核對結果">記女性能得四果、八不可過法與五百舍夷女人頂受；923b08–09 學戒後從比丘僧乞大戒，923b15–16 向比丘僧求自恣。不可將兩處排列或句子改寫成巴利原文。</td></tr><tr id="nuns-source-mahi"><th scope="row" data-label="傳承">化地部</th><td data-label="原典、定位及電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1421_p0185c16" target="_blank" rel="noopener noreferrer">五分律 T1421 T22.185c16–186a28、45c26–46a11</a><br><span class="small">固定電子版 blob：<code>a3b63250bd3399d9825bca571259baf96dbecbe0</code></span></td><td data-label="限定核對結果">女性四果、八不可越法、二年學戒後於二部受具；依戒臘禮敬的請求。另在教誡段明列二歲六法、出罪須二十比丘及二十比丘尼；兩段不能任意拼接。</td></tr><tr id="nuns-source-sarva"><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典、定位及電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0290c22" target="_blank" rel="noopener noreferrer">十誦律 T1435 T23.290c22–291a09、293b29–c09、345c08–22、410a21–26</a><br><span class="small">固定電子版 blob：<code>58691aad3a043ad8438fdbf54640b135554ce7f3</code></span></td><td data-label="限定核對結果">大愛道受八重法得具，餘人白四羯磨；410a23 明限受八重法為初一人，另列遣使與白四羯磨。345c08–18 的第二法從比丘僧乞具、第七法問經律論須先獲允許；此八項未列二年學戒，不等於全律沒有學戒。</td></tr><tr id="nuns-source-maha"><th scope="row" data-label="傳承">大眾部</th><td data-label="原典、定位及電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0471a25" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 T22.471a25–b29、471c01–16、473a18–c26、474a03–b29、474c01–02、475a07–13</a><br><span class="small">固定電子版 blob：<code>7ad27a9ea7b2e962f27712501d855f295a30d60b</code></span></td><td data-label="限定核對結果">創立敘事指回線經，非在此完整重述；第一法百臘尼禮新比丘，第二法二歲學戒二部受具，學戒另列十八事；第四法涉及先受食與床褥，第五法二部半月摩那埵。常態先尼僧受具、同日至比丘僧；危難另有使受具程序，並非免除僧團作法。</td></tr><tr id="nuns-source-mula"><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典、定位及電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T24n1451_p0350b10" target="_blank" rel="noopener noreferrer">雜事 T1451 T24.350b10–351a25、351b11–c10、352a01–b01；百一羯磨 T1453 T24.462b23–463a14</a><br><span class="small">固定電子版 blob：<code>e6f9e976a6cee2809c6e69351412d0c498a4e153；T1453 ee9aee049028434587335b2ff6ba5ad71d6a7424</code></span> · <a href="https://cbetaonline.dila.edu.tw/zh/T24n1453_p0462b23" target="_blank" rel="noopener noreferrer">百一羯磨程序</a></td><td data-label="限定核對結果">阿難問女性能否得第四沙門果，答可；第一尊敬法從苾芻求近圓，第六法百歲尼禮新苾芻。創立敘事稱大世主及五百釋女受法即具。352a29–b01 規定兩眾事別、出罪近圓等共作；百一羯磨另述尼僧淨行本法後二部共授，指定程序至少十比丘、十二比丘尼，二年六法及六隨法。</td></tr></tbody></table></div><div class="note"><strong>三件事必須分開：</strong>文本如何敘述女性出家及證果；現存規範的共同內容與異文；規範形成的歷史與當代效力。第一項或第二項不能單獨證明第三項。現存傳本有次序、措辭及程序差異；不以本表裁定八敬法是佛陀親說或後世添加，也不裁定當代任何僧團的受戒資格。未核藏譯、梵文與全部戒條。</div><details class="story-more"><summary>沒有 JavaScript 也能自查｜第一人、五百人、不同規範與遣使例外</summary><p>十誦 T23.410a21–26 限受八重法為初一人；根有雜事 T24.351c01–09 則稱大世主及五百釋女受法即具。僧祇第四法的先受食、床褥與十誦第七法的問法許可、根有第一法的求近圓不同。根有百一羯磨 T24.462b23–463a14 另列尼僧淨行本法、二部共授及十比丘十二比丘尼；不是把創立敘事直接複製為常態。僧祇 T22.474a03–b29 遇危難允許使受具，但仍須兩眾作法。這些文本定位支持有限比較，不是現代宗教法裁決。</p></details><p><a href="./history-research.html#c11-012">研究命題 C11-012</a> · <a href="./history-research.html#e46">原典 E46</a></p></details>
<details class="story-more" id="vinaya-formation-comparison"><summary>進一步查證｜一條敬法與一張犯戒單，哪個先出現？</summary><p>古寺檔案室收到一份八敬法清單，又收到七份個別制戒案卷。整理員發現有些要求相似，卻不能只憑故事排列決定年代。先分開一般規範、制戒因緣、正式戒條、解釋及不犯條件，再比較研究者的解釋。下表是2026-12-01實讀巴利電子原典的自撰摘要，並非逐字引文或佛世實錄。</p><p>對讀基準：<a href="https://suttacentral.net/pli-tv-kd20" target="_blank" rel="noopener noreferrer">Kd20:1.4.5–19</a>（Mahāsaṅgīti，blob <code>f8f14b6cec02e837bf04713dac8af8b2928ad40b</code>）。表中的敬法次序只指巴利 Kd20；其他傳本次序見前表。</p><div class="table-wrap"><table role="table"><caption>巴利八敬法與七個個別制戒案卷（非七條敬法一一對應）</caption><thead><tr><th scope="col">波逸提／相關敬法</th><th scope="col">原典定位及固定版本</th><th scope="col">制戒故事摘要</th><th scope="col">戒條、解釋與限制</th></tr></thead><tbody><tr id="formation-source-pc52"><th scope="row" data-label="波逸提／相關敬法">52／第7敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc52" target="_blank" rel="noopener noreferrer">Pc52:1.1–1.29.1、2.1.5–10、2.3.1–6</a><br><span class="small">固定電子版 blob：<code>518c2b8cf8b430f451e23f0ad7a832311a246c73</code></span></td><td data-label="制戒故事摘要">六群尼與迦毘多迦（Kappitaka）因塔起衝突；後辱罵告知消息的優波離。</td><td data-label="戒條、解釋與限制">禁止辱罵或威嚇比丘；條文列波逸提，並另列為義、為法、為教誡及初犯等不犯條件。</td></tr><tr id="formation-source-pc56"><th scope="row" data-label="波逸提／相關敬法">56／第2敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc56" target="_blank" rel="noopener noreferrer">Pc56:1.1–1.16.1、2.1.5–8、2.2.1–5</a><br><span class="small">固定電子版 blob：<code>661bf452c2fb0295cf041ef3b92d823b582a992c</code></span></td><td data-label="制戒故事摘要">幾位尼在村落安居後被問是否得到教誡，答當地沒有比丘。</td><td data-label="戒條、解釋與限制">無法前往教誡或共住的安居處；入安居後比丘離去、危難等另列不犯。</td></tr><tr id="formation-source-pc57"><th scope="row" data-label="波逸提／相關敬法">57／第4敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc57" target="_blank" rel="noopener noreferrer">Pc57:1.1–1.15.1、2.1.7、2.2.1–7</a><br><span class="small">固定電子版 blob：<code>2682ae8655317e4ffafded320e883fe1784d1202</code></span></td><td data-label="制戒故事摘要">幾位尼安居後表示沒有向比丘僧自恣。</td><td data-label="戒條、解釋與限制">正式規則列兩眾、見聞疑三事；障礙、尋求未得、疾病或危難等可不犯。</td></tr><tr id="formation-source-pc59"><th scope="row" data-label="波逸提／相關敬法">59／第3敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc59" target="_blank" rel="noopener noreferrer">Pc59:1.1–1.11.1、2.3–2.7、2.8.1–2.14</a><br><span class="small">固定電子版 blob：<code>54d70538771dfaa933a3c72dd73128661f894b35</code></span></td><td data-label="制戒故事摘要">比丘尼未詢問布薩日期也未請求教誡，受到比丘批評。</td><td data-label="戒條、解釋與限制">每半月兩項合作要求；另定義教誡涉及八敬法及不犯條件。</td></tr><tr id="formation-source-pc61"><th scope="row" data-label="波逸提／相關敬法">61／背景比較（非對應敬法）</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc61" target="_blank" rel="noopener noreferrer">Pc61:1.1–1.17.1、2.1.5–13、2.2.1–6</a><br><span class="small">固定電子版 blob：<code>344eb4fccf281bcd13524842d832e6dc9deeeba7</code></span></td><td data-label="制戒故事摘要">懷孕女性受具後托鉢，引起在家人批評。</td><td data-label="戒條、解釋與限制">授戒者罪責依認知及行為而有差別；不能將懷孕個案直接當成第六敬法二年學戒晚出的充分證明。</td></tr><tr id="formation-source-pc63"><th scope="row" data-label="波逸提／相關敬法">63／第6敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc63" target="_blank" rel="noopener noreferrer">Pc63:1.1–1.41.1、2.1.5–15、2.2.1–6</a><br><span class="small">固定電子版 blob：<code>dd610d9548f098b6467e183751e19df300066dba</code></span></td><td data-label="制戒故事摘要">尼眾為未完成二年六法的式叉摩那授具，文中稱其不辨許可與不許可之事；同一故事的批評已提到二年六法。</td><td data-label="戒條、解釋與限制">規定學戒同意程序、六法及授戒者的波逸提；2.2.1–3 把依法羯磨（dhammakamma）與授戒者犯波逸提並列，兩個判斷不可混同。</td></tr><tr id="formation-source-pc64"><th scope="row" data-label="波逸提／相關敬法">64／第6敬法</th><td data-label="原典定位及固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc64" target="_blank" rel="noopener noreferrer">Pc64:1.1–1.36.1、2.9–2.23</a><br><span class="small">固定電子版 blob：<code>caf5358c85acb8b007f474320062adf67ed43883</code></span></td><td data-label="制戒故事摘要">完成二年六法者未得僧團許可便受具，與單純未完成學戒不同。</td><td data-label="戒條、解釋與限制">另規定授具許可羯磨及罪責；2.18.1、2.19–2.23 區分依法羯磨和非法羯磨，不能由授戒者有罪即判所有受戒無效。</td></tr></tbody></table></div><div class="story-subgrid"><div class="story-subbox" id="formation-study-a"><h4>解釋一｜共同原則與條文發展</h4><p>無著比丘（2018）pp.82、98、100、102：八項指導原則的組合可能古老，部分表述可能發展；第六敬法的二年學戒可能後增，但第63條故事也已提及二年六法，作者保留判斷。 <a href="https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/bhikkhuni.pdf#page=83" target="_blank" rel="noopener noreferrer">研究指定頁</a></p></div><div class="story-subbox" id="formation-study-b"><h4>解釋二｜先有原則，後補具體罪責</h4><p>Thanissaro Bhikkhu〈The Buddha’s Legislative Principles: The Status of the Garudhammas〉及〈Are the Garudhammas Anomalous?〉：認為一般原則可先於具體的制戒與罪責，重複本身不能證明較晚；此為律學解釋，不是獨立史料。 <a href="https://www.dhammatalks.org/books/QuestionofBhikkhuniOrdination/Section0004.html" target="_blank" rel="noopener noreferrer">律學回應</a></p></div></div><p class="note">可確定的是現存文本的結構與差異；尚不能確定每條敬法的制定年代。PC63、64中授戒者的罪責與羯磨是否依法是分列問題；不可據此認定今天某一儀式有效或無效。研究著作只讀指定英文段，PDF頁面影像未取得；未核2016比較專著全文及各部尼戒相應全文。</p><details class="story-more"><summary>沒有 JavaScript 也能自查｜三個錯誤展牌</summary><p>把Pc56安居規範當成無任何例外：錯，2.2列危難及比丘離去等。把Pc63的授戒者犯戒等同羯磨一定非法：錯，2.2.1–3明列依法羯磨仍可犯波逸提。把相似戒條直接當成八敬法全部晚出的證明：超出證據，應保留條文發展與一般原則後續具體化兩種解釋。</p></details><p><a href="./history-research.html#c11-013">研究命題 C11-013</a> · <a href="./history-research.html#e47">原典 E47</a> · <a href="./history-research.html#e48">研究 E48</a></p></details>
<details class="story-more" id="vinaya-retreat-comparison"><summary>進一步查證｜雨季到了，六座尼寺為什麼不能照搬同一張犯戒單？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>你要替六座古寺整理雨季安居的檔案。六本都談到與比丘僧的聯繫，但故事中的人物、衝突和後來的處理各不相同。先找共通規範，再分存制戒敘事與例外，不要讓一份檔案覆蓋另一份。以下為2026-12-01指定原典直接核對的自撰摘要，並非佛世實錄或現代律學裁決。</p><div class="table-wrap"><table role="table"><caption>六傳承安居規範、制戒敘事及例外：五個別戒條與一段敬法程序</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典定位及固定電子版</th><th scope="col">故事或制度語境</th><th scope="col">戒條、例外與限制</th></tr></thead><tbody><tr id="retreat-source-pali"><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典定位及固定電子版"><a href="https://suttacentral.net/pli-tv-bi-vb-pc56" target="_blank" rel="noopener noreferrer">Pc56:1.1–1.16.1、2.1.5–8、2.2.1–5</a><br><span class="small">固定電子版 blob：<code>661bf452c2fb0295cf041ef3b92d823b582a992c</code></span></td><td data-label="故事或制度語境">數位比丘尼從村落安居回舍衛城，其他尼問教誡是否成功，她們回答當地沒有比丘。</td><td data-label="戒條、例外與限制">在無比丘住處安居為波逸提；定義涉及無法前往教誡或共住，並列入安居後比丘離去、還俗、死亡、轉投其他派別及危難等不犯情況。</td></tr><tr id="retreat-source-dharm"><th scope="row" data-label="傳承">法藏部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1428_p0766b10" target="_blank" rel="noopener noreferrer">四分律 T1428 T22.766b10–c02；649a18–19</a><br><span class="small">固定電子版 blob：<code>865c13852d4a4201d8835499a9a852f83ce29ed7</code></span></td><td data-label="故事或制度語境">安居處沒有比丘，教授日無處受教授，有疑問也無人可請教。</td><td data-label="戒條、例外與限制">規定波逸提；安居期間比丘死亡、遠行、還俗、被賊擄走、被獸害或被水沖走等不犯。不能將此本全部例外套入別本。</td></tr><tr id="retreat-source-mahi"><th scope="row" data-label="傳承">化地部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089a20" target="_blank" rel="noopener noreferrer">五分律 T1421 T22.89a20–b03；185c20–22</a><br><span class="small">固定電子版 blob：<code>a3b63250bd3399d9825bca571259baf96dbecbe0</code></span></td><td data-label="故事或制度語境">尼眾對授戒、作衣等有疑問，且遭外人輕慢；佛的斥責在敘事中明說「我先不說八敬法」。</td><td data-label="戒條、例外與限制">不依比丘眾安居為波逸提；雖依而無教誡為突吉羅；比丘眾移去、死亡、罷道、強力所制或疾病等不犯。前述回指屬文本敘事，不是獨立年代證明。</td></tr><tr id="retreat-source-sarva"><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b07" target="_blank" rel="noopener noreferrer">十誦律 T1435 T23.339b07–21；345c12–13</a><br><span class="small">固定電子版 blob：<code>58691aad3a043ad8438fdbf54640b135554ce7f3</code></span></td><td data-label="故事或制度語境">修闍多比丘尼因舊識、長者之子欝多羅而離開有比丘的住處安居。</td><td data-label="戒條、例外與限制">離有比丘住處安居為波夜提；指定個別條文未明列前兩本的相同不犯清單，不能推成全律毫無例外。</td></tr><tr id="retreat-source-maha"><th scope="row" data-label="傳承">大眾部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475c26" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 T22.475c26–476a12</a><br><span class="small">固定電子版 blob：<code>7ad27a9ea7b2e962f27712501d855f295a30d60b</code></span></td><td data-label="故事或制度語境">第七敬法詳述親里邀請、請比丘同往、供給及安居中發生的障礙；本段不是與巴利Pc56同式的獨立制戒故事。</td><td data-label="戒條、例外與限制">安居中比丘死、罷道或離去，尼不得去；三由延內有僧伽藍時通結界、半月問布薩；道路有難另述後安居末自恣與請比丘前來。末稱越敬法；本輪未核得獨立波逸提平行條。</td></tr><tr id="retreat-source-mula"><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a01" target="_blank" rel="noopener noreferrer">苾芻尼毘奈耶 T1443 T23.1008c27–29、1009a01–14</a><br><span class="small">固定電子版 blob：<code>e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9</code></span></td><td data-label="故事或制度語境">長者邀尼眾安居；其他尼回指世尊已說不可在無苾芻處安居，吐羅難陀自認熟悉三藏，拒往近大僧處。</td><td data-label="戒條、例外與限制">第128學處定為波逸底迦；無苾芻處承前釋為無大僧，釋罪相指向前文。本段不明列巴利完整例外；不推定全律沒有。</td></tr></tbody></table></div><div class="note" id="retreat-research-boundary"><strong>有共同條文，不等於有同一個起源故事。</strong>五分律明說「我先不說八敬法」，根有尼律的其他尼也回指既有規範；兩個敘事都可容許先有原則後具體結戒的解釋。十誦律則另有修闍多的故事。這些異文也容許敘事在傳承中發展，但沒有直接證成哪一版本先後或哪句由後人增補。僧祇所核的是第七敬法的程序，不冒稱相同的獨立波逸提；罪級、例外及規範性質各依本傳。現存文本不是六個獨立目擊報告。</div><details class="story-more"><summary>沒有 JavaScript 也能自查｜三張被混用的安居檔案</summary><p>第一：不能把十誦修闍多的故事貼到四分，後者說的是教授及疑問。第二：五分和根有都回指規範，但這不能確定佛世立法的實際年代。第三：僧祇第七敬法另有三由延內結界及危難程序，不等於巴利Pc56的每條不犯條件，也不能據此認定今日安居的效力。</p></details><p><a href="./history-research.html#c11-014">研究命題 C11-014</a> · <a href="./history-research.html#e49">原典 E49</a> · <a href="./history-research.html#src-early-l0195">原稿第195行限定核證</a></p></details>
<details class="story-more" id="vinaya-invitation-comparison"><summary>進一步查證｜安居結束了，六座尼寺如何互相請教與反省？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>古寺檔案室收到六份雨季後的制度資料：自恣（根有律譯作隨意）是在見、聞、疑三方面請他人指出應處理的問題，不是任意行事。下列為2026-12-01直接核讀固定電子版指定段落的自撰摘要，非逐字引文、佛世實錄或當代儀式指引。</p><div class="table-wrap"><table role="table"><caption>六傳承比丘尼自恣：共同議題與不同程序</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典定位及固定電子版</th><th scope="col">制戒故事或制度語境</th><th scope="col">戒條與適用界線</th></tr></thead><tbody><tr id="invitation-source-pali"><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典定位及固定電子版"><a href="https://suttacentral.net/pli-tv-bi-vb-pc57" target="_blank" rel="noopener noreferrer">Pc57:1.1–1.15.1、2.1.5–7、2.2.1–7</a><br><span class="small">固定電子版 blob：<code>2682ae8655317e4ffafded320e883fe1784d1202</code></span></td><td data-label="制戒故事或制度語境">尼眾於村落安居後赴舍衛城，答覆未向比丘僧自恣。</td><td data-label="戒條與適用界線">戒條明列二部僧及見、聞、疑三事，放棄責任即波逸提；危難、尋求未得、患病等列為不犯。</td></tr><tr id="invitation-source-dharm"><th scope="row" data-label="傳承">法藏部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765c14" target="_blank" rel="noopener noreferrer">四分律 T1428 T22.765c14–766b09</a><br><span class="small">固定電子版 blob：<code>865c13852d4a4201d8835499a9a852f83ce29ed7</code></span></td><td data-label="制戒故事或制度語境">諸尼未依既有規範往大僧自恣，後來全體同往又造成鬧亂。</td><td data-label="戒條與適用界線">不往比丘僧說三事自恣為波逸提；以白二羯磨差一代表、二三尼為伴；比丘十四日、比丘尼十五日。僧病、別眾或不滿等改遣信問訊，不遣為突吉羅；水陸道斷等危難另有不犯。</td></tr><tr id="invitation-source-mahi"><th scope="row" data-label="傳承">化地部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089b10" target="_blank" rel="noopener noreferrer">五分律 T1421 T22.89b10–19</a><br><span class="small">固定電子版 blob：<code>a3b63250bd3399d9825bca571259baf96dbecbe0</code></span></td><td data-label="制戒故事或制度語境">尼眾安居後未請見聞疑罪，敘事回指先前八敬法。</td><td data-label="戒條與適用界線">明列向比丘僧請見聞疑罪，未請為波逸提；僧不和集、八難時不犯。此條未明列四分律的代表羯磨。</td></tr><tr id="invitation-source-sarva"><th scope="row" data-label="傳承">說一切有部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b22" target="_blank" rel="noopener noreferrer">十誦律 T1435 T23.339b22–c08、345c13–14</a><br><span class="small">固定電子版 blob：<code>58691aad3a043ad8438fdbf54640b135554ce7f3</code></span></td><td data-label="制戒故事或制度語境">以助調達比丘尼為制戒故事人物。另在八敬法第五項記相關要求。</td><td data-label="戒條與適用界線">第150事明列不於二部僧求三事自恣為波夜提；指定個別戒條未明列巴利完整不犯清單。</td></tr><tr id="invitation-source-maha"><th scope="row" data-label="傳承">大眾部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0476a12" target="_blank" rel="noopener noreferrer">摩訶僧祇律 T1425 T22.476a12–b11</a><br><span class="small">固定電子版 blob：<code>7ad27a9ea7b2e962f27712501d855f295a30d60b</code></span></td><td data-label="制戒故事或制度語境">第八敬法程序：尼眾自恣後次日往比丘僧，選代表並依不同僧眾人數使用不同文句。</td><td data-label="戒條與適用界線">二眾自恣、三說及見聞疑；另稱十六日不往、十七日才往為越敬法。本段不是獨立波逸提條的全文。</td></tr><tr id="invitation-source-mula"><th scope="row" data-label="傳承">根本說一切有部</th><td data-label="原典定位及固定電子版"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a15" target="_blank" rel="noopener noreferrer">苾芻尼毘奈耶 T1443 T23.1009a15–29</a><br><span class="small">固定電子版 blob：<code>e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9</code></span></td><td data-label="制戒故事或制度語境">吐羅難陀自稱熟悉三藏，不願赴僧寺作隨意；其他尼回指既有二部規範。</td><td data-label="戒條與適用界線">第129學處明列安居後不於二部以見聞疑三事作隨意為波逸底迦；其餘釋罪相指向前文，本次不外推為無例外。</td></tr></tbody></table></div><div class="note" id="invitation-research-boundary"><strong>不要把六份制度資料剪成一條通則。</strong>四分、五分個別戒條以向比丘僧請見聞疑為重點；巴利、十誦、根有個別條文明言二部。僧祇指定段屬第八敬法程序，稱越敬法，未核獨立相應罪條。四分、五分與根有敘事所稱先前規範，只能支持文本中的回指，不是制定日期的外部證據；其他版本未列的細節不得補入。未核根有完整援引釋罪相、梵藏異文或各本其他自恣程序。</div><details class="story-more"><summary>不用 JavaScript 也能自查｜三張混用的自恣展牌</summary><p>第一：四分律差一代表、二三人為伴，不可貼到只明列請見聞疑罪的五分個別戒條。第二：僧祇第八敬法說十六日不往、十七日才往越敬法；四分另有十四／十五日安排，不可合併日期與罪級。第三：五分與根有都回指先前規範，不能據此判定其實際制定年份或全部八敬法形成先後。</p></details><p><a href="./history-research.html#c11-015">研究命題 C11-015</a> · <a href="./history-research.html#e50">原典 E50</a></p></details>
<details class="story-more" id="vinaya-admonition-comparison"><summary>進一步查證｜半月一次：請老師、問日期，還是親自上課？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>六傳承各自保存哪些義務？請分開詢問日期、請求教誡師與實際接受教誡，不將敬法程序與個別罪條當作同一文本。</p><table class="compare-table"><caption>六傳承半月教誡對讀（指定段落研究摘要，非逐字引文）</caption><thead><tr><th>傳承</th><th>原典與固定版本</th><th>規範與故事</th><th>例外及界線</th></tr></thead><tbody><tr id="admonition-source-pali"><th scope="row">巴利律</th><td><a href="https://suttacentral.net/pli-tv-bi-vb-pc59" target="_blank" rel="noopener noreferrer">Pc59 1.1–1.11.1、2.1–2.14</a><br><span class="small">固定電子版 blob：<code>54d70538771dfaa933a3c72dd73128661f894b35</code></span></td><td>尼眾未詢問布薩、未前往教誡；條文規定每半月兩項義務。</td><td>十四或十五日；放棄義務構成波逸提；危難、無同行者及病等列不犯。</td></tr><tr id="admonition-source-dharm"><th scope="row">法藏部《四分律》</th><td><a href="https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765a11" target="_blank" rel="noopener noreferrer">T22.765a01–10、765a11–c13</a><br><span class="small">固定電子版 blob：<code>865c13852d4a4201d8835499a9a852f83ce29ed7</code></span></td><td>分列受教誡與求教誡，後者設代表白二羯磨。</td><td>另述同行、迎接、遣信；前一條有病與佛法僧事等例外，不可合併。</td></tr><tr id="admonition-source-mahi"><th scope="row">化地部《五分律》</th><td><a href="https://cbetaonline.dila.edu.tw/zh/T22n1421_p0090a21" target="_blank" rel="noopener noreferrer">T22.90a21–b01</a><br><span class="small">固定電子版 blob：<code>a3b63250bd3399d9825bca571259baf96dbecbe0</code></span></td><td>半月不乞教誡師；故事回指八敬法。</td><td>請不得、有病不犯；式叉摩那、沙彌尼另有突吉羅規定。</td></tr><tr id="admonition-source-sarva"><th scope="row">說一切有部《十誦律》</th><td><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339c09" target="_blank" rel="noopener noreferrer">T23.339c09–22、339c23–340a07</a><br><span class="small">固定電子版 blob：<code>58691aad3a043ad8438fdbf54640b135554ce7f3</code></span></td><td>第151事求教誡與第152事實際受教誡分立；皆涉及助調達比丘尼。</td><td>第152事列有病不犯，不能逕移至第151事。</td></tr><tr id="admonition-source-maha"><th scope="row">大眾部《摩訶僧祇律》</th><td><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475a13" target="_blank" rel="noopener noreferrer">T22.475a13–475b11、475c13–26</a><br><span class="small">固定電子版 blob：<code>7ad27a9ea7b2e962f27712501d855f295a30d60b</code></span></td><td>第六敬法程序包含布薩與教誡；無教誡師時傳達不放逸。</td><td>教誡師十二資格及羯磨；教誡涉及九部修多羅與波羅提木叉。獨立相應罪條本輪未核。</td></tr><tr id="admonition-source-mula"><th scope="row">根本說一切有部《苾芻尼毘奈耶》</th><td><a href="https://cbetaonline.dila.edu.tw/zh/T23n1443_p1008c04" target="_blank" rel="noopener noreferrer">T23.1008c04–16、1008c17–29</a><br><span class="small">固定電子版 blob：<code>e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9</code></span></td><td>第126學處半月求教授，第127學處無苾芻處作長淨；吐羅難陀故事。</td><td>黑白十五日求教授；長淨另列，釋罪回指前文，本輪未完整追讀。</td></tr></tbody></table><p id="admonition-research-boundary">研究界線：共同存在半月教誡制度不等於所有戒條、罪級、形成日期及例外完全相同。僧祇獨立相應罪條、根有完整回指釋罪及梵藏異文仍待核。本展不裁定現代儀式效力。</p><details><summary>無 JavaScript 自查</summary><p>四分代表羯磨不能直接移入五分；十誦求教誡與實際受教誡兩事應分立；僧祇敬法程序與根有兩學處不能直接等同罪級。</p></details><p><a href="./history-research.html#c11-016">研究命題 C11-016</a> · <a href="./history-research.html#e51">原典 E51</a></p></details>
<details class="story-more" id="vinaya-training-comparison"><summary>進一步查證｜兩年學戒期滿，是否就能授具足戒？</summary><p class="small">2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。</p><p>想像六個寺院各帶來一份受戒檔案。先檢查有沒有授學戒、是否學滿，以及是否另需僧團許可。不要讓相同的「二年」或「六法」遮蔽不同程序。</p><div class="table-wrap"><table class="compare-table"><caption>六傳承學戒與授具對讀（2026-12-01 指定原典研究摘要，非逐字引文）</caption><thead><tr><th scope="col">傳承</th><th scope="col">原典與固定版本</th><th scope="col">規範與程序</th><th scope="col">差異與限制</th></tr></thead><tbody><tr id="training-source-pali"><th scope="row" data-label="傳承">巴利上座部</th><td data-label="原典與固定版本"><a href="https://suttacentral.net/pli-tv-bi-vb-pc63" target="_blank" rel="noopener noreferrer">Pc63 1.13–1.41.1、2.1.5–2.3.4；Pc64 1.16–1.36.1、2.5–2.27</a> ／ <a href="https://suttacentral.net/pli-tv-bi-vb-pc64" target="_blank" rel="noopener noreferrer">Pc64</a><br><span class="small">固定電子版 blob：<code>dd610d9548f098b6467e183751e19df300066dba；caf5358c85acb8b007f474320062adf67ed43883</code></span></td><td data-label="規範與程序">Pc63：不殺、不盜、不淫、不妄語、不飲酒、不非時食；先求二年學戒白二羯磨。未學滿而授具，和尚尼波逸提。</td><td data-label="差異與限制">Pc64：已學滿仍須另求授具許可（白二羯磨）；合法與不合法羯磨的罪級分列，不能只以和尚尼罪責推定所有受戒效力。</td></tr><tr id="training-source-dharm"><th scope="row" data-label="傳承">法藏部《四分律》</th><td data-label="原典與固定版本"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1428_p0756b23" target="_blank" rel="noopener noreferrer">T22.756b23–c24</a><br><span class="small">固定電子版 blob：<code>865c13852d4a4201d8835499a9a852f83ce29ed7</code></span></td><td data-label="規範與程序">年十八童女二歲學戒，未授六法而滿二十授具，和尚尼波逸提。條文釋義分別規定滅擯、缺戒重受及羯磨階段的突吉羅。</td><td data-label="差異與限制">重大行為與其他違犯的處理不同；不得以巴利六法的用字替換此段戒相。</td></tr><tr id="training-source-mahi"><th scope="row" data-label="傳承">化地部《五分律》</th><td data-label="原典與固定版本"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1421_p0092a06" target="_blank" rel="noopener noreferrer">T22.91b13–23、91c19–27、92a06–23；90c11–18（回指）</a><br><span class="small">固定電子版 blob：<code>a3b63250bd3399d9825bca571259baf96dbecbe0</code></span></td><td data-label="規範與程序">滿十八童女學戒須僧羯磨；未滿二歲、滿二歲而無僧羯磨、滿二歲卻未學戒，分列波逸提。</td><td data-label="差異與限制">另有無難而延拒學滿者受具的戒條；T22.92a10、17、23 皆回指畜眷屬條；再核 T22.90c11–18：畜眷屬指為人作和尚，發心至白四羯磨未竟為突吉羅，羯磨竟和尚波逸提、餘尼師僧突吉羅。這是所回指條文的罪相，不單憑罪相裁定授具效力。</td></tr><tr id="training-source-sarva"><th scope="row" data-label="傳承">說一切有部《十誦律》</th><td data-label="原典與固定版本"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1435_p0329c02" target="_blank" rel="noopener noreferrer">T23.327c16–328a09、329b25–329c22（第111、112、121、122事）</a><br><span class="small">固定電子版 blob：<code>58691aad3a043ad8438fdbf54640b135554ce7f3</code></span></td><td data-label="規範與程序">弟子或滿二十童女未二歲學六法而畜眾，以及學滿未作屬和上尼羯磨而畜眾，分列。</td><td data-label="差異與限制">第121事六法包括共四波羅夷、身觸及八事示貪著相；不得把它改成巴利不飲酒、不非時食的六項清單。</td></tr><tr id="training-source-maha"><th scope="row" data-label="傳承">大眾部《摩訶僧祇律》</th><td data-label="原典與固定版本"><a href="https://cbetaonline.dila.edu.tw/zh/T22n1425_p0535a08" target="_blank" rel="noopener noreferrer">T22.535a07–535b24</a><br><span class="small">固定電子版 blob：<code>7ad27a9ea7b2e962f27712501d855f295a30d60b</code></span></td><td data-label="規範與程序">未授學戒與未滿學而授具分列波夜提；十法、眾、白與羯磨的成立條件分明；二歲應隨順學十八事。</td><td data-label="差異與限制">另述違犯重受學法、破五戒從犯日重新學起及學滿求聽羯磨，不能把十八事等同巴利六法。</td></tr><tr id="training-source-mula"><th scope="row" data-label="傳承">根本說一切有部《苾芻尼毘奈耶》</th><td data-label="原典與固定版本"><a href="https://cbetaonline.dila.edu.tw/zh/T23n1443_p1007b08" target="_blank" rel="noopener noreferrer">T23.1005a03–21、1006c12–20、1007b01–25（第116、119、120學處）</a><br><span class="small">固定電子版 blob：<code>e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9</code></span></td><td data-label="規範與程序">六法含獨行、獨渡、身觸、同宿、媒嫁及覆重罪的限制；六隨法另含金銀、剃毛、掘地、草木、未受食與曾觸食。</td><td data-label="差異與限制">未滿二歲學六法及六隨法授近圓與學法已滿不授近圓各有學處；釋罪回指尚待逐段追讀。</td></tr></tbody></table></div><p id="training-research-boundary">研究界線：六傳承均有授具前學戒相關規範；學期、實學內容、羯磨成立、授戒者罪責及現代效力不可混為一談。固定電子版指定段核讀非全律校勘，不裁定最初制定日期或現代受戒效力。</p><details><summary>無 JavaScript 自查</summary><p>學滿不等於已獲授具許可；十誦、僧祇、根有所列學法不可填成同一套巴利六法；五分及根有另有學滿不授具的規範，須保留各條件。</p></details><p><a href="./history-research.html#c11-017">研究命題 C11-017</a> · <a href="./history-research.html#e52">原典 E52</a></p></details>`;

export const ACT2_STATIONS = [
  // S08: Museum Archaeological Epigraphy Magnifier (Unobstructed + Optional Toggle Overlay + Full Buddha/Ashoka Narrative)
  `<section id="evidence" class="chapter theme-archive" data-station="8" tabindex="-1"><div class="container">
    <div class="kicker">第 08 關｜不用靠猜測 · 看摸得到、能測年代的古代實物</div>
    <h2>真正的古物會說什麼？</h2>
    <p class="story-lead">歷史學者之所以能確認佛教不只是現代人編出來的神話，關鍵就在印度尼泊爾一帶西元前 3 世紀的阿育王石碑，以及西元前後的大犍陀羅樺樹皮手稿——只是這些實物本身，也已經晚於佛陀本人數十年到數百年！</p>

    <div class="story-narrative">
      <h3>先讀懂這批古代實物與證據界線</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 歷史喬達摩的時代背景</h4>
          <p>現代史學大致認同前 5 世紀古印度曾有釋迦牟尼這位修行導師（部分學者推算入滅約前 405 年，仍無精確年份共識），活動在當時多種苦行、禪定、探討業報輪迴與解脫的「沙門運動」競爭環境中。換言之，輪迴、業力、出家與解脫等觀念並非由佛陀在思想真空中首次發明。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 四類阿育王石刻實物</h4>
          <p>統治約前 268–232 年的阿育王留下四類關鍵石刻：① 藍毘尼石柱（紀念佛陀誕生聖地）；② 拜拉特碑銘（推薦七段經法含羅睺羅教誡）；③ 鹿野苑／桑奇等防僧團分裂詔令；④ 尼迦利薩格爾石柱（擴建過去佛拘那含塔）。這證實孔雀王朝已支持佛教，但「國王有權力介入」不等於已證明他全面重寫或偽造過全部佛經！</p>
        </div>
        <div class="story-subbox">
          <h4>3. 兩千歲樺樹皮手稿的意義</h4>
          <p>目前可觸摸並測年的最古老佛教寫本，來自巴基斯坦與阿富汗一帶的大犍陀羅樺樹皮手稿（約前 1 世紀至 1 世紀以後，分藏大英圖書館與美國國會圖書館）。這顯示當時已展開跨區寫定，但同樣距離歷史佛陀四、五百年。</p>
        </div>
        <div class="story-subbox">
          <h4>4. 這批文物不能證明什麼？</h4>
          <p>石碑與寫本可以交叉核實地名、稱號與書寫時代，卻不能直接證明後世佛傳全部神奇對話（例如誕生走七步、菩薩樹下遇魔王等）是當場逐字實錄。文物照片均維持原色原字、不做美化塗改。</p>
        </div>
      </div>
    </div>

    <details class="story-more"><summary>四種阿育王碑銘各能證明什麼？</summary>
<div class="table-wrap"><table data-report-table="T07" role="table"><caption>四種阿育王碑銘的歷史證據與界線</caption><thead><tr><th scope="col">碑銘</th><th scope="col">可以確認的歷史事實與限制</th></tr></thead><tbody>
        <tr data-report-row="T07-R01"><th scope="row" data-label="碑銘">藍毘尼石柱</th><td data-label="可以確認的歷史事實與限制">王室支持佛教聖地與紀念活動；碑文記錄當時的誕生地認定，並非佛陀出生當年的紀錄。</td></tr>
        <tr data-report-row="T07-R02"><th scope="row" data-label="碑銘">拜拉特（Bhabra）碑銘</th><td data-label="可以確認的歷史事實與限制">國王推薦七項教導供僧俗學習；不等於可確知各推薦題名與現存經文逐字相同。</td></tr>
        <tr data-report-row="T07-R03"><th scope="row" data-label="碑銘">僧團分裂相關詔令</th><td data-label="可以確認的歷史事實與限制">王權曾介入僧團秩序與分裂問題；不能據此證明所有佛經均遭王權重寫。</td></tr>
        <tr data-report-row="T07-R04"><th scope="row" data-label="碑銘">尼迦利薩格爾石柱</th><td data-label="可以確認的歷史事實與限制">當時已存在過去佛拘那含佛的信仰及佛塔紀念活動。</td></tr>
      </tbody></table></div>
<p class="small"><a href="./history-research.html#ashoka-inscriptions">逐項核對館藏及轉寫來源</a></p></details>

    <div class="play">
      <span class="scene-label-tag">真實館藏圖版檢驗台｜無遮蓋原圖＋可點選行次放大＋一鍵切換轉寫提示</span>
      <div class="tab-row js-only" role="group" aria-label="選擇五張博物館真跡照片">
        <button type="button" data-artifact="lumbini" aria-pressed="true">1. 藍毘尼誕生石柱刻字</button>
        <button type="button" data-artifact="bhabra" aria-pressed="false">2. 拜拉特推薦七法石刻</button>
        <button type="button" data-artifact="nigali" aria-pressed="false">3. 尼迦利過去佛石柱</button>
        <button type="button" data-artifact="sarnath" aria-pressed="false">4. 鹿野苑防分裂詔令</button>
        <button type="button" data-artifact="gandhara" aria-pressed="false">5. 大英圖書館樺樹皮古經</button>
      </div>

      <div class="play-split">
        <div class="play-split-main">
          <div class="ep-top-meta" id="viewer-meta-banner">
            <span class="badge ok" id="viewer-obj-date">文物年代：約西元前 249 年（阿育王在位第 20 年）</span>
            <span class="badge" id="viewer-photo-date">影像日期與處理：1896 年考古照圖版（網頁等比例縮放，未修改石刻原文）</span>
          </div>

          <figure class="artifact-fig" style="margin-top:0">
            <div class="artifact-stage" id="viewer-stage" tabindex="0" aria-label="博物館真實照片縮放區">
              <img id="viewer-img" data-fallback src="assets/history/evidence/img01-rummindei-inscription.jpg" width="1000" height="662" loading="lazy" alt="1896年拍攝的藍毘尼阿育王石柱五行婆羅米文石刻近照">
              <div id="viewer-trace-layer" class="ep-overlay-trace" hidden>
                <span id="viewer-trace-pill" class="ep-overlay-pill">轉寫對照提示已開啟（點擊右側按鈕隨時關閉以看清原碑）</span>
              </div>
              <div class="img-fallback" id="viewer-fallback" hidden>
                <p><strong>照片暫時載入不到。</strong></p>
                <p>您仍可直接點選右側官方館藏連結查閱原典資料。</p>
              </div>
            </div>
            <figcaption>
              <p id="viewer-obs"><strong>目前檢視範圍：</strong>五行完整石刻全圖（從上往下數共有五排婆羅米文字；預設不蓋任何文字遮罩）。</p>
              <p id="viewer-limit" class="small">證據範圍：證實前 3 世紀已認定藍毘尼為釋迦牟尼誕生地並予減稅；未寫確切出生年份或走七步神話。</p>
            </figcaption>
          </figure>
        </div>

        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="控制原圖縮放與轉寫框層">
            <button type="button" id="viewer-fullview" aria-pressed="true">完整原圖（100%）</button>
            <button type="button" id="viewer-zoom-in">放大細節 ＋</button>
            <button type="button" id="viewer-zoom-out">縮小 −</button>
            <button type="button" id="viewer-pan-left">← 左移</button>
            <button type="button" id="viewer-pan-right">右移 →</button>
            <button type="button" id="viewer-toggle-overlay" aria-pressed="false">轉寫參考框：目前關閉</button>
          </div>
          <p id="viewer-zoom-status" class="small" role="status" aria-live="polite">目前縮放：100%（完整原圖）</p>

          <p class="small" style="margin:10px 0 4px"><strong>依 Hultzsch (1925) 等校勘定位點選已知行次放大（無法單字定位者僅供整版檢視）：</strong></p>
          <div id="viewer-hotspots" class="ep-hotspot-bar js-only" role="group" aria-label="點選已核對的碑文行次位置"></div>

          <div class="note" id="viewer-spot-detail" role="status" aria-live="polite">
            <strong id="viewer-spot-title">藍毘尼石柱五整行轉寫導覽</strong>
            <p id="viewer-spot-translit" class="small" style="margin:4px 0">依 Hultzsch (1925) *Inscriptions of Asoka* 轉寫核對：點選上方行次即可對焦對應位置。</p>
            <p id="viewer-spot-plain" style="margin:4px 0">第 2 行右側明確刻有「此處誕生了釋迦牟尼佛（hida budhe jāte sakyamunī ti）」。</p>
          </div>

          <p class="small" style="margin-top:8px">
            <a id="viewer-archive-link" class="button secondary" href="https://commons.wikimedia.org/wiki/File:Rummindei_Ashoka_inscription.jpg" target="_blank" rel="noopener noreferrer">前往原始公開館藏／圖版頁面 ↗</a>
          </p>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">真實歷史老照片</span>
        <h3>藍毘尼的石柱現場</h3>
        <img src="assets/history/evidence/img01-lumbini-pillar.jpg" width="800" height="961" loading="lazy" alt="1896年拍攝的藍毘尼石柱全景老照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">文物：約前 249 年石柱；照片：1896 年考古隊拍攝。證實孔雀王朝官方立柱紀念聖地，不證明後世神異傳說逐字為實。</p>
      </article>
      <article class="card-box">
        <span class="tag">真實古物寫本</span>
        <h3>大犍陀羅樺樹皮手稿（BL Or. 14915）</h3>
        <img src="assets/history/evidence/img02-gandhara-bl-or14915.jpg" width="1000" height="667" loading="lazy" alt="大英圖書館收藏的西元一世紀犍陀羅語樺樹皮古寫本殘片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">文物：約西元 1 世紀（大英圖書館 CC0）。美國國會圖書館亦藏 2018305008（因自動存取回傳 403 阻擋，請點 <a href="https://www.loc.gov/item/2018305008/" target="_blank" rel="noopener noreferrer">LOC 官方館藏頁面 ↗</a>）。</p>
      </article>
    </div>

    <details class="story-more"><summary>四件碑銘與兩件不同寫本：直接查閱證據</summary>
      <p>以下為2026-11-30讀回的校錄及館藏導讀，並非本次逐字核驗全部拓片、古代寫本或完整研究論文。</p>
      <ul><li><a href="https://theosislibrary.com/library/verified-ashoka-edicts-rummindei" target="_blank" rel="noopener noreferrer">藍毘尼 Rummindei，第1–5行，Hultzsch 1925 pp.164–165</a>：親訪、紀念與租稅待遇；不是出生當年紀錄。</li>
      <li><a href="https://theosislibrary.com/library/verified-ashoka-edicts-calcutta-bairat" target="_blank" rel="noopener noreferrer">拜拉特 Calcutta-Bairat，第4–8行，pp.172–174</a>：七題與僧俗研讀；羅睺羅題名跨第5–6行，不是現存經全文。</li>
      <li><a href="https://theosislibrary.com/library/verified-ashoka-edicts-nigali-sagar" target="_blank" rel="noopener noreferrer">尼迦利薩格爾，第1–4行</a>：灌頂後14年擴過去佛塔，後段殘損與校補；未證塔內舍利。</li>
      <li><a href="https://polyglotta.uio.no/index.php?page=fulltext&amp;vid=377&amp;view=fulltext" target="_blank" rel="noopener noreferrer">奧斯陸大學校錄：鹿野苑分裂詔令 D–H</a>：白衣與非僧居處之命令；不等於已執行，也非第三次結集會議紀錄。</li>
      <li><a href="https://www.loc.gov/resource/asian.2018305008/" target="_blank" rel="noopener noreferrer">美國國會圖書館 2018305008</a>：前1至後1世紀、多佛敘事、樺皮與佉盧文。館藏文字本次可讀，圖檔自動擷取未重驗。</li>
      <li><a href="https://doi.org/10.30722/JGBT.2020.001" target="_blank" rel="noopener noreferrer">雪梨大學 RS 22，text 2，r.8–30</a>：約140 CE 的無我相經；館藏導讀列出 SN 22.59、SA 34 等平行本，重建題名非原卷標題，出土地未確定。不是 LOC 多佛卷。</li>
      <li><a href="https://stefanbaums.com/publications/baums_2022_2.pdf" target="_blank" rel="noopener noreferrer">Stefan Baums（2022）公開全文，pp.1–2</a>：約150卷樺皮，另約150片小貝葉殘片；兩者不是300部完整佛經，也不是2026年完整清冊。近代取得寫本多數缺乏可靠發掘脈絡。</li></ul>
      <details class="story-more" id="s08-manuscript-genres"><summary>修復三張寫本展牌：一片、一卷、一部經</summary><p>館員收到三張標錯的展牌。先想想每張牌哪裡超出證據，再展開核對理由。以下是依 Baums 2022 pp.5–8 設計的現代查證練習，不是古代事件。</p>
      <details><summary>展牌甲：「150卷＋150片＝300部完整經典」</summary><p>修正：分開卷軸與殘片，不能換算完整經典數量。</p></details>
      <details><summary>展牌乙：「早期寫本只有原始經藏」</summary><p>修正：Split 般若與 Bajaur 大乘材料、經文註釋及論書亦見於寫本群；存在與成書年代是兩個問題。</p></details>
      <details><summary>展牌丙：「《眾集經》所有傳本排列完全一致」</summary><p>修正：犍陀羅註釋所引根本文本編排近漢譯長阿含，與巴利、梵文傳本有差異。這是研究者的比較結果，本站未逐字校完整卷。</p></details>
      <p><a href="./history-research.html#c08-008">研究命題 C08-008</a> · <a href="./history-research.html#e59">研究全文定位 E59</a></p></details>
      <p><a href="./history-research.html#ashoka-inscriptions">碑銘證據與限制</a> · <a href="./history-research.html#gandhara-manuscripts">寫本研究與來源</a></p></details>

    <div role="region" class="r83-workbench" aria-labelledby="s08-title-heading">
      <h3 id="s08-title-heading">碑銘題名查證室：七項推薦，不是七份佛世錄音</h3>
      <p>先找題名，再比對候選經文；區分可定位、較有根據的候選與仍有爭議的對應。以下轉寫按 Hultzsch 1925，pp.172–174 的公開轉錄；本次未親驗紙本全部刻字。</p>
      <details class="story-more"><summary>七項碑銘題名及候選經文（完整查閱）</summary><div class="table-wrap"><table id="s08-title-source-table"><caption>碑銘第4–6行：題名與現存佛典的對應限制</caption><thead><tr><th>碑文題名／行次</th><th>候選經文及界線</th></tr></thead><tbody>
        <tr data-s08-title-strength="disputed"><th scope="row">Vinaya-samukase（第4行）</th><td><span data-s08-title-summary>教法中最受推崇者；初轉法輪、迅速經等辨識假說並存，未證哪一部就是碑銘所指。</span> <a href="https://suttacentral.net/sn56.11" target="_blank" rel="noopener noreferrer">初轉法輪（候選）</a> · <a href="https://suttacentral.net/snp4.14" target="_blank" rel="noopener noreferrer">《經集》4.14 迅速經（候選）</a></td></tr>
        <tr data-s08-title-strength="candidate"><th scope="row">Aliya-vasāṇi（第5行）</th><td><span data-s08-title-summary>AN 4.28 為衣、食、住知足及樂修樂斷的聖種；AN 10.19、DN 33 則列十種聖者住處。題名相近不排除後者，不能鎖定唯一經文。</span> <a href="https://suttacentral.net/an4.28" target="_blank" rel="noopener noreferrer">AN 4.28 聖種</a> · <a href="https://suttacentral.net/an10.19" target="_blank" rel="noopener noreferrer">AN 10.19 聖者住處</a> · <a href="https://suttacentral.net/dn33" target="_blank" rel="noopener noreferrer">DN 33</a></td></tr>
        <tr data-s08-title-strength="candidate"><th scope="row">Anāgata-bhayāni（第5行）</th><td><span data-s08-title-summary>AN 5.77–80 各有不同的未來危難清單；題名相符，仍不能確定碑銘指其中一篇或四篇全部。</span> <a href="https://suttacentral.net/an5.77" target="_blank" rel="noopener noreferrer">AN 5.77</a> · <a href="https://suttacentral.net/an5.78" target="_blank" rel="noopener noreferrer">AN 5.78</a> · <a href="https://suttacentral.net/an5.79" target="_blank" rel="noopener noreferrer">AN 5.79</a> · <a href="https://suttacentral.net/an5.80" target="_blank" rel="noopener noreferrer">AN 5.80</a></td></tr>
        <tr data-s08-title-strength="candidate"><th scope="row">Muni-gāthā（第5行）</th><td><span data-s08-title-summary>《經集》1.12 牟尼經包含節制、獨處等牟尼偈；屬常見候選，不證全部偈句當時已定型。</span> <a href="https://suttacentral.net/snp1.12" target="_blank" rel="noopener noreferrer">《經集》1.12</a></td></tr>
        <tr data-s08-title-strength="disputed"><th scope="row">Moneya-sūte（第5行）</th><td><span data-s08-title-summary>《經集》3.11 後段有 moneyya 牟尼行問答；前段阿私陀敘事不等同該教誡，尚有其他辨識假說。</span> <a href="https://suttacentral.net/snp3.11" target="_blank" rel="noopener noreferrer">《經集》3.11</a></td></tr>
        <tr data-s08-title-strength="disputed"><th scope="row">Upatisa-pasine（第5行）</th><td><span data-s08-title-summary>優波底沙（舍利弗）之問；《經集》4.16 確有舍利弗問答，但無法證明唯一對應。</span> <a href="https://suttacentral.net/snp4.16" target="_blank" rel="noopener noreferrer">《經集》4.16</a></td></tr>
        <tr data-s08-title-strength="candidate"><th scope="row">Lāghulo- / vāde musā-vādaṁ adhigichya（第5–6行）</th><td><span data-s08-title-summary>羅睺羅妄語教誡；MN 61／MA 14 主題相合，不證水盆、大象或每一字均已定型。</span> <a href="https://suttacentral.net/mn61" target="_blank" rel="noopener noreferrer">MN 61</a> · <a href="https://suttacentral.net/ma14" target="_blank" rel="noopener noreferrer">MA 14</a></td></tr>
      </tbody></table></div></details>
      <p class="small">轉寫與研究入口：<a href="https://archive.org/details/InscriptionsOfAsoka.NewEditionByE.Hultzsch/page/n349/mode/2up" target="_blank" rel="noopener noreferrer">Hultzsch 原出版圖版與校本</a> · <a href="https://theosislibrary.com/library/verified-ashoka-edicts-calcutta-bairat" target="_blank" rel="noopener noreferrer">公開轉錄（第4–8行）</a> · <a href="https://find.dhamma.gift/accesstoinsight.org/lib/authors/thanissaro/asoka.html" target="_blank" rel="noopener noreferrer">Thanissaro 1993 候選辨識</a>。</p>
      <div class="js-only">
        <p>從七項任選題名，判斷對應強度；基本任務需正確查證至少一項較有根據的候選、一項有爭議的題名。 本關分類是閱讀練習的相對證據判斷，不是學界一致排名；較強候選也可能有其他辨識假說。</p>
        <label for="s08-title-case">碑銘題名</label>
        <select id="s08-title-case"><option value="0">Vinaya-samukase（第4行）</option><option value="1">Aliya-vasāṇi（第5行）</option><option value="2">Anāgata-bhayāni（第5行）</option><option value="3">Muni-gāthā（第5行）</option><option value="4">Moneya-sūte（第5行）</option><option value="5">Upatisa-pasine（第5行）</option><option value="6">Lāghulo- / vāde musā-vādaṁ adhigichya（第5–6行）</option></select>
        <p id="s08-title-evidence" class="note"></p>
        <p id="s08-title-links" class="small" aria-label="所選題名的經文來源"></p>
        <p class="small"><a href="./history-research.html#src-early-ch04">看研究清冊、固定文本版本及核證界線 →</a></p>
        <label for="s08-title-verdict">你的判斷</label>
        <select id="s08-title-verdict"><option value="">請選擇</option><option value="candidate">有相對較強的候選，但非唯一逐字原文</option><option value="disputed">對應仍有爭議，須保留未知</option><option value="exact">已證明唯一對應且全文逐字相同</option></select>
        <button type="button" id="s08-title-check">查核題名判斷</button><p class="result" id="s08-title-feedback" role="status"></p>
        <p class="small" id="s08-title-progress" role="status">正確查核題名：0／7</p>
        <div id="s08-judgments" hidden><h4>修正雙文物展牌</h4><p>根據比較桌 A、B 的紀錄，為兩件不同文物各選一則可支持的展牌。</p><div id="s08-pair-fields" class="r83-snapshot-grid"></div><button type="button" id="s08-finish">送出雙文物與題名查證</button><p id="s08-pair-feedback" class="result" role="status"></p></div>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Hultzsch (1925) *CII Vol. I*、BL Or. 14915 / LOC 2018305008。</p>
      <a class="button secondary" href="./history-research.html#ashoka-inscriptions">看四座石刻＋古寫本完整研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 8 關導覽"><p class="small">位置：第 08／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#truth">← 上一站</a><a class="button" href="#transmission">下一站：口耳相傳與十一項變化力 →</a></div></nav>
  </div></section>`,

  // S09: Oral Transmission Relay Lab + All 11 Factors + 6-Step Scripture Formation
  `<section id="transmission" class="chapter theme-storybook" data-station="9" tabindex="-1"><div class="container">
    <div class="kicker">第 09 關｜佛陀死後數百年斷層 · 集體口傳既守住骨架也悄悄改寫</div>
    <h2>一句話傳過幾代會怎樣？</h2>
    <p class="story-lead">從歷史佛陀到目前可見的樺樹皮手稿相隔數百年，這段期間既沒錄音機也很長一段時間欠缺普遍寫本。僧團靠「集體背誦、定型句、定期對詞」守住了思想大綱，但也無可避免地在長河裡經歷增補與改寫！</p>

    <div class="story-narrative">
      <h3>先讀懂「經典可能的形成六步驟」與影響真偽的十一項歷史力量</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>經典形成六步驟（對應原始報告第4章）</h4>
          <p>① 佛陀或早期弟子的教導 → ② 弟子記憶整理成便於背誦的重複句型 → ③ 不同地區僧團各自口傳並增補細節 → ④ 因應教義爭議或生活需要重新編輯 → ⑤ 寫上樺樹皮/貝葉、翻譯與註解混入正文 → ⑥ 形成今日各自保存的不同宗派藏經。</p>
        </div>
        <div class="story-subbox">
          <h4>口傳研究證實什麼？（Allon 2022 &amp; 臺灣研究）</h4>
          <p>Mark Allon (2022, PMC8789374) 比對多語早期版本後確認：僧團雖具高度保守性，經文確實經歷過增刪與固定公式套語調整（巴利部分經文甚至編輯痕跡最整齊！）。字面整齊不代表未經編輯 <a class="src" href="./history-research.html#oral-transmission">見研究專區</a>。</p>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代教學模擬實驗｜同一個起點句子比較四種傳遞機制（非古代失真實驗數據）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s09-village-circle.webp" width="1200" height="675" loading="lazy" style="max-height:210px" alt="大榕樹林下五位僧侶與村民圍坐草蓆一起誦念核對經典（現代繪本原創插畫）">
            <div class="stage-top-bar">
              <span class="badge ok" id="s09-mode-pill">模式一｜一個人悄悄傳話（第 1／5 人）</span>
              <span class="badge" id="s09-diff-badge">與原句比較：尚無變異</span>
            </div>
            <div class="relay-chain js-only" role="group" aria-label="點擊五位傳話者查看當下記憶">
              <button type="button" class="relay-person is-current" data-ridx="0" aria-pressed="true"><span class="relay-avatar">1</span><strong>起點第1人</strong><span class="relay-link-badge" id="s09-st-0">剛講完原句</span></button>
              <button type="button" class="relay-person" data-ridx="1" aria-pressed="false"><span class="relay-avatar">2</span><strong>第2人</strong><span class="relay-link-badge" id="s09-st-1">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="2" aria-pressed="false"><span class="relay-avatar">3</span><strong>第3人</strong><span class="relay-link-badge" id="s09-st-2">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="3" aria-pressed="false"><span class="relay-avatar">4</span><strong>第4人</strong><span class="relay-link-badge" id="s09-st-3">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="4" aria-pressed="false"><span class="relay-avatar">5</span><strong>終點第5人</strong><span class="relay-link-badge" id="s09-st-4">還沒輪到</span></button>
            </div>
          </div>

          <div class="note" style="margin-top:8px">
            <p class="small" style="margin:0 0 4px"><strong>統一示範原句：</strong>「先想想，這件事會不會傷害別人。」</p>
            <p id="s09-heard-sentence" style="font-size:1.05em;font-weight:750;margin:4px 0" role="status" aria-live="polite">第 1 人目前記得：先想想，這件事會不會傷害別人。</p>
            <p id="s09-diff-view" class="small" style="margin:4px 0"><strong>詞句變化比較：</strong>完全吻合原句。</p>
            <p id="s09-step-note" class="small" style="margin:4px 0 0">點擊右方「傳給下一個人」，試過耳語與集體合誦（注意：合誦也能共同保留整齊的修訂變體，不會永遠 100% 機械不動！）。</p>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換四種傳遞機制模式">
            <button type="button" data-txmode="whisper" aria-pressed="true">1. 一個人悄悄傳</button>
            <button type="button" data-txmode="chorus" aria-pressed="false">2. 一群人一起合誦對詞</button>
            <button type="button" data-txmode="translate" aria-pressed="false">3. 換語言翻譯</button>
            <button type="button" data-txmode="expand" aria-pressed="false">4. 集體整理漸增套語</button>
          </div>

          <div class="controls js-only" style="margin-top:10px">
            <button type="button" class="button" id="s09-next-person">傳給下一個人 →</button>
            <button type="button" id="s09-prev-person">← 退回上一位</button>
            <button type="button" id="s09-compare-btn" aria-pressed="false">並排比較四種終點</button>
            <button type="button" id="s09-reset">重新開始</button>
          </div>

          <div id="s09-compare-box" class="drawer-bank" hidden style="margin-top:10px">
            <div class="drawer-box"><strong>1. 耳語終點</strong><p class="small">「聽說照自己覺得好的做就好，別找人麻煩。」（原反思條件脫落）</p></div>
            <div class="drawer-box is-active"><strong>2. 集體合誦終點</strong><p class="small">守住「會不會傷害別人」骨架，但合誦群體也可能共同定型加入新副詞。</p></div>
            <div class="drawer-box"><strong>3. 跨語翻譯終點</strong><p class="small">概念被借入新語言詞彙重新解讀。</p></div>
            <div class="drawer-box"><strong>4. 公式擴寫終點</strong><p class="small">變成「身業、口業、意業三不害…」整齊排比條目。</p></div>
          </div>

          <div id="s09-desk" class="note js-only" hidden>
            <h3>文獻修復桌｜保留兩個見證本</h3>
            <p>兩條傳話路線已查看。現在親自修復耳語第 3 站的殘句，再處理集體保存的不同讀法。</p>
            <div class="drawer-box">
              <h4>甲本：缺少反思條件的殘句</h4>
              <p class="small">殘句：「不要傷害別人。」請回看兩條路線的共同起點，選一段文字放回去。</p>
              <div class="controls" role="group" aria-label="選取片段修復甲本">
                <button type="button" data-s09-fragment="command" aria-pressed="false">不要</button>
                <button type="button" data-s09-fragment="reflection" aria-pressed="false">先想想，這件事會不會</button>
                <button type="button" data-s09-fragment="permission" aria-pressed="false">只要自己喜歡就可以</button>
              </div>
              <p id="s09-assembled" role="status" aria-live="polite">甲本修復稿：不要傷害別人。</p>
            </div>
            <div class="drawer-box">
              <h4>乙本：假設另一群人共同保存的異文</h4>
              <p>先想想，這件事會不會故意傷害別人。</p>
              <p class="small">多了「故意」兩字；集體一致仍可能保存不同內容。</p>
              <div class="controls" role="group" aria-label="選擇兩個見證本的保存方式">
                <button type="button" data-s09-archive="overwrite" aria-pressed="false">用乙本覆蓋甲本</button>
                <button type="button" data-s09-archive="separate" aria-pressed="false">分開保存甲、乙本</button>
              </div>
              <p id="s09-archive-out" role="status" aria-live="polite">尚未決定如何保存兩本。</p>
            </div>
            <button type="button" class="button" id="s09-submit">檢查修復及保存結果</button>
            <p id="s09-desk-status" class="result" role="status" aria-live="polite">請先修復殘句，再決定如何保存異文。</p>
            <p class="small">以上是假設見證本，不是古經的實際版本。MN 61／中阿含 14 本來就共同保存反省身口意等內容，不能因本遊戲從短句擴寫就推論它們較晚。<a href="./history-research.html#rahula-reflection">查閱羅睺羅教誡研究與實際異文</a>。</p>
          </div>

          <p id="s09-out" class="result" role="status" aria-live="polite">按「傳給下一個人」觀察同一句話在五個人手上如何變形或定型！</p>
        </div>
      </div>
    </div>

    <details class="story-more" open>
      <summary>完整十一項「影響佛教傳承真實性的歷史力量」一覽（對應原始報告第一章）</summary>
      <div class="table-wrap"><table role="table"><caption>讓後人看到今天文獻面貌的十一股實際原因</caption><thead><tr><th>影響原因</th><th>歷史過程中常出現的變化</th></tr></thead><tbody>
        <tr><th data-label="1">1. 長期口耳相傳</th><td data-label="變化">遺漏、記憶偏差，或以固定模板反覆擴寫。</td></tr>
        <tr><th data-label="2">2. 語言與文字轉換</th><td data-label="變化">古印度俗語轉為梵文、漢文、藏文時，原有概念常被重新解釋。</td></tr>
        <tr><th data-label="3">3. 宗派競爭</th><td data-label="變化">各派各自增補支持自身立場的教義；消失派別常只剩對手留下的負面批評。</td></tr>
        <tr><th data-label="4">4. 政治權力介入</th><td data-label="變化">政權選擇性印行、保護、統合或禁止部分典籍。</td></tr>
        <tr><th data-label="5">5. 戰爭與宗教迫害</th><td data-label="變化">大型寺院、藏書閣與僧人傳承在戰亂中消失。</td></tr>
        <tr><th data-label="6">6. 經濟與生存需求</th><td data-label="變化">祈福、消災、超度與喪葬禮俗因應社會需要而增加。</td></tr>
        <tr><th data-label="7">7. 地方文化融合</th><td data-label="變化">吸收當地神祇、祖先追思、家族價值觀與既有信仰。</td></tr>
        <tr><th data-label="8">8. 性別與社會階級</th><td data-label="變化">女眾受戒規則及特定區域的種姓門檻反映當時社會結構。</td></tr>
        <tr><th data-label="9">9. 祖師權威與正統競爭</th><td data-label="變化">建構祖師世系譜係，追溯神聖傳承來源以證成合法性。</td></tr>
        <tr><th data-label="10">10. 後世抄寫與編輯</th><td data-label="變化">旁註不小心抄進正文，不同時代抄本整併成更長版本。</td></tr>
        <tr><th data-label="11">11. 殖民與現代化</th><td data-label="變化">近一兩百年被重新詮釋為純理性哲學、科學或心理減壓課程。</td></tr>
      </tbody></table></div>
    </details>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Mark Allon (2022, PMC8789374)、Alexander Wynne (2004)、越建東／溫宗堃巴漢定型句比較研究。</p>
      <a class="button secondary" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8789374/" target="_blank" rel="noopener noreferrer">開讀 Allon (2022) PMC 全文 ↗</a>
      <a class="button secondary" href="./history-research.html#oral-transmission">進研究詳頁對讀 →</a>
    </div>

    <nav class="station-nav" aria-label="第 9 關導覽"><p class="small">位置：第 09／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#evidence">← 上一站</a><a class="button" href="#history">下一站：兩千五百年的亞洲探索之旅 →</a></div></nav>
  </div></section>`,

  // S10: Event-Driven Dark Natural Earth Map + Full 12-Period Narrative Timeline + Councils + Historical Buddha Tables
  `<section id="history" class="chapter theme-atlas" data-station="10" tabindex="-1"><div class="container">
    <div class="kicker">第 10 關｜現代研究十二時期時間軸 × 四次結集 × 佛陀生平證據評估</div>
    <h2>兩千多年不是一條直線</h2>
    <p class="story-lead">不同地區並不是像接力賽那樣排成單一條線！在這個時間地圖工作台，你可以順著 12 個學術研究時期前後滑動、直接點地名卡片看當地史料；不畫沒有證據的假連線。</p>

    <div class="play">
      <span class="scene-label-tag">Natural Earth 1:50m 現代地理底圖（非古代疆界）× 深色高對比事件標點</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage" data-map-stage="s10">
            <div class="map-zoom-controls js-only" role="group" aria-label="地圖視窗內縮放與視野控制">
              <div class="map-zoom-group">
                <button type="button" class="map-zoom-btn" data-mapzoom="s10:1" aria-pressed="true">1× 全區</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s10:1.5" aria-pressed="false">1.5× 放大</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s10:2" aria-pressed="false">2× 近距檢視</button>
                <button type="button" class="map-zoom-btn" data-mappan-reset="s10">重設視野</button>
              </div>
              <button type="button" id="s10-labels-toggle" class="map-zoom-btn" aria-pressed="false">顯示圖面全部地名</button>
            </div>
            <div class="map-viewport-wrap">
              <div class="map-viewport">
                <svg id="s10-atlas-svg" viewBox="0 0 800 500" data-base-vb="0 0 800 500" role="img" aria-labelledby="s10-map-t s10-map-d">
                  <title id="s10-map-t">佛教兩千五百年事件驅動亞洲真實地圖</title>
                  <desc id="s10-map-d">高對比深色亞洲地圖，呈現十二個時代有文獻實物依據的地點與方向，同時代無直接聯繫區域互不連線。</desc>
                  <rect class="atlas-sea" width="800" height="500" rx="12"/>
                  <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                  <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>

                  <g id="s10-dynamic-routes" pointer-events="none"></g>

                  <g>
                    <g class="map-pin" id="pin-lumbini" data-pin="lumbini" tabindex="0"><circle cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="6"/><text class="map-label" x="${p.lumbini[0]-10}" y="${p.lumbini[1]-9}" text-anchor="end">藍毘尼</text></g>
                    <g class="map-pin" id="pin-magadha" data-pin="magadha" tabindex="0"><circle cx="${p.magadha[0]}" cy="${p.magadha[1]}" r="6"/><text class="map-label" x="${p.magadha[0]+10}" y="${p.magadha[1]+16}">摩揭陀／那爛陀</text></g>
                    <g class="map-pin" id="pin-gandhara" data-pin="gandhara" tabindex="0"><circle cx="${p.gandhara[0]}" cy="${p.gandhara[1]}" r="6"/><text class="map-label" x="${p.gandhara[0]+10}" y="${p.gandhara[1]+5}">大犍陀羅</text></g>
                    <g class="map-pin" id="pin-anuradhapura" data-pin="anuradhapura" tabindex="0"><circle cx="${p.anuradhapura[0]}" cy="${p.anuradhapura[1]}" r="6"/><text class="map-label" x="${p.anuradhapura[0]+10}" y="${p.anuradhapura[1]+5}">斯里蘭卡</text></g>
                    <g class="map-pin" id="pin-bhutan" data-pin="bhutan" tabindex="0"><circle cx="${p.bhutan[0]}" cy="${p.bhutan[1]}" r="6"/><text class="map-label" x="${p.bhutan[0]-10}" y="${p.bhutan[1]+15}" text-anchor="end">不丹</text></g>
                    <g class="map-pin" id="pin-samye" data-pin="samye" tabindex="0"><circle cx="${p.samye[0]}" cy="${p.samye[1]}" r="6"/><text class="map-label" x="${p.samye[0]+10}" y="${p.samye[1]-5}">桑耶寺</text></g>
                    <g class="map-pin" id="pin-dunhuang" data-pin="dunhuang" tabindex="0"><circle cx="${p.dunhuang[0]}" cy="${p.dunhuang[1]}" r="6"/><text class="map-label" x="${p.dunhuang[0]+10}" y="${p.dunhuang[1]+5}">敦煌</text></g>
                    <g class="map-pin" id="pin-mandalay" data-pin="mandalay" tabindex="0"><circle cx="${p.mandalay[0]}" cy="${p.mandalay[1]}" r="6"/><text class="map-label" x="${p.mandalay[0]+10}" y="${p.mandalay[1]+5}">曼德勒</text></g>
                    <g class="map-pin" id="pin-ayutthaya" data-pin="ayutthaya" tabindex="0"><circle cx="${p.ayutthaya[0]}" cy="${p.ayutthaya[1]}" r="6"/><text class="map-label" x="${p.ayutthaya[0]+10}" y="${p.ayutthaya[1]+5}">阿瑜陀耶</text></g>
                    <g class="map-pin" id="pin-changan" data-pin="changan" tabindex="0"><circle cx="${p.changan[0]}" cy="${p.changan[1]}" r="6"/><text class="map-label" x="${p.changan[0]-10}" y="${p.changan[1]-9}" text-anchor="end">長安</text></g>
                    <g class="map-pin" id="pin-nanjing" data-pin="nanjing" tabindex="0"><circle cx="${p.nanjing[0]}" cy="${p.nanjing[1]}" r="6"/><text class="map-label" x="${p.nanjing[0]+10}" y="${p.nanjing[1]-5}">南京</text></g>
                    <g class="map-pin" id="pin-taipei" data-pin="taipei" tabindex="0"><circle cx="${p.taipei[0]}" cy="${p.taipei[1]}" r="6"/><text class="map-label" x="${p.taipei[0]+10}" y="${p.taipei[1]+5}">臺灣</text></g>
                    <g class="map-pin" id="pin-kyoto" data-pin="kyoto" tabindex="0"><circle cx="${p.kyoto[0]}" cy="${p.kyoto[1]}" r="6"/><text class="map-label" x="${p.kyoto[0]-10}" y="${p.kyoto[1]-6}" text-anchor="end">京都</text></g>
                  </g>

                  <circle id="s10-map-ring" pointer-events="none" cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="22" fill="#F0C779" fill-opacity="0.22" stroke="#F0C779" stroke-width="2.5" stroke-dasharray="4 3"/>
                  <circle id="s10-map-dot" pointer-events="none" cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="10.5" fill="#F0C779" stroke="#101820" stroke-width="2.5"/>
                  <circle id="s10-map-dot2" pointer-events="none" cx="${p.magadha[0]}" cy="${p.magadha[1]}" r="8.5" fill="#A5E0C7" stroke="#101820" stroke-width="2" opacity="1"/>
                </svg>
              </div>
            </div>
            <div class="map-active-readout" id="s10-active-readout" role="status" aria-live="polite">
              <strong>目前地圖焦點：</strong>藍毘尼 × 摩揭陀｜現代海岸線底圖（非古代疆界），無直證者不連線；可於上方點「1.5×／2× 放大」或直接點擊下方地點清單。
            </div>
            <div class="stage-overlay-row">
              <span class="badge ok" id="s10-time">西元前 600–400 年（第 1／12 期）</span>
              <button type="button" id="s10-autoplay" class="js-only" aria-pressed="false">▶ 沿時間軸播放</button>
            </div>
            <div class="map-place-grid js-only" aria-label="快速選點瀏覽各地事件檔案（手機高對比清晰字級）">
              <button type="button" class="map-place-chip" data-pin="lumbini"><strong>藍毘尼／尼泊爾</strong><small>前5c活動・前249石柱</small></button>
              <button type="button" class="map-place-chip" data-pin="magadha"><strong>摩揭陀／那爛陀</strong><small>前5c集聚 vs 後期大寺</small></button>
              <button type="button" class="map-place-chip" data-pin="gandhara"><strong>大犍陀羅</strong><small>1c樺樹皮與般若殘卷</small></button>
              <button type="button" class="map-place-chip" data-pin="anuradhapura"><strong>斯里蘭卡</strong><small>三寺競爭・12c統合・1753</small></button>
              <button type="button" class="map-place-chip" data-pin="nanjing"><strong>建康（南京）</strong><small>五世紀尼眾抵達與重受</small></button>
              <button type="button" class="map-place-chip" data-pin="changan"><strong>長安・敦煌</strong><small>4–10c譯經・寫本封存</small></button>
              <button type="button" class="map-place-chip" data-pin="samye"><strong>桑耶寺・不丹</strong><small>779王室建寺・2025授戒</small></button>
              <button type="button" class="map-place-chip" data-pin="kyoto"><strong>京都・臺灣</strong><small>1872解除刑罰・當代人間佛教</small></button>
            </div>
          </div>
        </div>

        <div class="play-split-side">
          <label class="js-only" for="s10-slider"><b>拉動十二時期時間軸（各地不同步發展）：</b></label>
          <input class="js-only" id="s10-slider" type="range" min="0" max="11" value="0">
          <div class="controls js-only">
            <button type="button" id="s10-prev">← 上一時期</button>
            <button type="button" id="s10-next">下一時期 →</button>
          </div>
          <div class="tab-row js-only" role="group" aria-label="直接跳到關鍵時期">
            <button type="button" data-era="0" aria-pressed="true">1. 前600–400 佛陀時代</button>
            <button type="button" data-era="2" aria-pressed="false">3. 阿育王石刻</button>
            <button type="button" data-era="4" aria-pressed="false">5. 犍陀羅與大乘現身</button>
            <button type="button" data-era="8" aria-pressed="false">9. 北印衰退 vs 錫蘭重整</button>
            <button type="button" data-era="11" aria-pressed="false">12. 現代全球與臺灣</button>
          </div>
          <div class="result" role="status" aria-live="polite">
            <strong id="s10-title"></strong>
            <p id="s10-info" style="margin:6px 0"></p>
            <p id="s10-meta-line" class="small" style="margin:6px 0 0"></p>
          </div>
          <div id="s10-pin-card" class="note" style="margin-top:10px" role="status" aria-live="polite">
            <strong>📍 地點檔案卡片（點上方按鈕或地圖圓點同步切換）</strong>
            <p id="s10-pin-body" class="small" style="margin:4px 0 0">摩揭陀（前 5 世紀沙門活動區）與同省的那爛陀大寺（西元 5–12 世紀磚造大學）相隔將近一千年，必須嚴格區分年代。</p>
            <p style="margin:6px 0 0"><a id="s10-pin-link" href="./history-research.html#chronology">查看歷史佛陀年代與十二時期研究 →</a></p>
          </div>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      <h3>十二個時期完整時間軸＋歷史佛陀＆四次結集核查（不用操作地圖也能通讀）</h3>
      <details class="story-more"><summary>原典查證桌：結集故事、碑銘與地圖路線不是同一種證據</summary>
      <p>巴利律<a href="https://suttacentral.net/pli-tv-kd21" target="_blank" rel="noopener noreferrer"> Kd21（1.4、1.7、1.8）</a>記王舍城五百人誦法與律、優波離問律、阿難問法；<a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">《四分律》T1428 卷54，T22.968a02–14</a>亦記大迦葉問優波離戒律起因。這是不同律藏的傳統記載，不是現場逐字紀錄；不能證明今日三藏一次成書。</p>
      <p><a href="https://suttacentral.net/pli-tv-kd22" target="_blank" rel="noopener noreferrer">巴利律 Kd22:1.1</a>記佛滅百年後毘舍離十事爭議。Prebish（1974，<a href="https://dlbs.liberal.ntu.edu.tw/search/search_detail.jsp?seq=270599" target="_blank" rel="noopener noreferrer">臺大佛學資料庫摘要</a>）對第一次結集持懷疑態度，提出毘舍離後另一次會議與分裂的假說；本輪未讀期刊全文，不當作定論。</p>
      <p><a href="https://polyglotta.uio.no/index.php?page=fulltext&amp;vid=377&amp;view=fulltext" target="_blank" rel="noopener noreferrer">鹿野苑詔令 D–H</a>有王權處置破僧的文字，但不記第三次結集議程，亦沒有到斯里蘭卡的精確使團航線。地圖只標示兩地各自的證據，不畫成已證實的直線傳承。<a href="./history-research.html#c10-003">完整研究限制 →</a></p></details>
      <div class="table-wrap"><table data-report-table="T03" role="table"><caption>佛教歷史十二個學術約略時期與史料基礎（對應原始報告第2章）</caption><thead><tr><th>時期</th><th>主要歷史與文化發展（不同地區並不同步）</th><th>史料評估</th></tr></thead><tbody>
        <tr data-report-row="T03-R01"><th data-label="1">前 600–400 年</th><td data-label="發展">古印度沙門修行運動興起，歷史喬達摩活動於北印度與尼泊爾南麓一帶</td><td data-label="評估">存在性高；個人精確年代與神異細節欠直接同時代證據</td></tr>
        <tr data-report-row="T03-R02"><th data-label="2">前 400–300 年</th><td data-label="發展">佛滅後約一個半世紀史料斷層；僧團口傳、戒律爭議與早期分化</td><td data-label="評估">中（依後代結集記憶，各律藏互見差異）</td></tr>
        <tr data-report-row="T03-R03"><th data-label="3">前 268–232 年左右</th><td data-label="發展">孔雀王朝阿育王統治，留下真實石刻詔令與聖地紀念石柱</td><td data-label="評估">極高（實體石刻可交叉核對）</td></tr>
        <tr data-report-row="T03-R04"><th data-label="4">前 300–100 年</th><td data-label="發展">各印度部派分化發展並傳入斯里蘭卡，各自背誦整理經律</td><td data-label="評估">高（但譜系時間各史書矛盾）</td></tr>
        <tr data-report-row="T03-R05"><th data-label="5">前 100–西元 200 年</th><td data-label="發展">現存最早樺樹皮寫本（大犍陀羅）、早期大乘般若手稿出現</td><td data-label="評估">高（手稿實物與碳十四測年）</td></tr>
        <tr data-report-row="T03-R06"><th data-label="6">100–500 年</th><td data-label="發展">般若、中觀、瑜伽行派與如來藏等系統哲學發展，巴利註釋家覺音活躍</td><td data-label="評估">高（大量可追溯譯本與論典）</td></tr>
        <tr data-report-row="T03-R07"><th data-label="7">100–600 年</th><td data-label="發展">佛教廣泛進入漢地、中亞、朝鮮與日本；429/433 斯里蘭卡比丘尼赴南京授戒</td><td data-label="評估">高（翻譯紀年與史籍互證）</td></tr>
        <tr data-report-row="T03-R08"><th data-label="8">500–1000 年</th><td data-label="發展">印度密教成熟、約779桑耶寺立碑、漢地禪淨天台各宗成形、宋《開寶藏》刊行</td><td data-label="評估">高（史冊、碑銘與敦煌封存寫本）</td></tr>
        <tr data-report-row="T03-R09"><th data-label="9">1000–1300 年</th><td data-label="發展">北印那爛陀等大寺逐步衰退；斯里蘭卡 12 世紀統合僧團；日本鎌倉新佛教與親鸞成家先例</td><td data-label="評估">高（提醒：同時段各區並非單線相連！）</td></tr>
        <tr data-report-row="T03-R10"><th data-label="10">1200–1600 年</th><td data-label="發展">上座部逐步確立東南亞主流；西藏多派與 15c 格魯形成</td><td data-label="評估">高</td></tr>
        <tr data-report-row="T03-R11"><th data-label="11">1600–1900 年</th><td data-label="發展">江戶寺請制、1753 泰錫跨海傳戒、1868/1872 日本新政、1860–68 緬甸 729 碑、殖民現代主義興起</td><td data-label="評估">極高（大量公文書與近現代檔案）</td></tr>
        <tr data-report-row="T03-R12"><th data-label="12">1900 年至今</th><td data-label="發展">人間佛教（太虛・印順）、全球正念運動、1998/2022/2025 比丘尼跨傳承授戒與臺灣多元佛教</td><td data-label="評估">極高（當代檔案、組織史與科學界線研究）</td></tr>
      </tbody></table></div>

      <div class="note">
        <strong>歷史起源因果脈絡（原報告第 3 章）：</strong>歷史上的喬達摩並非在「文化真空」中憑空創造一套孤立思想，而是生活於公元前 6–5 世紀北印度恒河流域城市化興起、商業發達、各沙門修行團體（śramaṇa）激烈競爭與回應既有婆羅門制度的共同歷史環境之中。
      </div>

      <div class="table-wrap"><table data-report-table="T04" role="table"><caption>原報告第 3 章｜關於釋迦牟尼生平十項常見說法的歷史證據評估</caption><thead><tr><th>流傳說法</th><th>歷史學證據評估</th></tr></thead><tbody>
        <tr data-report-row="T04-R01"><th data-label="1">曾有一位稱為喬達摩的修行導師</th><td data-label="評估">高（跨傳承與地區地名共同指涉，確實存在共識高）</td></tr>
        <tr data-report-row="T04-R02"><th data-label="2">活動於古印度北部及今尼泊爾南部一帶</th><td data-label="評估">高（考古與早期經典地理網彼此相符）</td></tr>
        <tr data-report-row="T04-R03"><th data-label="3">建立修行者團體並傳授解脫方法</th><td data-label="評估">高（早期僧團戒律與核心教義互見）</td></tr>
        <tr data-report-row="T04-R04"><th data-label="4">出身具有一定社會地位的釋迦族</th><td data-label="評估">中高（藍毘尼立柱與部派記錄相應）</td></tr>
        <tr data-report-row="T04-R05"><th data-label="5">是現代人理解的王國王子</th><td data-label="評估">中低（釋迦族更近寡頭共和或地方貴族議會制，可能有後世王室化追述）</td></tr>
        <tr data-report-row="T04-R06"><th data-label="6">29 歲出家、35 歲成道、80 歲入滅</th><td data-label="評估">傳統記載，精確年歲與生卒紀年未獲同時代獨立檔案證實</td></tr>
        <tr data-report-row="T04-R07"><th data-label="7">出生時走七步並宣告「天上天下唯我獨尊」</th><td data-label="評估">無獨立歷史證據（屬神聖化敘事傳統）</td></tr>
        <tr data-report-row="T04-R08"><th data-label="8">菩提樹下遭遇魔王及超自然事件</th><td data-label="評估">歷史科學方法無法驗證</td></tr>
        <tr data-report-row="T04-R09"><th data-label="9">具有宿命通、天眼通等神通</th><td data-label="評估">歷史方法無法驗證</td></tr>
        <tr data-report-row="T04-R10"><th data-label="10">後世佛傳的全部對話及事件</th><td data-label="評估">不可直接當成當場逐字錄音史實</td></tr>
      </tbody></table></div>

      <div class="table-wrap"><table data-report-table="T05" role="table"><caption>原報告第 4 章｜四次「結集」傳統敘述與歷史學評價</caption><thead><tr><th>結集</th><th>傳統敘述</th><th>歷史學評估</th></tr></thead><tbody>
        <tr data-report-row="T05-R01"><th data-label="第一次">第一次結集（王舍城）</th><td data-label="敘述">佛陀去世後，500 名阿羅漢共同背誦經律</td><td data-label="評估">可能保留早期僧團集體整理教法的記憶，但 Prebish (1974) 等對會議細節及完整經藏一次形成的說法爭議很大</td></tr>
        <tr data-report-row="T05-R02"><th data-label="第二次">第二次結集（毗舍離）</th><td data-label="敘述">約百年後，因戒律十事問題召開會議</td><td data-label="評估">具有相對較強的歷史基礎，但是否直接造成第一次部派分裂仍有爭議</td></tr>
        <tr data-report-row="T05-R03"><th data-label="第三次">第三次結集（華氏城／阿育王時期）</th><td data-label="敘述">阿育王支持僧團清除異端、統一教義</td><td data-label="評估">政治權力介入僧團具有石碑證據（如分裂敕令）；傳統巴利會議全部細節則欠缺充分獨立佐證</td></tr>
        <tr data-report-row="T05-R04"><th data-label="第四次">第四次結集（錫蘭 vs 迦濕彌羅）</th><td data-label="敘述">完成巴利三藏書寫（錫蘭）或《大毘婆沙論》整理（北印說一切有部）</td><td data-label="評估">不同傳承所稱的第四次結集實際上是時代與地點皆不同的事件，不可混為一談</td></tr>
      </tbody></table></div>
    </div>

    <div class="source-door">
      ${COUNCIL_COMPARISON}
      <p>📖 <strong>主張精確出處：</strong>SEP *Buddha*、Oxford *Archaeology of Indian Buddhism*、Prebish (1974)、劍橋世界史及阿育王碑銘。</p>
      <a class="button secondary" href="./history-research.html#chronology">看十二時期、歷史佛陀與四次結集詳述 →</a>
    </div>

    <nav class="station-nav" aria-label="第 10 關導覽"><p class="small">位置：第 10／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#transmission">← 上一站</a><a class="button" href="#branches">下一站：三傳承與共同經典拼圖 →</a></div></nav>
  </div></section>`,

  // S11: Interlocking Jigsaw (Dark High-Contrast) + 12 Early Doctrines + 7 Schools + 10-Dimension 3-Tradition Comparison
  `<section id="branches" class="chapter theme-atlas" data-station="11" tabindex="-1"><div class="container">
    <div class="kicker">第 11 關｜把三大系統的平行經典擺在一起 · 十二項早傳共義與十維交叉比較</div>
    <h2>不同傳承保存了哪些共同內容？</h2>
    <p class="story-lead">大家常爭論南傳、漢傳、藏傳究竟誰最「純正」。打開平行的早期《無我相經》（巴利 SN 22.59、漢譯《雜阿含》SA 34、犍陀羅・梵・藏平行），既看得到古老共同骨幹，也看得見無法一筆刪掉的詞句差異與殘卷缺口！</p>

    <div class="play">
      <span class="scene-label-tag">真實平行經典拼圖工作台（互鎖不代表不同派系完全獨立或一字未變）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:10px">
            <svg id="s11-jigsaw-svg" class="jigsaw-svg" viewBox="0 0 660 230" role="img" aria-labelledby="s11-jig-t s11-jig-d">
              <title id="s11-jig-t">巴利文、古代漢譯與其他古本經典平行對應拼圖</title>
              <desc id="s11-jig-d">三片互鎖拼圖呈現 SN 22.59、SA 34 與犍陀羅／梵藏本對齊位置與保留異文。</desc>
              <rect width="660" height="230" rx="10" fill="var(--bg)"/>
              <g class="jigsaw-slot" id="s11-svg-pali" data-piece="pali" tabindex="0">
                <path d="M24 35 H200 V92 C226 92 226 138 200 138 V195 H24 Z" fill="var(--map-land)" stroke="var(--accent)" stroke-width="3"/>
                <text x="112" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">巴利文古本</text>
                <text id="s11-svg-pali-st" x="112" y="130" text-anchor="middle" font-size="14" font-weight="750" fill="var(--accent)">SN 22.59 · 已點擊 ✓</text>
              </g>
              <g class="jigsaw-slot" id="s11-svg-han" data-piece="han" tabindex="0">
                <path d="M214 35 H422 V92 C448 92 448 138 422 138 V195 H214 V138 C240 138 240 92 214 92 Z" fill="var(--surface-elevated)" stroke="var(--gold)" stroke-width="3"/>
                <text x="318" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">古代漢譯阿含</text>
                <text id="s11-svg-han-st" x="318" y="130" text-anchor="middle" font-size="14" font-weight="750" fill="var(--gold)">SA 34 · 等待拼入</text>
              </g>
              <g class="jigsaw-slot" id="s11-svg-other" data-piece="other" tabindex="0">
                <path d="M436 35 H636 V195 H436 V138 C462 138 462 92 436 92 Z" fill="var(--map-water)" stroke="var(--line)" stroke-width="3"/>
                <text x="536" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">犍陀羅／梵藏本</text>
                <text id="s11-svg-other-st" x="536" y="130" text-anchor="middle" font-size="14" font-weight="750" fill="var(--muted)">Senior 22 等 · 待查</text>
              </g>
            </svg>
            <div class="stage-overlay-row">
              <span class="badge ok" id="s11-match-progress">目前拼入比較盤：1／3 群早年文獻</span>
            </div>
          </div>

          <div class="drawer-bank" style="margin:8px 0 0">
            <div class="drawer-box is-active" id="s11-box-match"><strong>🔗 確實對應得上的早期核心</strong><p class="small" id="s11-match-txt">以身體（色）及感受等五蘊無常變苦、不受自由控制，共同論證「非永恆真我（anattā）」。</p></div>
            <div class="drawer-box" id="s11-box-diff"><strong>⚖️ 不能消抹的詞句差異與殘卷缺口</strong><p class="small" id="s11-diff-txt">各本問答節奏不同；藏本見於《根本有部律》夾敘；犍陀羅 RS22.02 為實際殘卷，有正式校勘及補復，不是完整墨跡。同源分支並非彼此互不相識的獨立目擊者。</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="拼入三群早年平行經典">
            <button type="button" data-jigsaw="pali" aria-pressed="true">1. 查看巴利文《無我相經》（SN 22.59）</button>
            <button type="button" data-jigsaw="han" aria-pressed="false">2. 拼入漢譯《雜阿含》34 經（SA 34）</button>
            <button type="button" data-jigsaw="other" aria-pressed="false">3. 拼入犍陀羅 RS 22・梵《大事》・藏本律夾敘</button>
            <button type="button" id="s11-reset">全部重拼</button>
          </div>

          <div class="tab-row js-only" style="margin-top:10px" role="group" aria-label="比較三傳承與已消失部派">
            <button type="button" data-trad="south" aria-pressed="true">南傳上座部（非全部上座系）</button>
            <button type="button" data-trad="east" aria-pressed="false">漢傳（法藏律＋多系阿含）</button>
            <button type="button" data-trad="tibet" aria-pressed="false">藏傳（根有律＋印度後期論典）</button>
            <button type="button" data-trad="lost" aria-pressed="false">消失部派的史料偏差</button>
          </div>
          <p id="s11-trad-out" class="result" role="status" aria-live="polite">必須修正兩個誤區：① 今日南傳上座部並不等於古代全部上座系；② 大乘也不是由大眾部單線直接分家出來的單一宗派。許多消失的古代部派，我們只從昔日對手的著作中才看得到名字。</p>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      <h3>可直讀總表｜早期核心教義（12 項）× 古七部派 × 三大傳承十維交叉比較</h3>
      <div class="table-wrap"><table data-report-table="T06" role="table"><caption>一、最具早期跨傳承共同依據的 12 項思想（及輪迴的科學邊界）</caption><thead><tr><th scope="col">教義內容</th><th scope="col">早期可信度</th><th scope="col">白話解釋與限制</th></tr></thead><tbody>
        <tr data-report-row="T06-R01"><th scope="row" data-label="教義內容">苦、集、滅、道</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">認識痛苦、找出成因、確認止息可能與實踐道路（SN 56.11 / SA 379 等）。</td></tr>
        <tr data-report-row="T06-R02"><th scope="row" data-label="教義內容">八正道</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">從認知、言行、生活方式、努力、覺察與心的穩定著手。</td></tr>
        <tr data-report-row="T06-R03"><th scope="row" data-label="教義內容">無常</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">一切有條件形成的事物都會變化。</td></tr>
        <tr data-report-row="T06-R04"><th scope="row" data-label="教義內容">無我</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">不把身心經驗視為永恆不變、能任意掌控的自我；SN 22.59 / SA 34。</td></tr>
        <tr data-report-row="T06-R05"><th scope="row" data-label="教義內容">緣起</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">現象依條件生起或止息，而非完全獨立存在。</td></tr>
        <tr data-report-row="T06-R06"><th scope="row" data-label="教義內容">五蘊</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">以色身、感受、辨識、心理活動與識分析經驗。</td></tr>
        <tr data-report-row="T06-R07"><th scope="row" data-label="教義內容">戒律與倫理</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">避免傷害他人及不善行為，出家戒與在家生活仍須區分。</td></tr>
        <tr data-report-row="T06-R08"><th scope="row" data-label="教義內容">禪定與正念</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">訓練注意力、覺察與心的穩定，不等同某種神通已獲證實。</td></tr>
        <tr data-report-row="T06-R09"><th scope="row" data-label="教義內容">貪、瞋、癡</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">執著的欲望、敵意與錯誤認知是重要苦因。</td></tr>
        <tr data-report-row="T06-R10"><th scope="row" data-label="教義內容">業力、輪迴</th><td data-label="早期可信度">高（教義早有）</td><td data-label="白話解釋與限制">古印度已見此思想，早期經典保留相關教導；死亡之後的真實性不是歷史學能驗證的。</td></tr>
        <tr data-report-row="T06-R11"><th scope="row" data-label="教義內容">涅槃與解脫</th><td data-label="早期可信度">高</td><td data-label="白話解釋與限制">解除苦及其成因，是早期佛教的核心修行目標。</td></tr>
        <tr data-report-row="T06-R12"><th scope="row" data-label="教義內容">完整阿毘達磨理論體系</th><td data-label="早期可信度">較晚形成</td><td data-label="白話解釋與限制">各部派將早期思想進一步分類與哲學分析，不能把所有後期體系當成同一古老原本。</td></tr>
      </tbody></table></div>

      ${VINAYA_COMPARISON}
      <div class="controls js-only"><button type="button" id="s11-money-start">打開財物展牌修復桌</button><button type="button" id="s11-money-reset">收起並重做</button></div>
      <div class="controls js-only"><button type="button" id="s11-sima-start">打開結界事件修復桌</button><button type="button" id="s11-sima-reset">收起並重做結界案</button></div>
      <div class="controls js-only"><button type="button" id="s11-nuns-start">打開比丘尼文獻修復桌</button><button type="button" id="s11-nuns-reset">收起並重做比丘尼案</button></div>
      <div class="controls js-only"><button type="button" id="s11-formation-start">打開戒條形成史修復桌</button><button type="button" id="s11-retreat-start">換成跨傳承安居案</button><button type="button" id="s11-invitation-start">換成安居後自恣案</button><button type="button" id="s11-admonition-start">換成半月教誡案</button><button type="button" id="s11-training-start">換成學戒與授具案</button><button type="button" id="s11-formation-reset">收起並重做形成史案</button></div>

      <details class="story-more" id="s11-abhidhamma">
        <summary>進一步查證｜同樣七部論，為什麼不是同一套論藏？</summary>
        <p>古代僧團除了背誦經律，也用法數、分類和問答整理教法。現存巴利上座部與說一切有部各傳七部論，但目錄和論證不相同。這支持完整論藏經歷部派發展，不等於其中每一句都是後人憑空創造。</p>
        <div class="table-wrap"><table role="table"><caption>兩套七論書目：並列展示，不表示同列是翻譯或平行本</caption><thead><tr><th scope="col">巴利上座部論藏</th><th scope="col">說一切有部論藏（漢譯相關傳本）</th></tr></thead><tbody>
          <tr><td data-label="巴利">法集論 Dhammasaṅgaṇī</td><td data-label="有部">集異門足論 T1536</td></tr>
          <tr><td data-label="巴利">分別論 Vibhaṅga</td><td data-label="有部">法蘊足論 T1537</td></tr>
          <tr><td data-label="巴利">界論 Dhātukathā</td><td data-label="有部">施設論 T1538（漢譯相關傳本）</td></tr>
          <tr><td data-label="巴利">人施設論 Puggalapaññatti</td><td data-label="有部">識身足論 T1539</td></tr>
          <tr><td data-label="巴利">論事 Kathāvatthu</td><td data-label="有部">界身足論 T1540</td></tr>
          <tr><td data-label="巴利">雙論 Yamaka</td><td data-label="有部">品類足論 T1542</td></tr>
          <tr><td data-label="巴利">發趣論 Paṭṭhāna</td><td data-label="有部">發智論 T1544（根本論）</td></tr>
        </tbody></table></div>
        <p class="small">書目依原典目錄及 Noa Ronkin《Abhidharma》（2026 修訂）§1；《施設論》等傳本的完整性與梵藏異本另待校。不是十四部全文核證。</p>
        <div class="story-subgrid">
          <div class="story-subbox"><h4>先看早期經文：共同的法數</h4><p>DN 33《眾集經》與長阿含9已列貪瞋癡、戒定慧等成組教法。分類方法不是後世突然出現。<a href="https://suttacentral.net/dn33" target="_blank" rel="noopener noreferrer">巴利原典</a> · <a href="https://suttacentral.net/da9" target="_blank" rel="noopener noreferrer">漢譯原典</a></p></div>
          <div class="story-subbox"><h4>再看論書：不同的辯問</h4><p>《論事》1.6 質疑過去與未來實有；《識身足論》開首則反駁過未無的主張。兩者也都討論補特伽羅是否可得。不能當成同一份逐字講稿。<a href="https://suttacentral.net/kv1.6" target="_blank" rel="noopener noreferrer">論事 1.6</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T1539" target="_blank" rel="noopener noreferrer">識身足論 T1539</a></p></div>
        </div>
        <p class="note">結論界線：有後續編成的證據，不代表所有早期材料都已失真；宗教傳統的佛說歸屬、文本形成史、哲學是否有用是三個不同問題。</p>
        <p><a class="claim-tag" href="./history-research.html#c11-005">查閱論藏形成史、原典及反證</a> <a class="claim-tag" href="./history-research.html#c11-004">查閱中道、三學及緣起公式異文</a></p>
      </details>

      <div class="table-wrap"><table data-report-table="T08" role="table"><caption>二、原始報告「七個重要古代部派」與史料偏差提醒（報告第7章）</caption><thead><tr><th>古部派系統</th><th>歷史與制度定位</th></tr></thead><tbody>
        <tr data-report-row="T08-R01"><th data-label="大眾部">大眾部</th><td data-label="特色">部分支系發展出較超越人間世俗之佛陀觀（非大乘唯一直接來源）</td></tr>
        <tr data-report-row="T08-R02"><th data-label="說一切有部">說一切有部</th><td data-label="特色">提出系統化「法體三世實有」時間與存在論（西北印核心大派）</td></tr>
        <tr data-report-row="T08-R03"><th data-label="經量部">經量部</th><td data-label="特色">重視以經量為準，批判部分論藏實體化主張</td></tr>
        <tr data-report-row="T08-R04"><th data-label="犢子部">犢子部及相關系統</th><td data-label="特色">探討無我與「補特伽羅（不可說我）」延續之哲學難題；今天多藉對手批判文獻才見其說</td></tr>
        <tr data-report-row="T08-R05"><th data-label="法藏部">法藏部</th><td data-label="特色">傳下長阿含一部及今日漢傳僧團通行的《四分律》</td></tr>
        <tr data-report-row="T08-R06"><th data-label="南傳上座部">斯里蘭卡上座部</th><td data-label="特色">保存完整巴利三藏及覺音註釋傳統</td></tr>
        <tr data-report-row="T08-R07"><th data-label="根本說一切有部">根本說一切有部</th><td data-label="特色">其完整漢／藏譯律藏成為今日藏傳僧團主要制度與戒律基礎</td></tr>
      </tbody></table></div>

      <div class="table-wrap"><table data-report-table="T22" role="table"><caption>三、南傳・漢傳・藏傳十維度交叉比較（完整對應原始報告第19章）</caption><thead><tr><th>比較維度</th><th>南傳上座部</th><th>漢傳佛教</th><th>藏傳佛教</th></tr></thead><tbody>
        <tr data-report-row="T22-R01"><th data-label="1">1. 早期經典保存</th><td data-label="南傳">完整巴利經藏</td><td data-label="漢傳">保存重要阿含經與早傳律典</td><td data-label="藏傳">部分早期經律與大批印度後期譯典</td></tr>
        <tr data-report-row="T22-R02"><th data-label="2">2. 主要戒律來源</th><td data-label="南傳">上座部銅鍱律</td><td data-label="漢傳">法藏部《四分律》</td><td data-label="藏傳">根本說一切有部律</td></tr>
        <tr data-report-row="T22-R03"><th data-label="3">3. 後世哲學發展</th><td data-label="南傳">巴利阿毘達磨與覺音註釋</td><td data-label="漢傳">中觀、唯識、天台、華嚴、禪淨</td><td data-label="藏傳">中觀、因明、密續與辯經傳統</td></tr>
        <tr data-report-row="T22-R04"><th data-label="4">4. 地方文化融合</th><td data-label="南傳">南亞與東南亞習俗神祇</td><td data-label="漢傳">儒家孝道、道教與祖先禮俗</td><td data-label="藏傳">西藏山神信仰與苯教雙向互動</td></tr>
        <tr data-report-row="T22-R05"><th data-label="5">5. 政治干預</th><td data-label="南傳">12c王室統合、1902泰國僧團法</td><td data-label="漢傳">帝王供養、四次滅佛、欽定藏經</td><td data-label="藏傳">吐蕃王室、蒙藏盟約與政教轉折</td></tr>
        <tr data-report-row="T22-R06"><th data-label="6">6. 中斷與重建</th><td data-label="南傳">有（如 1753 跨海迎暹羅僧重立大戒）</td><td data-label="漢傳">有（429/433 尼眾赴華及戰後重整）</td><td data-label="藏傳">有（9–10c 後弘期重建及流亡重整）</td></tr>
        <tr data-report-row="T22-R07"><th data-label="7">7. 後世編纂與註釋</th><td data-label="南傳">有（覺音等註釋傳統）</td><td data-label="漢傳">有（漢譯、註疏與藏經編纂）</td><td data-label="藏傳">有（譯經、論著及註釋傳統）</td></tr>
        <tr data-report-row="T22-R08"><th data-label="8">8. 祖師權威與傳承敘事</th><td data-label="南傳">有（師承與僧團譜系）</td><td data-label="漢傳">有（禪宗燈錄、各派祖師傳承）</td><td data-label="藏傳">有（上師譜系與轉世制度等）</td></tr>
        <tr data-report-row="T22-R09"><th data-label="9">9. 宗教儀式與民間信仰</th><td data-label="南傳">有（護衛誦、供養、地方習俗）</td><td data-label="漢傳">有（法會、超薦、地方禮俗）</td><td data-label="藏傳">有（本尊修法、灌頂及地方習俗）</td></tr>
        <tr data-report-row="T22-R10"><th data-label="10">10. 能證實完整逐字保存佛說？</th><td data-label="南傳"><strong>無法單獨證明</strong></td><td data-label="漢傳"><strong>無法單獨證明</strong></td><td data-label="藏傳"><strong>無法單獨證明</strong></td></tr>
      </tbody></table></div>
    </div>

    <div role="region" class="r83-workbench" aria-labelledby="s11-text-heading">
      <h3 id="s11-text-heading">原文對讀與六律藏書架</h3>
      <p>把相同核心、現存異文與未取得的原文分開。原文引用只涵蓋所列位置；中文段義明標為段義。</p>
      <details class="story-more"><summary>三組實際文字證據（原文與取得界線）</summary>
        <article class="note"><strong>SN 22.59:6.2–6.8</strong><p>rūpaṁ niccaṁ vā aniccaṁ vā … ‘etaṁ mama, esohamasmi, eso me attā’ … No hetaṁ, bhante.</p><strong>SA 34，T02.7c19–23</strong><p>色為是常、為無常耶？……若無常、苦，是變易法，多聞聖弟子寧於中見是我、異我、相在不？……不也，世尊！</p><p>兩本均以色無常、苦而不應執我為核心；問答措辭並不完全相同。</p></article>
        <article class="note"><strong>SN 22.59:2.2–2.5</strong><p>若色是我，便不導向病苦，且能令色如己所願；實際色無我，故不受此控制（段義）。</p><strong>SA 34，T02.7c15–18</strong><p>若色有我者，於色不應病、苦生，亦不得於色欲令如是、不令如是。以色無我故，於色有病、有苦生，亦得於色欲令如是、不令如是。</p><p>此漢譯現存讀文的『得／不得』與巴利段義表面相反。保留原字；尚未逐校其他底本與校記，不自行判定原因。</p></article>
        <article class="note"><strong>Senior 22／梵文《大事》／藏譯律夾敘</strong><p>已列入比較範圍，但本批未取得三類材料各自完整、精確校讀段落。</p><strong>目前可確認的取得界線</strong><p>不能把巴利或漢譯的文字填入未取得的殘缺位置。</p><p>目錄、殘片與完整平行原文的取得程度不同。保持未知，不冒稱逐字一致。</p></article>
      </details>
      <p class="small"><a href="https://suttacentral.net/sn22.59" target="_blank" rel="noopener noreferrer">SN 22.59</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T0099_002" target="_blank" rel="noopener noreferrer">CBETA《雜阿含》卷2，第34經（T02.7c13–8a04）</a>。不得將兩本合成假想原文。</p>
      <div class="js-only" id="s11-reading-workbench" hidden>
        <p>三組文獻入盤後，逐項辨別下面的材料。</p>
        <div class="note"><p><strong>SN 22.59:6.2–6.8</strong>：rūpaṁ niccaṁ vā aniccaṁ vā … ‘etaṁ mama, esohamasmi, eso me attā’ … No hetaṁ, bhante.</p><p><strong>SA 34，T02.7c19–23</strong>：色為是常、為無常耶？……若無常、苦，是變易法，多聞聖弟子寧於中見是我、異我、相在不？……不也，世尊！</p><label for="s11-read-0">這組材料屬於？</label><select id="s11-read-0"><option value="">請選擇</option><option value="common">共有核心（並非逐字相同）</option><option value="variant">現存文字有實質差異</option><option value="unknown">取得不足，保留未知</option></select></div>
        <div class="note"><p><strong>SN 22.59:2.2–2.5</strong>：若色是我，便不導向病苦，且能令色如己所願；實際色無我，故不受此控制（段義）。</p><p><strong>SA 34，T02.7c15–18</strong>：若色有我者，於色不應病、苦生，亦不得於色欲令如是、不令如是。以色無我故，於色有病、有苦生，亦得於色欲令如是、不令如是。</p><label for="s11-read-1">這組材料屬於？</label><select id="s11-read-1"><option value="">請選擇</option><option value="common">共有核心（並非逐字相同）</option><option value="variant">現存文字有實質差異</option><option value="unknown">取得不足，保留未知</option></select></div>
        <div class="note"><p><strong>Senior 22／梵文《大事》／藏譯律夾敘</strong>：已列入比較範圍，但本批未取得三類材料各自完整、精確校讀段落。</p><p><strong>目前可確認的取得界線</strong>：不能把巴利或漢譯的文字填入未取得的殘缺位置。</p><label for="s11-read-2">這組材料屬於？</label><select id="s11-read-2"><option value="">請選擇</option><option value="common">共有核心（並非逐字相同）</option><option value="variant">現存文字有實質差異</option><option value="unknown">取得不足，保留未知</option></select></div>
        <h4>六種現存律藏：按文獻與部派歸屬分類</h4><p>基本任務至少正確整理兩部不同律藏；六部均可查。這是文獻歸屬查證，不是全律藏逐條校勘或宗派排名。</p>
        <div class="note"><p><a href="https://suttacentral.net/pli-tv-vi" target="_blank" rel="noopener noreferrer">巴利律藏（巴利 Vinaya Piṭaka）</a></p><label for="s11-vinaya-0">文獻傳承</label><select id="s11-vinaya-0"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <div class="note"><p><a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">《四分律》（T1428）</a></p><label for="s11-vinaya-1">文獻傳承</label><select id="s11-vinaya-1"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <div class="note"><p><a href="https://cbetaonline.dila.edu.tw/zh/T1421" target="_blank" rel="noopener noreferrer">《五分律》（T1421）</a></p><label for="s11-vinaya-2">文獻傳承</label><select id="s11-vinaya-2"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <div class="note"><p><a href="https://cbetaonline.dila.edu.tw/zh/T1435" target="_blank" rel="noopener noreferrer">《十誦律》（T1435）</a></p><label for="s11-vinaya-3">文獻傳承</label><select id="s11-vinaya-3"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <div class="note"><p><a href="https://cbetaonline.dila.edu.tw/zh/T1425" target="_blank" rel="noopener noreferrer">《摩訶僧祇律》（T1425）</a></p><label for="s11-vinaya-4">文獻傳承</label><select id="s11-vinaya-4"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <div class="note"><p><a href="https://cbetaonline.dila.edu.tw/zh/T1442" target="_blank" rel="noopener noreferrer">根本說一切有部律（T1442 等（漢譯多部；另有藏譯））</a></p><label for="s11-vinaya-5">文獻傳承</label><select id="s11-vinaya-5"><option value="">未分類</option><option value="thera">上座部巴利律</option><option value="dharm">法藏部</option><option value="mahi">化地部</option><option value="sarva">說一切有部</option><option value="maha">大眾部</option><option value="mula">根本說一切有部</option></select></div>
        <button type="button" id="s11-verify-reading">核對原文及律藏分類</button><p id="s11-reading-feedback" class="result" role="status"></p>
      </div>
      <details class="story-more"><summary>六律藏來源索引（不需要遊戲也可查閱）</summary><ul><li>巴利律藏：上座部巴利律；<a href="https://suttacentral.net/pli-tv-vi" target="_blank" rel="noopener noreferrer">巴利 Vinaya Piṭaka</a>。</li><li>《四分律》：法藏部；<a href="https://cbetaonline.dila.edu.tw/zh/T1428" target="_blank" rel="noopener noreferrer">T1428</a>。</li><li>《五分律》：化地部；<a href="https://cbetaonline.dila.edu.tw/zh/T1421" target="_blank" rel="noopener noreferrer">T1421</a>。</li><li>《十誦律》：說一切有部；<a href="https://cbetaonline.dila.edu.tw/zh/T1435" target="_blank" rel="noopener noreferrer">T1435</a>。</li><li>《摩訶僧祇律》：大眾部；<a href="https://cbetaonline.dila.edu.tw/zh/T1425" target="_blank" rel="noopener noreferrer">T1425</a>。</li><li>根本說一切有部律：根本說一切有部；<a href="https://cbetaonline.dila.edu.tw/zh/T1442" target="_blank" rel="noopener noreferrer">T1442 等（漢譯多部；另有藏譯）</a>。</li></ul><p class="small">各部派歸屬為通行文獻學分類；本次定位漢譯文獻，不將書目核對冒充完整戒條對讀。</p></details>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>SN 22.59 / SA 34 / RS22.02（雪梨大學校勘；DOI 10.30722/JGBT.2020.001）；Prebish &amp; Nattier (1977)；Max Deeg (2024)；報告第 5, 7, 19 章。</p>
      <a class="button secondary" href="./history-research.html#traditions-comparison">看部派分裂、無我五語對讀與研究細節 →</a>
    </div>

    <nav class="station-nav" aria-label="第 11 關導覽"><p class="small">位置：第 11／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#history">← 上一站</a><a class="button" href="#south">下一站：斯里蘭卡三座古寺與海上接力 →</a></div></nav>
  </div></section>`,

  // S12: Independent Sri Lankan Monasteries + Dark Maritime Map + 1753 Relay + Kuthodaw 729 Slabs
  `<section id="south" class="chapter theme-atlas" data-station="12" tabindex="-1"><div class="container">
    <div class="kicker">第 12 關｜南傳佛教也經歷過政治重整、跨海求戒與現代立碑</div>
    <h2>同一座島上，曾有不同佛教傳統</h2>
    <p class="story-lead">很多人以為斯里蘭卡「一直只有大寺派、兩千年從未間斷」。事實上，古代島上長期並存大寺、無畏山、祇陀林三大中心，12 世紀才被王權統合，18 世紀甚至比丘大戒一度斷絕，靠泰國派團渡海重建！</p>

    <div class="play">
      <span class="scene-label-tag">Natural Earth 海上求戒路線圖（現代地理底圖）× 四階段場景切換</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage" data-map-stage="s12">
            <div class="map-zoom-controls js-only" role="group" aria-label="南傳地圖縮放與視野控制">
              <div class="map-zoom-group">
                <button type="button" class="map-zoom-btn" data-mapzoom="s12:1" aria-pressed="true">1× 全域</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s12:1.5" aria-pressed="false">1.5× 放大</button>
                <button type="button" class="map-zoom-btn" data-mapzoom="s12:2" aria-pressed="false">2× 近距</button>
                <button type="button" class="map-zoom-btn" data-mappan-reset="s12">重設視野</button>
              </div>
              <button type="button" class="map-zoom-btn" data-maplabels="s12" aria-pressed="false">顯示圖面標籤</button>
            </div>
            <div class="map-viewport-wrap">
              <div class="map-viewport">
                <svg id="s12-atlas-svg" viewBox="0 0 800 380" data-base-vb="0 0 800 380" role="img" aria-labelledby="s12-map-t s12-map-d">
                  <title id="s12-map-t">斯里蘭卡三寺統合、1753 阿瑜陀耶渡海傳戒與緬甸 729 碑林圖</title>
                  <desc id="s12-map-d">呈現斯里蘭卡、緬甸曼德勒與泰國阿瑜陀耶相對位置，並示範 1753 跨海傳戒方向；1803–1829及1844案卷不在此圖精確定位。</desc>
                  <rect class="atlas-sea" width="800" height="380" rx="12"/>
                  <g transform="translate(80,-115) scale(1.02)">
                    <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                    <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
                  </g>
                  <path id="s12-sea-arc" class="map-route-accent" d="M446 244 Q360 322 254 312" stroke-opacity="0.45" stroke-width="3.5" stroke-dasharray="8 5"/>
                  <circle id="s12-pin-sl" cx="254" cy="312" r="10.5" fill="#F0C779" stroke="#101820" stroke-width="2.5"/>
                  <circle id="s12-pin-mm" cx="403" cy="157" r="7.5" fill="#A5E0C7" stroke="#101820" stroke-width="2"/>
                  <circle id="s12-pin-th" cx="446" cy="244" r="7.5" fill="#A5E0C7" stroke="#101820" stroke-width="2"/>
                  <g>
                    <text class="map-label" x="270" y="317">斯里蘭卡（三寺統合・1753復戒）</text>
                    <text class="map-label" x="418" y="154">緬甸曼德勒（729經碑）</text>
                    <text class="map-label" x="460" y="252">泰國阿瑜陀耶（1753起點）</text>
                  </g>
                </svg>
              </div>
            </div>
            <div class="map-active-readout" id="s12-active-readout" role="status" aria-live="polite">
              <strong>目前地圖焦點：斯里蘭卡阿努拉德普勒</strong>｜並存大寺、無畏山、祇陀林三中心 → 12c 統合 → 1753 泰錫跨海重建。
            </div>
            <div class="map-place-grid js-only" aria-label="快速選點南傳三國地理事件">
              <button type="button" class="map-place-chip" data-south="maha" aria-pressed="true"><strong>斯里蘭卡・大寺</strong><small>12c 王權統合主流</small></button>
              <button type="button" class="map-place-chip" data-south="abhaya" aria-pressed="false"><strong>斯里蘭卡・無畏山</strong><small>接納大乘與法顯見證</small></button>
              <button type="button" class="map-place-chip" data-south="relay1753" aria-pressed="false"><strong>泰國阿瑜陀耶</strong><small>1753 渡海赴康提傳戒</small></button>
              <button type="button" class="map-place-chip" data-south="kuthodaw" aria-pressed="false"><strong>緬甸曼德勒</strong><small>1860–68 刻 729 經碑</small></button>
            </div>
          </div>
          <p id="s12-out" class="result" role="status" aria-live="polite">【大寺派與 5c 覺音】覺音論師於大寺編定巴利註釋及《清淨道論》（屬後世論典，非佛世經典）；12 世紀波羅迦羅摩跋訶一世統一僧團後，另兩座古寺不再保持獨立制度，但「失去制度」不等於它們的所有典籍都被銷毀！</p>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換南傳歷史階段與文物">
            <button type="button" data-south="maha" aria-pressed="true">1. 大寺與 12c 王權統合</button>
            <button type="button" data-south="abhaya" aria-pressed="false">2. 無畏山寺（接納大乘）</button>
            <button type="button" data-south="jeta" aria-pressed="false">3. 祇陀林寺（第三傳承）</button>
            <button type="button" data-south="relay1753" aria-pressed="false">4. 1753 泰錫跨海受戒</button>
            <button type="button" data-south="kuthodaw" aria-pressed="false">5. 1860–68 緬甸 729 經碑</button>
            <button type="button" data-south="amarapura1803" aria-pressed="false">6. 1803–1829 新戒脈與社會權利</button>
            <button type="button" data-south="mongkut1844" aria-pressed="false">7. 1844 蒙固結界書信</button>
          </div>
          <div class="note" id="s12-inst-box" style="margin-top:10px">
            <strong id="s12-inst-title">為什麼傳承會中斷、後來又演變出受種姓牽動的新派？</strong>
            <p id="s12-inst-body" class="small" style="margin:4px 0 0">比丘大戒須合格僧伽依律作法。1753 年暹羅僧人助康提重建受戒，1756 書信與羯磨殘文可見後續交流；赴緬求戒者約在 1800、1801 年分批受具。1803 返島結界與傳戒、1814 榮銜承認及1829種姓權利呈請另見 C12-006；1764王令原件未取得。受戒制度重建不等於經典與佛法全部中斷。</p>
          </div>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">真實遺址照片</span>
        <h3>無畏山寺大塔（Abhayagiri）</h3>
        <img src="assets/history/evidence/img03-abhayagiri.jpg" width="900" height="496" loading="lazy" alt="斯里蘭卡無畏山寺磚造大塔照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">法顯行記見證其昔日宏大，能廣納大乘經典；12 世紀統合後不再保持獨立制度（現存照片含近代考古修復）。</p>
      </article>
      <article class="card-box">
        <span class="tag">真實遺址照片</span>
        <h3>祇陀林寺大塔（Jetavanārāmaya）</h3>
        <img src="assets/history/evidence/img04-jetavanaramaya.jpg" width="900" height="600" loading="lazy" alt="斯里蘭卡祇陀林寺磚造大塔照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">見證古錫蘭長期多派並存，並非從頭到尾單一化（Max Deeg 2024）。</p>
      </article>
      <article class="card-box">
        <span class="tag">世界記憶遺產｜729＋1 塊</span>
        <h3>曼德勒固都陶 729 經碑</h3>
        <img src="assets/history/evidence/extra-kuthodaw-slab.jpg" width="800" height="1067" loading="lazy" alt="緬甸曼德勒固都陶碑林白色小塔內刻滿巴利文經文的石碑" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">敏東王於 1860–1868 年校刻全套巴利三藏於 <strong>729 塊</strong>大理石碑（另加第 730 塊建碑史誌碑），防止殖民衝擊失傳。</p>
      </article>
    </div>

    <div class="story-narrative">
      <h3>南傳斯里蘭卡三大中心與跨海重整實錄（對應原始報告第 8 章）</h3>
      <div class="table-wrap"><table data-report-table="T09" role="table"><caption>斯里蘭卡古代曾長期並立的三大佛教僧團中心</caption><thead><tr><th>僧團名稱</th><th>歷史特色與近代結局</th></tr></thead><tbody>
        <tr data-report-row="T09-R01"><th data-label="大寺派">大寺派（Mahāvihāra）</th><td data-label="特色">五世紀覺音論師於此編定巴利註釋書，十二世紀獲王權統合後成為現代上座部佛教的主要制度與文獻來源</td></tr>
        <tr data-report-row="T09-R02"><th data-label="無畏山寺">無畏山寺派（Abhayagiri）</th><td data-label="特色">規模曾極為宏大（法顯行記見證），曾經接觸並接納較多不同印度大乘思想與多元修行傳統</td></tr>
        <tr data-report-row="T09-R03"><th data-label="祇陀林寺">祇陀林寺派（Jetavanārāmaya）</th><td data-label="特色">具有自身的獨立僧團組織及思想傳承，至十二世紀波羅迦羅摩巴胡一世主導統合後不再保持獨立制度</td></tr>
      </tbody></table></div>

      <div class="table-wrap"><table role="table"><caption>南傳重整、跨海求戒與國家立碑對照明細</caption><thead><tr><th>歷史事蹟</th><th>年代與關鍵事實</th><th>史料證據狀態與誤區澄清</th></tr></thead><tbody>
        <tr><th data-label="阿育王使節">摩哂陀赴錫蘭傳法傳說</th><td data-label="事實">傳統記阿育王時代（前 3c）遣摩哂陀赴斯里蘭卡建教</td><td data-label="評估">阿育王在南亞派使確有石刻映照，但錫蘭細節仰賴數百年後寫成的《島史》《大史》編年史</td></tr>
        <tr><th data-label="寫經傳說">佛滅後五百年（前 1c）錫蘭寫本記錄</th><td data-label="事實">巴利《島史》《大史》記阿魯維哈拉時期開始書寫三藏貝葉</td><td data-label="評估">最早實物貝葉手稿因氣候難以保存，今日最古實物寫本多在大犍陀羅，錫蘭早期文字靠後世抄寫流傳</td></tr>
        <tr><th data-label="1753 1902 729">1753 泰錫復戒・1902 泰國《僧團法》・729 經碑</th><td data-label="事實">1753 年康提王朝因比丘斷缺請泰國阿瑜陀耶助立暹羅派；1902 泰國以《僧團法》集中管理地方寺院；1860–68 緬甸刻 729 塊三藏石碑</td><td data-label="評估">分別查跨國文書、指定法令與經碑目錄；不可把制度重建當成經文全面改寫。<a href="./history-research.html#c12-005">1902法令核對</a></td></tr>
      </tbody></table></div>
    </div>

    <div class="source-door">
      ${SRI_LANKA_COMPARISON}
      <p>📖 <strong>主張精確出處：</strong>Max Deeg (2024)、1753 暹羅派史料、1902 泰國《僧團法》、UNESCO 固都陶石碑目錄。</p>
      <a class="button secondary" href="./history-research.html#theravada-history">看南傳三寺統合、1902 泰國改革與完整研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 12 關導覽"><p class="small">位置：第 12／22 站 · 第二區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#branches">← 上一站</a><a class="button" href="#mahayana">進入第三區：大乘、中國、禪宗與雪域 →</a></div></nav>
  </div></section>`
];
