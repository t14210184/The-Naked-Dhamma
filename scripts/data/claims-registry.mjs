// Proposition-level claims & research sections for The Naked Dhamma v2.0
// Connects every station in history.html to exact verifiable sections in history-research.html.

export const RESEARCH_SECTIONS = [
  { id: "method", station: 22, publicAnchor: "#lab", title: "研究方法、三軸分級與資料檢索紀錄", evidenceIds: ["E31", "E14"] },
  { id: "four-authority", station: 1, publicAnchor: "#four", title: "S01｜四大教法跨部派異文（含 EA 28.5 四方來僧對讀）與三種同名規則辨析", evidenceIds: ["E01", "E02", "E03", "E04", "E04B", "E04C", "E04D"] },
  { id: "drum-parallels", station: 2, publicAnchor: "#drum", title: "S02｜古鼓譬喻：巴利 SN 20.7 與漢譯雜阿含 1258 對讀", evidenceIds: ["E05"] },
  { id: "teacher-investigation", station: 3, publicAnchor: "#teacher", title: "S03｜調查導師：MN 47《思察經》與 MA 186《求解經》", evidenceIds: ["E06"] },
  { id: "kalama-context", station: 4, publicAnchor: "#kalama", title: "S04｜《伽藍經》AN 3.65、MA 16 與菩提比丘（1988）三層結構對照", evidenceIds: ["E07", "E07B"] },
  { id: "rahula-reflection", station: 5, publicAnchor: "#rahula", title: "S05｜羅睺羅教誡：MN 61、MA 14 與 T1442 身口意省察", evidenceIds: ["E08", "E08B"] },
  { id: "bairat-rahula", station: 5, publicAnchor: "#rahula", title: "S05×S08｜拜拉特石刻與《羅睺羅妄語教誡》交叉佐證", evidenceIds: ["E08", "E11"] },
  { id: "direction-tests", station: 6, publicAnchor: "#direction", title: "S06｜教法方向八對判準：AN 8.53、AN 7.83 與律藏線索", evidenceIds: ["E09"] },
  { id: "truth-epistemology", station: 7, publicAnchor: "#truth", title: "S07｜MN 95《商伽經》五種依據與真理三階梯", evidenceIds: ["E10"] },
  { id: "ashoka-inscriptions", station: 8, publicAnchor: "#evidence", title: "S08｜阿育王四項關鍵碑銘實物與證明界線", evidenceIds: ["E11"] },
  { id: "gandhara-manuscripts", station: 8, publicAnchor: "#evidence", title: "S08｜犍陀羅樺樹皮手稿（BL Or.14915／LOC／Split）與編年區別", evidenceIds: ["E12", "E13", "E59", "E72"] },
  { id: "oral-transmission", station: 9, publicAnchor: "#transmission", title: "S09｜口傳保守性、定型句編輯與十一個影響變因", evidenceIds: ["E14", "E14B"] },
  { id: "historical-buddha", station: 10, publicAnchor: "#history", title: "S10｜歷史上的釋迦牟尼：十項生平說法與佛滅年代爭議", evidenceIds: ["E15", "E15B"] },
  { id: "chronology", station: 10, publicAnchor: "#history", title: "S10｜佛教十二時期歷史時間軸與地域差異", evidenceIds: ["E15", "E26"] },
  { id: "councils", station: 10, publicAnchor: "#history", title: "S10｜四次佛教結集的史料張力與不同傳統記載", evidenceIds: ["E16", "E11", "E35", "E56", "E57", "E58"] },
  { id: "school-schism", station: 11, publicAnchor: "#branches", title: "S11｜部派根本分裂三種史書敘事與古七部派特色", evidenceIds: ["E16"] },
  { id: "early-core", station: 11, publicAnchor: "#branches", title: "S11｜早期核心思想、緣起異文及部派論藏的比較", evidenceIds: ["E17", "E17B", "E14", "E32", "E33", "E34", "E38", "E39", "E40", "E41", "E45", "E46", "E47", "E48", "E49", "E50"] },
  { id: "traditions-comparison", station: 11, publicAnchor: "#branches", title: "S11｜南傳、漢傳、藏傳三大傳統十項交叉比較", evidenceIds: ["E17", "E18", "E25"] },
  { id: "theravada-history", station: 12, publicAnchor: "#south", title: "S12｜南傳上座部重整史：三寺、覺音、1753 戒脈與固都陶 729 經碑", evidenceIds: ["E18", "E18B", "E36", "E37", "E42", "E43", "E44", "E69", "E70", "E71"] },
  { id: "mahayana-origins", station: 13, publicAnchor: "#mahayana", title: "S13｜大乘佛教起源假說演變與九項教義對照", evidenceIds: ["E19", "E13", "E72"] },
  { id: "text-attribution", station: 14, publicAnchor: "#texts", title: "S14｜十六類佛典來源評估、疑經錄與《格義》考證", evidenceIds: ["E21", "E21B"] },
  { id: "heart-sutra-origin", station: 14, publicAnchor: "#texts", title: "S14｜《心經》來源爭論：T223 vs T250/T251、Nattier／Attwood（含 2020 Pacific World 全文）與福井文雅書誌考辨", evidenceIds: ["E20", "E20B", "E20C", "E20D"] },
  { id: "surangama-origin", station: 14, publicAnchor: "#texts", title: "S14｜《楞嚴經》T945 與《首楞嚴三昧經》T642 及 T1666 考辨", evidenceIds: ["E21", "E21B"] },
  { id: "china-adaptation", station: 15, publicAnchor: "#china", title: "S15｜漢地六項社會張力、早期孝道與亡者供養文獻", evidenceIds: ["E22", "E67", "E68"] },
  { id: "food-vinaya", station: 15, publicAnchor: "#china", title: "S15｜三淨肉律規、大乘斷肉經說與梁武帝政策", evidenceIds: ["E23", "E65", "E66"] },
  { id: "flower-sermon", station: 16, publicAnchor: "#chan", title: "S16｜「拈花微笑」從《寶林傳》到北宋燈錄的成書斷層", evidenceIds: ["E24"] },
  { id: "chan-lineages", station: 16, publicAnchor: "#chan", title: "S16｜禪宗九項傳承主張、敦煌《壇經》與後世達摩藝術", evidenceIds: ["E24"] },
  { id: "tantric-history", station: 17, publicAnchor: "#tibet", title: "S17｜印度密教成熟年代與 Wedemeyer 符號學解讀", evidenceIds: ["E25"] },
  { id: "tibetan-lineages", station: 17, publicAnchor: "#tibet", title: "S17｜吐蕃八期政教史、伏藏與轉世制度（八類主張）", evidenceIds: ["E25"] },
  { id: "politics-preservation", station: 18, publicAnchor: "#politics", title: "S18｜十一次政治與戰亂衝擊、《開寶藏》與存活者偏差", evidenceIds: ["E26"] },
  { id: "india-decline", station: 18, publicAnchor: "#politics", title: "S18｜印度北方佛教寺院衰退假說與遺址證據界線", evidenceIds: ["E26", "E63"] },
  { id: "japan-institutions", station: 19, publicAnchor: "#japan", title: "S19｜日本佛教五項制度對照：親鸞先例與 1872 年解禁令", evidenceIds: ["E27", "E60", "E61"] },
  { id: "bhikkhuni-history", station: 20, publicAnchor: "#women", title: "S20｜女性出家與受戒史：八敬法、五世紀南京與 2022/2025 不丹", evidenceIds: ["E28","E62"] },
  { id: "buddhist-modernism", station: 21, publicAnchor: "#modern", title: "S21｜佛教現代主義七項常見說法與正念／禪修風險研究", evidenceIds: ["E29"] },
  { id: "taiwan-history", station: 21, publicAnchor: "#modern", title: "S21｜臺灣佛教四個歷史層次與現代人間佛教組織", evidenceIds: ["E30"] },
  { id: "evidence-risk", station: 22, publicAnchor: "#lab", title: "S22｜質性證據分級、九類審查優先主張與十項常見警覺說法", evidenceIds: ["E31"] },
  { id: "five-layers", station: 22, publicAnchor: "#lab", title: "S22｜五層佛教歷史模型、總體研究限制與勘誤說明", evidenceIds: ["E31", "E14"] }
];

// Historical records: preserved original fields, archive-only qualification.
export const CLAIMS = [
  {
    "id": "C01-001",
    "station": 1,
    "publicAnchor": "#four",
    "researchAnchor": "#four-authority",
    "plain": "即使有人聲稱親耳聽佛陀或整個僧團說法，依《大般涅槃經》（DN 16／DA 2／SF 245）與《增支部》（AN 4.180）四大教法仍須暫不褒貶、比對經律。",
    "proposition": "DN 16、AN 4.180、DA 2 與 SF 245 梵文校本的指定段落均保存四類轉述來源的查核框架：親聞佛說、僧團、多位具經律知識者、一位具經律知識者；頭銜及資格有異文，不因報告者身分免查。EA 28.5 另採四方來僧架構（見 C01-003）。",
    "type": "文本記載／跨傳承比較",
    "assessment": "強",
    "reason": "已直接核對巴利 DN 16／AN 4.180、法藏部 DA 2 及 GRETIL 所載 Waldschmidt 梵文校本第24章指定段落，支持共同程序骨架。梵文為部分見證及復原校本，並非逐字校驗寫本；DN 16 與 AN 4.180 同屬巴利傳承，不能當作兩個獨立部派（EA 28.5 另見 C01-003）。",
    "directSupport": "DN 16:4.8–11；AN 4.180；DA 2 (T1, 17c01–18a22)；SF 245（Waldschmidt MPS 24.1–52，GRETIL 電子校本指定段）。另參 T0005 T01.167a23–167c06：師承追溯、共同處經戒與異說處理（非四類逐項平行）；T0006 T01.182c02–183a16、T0007 T01.195c05–196a14 指定段，兩者受法來源與異說處理各有差異。",
    "counterEvidence": "跨部派存在兩層重大差異：(1) 即使在共有四權威轉述者的版本中，核對判準亦不同（巴利列經與律；DA 2 列諸經、律、法；SF 245 校本並列 dharmatā）；(2) 《增壹阿含》EA 28.5 並不套用此四權威轉述程序，而是改寫為東南西北四方來僧對「經本、義、味、戒行」與「契經、律、阿毘曇、戒」之測試（詳見 C01-003）。T0006 第四類為賢才高明者，不直接等同一位上座；T0007 則列一上座，稱四決定說，且以修多羅、毘尼、法相審查。此外，SF 245 分組先四種不相合、再四種相合；24.36 電子校本肯定處置段保留否定讀文，待原刊校記與寫本復核。不能因共有查核主旨而抹去這些差異。",
    "limitations": "四大教法預設一定核心誦本（sutta/dhamma 與 vinaya），不可等同今日封閉大藏經。SF 245 只核電子校本指定章節，復原括號、點列、互見及異常讀文須與實際寫本分層；不判異文形成方向。",
    "alternatives": "Bhikkhu Sujato 提出早期 sutta 指法義綱要（如四聖諦或本母）而非定本經集；仍屬文獻學詮釋假說。",
    "dependency": "DN 16／AN 4.180／DA 2／SF 245 共享早期核心結構，但同源分化而非完全獨立。",
    "scope": "核心比較限上述共享四權威轉述框架之文本；T0005、T0006、T0007、EA 28.5 各按其讀文、相關程度與異文說明，不以文獻數直接計算獨立部派。",
    "openQuestions": "阿育王碑銘未發現完整記載四大教法，該規則在部派分化前的具體施行範圍仍待研究。",
    "evidenceIds": [
      "E01",
      "E02",
      "E04"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "id": "C01-002",
    "station": 1,
    "publicAnchor": "#four",
    "researchAnchor": "#four-authority",
    "plain": "經藏四大教法、律藏《大品》四大標準與後世「四依」是三套不同規則，不能混用。",
    "proposition": "判別傳聞教說（經藏）、判別律制未明文開許（律藏 Kd 6）與後世「依法不依人」等四依在詞彙與功能上分屬不同文本層。",
    "type": "文獻區分",
    "assessment": "極強（指定經律與四依文本功能區分）／書目定位（Lamotte 與印順研究）",
    "reason": "已直接於巴利律藏 Mahāvagga (Kd 6)、經藏 DN 16 及 GRETIL 所載 SF 245 梵文校本指定段中比較各自語境差異，另讀固定漢譯 T0007 與 T0374 指定段：前者稱四決定說，後者明列四依並賦予特定大乘義理。保留印順原著及 Lamotte（1949）書目定位（E04C），不升級其存取深度。",
    "directSupport": "Vinaya Kd 6（淨法／不淨法四大標準）；Sujato (2023)；印順《原始佛教聖典之集成》（Y0033）；SF 245 雖出現 sūtrāntapratisaraṇa（依經不依人）句式，仍不同於四依完整公式。法顯譯 T0007 T01.195c05–196a14 列四種權威來源與修多羅、毘尼、法相審查；曇無讖譯 T0374 T12.401b25–401c18、402c07–10 明列四依並以如來常住、佛性與大乘經典解釋。T12.407b09–11 另以如來藏與佛性解釋我義。",
    "counterEvidence": "後世註釋偶將四依與四大教法並舉闡釋；T0374 的「依法不依人」在指定段明確具有如來常住等特定義理，不能僅憑字面與 SF 245 或 T0007 相近便視為相同審查程序。",
    "limitations": "Lamotte (1949) 與印順著作全書尚未於本站進行法文／中文逐頁校勘，E04C 維持書目定位。T0007、T0374 僅核指定段與 T0007 入滅敘事，不判兩經全文、原始形成年代、梵藏異文或宗教真偽。 SF 245 只核指定電子校本文字，不等於古寫本及紙本校記核證。",
    "alternatives": "部分傳統視四依為四大教法的哲學延續，但歷史文本層次仍須分開。",
    "dependency": "不同時代文獻系統。",
    "scope": "防止名詞混淆造成的跨時代套用。",
    "openQuestions": "SF 245 與後世四依公式之間的中介演變過程。",
    "evidenceIds": [
      "E04",
      "E04B",
      "E04C",
      "E02",
      "E04D"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C01-003",
    "station": 1,
    "publicAnchor": "#four",
    "researchAnchor": "#four-authority",
    "plain": "漢譯《增壹阿含經》28.5〈聲聞品／廣演義〉雖稱「四大廣演（契經、律、阿毘曇、戒）」，但程序架構與巴利 DN 16／AN 4.180 不同，是按「東・南・西・北四方來僧」與「經本／義／味／戒行」作四種處理。",
    "proposition": "EA 28.5 (T02, 652b13–653a18) 顯示「四大教法」在另一早傳系統中重組為契經、律、阿毘曇、戒四項準則與四方來比丘對論測試，包含較晚的三藏「阿毘曇」分類。",
    "type": "跨傳承結構差異／歷史層次",
    "assessment": "極強（文本結構差異）／強（較晚分類痕跡）",
    "reason": "已在 SuttaCentral／CBETA 直接實讀 EA 28.5，並比較 DN 16、DA 2 及 SF 245 梵文校本指定段落的程序框架；梵本未完成寫本字形與全部校記核驗。",
    "directSupport": "EA 28.5 (T02, no. 125, 652b13–653a18) 四方來比丘處置：東方不與三藏相應復問戒行；南方非正經本但合義者「取彼義勿受經本」；西方正解味不解義「不足譽惡」復問戒行相應則受；北方皆相應乃歎譽。",
    "counterEvidence": "若僅看標題與「四大」四字而未讀內文，極易把 EA 28.5 誤植為巴利「親聞佛說／僧團／多長老／一長老」四位權威者。",
    "limitations": "EA 所屬古印度部派歸屬至今學界仍有大眾部／說一切有部混合編輯等爭議；本文無法確定重組發生於印度抑或漢譯編訂階段。",
    "alternatives": "顯示不同部派僧團以「四大」名義建立不同的文本・義理・戒行校勘準則，彼此不能直接混同為同一場事件記錄。",
    "dependency": "與 DN 16、DA 2 同涉「四大」傳承教法批判傳統，但在架構與標準上獨立演化。",
    "scope": "嚴禁將 EA 28.5 四方來僧等同為巴利四種權威轉述者，亦禁止以出現「阿毘曇」證明佛陀在世已有完整阿毘達磨藏。",
    "openQuestions": "《增壹阿含經》397–398 CE 漢譯與增編過程中究竟在多大程度上改動了原有四方框架。",
    "evidenceIds": [
      "E03"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題的獨立早期傳承尚未充分確認，不能作為共同教法。",
    "scopeReview": "PENDING／單派或傳承待定",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C02-001",
    "station": 2,
    "publicAnchor": "#drum",
    "researchAnchor": "#drum-parallels",
    "plain": "巴利 SN 20.7 講木楔逐根替換鼓身原木，漢譯雜阿含 1258 講鼓破後改繃牛皮而失去四十里美聲；無法斷定哪版更原始。",
    "proposition": "SN 20.7 與 SA 1258 共有陀舍羅訶阿能訶古鼓譬喻結構與主旨，但修補物象與細節顯著歧異。",
    "type": "跨傳承異文",
    "assessment": "強",
    "reason": "2026-12-01 直接核讀 SN 20.7 全經及 SA 1258（T02.345b01–23）；比較地點、修補物象、甚深教法與結尾實踐。",
    "directSupport": "SN 20.7:1.1–2.5：舍衛城、木楔、與空相應的甚深教說及聽習；SA 1258（T02.345b01–23）：鹿野苑、牛皮、與空相應隨順緣起及修身、戒、心、慧。",
    "counterEvidence": "無證據顯示兩版有一方是蓄意篡改，可能反映口傳過程中譬喻意象的分化。",
    "limitations": "漢譯結尾為聚木，巴利為木楔拼組；兩版開場地點也不同。不能由現存文本確定歷史說法地點、最早原貌或修補意象改變的因果。",
    "alternatives": "口傳分化、編輯或翻譯均是待證的解釋；不以其中一說當成已發生的歷史。",
    "dependency": "共同古老母題的不同傳承見證；共同祖源或後續交流的具體路徑尚未確定，不是兩份獨立歷史目擊。",
    "scope": "說明傳承比喻自身亦會隨流傳改變；不應以巴利本為唯一標準或借故事攻擊特定當代宗派。",
    "openQuestions": "是否有其他未譯出之犍陀羅或梵文殘片保存第三種鼓喻版本。",
    "evidenceIds": [
      "E05"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C02-001-R9-01"
    ]
  },
  {
    "id": "C03-001",
    "station": 3,
    "publicAnchor": "#teacher",
    "researchAnchor": "#teacher-investigation",
    "plain": "MN 47 與 MA 186 都允許無法讀心的弟子透過長期眼見耳聞查驗導師言行，但終點是有根據的信心而非永遠猜疑。",
    "proposition": "早期平行經明確列出檢驗如來身語行為與名聞利養後雜染的具體方法，最終導向 ākāravatī saddhā（有理由的淨信）。",
    "type": "文本記載／修行認識論",
    "assessment": "強",
    "reason": "2026-11-30 直接核對 MN 47 與 MA 186（T01.731b03–732a08）：眼耳觀察、長期善行、有根據信心共見；巴利問成名後有無過患，漢譯問是否為名譽利義入禪，不能說全文一致。",
    "directSupport": "MN 47:4–16；MA 186 (T26, 731b09–732a07)。",
    "counterEvidence": "經文預設佛陀最終會通過檢驗並說法使弟子生信，與現代無神論懷疑主義立場不同。",
    "limitations": "外在行為觀察只能排除明顯貪瞋癡過失，無法實證導師是否全知或具有宿命通。",
    "alternatives": "若觀察期間發現言行不一致，現代讀者亦可保持「資料不足」或停止追隨。",
    "dependency": "巴漢兩系共有之早期中部核心結構。",
    "scope": "宗教導師倫理與信徒查證權限之古典依據。",
    "openQuestions": "MA 186 與 MN 47 在「是否親口質問導師」段落的細部措辭差異。",
    "evidenceIds": [
      "E06"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C03-001-R9-01"
    ]
  },
  {
    "id": "C04-001",
    "station": 4,
    "publicAnchor": "#kalama",
    "researchAnchor": "#kalama-context",
    "plain": "《伽藍經》不是「只要我喜歡就對」；十項清單見於巴利 AN 3.65，漢譯 MA 16 則未列十項清單，兩本都強調貪瞋癡、智者評價與四種安穩。",
    "proposition": "AN 3.65 與 MA 16 結構顯著不同，且兩經皆以道德後果與減除貪瞋癡為核心判準，而非個人主觀偏好。",
    "type": "跨傳承異文／誤讀校正",
    "assessment": "極強",
    "reason": "直接對讀 AN 3.65 與 MA 16 原文，並參照 Bhikkhu Bodhi (1988) 專論。",
    "directSupport": "AN 3.65:4–17；MA 16 (T26, 438b13–439c23)；Bodhi (1988)。",
    "counterEvidence": "當代通俗讀物常將 AN 3.65 節錄為「不要相信任何經典，只信自己經驗」，與經文後段明確相悖。",
    "limitations": "四種安穩（assāsa）在經中建立於「不作惡與慈心無怨」的理性賭注思考，非對來世的科學驗證。",
    "alternatives": "MA 16 在結尾直接提及「有此世彼世、善惡業報」作為正見，比巴利本更早引入正見前提。",
    "dependency": "共享伽藍人背景與四安穩架構，但說一切有部 MA 16 與上座部 AN 3.65 在中段展開路徑分歧。",
    "scope": "校正現代網路對《伽藍經》最常見的去脈絡化誤讀。",
    "openQuestions": "十條清單是在巴利系增廣，或在漢譯說一切有部系省略，目前無定論。",
    "evidenceIds": [
      "E07",
      "E07B"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C04-001-R9-01"
    ]
  },
  {
    "id": "C05-001",
    "station": 5,
    "publicAnchor": "#rahula",
    "researchAnchor": "#rahula-reflection",
    "plain": "MN 61、MA 14 與 T1442 均保存水器、王象、鏡喻與三業省察；水器動作、偈頌及敘事框架仍有差別。",
    "proposition": "羅睺羅教誡以具體物象說明故意妄語將耗盡修行實質，並建立三時身口意反省原則。",
    "type": "文本記載／跨傳承平行",
    "assessment": "強",
    "reason": "2026-12-01 直接核讀 SuttaCentral MN 61 blob dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3 與 CBETA MA 14 T01n0026 blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 增核根本說一切有部律 T1442 固定 XML blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818。",
    "directSupport": "MN 61:3–18；MA 14 T01.436a19–437b22；T1442 T23.760b16–761b17，另參761b18–762b01。",
    "counterEvidence": "兩本均先水器、再王象、再鏡喻。MA 14 在王象與鏡喻之間（T01.436b27–c07）及結尾（437b10–20）有偈頌；MN 61:7–8 直接銜接，18 無該結尾偈。MA 14 口業類推、意業依過去／未來／現在展開；437a29–b01 的「不淨」配善樂果仍保留。T1442 另敘指錯佛陀住處之緣起；水器留少、瀉盡、傾側、覆地，語業及意業依身業類推；761b17 明記尚未制戒，其後另一事件才引出戒條。",
    "limitations": "文字故事與比喻屬宗教文學教導，不能推論歷史事件當場對話逐字如此。",
    "alternatives": "經中「先想會不會傷害自他」之反省原則可獨立於宗教背景於現代生活應用。",
    "dependency": "多部派共有之重要早期教誡核心。",
    "scope": "倫理反省與言行檢驗方法。",
    "openQuestions": "藏譯與梵文殘片 SHT Sutta 49 對應句之細部比對尚待全文檢視。",
    "evidenceIds": [
      "E08",
      "E08B"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C05-001-R9-01"
    ]
  },
  {
    "id": "C05-003",
    "station": 5,
    "publicAnchor": "#rahula",
    "researchAnchor": "#bairat-rahula",
    "plain": "西元前3世紀阿育王拜拉特石刻明確點名推薦《對羅睺羅關於妄語的教誡》，與傳世經典形成跨材料佐證。",
    "proposition": "拜拉特碑銘（Calcutta-Bairat Edict）提及 Lāghulovāde musāvādaṃ adhigicya，證明前3世紀已存在以羅睺羅與妄語為主題的佛教教誡。",
    "type": "考古×文獻交叉佐證",
    "assessment": "極強",
    "reason": "依 Hultzsch (1925) 刊載轉寫與英譯，可定位碑銘題旨；本輪未親驗原碑或拓片，不宣稱獨立完成碑銘釋讀。",
    "directSupport": "CII Vol. I Calcutta-Bairat line 5–6；MN 61；MA 14。",
    "counterEvidence": "碑銘僅舉經題與「關於妄語」，未刻出全文。",
    "limitations": "無法據此證明今日 MN 61 或 MA 14 每字皆於前3世紀定稿。",
    "alternatives": "當年口傳本與今日所見傳世本可能共有核心母題而詞句仍有演變。",
    "dependency": "碑銘與傳世經典屬不同媒材（石刻檔案 vs 口傳後寫定文獻），具高獨立交叉價值。",
    "scope": "確認特定佛教教誡主題於前3世紀已受王室與僧團推重。",
    "openQuestions": "同碑銘所列其餘六項法門在各部派藏經中的精確對應仍有學界討論。",
    "evidenceIds": [
      "E08",
      "E11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C06-001",
    "station": 6,
    "publicAnchor": "#direction",
    "researchAnchor": "#direction-tests",
    "plain": "AN 8.53 八組正反方向檢驗的是教法與修行的實效方向（是否減少貪著與負擔），不是歷史作者鑑定工具。",
    "proposition": "AN 8.53:2.3–2.10、3.2–3.9（另有 Cv X.5 律藏線索）提供八組正反方向；AN 7.83:2.7 對優波離另列厭離、離貪、止息、寂靜、直接知、覺悟、涅槃七項。二者不是同一列舉，也不是歷史作者或果位鑑定工具。",
    "type": "文本記載／範疇區分",
    "assessment": "強",
    "reason": "巴利 AN 8.53、AN 7.83 與律藏 Kd 20 條目直接核對；完整漢譯平行經尚未確認，故標 P2／P3。",
    "directSupport": "AN 8.53:2–3；AN 7.83；Vinaya Cv X.5。",
    "counterEvidence": "若誤把「少欲、不積聚」抽離出家語境，易誤解為否定在家人正當謀生。",
    "limitations": "未對漢譯《中阿含》相關喬達彌經文完成逐句核對，不升為 P1。",
    "alternatives": "現代人可用於檢視宗教課程是否令人更加執著或焦慮，但機器或清單不能判定修行果位。",
    "dependency": "巴利經律內部平行。",
    "scope": "區分「教義修行方向」與「歷史年代考證」。",
    "openQuestions": "律藏小品與增支部文本何者較早形成，學界仍有不同觀點。",
    "evidenceIds": [
      "E09"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題的獨立早期傳承尚未充分確認，不能作為共同教法。",
    "scopeReview": "PENDING／單派或傳承待定",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C07-001",
    "station": 7,
    "publicAnchor": "#truth",
    "researchAnchor": "#truth-epistemology",
    "plain": "MN 95《商伽經》指出信仰、喜好、口傳、推理與見解忍可都可能有真有假，要求先「守護真理」不獨斷，再走「發現」與「證達」三階梯。",
    "proposition": "MN 95 提出五種認知依據皆具「可真可偽」雙重結果，並區分守護真理、發現真理、證達真理三階段。",
    "type": "文本記載／認識論架構",
    "assessment": "強",
    "reason": "巴利 MN 95:14–21 原文直接讀取核實。",
    "directSupport": "MN 95:14.3–15；MN 95:20–21。",
    "counterEvidence": "梵文殘片 SHT 25 等線索未取得完整對讀全文，故依現行核對層級標 P2。",
    "limitations": "經中第三階梯「直接體證究竟真理」屬宗教修習實踐宣稱，不等於科學實驗室可重複測量的客觀事實。",
    "alternatives": "即便不接受宗教究竟解脫論，「區分個人信念與唯此真實獨斷」仍為公共理性對話的重要準則。",
    "dependency": "單一完整核對之巴利早期經本。",
    "scope": "「相信」與「知道」的認識論邊界。",
    "openQuestions": "吐魯番梵文殘片對三階梯段落的保存狀況。",
    "evidenceIds": [
      "E10"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題的獨立早期傳承尚未充分確認，不能作為共同教法。",
    "scopeReview": "PENDING／單派或傳承待定",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-001",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#ashoka-inscriptions",
    "plain": "藍毘尼阿育王石柱證明西元前3世紀已認定該地為釋迦牟尼誕生地，但不證明出生年份或走七步神話。",
    "proposition": "藍毘尼、拜拉特、尼迦利薩格爾與分裂詔令四筆阿育王碑銘具極高歷史實物可信度，但各自僅支持有限的具體歷史命題。",
    "type": "考古實物",
    "assessment": "極強",
    "reason": "有實物石柱／岩刻、1896 ASI 與 1925 Hultzsch 拓印圖版、婆羅米古文字學與王朝紀年交叉支持。",
    "directSupport": "Hultzsch (1925) CII Vol. I；UNESCO World Heritage 666；ASI 1896 plates。",
    "counterEvidence": "將碑銘說成「證明佛傳全部故事或全部現存佛經已存在」屬於過度推論。",
    "limitations": "碑銘年代約前3世紀中葉，仍晚於佛陀入滅約一至一個半世紀。",
    "alternatives": "藍毘尼究竟是否為歷史喬達摩出生地，抑或前3世紀已形成之聖地傳統，史學僅能確認後者為確證。",
    "dependency": "獨立於宗教傳世文獻的王朝實物檔案。",
    "scope": "限定於前3世紀孔雀王朝宗教政策、聖地與受推薦教法名稱。",
    "openQuestions": "藍毘尼更早於阿育王前之考古建築層（如 Maya Devi 廟早期木構研究）仍具學術爭議。",
    "evidenceIds": [
      "E11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-002",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#ashoka-inscriptions",
    "plain": "藍毘尼石柱第2行刻有「Budha Sakyamunī」婆羅米文字樣並記載減稅，確證前3世紀王室已稱釋迦牟尼為誕生於該地之歷史／受紀念人物。",
    "proposition": "Rummindei 婆羅米文五行銘文於阿育王在位第20年立石，確證孔雀王朝承認藍毘尼為釋迦牟尼生處聖地並予減稅優惠。",
    "type": "考古碑銘實物",
    "assessment": "極強",
    "reason": "本輪讀回 Hultzsch (1925) pp.164–165 公開轉寫與英譯，第1–5行；未重新逐字核對拓片或石面。",
    "directSupport": "ASI 1896 Rummindei plate (Public Domain)；Hultzsch CII Vol. I.",
    "counterEvidence": "無實物異議；僅後世神異出生情節無法由此五行列字證實。",
    "limitations": "石柱約前249年刻立，晚於歷史佛陀本人約一至兩世紀，並非出生當日檔案。",
    "alternatives": "顯示前3世紀時「釋迦牟尼誕生於藍毘尼」已是公開紀念傳統。",
    "dependency": "婆羅米文古文字學與王朝紀年。",
    "scope": "藍毘尼聖地與孔雀王權支持之實物證明。",
    "openQuestions": "更早木構遺蹟與前3世紀前藍毘尼聚落年代定位。",
    "evidenceIds": [
      "E11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-003",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#ashoka-inscriptions",
    "plain": "阿育王拜拉特（Calcutta-Bairāt）碑銘第6行推薦《對羅睺羅關於妄語的教誡》，與巴利 MN 61 及漢譯 MA 14 構成罕見的「石刻×傳世經典」跨材料互證。",
    "proposition": "Hultzsch (1925) 所刊拜拉特八行花崗岩碑文證明前3世紀王權曾公開推薦僧俗研讀七項佛教法門。",
    "type": "考古×文獻交叉實證",
    "assessment": "極強",
    "reason": "本輪讀回 Hultzsch (1925) pp.172–174 公開轉寫第4–8行；第5–6行題名跨行。MN61／MA14 的限定對讀見 E08，非逐字碑文相同。",
    "directSupport": "CII Vol. I Calcutta-Bairāt plate (IMG01-C)；MN 61；MA 14。",
    "counterEvidence": "碑文只列七項法門題名與主題提示，未刻印經典全文。",
    "limitations": "無法證實今日巴利本或漢譯本每句用字已在前3世紀定稿。",
    "alternatives": "反映前3世紀已有可辨識的特定主題誦本（mātikā／經題）供集體傳誦。",
    "dependency": "實物岩刻拓本與巴漢早傳平行經。",
    "scope": "前3世紀特定早期佛教教誡存在證據。",
    "openQuestions": "其餘數項推薦法門在四阿含／五部尼柯耶中的唯一對應歸屬。",
    "evidenceIds": [
      "E11",
      "E08"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-004",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#ashoka-inscriptions",
    "plain": "尼泊爾尼迦利薩格爾石柱記載阿育王將「拘那含佛」塔擴至兩倍，支持前3世紀已有過去佛紀念與佛塔信仰；碑文未確認塔內實際舍利。",
    "proposition": "Nigālī Sāgar 四行婆羅米文石刻確證孔雀王朝時期佛教已發展對「過去佛（Konākamana）」之佛塔崇拜。",
    "type": "考古實物",
    "assessment": "極強",
    "reason": "本輪查閱 Hultzsch 1925 校錄的四行碑銘介紹：前兩行為灌頂後14年擴塔；後兩行起首殘缺，英譯有據藍毘尼碑補字。未重新驗拓。",
    "directSupport": "IMG01-D Nigali Sagar Pillar；Hultzsch CII Vol. I.",
    "counterEvidence": "將過去佛信仰誤讀為證實其神話傳記為歷史事實。",
    "limitations": "證明前3世紀已流行「多佛（過去佛）」觀念，而非證明存在過神話年代的無量劫過去佛。",
    "alternatives": "呼應早中期佛教宇宙史與佛塔供養實踐早於大乘興起即已出現。",
    "dependency": "孔雀王權在位第14及20年紀年石刻。",
    "scope": "前3世紀過去佛佛塔崇拜實物證明。",
    "openQuestions": "原塔基址具體早期建築階段與擴建痕跡。",
    "evidenceIds": [
      "E11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-005",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#ashoka-inscriptions",
    "plain": "鹿野苑等處僧團分裂詔令顯示阿育王曾動用世俗政權處分破僧者，但這不能直接證實南傳《善見律》《島史》關於第三次結集的全部細節。",
    "proposition": "Sārnāth Schism Edict D–H 段記破僧者改穿白衣並住於非僧居處、命僧尼及在家眾知悉；證明王權發布行政命令，不證明執行率或第三次結集細節。",
    "type": "考古實物／政治史",
    "assessment": "極強（王權干預）／弱（獨立證實第三次結集會議全貌）",
    "reason": "本輪讀回奧斯陸大學 Bibliotheca Polyglotta（vid=377）Hultzsch 校錄 D–H 段；原文殘損及校補保留，不把命令當作執行收據。",
    "directSupport": "IMG01-E Sārnāth Pillar Inscription；Prebish (1974)。",
    "counterEvidence": "護教傳統將分裂詔令直接等同於華氏城第三次結集全紀錄。",
    "limitations": "石柱上部殘損，且未載任何「目犍連子帝須召開千人結集或編《論事》」字句。",
    "alternatives": "視分裂詔令為地區僧團統整政令，與各部派晚出編年敘事分開處理。",
    "dependency": "鹿野苑／桑奇／拘睒彌三地分裂詔令遺存對比。",
    "scope": "釐清王權行政干預實證與南傳第三次結集史書敘事之界線。",
    "openQuestions": "詔令頒布於阿育王在位何年及各地執行效力。",
    "evidenceIds": [
      "E11",
      "E16"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-006",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#gandhara-manuscripts",
    "plain": "犍陀羅樺樹皮卷（前1–後4世紀）是目前已知最古老佛教實物寫本群，須與斯里蘭卡前1世紀寫經的編年史記載分開。",
    "proposition": "現存大英圖書館、國會圖書館、Senior、Bajaur 與 Split 犍陀羅寫本提供公元前1至後4世紀書寫實物，而斯里蘭卡阿盧寺前1世紀貝葉僅見於後世編年史而不復存。",
    "type": "考古與寫本史",
    "assessment": "極強",
    "reason": "有大英圖書館 Or. 14915 實照、Split 般若樺皮測年報告 E72（74 CE校準值；25–43 CE及47–147 CE兩段區間）及《大史》編年史批判文獻支持。",
    "directSupport": "BL Or. 14915 (CC0)；LOC 2018305008；Falk & Karashima (2012)；Baums (2022)。",
    "counterEvidence": "部分民眾誤以為現存有前1世紀阿盧寺貝葉原件。",
    "limitations": "先前 LOC 2018305008 圖檔自動存取 HTTP 403；本輪讀回官方館藏文字，未重驗影像端點。採官方連結及既有 CC0 BL Or. 14915，並區分 RS 22 與 LOC 多佛寫本。",
    "alternatives": "斯里蘭卡編年史記載可能反映當地真實寫經記憶，只是實物因濕熱氣候與戰亂（含1848年焚毀）未留存至今。",
    "dependency": "物質測年與傳世編年史兩類不同性質證據。",
    "scope": "切分「考古實物現存年代」與「編年史追述年代」。",
    "openQuestions": "各批私人流出犍陀羅寫本的原始出土脈絡常因非科學盜掘而缺失。",
    "evidenceIds": [
      "E12",
      "E13",
      "E18"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-007",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#gandhara-manuscripts",
    "plain": "美國國會圖書館館藏編號 2018305008 犍陀羅樺皮卷屬公認最早實物手稿之一，官網標為 Public Domain Mark 1.0；本站未自動抓取圖檔僅因其對程式請求回傳 HTTP 403（ACCESS_BLOCKED）。",
    "proposition": "LOC 2018305008 收錄約前1至後1世紀《多佛說》相關犍陀羅語佉盧文寫本；館藏公開版權與自動化端點技術限制須嚴格分開記錄。",
    "type": "寫本館藏／授權與技術存取分立",
    "assessment": "強（公版權屬與館藏存在）／ACCESS_BLOCKED（自動取得）",
    "reason": "已多次實測 loc.gov/item/2018305008/ 與 loc.gov/resource/asianscd.2018305008/ 均對自動化請求返回 HTTP 403，同時依搜尋與官方著錄確認該藏品為 Public Domain Mark 1.0；遵守不繞過原則並改嵌入 CC0 大英圖書館 Or. 14915。",
    "directSupport": "LOC Catalog 2018305008 & Press Release prn-19-073；BL Or. 14915 (CC0)。",
    "counterEvidence": "將 HTTP 403 誤解為「美國國會圖書館主張現代私有版權禁止看圖」（錯！係反爬蟲 WAF 阻擋而非著作權禁止）。",
    "limitations": "在本站自動化建置中無法直接嵌入該館原始影像，讀者須親以一般瀏覽器點選官方連結開啟檢視。",
    "alternatives": "以 `ACCESS_BLOCKED`（保留 Public Domain Mark 1.0）精確標註，絕不偽寫為 `RIGHTS_DENIED`。",
    "dependency": "館藏線上入口技術機制與實物公開影像可得性。",
    "scope": "對應 IMG02-B 與 §5 史料存取規範。",
    "openQuestions": "國會圖書館日後是否釋出無阻擋之純靜態 Wikimedia 同步公開檔。",
    "evidenceIds": [
      "E12"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C08-008",
    "station": 8,
    "publicAnchor": "#evidence",
    "researchAnchor": "#gandhara-manuscripts",
    "plain": "古寫本不只保存經，還有大乘、註釋與論書；一卷、一片與一部完整經典不是同一計數單位。",
    "proposition": "Baums 2022（pp.1–9）呈現犍陀羅寫本的不同體裁、保存格式及跨語傳本關係；寫本年代不等於內容初創年代。",
    "type": "現代寫本文獻研究",
    "assessment": "強（已讀研究所列實物群與文獻比較）",
    "reason": "作者公開全文正文、1994年收購紀錄敘述及寫本分類已讀，部分頁面影像亦核對。",
    "directSupport": "E59，pp.1–3、5–8：收藏史、數量、阿含材料、法句、大乘及註釋論書。",
    "counterEvidence": "多數近代取得寫本缺乏科學發掘脈絡；資料零散，不能據現存樣本排除其他傳本。",
    "limitations": "未逐卷驗字、複核個別測年或核查全部引文；2022年回顧不代表2026年總量。",
    "alternatives": "共同文本可源自古老共同傳承或後續交流；現存版本差異不必然代表特定宗派造假。",
    "dependency": "學者整理的寫本資料、版本比較與物質保存條件。",
    "scope": "原稿 early L147、149、151、157–161，限所列研究明示範圍。",
    "openQuestions": "更多寫本的精確出土脈絡、文本初創年代、完整跨語校勘。",
    "evidenceIds": [
      "E59"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C09-001",
    "station": 9,
    "publicAnchor": "#transmission",
    "researchAnchor": "#oral-transmission",
    "plain": "早期口傳既透過集體合誦與定型句維持高度紀律，又在跨區域與長時期流傳中產生增刪、改寫與編輯痕跡（十一個影響因素）。",
    "proposition": "結合 Wynne (2004) 的集體背誦保守性與 Allon (2022) 及臺灣定型句比較研究，可見「核心穩定、邊緣異文與模板化編輯」並存。",
    "type": "文獻比較／口傳史",
    "assessment": "強",
    "reason": "已讀 Allon (2022) PMC 全文、Wynne (2004) PDF 及臺灣佛學期刊目錄／摘要線索。",
    "directSupport": "Allon (2022) PMC8789374；Wynne (2004)；越建東 (2007)；溫宗堃 (2010)。",
    "counterEvidence": "「完全像錄音機一字不改」與「純屬任意編造傳話」兩種極端說法皆不符合比對證據。",
    "limitations": "無法對全部經典給出量化保存百分比；本頁互動模型僅為教學示意，非歷史機率。",
    "alternatives": "「存活者偏差」解釋為何許多失傳部派僅剩競爭對手的側面描述。",
    "dependency": "跨部派寫本與現存各語文藏經比較。",
    "scope": "解釋經典何以既保留早期核心、又出現多樣差異（對應原 TXT T02 十一因素與 V02 六步模型）。",
    "openQuestions": "單一異文究竟源於口傳記憶偏差、翻譯選擇或有意宗派編輯，多數個案無法單獨斷定。",
    "evidenceIds": [
      "E14",
      "E14B"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C10-001",
    "station": 10,
    "publicAnchor": "#history",
    "researchAnchor": "#historical-buddha",
    "plain": "歷史學大致接受西元前5世紀曾有一位名為喬達摩的修行導師，但王子細節、29/35/80歲數字、神異誕生與精確佛滅年份均無定論。",
    "proposition": "釋迦牟尼存在與活動於古印度沙門環境有高可信度；具體生平年表與神通神話屬傳統宗教敘事，且佛滅年代學界尚無單一年份共識。",
    "type": "歷史事實與界線",
    "assessment": "強",
    "reason": "綜合 SEP (Buddha)、Bechert/Gombrich 短紀年研討及阿育王前3世紀紀念碑銘。",
    "directSupport": "SEP entries/buddha；Bechert/Gombrich（部分學者推算約前405年）；藍毘尼石柱。",
    "counterEvidence": "傳統南傳佛曆（前544／543）與部分漢藏／西方教科書（前486／483）仍廣泛流傳。",
    "limitations": "沒有同時代（前5世紀）文字或考古碑銘直接記錄釋迦牟尼生卒年。",
    "alternatives": "採約西元前5世紀區間（前600–400沙門背景中）最符合現有考古與文獻交集。",
    "dependency": "結合反推阿育王年代與律藏王統譜系之推算，推算前提本身存有不確定性。",
    "scope": "涵蓋原 TXT T04 全部十列生平可信度評估。",
    "openQuestions": "前5世紀中葉與前4世紀初之間的確切入滅年代。",
    "evidenceIds": [
      "E15",
      "E15B",
      "E11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
    "scopeReview": "EXTERNAL／考古／方法候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C10-002",
    "station": 10,
    "publicAnchor": "#history",
    "researchAnchor": "#chronology",
    "plain": "佛教兩千五百年的十二時期發展可由考古與各語文史料相互印證，但各地區發展並不同步。",
    "proposition": "自前6世紀沙門運動至現代全球禪修與心理學化之十二時期概略時間軸，具不同層級之史料支持度。",
    "type": "歷史綜述",
    "assessment": "極強（近世）至 中（早期斷層）",
    "reason": "各時期均有獨立考古或區域文獻支持（除佛滅後至阿育王前約一個半世紀為中度推論斷層）。",
    "directSupport": "Fogelin (2015)；Tansen Sen (2015)；Gethin (1998)；McMahan (2008)。",
    "counterEvidence": "部分舊說以單線「印度→外地」傳播取代多區域雙向回流。",
    "limitations": "時間區間為現代學術約略斷代，不可直接換算單一宗派佛曆。",
    "alternatives": "不同地區（如斯里蘭卡、犍陀羅、江南、西藏）各自有不同的高峰與衰退時間。",
    "dependency": "綜合考古定年與各地編年、正史紀錄。",
    "scope": "涵蓋原 TXT T03 全部十二時期列。",
    "openQuestions": "中亞部分早中期佛教王國的精確考古層位定年持續更新中。",
    "evidenceIds": [
      "E15",
      "E15B",
      "E18",
      "E25",
      "E26",
      "E29"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C10-003",
    "station": 10,
    "publicAnchor": "#history",
    "researchAnchor": "#councils",
    "plain": "四次結集不能當成「佛陀剛入滅就一次定稿全部佛經」；阿育王第三次結集主要見於南傳史書，不同傳統的「第四次結集」甚至是不同事件。",
    "proposition": "各律藏與編年史對一至四次結集記載歧異，第一次結集細節爭議極大，第三次結集非各部派共認，第四次結集在南北傳所指不同。",
    "type": "歷史批判",
    "assessment": "強",
    "reason": "巴利 Kd21、Kd22 與法藏部 T1428 卷54直接對讀（E56）。第一結集共同記阿難、優波離，但五部及兩分別與四分律所列三藏編排不能等同；富樓那敘事有異。第二結集兩本記毘舍離十事與七百結集，但無法證實精確年數、史實機率或立即分裂。《島史》《大史》《大唐西域記》及碑銘另按來源層級區分（E35、E11）；Prebish (1974) 僅讀摘要。E57、E58 另比較後世使團敘事、八萬四千塔／僧院與阿育王第十三大岩詔；碑銘所稱王室法勝不等於確證佛教僧侶名冊。",
    "directSupport": "E56：Kd21 1.2.2–7、1.4.3–14、1.6.1–6、1.7.7–37、1.8.8–19、1.11.1–7；Kd22 1.1.1–18、2.8.126、2.9.1；T22.968a02–968c28、971b26–971c02。第三、四次敘事參 E35；鹿野苑分裂詔令參 E11；現代研究摘要參 E16。《善見律》仍待逐段對讀。E57：《島史》VII.7、10–12、VIII.1–13；增廣《大史》XII.1–9；T50.147c14–23。E58：第十三大岩詔 Dhammika 1993 譯文指定段，參第五及第十二大岩詔。",
    "counterEvidence": "共同結集框架可能保留集體誦法記憶；Kd21 1.11.1–7 的富樓那保留親聞，T22.968b28–968c17 另載八事爭議，皆不足以支持第一次會議已完全消除異本。",
    "limitations": "缺乏能獨立證明各次會議詳情的同時代檔案。斯里蘭卡所查兩史書段未用第四次結集稱呼；玄奘記載的赤銅寫論尚非親驗實物。使團兩部編年史有地名與編輯差別，碑銘未列僧侶名冊；八萬四千塔或僧院的敘事不是考古普查。",
    "alternatives": "宜將結集視為長時期「漸進匯編」過程的傳統敘事縮影。",
    "dependency": "各派律藏後附篇、數百年後的編年史及旅行記；《島史》與《大史》的近同敘事不能算成兩個獨立目擊證詞。",
    "scope": "涵蓋原 TXT T05 全部四次結集列。",
    "openQuestions": "第二次結集與根本分裂是否直接因果相連。",
    "evidenceIds": [
      "E16",
      "E11",
      "E35",
      "E56",
      "E57",
      "E58"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C10-003-R9-01",
      "C10-003-R9-02"
    ]
  },
  {
    "id": "C11-001",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#school-schism",
    "plain": "古代十八或二十部派名單互有矛盾；現代上座部不等於古代全部上座系，大乘也不是由大眾部直接分出的單一宗派。",
    "proposition": "根本分裂時間與原因在不同宗派史書中各有說法（十事非法、大天五事、戒律增廣），Nattier/Prebish 推論早於阿育王且偏重戒律擴增爭議。",
    "type": "部派史",
    "assessment": "強",
    "reason": "綜合比較《島史》、說一切有部論書與《舍利弗問經》T1465 並引 Nattier & Prebish (1977)。",
    "directSupport": "Nattier & Prebish (1977)；T1465；古七類部派特色紀錄。",
    "counterEvidence": "許多已消失古部派（如犢子部、經量部部分主張）僅能透過競爭對手批評文獻間接得知，具嚴重的存活者偏見。",
    "limitations": "無法畫出精確無誤的單線分家樹狀圖。",
    "alternatives": "「交織網絡／河道」比單線家譜更能反映古代僧團跨區交流的實況。",
    "dependency": "後世部派史書各自重構。",
    "scope": "涵蓋原 TXT T08 七大部派與 V01 傳承關係圖。",
    "openQuestions": "多數消失部派的原始完整律藏與經藏尚未出土。",
    "evidenceIds": [
      "E16"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C11-002",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "四諦、八正道、無常、無我、緣起、五蘊、戒律、禪定、貪瞋癡、業輪迴教義與涅槃等十一項有強跨傳承支持，完整阿毘達磨則較晚；但古老不等於科學證實輪迴。",
    "proposition": "《無我相經》（SN 22.59、SA 34、犍陀羅 Senior 22 等）顯示五蘊無我為早期共同核心，惟各語本平行程度與片段保存狀況有異。",
    "type": "教義比較",
    "assessment": "極強（文本早期性）／無法判定（超自然實存）",
    "reason": "已實讀 SN 22.59、SA 34 原文，另讀 Allon (2020) 指定比較、轉寫與重建段落；RS22.02 寫本不等於佛陀在世錄音，亦不證明輪迴客觀實存。",
    "directSupport": "SN 22.59；SA 34 (T99, 7c13–8a4)；RS22.02 r.8–30；Allon (2020), pp.214–223、228–233；梵文 CPS §15、SBhV I 138–139（研究索引）。",
    "counterEvidence": "SA 34（T02.7c15–18）現存『得／不得』與 SN 22.59:2.2–5 的控制論證表面相反；保留原文並待校其他底本及校記。Allon (2020), pp.214–216 指 RS22.02 缺 §16–17 全部時空分類段，抄寫遺漏或當地傳本差異皆可能；pp.218–223 顯示解脫公式及結尾順序亦有別。不得宣稱五份完全逐字等同的獨立經本。",
    "limitations": "共同來源亦可能反映部派分化前之共同編集層，而非佛陀在世原話錄音。",
    "alternatives": "三大傳統（南傳、漢傳、藏傳）十項比較顯示各派皆有早期遺產與後世文化政治再造，沒有一派能證明完整原封未改。",
    "dependency": "早期跨語言共同祖先層。",
    "scope": "涵蓋原 TXT T06 十二項教義與 T22 三大傳承十項比較。",
    "openQuestions": "藏譯無我相經相關律藏段落與巴漢本的細微字句比較待進一步全文核對。",
    "evidenceIds": [
      "E17",
      "E17B",
      "E14"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-002-R9-01",
      "C11-002-R9-02",
      "C11-002-R9-03"
    ]
  },
  {
    "id": "C11-003",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "SN 56.11／SA 379 共有四聖諦及三轉十二行；SN 12.2／SA 298 共有緣起骨架。SN 45.8／SA 783 共見八正道（部分對應），MN 10／MA 98 共見四念住。須分開各組文本，不能把一部的細節移到另一部。",
    "proposition": "巴利 SN 56.11 與漢譯 SA 379 共有四諦及三轉十二行，但 SA 379 未明列巴利經開首的二邊、中道及八支；緣起另由 SN 12.2 與 SA 298 對照，八正道另由 SN 45.8／SA 783 核對，四念住另由 MN 10／MA 98 核對。",
    "type": "跨傳承早期核心比較",
    "assessment": "極強（早期文本核心性）／無法判定（超自然業報實驗實存）",
    "reason": "2026-11-30 直接讀回 SuttaCentral 巴利原典及 CBETA XML：SN 56.11／SA 379、SN 12.2／SA 298、SN 45.8／SA 783、MN 10／MA 98；各組核證範圍見原稿 L257、259–261 的逐單元紀錄。",
    "directSupport": "SN 56.11；SA 379 (T02.103c13–104a29)；SN 12.2／SA 298 (T02.85a11–85b20)；SN 45.8／SA 783 (T02.202c12–29)；MN 10／MA 98 (T01.582b07–584b29)。",
    "counterEvidence": "SA 379 與 SN 56.11 同置鹿野苑，但前者未明列二邊、中道及八支；SA 298 的無明及名色定義與巴利本有別；SA 783 為阿難答問而非 SN 45.8 的同一完整定義；MA 98 增有身念處的禪定等材料。",
    "limitations": "共有核心亦只達早期共同編集層，不等於前5世紀錄音。",
    "alternatives": "早期核心（四諦、八正道、無常、無我、緣起、五蘊）為跨部派交集，而非某單一宗派獨占財產。",
    "dependency": "上座部巴利本與說一切有部漢譯雜阿含平行對照。",
    "scope": "涵蓋原 TXT 第五章與 v1.1 原列 SN 56.11 / SA 379 / SN 12 來源恢復。",
    "openQuestions": "SN 12 全相應 93 經與漢譯雜阿含因緣相應各篇的完整逐句異文矩陣尚待另行逐條展開。",
    "evidenceIds": [
      "E17",
      "E14"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-003-R9-01",
      "C11-003-R9-02"
    ]
  },
  {
    "id": "C11-004",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "早期經典中的中道、三學與解脫有跨傳承支持；緣起公式不是所有平行經都逐支相同。",
    "proposition": "SN12.15／SA301、DN33／DA9、SN22.59／SA34 支持中道、三學及解脫教導；SN12.2 與 DN15／DA13／MA97 的對讀顯示緣起公式有異。",
    "type": "跨傳承原典比較",
    "assessment": "強（所核共同內容與差異）；最初公式仍未能判定",
    "reason": "直接讀回巴利 Mahāsaṅgīti 與 CBETA XML 固定 blob。並參 Dhivan Thomas Jones（2024）《Dependent Arising》§3、§6（本輪限定相關段落，非全文校讀）：https://www.saet.ac.uk/Buddhism/DependentArising 。",
    "directSupport": "SN12.15:2–3／SA301 T02.85c17–86a03；DN33:1.10.114–115／DA9 T01.50a28–50b01；SN22.59:11.2–12.3／SA34 T02.7c27–8a04；DN15:2.1–3.1／DA13 T01.60b13–29／MA97 T01.578b23–c05。",
    "counterEvidence": "SN56.11 的中道避欲樂與苦行，SN12.15 的中道避有無二邊；SA301 加記迦旃延成阿羅漢。DN15 的名色緣觸且識、名色互為條件；DA13 此段列十二支；MA97 此段用受字對應取義。不同不是年代先後的充分證據。",
    "limitations": "僅核所列段落與原稿有限命題；不證明實際證果、所有經本的逐字相同或某一緣起公式最先出現。",
    "alternatives": "短式可出自教學節略、不同編集或其他傳承；長式也可在早期共同流傳。不能只依長短建立單線年代。",
    "dependency": "共同傳承背景下的多語保存，不是四名完全獨立目擊者。",
    "scope": "原稿 early L233、235、242、243 的限定核證。",
    "openQuestions": "緣起各部派梵、藏及犍陀羅證據、原始公式的歷史重建與不同古註詮釋仍須深入考證。",
    "evidenceIds": [
      "E33",
      "E17"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-004-R9-01"
    ]
  },
  {
    "id": "C11-005",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "現存兩套七論的編成及部分論辯立場不同；完整部派阿毘達磨體系是歷史發展的成果，而非可證的佛陀逐字講稿。",
    "proposition": "兩套論藏不同書目、共享分析方法及部分相反論證，支持部派佛教對經律已有材料進一步分類、解釋與辯論的歷史模型。",
    "type": "後期論典原文／歷史推論",
    "assessment": "強（完整體系後續發展）；個別早期材料及作者待查",
    "reason": "核對 SuttaCentral 的《法集論》《論事》相關段落、CBETA《識身足論》及七部相關書目。Noa Ronkin（2026 修訂）《Abhidharma》§1–1.2 所述形成史與共同方法已讀，並非聲稱讀完條目或十四部全論：https://plato.stanford.edu/entries/abhidharma/ 。",
    "directSupport": "ds1.1:1.1–3.1 的善、不善、無記分類；kv1.1:1.1–2.7 的補特伽羅辯難；kv1.6:1.1–3.6 的有論質疑；T26.531a27–b16 的過未有無辯難與 T26.537b02–24 的補特伽羅辯問。早期 DN33／DA9 已見成組法數與三善、不善根。",
    "counterEvidence": "早期經律已有法數、問答、分析與解釋，兩論又可分享補特伽羅等辯題；因此書目不同並非證明所有論藏材料全是新造。SA301／SN12.15 的有無二邊亦不能直接等同後世三世實有的技術爭論。",
    "limitations": "不把傳統的作者、結集、天界說法認作現代史學已證，也不由後期編成否定其中任何實修價值；不是十四部逐字校勘或精確年代判定。",
    "alternatives": "早期分析性材料可能共享祖層；後期部派可依共同清單發展不同論書及論辯。同一宗派內亦可能有變化。",
    "dependency": "對比同源經律與部派各自論書；兩套傳本及現代研究不等於三個彼此獨立的目擊者。",
    "scope": "原稿 hist L227、early L245；兩套七論書目、選定原典及研究段落。",
    "openQuestions": "各論內部層次、早期母題的精確年代、《施設論》等殘缺或不同語本、結集傳統與出土實物的進一步查證。",
    "evidenceIds": [
      "E32",
      "E33"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C11-006",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六個古代傳承的比丘戒本都有四類重大戒條；共同規範與不同條文須逐項分開。",
    "proposition": "六傳承七戒本共同保存四波羅夷的戒條主題及不共住／不應共事等後果，但各本用語、細部條件及附帶敘事不同。",
    "type": "跨傳承戒本直接核對",
    "assessment": "強（所核四戒共同核心與異文）",
    "reason": "2026-11-30 直接讀回 SuttaCentral bilara-data published 巴利戒本及 CBETA xml-p5 master 五傳承六漢譯戒本；以各本具體四條定位核對，而非以宗派戒條總數推定同異。固定電子版 blob 逐本列於六傳承矩陣。",
    "directSupport": "巴利 pli-tv-bu-pm:9.1–12.4；T1429 T22.1015c06–21；T1422a T22.195a08–20；T1422b T22.200c20–201a06；T1436 T23.471a04–21；T1426 T22.549b27–549c24；T1454 T24.501a08–25。七本第四條均有除增上慢的限定；根本說一切有部第3條明列人或人胎。",
    "counterEvidence": "化地部 T1422a／b 有不共住／不應共事與盜戒文字差別；大眾部 T1426 在戒條後另附成佛年次、時地、人物等敘事；巴利本相應段只列戒條，不能以一本文字取代另一本文字。",
    "limitations": "核對的是比丘戒本四條，不是六部廣律逐卷校勘，也不認定制戒敘事、所有例外或現代僧團受戒制度已證實。",
    "alternatives": "共享的基本戒條可來自早期共同規範；戒本後續編輯、翻譯及傳承交流也可能造成共同或不同內容。",
    "dependency": "七戒本為六傳承相關材料，並非七個獨立歷史目擊者；戒本與本部廣律的版本關係仍須另核。",
    "scope": "原稿 early L186–191 六條書目列的傳承限定核證，另補四條重戒逐項定位；L193、195 仍待更完整制度與敘事史核證。",
    "openQuestions": "六廣律對盜戒門檻、斷命構成與例外、僧殘、財產、布薩、羯磨與比丘尼戒本仍待逐項研究。",
    "evidenceIds": [
      "E34"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-006-R9-01"
    ]
  },
  {
    "id": "C11-007",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六傳承廣律保存共同制戒目的，並不等於每一個制戒故事或制度細節相同。",
    "proposition": "六部廣律各有十項制戒利益的列舉；相近規範目的與不同排序、敘事位置可以同時存在。巴利律金銀戒另有明確捨物及僧團任命程序。",
    "type": "跨傳承廣律限定段落核對",
    "assessment": "強（所核文本共有與異文；非事件史證明）",
    "reason": "2026-12-01 讀取 SuttaCentral Mahāsaṅgīti pj1、np18 固定電子版，以及五部漢譯卷1十利段落；按各本具體文字和敘事前後位置對照，不以戒本數量推定廣律內容。",
    "directSupport": "巴利 pj1:5.11.31–32、np18:1.28.1、2.5–52、2.59.1–63；T1421、T1425、T1428、T1435、T1442 各卷1指定段。六本均重視僧團秩序、善行、信心及防治過患；巴利 np18 另記捨物、悔過及僧團指定處理者。",
    "counterEvidence": "四分律把信心項前置，五分律首列和合，巴利末列助益律，大眾部十利置於舍利弗問答且首戒故事名耶舍，其他所核本有須提那／蘇陣那等用名。",
    "limitations": "漢譯僅直接查讀指定章節的公開電子閱讀及鏡像，未校固定 XML 全卷；故事差異不足以確定何時增補，巴利金錢規定不能直接套用現代寺院會計或其他五部律。",
    "alternatives": "共同目的可能出自較早共享材料；整理、翻譯、口傳變化及傳承交流也可能造成所見異文。",
    "dependency": "六傳承並非六位獨立目擊者；電子閱讀及同一傳本的鏡像不是新證據。",
    "scope": "限定六部廣律十利與首戒敘事位置、巴利金錢捨墮與僧團任命；原稿 early L193、195 仍保留 INVENTORY_ONLY，尚未完成六部財產及羯磨全面核證。",
    "openQuestions": "五部漢譯相應金銀戒、布薩、羯磨及受戒程序的精確對讀；各本最早文本層及制戒故事成形時間。",
    "evidenceIds": [
      "E38"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C11-008",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六部廣律都限制個人收受金銀，但財物分類、處分及淨人開許不能一概而論。",
    "proposition": "金銀及代理收受規範有跨部派共同骨架；指定律條同時保存不同的罪級、財物用途與僧團處理程序，因此必須分傳本、財物、行為與例外判讀。",
    "type": "跨傳承廣律制度限定核對",
    "assessment": "強（指定戒條共同核心及異文；非當代法律裁定）",
    "reason": "2026-12-01 查閱六部廣律金銀相關指定段落，以五分律第30事對第29事的回指及 SAT 行號，對照巴利原文和其他四漢譯本；比較個人收受與捨物後僧團使用，不把共同戒語外推成完全相同制度。",
    "directSupport": "巴利 np18 指定段及 T1428卷8第18事、T1421卷5第29、30事、T1435卷7第18事、T1425卷10生色似色戒、T1442卷21第18學處。六本均規範直接或使人收受；五分律另有白二羯磨及不分給犯者的處分。",
    "counterEvidence": "十誦律將所列鐵等錢自取列突吉羅，並依寶物多寡處置；僧祇律有無盡物利息用途限制與疾病條件；四分律可交淨人且有施主不返還之處分；根有第18學處列十八種指示情形。",
    "limitations": "只限所核比丘廣律段落；不能推論全部比丘尼、寺院法人財產、現代帳戶、電子支付、捐贈或所有淨人行為。未逐字校勘漢文固定版本、根有完整捨悔流程或古代實際執行。",
    "alternatives": "規範可反映較早共同生活原則，也可因經濟、語言與制度演化而出現不同解釋；異文的存在本身不能確定各規定的早晚。",
    "dependency": "六傳承不是六份獨立事件實錄；同一漢譯的 CBETA、SAT 或維基文庫電子版也不是新的傳承。",
    "scope": "原稿 early L193 的限定制度研究方法核證；此例支持財物、集體決策及僧團管理可用各部廣律比較研究。L195 的制戒敘事形成年代尚未核定。",
    "openQuestions": "六部布薩與羯磨定數、受戒及僧團財產法的全面比較；根有捨悔細則及相關商業例外；各文本層的形成時間。",
    "evidenceIds": [
      "E39"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "C11-009",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六傳承布薩材料保存四人誦戒、二三人相向、一人自行作法的共同骨架，但布薩定數不等於全部羯磨定數。",
    "proposition": "比較各本指定布薩段落，可辨認依實際到場人數改變作法的共同結構；缺席傳達清淨、其他僧事及受具足戒須另核個別條件。",
    "type": "跨傳承廣律制度限定核對",
    "assessment": "強（指定段落共同制度及差異；非現行儀式認證）",
    "reason": "2026-12-01 直接核讀巴利 Kd2、四分律卷36、五分律卷18、十誦律卷22、摩訶僧祇律卷27及根有百一羯磨卷3指定段落；巴利與百一羯磨以固定電子版核對，另四本以公開原典電子閱讀。",
    "directSupport": "巴利 Kd2:26.1–10；T1428卷36說戒揵度下；T1421卷18布薩法；T1435卷22布薩法；T1425卷27四布薩與四說；T1453 T24.469a21–b09。六傳承呈現四、二三、一人的相應作法。",
    "counterEvidence": "巴利 Kd2:26.10 禁用傳達清淨替代不足定數；三人清淨布薩與二人作法的宣告程序有別。根有百一羯磨 T24.469a17–20 區分布薩與其他羯磨，並於469b10–24分別處理憶罪及疑罪。各本不能合併為同一套逐字儀軌。",
    "limitations": "只核指定比丘布薩段落及根有羯磨材料，不證明所有羯磨的定數、結界、僧籍資格、缺席代理、比丘尼作法或當代受戒效力。四本漢譯未固定XML逐字校勘；無法由現存規範確定佛世逐字原說。",
    "alternatives": "共同結構可反映早期僧團共同生活規範；不同措辭、程序與例外仍可能經不同傳承發展。",
    "dependency": "六傳承並非六份獨立佛世事件紀錄；根有材料本次用百一羯磨 T1453，並非聲稱已核完整根有廣律 T1442。",
    "scope": "補充原稿 early L193 的已核制度研究方法；未增加原稿核證單元，L195仍待核。",
    "openQuestions": "逐本核其他羯磨定數、結界、受戒及代理條件；根有布薩事其他版本；各本制戒敘事年代。",
    "evidenceIds": [
      "E40"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-009-R9-01"
    ]
  },
  {
    "id": "C11-010",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "羯磨不是人數越多就必然有效；古代不同作法有不同定數及資格要求。",
    "proposition": "四部所核總表共享四、五、十、二十人的制度骨架，另兩部直接記邊地五人受具開許；共同定數不等於各本完整程序相同。",
    "type": "跨傳承羯磨制度限定核對",
    "assessment": "強（指定總表與例外；非現代受戒認證）",
    "reason": "2026-12-01 直接核讀 Kd9:4.1–2、T1428卷44、T1425卷23、24、T1453 T24.468b12–19；另核 T1421卷21、T1435卷56及相關 T1441卷7。按材料層級分開總表與局部例外。",
    "directSupport": "巴利 Kd9:4.1–2；T1428卷44瞻波揵度；T1425卷23、24；T1453 T24.468b12–19；T1421卷21；T1435卷56；T1441卷7（另部律學材料）。巴利、四分、根有羯磨文獻明列四人排除受具、自恣、出罪等作法；大眾部另將尼薩耆列入五眾作法。",
    "counterEvidence": "大眾部卷24的五眾作法包括尼薩耆；卷23另列和上、受具者、與欲者等足數問題。巴利 Kd9:4.2與四分卷44明示部分人不合足數。人數達標不等於作法有效。",
    "limitations": "五分、十誦僅直接核對邊地受具例外；T1441是相關律學文獻，非十誦律同一段。其他漢譯指定卷未完成固定XML全本逐字校勘；不外推當代宗教法效力。",
    "alternatives": "共有定數可能保留較早共同僧團生活規範；對個別作法的分配、資格與例外仍可能隨傳承編纂而異。",
    "dependency": "六傳承不是六份佛世目擊紀錄；同部派相關羯磨文獻或電子鏡像不應重計。",
    "scope": "補充已核 early L193 制度研究方法；本次不因新增命題重複計入原稿核證。",
    "openQuestions": "五分與十誦完整羯磨總表、各部結界及授戒儀式、比丘尼二部受戒與年代形成另核。",
    "evidenceIds": [
      "E41"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-010-R9-01"
    ]
  },
  {
    "id": "C11-011",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "古代僧團界域用來確定共同作法範圍；畫在圖上的線或符合某一人數，不能單獨證明羯磨成立。",
    "proposition": "六傳承指定原典材料均已直接核讀，見共同作法與界域規範；各傳本界量、跨河條件、未結界及避難制度不可互相代換。",
    "type": "跨傳承結界制度限定核對",
    "assessment": "強（六傳承指定原文，非全卷校勘）",
    "reason": "2026-12-01 直接核讀 Kd2:6.1–2、7.1–2、12.5–7、13.1–2、T1428卷35、T1421卷18、T1453 T24.467a17–468a29；追加 CBETA 固定電子版 T1435 T23.158b07–17、159a08–22 及 T1425 大正藏卷8 T22.295b12–27、296a16–296b07。",
    "directSupport": "巴利 Kd2:7.1 最大三由旬、7.2跨河須常船橋、13.1–2禁止後界相涉及覆蓋；五分卷18三由旬及水中自然界；四分卷35同說戒跨河船橋及合界先解舊界；T1453 T24.467c12–28兩瑜膳那半、468a01–29重結及橋梁條件。十誦先捨原界再縮廣、未作法界另依聚落或方一拘盧舍；僧祇指定廣界段列跨河三處、河中有洲五處羯磨，避難段列移界及突發危難例外。見 E45。",
    "counterEvidence": "百一羯磨指定大界定量與巴利、五分不同；四分指定段未列相同三由旬上限；僧祇的避難界不能當作一般大界通則；十誦未結界的一拘盧舍與已作法界的一至十拘盧舍不得混同。",
    "limitations": "巴利、T1453、T1435、T1425 固定電子版，四分與五分公開原文指定段；本輪取得兩部 XML 正文並核對指定上下文。未校全部異本或整卷，未判規則形成年代，古代單位不作現代定值換算，不裁定現代宗教法效力或現代涉水安全。",
    "alternatives": "相似界域規範可反映共同僧團生活需要；各傳本不同細目可能反映後續整理或地方制度，不能僅憑差異指定哪一條為佛世原話。",
    "dependency": "同源電子轉載不計獨立證人；百一羯磨是根有律相關羯磨文獻，不宣稱本輪根有廣律全卷校勘。",
    "scope": "補充已核 early L193 的制度研究方法，非新增已核原稿單元；原稿核證計數不變。",
    "openQuestions": "十誦、僧祇其他相關結界段及根有廣律平行段、古代度量與地區異文、比丘尼界及後世水界論爭須另核。",
    "evidenceIds": [
      "E45"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "C11-012",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "比丘尼僧團如何形成？八敬法與後來的二部受戒規範，須看不同傳本實際記載。",
    "proposition": "六傳承指定律典材料可比較比丘尼創立敘事、八敬法及受具程序；相關內容有共同制度議題，但不同版本的排列、條文與受具形式不能視為完全相同。",
    "type": "跨傳承比丘尼制度限定核對",
    "assessment": "強（指定原典的比較；歷史形成仍待核）",
    "reason": "前輪 PR 直接核讀巴利 Kd20、四分與五分指定段；2026-12-01 接續從 CBETA 固定電子版直接讀十誦、僧祇、根有雜事及百一羯磨指定上下文，定位及版本見 E46。",
    "directSupport": "巴利 Kd20、四分及五分的指定段承認女性四果；根有雜事 T24.350c07–09 明說可得第四沙門果。十誦 T23.410a21–26 列八重法、遣使與白四羯磨；僧祇 T22.473a28–c26 及根有百一羯磨 T24.462b23–463a14 保存不同的二部程序。",
    "counterEvidence": "十誦限八重法受具為初一人；根有雜事記大世主及五百釋女。僧祇第四敬法涉及先受食床褥；十誦第七法為問經律論先獲允許；根有第一法為求近圓。百一羯磨指定程序至少十苾芻、十二尼，與僧祇所述依序向兩眾作法不能合併為單一規則。",
    "limitations": "六傳承僅指定段；巴利、四分、五分沿前輪固定版本核讀收據；本輪新增四個固定 CBETA blob 的指定段核讀。未核藏譯梵文、全部戒條或僧祇所指線經全文；不從現存文本的敘述順序推定實際歷史年代，不裁決八敬法原始性或現代受戒。",
    "alternatives": "共同制度議題可能反映較早的僧團規範；不同敘事與程序也可能反映傳承編輯、制度發展或文本語境。不能只憑順序不同決定哪一本保留佛陀逐字原話。",
    "dependency": "六傳承不等於六個獨立目擊者；根有雜事及百一羯磨是同一傳承相關文獻，電子轉載亦不重計。",
    "scope": "補充已核 early L193 的制度研究方法；不重複增加885個原稿核證分子。",
    "openQuestions": "僧祇所指線經、其他部派學戒及受具細節、根有藏譯梵文對應、八敬法形成史與歷史反證仍待核。",
    "evidenceIds": [
      "E46"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C11-013",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "八敬法的共同制度、個別戒條與制戒故事，不等於已確定同一制定時間。",
    "proposition": "巴利Kd20的相關敬法與比丘尼波逸提52、56、57、59、63、64存在制度重疊；61提供懷孕授具的敘事背景。戒條、故事、解釋、例外及罪責和作法效力須分開。",
    "type": "律典內部比較及形成史假說",
    "assessment": "強（指定文本所見）；形成年代未定",
    "reason": "2026-12-01從SuttaCentral bilara-data published Mahāsaṅgīti讀取Kd20及七個完整JSON戒條，固定blob及段落見E47與共用展牌；另直接讀E48指定研究段。",
    "directSupport": "Kd20:1.4.5–19與Pc52:1.29.1、Pc56:1.16.1、Pc57:1.15.1、Pc59:1.11.1、Pc63:1.41.1、Pc64:1.36.1有相關規範；Pc56:2.2列例外，Pc63:2.2.1–6及Pc64:2.18.1、2.19–23分依法與非法羯磨及授戒者的罪責。",
    "counterEvidence": "Pc61懷孕授具敘事、若干傳本未在對應敬法列二年學戒支持形成史問題；Pc63:1.2–5的批評已提到二年六法，故不能以其敘事單向證明規範未存在。",
    "limitations": "此批只核巴利指定文本；六傳承創立異文沿E46限定證據。未完成各部尼戒平行全本、2016專著全文或PDF頁面影像。故事並非佛世獨立實錄；不作當代授戒裁決。",
    "alternatives": "部分敬法表述可能後增；也可能先有一般規範，再對具體行為增加罪責、定義與例外。兩種機制可同時存在。",
    "dependency": "同一巴利律不同章節不是相互獨立目擊；兩份現代律學解釋不能代替古代史料。",
    "scope": "第三十二批深化已核early L193的方法性核證，當批未核early L195；後續跨傳承安居案例另見C11-014，不重複計數。",
    "openQuestions": "六部尼戒對應故事與條文、梵藏異本、無著2016全文、每條敬法相對年代及可定年證據。",
    "evidenceIds": [
      "E46",
      "E47",
      "E48"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C11-014",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "共同安居規範與不同制戒故事是兩種資料；例外也須各本核讀。",
    "proposition": "六傳承所查安居材料保存相近規範；五本個別戒條的敘事或解釋並不相同，僧祇指定第七敬法段提供另一種程序材料。文本差異支持分開研究制戒故事與戒條，而非確定後世增補的年代。",
    "type": "跨傳承律典指定案例比較",
    "assessment": "強（限定原典對讀及研究方法）；歷史先後未定",
    "reason": "2026-12-01直接從SuttaCentral published及CBETA xml-p5讀回六個固定blob指定段，見E49；延續C11-013/E48的形成史替代解釋。",
    "directSupport": "巴利上座部：Pc56:1.1–1.16.1、2.1.5–8、2.2.1–5；法藏部：四分律 T1428 T22.766b10–c02；649a18–19；化地部：五分律 T1421 T22.89a20–b03；185c20–22；說一切有部：十誦律 T1435 T23.339b07–21；345c12–13；大眾部：摩訶僧祇律 T1425 T22.475c26–476a12；根本說一切有部：苾芻尼毘奈耶 T1443 T23.1008c27–29、1009a01–14。五分律89a26–27與根有尼律1009a05–08的敘事都回指既有規範；十誦339b07–21另有修闍多故事。",
    "counterEvidence": "五分和根有的敘事回指先前規範，與先有一般原則、後有個別罪責的可能性相容，不能因重複而認定全部晚出。巴利、四分、五分所查例外不同；僧祇指定段稱越敬法，不能統一成同一波逸提條。",
    "limitations": "只核指定安居材料；未核僧祇獨立波逸提平行條、根有完整援引的釋罪相、梵藏異本或六部全部尼戒。不能把指定段未明列例外當成全律無例外，也不能證明故事真實日期、插入者或現代安居效力。",
    "alternatives": "共同規範可能有較早的傳承基礎；不同故事可能源於編輯、地方傳承或對具體問題的解釋。亦可能有一般規範先於個別制定的敘事安排；沒有獨立可定年證據判定每段先後。",
    "dependency": "巴利與漢譯不同傳承的相似或差異可以用來比較文本，並非六件獨立目擊事件；同一律典的敬法與個別戒條亦不重計為獨立證人。",
    "scope": "原稿early L195限定核證：以安居案例與前批形成史研究支持故事及條文分開考察、保留可能發展的假說；不核定任何故事實際增補。",
    "openQuestions": "六傳承其他尼戒的平行制戒故事、僧祇獨立條文是否有相應材料、根有釋罪相、梵藏對應及歷史年代。",
    "evidenceIds": [
      "E46",
      "E47",
      "E48",
      "E49"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "C11-015",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "安居後自恣的共同議題不等於各律日期、代表作法與罪級一致。",
    "proposition": "六傳承指定材料均保存安居後請見聞疑的相關規範；巴利、十誦、根有個別條文明列二部，四分、五分個別條文重點為向比丘僧自恣或請罪，僧祇第八敬法指定段提供不同程序。",
    "type": "跨傳承律典指定案例比較",
    "assessment": "強（限定原典對讀）；歷史先後未定",
    "reason": "2026-12-01讀回六個固定電子版指定段，見E50。",
    "directSupport": "巴利上座部：Pc57:1.1–1.15.1、2.1.5–7、2.2.1–7。戒條明列二部僧及見、聞、疑三事，放棄責任即波逸提；危難、尋求未得、患病等列為不犯。 法藏部：四分律 T1428 T22.765c14–766b09。不往比丘僧說三事自恣為波逸提；以白二羯磨差一代表、二三尼為伴；比丘十四日、比丘尼十五日。僧病、別眾或不滿等改遣信問訊，不遣為突吉羅；水陸道斷等危難另有不犯。 化地部：五分律 T1421 T22.89b10–19。明列向比丘僧請見聞疑罪，未請為波逸提；僧不和集、八難時不犯。此條未明列四分律的代表羯磨。 說一切有部：十誦律 T1435 T23.339b22–c08、345c13–14。第150事明列不於二部僧求三事自恣為波夜提；指定個別戒條未明列巴利完整不犯清單。 大眾部：摩訶僧祇律 T1425 T22.476a12–b11。二眾自恣、三說及見聞疑；另稱十六日不往、十七日才往為越敬法。本段不是獨立波逸提條的全文。 根本說一切有部：苾芻尼毘奈耶 T1443 T23.1009a15–29。第129學處明列安居後不於二部以見聞疑三事作隨意為波逸底迦；其餘釋罪相指向前文，本次不外推為無例外。",
    "counterEvidence": "四分律的代表及遣信程序不能移植到五分個別戒條；僧祇第八敬法段不等於波逸提條。五分及根有敘事回指前規範，容許先有一般規範、後有具體罪責的解釋。",
    "limitations": "未核僧祇獨立相應波逸提、根有援引的完整釋罪相、其他廣律段與梵藏異本。指定段沒有列出不犯條件，不等於全律無例外。",
    "alternatives": "共有規範可能出自較早共同傳承；故事、日期及程序差異可能反映不同編輯或制度實踐。不能由文本排列決定哪一部分較早。",
    "dependency": "六傳承現存文本不是六個同時代獨立目擊證人，同一傳承的敬法與個別戒條不重複計證據。",
    "scope": "深化已核early L193、L195的方法及制度範圍，不新增原稿核證單元。",
    "openQuestions": "其他教誡、學戒與授具的跨傳承個別戒條，僧祇獨立相應戒罪及根有完整釋罪相。",
    "evidenceIds": [
      "E46",
      "E47",
      "E50"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "C11-016",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六傳承保留半月教誡制度，但求師、問布薩及實際接受教誡的分條不同。",
    "proposition": "六傳承指定原典保存相關規範；各自條文與罪級不得合併。",
    "type": "跨傳承律典指定案例比較",
    "assessment": "強（限定原典對讀）；形成日期未定",
    "reason": "核對六傳承指定巴利與漢譯電子版段落，版本以固定blob識別。",
    "directSupport": "巴利律：Pc59 1.1–1.11.1、2.1–2.14。尼眾未詢問布薩、未前往教誡；條文規定每半月兩項義務。十四或十五日；放棄義務構成波逸提；危難、無同行者及病等列不犯。 法藏部《四分律》：T22.765a01–10、765a11–c13。分列受教誡與求教誡，後者設代表白二羯磨。另述同行、迎接、遣信；前一條有病與佛法僧事等例外，不可合併。 化地部《五分律》：T22.90a21–b01。半月不乞教誡師；故事回指八敬法。請不得、有病不犯；式叉摩那、沙彌尼另有突吉羅規定。 說一切有部《十誦律》：T23.339c09–22、339c23–340a07。第151事求教誡與第152事實際受教誡分立；皆涉及助調達比丘尼。第152事列有病不犯，不能逕移至第151事。 大眾部《摩訶僧祇律》：T22.475a13–475b11、475c13–26。第六敬法程序包含布薩與教誡；無教誡師時傳達不放逸。教誡師十二資格及羯磨；教誡涉及九部修多羅與波羅提木叉。獨立相應罪條本輪未核。 根本說一切有部《苾芻尼毘奈耶》：T23.1008c04–16、1008c17–29。第126學處半月求教授，第127學處無苾芻處作長淨；吐羅難陀故事。黑白十五日求教授；長淨另列，釋罪回指前文，本輪未完整追讀。",
    "counterEvidence": "四分代表羯磨不可移入五分；十誦兩事分立，僧祇所核為敬法程序。",
    "limitations": "僧祇獨立相應罪條、根有完整回指釋罪、梵藏異文尚待核。未判現代儀式效力。",
    "alternatives": "共同制度與後來具體條文發展均可能，不由現存文本直接推出形成日期。",
    "dependency": "不同律藏的傳承關係與共同祖源仍須獨立研究。",
    "scope": "深化已核 early L193、L195 方法及制度範圍；不增加原稿核證單元。",
    "openQuestions": "獨立戒條、回指釋罪與更多梵藏平行材料。",
    "evidenceIds": [
      "E46",
      "E47",
      "E51"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "C11-017",
    "station": 11,
    "publicAnchor": "#branches",
    "researchAnchor": "#early-core",
    "plain": "六傳承都保存授具前學戒相關規範，但二年學戒的具體內容及許可程序不完全相同。",
    "proposition": "現存指定律典區分學戒、授具許可、實際授具與罪責；不能把六法、十八事、六隨法整併為同一清單。",
    "type": "跨傳承律典指定案例比較",
    "assessment": "強（限定原典對讀）；形成日期未定",
    "reason": "2026-12-01 直接重讀 SuttaCentral 兩個固定JSON及CBETA五個固定XML指定段落，版本和原典位置見 E52。",
    "directSupport": "巴利上座部：Pc63 1.13–1.41.1、2.1.5–2.3.4；Pc64 1.16–1.36.1、2.5–2.27。Pc63：不殺、不盜、不淫、不妄語、不飲酒、不非時食；先求二年學戒白二羯磨。未學滿而授具，和尚尼波逸提。 Pc64：已學滿仍須另求授具許可（白二羯磨）；合法與不合法羯磨的罪級分列，不能只以和尚尼罪責推定所有受戒效力。 法藏部《四分律》：T22.756b23–c24。年十八童女二歲學戒，未授六法而滿二十授具，和尚尼波逸提。條文釋義分別規定滅擯、缺戒重受及羯磨階段的突吉羅。 重大行為與其他違犯的處理不同；不得以巴利六法的用字替換此段戒相。 化地部《五分律》：T22.91b13–23、91c19–27、92a06–23；90c11–18（回指）。滿十八童女學戒須僧羯磨；未滿二歲、滿二歲而無僧羯磨、滿二歲卻未學戒，分列波逸提。 另有無難而延拒學滿者受具的戒條；T22.92a10、17、23 皆回指畜眷屬條；再核 T22.90c11–18：畜眷屬指為人作和尚，發心至白四羯磨未竟為突吉羅，羯磨竟和尚波逸提、餘尼師僧突吉羅。這是所回指條文的罪相，不單憑罪相裁定授具效力。 說一切有部《十誦律》：T23.327c16–328a09、329b25–329c22（第111、112、121、122事）。弟子或滿二十童女未二歲學六法而畜眾，以及學滿未作屬和上尼羯磨而畜眾，分列。 第121事六法包括共四波羅夷、身觸及八事示貪著相；不得把它改成巴利不飲酒、不非時食的六項清單。 大眾部《摩訶僧祇律》：T22.535a07–535b24。未授學戒與未滿學而授具分列波夜提；十法、眾、白與羯磨的成立條件分明；二歲應隨順學十八事。 另述違犯重受學法、破五戒從犯日重新學起及學滿求聽羯磨，不能把十八事等同巴利六法。 根本說一切有部《苾芻尼毘奈耶》：T23.1005a03–21、1006c12–20、1007b01–25（第116、119、120學處）。六法含獨行、獨渡、身觸、同宿、媒嫁及覆重罪的限制；六隨法另含金銀、剃毛、掘地、草木、未受食與曾觸食。 未滿二歲學六法及六隨法授近圓與學法已滿不授近圓各有學處；釋罪回指尚待逐段追讀。",
    "counterEvidence": "十誦六法、僧祇十八事及根有六法六隨法與巴利六法不同；學滿不授具也有另行制戒的版本。",
    "limitations": "六傳承均有授具前學戒相關規範；學期、實學內容、羯磨成立、授戒者罪責及現代效力不可混為一談。固定電子版指定段核讀非全律校勘，不裁定最初制定日期或現代受戒效力。 五分畜眷屬回指已核；根有釋罪通則回指及梵藏異文仍待核。",
    "alternatives": "共同規範可能較早，具體程序可能歷經發展；現存條文及制戒故事不能獨立決定年代。",
    "dependency": "不同律藏共同來源與傳承交流需獨立研究。",
    "scope": "深化既有 early L193、L195 核證範圍，不重複增加原稿核證數。",
    "openQuestions": "五分和根有回指釋罪、梵藏平行材料與完整授具程序。",
    "evidenceIds": [
      "E46",
      "E47",
      "E52"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "C12-001",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "現代上座部保存珍貴巴利三藏，但斯里蘭卡古代曾並存大寺、無畏山、祇陀林三寺，經歷12世紀王權統合、18世紀戒脈中斷重建及19世紀緬泰改革。",
    "proposition": "現代上座部制度歷經多次重整。波羅迦羅摩跋訶一世在位（1153–1186）的碑銘記三僧團統合；1753暹羅傳戒、後來種姓限制、固都陶729碑刻（1868／1871）與1902泰國僧團法須各自核對。",
    "type": "制度史",
    "assessment": "強",
    "reason": "直接讀回 T2085、T2087 指定段及 IN03103、IN03104 的公開校譯，並比對 Deeg 2024 pp.6–9 公開刊本正文（E69；DOI 10.60018/AcAsVa.lrct5018）。兩碑顯示較早請僧整頓與後來合一不是同一事件；兩封後世跨國文書的指定校譯可查外交、受戒作法與赴緬受具時間；不以後世書信代替1753當日、1803建派或1902法令原件。",
    "directSupport": "T2085 T51.0864c23–27、0865b12–16、0865c24–26；T2087 T51.0934a14–19；IN03103 行5–15、16–21；IN03104 行9–18、18–24、25–30；Deeg (2024) pp.6–9；UNESCO 固都陶目錄；Filliozat (2021) pp.51–52、65–67；Borgland (2025) §5.2、§§14–21、33。",
    "counterEvidence": "部分護教觀點主張大寺派自佛滅以來一直代表未變的正統主流。",
    "limitations": "本次核對兩碑的公開校譯而非全部石面原字；王室自述不證明全面執行。法顯記載求得四種文本，但未逐項標明所取寺院；玄奘未親訪斯里蘭卡。已讀1756書信指定巴利轉寫及1801書信指定英譯；1753首次復戒細節、種姓限制王令原件仍待深入核證；Deeg 2024 僅核指定正文，未通讀全篇或親驗全部引據；1803返島傳戒與其後承認另見 C12-006（原始檔案待取）；1844結界書信見 C12-007，1902法令指定條文另見 C12-005（原始公報掃描待取）。",
    "alternatives": "制度重整並不否定巴利尼柯耶保存極早核心文獻的學術價值；文獻層與現行機構史必須分開。",
    "dependency": "大寺派編年史與漢文行記、現代法制檔案交叉校正。",
    "scope": "涵蓋原 TXT T09 三僧團與 CH08 全部歷史轉折。",
    "openQuestions": "無畏山寺失傳文獻的具體內容僅能由零散引用與漢藏對讀窺見。",
    "evidenceIds": [
      "E18",
      "E18B",
      "E36",
      "E37",
      "E69"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C12-004",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "緬甸曼德勒固都陶碑林刻於 1860–1868 年、1871 年第五次結集認可，正確巴利三藏經文石碑數為 729 塊（另有建碑說明碑致部分轉述混稱 730 塊），反映 19 世紀緬甸王室校勘版而非佛世原刻。",
    "proposition": "固都陶 729 塊經文大理石碑證明王權參與大規模經典保存與標準化校訂，應納入南傳上座部歷經重整的實物證據之一。",
    "type": "近代王權編纂史與實物石刻",
    "assessment": "極強（年代、碑數與實物）",
    "reason": "已在 Kuthodaw Digital Archive、UNESCO ICDH 與實拍影像（EXTRA01）核實 729 塊經文石碑與 1860–1868／1871 歷史年代。",
    "directSupport": "Kuthodaw Collection；UNESCO World Heritage / Memory of the World；EXTRA01 石碑實景照片。",
    "counterEvidence": "將「世界最大書籍」當成未曾經過任何校對選擇的原始上古寫本。",
    "limitations": "石碑展現的是 19 世紀敏東王時期緬甸王權校勘之巴利讀法。",
    "alternatives": "校勘並保留歷史傳世文本為重要文化與保存成就，同時不掩蓋其近世時代標記。",
    "dependency": "貢榜王朝檔案與現場考古編目。",
    "scope": "修正 PDF 稽核中曾混稱 730 塊經文碑之數據誤差，對應 EXTRA01。",
    "openQuestions": "碑面個別校勘異文與 PTS 校訂本的逐篇細部差異。",
    "evidenceIds": [
      "E18B",
      "E18"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C12-005",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "1902年暹羅僧團法建立共同治理的法律架構，但沒有把所有宗派特有事務直接取消。",
    "proposition": "法令第1–7條支持國家規範跨宗派共同治理、寺院分類與財產；其分地生效及保留宗派專屬事務的文字不支持全國即時單一化。",
    "type": "近代法律制度史",
    "assessment": "強（指定法令條文；非全面執行驗證）",
    "reason": "2026-12-01 直接讀回泰國國家佛教辦公室所載法令重排本PDF第1–2頁及頁面影像；皇家公報原始掃描連結存取受限，書目與實際所讀版本分開。",
    "directSupport": "第1、2條：依各地公告生效並排除相牴觸舊規。第3、4條：區別宗派特有事務與共同治理，建立高階共同裁決。第5–7條：寺院分類、土地種類與宗教財產保護。",
    "counterEvidence": "第3條並非取消所有宗派特有權限；第1條不是規定一律全國同日施行。這兩條限制將集權理解成所有教義、儀式、地方制度即刻一致。",
    "limitations": "已核的是官方網站收錄的重排法令指定頁，而非1902原始公報影像全文；未核各地施行公告、實際遵行、19世紀前期改革、後續修法與現行法。",
    "alternatives": "國家行政整合與宗派傳承的教義、經典、受戒可以各有變化；法律文字證成制度設計，不直接證成實際接受程度。",
    "dependency": "公報書目及重排本源於同一歷史法令，不是彼此獨立的事件紀錄。",
    "scope": "原稿 hist L625 限定法制核證；L343 另由 C12-007／E44 與本命題合核，不能用1902條文單獨證明十九世紀前期改革。",
    "openQuestions": "1902公報原始掃描、逐區施行與後續法制、19世紀前期改革與斯里蘭卡種姓政策須另查。",
    "evidenceIds": [
      "E42"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C12-006",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "阿摩羅補羅派的形成不是一次受戒就完成，也沒有立即消除僧團中的種姓分化。",
    "proposition": "依書內文書節錄及歷史重建，1772、1798本地傳戒受反對、1800–1801赴緬受具、1803返島傳戒、1814個人榮銜承認與1825宗派承認是不同事件；1829呈請仍涉及種姓權利。",
    "type": "近代僧團制度與社會史",
    "assessment": "強（所刊文書節錄與限定歷史重建；非王令原件核證）",
    "reason": "2026-12-01 直接讀 Malalgoda (1976) pp.97–99、148–149 及其中1814證書、1829呈請節錄，並對照已核1801緬甸僧王書信 E37。1803及1825為歷史研究重建，非本次原始檔案讀回。",
    "directSupport": "Malalgoda pp.97–99 記1772及1798傳戒遭康提方面反對、1799赴緬、1803返島建立結界與傳戒、1814個人榮銜證書及1825承認；pp.148–149 引1829呈請與群體各自爭取認可；E37記1800、1801受具。",
    "counterEvidence": "1814證書未明言承認整個新宗派；1829呈請表明不同群體仍爭取平等宗教待遇。對受戒年份，Malalgoda 簡述1800，不等於E37書信所示所有人均於1800受具。",
    "limitations": "只核研究書內文書節錄，無原件、全篇、原始1764王令或掃描頁視覺校勘；1803結界與1825任命原件另待查。不能從後世歷史記述推判宗教法有效性或當代所有寺院。",
    "alternatives": "新戒脈使受排斥群體獲其他受戒管道；宗派組織、社會階序與殖民承認仍有獨立發展過程。",
    "dependency": "Malalgoda 的歷史重建依文書、後出資料與學術判讀；E37 1801書信對赴緬受戒另有直接校譯，不把共引同一原件當獨立證據。",
    "scope": "補充 hist L341 與S12制度史，1753首次復戒與中斷全貌仍待直接核證，本輪不升格該原稿單元。",
    "openQuestions": "1764或其他王令的原始日期及全文、1772與1798授戒紀錄、1803結界及1825任命檔案、個別支派形成過程。",
    "evidenceIds": [
      "E43"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C12-007",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "十九世紀暹羅法宗派重審受戒與僧團界域，書信顯示這是近代戒律解釋與跨國論辯，而非一套未曾變動的儀式。",
    "proposition": "1844書信直接保留蒙固及法宗派長老對水界、反覆加固受戒與羯磨文句的解釋；結合十九世紀改革史及1902法令，可辨別宗派改革與國家治理是不同層次。",
    "type": "近代律學與制度史",
    "assessment": "強（指定原文與史料差異；非現代受戒效力裁定）",
    "reason": "2026-12-01 直接讀 Kieffer-Pülz (2011) Letter 2 pp.32–33、35–38 的巴利校訂文字及導論；Reeder 2020線上/2021卷期文章指定段落、Wat Bowonniwet 寺史用於年代背景。未把現代學者與寺院自述當原件。",
    "directSupport": "Letter 2 Se1 CVI / Se2 XXXV，pp.32–33：加固羯磨未直接見於正文及註釋，作者以類推支持；p.33末明言是己方師長見解。pp.35–38 Se1 CXIII–CXXVI 談阿摩羅補羅戒脈、水界、舊界與發音。Reeder 記1824受戒、約1833重受、1837任命；寺史記1836受邀移居。",
    "counterEvidence": "書信記斯里蘭卡緬甸戒脈部分作法及不同地區舊界爭論；作者並非直接引用佛陀規定重受戒。寺史1836與Reeder 1837表述不同，不擅合為唯一精確日期。",
    "limitations": "本次核對校訂本指定文字，PDF頁面截圖未取得；未逐校底本或全文，亦未直接讀任命原始公文。師長論述不能證明水界永遠無爭議，後世巴拉皮提亞仍有爭論。",
    "alternatives": "王室關聯的宗派改革、跨國律學交流與1902年的共同治理法分屬不同制度層面；不因現行制度而推論文獻核心年代。",
    "dependency": "原信的多個校訂版本是同一文書的不同見證；現代寺史與研究的日期差異應保留。",
    "scope": "與C12-005/E42共同支持原稿 hist L343 的十九世紀改革及1902較集中治理的限定歷史命題；不外推全國同日施行。",
    "openQuestions": "1836/1837任命與遷寺原始文件、1844書信各底本、1851後巴拉皮提亞爭論原典及1902分地施行紀錄。",
    "evidenceIds": [
      "E44"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-001",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "早期犍陀羅般若殘卷支持印度文化圈已有般若類文獻；歷史佛陀親說與宗教傳統承認是不同問題。",
    "proposition": "Split 藏本與早期漢譯的比較支持般若文獻的印度語文背景；Harrison、Schopen、Drewes 等不同起源假說不能由一件寫本裁決。",
    "type": "大乘起源史",
    "assessment": "早期印度般若寫本：強；整體起源與宗派角色：仍有爭論",
    "reason": "區分測年原發表 E72、2012校本有限核讀 E13 與起源研究 E19。",
    "directSupport": "Falk 2011 §5 pp.20–23（KIA 26906）；Falk/Karashima 2012 pp.19–25；LMU 出版目錄；E19 保留來源限制。",
    "counterEvidence": "20世紀中期平川彰等曾主張塔寺居士起源說，近年已遭碑銘與寫本證據強烈修正。",
    "limitations": "一卷不能確定全部大乘思想形成或各宗派社會角色；未得實驗原件、全卷及完整起源學術史。",
    "alternatives": "九項大乘核心思想（慈悲、菩薩、空性、六波羅蜜、多佛佛國、阿彌陀佛、如來藏、唯識、三身）各有不同早晚形成層次。",
    "dependency": "寫本年代證據與經文內部思想層次分析。",
    "scope": "原稿 CH09 的般若年代與起源界線；T10九項仍待獨立核對。",
    "openQuestions": "更早期（西元前1世紀）可能存在但尚未出土的大乘前驅寫本。",
    "evidenceIds": [
      "E19",
      "E13",
      "E72"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-001",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#text-attribution",
    "plain": "從巴利四尼柯耶、漢譯四阿含到大乘諸經、漢地疑偽／本土撰述經典與密續，每一類經典的成書時代與歸屬證據差異極大；收錄於大藏經不等於歷史學認證。",
    "proposition": "原表 T11 所列十六類文獻應逐本評估最早證據與歸屬爭議；中國古代道安與僧祐早已編錄疑經，近代「格義」亦非魏晉譯經通則。",
    "type": "文獻歸屬與版本學",
    "assessment": "強",
    "reason": "結合 CBETA/CBC@ 歸屬資料庫、Buswell (1990) 本土經典理論與 Victor Mair (2012) 格義考證。",
    "directSupport": "CBC@；CBETA；T2145《出三藏記集》；Mair (2012)；十六類文獻分項評估表。",
    "counterEvidence": "將所有非印度原本一概稱為「惡意偽造」忽略了跨文化宗教詮釋與摘編實踐。",
    "limitations": "十六類經典多數內部包含不同時代編輯層（如《法華經》《華嚴經》），不能賦予單一出生年份。",
    "alternatives": "應以早期本土撰述／複合文本／歷史歸屬未定取代簡單真偽二分。",
    "dependency": "歷代經錄與當代語文學分析。",
    "scope": "涵蓋原 TXT T11 全部十六筆經典。",
    "openQuestions": "多數經典仍持續有新的敦煌、吐魯番與石經異文對讀研究。",
    "evidenceIds": [
      "E21",
      "E21B"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-002",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#heart-sutra-origin",
    "plain": "《心經》的漢地摘編並回譯梵文假說（Nattier 1992、Huifeng 2014、Attwood 2020/2021）具強有力的文本比對基礎（T223 重疊「非色異空…無智亦無得」而 T250/T251 首段「度一切苦厄」未見於 T223〈習應品〉）；但就作者是否「明知故作偽托」，Attwood (2020) 之蓄意偽作說與 Tokuno/紀贇「抄經/陀羅尼」說仍有學界分歧。",
    "proposition": "CBETA T223（卷1〈習應品〉223a13–21）與 T250／T251 的逐字重疊，及 Attwood (2020, Pacific World) 分析之抄經與窺基/圓測早註（T1710/T1711），強力支持漢語編纂回譯假說；惟必須把「語文學編纂回譯論證」與「Attwood 另文（2020 pp. 181–182）提出之蓄意偽作假說（T250 與梵本）」嚴格區分，兩者均非全學界一致共識。",
    "type": "雙語文獻比對假說／史學爭議",
    "assessment": "強（T223/T250/T251 漢文重疊與 2020 Pacific World 全文驗證）／有學界爭議（是否蓄意偽作及印度原源反論）／待核全文（Attwood 2021 22 點與 Nattier 1992 原文受阻）",
    "reason": "已實讀 CBETA T223 j1、T250、T251 原典及 Attwood (2020, Pacific World 4(1): 157–184) 公開 PDF 全文；Nattier (1992) 海德堡端點具 Anubis PoW 驗證（ACCESS_BLOCKED）及 Attwood (2021, JIABS 44) 於 PhilArchive/Academia.edu 回傳 403 且期刊受訂閱限制，兩篇英文原刊仍維持 ABSTRACT_ONLY；2026-12-02 已取得 Nattier 2006 日譯指定正文（E109），另直接核三漢本與兩唐註（E108、E110，見 C14-007）。",
    "directSupport": "CBETA T08, no. 223, 0223a13–21（非色異空…無智亦無得）；T08, no. 250, 0847c10–28；T08, no. 251, 0848c06–22；Attwood (2020) Pacific World pp. 157–184 (T1710/T1711、房山 661 CE 石經、以無所得故→aprāptitvāt)；Nattier (1992) DOI；Attwood (2021) DOI。",
    "counterEvidence": "學界存在多重非共識立場：(1) Jonathan Silk (2015)、Dan Lusthaus (2003) 與福井文雅 (1994) 等仍質疑或反對純中國撰述定論（見 C14-002B）；(2) 在持漢源說學者內部，Kyoko Tokuno (1990)、紀贇 (2012/2017) 與 Hsu (2018) 傾向「本土撰述／抄經／陀羅尼」而非詐欺偽造；但 Attwood (2020 pp. 157, 181–182) 明確推論《大明咒經》T250 與梵本係「明知故作以偽造早期傳承表象（knowing forgeries）」——不可虛稱『所有學者皆同意無蓄意偽造』。",
    "limitations": "因 JIABS 付費與 PhilArchive/Academia 403 / 海德堡 Anubis PoW 限制，Attwood (2021) 22 項比對全文與 Nattier (1992) 原論文頁碼明細尚未直接核對，絕不杜撰未見 22 點內容。臺大目錄能定位22節，不能替代2021原文；日譯指定段與結論可查 E109，非1992英文原刊。",
    "alternatives": "將「文本出自何處（印度直譯 vs 漢語抄經回譯）」、「社群為何抄集課誦」與「個別學者對某版本是否蓄意製造假前史的推斷」分成三個獨立問題評估。",
    "dependency": "羅什《大品般若經》T223、早期唐人經錄註釋（T1710/T1711/T2149）與漢梵多寫本詞彙比較。",
    "scope": "精確涵蓋 T223 vs T250/T251 漢字實讀對照、Attwood (2020) 與 (2021) 的論證層次分化。",
    "openQuestions": "Attwood (2021) 全數 22 點細項待合法取得全文再逐條覆核；7 世紀前是否曾有未存世之簡短梵本前身仍待進一步考古發現。",
    "evidenceIds": [
      "E20",
      "E20D",
      "E20B"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-002B",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#heart-sutra-origin",
    "plain": "針對 Nattier (1992) 的「中國偽經說」，日本佛教學者福井文雅（1994《佛教学》36）提出批判並延續其 1987 年（早於 1992 五年）之神咒／陀羅尼文獻觀點，2000 年專著則為 1987 年研究之改題增補。",
    "proposition": "必須嚴格區分時間序：福井文雅『般若心経の歴史的研究』（1987）發表於 Nattier (1992) 之前五年，並非對 1992 論文之反駁；福井真正直接回應 Nattier (1992) 的是 1994 年〈般若心経の研究史——現今の問題点〉，而 2000 年『般若心経の総合的研究』為 1987 年研究之改題增補延伸（非獨立新證據），另連同 Silk (2015) 與 Lusthaus (2003) 顯示學界對《心經》源流尚無絕對共識。",
    "type": "學術反方論證與年序校正",
    "assessment": "中（學界對立確實存在）／CATALOG_ONLY（福井日文原著僅據 NDL／DLBS 書目與 Attwood 2020 英文轉述，未讀日文全文）",
    "reason": "已核對 NDL (1987, 200 OK)、NTU DLBS (ID 58071, 200 OK) 書目及 Attwood (2020 Pacific World pp. 158–159, 176–180) 對福井 1994、Lusthaus 2003 及 Silk 2015 之評述；因未合法取得福井 1987/1994/2000 日文全文，不將二手轉述寫成已核實作者日文原話。",
    "directSupport": "NDL 1987 (R100000002-I000001848268)；NTU DLBS 58071；CiNii 1994《佛教学》36: 79–99 書誌；Attwood (2020 pp. 158–160) 對福井／Silk／Lusthaus 爭論摘要。",
    "counterEvidence": "Attwood (2020 pp. 159, 176–180) 亦指出 Nattier 1995 未刊答辯認為福井 1994 誤解了比較對讀邏輯，且 Lusthaus (2003) 依圓測《心經贊》推論更早梵本之主張在時間序（晚於 661 房山石經）與文字對比上仍具明顯弱點。",
    "limitations": "福井 1987/1994/2000 完整日文內文與 Nattier 1995 未刊回應均未在本站直接閱讀，故維持保守證據強度「中」並誠實註記二手轉述限度。",
    "alternatives": "研究者之結論（無論贊成漢撰說、蓄意偽造說或印度梵本陀羅尼說）均不等於全學界共識。",
    "dependency": "日本出版書目與當代歐美學界二手研究評述。",
    "scope": "澄清 1987／1994／2000 文獻關係與防範未讀全文過度斷言。",
    "openQuestions": "俟日後合法取得福井 1994《佛教学》36 日文全文掃描本後再直接逐段核對其反論細節。",
    "evidenceIds": [
      "E20C",
      "E20D",
      "E20B"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-003",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#surangama-origin",
    "plain": "唐代《楞嚴經》（T945）與羅什譯《首楞嚴三昧經》（T642）是兩部不同經典；T945 與 6世紀《大乘起信論》（T1666）均有高度漢地撰述或深層文化互動爭議。",
    "proposition": "T945 的印度來源與房融潤色／漢地編集爭議持續至2022年仍有新研究；T1666 則由望月信亨至2019牛津譯註均高度傾向漢地著作。",
    "type": "文獻爭議",
    "assessment": "強（歸屬存疑與 T945≠T642）／不武斷定罪",
    "reason": "已核對 CBETA T945 與 T642 區分、Jia (2022) Religions 論文摘要與 Jorgensen 等 (2019) OUP 專著書目。",
    "directSupport": "T945 vs T642；Jia (2022) DOI 10.3390/rel13060474；Jorgensen et al. (2019) DOI 10.1093/oso/9780190297701.001.0001。",
    "counterEvidence": "傳統護教或 Jia (2022) 認為房融可能參與真實跨文化翻譯潤色而非單純個人偽造。",
    "limitations": "不應宣稱「已證明某一位中國人蓄意偽造整部《楞嚴經》」，也不宜直接當作佛陀親說。",
    "alternatives": "視為唐代華夷佛學與本土思想深度交會的指標文本。",
    "dependency": "經錄矛盾、詞彙風格與道教／儒家思想元素分析。",
    "scope": "涵蓋原 TXT 個案二及 T11 中楞嚴／起信二列。",
    "openQuestions": "房山石經等新材料對早期《楞嚴經》流傳史的具體影響細節。",
    "evidenceIds": [
      "E21",
      "E21B"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C15-001",
    "station": 15,
    "publicAnchor": "#china",
    "researchAnchor": "#china-adaptation",
    "plain": "佛教進入中國後面對孝道、不婚育、生產、現世祈福、祖先鬼神與王權儒道六重衝突而調整，但早期印度佛教本就重視孝道（如《善生經》《報恩經》）。",
    "proposition": "漢地佛教以出家報恩、盂蘭盆超度、寺院農作與護國思想調適儒家宗法張力，是對既有印度孝道與功德觀念的重組強化而非從零發明。",
    "type": "文化適應史",
    "assessment": "早期親子責任文本：強；六項歷史適應機制：待逐項核",
    "reason": "已直接核對 DN31:27.3、28.1–5／DA16 T01.71c05–17 親子責任，兩本條目有異；亡者受施及 T685 另見 C15-003。六項文化適應因果尚不能由指定經文或研究摘要單獨確證。",
    "directSupport": "DN31:27.3、28.1–5；DA16 T01.71c05–17。Oxford Filial Piety / Guang Xing (2005) 為研究入口；原 T12 六項適應表不等同獨立史料。",
    "counterEvidence": "部分舊論將印度佛教刻畫成徹底反家庭、反孝道。",
    "limitations": "《盂蘭盆經》T685 仍具漢地文化編集特徵，不能反推所有儀式細節皆源於印度。",
    "alternatives": "文化適應顯示宗教生存需要與在地倫理結構協商。",
    "dependency": "早印經律文本與漢地宗法／儀軌史料比對。",
    "scope": "涵蓋原 TXT T12 六列。",
    "openQuestions": "各地方性孝道疑偽經的具體社會階層流通範圍。",
    "evidenceIds": [
      "E22"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C15-001-R9-01"
    ]
  },
  {
    "id": "C15-002",
    "station": 15,
    "publicAnchor": "#china",
    "researchAnchor": "#food-vinaya",
    "plain": "早期巴利經律與《四分律》允許有條件受食；大乘《大般涅槃經》提出全面斷肉，梁武帝《斷酒肉文》援引經教推動僧團禁酒肉。三種材料的規範與年代不能混同。",
    "proposition": "MN55、巴利律 Kd6 與《四分律》保存三淨肉規範；大乘 T374 另以慈悲、漸制解釋全面斷肉；梁武帝文書表達帝王推行與僧官治理。十世紀普及時間仍需另外核證。",
    "type": "戒律與制度史",
    "assessment": "指定原典條文及政策文書：強；各地普及年代：待核",
    "reason": "直接核讀固定巴利 MN55、Kd6 與 CBETA T1428、T374、T2103 指定段。早期受食條件、大乘經說、歷史文書分立；Kieschnick 專章及2025論文未於本批重新取得全文。",
    "directSupport": "MN55:4.1、5.1–6、12.1–9；Kd6:31.14.4–6；T22.872b05–17、998b14–16；T12.386a09–20、386a29–b03；T52.294b16–26、294c01–06、295a01–12、295c14–24。",
    "counterEvidence": "漢地部分傳統認為自佛陀時代全體佛教徒即一律純素。",
    "limitations": "三淨肉不是任意吃肉的許可，另有特定禁忌及《四分律》大祀處肉限制；後世經說不證佛世逐字實錄；梁代文書不證各地全面落實或十世紀定型。",
    "alternatives": "當代無論採行素食慈悲倫理或三淨肉托缽律制，皆各自有其歷史演變脈絡，無須互相攻擊違戒。",
    "dependency": "巴利經律、法藏部廣律、五世紀大乘漢譯經及唐代文集保存的梁代文書；梁武帝引用大乘經，不算彼此獨立的教義證據。",
    "scope": "限指定受食規定、全面斷肉經說及帝王政策文本；原報告 T13 保留供對照，個別泛稱與普及年代另待核。",
    "openQuestions": "6至10世紀間各地漢地寺院在素食執行上的區域落差。",
    "evidenceIds": [
      "E23",
      "E65",
      "E66"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C15-002-R9-01"
    ]
  },
  {
    "id": "C16-001",
    "station": 16,
    "publicAnchor": "#chan",
    "researchAnchor": "#flower-sermon",
    "plain": "現存《景德傳燈錄》1004年傳法段與《天聖廣燈錄》1029／1036年持華微笑段可直接對讀；《決疑經》兩種續藏本亦有異文。早期寫本及亡佚文獻仍有查核限制。",
    "proposition": "現存宋代禪籍已明文記錄持華與迦葉微笑，晚出爭議經另有敘事變體；現存材料不能當作佛世現場逐字紀錄，也不能由此確定故事首次創作年代。",
    "type": "文獻年代學",
    "assessment": "極強",
    "reason": "依釋惠敏 (2013)、Welter (2000)、石井修道 (2000) 及 SEP Chan Buddhism 研究交叉確認。",
    "directSupport": "《正觀》65 (2013)；SEP Chan；801《寶林傳》、1004《景德》、1029/1036《天聖廣燈錄》、1093《宗門統要集》。",
    "counterEvidence": "《寶林傳》現存殘缺，缺卷部分不能用作「絕無此事」的絕對反證，僅能說現存早期可核文本未載。",
    "limitations": "不可無證據便斷言明代版本如何蓄意竄入或編者動機為何。",
    "alternatives": "可作為「不立文字、直指人心」的宗教哲學象徵欣賞，無須將之當成靈山現場實錄。",
    "dependency": "宋代燈錄編纂時間線比對。",
    "scope": "涵蓋「拈花微笑」史料形成斷層。",
    "openQuestions": "北宋初年臨濟宗內部口傳或失傳筆記中如何漸次成型。",
    "evidenceIds": [
      "E24"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C16-002",
    "station": 16,
    "publicAnchor": "#chan",
    "researchAnchor": "#chan-lineages",
    "plain": "印度禪修與達摩人物基礎具歷史支持，但二十八祖逐代世系與慧能全部生平故事缺乏同時代證據，且現存敦煌寫本（S.5475）證明《壇經》經歷重大後世增編。",
    "proposition": "禪宗九項傳承主張應分開評估，後世繪畫（如16–17世紀雲谷等顏達摩像）非歷史寫真，敦煌《壇經》與1310高麗刻本亦見文本演化。",
    "type": "宗派譜系批判",
    "assessment": "強",
    "reason": "結合 McRae (2003)、SEP Chan、敦煌《壇經》S.5475 官方目錄及 MET CC0 達摩畫像與 BnF 1310《壇經》對照。",
    "directSupport": "SEP Chan；IDP Or.8210/S.5475（ACCESS_BLOCKED 技術封鎖非版權禁止，提供官方直連）；BnF Coréen 110 (1310 高麗刻本，絕非敦煌本替代)；MET 2015.300.71；原 T14 九列。",
    "counterEvidence": "宗派內部視二十八祖法脈為不可分割的神聖傳承。",
    "limitations": "IDP 網站因反機器人保護無法自動擷取影像，S.5475 維持官方連結與文字替代。",
    "alternatives": "將譜系理解為唐宋禪院確立正統地位的制度敘事。",
    "dependency": "敦煌出土早期禪籍與宋代燈錄對比。",
    "scope": "涵蓋原 TXT T14 九列及 IMG05、IMG06。",
    "openQuestions": "達摩在北魏洛陽活動的少數史料（如《洛陽伽藍記》）與後期傳說之精確切分。",
    "evidenceIds": [
      "E24"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C17-001",
    "station": 17,
    "publicAnchor": "#tibet",
    "researchAnchor": "#tantric-history",
    "plain": "早期佛教已有護持咒語等元素，但成熟密續（灌頂、曼荼羅、本尊觀想）主要自西元7世紀後在印度大寺知識與符號體系中成熟，非佛陀秘密單傳。",
    "proposition": "成熟密續為7世紀後印度歷史發展產物；Christian Wedemeyer 主張應以中世紀大寺知識與符號學而非「墮落」偏見解讀密教文獻。",
    "type": "密教史／方法論",
    "assessment": "強",
    "reason": "參考 Wedemeyer (2012/2013) 與劍橋藏傳／喜馬拉雅佛教史綜述。",
    "directSupport": "Wedemeyer (2012/2013)；Tansen Sen / Himalayan Asia。",
    "counterEvidence": "傳統密宗主張大乘密續由報身佛／釋迦牟尼秘密傳授。",
    "limitations": "Wedemeyer 專書主要檢視摘要與公開書評，未逐頁校讀全書注腳。",
    "alternatives": "肯定印度大寺保存的精密哲學與儀軌體系，不否定宗教信仰意義。",
    "dependency": "印度密續寫本、譯經年代與中世紀印度教／佛教互動史。",
    "scope": "區分歷史可考年代與宗教秘密來源信念。",
    "openQuestions": "前7世紀密教前驅儀軌向成熟無上瑜伽續過渡的中介文本。",
    "evidenceIds": [
      "E25"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C17-002",
    "station": 17,
    "publicAnchor": "#tibet",
    "researchAnchor": "#tibetan-lineages",
    "plain": "西藏保存大量印度失傳經典具有極高歷史價值；吐蕃王室贊助有碑銘可考，但伏藏、精神感應與轉世再生身分屬於宗教信仰，且曾受藏傳內部（如薩迦班智達）與清廷金瓶掣籤政治介入。",
    "proposition": "原表 T15 八個時期與 T16 八類傳承主張顯示西藏佛教與苯教存在雙向文化互動，但歷史方法無法驗證前世轉世與神秘取經來源。",
    "type": "藏傳歷史與宗教邊界",
    "assessment": "極強（政教史料）／無法判定（轉世與神異）",
    "reason": "核對吐蕃時期桑耶寺（約779）史料、桑傑喇嘛 (1000–1080) 地／意伏藏、薩迦班智達批判、噶瑪巴轉世（13世紀）與1792金瓶掣籤。",
    "directSupport": "Cambridge Himalayan Asia；Oxford Sketch of Buddhism in Tibet；原 T15 八列、T16 八列；桑耶寺實景照片。",
    "counterEvidence": "宗派自述以蓮花生大士預伏經典及祖師轉世為歷史實情。",
    "limitations": "不能把所有藏傳護法或儀式全部簡化為苯教來源（因印度密教本有同類元素），亦不可將伏藏一概等同蓄意偽造。",
    "alternatives": "以「實物／歷史檔案／宗派自述／超自然信念」四格分層呈現。",
    "dependency": "吐蕃碑銘、敦煌藏文寫本與後弘期藏文史書。",
    "scope": "涵蓋原 TXT T15 八列、T16 八列及 CH13 全章。",
    "openQuestions": "早期吐蕃苯教與佛教雙向借用的具體文獻歸屬仍在學術爭論。",
    "evidenceIds": [
      "E25"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C18-001",
    "station": 18,
    "publicAnchor": "#politics",
    "researchAnchor": "#politics-preservation",
    "plain": "阿育王贊助、北魏／北周／會昌滅佛、12世紀斯里蘭卡統合、明治神佛分離、太平天國、殖民、1902泰國僧團法、文革與《開寶藏》雕印，深刻造成「存活者偏差」。",
    "proposition": "十一次重大政治、戰爭與正典編纂事件塑造了後世所能看到的佛教面貌，不能因某些典籍存世便推斷原本僅存這些說法。",
    "type": "政治史與文獻保存",
    "assessment": "極強（近現代與正典事件）／中至強（具體損失量）",
    "reason": "結合多國歷史檔案與北宋《開寶藏》（971–983）依《開元釋教錄》界定漢文大藏經研究。",
    "directSupport": "CHIBS 18/1808；Schonthal (2017)；Jaffe (2001)；原 T17 十一行事件列。",
    "counterEvidence": "單一時期政治禁令很少能完全消滅所有民間或地下傳承。",
    "limitations": "古代滅佛與20世紀破壞尚未在本站逐份查證原始檔案與損毀統計，絕不編造傷亡或焚經百分比。",
    "alternatives": "用圖書館保存模擬器呈現多重結構參數，清楚註明屬於教學玩具示意而非古代數字。",
    "dependency": "各區域正史、法制與大藏經目錄學。",
    "scope": "涵蓋原 TXT T17 十一列及存活者偏差論點。",
    "openQuestions": "未入《開寶藏》而散佚之中古漢文經典的具體比例已無從精確統計。",
    "evidenceIds": [
      "E26",
      "E18",
      "E27"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C18-002",
    "station": 18,
    "publicAnchor": "#politics",
    "researchAnchor": "#india-decline",
    "plain": "印度北方佛教寺院衰退不宜用單一軍事事件解釋；Fogelin 章節摘要提出多重機制，原報告七因素仍須逐項查證。",
    "proposition": "印度北方大型寺院（如那爛陀、超戒寺）衰退是多因素長期結構演變與軍事摧毀交織的結果，且部分地區佛教社群並未瞬間歸零。",
    "type": "考古與社會史",
    "assessment": "官方遺址記錄直接；衰退因果僅摘要支持，仍待查證",
    "reason": "分開官方遺址資料、現代照片與 Fogelin 第6、7章公開摘要，不能相互替代。",
    "directSupport": "E63 官方遺址資料；E26 Fogelin (2015) 第6、7章摘要；IMG07／IMG08 為現代外觀；原 T18 為待核架構。",
    "counterEvidence": "通俗史常將印度佛教消失簡化為「巴赫蒂亞爾・卡爾吉燒毀那爛陀一役使佛教滅絕」。",
    "limitations": "未讀 Fogelin 章節全文、發掘原始報告或現場層位；官方資料不證明七因素的因果權重，照片不證明破壞者與日期。",
    "alternatives": "部分東印度與喜馬拉雅邊緣社群在13世紀後仍延續存在。",
    "dependency": "考古發掘層位與跨區域政治經濟史。",
    "scope": "涵蓋原 TXT T18 七列及 IMG07、IMG08。",
    "openQuestions": "各區域居士支持網絡具體在何時點及何種程度上轉向印度教或伊斯蘭社群。",
    "evidenceIds": [
      "E26",
      "E63"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C19-001",
    "station": 19,
    "publicAnchor": "#japan",
    "researchAnchor": "#japan-institutions",
    "plain": "日本部分寺院允許僧侶結婚與家族經營，源於親鸞（1173–1263）淨土真宗的「非僧非俗」傳統，以及1872年明治政府解除肉食妻帶世俗禁令（而非強制結婚），不可一概而論全部日本僧侶。",
    "proposition": "日本佛教五項制度對照展現早期印度離家不婚理想如何在中世宗派、德川檀家行政與明治法令下逐步演變。",
    "type": "制度史",
    "assessment": "強",
    "reason": "依 Richard M. Jaffe (2001)《Neither Monk nor Layman》研究摘要與1872太政官佈告史實。",
    "directSupport": "Jaffe (2001)；原 T19 五列（離家／共同生活／解脫／非世襲／政教關係）。",
    "counterEvidence": "將明治1872法令誤讀為「政府命令全部和尚結婚」，或忽視親鸞早在13世紀的宗教神學立場。",
    "limitations": "Jaffe 專著僅查書目與章節摘要；當代日本宗派內部對妻帶仍有不同修行與戒律立場。",
    "alternatives": "此案例說明制度與法規變遷可大幅重塑宗教日常面貌，不等於全盤否定修行傳統。",
    "dependency": "日本近代宗教法令與宗派內部辯論檔案。",
    "scope": "涵蓋原 TXT T19 五列與 CH15 全章。",
    "openQuestions": "不同宗派在1872至戰後實際家族世襲化比率之跨時期差異。",
    "evidenceIds": [
      "E27"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C19-002",
    "station": 19,
    "publicAnchor": "#japan",
    "researchAnchor": "#japan-institutions",
    "plain": "日本近代以前淨土真宗已有僧侶婚配傳統；1872年太政官布告准許肉食、妻帶等，並不等於宗派戒律同步解除。",
    "proposition": "法令許可、宗派內規與實際婚配是三個不同層次。",
    "type": "制度史／法令轉錄與現代研究",
    "assessment": "強（限定命題）",
    "reason": "圖書館轉錄第133號布告與 Pham 2011 正文 pp.115–118、128–129 交互限定。",
    "directSupport": "E60：法令文字及查詢流程；E61：德川時代淨土真宗、1878年通知與1884年曹洞宗內規的研究。",
    "counterEvidence": "1884年曹洞宗仍禁止僧侶婚配，顯示政府許可不等於宗派同步許可。",
    "limitations": "未親驗法令原件或論文頁面影像；不將研究摘要冒充原始宗派檔案。",
    "alternatives": "有些宗派維持禁止，有些宗派容許；實際行為另須歷史調查。",
    "dependency": "第133號布告《法令全書》轉錄及 Pham 2011。",
    "scope": "固定底稿 hist L660 的兩項限定命題；不擴及 CH15 全章其他命題。",
    "openQuestions": "各宗派不同年代的婚配與世襲比率仍待查核。",
    "evidenceIds": [
      "E60",
      "E61"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C20-001",
    "station": 20,
    "publicAnchor": "#women",
    "researchAnchor": "#bhikkhuni-history",
    "plain": "早期佛教已有女性出家與解脫記載，但《八敬法》在各部律藏記載不一；《比丘尼傳》記五世紀斯里蘭卡尼眾渡海與南京重受，所記年代須分辨，近年南傳1996／1998與不丹2022／2025復戒顯示制度仍在演變，惟各派律學承認度不一。",
    "proposition": "五項女性傳承（古印度、斯里蘭卡、漢傳、藏傳、現代南傳）顯示受戒制度受律學解釋、戰亂與跨宗派合作影響，不宜投票決定宗教正統。",
    "type": "戒律史與當代動態",
    "assessment": "僧傳記載已定位／當代事件有報導／學界爭議（八敬法早期性與合律性）",
    "reason": "既有 E28 收錄研究與當代報導，E62 另直接核對寶唱《比丘尼傳》指定三傳，分離事件與證據範圍。",
    "directSupport": "Anālayo PDFs；T2063；AN 8.51；Bhutan Nuns Foundation (2025-11-15–19，265位／報導亦作近270位、14國；2022-06-23 144位)；原 T20 五列。",
    "counterEvidence": "保守上座部或藏傳部分律學學者主張比丘尼雙重受戒傳承一旦中斷便無法單靠比丘或異部派恢復。",
    "limitations": "網站不介入判斷何種律學立場才是「唯一合法」，僅呈現歷史事實與雙方律學依據。",
    "alternatives": "如實並列「五世紀南京僧傳記載（含年代差異）」、「1996/1998復戒」、「2022/2025不丹事件（註明265 vs 近270統計口徑）」與律藏批判研究。",
    "dependency": "古代僧傳、跨部派律藏與當代公開報導。",
    "scope": "對應原 TXT T20 五列與 CH16；不表示全部史實均已核證。",
    "openQuestions": "早期《摩訶僧祇律》等部派對《八敬法》形成年代的具體層位解析仍有學術討論。",
    "evidenceIds": [
      "E28",
      "E62"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C20-002",
    "station": 20,
    "publicAnchor": "#women",
    "researchAnchor": "#bhikkhuni-history",
    "plain": "《比丘尼傳》三傳顯示抵達與重受戒不可直接視為同一確定年份；元嘉九、十、十一年記載必須逐事件比較。",
    "proposition": "慧果傳記九年五人重受；僧果傳記六年、十年兩批來華，續記三百餘人重受；寶賢傳記十一年南林寺重受。",
    "type": "僧傳史料與紀年辨析",
    "assessment": "指定電子原文記載已核證；事件年代與連續傳承仍有限",
    "reason": "直接核讀 CBETA 2026.R2 固定版本指定段落；區別來華、重受、原受戒效力。",
    "directSupport": "T50n2063 p.937b25–c06；p.939c12–24；p.941a17–22。",
    "counterEvidence": "同書三傳所述年份及人物組合不同，未必是同一次儀式；寶賢傳將南林寺重受繫於元嘉十一年。",
    "limitations": "後世僧傳非同時代原始受戒名冊；未讀全部傳本與相關獨立文書，不裁決精確受戒年代、各代法脈連續或現代合律性。",
    "alternatives": "將九年、十年、十一年視為不同事件或記述差異，保留待考，不以選定單年掩蓋異文。",
    "dependency": "E62 同一部僧傳的三段，不算三份獨立史證。",
    "scope": "原稿 hist L692 前半的傳戒記載；後半傳承連續與部派歸屬另待核。原單元保持 INVENTORY_ONLY。",
    "openQuestions": "不同傳記是否涉及多次受戒、南林寺重受確切日期及其他同時代佐證。",
    "evidenceIds": [
      "E62"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C20-003",
    "station": 20,
    "publicAnchor": "#women",
    "researchAnchor": "#bhikkhuni-history",
    "plain": "早期經典肯定女性能證四果，並有比丘尼漏盡解脫的記載。這與僧團受戒規範不是同一命題。",
    "proposition": "AN 8.51 §§9.5–10.1 與 MN 73 §§8.2–8.3、SA 964（T02 246c12–16）支持早期佛教文獻承認女性出家、證果及比丘尼解脫的記載。",
    "type": "早期文本共同見證",
    "assessment": "指定文本直接核證；歷史事件外部驗證另論。",
    "reason": "直接核對巴利兩經與漢譯平行段。AN 8.51 的四果問答及受具敘事分開閱讀，MN 73 與 SA 964 共同記載眾多比丘尼漏盡。",
    "directSupport": "AN 8.51 §§9.5–10.1、MN 73 §§8.2–8.3、SA 964 T02 246c12–16（E64）。",
    "counterEvidence": "AN 8.51 同時包含比丘尼對比丘的制度性規範（§§11.1、18.1）；不能由女性證果能力推論古代僧團制度完全平等。",
    "limitations": "經典敘事非獨立人口調查；巴利說多於五百，漢譯說乃至五百、有眾多。不能把兩段改寫為獨立統計一致，也不能確證每位人物的歷史證果。",
    "alternatives": "分別比較創立敘事、受戒制度、平行經解脫記載及現代律學效力。",
    "dependency": "AN 8.51 與 MN 73 屬同一巴利傳承；MN 73、SA 964 提供平行文本，並非三份獨立歷史目擊記錄。",
    "scope": "原稿 SRC-HIST-L0680；不升級相鄰八敬法及制度演變命題。",
    "openQuestions": "其他傳承的受戒敘事異文、制度形成史與現代法律效力另查。",
    "evidenceIds": [
      "E64"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
    "scopeReview": "PENDING／共同候選優先",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C20-003-R9-01"
    ]
  },
  {
    "id": "C21-001",
    "station": 21,
    "publicAnchor": "#modern",
    "researchAnchor": "#buddhist-modernism",
    "plain": "「佛教只是哲學／心理學」「正念等於全部八正道」「沒有神祇超自然」皆是19–20世紀殖民與科學衝擊下亞洲改革者與西方互動建構的現代形象；禪修亦可能有不良經驗。",
    "proposition": "原表 T21 七項現代常見說法多屬過度簡化或現代重構；世俗正念抽離原有倫理與解脫脈絡，且當代與歷史文獻皆記錄禪修風險。",
    "type": "近現代宗教史",
    "assessment": "強",
    "reason": "直接查核 McMahan (2008)、Braun (2013)、PMC11300403 全文與 Salguero (2026) 書目資訊。",
    "directSupport": "McMahan (2008)；Braun (2013)；PMC11300403；Salguero (2026)；原 T21 七列。",
    "counterEvidence": "現代正念減壓在特定臨床條件下確有實證助益，但不應因此把現代心理學改造成兩千五百年前完整佛教。",
    "limitations": "網站不提供醫療建議或保證禪修療效。",
    "alternatives": "區分「有現代臨床助益」與「等於歷史佛陀原貌」。",
    "dependency": "19世紀末世界宗教會議檔案、緬甸內觀史與當代心理學文獻。",
    "scope": "涵蓋原 TXT T21 七列。",
    "openQuestions": "不同文化背景族群對世俗正念介入的不良反應率差異仍需更多長期實證追蹤。",
    "evidenceIds": [
      "E29"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C21-002",
    "station": 21,
    "publicAnchor": "#modern",
    "researchAnchor": "#taiwan-history",
    "plain": "臺灣佛教是由清代民間信仰與齋教、日治時期（1895–1945）日本宗派與結社調適、1949戰後僧團重整及太虛／印順人間佛教與解嚴後慈善教育團體四層歷史交會形成。",
    "proposition": "臺灣當代佛教（含慈濟、佛光山、法鼓山等）是近現代華人公民社會與多重歷史傳統交互的產物，不能直接等同古印度早期僧團。",
    "type": "區域佛教史",
    "assessment": "強（整體分期）／待深查（各團體個別專史檔案）",
    "reason": "參照 Charles Jones (1999)、Marcus Bingenheimer (2004)、Richard Madsen (2007)、林佩瑩 (2020) 並配四張可驗證時期／機構實景與歷史照片。",
    "directSupport": "IMG09 龍山寺1900s；IMG10 西本願寺1932；IMG11 佛光山當代實景；IMG12 慈濟醫院2011；Jones (1999)；Lin (2020)。",
    "counterEvidence": "將臺灣人間佛教視為「純粹偏離佛法」或「完全恢復原始佛教」皆屬簡化。",
    "limitations": "臺灣各別大型團體之詳細內部史料與日治報刊尚未逐份原文校勘，明確註明研究限制；當代照片絕不冒充戰後初期歷史照片。",
    "alternatives": "並列民間信仰、日本影響、大陸僧團傳戒與公民社會實踐四軸。",
    "dependency": "專史研究與歷史影像館藏。",
    "scope": "涵蓋原 TXT CH18 四期及 IMG09–IMG12。",
    "openQuestions": "戰後初期本土齋教與來臺大陸僧團互動的地方檔案研究持續展開中。",
    "evidenceIds": [
      "E30"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C21-003",
    "station": 21,
    "publicAnchor": "#modern",
    "researchAnchor": "#taiwan-history",
    "plain": "約 1932 年臺北西本願寺臺灣別院歷史照片呈現日治時期（1895–1945）日本淨土真宗等宗派在臺傳播、1922 南瀛佛教會成立及佛教教育、女眾制度現代轉型。",
    "proposition": "日治時期臺灣佛教受日本宗派建築、教育與國家制度顯著塑形，同時存在本土齋堂、臺灣僧侶在日留學與南瀛佛教會等多重能動性。",
    "type": "歷史檔案與區域史",
    "assessment": "強（機構影像與基本轉折）／ABSTRACT_ONLY（個別書刊細節）",
    "reason": "核對約 1932 年西本願寺臺灣別院 Public Domain 歷史照片（IMG10）與林佩瑩 (2020)《Religions》開源研究、Jones (1999) 書目。",
    "directSupport": "IMG10 Honganji 1932 Public Domain plate；Pei-ying Lin (2020) Religions 11(2):61。",
    "counterEvidence": "把日治時期等同全臺佛教徹底「去中化」或全盤隸屬淨土真宗（實務上民間佛教與曹洞、臨濟各派並存互動）。",
    "limitations": "單張建築照片不代表當時全臺全部齋堂與各宗實況。",
    "alternatives": "區分清代民間基層、日治近代結社與戰後大陸僧團傳戒重建三者相互疊加。",
    "dependency": "大橋捨三郎 1932 攝影刊印檔案與當代歷史期刊。",
    "scope": "對應 IMG10 與 S21 日治時期臺灣層。",
    "openQuestions": "日治報刊《南瀛佛教》全卷數位化條目的逐篇定量分析。",
    "evidenceIds": [
      "E30"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C21-004",
    "station": 21,
    "publicAnchor": "#modern",
    "researchAnchor": "#taiwan-history",
    "plain": "1945 年後中國大陸來臺僧侶與本土團體重建規範傳戒並推廣太虛、印順「人間佛教」思想；站內佛光山園區照片為當代實景（創於 1967 年），已明標不充當戰後初期歷史檔案照。",
    "proposition": "戰後臺灣漢傳佛教透過大仙寺／白河等傳戒重建、佛學院與太虛印順思想形成大型現代宗教組織，其現代建築實景不可誤用為 1945 年初年檔案。",
    "type": "當代實景對照／戰後制度史",
    "assessment": "強（整體歷史轉折）／需分清照片拍攝時代",
    "reason": "嚴格區分 `IMG11` CC0 當代實景照片拍攝年代與 1945–1967 戰後整合事件（Jones 1999, Bingenheimer 2004）。",
    "directSupport": "IMG11 CC0 photo (before 2025-10-05)；Jones (1999) NTU DLBS record；Bingenheimer (2004)。",
    "counterEvidence": "部分網頁直接拿當代華麗寺廟照片寫上「1945年後寺院樣貌」，造成時代錯置。",
    "limitations": "Jones (1999) 專著主要查核目次索引；尚待補全戰後初期原始傳戒名錄檔案照。",
    "alternatives": "誠實標示當代實景拍攝時點並區分「機構創建年代（1967）」與「照片時代」。",
    "dependency": "專史研究與 Wikimedia Commons CC0 來源檔。",
    "scope": "對應 IMG11 與 S21 戰後時期。",
    "openQuestions": "是否可於國史館／國家文化記憶庫取得免授權障礙之 1950 年代臺灣佛教傳戒公版歷史照。",
    "evidenceIds": [
      "E30"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C21-005",
    "station": 21,
    "publicAnchor": "#modern",
    "researchAnchor": "#taiwan-history",
    "plain": "20 世紀後期至今，慈濟、佛光山、法鼓山等投入醫療慈善教育與國際交流，同時南傳、藏傳並興；為保護民眾肖像隱私，`IMG12` 選用 CC0 臺北慈濟醫院建築實景照而不用群眾志工特寫。",
    "proposition": "臺灣當代佛教將傳統佛教關懷轉化為現代醫療、大學教育與全球救災體系，乃近代華人公民社會轉型之特定歷史現象。",
    "type": "當代實景／宗教社會學",
    "assessment": "強（社會實踐現象）／ABSTRACT_ONLY（Madsen 專書全文）",
    "reason": "核對 Madsen (2007)《Democracy's Dharma》UC Press 書頁、IMG12（2011 年 CC0 無人物特寫醫院照）與人間佛教多元實踐紀錄。",
    "directSupport": "IMG12 CC0 2011-10-23 photo；UC Press Madsen (2007)。",
    "counterEvidence": "把慈善社福宣稱為古印度早期僧團唯一核心或否定其他傳統價值。",
    "limitations": "醫院建築照僅佐證機構投入醫療事業之公共存在，不涉及個別團體財務、組織內部治理評價，亦未取得 Madsen 全書付費內容逐頁校讀。",
    "alternatives": "兼顧個人隱私倫理與當代宗教現代性觀察。",
    "dependency": "公共建築實景紀錄與社會學專著書目。",
    "scope": "對應 IMG12 與 S21 當代多元化階段。",
    "openQuestions": "解嚴後不同宗派組織在世代傳承下的公共角色變遷。",
    "evidenceIds": [
      "E30"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C22-001",
    "station": 22,
    "publicAnchor": "#lab",
    "researchAnchor": "#evidence-risk",
    "plain": "原報告的九項「歷史主張審查優先程度」與十項「警覺主張」屬質性證據負擔判斷，絕不可換算成「95%造假」之類統計百分比。",
    "proposition": "秘密傳承、神聖世系、後世經典稱佛陀逐字親授、唯一正統、神通認證與付費消業等主張承擔極高舉證責任，但質性分級不等於偽造機率。",
    "type": "方法論與媒體識讀",
    "assessment": "極強（方法準則）",
    "reason": "遵循規格 §4.2 與 §6.2 規定，取消具誤導性之五格分數條，改採純文字質性證據負擔標籤與具體理由。",
    "directSupport": "原 TXT T01 六級證據、V04 九項審查風險、CH20 六類警覺主張、v1.1 十項常見主張表。DN11／DA24 分神變、他心示現與教誡；SN42.6／MA17 以石沉油浮說祈求與行為，漢譯另述信、精進、多聞、布施、智慧及八道支；AN6.63／MA111 論思與業，分類有別。僅核六本指定段，不證明現代神通、消業效果或全部業果機制。",
    "counterEvidence": "一般讀者習慣問「那有幾成是真的？」，但缺乏歷史母體樣本時任何數字皆屬杜撰。",
    "limitations": "七步查證工具箱之勾選進度僅供個人筆記，絕非真偽分數。",
    "alternatives": "以「需要獨立證據程度」取代數值量表。",
    "dependency": "現代史學舉證責任原則與早期經律查證精神之綜合。",
    "scope": "涵蓋原 TXT T01、V04、CH20 與 T23 十項研究資料庫入口。",
    "openQuestions": "無。",
    "evidenceIds": [
      "E31",
      "E53",
      "E54",
      "E55"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C22-002",
    "station": 22,
    "publicAnchor": "#lab",
    "researchAnchor": "#five-layers",
    "plain": "今日所稱「佛教」至少包含歷史佛陀教導、早期僧團編集、部派大乘密教發展、政治制度文化融合、近現代社會改革五個彼此交互影響的層次。",
    "proposition": "五層歷史模型為動態交互累積，非各層內容比例，亦非價值高低排序；尊重宗教不須放棄查證，不把歷史事實、信仰與推論混為一談。",
    "type": "總結架構與限制",
    "assessment": "強（分析框架）",
    "reason": "綜合全站22站與31組核心證據資源，明確列舉全案研究限制（部分專著僅閱摘要、跨語言逐句校勘未盡、真機真人測試狀態）。",
    "directSupport": "原 TXT V05 五層模型、CH21 限制、CH22 結論與全站22站校勘成果。",
    "counterEvidence": "本質主義立場傾向認為存在唯一不變之「純粹原始佛教」並否定其餘層次價值。",
    "limitations": "部分外文專書與付費期刊無法取得全文，均誠實標示 ABSTRACT_ONLY 或 CATALOG_ONLY。",
    "alternatives": "可作為一般民眾與進階研究者各自檢驗宗教史料的開放框架。",
    "dependency": "整合全站實證與文獻研究結果。",
    "scope": "涵蓋原 TXT V05、CH21、CH22 全章。",
    "openQuestions": "持續隨新出土寫本（如犍陀羅、吐魯番）與學術刊本更新而修訂。",
    "evidenceIds": [
      "E31",
      "E14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C15-003",
    "station": 15,
    "publicAnchor": "#china",
    "researchAnchor": "#china-adaptation",
    "plain": "早期巴漢經已有亡親供施與善惡業的條件式說法；《盂蘭盆經》另把目連救母、僧自恣日及七世父母組成特定儀式敘事，不能將兩類文獻混稱佛世逐字教導。",
    "proposition": "AN10.177 與 SA1041 共同區分亡親能否受施和施者自身果報；T685 具體連結供僧、自恣、親恩與救母敘事。兩部早期平行經明列殺生為不善業，不能將布施當作取消不善行為的保證。",
    "type": "跨傳承原典與儀式史",
    "assessment": "指定經文內容：強；儀式起源、地方普及及超自然效果：未確證",
    "reason": "直接核讀巴利固定段落、CBETA SA1041 與 T685 指定原典。早期經文中已見條件式亡者受施；T685 文本另呈特定儀式，不把傳統題署當作斷代證據。",
    "directSupport": "AN10.177:2.1–6、3.2–9.3、10.3–17.3；SA1041 T02.272b08–c17；T685 T16.779a27–b15、779b20–27、779b28–c13。",
    "counterEvidence": "SA1041 限入處餓鬼，巴利 §6.4 的現行讀文有待異本檢查；兩本並非逐字一致。T685 有不同的救度敘事與固定日期。",
    "limitations": "不得把文本內部的教義或救度敘事當成現代實證；未取得印度原本、歷史文物或地方寺院活動史料，不裁定 T685 作者、成書地、最初年代或普及速度。",
    "alternatives": "把共同主題、不同儀式安排和歷史成因分開；敬親與行善可以討論，但不藉此推銷任何付費保證。",
    "dependency": "兩部早期平行傳本與一部現存漢譯經；不能把三部文本計成三份完全獨立的目擊證據。",
    "scope": "原稿 hist L502 的早期觀念與儀式文本差異，L518 的不殺生文本依據；L500、L504 整體文化史判斷仍待核。",
    "openQuestions": "AN10.177:6.4 異本、T685 早期目錄與印度相關故事、各地盂蘭盆實施史。",
    "evidenceIds": [
      "E67",
      "E68"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C12-008",
    "station": 12,
    "publicAnchor": "#south",
    "researchAnchor": "#theravada-history",
    "plain": "《清淨道論》不是早期經藏本身，但它引用早期經偈，並依大寺傳承解釋如何修行。",
    "proposition": "SN 1.23 與 SA 599 有共同解結答偈；《清淨道論》序論引用巴利經偈、自述依大寺教導，以戒定慧及止觀術語展開。後出論著的年代與其中經偈的年代必須分開。",
    "type": "跨傳承經偈／後出註釋史",
    "assessment": "強（指定經偈與論著自述）；約5世紀歸屬為現代學術判斷",
    "reason": "2026-12-02 直接核對 SN 1.23、SA 599 固定電子版及 GRETIL PTS 序論 pp.1–4；Ronkin 2026 §1、Heim 公開導論補充年代與後世重要性。",
    "directSupport": "SN 1.23:1.1–4.4（bilara-data published blob 4ba3689821e98caf8bce53e4ebdea6fe848c4d26）；SA 599 T02.160b13–26（CBETA T0099 blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f）；Visuddhimagga Nidānādikathā, PTS Rhys Davids 1920–1921 pp.1–4（GRETIL 2014 電子版）；Heim, Oxford Bibliographies, Visuddhimagga (Buddhaghosa), DOI 10.1093/obo/9780195393521-0245，公開 Introduction；Ronkin, SEP Abhidharma §1（2026-03-31修訂）",
    "counterEvidence": "漢巴問偈及結尾有異文；經偈不含論著全部解釋細節。論著引經不代表它首創該偈。",
    "limitations": "不能證明論著全部解釋皆首創、全部可追溯佛世或覺音名下所有註釋皆出一手。未校 PTS 紙本、古寫本、SA2 173、SN7.6 或全論；不裁定修行成效。 不等於直接斷代古寫本、逐卷核證全部註釋或證明各時期所有修行者均使用此書。",
    "alternatives": "分開早期經偈、後世詮釋和現代研究；既不把註釋當成全部早期教法，也不因後出而全部排斥。",
    "dependency": "論著引用巴利經偈，並非第三份獨立早期傳本；漢譯為平行見證。現代研究為二手史學。",
    "scope": "hist L325、L327 指定主張；不提升 L345 整體現代上座部歷史判斷。",
    "openQuestions": "更早註釋傳承、其他引文異本、覺音歸名著作作者仍待查。",
    "evidenceIds": [
      "E70",
      "E71"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-002",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "樺皮年代不等於文字創作、抄寫日期或歷史佛陀親說。",
    "proposition": "Falk 2011報告KIA 26906樺皮校準年代；2012 Falk/Karashima第一章校本呈現殘存內容與抄本痕跡。",
    "type": "寫本測年與文本層次",
    "assessment": "測年公開報告及書目已核；完整寫本字形、實驗原件及成書年未核",
    "reason": "直接核讀Falk 2011 pp.13–23文字、2012 pp.19–25指定正文、LMU出版目錄。",
    "directSupport": "2011 §5 p.20：74 CE；25–43 CE（14.3%）、47–147 CE（81.1%）；2012 pp.19–25，1-50、1-52、1-53。",
    "counterEvidence": "作者說明具體發現地不清；依抄誤推測前本，無法確定前本與現卷相隔幾年。",
    "limitations": "未親驗樺皮、實驗室原報告、全卷圖版、梵漢全文或全校記。",
    "alternatives": "先區分測年、書寫與成書，再評估文獻起源。",
    "dependency": "2011與2012研究同一殘卷，並非兩件獨立實物。",
    "scope": "hist L351、L353、L355限定核證；不升格L349及T10九項。",
    "openQuestions": "測年原件、完整圖版、2013第五章校本逐行對讀。",
    "evidenceIds": [
      "E13",
      "E72"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-003",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "早期慈悲修習、佛陀覺前求道、般若經廣度眾生的菩薩行，是相關但不同的命題。",
    "proposition": "AN3.65與MA16共同記慈悲喜捨；MN26稱未覺悟的bodhisatta，MA204保留覺前求道但該段未用菩薩名相；T224明載度不可計眾生與不執取的般若論述。",
    "type": "巴漢早期平行經／後出般若經／思想史",
    "assessment": "指定電子文本內容已核；演變的精確年代、普及範圍仍待核",
    "reason": "2026-12-02 直接核讀兩巴利電子版本、MA16、MA204、T224指定段，另讀Anālayo 2010出版社摘要（E76僅作研究脈絡，不列逐單元直接核證依據）。",
    "directSupport": "AN3.65:42.1–42.4（Mahāsaṅgīti blob 23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630）；MA16 T01.439b02–07（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）；MN26:13.1–14.1（Mahāsaṅgīti blob 13c55a047999949e081742fa770cffb971acf12b）；MA204 T01.776a26–776b08（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）；T08 no.224, 427c03–13、427c14–27、428a06–13（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）",
    "counterEvidence": "MA204對應段未用菩薩名相且另有29歲敘事；早期慈悲存在不能單獨推證後世成佛誓願。T224的本無與幻化不能與一切早期無我說直接等同。",
    "limitations": "未核所有巴漢梵藏異本、T224與Split校本逐段對應、Anālayo全書及所有歷史實踐；不宣稱完整思想系譜或宗教價值排序。",
    "alternatives": "把共同倫理、名相、誓願及文本年代分開研究，不以後來概念倒填早期經文。",
    "dependency": "兩對平行經各有共同傳承；T224為另一文獻類型；現代研究為二手分析，不計作獨立古代目擊。",
    "scope": "hist L361、L362限定核證；L362的直接依據僅E74、E75，E76仍為摘要；不證菩薩道普及程度。",
    "openQuestions": "菩薩概念其他早期傳本、誓願與授記材料、般若空性與早期空教說的具體連續及差別。",
    "evidenceIds": [
      "E73",
      "E74",
      "E75",
      "E76"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-003-R9-01"
    ]
  },
  {
    "id": "C13-004",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "早期經典已談世間空與緣起中道；後出般若與《中論》另有特定的無著、無自性論證。",
    "proposition": "SN35.85／SA232共同以六處及其經驗談空；SN12.15／SA301以苦的集滅離有無；T224指定段以幻喻、無著無縛無脫論述菩薩行；T1564明引迦旃延經並以無定性維護因果四諦。",
    "type": "巴漢平行經／般若經／中觀論著的引文與思想史",
    "assessment": "指定文本與明示援引已核；不將概念關聯當作全部哲學體系的同一性或單線系譜",
    "reason": "2026-12-02 直接核讀兩巴利電子本、CBETA SA232、SA301、T224與T1564指定原文。",
    "directSupport": "SN35.85:1.2–1.9（Mahāsaṅgīti blob 0c1864212e49786e86f1c6a52ea6df36be56a72a）；SA232 T02.56b21–c01（CBETA T02n0099 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2）；SN12.15:2.1–3.9（Mahāsaṅgīti blob f62b192efa378ad4d2ef11b4d24d6e1a493efaee）；SA301 T02.85c17–86a03（CBETA T02n0099 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2）；T224 T08.427c14–27（blob fc2ab97ec040ca1717faf122d537f9208722e0da）；T30 no.1564 〈觀有無品〉20b01–06、〈觀四諦品〉33a22–25、33b01–26、33c03–15（CBETA T30n1564 blob abde3888504c0e48d3fba8ee10db0872a8e35265）",
    "counterEvidence": "問法者與漢巴用語有異；早期兩經不含《中論》的全部無自性論證。T1564 偈與釋文分別讀無與空，不能依通行引句擅改。",
    "limitations": "未校全部梵藏、其他異本及引文傳承；不推定整個般若、中觀精確成書日期，不證歷史佛陀親說所有後出論證。",
    "alternatives": "逐段標出共同母題、明示引文與新增論證；區分無常、無我、緣起與特定哲學詮釋，不以空等於一切不存在。",
    "dependency": "兩對平行經可能共同傳承；《中論》自述引迦旃延經，這是文本依存線索，不是獨立證明佛世全部中觀。",
    "scope": "hist L363限定核證：早期與後出空教說的可見關聯及擴充，不宣稱全歷史系譜已證。L364–369另核。",
    "openQuestions": "梵藏《中論》15.7、24.18–19與漢本異讀、早期其他空經及各般若傳本的比較。",
    "evidenceIds": [
      "E77",
      "E78",
      "E75",
      "E79"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-004-R9-01",
      "C13-004-R9-02"
    ]
  },
  {
    "id": "C13-005",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "早期經典已有布施、戒、忍耐、精進、禪定與慧；般若文獻明列六度，另強調般若的統攝地位。",
    "proposition": "AN8.54與SN45.8所核段的在家具足及八正道不同於六度組合；MN21／MA193保存不瞋與慈心的教誡；T224 434b03–20及436b09–11逐項說明六波羅蜜並明示六度皆行。",
    "type": "早期經典／巴漢平行經／般若經的修行架構對讀",
    "assessment": "指定修行要素與後出六度組合直接核對；只作限定發展關聯，不宣稱精確發明年代。",
    "reason": "2026-12-02直接核讀三個巴利固定JSON及MA193、T224固定CBETA電子版；早期個別內容及後出清單不可混讀。",
    "directSupport": "AN8.54:9.1–9.3、11.1–13.3（Mahāsaṅgīti blob 8c089e6465a79ed31a61f4ac5a8624b2a9e52802）；SN45.8:8.1–8.6、10.1–10.6（blob f114637d34c6054d03c83481be56cb03593be8d5）；MN21:19.12–15、20.1–5、21.1–5（Mahāsaṅgīti blob 8388da261c4b895776318e7c9caf64c2ec63f7f5）；MA193 T01.746a13–24（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）；T08 no.224, 434b03–20、436b09–11（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）",
    "counterEvidence": "AN8.54尚包括信且面向在家者；SN45.8屬八正道；MN21與MA193指定段慈心表述及漢本續列悲喜捨不同；T224特別重般若但明言六度皆行。",
    "limitations": "未對所有早期經律作窮盡性術語檢索，未全面校讀其他六度、十度及梵犍陀羅異本，不能由一組材料斷定首次出現時地或所有宗派單線發展。",
    "alternatives": "分別比對實踐內容、命名、組合、目的與文獻年代；以證據支撐具體差異，不以同義概念證明全文同源。",
    "dependency": "MN21與MA193可能共同傳承；T224是同一漢譯內的兩段，不是兩份獨立傳承。",
    "scope": "hist L364限定核證：早期修行內容與後出六度組合之關聯；不證完整歷史系譜。",
    "openQuestions": "早期漢譯具足與八正道異文、各部派菩薩文獻四度／六度／十度的演進及其他般若見證本。",
    "evidenceIds": [
      "E80",
      "E81",
      "E82"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-005-R9-01"
    ]
  },
  {
    "id": "C13-006",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "過去、未來多佛與不同佛國的現在諸佛，不是同一層次的主張。",
    "proposition": "DN14／DA1、DN26／DA6保存跨時多佛；MN115／MA181有兩佛並出限制，巴利明示同一世界界域。T224有其他佛國夢境與三世諸佛功德敘述；T362明述他方現在佛；T366說西方及東方佛。",
    "type": "巴漢傳本／後出大乘漢譯的限定比較",
    "assessment": "限定文本對照支持佛陀觀念及佛國敘事的擴充關聯；不證單線歷史系譜。",
    "reason": "2026-12-02 直接核讀固定巴利JSON、CBETA XML所列段落；原文短引、解釋與歷史推論分開。",
    "directSupport": "DN14:1.4.1–7（Mahāsaṅgīti blob cedafa40199a91d827c61f553a83ce99d5da03cf）；DN26:25.1–6（03f7989f83a4bbe998929772d56eb2e4976d4002）；DA1 T01.1c27–2a03、DA6 T01.41c29–42a06（CBETA T01n0001 blob a108fba6d5cd24ee5fb98f3974b05878b79aef6b）；MN115:14.1–4（Mahāsaṅgīti blob 5e016fad9530076b7cc22f3ed92cfa7279b8f9a3）；MA181 T01.723c26–724a02（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）；T08 no.224, 435b09–20、440a02–10（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）；T12 no.362, 300b04–07、301a11–22、303b17–22（CBETA T12n0362 blob d6043aaeb112d645d09ab52d1b1f96719ad5af64）；T12 no.366, 346c10–16、347b09–21（CBETA T12n0366 blob 8b983b818d02c649b3b110672b997d695335add0）",
    "counterEvidence": "巴利限定同一世界界域與不先不後；漢本用世中，不逐字等同。不同世界的說法不能直接判為同一世界兩佛並出；T224第一段是夢境。",
    "limitations": "不證精確年代、地域起源、所有早期經典均無其他世界佛、諸佛國的物理存在。彌勒段亦不自動等於佛世原話。",
    "alternatives": "分別比較時間軸、世界範圍、敘事類型及證據強度；早期與後出文本可能有承接、再詮釋或其他發展路線。",
    "dependency": "兩對巴漢長經與多界經各有共同傳承的可能；多部大乘材料不能自動計為彼此獨立的歷史證人。",
    "scope": "hist L365 限定核證：早期多佛相關觀念與後出其他佛國的具體文本對照；不證整段原稿的所有歷史推論。",
    "openQuestions": "其他多佛國早期傳本、各經文本層次、佛國與宇宙觀的獨立形成史。",
    "evidenceIds": [
      "E83",
      "E84",
      "E85",
      "E86",
      "E88"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-007",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "阿彌陀佛與西方佛國在現存淨土經漢譯有具體見證，版本的名字及修持條件不可混合。",
    "proposition": "T362敘曇摩迦二十四願與西方須摩題；T360說法藏、西方安樂、至心信樂乃至十念及排除條件；T366說西方極樂、名號一至七日一心不亂。",
    "type": "巴漢傳本／後出大乘漢譯的限定比較",
    "assessment": "直接核對現存淨土經指定段及其差異；將歷史文獻與宗教效果分開。",
    "reason": "2026-12-02 直接核讀固定巴利JSON、CBETA XML所列段落；原文短引、解釋與歷史推論分開。",
    "directSupport": "T12 no.362, 300b04–07、301a11–22、303b17–22（CBETA T12n0362 blob d6043aaeb112d645d09ab52d1b1f96719ad5af64）；T12 no.360, 268a26–b02、270a03–08、272c04–09（CBETA T12n0360 blob c8ed748c131e7941ccb5be0e68e4e940a88aa927）；T12 no.366, 346c10–16、347b09–21（CBETA T12n0366 blob 8b983b818d02c649b3b110672b997d695335add0）",
    "counterEvidence": "T362明言二十四願，不能套用T360整套願文；T360十念及排除條件與T366一至七日及善根福德因緣不是同一句。",
    "limitations": "未窮盡巴利四部及漢譯四阿含全文搜尋、未核梵藏T361／T363／T364／T367全本，不從漢譯題署推出最早年代、印度西北或中亞為唯一發源地；不驗證往生結果。",
    "alternatives": "依各見證本逐願、逐段、逐詞核對，再結合可定年寫本及經錄研究；保留宗教傳統解釋而不混同歷史證明。",
    "dependency": "大本兩漢譯與短本可能有共同傳承及相互關聯；差異不自動等於單向增刪，更不等於三個獨立的佛世見證。",
    "scope": "hist L366 限定核證：現存後出淨土經系統之教說及版本差異；原稿確切形成史仍需學術證據，不把指定段落對讀當成絕對不存在證明。",
    "openQuestions": "五種大本及兩種短本、梵藏傳本、各願計數差異、最早可靠寫本與漢譯經錄定年。",
    "evidenceIds": [
      "E86",
      "E87",
      "E88"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-008",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "如來藏與佛性的明確表述可在大乘漢譯核查，但不應把所有傳承的佛性或無我混作同一句。",
    "proposition": "T666以蓮花中的佛身譬喻覆藏，明言一切眾生如來之藏常住不變；T353區分空如來藏與不空如來藏。",
    "type": "早期巴利經典與後出大乘文本的限定比較",
    "assessment": "指定原典與研究正文交叉核證；保留歷史定年、教義詮釋及實際效果的界線。",
    "reason": "2026-12-02 直接讀取固定巴利JSON與CBETA XML、指定研究正文；各文本分開登錄，不將譬喻或術語相似視為逐字同一。",
    "directSupport": "T16.457b26–c12（E89）；T12.221b17–20、221c13–19（E90）；SN22.59:5.1–5.4（E93）；Gardner 2019 指定正文（E95）。",
    "counterEvidence": "巴利無我段談五蘊之識非我，不使用如來藏公式；T353空／不空各有賓語，不可簡化成一切皆有永恆靈魂。",
    "limitations": "未校T667、梵藏本及全藏；Gardner轉述學者定年，未重讀所有著作；不判定宗教實效。",
    "alternatives": "分別研究常住表述、除障譬喻、佛性潛能及不同詮釋；不從詞義直接判定現代宗派。",
    "dependency": "後出大乘經彼此可能有依存或共同語境，不能作獨立佛世目擊。",
    "scope": "hist L367 限定核證：大乘佛性文本與思想史研究；不宣稱首次成書年月。",
    "openQuestions": "T667、梵藏平行、如來藏經群次序與異文。",
    "evidenceIds": [
      "E89",
      "E90",
      "E93",
      "E95"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-009",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "唯識的三能變與三性是具體的論書理論，不是早期五蘊之識的同義詞。",
    "proposition": "T1586第1–8頌及20–23頌系統列三能變與三性，並闡釋三無性。無著、世親約四至五世紀的系統化為現代學術概估。",
    "type": "早期巴利經典與後出大乘文本的限定比較",
    "assessment": "指定原典與研究正文交叉核證；保留歷史定年、教義詮釋及實際效果的界線。",
    "reason": "2026-12-02 直接讀取固定巴利JSON與CBETA XML、指定研究正文；各文本分開登錄，不將譬喻或術語相似視為逐字同一。",
    "directSupport": "T31.60a27–b19、61a14–23（E91）；SN22.59:5.1–5.4（E93）；SEP 2024 導言、§3.2、§3.3（E94）。",
    "counterEvidence": "早期經文識非我與唯識論的分析層次不同；唯識各文本與現代學術對唯心說的解讀並不一致。",
    "limitations": "唐譯題署不等於成書年份；未校梵藏全文、唯識諸論或作者歸屬。",
    "alternatives": "分開三性、識分類、解脫論和哲學詮釋，再逐文本追查。",
    "dependency": "論書及後代註釋可能共用經典術語，不能用重複詞彙證明同一學說已定型。",
    "scope": "hist L368 限定核證：明確文本與約四至五世紀系統化研究；不定創始日。",
    "openQuestions": "各唯識經論層次、梵本頌文與三性不同詮釋。",
    "evidenceIds": [
      "E91",
      "E93",
      "E94"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-010",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "早期法身稱謂與後出三身論應分開讀。",
    "proposition": "DN27稱如來法身等；SN22.87談見法見佛；T1594明確列自性身、受用身、變化身並逐一解釋。",
    "type": "早期巴利經典與後出大乘文本的限定比較",
    "assessment": "指定原典與研究正文交叉核證；保留歷史定年、教義詮釋及實際效果的界線。",
    "reason": "2026-12-02 直接讀取固定巴利JSON與CBETA XML、指定研究正文；各文本分開登錄，不將譬喻或術語相似視為逐字同一。",
    "directSupport": "DN27:9.6、SN22.87:3.2–3.3（E93）；T31.133a14–21、149a18–26（E92）。",
    "counterEvidence": "早期指定段未列三身分類；見法與如來稱謂不等於完整哲學體系；T1594使用受用、變化等自身術語。",
    "limitations": "未窮盡早期經藏、其他三身論版本或最早定型時間；不證任何佛身客觀實存。",
    "alternatives": "從稱謂、說法場景、法身定義、三身明列各階段分開檢驗。",
    "dependency": "術語承接或再詮釋可並存；不由選定文獻推出單線歷史。",
    "scope": "hist L369 限定核證：指定早期經與後出論書的文本層次比較。",
    "openQuestions": "T1593等譯本、梵藏及三身術語形成史。",
    "evidenceIds": [
      "E92",
      "E93"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-011",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "經典內的說法者、如法認可及歷史上佛陀親口說出某句話，是不同的研究問題。",
    "proposition": "MN44／MA210 的法樂比丘尼問答皆有佛陀認可的敘事但人物與回報方式有異；T1593／T1594 則有十項殊勝與菩提目的的佛語正當性論證。",
    "type": "巴漢早期平行經與後出論書之限定文本比較",
    "assessment": "直接核讀指定電子原典；可核文本中的權威主張，不能升格為獨立歷史親說證明。",
    "reason": "2026-12-02 直接讀取固定巴利 JSON、CBETA XML 指定段，保留不同傳承的措辭、人物與文本自身的論證。",
    "directSupport": "MN44:29.14–30.6、MA210 T01.788a14–24、790a14–b07（E96）；T1593 T31.113b28–c11、T1594 T31.133a03–27（E97）。早期轉述查核另見 DN16／DA2（E01、E02）。",
    "counterEvidence": "巴利本由男居士轉述、漢本由比丘尼向佛回報且稱提問者優婆夷；不能把所有細節併為同一佛世實錄。論書所稱殊勝也不是外部年代證據。",
    "limitations": "未核所有佛語定義、全藏是否存在十項思想、梵藏全本、歷史事件發生與否；不據此替任何宗派裁定正統性。",
    "alternatives": "先辨別原典敘述中的說者、認可者、規範性論證，再用獨立文獻與物質證據追問年代和歷史來源。",
    "dependency": "兩部平行經可能來自共同傳承；兩譯為同一論書的見證，不是獨立佛世目擊資料。",
    "scope": "hist L377、381 限定核證：宗教權威可以有弟子說法如法認可或論書自身正當性論證；其廣泛歷史定年與全藏主張不因此核證。",
    "openQuestions": "其他律藏的佛語定義、諸部派佛語判準、梵藏異文與最早文獻年代。",
    "evidenceIds": [
      "E01",
      "E02",
      "E96",
      "E97"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原命題含不同資格材料，須拆開核對；不恢復混合原文。",
    "scopeReview": "PENDING／混合命題拆分",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C13-012",
    "station": 13,
    "publicAnchor": "#mahayana",
    "researchAnchor": "#mahayana-origins",
    "plain": "居家參與、出家苦行與大乘起源是不同問題。",
    "proposition": "T322、T323談居家及出家菩薩；T323另述閑居、少求、三昧並肯定居家郁迦；T418對白衣及比丘提出修行要求。Harrison指定正文挑戰反僧單因說。",
    "type": "大乘漢譯指定段與近現代研究",
    "assessment": "具體文本反例及研究史限定核證；不判唯一成因。",
    "reason": "2026-12-02直接核讀三個固定CBETA XML與研究指定正文；Harrison p.75另看影像。Drewes僅摘要導讀。",
    "directSupport": "T12.15c06–19、19a20–24、19c08–14；T12.23b14–23、27c14–23、28a18–25、30c03–07（E99）；T13.909b20–29、910b12–21（E100）；Harrison 1987 pp.74–76、86（E101）。",
    "counterEvidence": "T323另肯定居家郁迦；不支持所有出家者皆優越。規範文本不等於實際金流或社會行為。",
    "limitations": "未校梵藏及T310第19會，未核全書目、人口樣本或寺院經濟史；不排除政治經濟因素或證實唯一森林起源。",
    "alternatives": "分開僧俗參與、出家理想、書寫流通、贊助與制度歸屬，尋獨立文獻與考古佐證。",
    "dependency": "T322與T323為相關傳本；Harrison引用其中材料，非額外獨立原典；Drewes為研究綜述。",
    "scope": "hist L391限定核證：文本含出家精進與閑居、學者挑戰在家反僧單因說；不核定實際參與者或L393–395社會因果。",
    "openQuestions": "其他漢譯、藏本、碑銘贊助人及規範與實踐；E102僅研究導讀。",
    "evidenceIds": [
      "E99",
      "E100",
      "E101",
      "E102"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-004",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#surangama-origin",
    "plain": "古代佛教文獻已有疑經與撰述辨別，不必把摘編、歸屬存疑、記名撰述當成同一件事。",
    "proposition": "《出三藏記集》卷五分列抄經、道安疑經及僧祐疑經偽撰；具體條目區分譯者歸屬問題與撰者記載。",
    "type": "經錄原典",
    "assessment": "強（指定經錄有此記載）；不判定所列文獻真偽",
    "reason": "直接讀回 CBETA T2145 XML 指定行；道安疑經序、部卷數及僧祐續錄可逐段定位。",
    "directSupport": "T55.37c01–09、37c22（抄經）；38b07–16、38c16–27（道安疑錄及僧祐續錄）；39a06–07、39a19–25（疑錄理由與曇靖撰記載）。",
    "counterEvidence": "抄經可為省文略說或後來抄撮；經錄把部分材料列疑，部分記撰者。不能以抄經或疑錄身分直接證明惡意偽造。",
    "limitations": "僅核現存 T2145 指定段；未得道安原始錄本，未逐篇考證疑經與撰述，未證記載的作者身分及故意欺騙；現代政策另見 C14-005，不由本古代材料核證。",
    "alternatives": "分別追查版本、經錄、翻譯歸屬、文體、平行材料與成書層次；保留經錄作者的判斷而非冒充現代鑑定。",
    "dependency": "道安錄由僧祐編存，不能當兩件獨立出土文獻；古代經錄與現代資料庫收錄亦分開。",
    "scope": "hist L473、475、477、481 限定核證：古代已有疑偽查辨及收錄不等於親說認證；L479 現代CBETA政策另由 C14-005 限定核證。",
    "openQuestions": "所列經典的異本、原始道安錄傳本及不同古代經錄的收錄判準。",
    "evidenceIds": [
      "E103"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-005",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#surangama-origin",
    "plain": "電子佛典收錄、古代入藏與歷史上的佛陀親說不是同一種認證。",
    "proposition": "CBETA 官方問答及立場說明將自身定位為電子文獻提供者，並明示不替所收文獻鑑別真偽；說明歷代編者判斷與入藏內容有差異。",
    "type": "現代機構公開政策正文（非古經或考古實物）",
    "assessment": "強：直接核對官方自述；對每部經的歷史真偽不作判定。",
    "reason": "2026-12-02 讀取 cbeta.org/faq 第3、4題與 cbeta.org/post/30674 正文，原稿所述政策有直接資料支持。",
    "directSupport": "E104：官方立場正文第2、3段及常見問答第3、4題。古代經錄實例另由 E103 支持。",
    "counterEvidence": "現代新典籍另有審議制度；審議收錄不等於確認原說者。未收錄也不等於偽經。",
    "limitations": "只核機構公開自述與其歷代差異說明；未獨立核查每部古代藏經、審議結果或所有政策執行細節。",
    "alternatives": "遇到收錄作品，分開查經號、版本、經錄、平行文獻及可定年見證，再評估具體主張。",
    "dependency": "問答與立場文章出自同一機構，互為說明而非兩份獨立證據；E103 古代經錄與現代政策性質不同。",
    "scope": "hist L479 限定核證：CBETA 自述歷代藏經內容及判斷有差異，數位收錄不等於真偽認證；不證每一歷代藏經的全部編纂規則。",
    "openQuestions": "不同歷代藏經的實際編目準則、個別經本最早見證及傳承歸屬仍須逐案核查。",
    "evidenceIds": [
      "E104"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-006",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#surangama-origin",
    "plain": "兩部同含首楞嚴的經典、唐代經錄署名與現代來源假說必須分開。",
    "proposition": "T945／T642 有不同題署與說法場景；T2154 記懷迪筆受，T2152 記房融筆受、懷迪證譯，T2157 延續後者敘事。T945 十種仙段列漢地研究者關注的語彙，Jia 2022 提出翻譯互動解釋。",
    "type": "現存原典指定段、古代經錄及現代學術研究",
    "assessment": "強：可核對現存文字與學者論證；不裁定真實成書過程。",
    "reason": "2026-12-02 讀回五個 CBETA XML 固定 blob；另讀 Jia 2022 指定正文及結論，保留其引用史料與未核底本限制。",
    "directSupport": "E105 T19.106b02–24、145c01–10；T15.629b11–16、629c10–20、630a21–29。E106 T55.571c14–26、603a21–24；371c24–372a06；874a14–27、935a01–03。E107 Jia 2022 pp.4–5、7、10–12 指定段及結論。",
    "counterEvidence": "漢地術語與譯者記載差異可支持質疑；Jia 則以兩種傳本流通、政治處境與翻譯替換解釋，明確保留學者之間分歧。T945 指定段本身以不依正覺修三摩地描述十種仙，不是無條件推薦該類術法。",
    "limitations": "未取得房山石經原件、早期日本舊寫本、T945 梵本、完整譯稿或反方學者原論全文；PDF影像取回失敗，僅讀公開文字。無法據此確認全經印度原本或漢地成書、精確作者與動機。",
    "alternatives": "將譯場角色、成書語言、文本流傳、後來潤色及歷史佛陀親說分開，逐版本考證；不以同名 T642 替 T945 證明來源。",
    "dependency": "智昇兩部經錄非兩個獨立作者；圓照後錄可能承繼前錄。Jia 所引房山、玄叡等為研究中的引據，未經本次獨立校驗。",
    "scope": "hist L462、464、466 限定核證：古代歸屬記載差異及 Jia 所整理的早期爭論（早期爭論原文尚待核）；漢地語彙與兩類來源解釋；2022年仍有研究。不裁定何者真實或全本年代。",
    "openQuestions": "房山本題署原件、玄叡及日本古抄本、望月信亨等反方全文、T945 各傳本及梵文對應是否存在。",
    "evidenceIds": [
      "E105",
      "E106",
      "E107"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "C14-007",
    "station": 14,
    "publicAnchor": "#texts",
    "researchAnchor": "#heart-sutra-origin",
    "plain": "三漢本實際有重疊、刪節和用字差異；唐註明示摘編解釋，回譯方向則是比較文獻學論證。",
    "proposition": "T223、T250保留三世空法句及各蘊空故無相句組，T251略去；T223本段續列果位，兩部心經轉以無所得故。T1710／T1711 明示大經摘錄；Nattier 1992（2006日譯）以漢梵差異推論漢語中介回譯。",
    "type": "漢文原典／唐註與現代比較研究",
    "assessment": "強：指定漢文異讀與早期註釋；回譯為具論證的學術假說，作者與動機未定。",
    "reason": "本輪直接讀五固定 CBETA XML blob（E108、E110）；公開日譯指定正文、結論與注47–48（E109）；不將日譯當英文原刊。",
    "directSupport": "E108 T08.223a10–24、847c09–29、848c02–23；E110 T33.524a25–29、543b16–19；E109 日譯 pp.35–37、62–63、72–73。",
    "counterEvidence": "T250較接近T223不能單獨證明T250早於T251；注47–48討論陀羅尼及摘編解釋，Attwood 2020 另有故意塑造前史的推論（E20D）；福井日文原著仍待核。",
    "limitations": "未取得1992與2021英文原刊全文、日譯PDF頁面影像、福井原著及梵文寫本全校；不將目錄22項等同22項論證已查證，不由題署決定作者意圖。",
    "alternatives": "把現存重疊、抄集過程、回譯方向、玄奘角色與是否故意托名分為不同命題；保留印度前身或不同傳本的可能。",
    "dependency": "同一原刊及其日譯非獨立研究；現代作者引用古註亦非獨立古證，故另外讀回古註。",
    "scope": "hist L426、428、456、458 限定核證：Nattier 的兩路圖解與結論、日譯注中所述體裁替代說及歷史判斷限度；L454仍待2021正文逐點核證。",
    "openQuestions": "1992英文原文、2021年22項正文、福井1994等反方原著與梵文不同寫本仍須取得。",
    "evidenceIds": [
      "E108",
      "E109",
      "E110",
      "E20D"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。",
    "scopeReview": "EXCLUDED／歷史封存",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  }
];

// R9 source of truth: admitted bounded propositions, not whole-text endorsement.
export const R9_CORE_CLAIMS = [
  {
    "id": "C02-001-R9-01",
    "scopeStatus": "CORE",
    "statement": "兩個早期傳承都用古鼓損壞的故事提醒：不能因文辭華美而忽略深義教法。",
    "story": "古時有人有一面鼓。鼓用久了，破裂後一再修補，最後失去了原有的樣子或聲音。經文拿這件事提醒修行者：如果不願聽聞、理解及學習深義教法，卻一味重視別的華美說法，原來的教法就可能消失。因此應認真學習與空相應的深義教說。",
    "differences": "巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。這些版本特有細節不能合併為共有。",
    "limitations": "共同母題與警告在不同早期傳承可實讀；不證明哪一版最早、不證明故事是可考的真實事件，也不表示任何當代宗派必然篡改。現有平行索引只確認這兩本；其他語系殘片仍可查。",
    "witnessIds": [
      "E05-SN20.7",
      "E05-SA1258"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "labPresentation": {
      "boundaries": "兩傳承共同保留古鼓及忽略深義的警告；修補材料與敘事不同。不能推定一切現代改編有害。",
      "historical": "可核定兩條早期傳承共有古鼓譬喻，不是古鼓事件本身的歷史證明。",
      "doctrinal": "珍視深義、不單憑文辭取捨，不等於禁止所有改編。",
      "revisions": "古鼓譬喻提醒人重視深義，而非單憑華美文辭；兩本故事細節不同。現代改編須另審內容，聽鼓減壓的效果尚待實證。"
    }
  },
  {
    "id": "C05-001-R9-01",
    "scopeStatus": "CORE",
    "statement": "不同早期經律傳本共同保存羅睺羅的水器、王象、明鏡教誡：不故意妄語，反覆省察身、口、意，停止不善行為並培養善行。",
    "story": "佛陀以洗腳後的水器，提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質；再以王象是否護住長鼻，比喻失去誠實約束的危險；以照鏡子反覆省察身、語、意，事前避免不善、進行中停止、事後檢查及防止再犯，也繼續培養善行。",
    "differences": "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。三本身語意的展開次序及事後處置並不逐字相同。",
    "limitations": "共同經律記載不是逐字歷史實錄，不證明業報已由科學證實或所有傳承完全一致。漢譯《中阿含》與根本說一切有部律的系譜關係複雜，保守不計作兩個完全獨立家族；藏譯及梵文殘片尚未校勘。出家規範的發露程序與現代人際道歉須分開。",
    "witnessIds": [
      "E08-MN61",
      "E08-MA14",
      "E08B-T1442"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "rahulaNarrative": [
      {
        "heading": "第一幕：佛陀洗腳後問羅睺羅",
        "body": "在巴利《中部》，佛陀來到羅睺羅住處，羅睺羅準備座位和洗腳水。佛陀留下少量水，問他看見了嗎？羅睺羅回答看見了。佛陀說，故意說謊而不覺得羞愧的人，出家修行的實質也只剩這麼少。接著倒掉剩水，把水器倒覆，再翻仰，讓他看見它依然空空的。漢譯《中阿含》也保存四個動作與問答，反覆提醒即使戲笑也不得妄言。",
        "refs": [
          {
            "id": "E08-MN61",
            "label": "MN 61:2–6",
            "start": "2.1"
          },
          {
            "id": "E08-MA14",
            "label": "MA 14 T01.436a19–b12",
            "start": "0436a19"
          }
        ]
      },
      {
        "heading": "第二幕：一頭護著長鼻的王象",
        "body": "佛陀舉例：王象作戰時，其他部位都投入，卻保護鼻子。馴象者因此認為牠仍愛惜性命；等到連長鼻也投入，便認為牠已不惜性命，無所不為。經文拿這個故事警示：故意說謊而不慚愧，會使人失去對其他惡行的約束。這是經文中的比喻，不是動物學定律，也不是說一次無心失言就必然犯盡惡行。",
        "refs": [
          {
            "id": "E08-MN61",
            "label": "MN 61:7.1–11",
            "start": "7.1"
          },
          {
            "id": "E08-MA14",
            "label": "MA 14 T01.436b12–27",
            "start": "0436b12"
          },
          {
            "id": "E08B-T1442",
            "label": "T1442 T23.760c21–761a05",
            "start": "0760c21"
          }
        ]
      },
      {
        "heading": "第三幕：為什麼照鏡子？",
        "body": "佛陀問羅睺羅鏡子有什麼用，羅睺羅回答是用來照看的。佛陀接著教他反覆觀察身、語、意：想做之前先想是否傷害自己或別人，正在做時發現有害就停止，做完後看結果並防止再犯。巴利本對已作不善的身行、語行要求向導師或有智慧的同修發露；對不善意行則要求辨識、厭離與防護。無害善行則應歡喜、繼續培育，而不是一切行為都不做。",
        "refs": [
          {
            "id": "E08-MN61",
            "label": "MN 61:8–18",
            "start": "8.1"
          },
          {
            "id": "E08-MA14",
            "label": "MA 14 T01.436c07–437b22",
            "start": "0436c07"
          },
          {
            "id": "E08B-T1442",
            "label": "T1442 T23.761a06–b17",
            "start": "0761a06"
          }
        ]
      }
    ],
    "rahulaExhibits": [
      {
        "prompt": "展牌一｜展出的水盆第四步應標為哪個版本？",
        "material": "根本說一切有部律 T23.760c：傾側至地，接著覆之于地。MN 61／MA 14 則保留倒覆後翻仰的對照。",
        "why": "共同的妄語教誡不代表每個動作相同；應保存各傳本的異文。"
      },
      {
        "prompt": "展牌二｜羅怙羅受教的結尾就是正式制戒嗎？",
        "material": "T1442 T23.761b17：「此是緣起，尚未制戒。」此處明示羅怙羅故事只是教誡緣起；後續制戒敘事不在本共同命題的入選段落內。",
        "why": "廣律明示尚未制戒；兩段是傳本文學中的敘事層次，不能據此裁定實際年代。"
      },
      {
        "prompt": "展牌三｜三份經律能支持多強的結論？",
        "material": "T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。漢譯兩本可能有共同系譜。",
        "why": "文本共同核心、文獻間依存及歷史事實必須分開。"
      },
      {
        "prompt": "展牌一｜話說到一半，發現正在傷害別人",
        "material": "MN 61:12.1–6、13.1–6：事前反省欲作的語行；進行中若發現有害，應停止該語行。",
        "why": "事前不作與做中停止是不同時點的處置；不是只靠事後道歉。"
      },
      {
        "prompt": "展牌二｜傷人的行為已經做完",
        "material": "MN 61:11.6–7、14.6–7：有害身行或語行，向導師或有智慧的同修發露、說明並在未來防護。",
        "why": "經文要求身、語行的發露與未來防護；現代道歉是應用，不保證後果消失。"
      },
      {
        "prompt": "展牌三｜只有內心生起有害的念頭",
        "material": "MN 61:17.6–7：有害意行應知其不善、厭離並防護；此段未重複身語行向師長或同修發露的措辭。",
        "why": "身、口、意都要省察，但巴利本在事後處置上有具體區別。"
      },
      {
        "prompt": "展牌四｜檢查之後，確定這次行為善且無害",
        "material": "MN 61:11.8–10、14.8–10、17.8–10：已做的身口意善行，應歡喜並持續學習善法。",
        "why": "省察不是一律停止；正向培育也不保證免除所有外在傷害。"
      }
    ]
  },
  {
    "id": "C03-001-R9-01",
    "scopeStatus": "CORE",
    "statement": "巴利《中部》與漢譯《中阿含》共同記載：不知道他人內心的比丘，應以眼耳可知的言行長期調查如來，再問其理由、聽聞教法並親身理解，而非僅因頭銜相信。",
    "story": "佛陀向比丘提出問題：如果不能直接知道他人的內心，要怎麼調查如來？比丘請他詳細說明。經文依次檢查眼耳可知的染污、混雜與清淨表現，考察善行是否持久，再進一步考察動機、提出疑問、聽聞教法並親身理解。兩本都以有根據的信心為宗教語境中的終點，而不是永遠懷疑或只憑表面印象。",
    "differences": "MN 47:8 問比丘獲得名聞聲望後是否出現過患；MA 186 T01.731b21–24 問是否為名譽、利義入禪，其答句仍作「非為災患故入此禪也」，不以巴利補正漢譯。MN 47:9–10 詳述非因恐懼而止息、離欲及對不同人的態度；MA 186 有相近問答但文字不同。MN 47 結尾稱 ākāravatī saddhā；MA 186 稱「信見本不壞智相應」。巴利 MN 47:14.4、15.8 明列對佛、法、僧的信心；漢譯 MA 186 T01.731c20–21、732a01–05 著重對世尊正盡覺的靖信及已立信根，不能當作逐字共有的三項表述。",
    "limitations": "共同宗教教誡不等於歷史對話逐字實錄或驗證覺悟、全知、神通的科學方法。外在觀察有取樣與情境限制，無法證明無過失或內在解脫；現代社區海報案例不是古經事件。兩部早期傳承不同，但不推定其共同祖源的細節或所有傳本均一致。",
    "witnessIds": [
      "E06-MN47",
      "E06-MA186"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "teacherNarrative": [
      {
        "heading": "第一幕：連佛陀也可以被調查？",
        "body": "經文記載，佛陀向比丘提出問題：一個不能直接知道他人內心的人，要怎麼調查如來是不是正等覺者？比丘請佛陀說明。佛陀回答，先用眼睛與耳朵能知道的事來查，而不是假裝看得到別人的內心。",
        "refs": [
          {
            "id": "E06-MN47",
            "start": "2.1",
            "label": "MN 47:2.1–4.1"
          },
          {
            "id": "E06-MA186",
            "start": "0731b03",
            "label": "MA 186 T01.731b03–11"
          }
        ]
      },
      {
        "heading": "第二幕：不要只看一兩次表現",
        "body": "先觀察有沒有染污的表現，再檢查混雜的表現、清淨的表現，並問這些良好行為是暫時的，還是長久如此。巴利本接著問成名後是否有過患、是否只因害怕而止息；漢譯本問是否為名譽、利益而入禪。兩本的句子不能硬拼成相同的清單。",
        "refs": [
          {
            "id": "E06-MN47",
            "start": "4.1",
            "label": "MN 47:4–10"
          },
          {
            "id": "E06-MA186",
            "start": "0731b09",
            "label": "MA 186 T01.731b09–c06"
          }
        ]
      },
      {
        "heading": "第三幕：別人問你，理由是什麼？",
        "body": "經文要求能說明觀察及理由，並向如來詢問，再聽聞由淺入深的教法、親自理解其中的法。經文的結尾不是永遠不信任何人，而是經查問、聞法與理解而建立有根據的信心。巴利本明列對佛、法、僧的信心；漢譯本著重對如來正盡覺的靖信與信根。這是原典的宗教語境，不是現代科學對他人內心的檢測報告。",
        "refs": [
          {
            "id": "E06-MN47",
            "start": "14.4",
            "label": "MN 47:14.4–16"
          },
          {
            "id": "E06-MA186",
            "start": "0731c16",
            "label": "MA 186 T01.731c16–732a08"
          }
        ]
      }
    ]
  },
  {
    "id": "C01-001-R9-01",
    "fourAuthorityPresentation": {
      "sources": [
        "聲稱親自從佛陀聽受。",
        "聲稱從某處有長老的僧團聽受。",
        "聲稱從多位通達法、律者聽受。",
        "聲稱從一位通達法、律者聽受。"
      ],
      "sourcesNote": "巴利第三、第四類明稱長老，漢譯稱持法、持律、持律儀的多位／一比丘。",
      "procedure": "巴利本說記清詞句，核對經與律；漢譯本說於諸經推其虛實，依律、依法究其本末。若不相應則捨棄，不傳播；若相應則受持。這是原典所述教內查驗。",
      "paliNote": "作 otāretabbāni。兩經同傳承，不能算兩個獨立家族。DN 16:4.10.2、4.11.2 稱多位、一位長老，通達法、律及本母等。",
      "hanNote": "第三、四類 T01.17c26–18a22 稱眾多／一比丘持法、持律、持律儀者。原典另列法，不能改為所有版本只有兩項。相應受持與相違捐捨見各段。"
    },
    "scopeStatus": "CORE",
    "statement": "不同早期經藏傳承都保存四類受法來源的查驗規則：親聞佛說、僧團、多位持法持律者、一位持法持律者；聽到轉述時不先讚同或斥責，而須以經律核對，相應則受持，不相應則捨棄。",
    "story": "佛陀在最後遊行期間對比丘講述四大教法。若有比丘說親聞佛陀、親聞某處僧團、親聞多位通達經律者，或親聞一位通達經律者，接收者都不應只憑來源先表示贊成或反對。巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實，依法、依律究其本末。兩本皆分別說明不相應與相應時的處理。身分不能代替查驗。",
    "differences": "DN 16:4.8–11 及同傳承 AN 4.180:2–9 列經、律，第三與第四類明稱長老、持法、持律、持本母等；DA 2 T01.17c27–18a22 則稱眾多／一比丘持法、持律、持律儀者，並列經、律、法。不能把漢譯「法」抹去，也不把巴利資格強加給漢譯。既有 E04 梵文校本屬部分見證，本次未重校寫本或其校記；不增加獨立傳承計數。",
    "limitations": "經文中的古代教內裁決把相應的說法認作佛說；它不等於現代文獻學證明每句為歷史人物逐字原話，也不表示當時已有今日全部定型大藏經。證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計，不是兩經另列的第三種處置。",
    "witnessIds": [
      "E01-DN16-F",
      "E01-AN4.180-F",
      "E02-DA2-F"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "fourDeskReasons": [
      {
        "key": "v1",
        "reason": "兩本正文共同保存不先褒貶、記清轉述、核對經律的程序；漢譯另列法。可以收錄這個有限白話重點，不標成逐字佛說。"
      },
      {
        "key": "v2",
        "reason": "DN 16:4.9 與 DA 2 T01.17c14–26 對僧團轉述仍要求查驗，與紙條明確相反。不能據身分就採信。"
      },
      {
        "key": "v3",
        "reason": "巴利第三類明稱多位長老，列經與律；DA 2 T01.17c26–18a09 稱眾多持法、持律、持律儀比丘，另列法。不可抹去異文。"
      },
      {
        "key": "v4",
        "reason": "這兩份正文支持查驗程序，但這張假想截圖缺全文與出處，不能判定具體語句是否相符或是否逐字佛說。暫存是現代史料查證補充。"
      }
    ]
  },
  {
    "id": "C00-001-R9-01",
    "worshipReadings": [
      {
        "witnessId": "E01-DN16-W",
        "locator": "DN 16:5.3.9",
        "url": "https://suttacentral.net/dn16/pli/ms#5.3.9",
        "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f",
        "language": "pi",
        "quotation": "dhammānudhammappaṭipanno ... paramāya pūjāya.",
        "note": "依教法而行為最高供養。經文明列比丘、比丘尼、男女在家弟子。"
      },
      {
        "witnessId": "E02-DA2-W",
        "locator": "DA 2 T01.21a11–12",
        "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0021a11",
        "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
        "language": "zh-Hant",
        "quotation": "人能受法，能行法者，斯乃名曰供養如來。",
        "note": "a17–18 另有「陰、界、入無我，乃名第一供」偈語；不當成巴利共有逐字原文。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "巴利《長部》與漢譯《長阿含》都在佛陀臨入滅的雙樹場景記載：花供養不是最深的禮敬，實際受持並依教法修行才是所強調的供養。",
    "story": "佛陀到拘尸城附近的雙樹間，請阿難敷座，右脇臥下。兩本經文都記述非時之花的供養。巴利本還描寫天花、檀香粉、天樂及歌詠，佛陀對阿難說，這些尚不足以稱為最高供養；比丘、比丘尼、在家男眾與女眾依教法而行，是最高的供養。漢譯本記樹神散花，阿難問怎樣才算供養，佛陀回答能受法、能行法才叫供養，隨後有偈頌。",
    "differences": "DN 16:5.2–3 有天界的花、檀香與音樂及四眾的明列；DA 2 T01.21a07–18 記樹神非時花、阿難追問，末偈稱「陰、界、入無我，乃名第一供」。漢譯個別偈語不能直接算作巴利共有。兩經另記塔廟及敬禮；此次僅就指定雙樹段作共同命題，不把所有儀式判成無價值。",
    "limitations": "超常花雨、神祇及天界音樂是原典宗教敘述，非史實照片或科學實證；原典不提供可計算的功德分數、金錢換算或保證。現代道歉更正故事另依已核羅睺羅教誡設計，並非雙樹事件；更正不保證已造成的傷害消失。",
    "witnessIds": [
      "E01-DN16-W",
      "E02-DA2-W"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C04-001-R9-01",
    "kalamaScenes": [
      {
        "key": "doubt",
        "title": "第一幕：誰說真的？",
        "body": "巴利本承認居民有理由疑惑；漢譯本勸莫生疑惑並指出未能確知後世與罪。十項理由只是本次巴利本的表達。"
      },
      {
        "key": "harm",
        "title": "第二幕：貪、瞋、癡做了什麼？",
        "body": "巴利問殺害、偷取、邪行、妄言是否不善、智者是否批評、是否帶來苦；又問不被貪瞋癡控制的反面。漢譯另述飲酒和身口意清淨業。不是單憑感覺辨真偽。"
      },
      {
        "key": "boundless",
        "title": "第三幕：對各方眾生無怨",
        "body": "慈（願安樂）、悲（憫苦）、喜（隨喜）、捨（不偏執）遍及各方。兩本以四安穩收束，但第二、第四措辭不同。居民認同並歸依。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "伽藍人面對互相貶斥的宗教說法，兩傳本共同以貪瞋癡所引出的傷害、不作惡、慈悲喜捨及四種安穩作教誡。",
    "story": "羇舍子居民以不同方式問候佛陀，有人敬禮、有人問候、有人默坐。他們問：修行者都稱讚自己、貶低別人，究竟誰說真話？佛陀轉向行為：貪、瞋、癡覆蓋心時，人可能殺害、偷取、行不當性行為或說假話。兩本都談不作惡，修慈、悲、喜、捨遍及各方眾生，最後述四安穩，居民認同並表達歸依。不是自己喜歡的就是真理。",
    "differences": "AN 3.65:3–4承認疑惑有理由，列十項理由；MA 16 T01.438c12–18說莫生疑惑、未能確知後世及有罪無罪，無此十項。巴利5–41反覆問善不善、智者讚毀、苦樂；漢譯438c18–439a28另述飲酒、身口意清淨業、離非梵行及含此世彼世的正見。兩本第二安穩分別重現生安樂及智者稱譽；第四巴利假如作惡無惡果仍兩面清淨，漢譯承接不作惡、慈愍、不諍、無濁歡悅，沒有明列同一假設。",
    "limitations": "經文倫理與宗教推理不是一般命題真偽的科學判準，不證實或否定來世，也不保證不作惡者不遇疾病、災害或他人傷害。十項清單此次只見巴利，增省先後與其他見證待查。六箱案例為現代虛構，不是古經歷史或實驗結果。",
    "witnessIds": [
      "E07-AN3.65",
      "E07-MA16"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "labPresentation": {
      "boundaries": "兩傳承共同談貪瞋癡、傷害及不作惡；完整十項理由僅本次所核巴利本有。",
      "historical": "可核定兩條早期傳承有伽藍教誡，不能說所有本都列十項。",
      "doctrinal": "避免貪瞋癡及傷害，不等於以課程保證免除疾病或災害。",
      "revisions": "伽藍教誡提醒人觀察貪瞋癡與行為傷害；兩本異文須分開，完整十項理由非本次兩本共同內容。課程不能保證免除疾病或災害。"
    },
    "kalamaAssurances": [
      {
        "title": "第一安穩｜有後世與善惡業報",
        "boundary": "宗教性條件敘述，非來世實驗。"
      },
      {
        "title": "第二安穩｜無後世與善惡業報",
        "boundary": "不保證一定受尊敬或免於疾病。"
      },
      {
        "title": "第三安穩｜不作惡、不意欲害人",
        "boundary": "聚焦自身不作惡，不能指責所有受苦者。"
      },
      {
        "title": "第四安穩｜兩本收束不同",
        "boundary": "漢譯未明列與巴利相同的反事實前提，不是共同四個統計象限。"
      }
    ]
  },
  {
    "id": "C00-002-R9-01",
    "researchOnlyNote": {
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "transmissionKey": "unresolved-ekottarika",
      "sourcePath": "T/T02/T02n0125.xml",
      "sourceBlob": "632a11230ebbcf8bb74e803dbdf900c8160f96c2",
      "rights": "古代經文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
      "title": "EA 27.3｜傳承歸屬待確認，非第三獨立CORE見證",
      "start": "0644b19",
      "locator": "T02 no.125, 644b19–645a15 正文",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0125_p0644b19",
      "version": "CBETA xml-p5 固定版本 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0125.xml blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2，2026-12-02 實讀。",
      "support": "644c06–20毘羅摩大施；c20–645a07僧房、三自歸、五戒、彈指慈愍、須臾間世間不可樂想。無AN／MA逐級供食聖者鏈。a07–15揭過去施主為我，囑歡喜惠施、不起想著、親自施、發願求報。",
      "quotation": "須臾之間，起於世間不可樂想",
      "publicBoundary": "保留異文，不將此句等同另外兩本結尾。歸屬及依存關係仍待查；不把三版本數冒充三獨立部派。",
      "scopeReason": "部派歸屬與依存未定；不算獨立共同見證。",
      "readback": "2026-12-06 重新取得固定 blob，實讀 644b19–645a15，尤其 644c06–645a15。"
    },
    "velamaScenes": [
      {
        "key": "meal",
        "title": "第一幕：普通飯菜也可以送",
        "body": "給孤獨長者說家中仍行布施，只能送粗食。佛陀分別比較粗妙及是否至心、恭敬親自施予；原文亦述果報，不是現代財富預測。"
      },
      {
        "key": "gift",
        "title": "第二幕：驚人的八萬四千",
        "body": "另有象、牛、女子、飲食，各本細目不同。女子列為施物是原典古代社會敘述，不作可玩贈禮或倫理辯護。數字不是歷史帳冊。"
      },
      {
        "key": "identity",
        "title": "第三幕：原來施主是佛陀過去世",
        "body": "巴利比較前揭身分，說當時無堪受施者；漢譯末段揭身分，說昔雖利益眾人仍未究竟解脫、生老病死苦未離，今已解脫。"
      },
      {
        "key": "practice",
        "title": "第四幕：布施之外的修行",
        "body": "從財物到供養、僧房、歸依戒行、慈心與觀察。兩本各有次序、末項與時間異文。不要拼成一張通用功德價目表。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "隨藍故事的巴利《增支部》及漢譯《中阿含》共同記載：粗妙食物都可布施，施予是否用心也重要；巨量財施之外，經文更重視戒行、慈心及深入觀察。",
    "story": "給孤獨長者拜訪佛陀。佛陀問家中是否仍布施，長者說有，只是粗食。巴利記粗碎米飯配酸漿，漢譯作糠飯麻羹、薑菜一片。佛陀說粗妙都可施，是否恭敬、真誠、親自用心也重要。接著說起富有梵志隨藍，布施大量金銀器物、牲畜、物資與飲食；經文亦把女子列為施物，保留這個古代社會文本細節，但不把人當物品的做法改成贈禮遊戲。兩本都記隨藍即佛陀過去世，又將大施與供養、僧團住處、三歸受戒、慈心、深入觀察作宗教性比較。",
    "differences": "AN 9.20:4.3列金盤盛銀、銀盤盛金、銅盤盛金、象、車、牛、女子、床具與衣食；MA155 T01.677b09–21金銀鉢四類、象、馬、牛、女子及飲食等。AN5先揭身分並說當年無堪受施者；MA678a05–20末尾揭身分，另說昔未脫生老病死、今解脫。AN9.20:6.1、7.1明列大施與一具見者、百具見者與一一來者；8.1–8.8有省略，9.1–9.9回列前項。MA155 T01.677b21–678a05在多段明列前述施予及百位聖者作累加比較；677c13–17造房舍的比較對象列到百辟支佛，未明列供食如來或佛為首僧團。三歸戒安排亦不同；末項AN一彈指無常想，MA無常苦空及非神而未定末項時間。EA27.3另讀，末項世間不可樂想，歸屬待確認，不充第三獨立CORE見證。",
    "limitations": "數量、前世與果報為宗教文本敘事，非財產帳冊、科學實證或功德價格。不推定短時修習保證解脫或任意捐款保證財富。送餐案例僅示意可見交付方式，不測功德，不能用貧富推定德行。",
    "witnessIds": [
      "E00-AN9.20",
      "E00-MA155"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-003-R9-01",
    "pairedReadingRows": [
      {
        "key": "射箭者姓名與身分",
        "label": "射箭者姓名與身分",
        "body": "巴利先問社會階級再問姓名家族；漢譯把姓、名、生、外貌與族類等連在一起。"
      },
      {
        "key": "射箭者外貌與來處",
        "label": "射箭者外貌與來處",
        "body": "巴利列身高、膚色與村鎮城市；漢譯列長短、粗細、膚色及方向。"
      },
      {
        "key": "弓與弓弦的細節",
        "label": "弓與弓弦的細節",
        "body": "兩本都問弓及弦；漢譯另列弓扎與弓色，不把它當巴利也有的條目。"
      },
      {
        "key": "箭桿與箭頭的細節",
        "label": "箭桿與箭頭的細節",
        "body": "兩本都追問箭桿及箭頭；漢譯還問造箭頭的工匠姓名、外貌、來處。巴利箭頭另見5.29。"
      },
      {
        "key": "箭羽與箭的纏束",
        "label": "箭羽與箭的纏束",
        "body": "兩本都問箭羽及纏束材料，列舉順序與材料細目不同。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "毒箭譬喻：解脫的修學不應以先解答未記說的十種見解為條件；兩本都指出苦、苦的成因、苦的止息與通往止息之道才是這場對話的教導重點。",
    "story": "在舍衛城給孤獨長者的園林中，鬘童子獨坐思考十種未獲答覆的見解。他傍晚來見佛陀，表明若不回答便不再跟隨修學，若不知道就直說不知道。佛陀反問：我當初曾承諾回答這些問題嗎？你當初曾以這些答案為修學條件嗎？鬘童子都答沒有。佛陀以中毒箭的人作譬：親友找來醫者，他卻堅持先知道射箭者的姓名、身分、外貌、來處，以及弓箭的各種細節。問題還未得到答案，人已命終。無論持哪種見解，生老死與憂苦仍須面對；佛陀區分未記說與已教導的事，指出自己所說的是苦、苦的成因、苦的止息與通往止息的道路，因為這些與修學的目的、智慧、覺悟與涅槃相應。",
    "differences": "MN 63:5.6–35與MA 221 T01.804c24–805a25都寫親友求醫及患者延宕；兩本射手、器物細項、順序不同，漢譯另問弓色和造箭者。兩本十問的結構相近，巴利末四項明說如來死後（paraṁ maraṇā），漢譯用「如來終／不終」等措辭，不強行作逐字等同。MN 63:6–10與MA 221 T01.805a25–c08皆轉向苦與四項教導；漢譯另明列有病、四種有無見而從／不從學的否定。巴利末記鬘童子歡喜，漢譯末記諸比丘奉行。",
    "limitations": "所譬重點為修道目的，不是拒斥知識、醫學或科學調查；未作答不等於已證實或證偽其答案。故事中的延誤結局是古經敘事，不可當現代病情預測。真實中箭或穿刺傷須立即尋求緊急醫療，不自行拔除嵌入物。互動只演示先後次序，不演算傷亡。",
    "witnessIds": [
      "E00-MN63",
      "E00-MA221"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-004-R9-01",
    "scopeStatus": "CORE",
    "statement": "蛇與筏的兩個譬喻：為了解脫而正確理解教法，不為爭辯而曲解；教法用於渡越，不是用來執取。",
    "story": "阿梨吒比丘堅稱依自己對佛陀教法的理解，所謂有障礙的行為並無障礙。眾比丘勸他放下這種見解，他仍不肯，眾人便去見佛陀。佛陀指出欲樂有過患，並以抓蛇作譬：求蛇者理解方法錯誤，反遭咬傷；另一人懂得方法，結果不同。學法若只求駁倒別人、不理解文義，可能徒受苦惱；善於理解才達到學法目的。遇到不懂的教說，要向佛陀或有能力的同行者請教。接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。他想念筏的幫助，是否該從此頂在頭上或扛在肩上？佛陀指出上岸後可將筏留在岸邊或水中再走，教法為渡越而說，不為執取，連法尚須放下，何況非法。",
    "differences": "MN 22:2–9以障礙法作開場，MA 200 T01.763b02–764a09明說行欲；兩本欲樂譬喻列項不同。MN 22:10–12為九類教法，MA 200 T01.764a10–b18列十二類；蛇的工具及錯抓部位不同。MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力，MA 200 T01.764b18–c14稱急流深廣且對岸有事，並不逐字相同。",
    "limitations": "蛇譬是古經中正確理解教法的比方，絕非接觸或捕捉活蛇的操作教學。筏譬不鼓勵尚未理解、尚未渡越就棄置方法、任意取消倫理或停止適當照護。虛構渡河模型不是水域安全指南。",
    "witnessIds": [
      "E00-MN22",
      "E00-MA200"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-005-R9-01",
    "scopeStatus": "CORE",
    "statement": "百鍋／三百釜與慈心：兩傳本共同以一日三次大量食物布施，比較短至擠牛乳片刻的慈心修習，經文將後者說為果益更大。",
    "story": "想像一位施主在早晨、中午、傍晚都送出非常大量的食物。另一位修習慈心，即使時間短至擠牛乳那樣片刻。經文作出宗教性的比較：慈心修習的果益更大，勸人培養慈心。這不是說餓著的人只需要祝福；兩者所做的事情不同。漢譯明說向一切眾生修慈心，巴利勸多修慈心解脫，使它成為穩固的修習。",
    "differences": "SN 20.4:1.2–5每個時段百鍋（okkhāsataṁ），慈心亦列早、中、晚；SA 1253 T02.344b25–c05每個時段三百釜、慈心以須臾和擠牛乳為譬，另用算數譬類不能比較的措辭。不可將一百與三百合為固定數字或換算成共同價格。",
    "limitations": "果益比較屬經文宗教表述，不是量化功德、改善身體健康的實驗或捐款兌換率。不以虛構食物數或祝願次數代表功德。操作呈現各本數字與想像中的練習範圍，不測心念或療效。",
    "witnessIds": [
      "E00-SN20.4",
      "E00-SA1253"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "mettaScenes": [
      {
        "key": "meals",
        "title": "三個送食時段",
        "body": "兩本都在舍衛國說法，巴利早、中、晚各百鍋；漢譯各三百釜，明說惠施眾生。原典數字分開，不作財富或功德量表。"
      },
      {
        "key": "comparison",
        "title": "短至擠牛乳片刻",
        "body": "想像兩位不同的人：一位三時大量送食，另一位短暫修慈。巴利在上午、中午、傍晚各說一次慈心；漢譯明說向一切眾生，不逐一指定三時。兩本都以慈心比較大量施食的果益，不等於取消食物或實測捐贈效益。"
      },
      {
        "key": "training",
        "title": "短暫不是全部，培養才是方向",
        "body": "巴利勸讓慈心解脫成為常常修習、熟習且穩固的修行；漢譯勸向一切眾生修慈，即使短至擠牛乳片刻。經文沒有給出秒數或能換多少食物的數值。"
      }
    ]
  },
  {
    "id": "C00-006-R9-01",
    "pairedReadingRows": [
      {
        "key": "yn",
        "label": "只由施者方面清淨",
        "body": "施者符合本經所述條件，受者不符合。不能從施者的行為反推受者也符合。"
      },
      {
        "key": "ny",
        "label": "只由受者方面清淨",
        "body": "受者符合本經所述條件，施者不符合。受者的行為不能代替施者自己的條件。"
      },
      {
        "key": "nn",
        "label": "兩方面均未清淨",
        "body": "依經文設定，施者與受者都不符合條件。不能因有交付行為就宣稱雙方都符合。"
      },
      {
        "key": "yy",
        "label": "由施者與受者兩方面清淨",
        "body": "兩方均符合本經所述條件。這是經文中的第四種情形，不是實測功德、收據真偽或證悟程度。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "大生主瞿曇彌贈衣：兩傳本共同記述她親製新衣求佛陀收下，佛陀三次勸她施僧眾；阿難提起養育恩，兩本都記彼此有恩；佛陀接著談對個人的布施、對僧眾的布施及施受雙方的條件。",
    "story": "大生主瞿曇彌帶著為佛陀親手製作的新衣前來，希望佛陀憐念她而收下。佛陀三次請她施給僧眾，說這樣也供養佛陀。阿難提起佛母亡故後是瞿曇彌乳養佛陀，請佛陀顧念養育之恩。巴利本由阿難接著說，瞿曇彌也因佛陀而歸依佛、法、僧，守戒，對苦及止息苦的道路不再疑惑；佛陀表示認同。漢譯本則由佛陀親自回應並說明這些助益。兩本都說，這樣的恩惠不易用衣食、住處和醫藥等物資報答。兩本接著談十四種個人施、七種施眾，以及由施者或受者的行為條件辨別四種施的清淨。經文區分供養對象與施受雙方，不是對個別人的證悟作證。",
    "differences": "MN 142:2.1–18是親自紡織的一對新衣，MA 180 T01.721c23–722a04是親製新金縷黃色衣；MN 142:3.1–10由阿難陳述養育恩與佛陀的法上助益，4.1–9由佛陀認可並論一般性的法恩難報；MA 180 T01.722a04–19由阿難述乳養恩，佛陀於a07–19親自回應、陳述助益及法恩難報。兩本的說話者與恩惠表列有別。MN 142:5–8先十四私施後七施眾，MA 180 T01.722a19–b27先施眾後私施，MA 180 T01.722a22–b13現存正文標第一、第五、第七施眾，未逐項明標第二至第四及第六；不能據此斷定脫漏成因，也不能用巴利補寫。兩本對未來不精進者的措辭亦有別。MN 142:9–14及MA 180 T01.722b27–723a06的四種清淨共同結構，條件及偈頌不同；漢譯另有貧窮者自分施偈。",
    "limitations": "這是古經中的布施倫理與果報論述，不是任何寺院的財務認證；不把供養僧眾當作必須捐給某特定團體的理由，也不以人之財富、服飾或宗教地位推定證悟。實際捐贈仍可考察透明度與用途。虛構贈衣只顯示指定個人與共同用途兩種流向，不預測果報。",
    "witnessIds": [
      "E00-MN142",
      "E00-MA180"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-007-R9-01",
    "pairedReadingRows": [
      {
        "key": "piloti",
        "label": "一位很有信心的異學",
        "body": "生聞婆羅門在路上遇到剛從佛陀處回來的卑盧異學，問他是否了解瞿曇的智慧。卑盧不自稱能完全了解，卻以見到大足跡便相信有大象的譬喻，說自己有四個信心的線索：剎利、婆羅門、居士、沙門四類善於辯論的人，本想提出難題，見佛後沒有提出。巴利記剎利成為弟子，婆羅門、居士用省略文字，沙門出家後自稱完成修行；漢譯著重不敢問難。"
      },
      {
        "key": "reconsider",
        "label": "佛陀不把別人的稱讚當作最後確認",
        "body": "生聞聽完，從白乘下來向佛陀所在方向三次致敬，再親自去見佛，轉述談話。佛陀沒有接受卑盧的譬喻為最後確認，反而說象跡譬喻尚未完整，請生聞仔細聽自己重新解說。"
      },
      {
        "key": "conduct",
        "label": "出家、戒行與知足",
        "body": "經文接著描述聽法而有信心的人出家，受持戒行，避免殺害、偷取、不真實或破壞和合的言語等，依衣食足夠為原則。兩本都以鳥帶著翅膀飛行比喻少有所求。這是經中出家修行脈絡，不是要求所有讀者出家。"
      },
      {
        "key": "guard",
        "label": "守護感官、正知、去除五蓋",
        "body": "經文續說守護眼耳鼻舌身意；在行住坐臥中保持正知；獨處時觀察並去除貪欲、瞋恚、昏沉睡眠、掉舉追悔、疑惑五種障礙。兩本同樣把這些列在禪定之前。"
      },
      {
        "key": "jhana",
        "label": "四禪仍非最後確認",
        "body": "巴利與漢譯都列出初禪、第二禪、第三禪、第四禪，並把這些當成如來的足跡、尚未到達終點的線索。巴利在第二、三禪的重複句有省略符號，漢譯逐項寫出尚不以此為終點。"
      },
      {
        "key": "liberation",
        "label": "修行結尾",
        "body": "巴利在四禪後另敘宿住隨念、眾生死生智，仍不作最後確認；漢譯直接轉入漏盡智。兩本均述如實知苦、苦因、苦滅及離苦道路，也知諸漏、漏因、漏滅與離漏道路；巴利還區分正接近確認與已確認。直到欲漏、有漏、無明漏解脫且自知解脫，才以此為終點。生聞最後歸依。這些是宗教性經文記載，不是現代科學驗證，遊戲也不能判定玩家的修行程度。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "象跡譬喻：線索不等於最後確認，四禪也不是修行終點。",
    "story": "卑盧異學遇見生聞婆羅門，用剎利、婆羅門、居士、沙門四類論士遇到佛陀後的表現說明信心。生聞轉述，佛陀說象跡譬喻尚不完整：追象者看見大足跡，其他母象也可能留下這些痕跡；須繼續觀察直到親見大象。佛陀接著詳述聽法、出家、戒行、知足、守護感官、正知、獨處、除去五蓋及四禪，尚非終點。兩本皆以知苦、苦的成因、止息、道路、諸漏及其止息、漏盡解脫、自知解脫為修行結局；生聞最後歸依。",
    "differences": "MN27:2–9與MA146 T01.656a16–c11的論士反應有別，巴利另述成為弟子與沙門出家。MN27:10.1–23明列高處摩擦、牙痕、折枝與三類母象；MA146 T01.656c12–26反覆以高大母象及大足跡說明，未逐項列巴利諸痕。MN27:23–24另有宿住隨念與眾生死生智且非終點；MA146 T01.658a11直接從第四禪轉漏盡智。",
    "limitations": "這是修道譬喻，不是追蹤野生動物指南；共同文獻記載不等於科學證實涅槃、再生。互動只呈現虛構線索，不認證現實修行。",
    "witnessIds": [
      "E00-MN27",
      "E00-MA146"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-008-R9-01",
    "giftPresentation": {
      "dialogue": [
        [
          "先求證傳聞",
          "有人傳言，佛陀要求大家只施給他與他的弟子，並說只有這樣才有大果。來客沒有直接相信，特地詢問是否真是佛陀所說、是否合乎教法。佛陀明確否認，指出這是不實的轉述。"
        ],
        [
          "阻斷施予，誰受影響？",
          "巴利本說，攔住別人布施會妨礙施者的福、受者的利，阻礙者自身先受損。漢譯本在否認排他說法後，明列這種說法會造成兩種障礙：障施者施、障受者利。兩本不能合成同一份三項清單。"
        ],
        [
          "一點餘食也能表達善意",
          "即使只是洗器時留下的餘食，若用意是讓那裡的生物得以維生，經文也說有福；何況施給人。兩本所述放置地點不同。"
        ],
        [
          "選牛不看毛色",
          "能負重、強壯、調善的牛才適合承擔工作，不必問它是黑色、白色或其他毛色。佛陀以此比喻不同出身的人：經文看重的是修習、戒行及解脫，而不是出生身分；這也不是從外貌判定他人修行成果的方法。"
        ]
      ],
      "readings": [
        {
          "witnessId": "E00-AN3.57",
          "title": "巴利本｜AN 3.57",
          "items": [
            [
              "來客與澄清",
              "婆蹉異學問候後求證四項排他說法，佛陀指出是不實指控。"
            ],
            [
              "三種障礙",
              "施者福、受者利受阻，阻礙者自己先受損。"
            ],
            [
              "微小布施與戒德",
              "在水溝或排水處倒入洗器水，希望其中生物靠它維生；另說施持戒者有大果，不同於犯戒者。"
            ],
            [
              "捨離與具足",
              "捨離欲貪、瞋恚、昏沉睡眠、掉舉追悔、疑五蓋；具足無學的戒、定、慧、解脫、解脫知見五蘊。這兩組明列項目是巴利本的內容。"
            ],
            [
              "牛譬與結尾",
              "不看毛色而選能負重的牛；任何出身者若調善、持戒、止息煩惱與解脫，經文稱為清淨福田。末偈另對照不親近善者與親近有智慧者，並說信心、善趣、出生家族與漸至涅槃的宗教性結果。"
            ]
          ]
        },
        {
          "witnessId": "E00-SA95",
          "title": "漢譯本｜《雜阿含》第95經",
          "items": [
            [
              "地點與求證",
              "舍衛國祇樹給孤獨園，生聞婆羅門前來，逐項詢問是否真的只有供養佛陀及其弟子才有大果。佛陀否認。"
            ],
            [
              "兩種障礙",
              "佛陀否認排他說法後指出，若如此說便作二種障：障施者施、障受者利；此段未另列阻礙者自身先受損。"
            ],
            [
              "淨地餘食與回應",
              "將洗器餘食放在淨地，讓該處眾生得利樂；說施持戒者果報不同於犯戒者，生聞婆羅門表示認同。"
            ],
            [
              "牛譬及人的戒行",
              "各種毛色的牛生下健壯、調善、能負重的牛犢；接到不同出身的人亦可持淨戒、離煩惱重擔、修梵行至漏盡。"
            ],
            [
              "偈頌及離去",
              "偈頌談親近善知識、清淨信心及宗教性善趣與涅槃。散文記生聞婆羅門歡喜、作禮離去。"
            ]
          ]
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "布施不能壟斷：兩本否認只能供養佛陀及其弟子；阻礙施予妨礙施者與受者，受者戒行也有意義。",
    "story": "婆蹉異學（巴利本）或生聞婆羅門（漢譯本）來求證：聽說您要求大家只能施給您和您的弟子，施給其他人便不能得大果報；這是真話，還是有人錯引您的意思？佛陀明確否認這是自己的教導，並指出阻礙布施會妨礙施者與受者。即使出於讓生物維生的善意放下洗器餘食，經文也說有福，何況施給人？但可以施給不同的人，不表示經文宣稱所有受者的宗教果益都相同：佛陀另談持戒與犯戒的差別，再以牛譬喻——選能負重、調善、有力量的牛，不看出生或毛色；人也不因出身階級而被排除，經文所重視的是戒行、修梵行與解脫。",
    "differences": "AN 3.57:1.1–2.9來客婆蹉異學，指出三種障礙：施者福、受者利、妨害者自身先受損；《雜阿含》95 T02.26a05–21來客生聞婆羅門，明列障施者施、障受者利。巴利3.2–5.4的水溝或排水處、五蓋與五無學蘊，漢譯26a21–26作淨地、持犯戒之別並加入婆羅門認同；兩本牛譬、各種出身與宗教性結果共有，末偈措辭不同。漢譯26b16–17另記來客歡喜作禮離去，巴利沒有相應散文結尾。",
    "limitations": "宗教果益不是捐款報酬率。不以外貌、職銜推定證悟，不替機構背書；餘食譬喻不是現代餵野生動物或處理廚餘指示。互動只呈現物資可否交付，不計功德。",
    "witnessIds": [
      "E00-AN3.57",
      "E00-SA95"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-009-R9-01",
    "scopeStatus": "CORE",
    "statement": "亡者布施有條件：指定亡者是否受益並非一概而論，其他符合者可能受益，施者施果不失。",
    "story": "婆羅門向佛陀問：我們為亡者布施，希望去世親族受用，真的能得到嗎？漢譯特別說起他十分愛念的親族突然過世。佛陀回答，須看條件，並非一概能得到。兩本以地獄、畜生、人各有維生方式作說明，並明列符合的餓鬼境界可以受用；巴利天界句存在版本問題，不把它列為已確定的共同答案。婆羅門追問指定親人不符合如何，佛陀說其他符合者可能受益；又問沒有其他符合者時如何，兩本都說施者施果不失，但回答的條件不同。佛陀再舉既有不善行又曾布施的人生於畜生，以及持戒又布施者生於人、天的宗教性果報敘事，說明不同行為各有其果益，不可合成捐款抵銷傷害的公式。最後巴利記婆羅門讚歎施者不無果並表示歸依，漢譯記他歡喜隨喜、起座離去。",
    "differences": "AN10.177:3–5明列地獄、畜生、人不適合，7段明列餓鬼境界可受用；SA1041 T02.272b13–18另區分餓鬼趣中的入處餓鬼，未明列天界。AN10.177:6.4 固定 MS 電子校本稱 aṭṭhānaṁ（不適合的處所），後半卻作 upakappati（受益），缺 na；Buddhadust 所載依1995年數位佛教勝利三藏（BJT）改編的巴利轉錄，對應天界段作 na upakappati（不受益）。同一傳承的校本差異不計新獨立見證；未核各原刊與手稿，不斷定異文起源，也不默補否定詞。AN10.177:8–9與漢譯272b18–28都談其他符合者；巴利9.2稱長時間無符合親族不可能，漢譯明作無其他符合者的假設，兩本皆稱施者不失果。AN10.177:10–19與SA1041 272b29–c17另述行為與布施果報及結尾，動物、物資、受者與歸依敘事有別。",
    "limitations": "古代宗教世界觀不是科學確認的亡者去處、功德物流或付費保證。不評判喪親者是否做得夠；天界條文的版本矛盾亦不提供現代超自然證據。互動的文本比較只處理假設，另一個現代虛構交付桌只顯示物資能否送達，兩者互不證成。現實亡者去處與受益未知。",
    "witnessIds": [
      "E00-AN10.177",
      "E00-SA1041"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-010-R9-01",
    "scopeStatus": "CORE",
    "statement": "摸到象耳，能說整頭象就是一把簸箕嗎？",
    "story": "古代經文用一場令人不安的王室遊戲比喻見解之爭。有人主張世界永恆，有人主張不永恆，各以自己的主張為唯一真實。佛陀說起一位國王，召集生來視障的人，讓每個人接觸大象的不同部位，卻告訴每個人這就是象。國王再問象是什麼模樣。有人摸頭，說像容器；摸耳的人說像簸箕；摸象鼻的人說像彎曲的犁轅；摸其他部位者另有回答。眾人互相否定，最後爭鬥，國王竟很高興。經文以此比喻那些執著局部見解、互相爭執而不理解教法的人。漢譯接著明列不知苦、苦因、苦滅與離苦之道；知道這四項則能和合。",
    "differences": "Ud 6.4:2–15列十種見解，DA30 T01.128a19–c11另列有常無常等並解釋見解的依據。Ud 6.4:17–30國王無名、使者集人；DA30 T01.128c11–129a04國王名鏡面並先問是否願意認識象。巴利18–29列九個部位：頭如罐、耳如簸箕、牙如樁（本電子校本 khīlo，其他校本異讀）、鼻如犁轅、身如倉、足如柱、大腿如臼、尾如杵、尾端如掃帚；漢譯128c23–28列鼻如曲轅、牙如杵、耳如箕、頭如鼎、背如丘阜、腹如壁、䏶如樹、膊如柱、跡如臼、尾如絙。不能合為同一清單。巴利31–33說不知利益／非利益、法／非法而執見爭鬥；漢譯129a05–24另明列四聖諦與和合，這一結尾不冒稱巴利共有逐字教說。",
    "limitations": "共同的是局部接觸、錯將局部當全體與執見爭訟的譬喻，不證明古代國王事件確曾發生。視覺障礙與能否理解事物無必然關係；遊戲不是模擬視障者，不鼓勵戲弄或以身體差異羞辱他人。局部資料有待對照，不等於所有主張同樣正確。",
    "witnessIds": [
      "E00-UD6.4",
      "E00-DA30"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-011-R9-01",
    "pairedReadingRows": [
      {
        "key": "cup",
        "label": "一小器水",
        "body": "佛陀問：放入同一份鹽，這少量的水會不會鹹得難以飲用？比丘答：會，因為水少。漢譯明說一兩鹽；巴利稱一塊鹽。"
      },
      {
        "key": "river",
        "label": "換成恆河",
        "body": "佛陀再問：這份鹽放入恆河，整條河會因此鹹得難以飲用嗎？比丘答：不會，因為水量大。經文接回修習身、戒、心、慧者與未修習者的宗教性受報對比。巴利說相似微小不善行的受報差異；漢譯另列壽命短長。鹽水只是譬喻，不能用來計算業力。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "同一份鹽，為什麼放進少水與大水會不同？",
    "story": "佛陀向比丘解說不善行的受報與修習條件。兩個傳本都對比不修身、戒、心、慧者與修習身、戒、心、慧者。佛陀問：把一份鹽投入少量水，會鹹得難以飲用嗎？比丘回答會，因水少。若把同一份鹽投入恆河呢？比丘回答不會，因水多。經文還用古代取羊、欠款的情境比喻後果可能隨條件不同；兩本的取羊例與受報對應並不相同，須分開查讀。共同重點是修習身戒心慧與不善業受報的條件關係，而不是錢財、權勢或鹽水可以消除過錯。",
    "differences": "AN3.100:1.2、1.4與18.2、18.4區分原樣受與按應受性質受其果，MA11 T01.433a14–17的兩句「隨人所作業則受其報」字面相同，卻分別接不得盡苦與便得盡苦；不替漢譯補入巴利措辭。AN3.100:1.5–3.3明列同樣微小不善行、心身修習與有限／廣大狀態；MA11 433a17–b12未用相同的微小一詞，另列壽命短長。巴利用鹽塊，漢譯一兩鹽。巴利先欠款、後取羊；漢譯先取羊、後欠款。取羊的對應尤異：AN3.100:13.3–17.3先窮人被羊主制裁，再富人或王臣被請求歸還，接地獄／現法受報；MA11 433b13–c08先王臣奪貧者羊、羊主求還，接地獄，後貧者竊王臣羊遭收縛，接現法。兩本的欠款金額、角色與語句分開保留。MA11 434a09說現法受善惡業報輕微。",
    "limitations": "古經的鹽水譬喻不是業力的物理模型；不以水量或濃度換算功德，不把捐款說成取消既有傷害或法律責任。不用古代財勢不平等的譬喻合理化特權。圖解的現代濃度僅用來比較相同鹽量在不同水量下的數學結果，不是測量河水、味覺或飲水安全。",
    "witnessIds": [
      "E00-AN3.100",
      "E00-MA11"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-012-R9-01",
    "giftPresentation": {
      "dialogue": [
        [
          "第一問：我想給誰？",
          "國王先問應施給誰。巴利答在心生信心、澄淨之處，漢譯答隨心所樂處；兩本都不是先訂出受施者的名次，也沒有說一切宗教果益完全相同。"
        ],
        [
          "第二問：施給誰有大果？",
          "國王另問大果報，佛陀特別指出這是另一個問題。巴利在此先談持戒與犯戒的差別；漢譯則直接轉入下一個反問。"
        ],
        [
          "不看出身，改看條件",
          "兩本都以古代國王招集戰士為譬：未受訓、膽怯者不能因出身而取得任用或賞賜；受過訓練者不因出身而被排除。巴利問任用，漢譯問賞賜，不是鼓勵戰鬥的教學。"
        ],
        [
          "譬喻回到修行，而非人的身價",
          "佛陀把譬喻接回修行。兩本都列捨離貪欲、瞋恚、昏沉睡眠、掉舉追悔與疑，以及成就無學戒、定、慧、解脫、解脫知見。漢譯明說沙門與婆羅門，巴利說不論從何家族出家。這些是經文的宗教性施受條件，不能由外表、頭銜或捐款額判定。"
        ],
        [
          "雨落下來，不只滋潤一小塊地",
          "兩本末偈都有雷雨滋潤大地及樂施者的形象，也談提供衣食住處、旅途設施；各自列舉不同，宗教果益不能換算成金錢。"
        ]
      ],
      "readings": [
        {
          "witnessId": "E00-SN3.24",
          "title": "巴利本｜SN 3.24",
          "items": [
            [
              "兩問與戒德",
              "第一答心中有信心處，第二答須區別問題，再說施持戒者有大果，不同於犯戒者。"
            ],
            [
              "未受訓者",
              "先舉剎帝利子，王答不任用；其他三出身有省略文字，不能補作原典逐字。"
            ],
            [
              "受過訓練者",
              "再依四出身詢問，王願任用有能力者；中間兩出身也有省略。"
            ],
            [
              "回到修行",
              "任何家族的出家者，捨離五蓋、具足無學五蘊；經文說對這樣的施受有大果。"
            ],
            [
              "供養與雷雨偈",
              "耐心、溫和、有智慧者不問出身；建住處、水站及難行處通道，以清淨心施衣食飲料住處。雷雨充滿高低地，樂施者使乞求者飽足，還呼喚大家施予；福德之流回到施者。"
            ]
          ]
        },
        {
          "witnessId": "E00-SA1145",
          "title": "漢譯本｜《雜阿含》第1145經",
          "items": [
            [
              "兩問",
              "舍衛國祇樹給孤獨園，波斯匿王詢問，佛陀指出兩問不同。"
            ],
            [
              "無技藝者",
              "東方婆羅門子先出現；南方剎利、西方鞞舍、北方首陀羅皆作同類比較，國王答不賞。"
            ],
            [
              "有技藝者",
              "再依四方四出身比較，國王答重賞，並非按家世給賞。"
            ],
            [
              "回到修行",
              "沙門、婆羅門捨五支（貪欲、瞋恚、睡眠、掉悔、疑），成就無學戒、定、慧、解脫、解脫知見五身，經文以福田比方；不以出身判斷。"
            ],
            [
              "供養與雷雨偈、結尾",
              "敬施衣食錢財、床臥等，穿井給行人、施橋梁、遠路造房舍；雨潤草木、禽獸與田夫歡喜。末偈另說財富、名稱、涅槃大果，國王歡喜作禮離去。"
            ]
          ]
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "國王問了兩個不同的問題：願意給誰，與施給誰的宗教果益較大。",
    "story": "波斯匿王向佛陀提出兩個問題。先問應把東西施給誰，佛陀答：隨心樂意、有信心之處。國王追問：施給誰有大果報？佛陀提醒，這已是另一個問題。於是佛陀反問國王：如果需要戰士，四個不同出身的人，未受訓、膽怯者與受過訓練、勇健者，會得到同樣的任用或賞賜嗎？國王回答不會，出身不是條件。佛陀以此譬喻修行：捨離五種障礙、具足無學戒、定、慧、解脫及解脫知見的人，不以家世決定其宗教性施受果益。結尾用衣食、住處、旅途設施，以及雷雨滋潤大地的譬喻，呈現樂於布施的形象。",
    "differences": "SN 3.24:1.3–7及SA1145 T02.304a03–07都區分兩問，巴利另先說施持戒者有大果而非同於犯戒者。巴利1.9–2.10先舉剎帝利子，反覆問任用，數段有省略；漢譯304a08–26先舉東方婆羅門子，再按南方剎利、西方鞞舍、北方首陀羅，反覆問賞賜。巴利3.1–8指任何家族出家者，漢譯304a26–b04說沙門、婆羅門；兩本均明列斷五支與成就無學五支。巴利4–10提住處、水站、難行處通道與施食偈；漢譯304b06–24另明列錢財、井、橋、遠路房舍及草木禽獸田夫歡喜等細節，末偈另提財富、名稱、涅槃大果，304b25–26記國王作禮離去。不可把個別措辭拼成共同清單。",
    "limitations": "兩問分立，不將各種公益目的混成單一功德排行榜。戒德與果益是古代宗教表述，不能以制服、家世、頭銜判定證悟。現代搬運情境是虛構類比，不是古代軍事訓練或教人戰鬥，也不評估受助者價值或捐款報酬。",
    "witnessIds": [
      "E00-SN3.24",
      "E00-SA1145"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-013-R9-01",
    "kammaPresentation": {
      "dialogue": [
        [
          "三年新手的問答",
          "遊行者聲稱親自聽到身、語行為虛妄、唯心行為真實等說法，還問及進入某種定時沒有感受。三彌提反駁不實轉述，對有意行動會帶來何種感受卻一概答苦；遊行者問出家多久，得知才三年，最後不表贊否而離去。巴利先問年資再問感受，漢譯先問感受再問年資，並另辨故作與不故作。"
        ],
        [
          "把問題帶回來核對",
          "巴利由三彌提告知阿難，再由阿難向佛陀轉述；漢譯由旁聽的大周那報告。佛陀指出本應分別回答的問題被答成單一答案。巴利優陀夷、漢譯阿難試圖以「所有感受都是苦」解釋，佛陀仍指出問的是三種不同感受。"
        ],
        [
          "四個宗教性案例，不只兩種",
          "兩本分別列出善與不善行、死後善趣與惡趣的四個組合；不能挑兩個符合自己預期的例子，忽視另外兩例。這是經文所述，不是經現代方法觀測到的死亡後資料。"
        ],
        [
          "看見一例，不代表可以說人人如此",
          "經中修行者自述以天眼看見一類結果，卻把單一所見推成普遍結論、否定其他見解。佛陀在敘事中認可所述個別情況，拒絕全稱斷言；也拒絕僅因行為與眼前結果不相稱就否定善惡行有果報。"
        ],
        [
          "條件與時間不能混為一談",
          "兩本都另談所作之業與臨終正邪見等條件。巴利分列先前、後來所作及各種受報時間；漢譯說明已受、後報、先前所作尚未受盡等，不把後報偷換成後來才做。這些是古經宗教說明，不用來推斷他人病痛或受害原因。"
        ]
      ],
      "judgments": [
        [
          "不善行 → 惡趣",
          "經中所述個例；有不善行及其果報",
          "所有行不善者必至惡趣"
        ],
        [
          "不善行 → 善趣",
          "經中所述個例（不代表善惡行沒有果報）",
          "沒有不善行及果報；所有行不善者必至善趣"
        ],
        [
          "善行 → 善趣",
          "經中所述個例；有善行及其果報",
          "所有行善者必至善趣"
        ],
        [
          "善行 → 惡趣",
          "經中所述個例（不代表善惡行沒有果報）",
          "沒有善行及果報；所有行善者必至惡趣"
        ]
      ],
      "readings": [
        {
          "id": "E00-MN136",
          "title": "巴利本｜《中部》MN 136",
          "items": [
            [
              "起因與問答",
              "遊行者的轉述及無感受之定的提問、三彌提反駁，先問出家三年再問有意行動的感受，一概答苦。"
            ],
            [
              "傳報與修正",
              "三彌提和阿難見佛，優陀夷試圖解釋；佛陀改以三感受分別答覆。"
            ],
            [
              "四類與自述所見",
              "順序：不善惡趣、不善善趣、善善趣、善惡趣；經中所見引出四種普遍斷言。"
            ],
            [
              "逐項裁決",
              "認可個案敘述，否定四個全稱斷言、排斥其他見解與唯己為真；不接受否定善惡行及果報的推論。"
            ],
            [
              "其他行為與受報時機",
              "先前或後來所作、臨終正邪見；本段所作的果報可能在此生、下一生或更後受。"
            ],
            [
              "末段",
              "四類業與其外觀（可成／不可成、看似如何）分列；阿難歡喜。指定巴利末段未見㮈果譬喻。"
            ]
          ]
        },
        {
          "id": "E00-MA171",
          "title": "漢譯本｜《中阿含》第171經",
          "items": [
            [
              "起因與問答",
              "哺羅陀子反覆轉述及無感受之定的提問，三彌提反駁並另辨故作與不故作；先問感受而一概答必受苦，再問年資得知出家三年。"
            ],
            [
              "傳報與修正",
              "大周那旁聽後告阿難，由大周那報佛；阿難提出所有覺為苦的解釋，佛陀要求分別三覺。"
            ],
            [
              "四類與自述所見",
              "順序：不善善趣、善惡趣、不善惡趣、善善趣；四個個例被推廣為全體。"
            ],
            [
              "逐項裁決",
              "先處理兩個相反例，再處理兩個相稱例；區分個案、否定果報、所有人必然如此及排斥其他見解。"
            ],
            [
              "其他條件與受報",
              "相反例涉及已受、後報、先前作而尚未受盡的善惡業、臨終正邪見；相稱例另有當前行為之因緣。"
            ],
            [
              "末段",
              "四種人與四種㮈果：不熟似熟、熟似不熟、不熟似不熟、熟似熟；漢譯特有具體譬喻，非植物學或果報測量。"
            ]
          ]
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "只見到一個結果，就能斷定所有人的行為與果報嗎？",
    "story": "一位遊行者向出家才三年的三彌提轉述他聲稱聽過的教說，並詢問有意行動會帶來什麼感受。三彌提反駁不實轉述，卻把第二問一概答成必受苦。遊行者不表示同意或反對便離去。事情傳到佛陀耳中，佛陀指出本應分別回答樂受、苦受及不苦不樂受。阿難請求進一步說明，佛陀列出四種善、不善行與死後趣向的組合，呈現經中修行者如何由自述所見的一例推成人人必然如此，甚至否定其他教說。佛陀區分對個別所見的認可與對普遍斷言的拒絕，也拒絕僅憑相反例子便否定善惡行的果報。兩本都說明其他行為、臨終見解及受報時機等條件；各本解釋有別。這是經典宗教性敘事，不是對現代個案的診斷。",
    "differences": "MN136:2–7、MA171 T01.706b14–707a25均有問答、傳報、三種感受。巴利三彌提先告阿難，優陀夷提出一切感受是苦的解釋；漢譯大周那旁聽後告阿難，由阿難提出該解釋，且漢譯開場另辨故作與不故作。MN136:8四例依序為不善惡趣、不善善趣、善善趣、善惡趣；MA171 707a26–b05依序為不善善趣、善惡趣、不善惡趣、善善趣。MN136:9–16及MA171 707b05–708b13均呈現四例的過度推論與逐項裁決。巴利17–20分列先前或後來所作的業、臨終正邪見及此生、下一生或更後時機受報；漢譯708b13–c20的相反結果涉及已受報、後報、先前所作尚未受盡及臨終見解，不能把「後報」等同巴利「後來所作」。MN136:21.1以四類業與其外觀作結；MA171 708c21–26有四種㮈果成熟與外觀譬喻，該具體譬喻只見於本次漢譯，不能稱兩本皆有。",
    "limitations": "不能從疾病、貧窮、受害或人生際遇反推某人做過惡事，不能據此宣稱天眼、再生、業報已獲科學驗證，也不能否定法律、醫療、社會及環境因素。經文沒有業力計分公式。現代送餐案例是虛構推理練習，只比較觀察與反例，不測量業報。",
    "witnessIds": [
      "E00-MN136",
      "E00-MA171"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-014-R9-01",
    "pairedReadingRows": [
      {
        "key": "request",
        "label": "請求詳說",
        "body": "青年聽不懂簡答，請佛陀詳說："
      },
      {
        "key": "life",
        "label": "壽命長短",
        "body": "兩本都以殺害或停止殺害、放下傷害工具並憐憫眾生，對照來生人間短壽／長壽的宗教性果報。巴利與漢譯的來生條件表述不同，不可用來推斷個別人的壽命。"
      },
      {
        "key": "illness",
        "label": "疾病多少",
        "body": "以手、石、木杖或刀具等傷害眾生，或不傷害；經文說及來生疾病的差異。巴利說少病，漢譯詳說無病而總結又稱少病。這不是疾病診斷或治療保證。"
      },
      {
        "key": "appearance",
        "label": "容貌差異",
        "body": "聽到一點話便發怒怨恨，或即使聽到許多話也不發怒（漢譯說柔軟、粗強言）；經文談容貌的宗教性結果，不可拿來評價人的外貌。"
      },
      {
        "key": "influence",
        "label": "影響力差異",
        "body": "見他人受敬重、供養便嫉妒，或不嫉妒；漢譯另提不企求他人物品。"
      },
      {
        "key": "wealth",
        "label": "財物多少",
        "body": "不布施或布施飲食、衣物、住處、燈等；巴利列沙門、婆羅門，漢譯另列貧窮、孤獨、遠來乞者，且說無財物／多財物；巴利說少財物／多財物。不額外斷言不施者必然貪吝。"
      },
      {
        "key": "family",
        "label": "家世差異",
        "body": "傲慢不敬或謙敬，例如經文說對應給座位、道路、敬意的人是否做到；漢譯先談這組，再談布施。不能據人的出生家世判定道德。"
      },
      {
        "key": "wisdom",
        "label": "智慧差異",
        "body": "向修行者請益或不請益。巴利問善不善、可責不可責、該不該親近、長期苦樂；漢譯另問妙不妙、黑白及其來源、現報後報，並提到問後是否實行。"
      },
      {
        "key": "conclusion",
        "label": "結尾",
        "body": "結尾：兩本皆記總結、青年歸依。巴利以扶正倒覆物、揭露遮蔽、指路、黑暗中舉燈譬喻讚歎教法；漢譯另請佛陀來都提家，使一家長久受益。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "青年追問人生差異：七組行為與結果，不能倒過來責怪受苦者。",
    "story": "都提之子須婆（漢譯鸚鵡摩納）問佛陀：同樣是人，為何有人長壽、有人短壽，有人多病、有人少病，又有容貌、影響力、家世、財物與智慧的差異？佛陀先以眾生承受自己行為的宗教性業報作簡答。青年坦承聽不懂，希望詳解；佛陀請他仔細聽。兩本接著逐組對照殺害與不殺害、傷害與不傷害、易怒與不易怒、嫉妒與不嫉妒、不布施與布施、傲慢不敬與謙敬、不請益與請益（布施及謙敬次序不同）。原典談的是男女行為與死後去處、人間再生的宗教性果報，不是本世立即獲利的保證。巴利各組說命終生惡處或善處；若未生該處而再生人間，則敘述相應差異。漢譯各組說必至惡處或善處，再敘來生人間的結果。兩本最後總結，青年表示歸依；漢譯另請佛陀來到其家，期望一家長久受益。",
    "differences": "MN135:2–4與MA170 T01.704c20–705a03共同有提問、簡答及請求詳說。MA170 703c23–704c18另有白狗、前生及藏物情節，MN135無此情節，不准入共同故事。MN135:5–18每組以 no ce…sace（若未生該處而再生人間）表述人間果報；MA170 705a03–706a20則反覆說必生善惡處、來生人間，不強合兩本條件或推算必然時序。巴利8.3說少病，漢譯705a26–28說無疾病，706a23總結又說少疾病。巴利13–14只說不施／施，不額外判定動機；漢譯705c15–29亦稱不作施主／作施主，受施者及物品清單有異。巴利先布施後謙敬，漢譯反之（705b26–c29）。MN135:17–18明問善不善、可責不可責、應親近不應親近、長久苦樂；漢譯706a01–20另列妙不妙、黑白、現報後報及問後奉行。MN135:19–21與MA170 706a20–b10有總結與歸依，漢譯另邀佛陀入家。",
    "limitations": "不以外貌、健康、身分、財富判定人格與道德，不保證行善可取得任何現世財富、容貌或健康結果。疾病及生活困境有多重可研究的因素；照顧、支持、無障礙與專業協助不應受業報推測阻礙。與MN136／MA171並讀，拒絕從結果倒推唯一原因。虛構活動室的移箱、門口及路線試走只呈現幾何障礙與可見結果，不是實際無障礙尺寸認證或業果推算。",
    "witnessIds": [
      "E00-MN135",
      "E00-MA170"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-015-R9-01",
    "researchSupplementLinks": {"section":"angulimala-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有指定段對讀；四本傳承歸屬與依存未定，不新增獨立見證。","links":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0100_p0378b17","access":"PRIMARY_CHECKED","locator":"T02.378b17–379a22; blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85","title":"《別譯雜阿含》第16經","displayLocator":"T02 no.100, 378b17–379a22","support":"指定段檢讀：住／不住問答、出家、阿羅漢與無害偈；部派歸屬及依存待核。","sourceBlob":"f15b55f502b2f7ffe6495e49552349a0e2c6eb85"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0118_p0509a23","access":"PRIMARY_CHECKED","locator":"T02.509a23–510b05; blob 58d2b541c5f5c91d7dff0211b9f570adb69ec28c","title":"《佛說鴦掘摩經》","displayLocator":"T02 no.118, 509a23–510b05","support":"指定段檢讀：出家、王、難產與受傷情節；和巴利的話語及事件順序有異，傳承歸屬待核。","sourceBlob":"58d2b541c5f5c91d7dff0211b9f570adb69ec28c"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0119_p0510c23","access":"PRIMARY_CHECKED","locator":"T02.510c23–512a18; blob 0fa24a190d16a1e6579daeef5c51781bba9db12b","title":"《佛說鴦崛髻經》","displayLocator":"T02 no.119, 510c23–512a18","support":"指定段檢讀：住／不住、國王、婦人、受傷和偈；婦人段另以五戒說法，傳承歸屬待核。","sourceBlob":"0fa24a190d16a1e6579daeef5c51781bba9db12b"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0125_p0720a18","access":"PRIMARY_CHECKED","locator":"T02.720a18–721b22; blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2","title":"《增壹阿含》EA38.6","displayLocator":"T02 no.125, 720a18–721b22","support":"指定段檢讀：止害、出家、國王、難產、受傷及解脫偈；部派歸屬及依存待核。","sourceBlob":"632a11230ebbcf8bb74e803dbdf900c8160f96c2"}],"version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a","rights":"自撰白話摘要及定位；不重刊CBETA XML，原檔使用依各檔頭授權。"},
    "scopeStatus": "CORE",
    "statement": "指鬘的轉變：真正的停下，是停止傷害眾生，而不只是停住腳步。",
    "story": "人們再三勸佛陀不要走向危險之處。兩本都記述一位曾經殺害他人的指鬘遇到佛陀，經中以神力敘事呈現他無法追上佛陀。指鬘喊住，佛陀卻回答自己已經停住，是指鬘沒有停住。指鬘不解：明明是自己站住，佛陀還在走，怎麼反過來說？佛陀解釋，自己已對眾生止息傷害，而指鬘仍在傷害他們。指鬘聽後願意捨棄舊日惡行，放下傷害人的器物、請求出家；佛陀接納他。兩本都敘述他獨處精勤修行、成為阿羅漢。結尾的共同偈頌用雲散月現比喻從放逸走向自制，又回顧曾作惡業與所受果報，並希望怨者聽聞正法。這是經典關於停止傷害、修行與宗教解脫的敘事，而不是只要宣稱改過便能取消過去的責任。",
    "differences": "MN86:2–6與SA1077 T02.280c18–281a21保存警告、住／不住問答、出家；漢譯偈頌另列眾生、蟲、神及四諦。MN86:8–15另詳述國王見到出家的指鬘及難產婦人故事，SA1077沒有這兩段；MN86:17敘述他其後受傷並以業果解釋，漢譯281b23–24只在偈中說已受惡報，沒有那段具體事件。兩本皆有月出雲翳、自我調御、曾作惡業及願怨者聞法等偈意（MN86:18；SA1077 T02.281a28–b29），排列與措詞不盡相同。",
    "limitations": "神力、解脫及業報為早期經文敘事，不是歷史目擊紀錄或科學證明。不鼓勵一般人接近危險者，不以宗教故事推論刑事免責、被害者應原諒或難產可以不就醫。現代訊息板只呈現可觀察的停止傳播與更正，並非模擬傷害事件、業果或法律結論。",
    "witnessIds": [
      "E00-MN86",
      "E00-SA1077"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-006-R9-01",
    "scopeStatus": "CORE",
    "statement": "六個古代律藏傳承共有四類比丘重戒，不以身分、聲望或自稱證悟豁免。",
    "story": "想像你在展館翻開七本古代比丘戒本。它們並非同一版本：巴利、法藏、化地（兩本）、說一切、大眾、根本說一切有部。共同規範包括：一、未捨戒而行性交；二、符合重戒條件的盜取未給物；三、故意奪取人命或導致死亡的行為；四、未具殊勝證悟卻虛稱自己具備。第四條七本皆排除增上慢，即誤以為自己已證得；不能把有意欺誑與真誠誤判混為一談。四條結語皆為波羅夷及不共住或不應共事等相當表述。這是古代比丘律制的共同骨架，不是普通在家人的四條戒，也不是用於判定今日個案的法律。",
    "differences": "七本前兩條均有適用條件，盜取的王法處置列項不同（例如T1422b、T1436列輸金罪）；第三條若人、似人或人胎的措詞及因果要件並非逐字一致；第四條增上慢例外共同，詳釋仍須回到各部廣律。T1426另保存前三戒的制戒時地與人物敘事，不能由其他戒本推出同一歷史細節。化地部兩戒本是同傳承的不同見證，不算兩個獨立部派。",
    "limitations": "這是古代文本的規則比較，不對現實宗教師證悟、犯罪、懲罰或受戒資格作裁決；法律及人身安全依適用規範。研究只核指定戒本條文，不聲稱已對讀各部廣律的全部釋罪、例外或現行效力。",
    "witnessIds": [
      "E11-PM-pali",
      "E11-PM-dharm",
      "E11-PM-mahi-a",
      "E11-PM-mahi-b",
      "E11-PM-sarva",
      "E11-PM-maha",
      "E11-PM-mula"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-009-R9-01",
    "scopeStatus": "CORE",
    "statement": "布薩不是湊人頭：一人、二三人、四人有不同的共同作法骨架。",
    "story": "到了僧團定期誦戒或表明清淨的日子，某住處可能只有一位比丘。六本律文都有一人自行作法、二人或三人互相表明清淨等相向作法、四人進行誦戒或集體長淨的共同結構。巴利律依次記載四人、三人、二人與一人向佛陀提出如何作布薩的問題：人數不同，程序也不同。一人整備場地與座位，等待其他比丘；無人到來則自行決意。多部漢譯也記載整備或等待。巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數；不能因為一個傳話就當成一個到場者。",
    "differences": "巴利三人另有先告知眾人的程序，二人沒有該告知段；漢譯各本的文句、日期、整備物品、悔罪等不盡相同。十誦律對二至四人取與清淨另有規定；根有百一羯磨區別布薩欲淨與其他羯磨的與欲，四人不取欲淨、五人以上有因緣另有開許；五分另段比較集會人數與持清淨欲者。不能把這些開許拼成六律一致的全套程序。",
    "limitations": "本節只比較各本所列比丘布薩人數結構及指定缺席條文，不是對某地僧團實際儀式的效力認證。界域、參與者資格、清淨及悔過、時日、程序、缺席條件及其他羯磨另有規則。畫面只調整虛構的人數和到場狀態，不模擬宗教效力。",
    "witnessIds": [
      "E11-UP-pali",
      "E11-UP-dharm",
      "E11-UP-mahi-a",
      "E11-UP-sarva",
      "E11-UP-maha",
      "E11-UP-mula"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-016-R9-01",
    "researchSupplementLinks": {"section":"ten-deeds-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"同一漢譯傳承的省略經；不增加獨立家族，不補寫省略答文。","version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f","rights":"CBETA XML 頁首：保留頁首方可非商業散布；此處使用自撰中文摘要及定位，不重刊電子檔。","links":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0273a28","access":"PRIMARY_CHECKED","locator":"SA1043 T02 no.99, 273a28–273b08; blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f","title":"《雜阿含》第1043經","displayLocator":"T02 no.99, 273a28–273b08","support":"婆羅門長者詢問命終何以生地獄乃至生天；273b07 以「如上修多羅廣說」省略答文，末記長者歡喜離去。同一漢譯傳承的補充對讀，不另作完整十項清單或新增獨立家族。","sourceBlob":"58d4a3c83f5a7053d90f160559bff90bdffbe09f"},{"url":"https://suttacentral.net/sa1043","access":"CATALOG_ONLY","locator":"SA1043 SuttaCentral 經號入口"}]},
    "scopeStatus": "CORE",
    "statement": "十善業：清淨不靠外在動作取代身、語、意的行為。",
    "story": "淳陀向佛陀談起他尊敬的清淨方法：早上觸地、取牛糞、拿青草等，作了這些動作就被視為清淨。佛陀的回答並不是教人換一種更有效的儀式，而是指出：如果仍殺害、偷取、作不當性行為，仍故意說謊、挑撥離間、用粗惡語言傷人、說不合時宜及無益之言，仍貪求他人所有、懷抱害意或持經中所說的顛倒見，那麼觸地與否都不能使這些行為變成清淨。反過來，捨棄十種不善、實踐相對的善行，並不依賴是否做了這些清淨動作。《中部》41及《雜阿含》1042另保存婆羅門長者詢問死後不同去向、佛陀以善惡行為回答的平行經；巴利列完整三身、四語、三意，漢譯此經用首末省略，但《雜阿含》1039有完整條目。正見在這些古經中包含布施、善惡業報、此世彼世及修行者證知等宗教世界觀，不只是日常講道理。",
    "differences": "AN10.176:1–4與SA1039 T02.271b01–19有共同淳陀問答及觸地、牛糞、青草；巴利另列事火、禮日與入水，漢譯另述十五日齋法等細節。AN10.176:5–23、24–44及SA1039 T02.271b20–272a08完整列善惡行；二本對第三項古代保護關係、語言及正見細目有異。MN41:3–14與SA1042 T02.272c18–273a06的問答順序及詳略不同：前者同時問兩種去向並逐條詳釋，後者先問惡趣後問善趣、用首末省略。此處不以後期大乘經典補早期缺文。",
    "limitations": "這是古代宗教倫理與業果敘事，不代表來世、禪定或證悟已被科學證明。正見的宗教性內容照錄其意，不將懷疑或要求證據描述為現代道德過錯；現代關係倫理的同意、不傷害等說明為明示改編，不冒稱古經逐字。互動僅觀察虛構物品的歸還與如實紀錄，並不計量人的善惡、清淨或功德。",
    "witnessIds": [
      "E00-AN10.176",
      "E00-SA1039",
      "E00-MN41",
      "E00-SA1042"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "tenCourseRows": [
      {
        "key": "kill",
        "group": "身",
        "label": "不殺生",
        "unwholesome": "傷害、殺害眾生而不離殺生。",
        "wholesome": "遠離殺生，放下刀杖，對眾生存悲憫。"
      },
      {
        "key": "steal",
        "group": "身",
        "label": "不偷盜",
        "unwholesome": "取走他人未給的財物。",
        "wholesome": "離偷盜；別人未給的財物不取。"
      },
      {
        "key": "sexual",
        "group": "身",
        "label": "不邪淫",
        "unwholesome": "對古經所列受保護、已有婚約等關係作不當性行為。",
        "wholesome": "離不當性行為；漢譯另有強干措辭。各本的古代關係清單有差異，不是現代法律或同意規範的完整定義。"
      },
      {
        "key": "lie",
        "group": "語",
        "label": "不妄語",
        "unwholesome": "明知事實卻作不實陳述，例如未見說見；為自己、他人或利益故意說謊。",
        "wholesome": "如實陳述，遠離故意妄語；漢譯善行段簡述實說。"
      },
      {
        "key": "divide",
        "group": "語",
        "label": "不兩舌",
        "unwholesome": "向兩邊傳話，破壞和合、助長分裂。",
        "wholesome": "不以傳話分裂他人；促成和合。"
      },
      {
        "key": "harsh",
        "group": "語",
        "label": "不惡口",
        "unwholesome": "使用粗暴、使人不適的言語。",
        "wholesome": "遠離粗暴辱罵，採合宜、使人願意聽聞的言語。"
      },
      {
        "key": "idle",
        "group": "語",
        "label": "不綺語",
        "unwholesome": "說不合時宜、不實、無益之言。",
        "wholesome": "說合時、真實、有義之話；不是禁止一般聊天或幽默。"
      },
      {
        "key": "covet",
        "group": "意",
        "label": "不貪欲",
        "unwholesome": "見到他人的財物，想要據為己有。",
        "wholesome": "不把他人的所有物想成自己應有。"
      },
      {
        "key": "illwill",
        "group": "意",
        "label": "不瞋恚",
        "unwholesome": "懷有希望他人受傷、被殺等害意。",
        "wholesome": "不存使眾生受害的意念；巴利另有願眾生安樂的措辭。"
      },
      {
        "key": "view",
        "group": "意",
        "label": "正見",
        "unwholesome": "古經在此列否定布施、善惡業果、父母、修行者證知等的顛倒見。",
        "wholesome": "依古經此處的宗教性見解，包括布施、善惡業果、此世彼世、父母、眾生及修行證知等；不是科學證明或現代道德評分。"
      }
    ]
  },
  {
    "id": "C11-008-R9-01",
    "scopeStatus": "CORE",
    "statement": "古代六傳承比丘律共同限制自己收取金銀及叫別人代取；代手不等於解除規範。",
    "story": "一位施主想把錢給比丘。自己拿錢、叫別人替自己拿錢、接受已為自己放置的錢，是不同的動作。六傳承的指定戒語都限制自己收取金銀類財物與使人收取，並列捨墮的相應條件。巴利律另敘述跋難陀的供餐因緣：孩子想吃原本為比丘預留的肉，家人給孩子吃了，隔天問比丘要用錢購買什麼，他卻索取那枚錢，引起施主批評。這段制戒故事是巴利版本，不是六本共有故事。古代律文中，交給他人處置與比丘指使他人為自己收取不能直接視作同一件事。",
    "differences": "巴利及四分、五分戒語也明列接受為自己存放、置地受或發心受。十誦戒本列自手取、使人取、教他取；根有律列自手捉或教他捉，並詳分指示與捉舉的犯相。僧祇廣律明文涉及貪著，另有病人使淨人畜而不貪著的條件。巴利指定段明列僧中捨與悔過、由在家人處理合宜物品且犯者不分享；四分列守園人或優婆塞及淨物處置，細節不可拼成一套共同程序。",
    "limitations": "只核比丘律所列金銀戒指定段，並非六部廣律全部釋罪、所有淨人規定、現代僧團財務或宗教裁決；古代貨幣不能直接等同所有電子支付、法人帳戶或公用財物。畫面為現代虛構示意，不判實際個案、不認證宗教儀式或捐款合法性。",
    "witnessIds": [
      "E11-MONEY-pali",
      "E11-MONEY-dharm",
      "E11-MONEY-mahi",
      "E11-MONEY-sarva",
      "E11-MONEY-maha",
      "E11-MONEY-mula"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-011-R9-01",
    "scopeStatus": "CORE",
    "statement": "六個古代律藏傳承以界域組織僧團共同作法；改界、相涉與交通有各本規定。",
    "story": "兩個住處想共同誦戒，必須知道在哪個範圍內集會。古代律文有界相、共同誦戒、作法或解除界域的規範，不只是畫一條地理線。巴利、四分、五分、十誦與根有指定段均處理舊界解除、改界或新舊界相涉；大眾部指定段則明記避難而轉移時先捨先界，再另作共同布薩界。巴利版本另敘述界域太大，部分比丘直到誦戒時或誦完才到，有人途中住宿；跨河時又有人及衣鉢遭水漂流。這是巴利本的制訂背景，不冒稱每本都有同樣故事。",
    "differences": "巴利與五分列三由旬；十誦已作法界列一至十拘盧舍，而未作法的空處另列方一拘盧舍；根有百一羯磨列兩瑜膳那半。四分所核段未列共同的三由旬上限，另有不失衣界的常橋條件。巴利跨河界列常船或常橋；五分禁止把河湖海結作界並列水中自然界；大眾部記河水、河洲三處或五處作法及避難界；根有另列不得相涉、重結及圍界例外。這些不能合併為一套統一作法。",
    "limitations": "限各本指定律文及根有羯磨文獻，不是全部律制、法律地籍、產權、現代受戒或羯磨效力認證。古代長度不作固定現代換算；交通例外不作實際涉水安全建議。地圖為現代虛構平面示意，只展示圖層、相涉及比較證據，不施作宗教儀式。",
    "witnessIds": [
      "E11-SIMA-pali",
      "E11-SIMA-dharm",
      "E11-SIMA-mahi",
      "E11-SIMA-sarva",
      "E11-SIMA-maha",
      "E11-SIMA-mula"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-010-R9-01",
    "researchOnlyNote": {
      "title": "《十誦律》卷55・優波離問雜事",
      "locator": "T23.405a22–24",
      "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0405a22",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 實讀指定正文",
      "support": "此段明說邊地以持律者為第五可受具；另問有十人而只取五人，答仍名受具、與受具者得罪。區分受具結果與主持者責任，不與其他本合成共同效力判準。此部完整定數總表待查。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "VINAYA",
      "sourcePath": "T/T23/T23n1435.xml",
      "start": "0405a22",
      "sourceBlob": "72c82cf81242c8ced0369d61a7a17786671d4e31",
      "transmissionKey": "sarvastivada",
      "scopeReason": "局部邊地受具問答已核；不能視為第六份完整定數總表。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "scopeStatus": "CORE",
    "statement": "五個早期律藏傳承的指定總表共同保存四、五、十、二十人作法的定數骨架；受具與出罪另有條件，不是點到幾個人就一定依法。",
    "story": "古代僧團需要共同決議某些事情，律中稱為羯磨。四個人到了，並不表示任何事情都能決議。五部指定總表都分列四、五、十、二十人的僧眾；例如中地受具足戒與解除特定僧殘處分（出罪）的定數不同，邊地受具另有條件。巴利、四分及五分所查段落也不允許用不具該作法資格的人補數；僧祇總表後另列人現前、依法、和合等條件。",
    "differences": "巴利、四分及根有指定總表把自恣、受具、出罪列為四人作法的排除項。五分律卷24列受戒及出罪，未在該條款單列自恣，不能因此認定所有自恣程序有效。僧祇另列受自恣、輸那邊地受具、一切尼薩耆為五眾作法，不能套用到其他律本。十誦律卷55另核得邊地持律第五及有十人而只取五人的局部問答，不算第六份總表。",
    "limitations": "限所查共同骨架及各本明列事項，並非六部全律、完整羯磨程序校勘。中地與邊地為古代律文概念，不等於現代中國與其他國家；人數桌不能認定任何人的現代資格、受戒有效性或宗教法效力。不計入席位為明示的虛構假設。",
    "witnessIds": [
      "E11-QUORUM-pali",
      "E11-QUORUM-dharm",
      "E11-QUORUM-mahi",
      "E11-QUORUM-maha",
      "E11-QUORUM-mula"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-017-R9-01",
    "brahmaScenes": [
      {
        "key": "first",
        "title": "一個先到的眾生",
        "body": "兩本經以古代宗教宇宙觀敘述世界重新形成，原本空著的梵天住處出現第一位居民。他不是一開始就存在於那裡，而是從光音天轉生而來；經文以壽命等條件終了解釋這一事件。"
      },
      {
        "key": "wish",
        "title": "一個願望，接著有人到達",
        "body": "先到者希望其他眾生也來相伴。後來確實有其他眾生到達，但兩本敘事都先交代後來者自身的轉生條件，不是先到者用願望製造了他們。巴利說久居而不樂、焦慮；漢譯說生愛著、願他人共生。"
      },
      {
        "key": "creator",
        "title": "第一個推論：既然我先到",
        "body": "先到者心想，自己先在此處，又曾希望有人來，而他們果然來了，便自認為大梵、眾生的創造者。經文是在記述他形成的想法，不是在確認這個創造主張。"
      },
      {
        "key": "followers",
        "title": "第二個推論：既然他已經在這裡",
        "body": "後來者只看到大梵已先在此處，自己才到，便認為自己是他所造。兩方的推論相互呼應，但都沒有因先後次序而取得創造的證據。"
      },
      {
        "key": "memory",
        "title": "第三個推論：記得一段經歷",
        "body": "經中又說有眾生轉生人間，出家修定，憶起本生，據此認定大梵永恆不變，而自己等眾生無常。巴利明說他只憶起那一段前生、記不得更早；漢譯敘述憶本生，未逐字寫出這個限制。這是經中列舉的一種半常半無常見，不是經文認可的最後答案。"
      },
      {
        "key": "net",
        "title": "一張細網，困在所執的見解中",
        "body": "經末以漁人用細網覆住小池作譬：池中生物在網中浮動，仍在網的範圍內。兩本以此描寫執在六十二類見解中的情形。本頁只採已核的這個梵天故事及共同結語，不把其餘見解全部視為已完成對讀。"
      },
      {
        "key": "release",
        "title": "不只是學會推論，更要看見執取如何生起",
        "body": "巴利經末敘述六種接觸處、感受與渴愛等條件關係；漢譯亦說依觸而立論、依受而起愛。兩本都強調如實知道六觸的集起、止息、滋味、過患及出離。這是經中的修行方向，不是證明前生記憶或宇宙起源的科學實驗。"
      }
    ],
    "researchOnlyNote": {
      "title": "《佛說梵網六十二見經》（T0021）",
      "locator": "T01 no.21 266b14–266b29；270b26–270c14",
      "url": "https://cbetaonline.dila.edu.tw/zh/T01n0021_p0266b14",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；Git blob 4211b2b9b8e9c05f2770d41471f53e1cf9b20daf",
      "support": "實讀先來梵天自謂眾生父、發願、後來者由先後認為由其化作，及禪定念昔處而作常與無常見；末段另有細網譬喻。單行譯本的部派歸屬及與其他傳本的獨立性本批未確認，列 PENDING，不計為第三個獨立傳承。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T01/T01n0021.xml",
      "start": "0266b14",
      "sourceBlob": "4211b2b9b8e9c05f2770d41471f53e1cf9b20daf",
      "transmissionKey": "UNRESOLVED",
      "scopeReason": "部派歸屬與獨立性尚未確認；不增加第三見證。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "scopeStatus": "CORE",
    "statement": "先到、先想到，不等於創造了後來者：兩個早期傳承以梵天故事呈現受限經驗如何形成一分常見。",
    "story": "兩個早期經典以古代宗教宇宙觀敘述：世界重新形成時，一個眾生因壽命或福報等條件終了，先到空的梵天住處。他獨自生活，希望其他眾生也來。後來其他眾生也因自身條件終了而來。他心想：「我先在這裡，後來的人是我創造的。」後來者也因為看到他先在，認定自己由他所造。再有眾生死後生於人間，出家修定，憶起先前在梵天的生活，於是認定大梵永恆不變、自己等眾生則無常。經中將此列為半常半無常的見解之一，而非最後的解脫知見。經末再以細網捕魚比喻執在各類見解，指出應如實知六觸的生起、消失、滋味、過患及出離。",
    "differences": "DN 1 明說先來者久居而不樂、焦慮，並明說後來修行者只憶得那段前生、不能憶及更早；《梵動經》說先來者生愛著及願望，修行者憶起本生，但該段沒有逐字明說不能憶及更早，不把巴利細節套入漢譯。巴利說壽命或福報耗盡，漢譯列福、命、行盡。兩本皆保存先後到達、造物推論、半常半無常見及細網譬喻。",
    "limitations": "此為古代經典宗教敘事的共同內容，不是證明梵天、宿命記憶、世界成壞或宇宙起源已經科學驗證，也不是對其他宗教的真偽裁決。現代因果判斷示意為自撰虛構情境；不以此代替經中離著與出離的修行目標。本批僅核這一見解及相關結語，未將全部六十二見逐一准入。",
    "witnessIds": [
      "E00-BRAHMA-DN1",
      "E00-BRAHMA-DA21"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-018-R9-01",
    "researchOnlyNote": {
      "title": "《佛說寂志果經》T0022",
      "locator": "T01 no.22 272b10–29；274b01–275a08",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；Git blob f122830ca5fea52d1849cd9c0c09869754c2cc5f",
      "url": "https://cbetaonline.dila.edu.tw/zh/T01n0022_p0272b10",
      "support": "已讀供侍王者出家後獲禮敬與供養，以及戒、知足、守根、五蓋及四禪。譬喻有異：例如巴利初禪以澡粉濕潤遍滿比喻，單行漢譯用洗浴清潔；不能互換全部細節。部派歸屬及與其他傳本獨立性仍待核，暫不作第三獨立見證，亦不以此宣稱巴利所有禪修細目已准入。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T01/T01n0022.xml",
      "start": "0272b10",
      "sourceBlob": "f122830ca5fea52d1849cd9c0c09869754c2cc5f",
      "transmissionKey": "UNRESOLVED",
      "scopeReason": "部派歸屬與獨立性尚未確認；不將禪修細目升格。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "fruitPresentation": {
      "scenes": [
        {
          "key": "moon",
          "title": "月圓夜的問題",
          "body": "月圓夜，阿闍世王想拜訪能使內心得到安定的修行者。巴利本中，大臣接連推薦六位老師，王一次次保持沉默，終於問一直沒說話的耆婆。漢譯另有夫人提議享樂、太子和將領提議軍事行動。兩本最後都由醫者耆婆（漢譯作壽命童子、耆舊）推薦佛陀，備象前往芒果園。"
        },
        {
          "key": "fear",
          "title": "安靜得讓國王害怕",
          "body": "還沒到園子，王就害怕了：這麼多人怎麼一點聲音都沒有？你是不是要把我交給敵人？巴利本特別記下連噴嚏、咳嗽都聽不見；漢譯記王反覆質問。醫者請他放心前進。王見到安靜的僧眾，盼自己的兒子也能如此。佛回應他對兒子的掛念，讓王提出問題。"
        },
        {
          "key": "question",
          "title": "修行有沒有現世成果？",
          "body": "王問：各種技藝能讓人維持生活、照顧家人；那麼出家修道的人，現在能得到什麼成果？王曾經問過其他老師，卻沒有得到他所求的回答。佛說可以，反過來請王自己回答。"
        },
        {
          "key": "servant",
          "title": "第一個假設：王家僕役",
          "body": "佛提出假設：王家僕役見王享樂，想到行為與果報，後來剃髮出家修道。佛問：王看見他，還會把他當成從前的僕役嗎？王答不會，會起身迎接、請坐。巴利本另列供衣食住藥與合法保護，漢譯這一問答較簡略。佛問這是不是現世可見的修行成果，王回答是。"
        },
        {
          "key": "dependent",
          "title": "第二個假設：另一受王權支配者",
          "body": "王再問其他現世成果。巴利版下一個人物是務農納稅的居士；漢譯下一個人物是寄居王境、領受王廩賜的客民。兩人各自在本版故事中出家修道，王也不再按原身分對待他，承認這是另一種現世成果。"
        },
        {
          "key": "deeper",
          "title": "修行目標不只是受到禮敬",
          "body": "經文還指向更深的修行成果。巴利本進一步展開修行次第，至如實知苦及漏盡；漢譯在這裡用乃至三明、漏盡智證濃縮，並提到精勤、專念、樂於獨處與不放逸。這是經文的宗教修行目標，不是遊戲可認證的成就。"
        },
        {
          "key": "confession",
          "title": "最後才說出的沉重過失",
          "body": "王承認自己殺害依法治國的父王，請佛接受悔過。巴利本說他為了王權殺父，先宣告歸依，再承認過錯；漢譯說他迷惑於五欲，先求悔過，後歸依並承諾五戒。佛接受他的悔過，但沒有說過去的傷害未曾發生。"
        },
        {
          "key": "departure",
          "title": "王離開以後",
          "body": "王離開後，佛告訴比丘，如果王沒有殺父，當時本可得法眼淨。巴利本說王已受損傷，前一幕強調依法改正與未來防護；漢譯另說罪咎損減、已拔重咎，仍保留未能當場得法眼的障礙。不可把兩本合成悔過即消除全部後果的說法。"
        }
      ],
      "replay": {
        "roles": [
          "王家僕役",
          "另一受王權支配者"
        ],
        "notes": [
          "兩本共同：王家僕役。",
          "巴利：納稅務農居士。漢譯：寄居、領王廩賜客民。"
        ],
        "outcomes": [
          "他原本在王權支配下生活。",
          "他出家修道。佛問：王還會叫他回去服役嗎？",
          "經中的王說不會，反而迎接、禮敬、請坐。這是王在經中承認的現世成果，不是保證人人出家都獲相同待遇。"
        ]
      }
    },
    "scopeStatus": "CORE",
    "statement": "阿闍世王問現世修道有何成果：經中以僕役與另一受王權支配者出家後獲禮敬的問答，進而指向漏盡；王承認殺父，悔過並非抹除既有後果。",
    "story": "月圓之夜，摩竭陀國王阿闍世想知道，既然各種技藝能讓人在現世獲得生活所需，修道又能帶來什麼？眾臣推薦各自熟悉的老師；醫者耆婆（漢譯亦作壽命童子）引王前往芒果園。近園時，王因大眾異常安靜而害怕；醫者請他放心前行。見到安靜的僧眾後，王希望自己的兒子也能如此安定。王回述詢問六位老師卻未得到自己所問的答案，接著向佛提出同一問題。佛反問：王家僕役看見國王享樂，後來出家修道。王還會把他叫回去服役嗎？王答不會，反而會起身、禮敬、請坐。另一個與王有經濟從屬關係的人出家，王也如此相待。王同意這是現世可見的成果。經文進一步指向漏盡智證。最後王承認自己殺害依法治國的父王，請求接受悔過。佛接受其悔過；王離開後，佛說若未殺父，本可當場得法眼淨。承認過錯與改變今後的行為很重要，但不等於已造成的傷害及障礙從未發生。",
    "differences": "第二個人物在 DN 2 是納稅務農的居士，在長阿含27是寄居、領受王廩賜的客民；不是同一職業。巴利明列身語意節制、知足與遠離，並列供衣食住藥與合法保護；漢譯簡述出家修平等法及迎禮請坐。巴利詳述戒行、根門守護、正念、五蓋、四禪及諸智至漏盡；漢譯在此段以「乃至三明」及漏盡智證濃縮其間過程，不能把巴利全部細目稱為這兩本逐項相同的正文。漢譯說悔過使罪咎損減，巴利強調承認過失、依法改正及未來防護；兩本均保留殺父造成的得法眼障礙。",
    "limitations": "這是古代經典中的國王與修行敘事，不是現代奴役、工作、租稅或出家待遇的法律承諾，不保證任何出家者受人禮敬；三明、漏盡、法眼淨是經中宗教修行概念，不是科學驗證或遊戲成就。本批只准入已核的共同故事與修行指向，不將兩本外的全文、禪定細目或六師異文合併。操作是經中假設問答的視覺改編。",
    "witnessIds": [
      "E00-FRUIT-DN2",
      "E00-FRUIT-DA27"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-019-R9-01",
    "researchOnlyNote": {
      "title": "《別譯雜阿含經》第211經（尸蔔）",
      "locator": "T02 no.100 452b04–452c16",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0100.xml；Git blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85；2026-12-03 指定正文實讀",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0100_p0452b04",
      "support": "正文已讀：宿因之問、當下身體變化、自害他害、心苦與正道、出家解脫。與SA977近似，但部派歸屬及相互獨立性本批未確認，不增加第三獨立傳承。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T02/T02n0100.xml",
      "start": "0452b04",
      "sourceBlob": "f15b55f502b2f7ffe6495e49552349a0e2c6eb85",
      "transmissionKey": "UNRESOLVED",
      "scopeReason": "與SA977近似；部派歸屬與依存關係尚未確認。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "scopeStatus": "CORE",
    "statement": "尸婆問答：不能把一切感受武斷地歸為過去所作；兩個早期傳承均以其他可知條件反駁這種一概而論。",
    "story": "王舍城竹園，一位名叫尸婆（Sīvaka）的遊行修道者問佛陀：有人認為人所經歷的一切都是過去所作造成，這種說法正確嗎？佛陀指出，依當時的醫學與日常經驗，身體狀態、季節變化以及受到傷害等都可能使人產生感受。人可以從自己的經驗以及世間所知辨別這些條件；把所有感受硬說成單一過去原因，就超出了所知。漢譯還詳述自加苦行及他人造成的傷害，並談去除心苦與八正道。",
    "differences": "巴利 SN 36.21 明列膽汁、痰、風、混合、季節、不當調護、外力及業果八類（古代語彙）；漢譯雜阿含977列風、痰、唌唾、等分、自害、他害及節氣，詳述苦行、自他傷害和心法憂苦、八正道。巴利結尾記尸婆成為在家弟子，漢譯則記出家與解脫；不可合成同一結局。漢譯不逐項重現巴利八類，巴利也沒有該段五因五緣及八正道的展開。",
    "limitations": "此為古代反對單一宿因解釋的經文，不把膽汁、風、痰等古代分類當成現代病理學，也不推論業完全無作用。不可用宗教歸因責怪受苦者、替代醫療或承諾療效；虛構案卷只練習證據與推論的界線，不供診斷。",
    "witnessIds": [
      "E00-SIVAKA-SN3621",
      "E00-SIVAKA-SA977"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "sivakaScenes": [
      {
        "key": "question",
        "title": "尸婆提出一個問題",
        "body": "王舍城竹園，遊行修道者尸婆來問佛陀：有人說，一個人所感受到的快樂、痛苦或不苦不樂，全都由以前所做的事造成，您怎麼看？漢譯還轉述一個主張：用苦行耗盡舊業、不造新業，直到苦盡。這是提問中被檢驗的說法，不是佛陀認可的處方。"
      },
      {
        "key": "known-conditions",
        "title": "佛陀請他看自己已知道的事",
        "body": "巴利以膽汁等古代熟悉的身體狀況為例：有些感受由這些條件生起，可由自身經驗及世間所知辨別。若堅持全部感受都歸於以前所作，便超出了自己所知及世間所知。漢譯也請尸婆觀察自己曾遇到的不適及外在條件，而不是捨棄已知經驗、只跟隨自己的見解。"
      },
      {
        "key": "other-causes",
        "title": "反駁的是「全部」，不是否定一切業果",
        "body": "漢譯詳列自己施加的苦行、他人造成的傷害及節氣的寒熱，反駁忽略當前條件的解釋。巴利另列不當調護、外力，並將業果列為其中一類。兩本反對的是把全部感受都歸為宿因。這既不是說業完全不起作用，也不是說能從某人的疼痛、疾病或困境反推出其過去所作。"
      },
      {
        "key": "ending",
        "title": "經文結局不能拼成同一本",
        "body": "巴利記尸婆讚歎回答、請求成為在家弟子；漢譯則另談心法憂苦與八正道，記他得法眼淨、請求出家受具足戒，最後以解脫作結。這是各本自己的結局，不能拼成一個共同的生平事件。"
      }
    ]
  },
  {
    "id": "C00-020-R9-01",
    "researchSupplementLinks": {"section":"intention-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有指定漢譯異文；歸屬與依存待核。","links":[{"url":"https://cbetaonline.dila.edu.tw/zh/T01n0057_p0853a21","access":"PRIMARY_CHECKED","locator":"T01 no.57, 853a21–853b15; blob a2902aee75be6cb931a1f470b73446906aee9ed9","title":"《佛說漏分布經》","displayLocator":"T01 no.57, 853a21–853b15","support":"相應問答用「行」，以所思念向說明行，將行的生起與止息連到愛欲，分黑白等行並列八種道行。與AN6.63及MA111以觸說明生起與止息有差異。部派歸屬與傳承獨立性仍待確認，不作共同核心證據。","sourceBlob":"a2902aee75be6cb931a1f470b73446906aee9ed9"}],"version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0057.xml，blob a2902aee75be6cb931a1f470b73446906aee9ed9","rights":"古代原典定位及自撰中文摘要；不重刊電子檔。"},
    "meritComparison": {
      "kind": "intention",
      "rows": [
        {
          "key": "questions",
          "title": "先交代要弄清楚哪些事",
          "body": "兩本都記佛陀向比丘說法。業這一段要弄清楚業是什麼、如何生起、有何差異和果報、如何止息，以及通往止息的修行道路。巴利第6.1節完整列六項，第33.1節用省略記號重述；漢譯開頭也完整列出，先問果報再問差異。"
        },
        {
          "key": "intention",
          "title": "什麼是業？",
          "body": "巴利本說意向就是業，起了意向，便以身、語、意造業。漢譯本列「思、已思業」兩項。兩本都涉及意向，但漢譯這一句沒有巴利本的身、語、意三項。"
        },
        {
          "key": "contact",
          "title": "業從什麼條件生起？",
          "body": "兩本都把「觸」列為業生起的條件，漢譯用語是「更樂」。經文接著各自談不同趣向與果報，沒有從這一句推算個人的遭遇。"
        },
        {
          "key": "destinations",
          "title": "業有哪些不同趣向？",
          "body": "兩本都提到地獄、畜生、餓鬼、人與天五類，列舉次序略異。這裡呈現兩本經文的宗教性敘述。"
        },
        {
          "key": "results",
          "title": "兩本怎麼說果報？",
          "body": "巴利本按時間說：今生、下一生，或往後。漢譯本在五趣之前說黑業黑報、白業白報、黑白業黑白報，以及不黑不白、無報而與業盡相連的一類。這是不同的分類方式，不把兩本混成一張果報表。"
        },
        {
          "key": "cessation",
          "title": "怎麼止息？走哪條路？",
          "body": "兩本都說觸止息，業便止息，再指出通往止息的修行是八支聖道。巴利此處以省略記號連接正見與正定；漢譯也只寫正見乃至正定為八。"
        },
        {
          "key": "ending",
          "title": "最後怎麼收束？",
          "body": "巴利本重述完整的六項認識，說聖弟子了知這一通達業止息的梵行。漢譯本重述同一組問題，稱這樣通達梵行，能盡一切業。"
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "達梵行的共同業論：意向與有意行為是重要內容；兩傳承都要求理解業的生起、差異、果報、止息及通向止息之道。",
    "story": "經中佛陀教比丘，不只要知道什麼是業，還要知道它如何生起、有何差異與果報、怎樣止息以及走向止息的道路。巴利說意向為業，有意而以身、語、意行動；漢譯分為思與已思業。兩本都以接觸（漢譯更樂）為業生起的條件，說明不同趣向的業，指出觸的止息與業的止息，並指向八支聖道。",
    "differences": "AN 6.63:33.3–5 明說意向為業並列身語意，果報分三時；中阿含111說「思、已思業」，果報分黑、白、黑白與不黑不白而盡業等類。共同的起因、差異、止息和八正道骨架可以並讀；不把三時與黑白等果報混成兩本共同分類，不把漢譯思／已思業當逐字巴利翻譯。",
    "limitations": "業果及不同趣向是宗教性文本主張，不是科學測得的分數，不能由一個捐款或一種意向推算全部果報。現代虛構案例只分開已作行為、意向與未來修正；完成更正不表示既有影響消失，更不表示遊戲證得漏盡。",
    "witnessIds": [
      "E00-INTENT-AN663",
      "E00-INTENT-MA111"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-021-R9-01",
    "meritComparison": {
      "kind": "three",
      "rows": [
        {
          "key": "giving",
          "title": "施與"
        },
        {
          "key": "conduct",
          "title": "持戒"
        },
        {
          "key": "cultivation",
          "title": "修習"
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "修福不只有布施：早期經文並列三類修福之事。",
    "story": "巴利經文列出由布施、持戒與修習所成的三種福業事。漢譯《長阿含・眾集經》也有依次列出的三福業：施業、平等業、思惟業。這提醒我們不要只看送出多少物資，也要看自己的行為與修習。",
    "differences": "巴利 AN 8.36 與 DN 33 屬同一傳承，不能算兩個獨立見證。漢譯列名「平等業」「思惟業」，與巴利 sīlamaya、bhāvanāmaya 的對應是平行清單的語境比較，不是假定逐字同譯。AN 8.36 後文的諸天等級不由此三項清單取得共同資格。",
    "limitations": "准入僅限三類修福的共同列舉。經文談宗教修行與福業，不提供可觀測功德單位；不把修福等同科學量化的效應，也不主張三者必須按固定順序。",
    "witnessIds": [
      "E00-THREE-AN836",
      "E00-THREE-DA9"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-022-R9-01",
    "researchOnlyNote": {
      "title": "漢譯《法句經》T210",
      "locator": "T04.571b08–09",
      "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 185e32183feea97e53ae24a3452780a0ed8cbe22；2026-12-06 重讀指定偈。",
      "url": "https://cbetaonline.dila.edu.tw/zh/T04n0210_p0571b08",
      "support": "漢譯用「經施」、「道味」、「法樂」而非完全相同的巴利譯語，末句同樣比較愛盡與眾苦。部派及與其他見證的獨立性待確認，不另計一個共同見證。",
      "quotation": "眾施經施勝、眾味道味勝、眾樂法樂勝，愛盡勝眾苦。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T04/T04n0210.xml",
      "start": "0571b08",
      "sourceBlob": "185e32183feea97e53ae24a3452780a0ed8cbe22",
      "transmissionKey": "unresolved-t210",
      "scopeReason": "漢譯偈頌的傳承歸屬與依存關係尚未核定；不得視為第三條獨立早期傳承。",
      "rights": "古代偈頌短引及自撰中文摘要；不重製電子校本全文。",
      "readback": "2026-12-06 直接讀固定 blob 的 T04.571b08–09。"
    },
    "meritComparison": {
      "kind": "dhamma",
      "rows": [
        {
          "key": "giving",
          "title": "法施"
        },
        {
          "key": "taste",
          "title": "法味"
        },
        {
          "key": "delight",
          "title": "喜法"
        },
        {
          "key": "patience",
          "title": "忍耐之力"
        },
        {
          "key": "craving",
          "title": "渴愛止息"
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "法施、喜法與止息渴愛，在兩種早期偈頌傳承均受重視。",
    "story": "巴利《法句經》第354偈說，法施勝過諸施，法味勝過諸味，法喜勝過諸喜，渴愛的止息勝過一切苦。梵文 Udānavarga 涅槃品第31偈也稱法施及喜法超越其他布施與喜好，並以忍耐之力、渴愛止息作結。",
    "differences": "梵文兩種讀法的第三項談忍耐之力；巴利第三句談喜法，另有法味一句。梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本。漢譯 T0210 的平行偈已實讀，但其傳承獨立性本批尚未核定。",
    "limitations": "只准入指定偈頌的共同內容，不將古偈的比較語言換算成捐款金額，不將後代法句故事或偈頌集全部內容一併准入；分享教法不等於使聽者自動解脫，亦非現代實驗證明。",
    "witnessIds": [
      "E00-DHAMMA-DHP354",
      "E00-DHAMMA-UV2631"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-002-R9-01",
    "scopeStatus": "CORE",
    "statement": "四聖諦不只是四個名詞：兩種早期傳承共同保存四項各自的實踐任務。",
    "story": "經文把場景放在波羅奈鹿野苑：佛陀對五位比丘說明苦、苦的集起、苦的止息與走向止息的道路。接著分別說明：苦應充分認識，苦的集起應斷除，苦的止息應親自證知，走向止息的道路應修習；最後敘述這些任務已完成。兩本都把三轉十二行的如實知見與覺悟的宣稱連在一起，並記載憍陳如得法眼及諸天傳唱。這是早期經文的敘事，不是當代實驗報告。",
    "differences": "巴利 SN 56.11 前段明列欲樂與自我折磨兩邊、中道八支及四諦定義、三種渴愛；漢譯 SA 379 未明列這些細目，直接進入四諦三轉。巴利記憍陳如領悟一切有集起者皆有止息，漢譯另記佛陀兩次詢問是否知法、八萬諸天得法眼；兩本共有諸天傳唱，巴利另記世界震動與光明。各本獨有細節不合併為共有。",
    "limitations": "准入限指定兩本共同的四諦、三轉十二行與敘事；不以本次對讀證明八正道完整定義、所有苦因、超自然事件、歷史逐字實錄或玩家已經解脫。轉輪只是查讀經文的操作，不是修證測驗。",
    "witnessIds": [
      "E17-SN5611",
      "E17-SA379"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "truthStageMeta": [
      {
        "key": "recognize",
        "label": "第一轉｜認識四項",
        "angle": 0,
        "explain": "先辨認四個教法對象；記住名詞不等於完成修行。"
      },
      {
        "key": "task",
        "label": "第二轉｜應做的事",
        "angle": 120,
        "explain": "苦要知、集要斷、滅要證、道要修；四項不是同一任務。"
      },
      {
        "key": "completed",
        "label": "第三轉｜經文所述的完成",
        "angle": 240,
        "explain": "經文敘述佛陀已完成這些任務；讀者轉到此處不等於證悟。"
      }
    ]
  },
  {
    "id": "C11-002-R9-02",
    "researchCatalogNote": {
      "title": "RS22.02 Aṇatvalakṣaṇa Sutra",
      "locator": "Robert Senior Scroll 22，text 2，r.8–30",
      "url": "https://gandhari-texts.sydney.edu.au/s/gbt/item/25",
      "aliases": [
        "https://gandhari-texts.sydney.edu.au/edition/a%E1%B9%87atvalak%E1%B9%A3a%E1%B9%87a-sutra/"
      ],
      "doi": "10.30722/JGBT.2020.001",
      "version": "Allon、Majcher、McCrabb（2020-12-21），Journal of Gandhāran Buddhist Texts",
      "support": "雪梨大學校勘出版頁提供寫本轉寫、重建及譯文的入口，並列巴利、漢譯、梵文與藏文平行線索。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "CATALOG_ONLY",
      "legacyEvidenceId": "E17B",
      "scopeReason": "本次僅重核出版頁及平行索引，未逐行核讀寫本、重建與依存關係；不增加獨立傳承或共同命題。",
      "rights": "僅自撰出版及索引摘要與連結，不重製校勘、譯文或影像。",
      "readback": "2026-12-06 出版頁及平行索引重讀；舊入口實際轉址至 item/25"
    },
    "researchOnlyNote": {
      "title": "T102《佛說五蘊皆空經》",
      "locator": "T02.499c05–27",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0102_p0499c05",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0102.xml；blob 63bc5be67b33ccce7ff72a18bba2e6341c51b17b；2026-12-06 實讀指定正文",
      "support": "義淨譯本在 T02.499c15–18 明列苦苦、壞苦、行苦，以及色即是我、我有諸色、色屬於我、我在色中四種關係的問答。與其他傳承獨立性未核定，不以另一漢譯增加獨立家族。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T02/T02n0102.xml",
      "start": "0499c05",
      "sourceBlob": "63bc5be67b33ccce7ff72a18bba2e6341c51b17b",
      "transmissionKey": "unresolved-t102",
      "scopeReason": "已核指定漢譯正文，獨立傳承及依存關係待查，不計入五本共同命題。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "aggregateNames": ["色", "受", "想", "行", "識"],
    "scopeStatus": "CORE",
    "statement": "色、受、想、行、識五類身心經驗，經文共同教導以無常、苦、變易與非我來觀察。",
    "story": "在鹿野苑的教導敘事中，佛陀問比丘：色是恆常的，還是會改變？比丘答無常。接著問：無常者是苦還是樂？弟子答苦。對無常、苦、會變易的經驗，是否適合認作我或我所有？比丘答不適合。受、想、行、識也依同一方式觀察。經文進而要求如實觀察過去、未來與現在、內與外的五類經驗，不執為我；並敘述弟子因不執著而得解脫。這是古經的修行與解脫敘事，不是現代科學對自我或來世的證明。",
    "differences": "巴利SN22.59、四分律及根有破僧事在開首描述無我且不能隨欲控制；現行SA34卻在假設有我時作「不得」，無我時作「得」，與巴利等本表面相反，保留原字，不擅改。五分律所查段直接從無常、苦、非我問答開始，沒有該控制論證，時空分類較短。巴利、雜阿含、四分、五分敘述五位比丘；根有破僧事此段向四人說法，結尾仍計六阿羅漢。巴利以非我、非我所、我非此三重語句作觀；漢譯各本有異我、相在或四重關係等表述，不能當成逐字一致。",
    "limitations": "准入限五本共同的五類、無常、苦、非我之問答、如實觀察及解脫敘事。控制論證及詳細分類留作分本對讀，不宣稱現存SA34已校正。非我不等於身體不存在、放棄自我照護或否認個人責任；虛構茶杯案只是觀察條件和記錄的示意，不驗證非我、不判定修證，也不把五蘊當成五個固定器官。",
    "witnessIds": [
      "E17-SN2259",
      "E17-SA34",
      "E17-DG-VIN",
      "E17-MAHI-VIN",
      "E17-MSV-VIN"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-004-R9-01",
    "researchSupplementLinks": {"section":"dependent-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有後續對讀線索；未完成正文及傳承審查。","links":[{"url":"https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_pratItyasamutpAdAdivibhaGganirdezasUtra.htm","access":"CATALOG_ONLY","locator":"GRETIL Vaidya 1961 p.117 起"}]},
    "scopeStatus": "CORE",
    "statement": "緣起十二支：苦聚的集起和止息有條件關係。",
    "story": "經文記載佛陀向比丘解說：無明緣行，行緣識，依次是名色、六入、觸、受、愛、取、有、生、老死，說明整體苦聚的集起。巴利分析經逐支解說後，說無明無餘離貪而止息時，行止息，乃至苦聚止息；漢譯雜阿含另有相應的止息公式。這是古經的教說敘事。",
    "differences": "SN12.2 在舍衛城，從老死逆序解釋支分；SA298 在拘留搜調牛聚落，從無明順序解釋，開首明列此有故彼有、此起故彼起。無明的知識範圍、名的組成、受及愛的分類不同：巴利受與愛各分六類，漢譯分三類；巴利名包含受、想、思、觸、作意，漢譯名為四無色陰，含識。SA296 完整列支並有老病死等；SA299 有止息簡式，並單獨記載比丘問緣起是否佛或他人所造，如來答非二者所造而是覺知演說；此問答只屬該本，不作共有故事。不可拼接成各本逐字相同。",
    "limitations": "只准入兩早期傳承共同十二支及苦聚集起止息方向。四篇見證只屬兩條傳承家族，不代表四個獨立起源；其他短長公式的年代先後尚未判定。不可由此證明輪迴、任一疾病由無明造成，或把每個環節理解成必然按時間依序發生。以下查讀圖只是抽象文本模型，非心理學實驗、修證分數或現實苦痛的療效保證。",
    "dependentPresentation": {
      "headers": [
        [
          "無明",
          "不如實知道"
        ],
        [
          "行",
          "身口意造作"
        ],
        [
          "識",
          "識知"
        ],
        [
          "名色",
          "身心範疇"
        ],
        [
          "六入",
          "六個感官及意的領域"
        ],
        [
          "觸",
          "接觸"
        ],
        [
          "受",
          "感受"
        ],
        [
          "愛",
          "渴求"
        ],
        [
          "取",
          "執取"
        ],
        [
          "有",
          "存在或生存領域"
        ],
        [
          "生",
          "眾生出生"
        ],
        [
          "老死",
          "衰老與死亡"
        ]
      ],
      "arise": "集起方向：無明緣行，乃至苦聚集。",
      "cease": "止息方向：無明滅則行滅，乃至苦聚滅。經文部分環節使用省略語。",
      "staticText": "集起：無明、行、識、名色、六入、觸、受、愛、取、有、生、老死與苦聚。止息：無明滅則行滅，乃至苦聚滅；經文有省略句，不補寫成逐字原文。以下是各本定義的自撰白話。"
    },
    "witnessIds": [
      "E17-SN122",
      "E17-SA298",
      "E33-SA296",
      "E33-SA299"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-002-R9-03",
    "researchOnlyNote": {
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "transmissionKey": "unresolved-t112",
      "sourcePath": "T/T02/T02n0112.xml",
      "sourceBlob": "71febb1c72b42fcd1ccb8e2597fe4b2a813d6254",
      "rights": "古代正文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
      "title": "《佛說八正道經》T112（安世高譯署）",
      "start": "0504c29",
      "locator": "T02.504c29–505b13",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0112_p0504c29",
      "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 71febb1c72b42fcd1ccb8e2597fe4b2a813d6254，已實讀正文。",
      "support": "本經正邪八支對照，諦見的後段另解釋禮、祠並列懸繒、燒香、散花、然燈；諦治與諦意另列三十七品經。這些是此本特有的表述，不移入共同八支；與雜阿含784／785存在平行關係，傳承獨立性與異文來源未確定，不增加 CORE 見證。",
      "scopeReason": "單譯與雜阿含平行關係及傳承依存待查；不算獨立共同見證。",
      "readback": "2026-12-06 實讀固定正文504c29–505b13，八支505a01–22、後段505a23–505b12；比對同一固定 CBETA 的 SA784 203a01–18 與 SA785 203a19–b11 指定段。"
    },
    "scopeStatus": "CORE",
    "statement": "八正道的八支是兩早期傳承共同保留的修行框架，並非八種得分。",
    "story": "早期經文將正見、正志（正思惟）、正語、正業、正命、正方便（正精進）、正念、正定列為修行的八個面向。其共同方向包含遠離貪欲、瞋恚與傷害，避免不善的言語、行為和生活方式，努力止息不善、發展善法，培養念與定。各經對這些面向有不同的具體說明；不能把一種現代練習當作全套八正道。",
    "differences": "SN45.8 的正見是四諦之知；SA784、MA189 的正見段另列施、善惡業報、此世彼世等。SA783 僅列八支，並將目的表達為斷貪瞋癡。SN45.8 正業原文 abrahmacariyā 指非梵行；SA784 作婬，MA189 作邪婬，不把出家與一般在家規範混同。SN45.8 完整列四禪，SA784 以心不亂等表達定，MA189 略說至第四禪；精進四項在 MA189 與 SN45.8 次序不同。MA189 另說學人八支、無學十支。",
    "limitations": "只准入共同八支框架與逐項可定位的交集；漢譯阿含三經保守合計一條傳承家族。不將各本定義拼成逐字相同；不由經典的業報或解脫敘事主張科學證實。下面的群組訊息情境是現代虛構演練，僅操作查證、言語與改正，不代表證得正念、禪定或其他修證。",
    "pathHeaders": [
      {
        "key": "view",
        "label": "正見",
        "gloss": "認識修行方向"
      },
      {
        "key": "intention",
        "label": "正志／正思惟",
        "gloss": "放下傷害與瞋恚"
      },
      {
        "key": "speech",
        "label": "正語",
        "gloss": "避免傷人的言語"
      },
      {
        "key": "action",
        "label": "正業",
        "gloss": "約束行為"
      },
      {
        "key": "livelihood",
        "label": "正命",
        "gloss": "以正當方式生活"
      },
      {
        "key": "effort",
        "label": "正方便／正精進",
        "gloss": "培養善、止息不善"
      },
      {
        "key": "mindfulness",
        "label": "正念",
        "gloss": "以念觀察身心"
      },
      {
        "key": "concentration",
        "label": "正定",
        "gloss": "培養心的安定"
      }
    ],
    "witnessIds": [
      "E17-SN458",
      "E17-SA783",
      "E17-SA784",
      "E17-MA189"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-003-R9-01",
    "researchOnlyNote": {
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "transmissionKey": "unresolved-ekottarika",
      "sourcePath": "T/T02/T02n0125.xml",
      "sourceBlob": "632a11230ebbcf8bb74e803dbdf900c8160f96c2",
      "rights": "古代經文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
      "title": "增壹阿含12.1",
      "start": "0568a01",
      "locator": "T02.568a01–569b12",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0125_p0568a01",
      "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2，已實讀正文。",
      "support": "四意止共同框架；開場舍衛城，身觀不列呼吸、姿勢與日常活動，另有身孔譬喻；法觀列七覺意與四禪。部派歸屬尚不確定，待查。DN22 同巴利傳承不另計，SHT11等殘片尚未取得正文。",
      "scopeReason": "部派歸屬與依存未定；不算獨立共同見證。",
      "readback": "2026-12-06 重新取得固定 blob，實讀 568a01–569b12，身觀 568a17–568b27、法觀 569a19–569b12。"
    },
    "scopeStatus": "CORE",
    "statement": "四念住共同教導觀察身、受、心、法，辨識經驗和修行條件，不只是追求放鬆。",
    "story": "兩本經把場景放在拘樓地區。佛陀向比丘解說以身、感受、心、法四方面安立念，目的是淨化、越過憂苦並走向解脫。身的觀察包括行住坐臥、日常活動、呼吸、身體構成、諸界及身體死後會敗壞。像有視力的人辨認容器裡的種子，經文以此比喻辨認身體各部分，而不是把外表當成全部。感受方面，知道樂、苦、不苦不樂；心方面，知道有欲、瞋、癡或沒有這些狀態；法方面，觀察五蓋、六處與繫縛、七覺支等是否生起以及止息或培育。經文以修習四念住通往解脫作結，不能把它縮減成短暫放鬆或自我感覺良好。",
    "differences": "MN10 明列身、受、心、法內外及生滅等重複公式，呼吸先於姿勢；MA98 先列姿勢，身觀另有善念對治、心治心、四禪譬喻、光明想、受觀相，四界與空、識共列六界；巴利身體構成用兩端開口的袋子與多種穀物，漢譯用容器與種子。巴利法觀順序是五蓋、五取蘊、六處、七覺支、四諦；MA98 是六處、五蓋、七覺支，未在該節列五取蘊及四諦。MA98 感受另明列身、心、食、無食、欲、無欲。兩本都敘述修習可望證究竟智或不還，但期限表述不同（MA98另有朝暮昇進）；不把它寫為當代療效或期限承諾。",
    "limitations": "本節只准入MN10／MA98具體交集；增壹阿含12.1正文已讀但部派歸屬不確定，不額外計家族。死屍與不淨觀保留為古代經文內容，非厭惡身體或停止照護的建議；不要求讀者實地觀屍。四界、六界屬古代觀察框架，不是現代物理學。虛構自修室只是辨識與留存記錄的示意；不測量讀者的心、不判定五蓋已永斷、不承諾修證。",
    "witnessIds": [
      "E17-MN10",
      "E17-MA98"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "mindfulnessRows": [
      {
        "key": "body",
        "label": "身｜身體活動與構成",
        "common": "兩本皆觀察姿勢、日常活動、呼吸、身體構成、諸界與身後敗壞。古代不淨觀不等於否定身體照護。"
      },
      {
        "key": "feeling",
        "label": "受（覺）｜感受",
        "common": "辨識樂、苦與不苦不樂，不要求把苦感變成樂感。"
      },
      {
        "key": "mind",
        "label": "心｜心的狀態",
        "common": "辨識有欲、瞋、癡或無此狀態，以及定、不定、解脫、不解脫等。當下辨識不等於永久斷除。"
      },
      {
        "key": "dhamma",
        "label": "法｜修行中的條件",
        "common": "兩本共有五蓋、六處與結縛、七覺支；觀察生起、止息或培育，不是把任何外界物品叫作法念住。"
      }
    ]
  },
  {
    "id": "C11-003-R9-02",
    "scopeStatus": "CORE",
    "statement": "兩種早期傳承明列四禪公式；巴利MN39與漢譯MA98另共同保存四個相應譬喻，但編排與術語不同。",
    "story": "巴利MN39、DN33、SN45.8與漢譯DA9明列四禪公式。巴利公式描述遠離欲與不善法；初禪有尋伺與離生喜樂；第二禪尋伺止息、心統一，有定生喜樂；第三禪離喜、住捨與念，身受樂；第四禪離苦樂、先前憂喜已止息，不苦不樂、捨念清淨。另有四個相應的生活譬喻：浴師拌濕澡豆、池底泉水遍滿全池、水中蓮花自根至花浸潤、衣物覆蓋全身。MN39把它們配於初至四禪；MA98置於身念處，描述離生喜樂、定生喜樂、無喜生樂及清淨心遍滿，未明列初至四禪或尋伺。圖示只說明遍滿，不是禪定生理機制。",
    "differences": "MN39:15–18 把四譬喻逐一與初至四禪的公式相連，第一譬喻還說浴粉團不滴水；第二特別說無外來水與降雨；第四為白布連頭覆身。MA98 T01.582c20–583a21 把相應四個譬喻放在身念處內，用離生喜樂、定生喜樂、無喜生樂、清淨心遍滿的描述，第四為七肘或八肘衣從頭至足，未明記白色。DN33／DA9 直接明列四禪，SN45.8另把四禪列作正定；漢譯DA9第三禪作捨、念、進，與巴利 sati/sampajañña 等譯語不完全一致。",
    "limitations": "四禪公式與四個譬喻分別核定共同性：公式依巴利與DA9，譬喻依MN39與MA98。不得用MA98證明四禪名目、尋伺或固定配對。MN39、DN33、SN45.8同屬巴利，不重算家族；中阿含與長阿含不表示各自全然獨立。譬喻是古代教學文學，不是操作指令或腦科學模型；圖形覆蓋程度不測量禪定，不以點擊、時間或感受給修證評級。",
    "witnessIds": [
      "E17-MN39-JHANA",
      "E17-MA98-JHANA",
      "E17-DN33-JHANA",
      "E17-DA9-JHANA",
      "E17-SN458-JHANA"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "jhanaRows": [
      {
        "key": "bath",
        "label": "澡豆拌水",
        "formula": "MN39（巴利）初禪：離欲與不善，有尋伺、離生喜樂。",
        "common": "浴師把水與浴粉拌勻，使內外遍滿濕潤。"
      },
      {
        "key": "spring",
        "label": "池底山泉",
        "formula": "MN39（巴利）第二禪：尋伺止息，心統一，定生喜樂。",
        "common": "清水由底部湧出而遍滿，不靠四方流入。"
      },
      {
        "key": "lotus",
        "label": "水中蓮花",
        "formula": "MN39（巴利）第三禪：離喜，住捨與念，身受樂。",
        "common": "蓮花在水中長成，自根至花受水浸潤。"
      },
      {
        "key": "cloth",
        "label": "衣物覆身",
        "formula": "MN39（巴利）第四禪：離苦樂，不苦不樂，捨念清淨。",
        "common": "衣物覆身。圖採MN39白布；MA98記衣長與從頭至足，未指定白色。"
      }
    ]
  },
  {
    "id": "C11-015-R9-01",
    "scopeStatus": "CORE",
    "statement": "安居後的自恣：主動請僧團指出所見、所聞或所疑的問題。",
    "story": "雨季安居結束後，早期六個律藏傳承都保存比丘尼應向僧團請求見、聞、疑三事的相關規範。這不是宣告自己一定沒有過錯，而是向共同修行者開放檢視。所查四分律及摩訶僧祇律更保存請對方出於憐愍指出問題、若知見過失則依法處理的作法；這些具體說法分列於各本。五分律及根本說一切有部尼律的制戒故事回指已存在的規範；所查其他傳本有各自不同的故事。",
    "differences": "巴利、十誦及根本說一切有部指定戒條明列二部僧；四分、五分指定戒條著重向比丘僧請求三事；摩訶僧祇律指定第八敬法段明列二眾及代表作法，不是相同的獨立波逸提條。四分律的代表、同行、十四／十五日、遣信與危難例外，摩訶僧祇律的翌日、十六／十七日及越敬法，不能合成一套共同日期與罪責。",
    "limitations": "只准入安居後邀請見聞疑的共同制度；不宣稱創立故事、規範日期、罪級或全部例外皆共有。見聞疑是原典所列的請舉事項，不等於現代事實認定或每一項都已證明過失；下方圖書室是明示虛構的查證練習，不是自恣儀式或當代律學裁決。未讀完根有回指釋罪、僧祇獨立相應戒條及梵藏平行本。",
    "witnessIds": [
      "E50-PALI",
      "E50-DHARM",
      "E50-MAHI",
      "E50-SARVA",
      "E50-MAHA",
      "E50-MULA"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C20-003-R9-01",
    "dialogueHeaders": [
      {
        "key": "monks",
        "label": "比丘",
        "question": "有沒有一位比丘已漏盡解脫？"
      },
      {
        "key": "nuns",
        "label": "比丘尼",
        "question": "比丘先放一旁；有沒有一位比丘尼也達到解脫？"
      },
      {
        "key": "laymen-celibate",
        "label": "在家修梵行的男性",
        "question": "有沒有在家但修梵行的男性弟子也有所成就？"
      },
      {
        "key": "laywomen-celibate",
        "label": "在家修梵行的女性",
        "question": "那麼在家修梵行的女性弟子呢？"
      },
      {
        "key": "laymen-house",
        "label": "有家庭欲樂的男性",
        "question": "仍在家庭生活、享有欲樂的男弟子，也有人越過疑惑嗎？"
      },
      {
        "key": "laywomen-house",
        "label": "有家庭欲樂的女性",
        "question": "仍在家庭生活、享有欲樂的女弟子呢？"
      }
    ],
    "researchOnlyNote": {
      "title": "《別譯雜阿含經》第198經",
      "locator": "T02 no.100 446a11–447b08",
      "url": "https://cbetaonline.dila.edu.tw/zh/T02n0100_p0446a11",
      "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0100.xml；blob f15b55f502b2f7ffe6495e49552349a0e2c6eb85，2026-12-03 全篇實讀",
      "support": "446a24–b05 善不善與漏盡；446b06–c09 六類問答，出家男女均有漏盡者；居家享欲的男女均說斷三結、入流，異於SA964男性一來說。446c10–20 男女長幼等趣向涅槃及大雨注海；446c21–447b08 出家、修定慧、解脫及轉達。所查正文與SA964部分近似；傳承歸屬、編輯與依存關係尚未確認，僅列PENDING，不能把另一個漢譯直接當第三個獨立部派。",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "access": "PRIMARY_CHECKED",
      "sourceKind": "SUTTA",
      "sourcePath": "T/T02/T02n0100.xml",
      "start": "0446a11",
      "sourceBlob": "f15b55f502b2f7ffe6495e49552349a0e2c6eb85",
      "transmissionKey": "UNRESOLVED",
      "scopeReason": "與SA964部分近似；部派歸屬、編輯與依存關係尚未確認。",
      "rights": "古代正文定位及自撰中文摘要；保留原電子版本入口，不重製XML。",
      "readback": "2026-12-06 指定正文重新核讀"
    },
    "scopeStatus": "CORE",
    "statement": "婆蹉的六次追問：出家與在家男女都有朝向解脫的修行道路。",
    "story": "在王舍城，遊行者婆蹉問佛陀什麼是善與不善。佛陀先說貪、瞋、癡及其對治，再列十種善、不善行為，並說煩惱與有漏的止息。婆蹉沒有停在老師的名聲，而問有沒有實際達成教法的弟子：比丘呢？比丘尼呢？在家而修梵行的男女呢？仍生活在家庭及欲樂中的男女呢？經中佛陀逐一肯定各群體中有許多成就者：出家的男女都有人漏盡解脫；在家修梵行的男女有人斷五下分結而不還；享有家庭欲樂的男女也有人越過疑惑。婆蹉認為教法不只要導師自己成就，這些不同弟子也能成就才算具足。他用水流匯向同一方向作譬喻，說在家、出家眾趣向涅槃。接著他自己請求出家。經中一般規範是其他教派出家者須經四個月，但保留因人而異；婆蹉獲准出家，半個月後再向佛陀求法，受教修習止與觀。最後經文記述他獨處精進、證得解脫，請前往見佛的比丘代為轉達。這是古代共同經典的敘事。",
    "differences": "巴利先問出家男女，再依性別分問在家修梵行及享欲樂者；雜阿含先問修梵行的在家男女，後問享欲樂的男女。巴利在兩類在家享欲者的答覆均說越疑、不再依賴他人，未指定該段男女各自的果位；雜阿含在男性答覆寫一來（斯陀含），女性寫入流（須陀洹），不能把這當作性別能力的最高限制。巴利是恆河向海，漢譯是大雨水流而下；兩本開場細節、數量措辭、婆蹉表示願等待的時長不同，修行所列神通等細節亦有差別。",
    "limitations": "限定共同對話、貪瞋癡的善不善、不同弟子成就、譬喻及婆蹉自身求道脈絡。出家男女漏盡及不還等是經典的解脫教說與敘事，不是現代人口統計、臨床實驗或證明來世與神通；不由此推論僧團所有制度完全平等，不把不同在家果位當成性別門檻。另一本《別譯雜阿含》198正文已讀，部派歸屬和獨立性未確認，單列PENDING；AN8.51同巴利家族且屬另一創立敘事，不作本對話第三見證。",
    "witnessIds": [
      "E64-MN73",
      "E64-SA964"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-014-R9-01",
    "scopeStatus": "CORE",
    "statement": "比丘尼安居：選擇住處時，必須考慮與比丘僧的聯繫。",
    "story": "雨季集中居住修行時，如果住得太遠，以致無法接受教誡或諮詢，遇到疑問便缺乏處理途徑。巴利律及四分律記載尼眾在無比丘處安居，教誡無法進行；五分律記載受戒、衣物與戒律疑問無人可問。十誦律另有修闍多離開有比丘的住處安居之故事；根本說一切有部尼律記載吐羅難陀接受長者邀請，不顧其他尼眾提醒。摩訶僧祇律則保存如何先安排比丘、維持聯繫及遇道路危難的程序。這些故事與具體程序應分本閱讀，共同規範並非單一制戒因緣。",
    "differences": "巴利律以能否前往教誡或共住解釋無比丘處，並列安居後比丘離去等不犯。四分律有疑無可諮問的敘事及多種危難例外；五分律明列依比丘眾、無教誡另有罪級。十誦律的修闍多故事及隨離隨得罪、僧祇律三由延內通結界與道路危難應對、根有尼律回指釋罪相，均不得合為一套共同規則。",
    "limitations": "僅准入比丘尼安居時須考慮比丘僧可及性的共同規範，不將六本故事、距離、罪級、例外或性別制度適用範圍宣稱相同。不判定制定年代、現行律學效力或現代性別權利。尚未完整核對僧祇獨立相應戒條、根有回指釋罪及梵藏異本。下方為虛構社區共學路線模型，不是安居羯磨、教誡或罪責判定。",
    "witnessIds": [
      "E49-PALI",
      "E49-DHARM",
      "E49-MAHI",
      "E49-SARVA",
      "E49-MAHA",
      "E49-MULA"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-016-R9-01",
    "scopeStatus": "CORE",
    "statement": "半月教誡：定期提出請求，與實際接受教誡不是同一件事。",
    "story": "古代尼眾與比丘僧有定期聯繫與求教誡的規範。巴利律記尼眾沒有詢問布薩、也沒有求教誡；五分律記尼眾因無人教誡而不能學戒。四分律記所有尼眾一起求教造成紛亂，因而另設代表；根本說一切有部尼律記吐羅難陀自認通曉三藏、不必再求人教授。十誦律分開記述不求教誡與無病不往受教誡，摩訶僧祇律則另記若無教誡師時如何傳達勸勉。這些不是六本完全相同的制戒故事。",
    "differences": "共同的是半月向比丘僧求教誡相關制度；巴利及僧祇所讀段把布薩詢問與教誡聯繫在一起，四分及十誦另分求與受的戒條，五分所讀段著重乞教誡師，根有第126學處求教授、第127學處作長淨分開。代表、日期、無師、病與危難等規定應分本；不得把所有例外移入每一部律。",
    "limitations": "只准入可核的定期求教誡共同規範，個別程序與故事作異文。尚未讀完僧祇獨立相應罪條、根有回指釋罪、其他梵藏見證。此處的現代虛構共學聯絡模型不執行古代教誡、羯磨，不判斷罪責、現代性別權利或律學效力。",
    "witnessIds": [
      "E51-PALI",
      "E51-DHARM",
      "E51-MAHI",
      "E51-SARVA",
      "E51-MAHA",
      "E51-MULA"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C11-017-R9-01",
    "scopeStatus": "CORE",
    "statement": "學戒與授具：時間經過不等於完成學習，完成學習也不等於已授具。",
    "story": "古代律典記載，準備成為比丘尼的人需先學習規範。巴利律說，有人尚未學滿二年就被授具，以致不知何者允許、何者不允許；另一條記學滿但未獲僧團許可便被授具，其他尼眾仍把她們當作學戒者，她們卻說自己已是比丘尼。五分律也記未實學或未學滿者受具而不能學戒；根本說一切有部尼律記吐羅難陀告訴尚未學完的人先受近圓、之後自然學滿，又另有學滿而被延拒的故事。不同律本共有先學後授的規範，故事細節並不完全相同。",
    "differences": "六傳承指定段皆見二年學戒相關規定，但巴利六法、四分六法的違犯處理、十誦六法、大眾部十八事及根有六法六隨法並非同一清單。巴利、五分、十誦、僧祇等另記許可或羯磨的不同條件；根有與五分另制延拒學滿者的規範。不得把某本的學法、年齡、罪責或程序套給其他本。",
    "limitations": "只准入指定律文共同的先學戒再授具制度。二年、實際學法、程序及罪責分本呈現；不裁定最初形成日期、當代受戒效力或女性修證能力。根有釋罪回指、其他傳本仍待查。下方志工培訓模型純屬現代虛構，不是僧團儀式或授具資格判定。",
    "witnessIds": [
      "E52-PALI",
      "E52-DHARM",
      "E52-MAHI",
      "E52-SARVA",
      "E52-MAHA",
      "E52-MULA"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C15-001-R9-01",
    "researchSupplementLinks": {"section":"china-adaptation","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"索引不是原典，未取得梵文殘片。","links":[{"url":"https://www.dhammatalks.net/suttacentral/sc2016/sc/dn31.html","access":"CATALOG_ONLY","locator":"SuttaCentral 2016 DN31 平行索引"}]},
    "researchOnlyNotes": [
      {
        "title": "《尸迦羅越六方禮經》T16",
        "locator": "T01.251b01–251c17",
        "version": "CBETA xml-p5 T/T01/T01n0016.xml；blob 7f79a24365b00ee151149fd1648bf040a8512cf4；2026-12-06 重讀指定段。",
        "url": "https://cbetaonline.dila.edu.tw/zh/T01n0016_p0251b01",
        "aliases": [
          "https://cbetaonline.dila.edu.tw/zh/T0016"
        ],
        "support": "依東南西北、地、天列六方；北方親友列五項，僕役段明列不得妄撾捶及不得奪私財；末方修行者以六項教導凡民，並要求教導者自己實踐。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "sourcePath": "T/T01/T01n0016.xml",
        "start": "0251b01",
        "sourceBlob": "7f79a24365b00ee151149fd1648bf040a8512cf4",
        "transmissionKey": "unresolved-t16",
        "scopeReason": "古譯傳承歸屬及依存關係未確認，不新增獨立見證。",
        "rights": "古代正文用語及自撰中文摘要；不重製電子校本全文。",
        "readback": "2026-12-06 直接重讀固定 blob 的 T01.251b01–251c17。"
      },
      {
        "title": "《善生子經》T17",
        "locator": "T01.254a09–254c06",
        "version": "CBETA xml-p5 T/T01/T01n0017.xml；blob c8cab798d7d89c43f30d03df919d0557c403a29f；2026-12-06 重讀指定段。",
        "url": "https://cbetaonline.dila.edu.tw/zh/T01n0017_p0254a09",
        "aliases": [
          "https://cbetaonline.dila.edu.tw/zh/T0017"
        ],
        "support": "六對關係各分雙方責任，妻對夫列十四事、奴客執事對長子十事、沙門梵志回應施主五事；仍保留古代家戶及主僕制度的語境，不轉為現代義務。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "sourcePath": "T/T01/T01n0017.xml",
        "start": "0254a09",
        "sourceBlob": "c8cab798d7d89c43f30d03df919d0557c403a29f",
        "transmissionKey": "unresolved-t17",
        "scopeReason": "古譯傳承歸屬及依存關係未確認，不新增獨立見證。",
        "rights": "古代正文用語及自撰中文摘要；不重製電子校本全文。",
        "readback": "2026-12-06 直接重讀固定 blob 的 T01.254a09–254c06。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "善生禮六方：三條早期傳承把禮敬方向轉成親子、師生、夫妻、親友、主僕及在家與修行者的雙向責任。",
    "story": "清晨，善生依父親臨終囑咐，沐浴後向六方合掌。佛陀在入城乞食時見到他，詢問為何如此行禮。善生說不願違背父親遺言，佛陀便解說另一種禮六方的方式：先遠離傷害人的行為，辨別有害與有益的交往，再把六方看成身邊實際的人際關係。兒女照顧父母，父母也有照顧與教導兒女的責任；學生尊重並學習，老師也應教導；夫妻、朋友、主僕、施主與修行者各有相對責任。三本所列責任和方向不完全一樣。",
    "differences": "巴利DN31與法藏部長阿含16將親友列北方、主僕列下方；中阿含135對調北方與下方。妻子對丈夫的條目分別五項、五項、十三項；主僕雙方分別五／五、五／五、五／九；修行者回應施主分別六、六、五項。父母養育、繼承、婚娶、技藝、勸善等細節各本有增省，不能合併成一張聲稱三本逐條一致的清單。別譯T16與T17本次亦實讀六方指定段，傳承獨立性尚未確定，另列待查。",
    "limitations": "CORE只限三傳承共有的六類關係、雙向責任、善生依父遺教禮方及佛陀重新解說的敘事。各本方向、責任細目與果報語句分本呈現；古代家父長制、婚娶安排、奴婢制度不等於現代應奉行的社會制度或勞動法。互動是現代虛構情境，不要求服從不當命令、不以照護換取回報、不判定福報，也不保證家庭安全、財富或生天。梵文殘片未取得，不宣稱窮盡。",
    "witnessIds": [
      "E22-DN31",
      "E22-DA16",
      "E22-MA135"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "sixDirectionRows": [
      {
        "key": "parent",
        "label": "親子",
        "roles": [
          "兒女",
          "父母"
        ],
        "common": "子女供給父母所需，父母也照顧子女；不把各本的婚娶、家業或財物安排合併為共同命令。"
      },
      {
        "key": "teacher",
        "label": "師生",
        "roles": [
          "學生",
          "老師"
        ],
        "common": "學生敬事學習，老師也有教導的責任；各本對技藝、所聞與師友介紹的細目不同。"
      },
      {
        "key": "spouse",
        "label": "伴侶",
        "roles": [
          "經文中的丈夫",
          "經文中的妻子"
        ],
        "common": "丈夫愛敬妻子，妻子也有相對責任；三本保存的古代角色分工不同，不是現代婚姻義務清單。"
      },
      {
        "key": "friend",
        "label": "親友",
        "roles": [
          "我",
          "親友"
        ],
        "common": "親友互相愛護、不欺騙、提供物資，遇到困難時給予協助；具體援助條目各本有增省。"
      },
      {
        "key": "worker",
        "label": "工作關係",
        "roles": [
          "現代雇主（古經主人）",
          "現代工作者（古經僕役）"
        ],
        "common": "古代主人依僕役能力安排工作、供食、照顧患病者，僕役相對承擔工作；三本均談休息，未共同明列完全相同的報酬條款。"
      },
      {
        "key": "practitioner",
        "label": "施主與修行者",
        "roles": [
          "施主",
          "修行者"
        ],
        "common": "在家施主接待並供給物資，沙門婆羅門以教導回應；各本教導條目及天路敘述並不完全相同。"
      }
    ]
  },
  {
    "id": "C15-002-R9-01",
    "researchSupplementLinks": {"section":"food-vinaya","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"同巴利傳承補充與尚未取得殘片的索引，不混入共同故事。","links":[{"url":"https://suttacentral.net/mn55/pli/ms","access":"PRIMARY_CHECKED","locator":"MN55:1.1–5.6、12.1–12.9; blob 56268c9d428c4a3674d06b68305493891559db15","title":"MN55《耆婆經》巴利正文","displayLocator":"MN55:1.1–5.6、12.1–12.9","support":"耆婆詢問傳聞，佛陀否認明知食用特為己所殺之肉，說見、聞、疑三種不可食情況；另述為如來或其弟子殺生時，令取、繫頸帶來受苦、令殺、被殺受苦、供不適宜之食等五項不善因緣。是巴利同傳承補充，不混入師子將軍故事。","sourceBlob":"56268c9d428c4a3674d06b68305493891559db15"},{"url":"https://www.dhammatalks.net/suttacentral/sc2016/sc/mn55.html","access":"CATALOG_ONLY","locator":"MN55 平行索引：SHT Sutta 76（SHT 1525V1–R1）；未取得正文"}],"version":"SuttaCentral bilara-data published，MN55 巴利正文 blob 56268c9d428c4a3674d06b68305493891559db15","rights":"古代原典定位與自撰中文摘要；不重刊電子檔。"},
    "scopeStatus": "CORE",
    "statement": "受食的三個判準：不是只看碗裡有什麼，而要查明是否為受食者特意殺生。",
    "story": "私呵（師子）將軍邀請佛陀及比丘僧用餐。有人在街上指稱他為沙門瞿曇殺了牲畜，說佛陀明知如此仍吃下去。消息傳到將軍耳中，他否認故意殺生，供餐後佛陀向比丘制定受食規範。巴利律和《四分律》都保存這個邀請、傳聞、否認與制戒的故事骨架；《十誦律》另保存師子供肉引起議論的制戒敘事。共同規範是：見到、聽聞或有理由懷疑肉是特為自己而殺，不應食用；未見、未聞、未疑才符合這三項受食條件。",
    "differences": "巴利律 Kd6 另記將軍令人尋找現成肉，明知故食為突吉羅；《四分律》列可信轉述、供食者習性與家中跡象等疑因，並另禁大祀處肉；《十誦律》也列可信人、當地來源與主人行為等疑因，另禁某些祭祀肉。巴利 MN55 是耆婆詢問的另一敘事（同一巴利傳承），並列為如來或弟子殺生的五項不善因緣，不當作第二個部派或將其逐句套入師子故事。",
    "limitations": "CORE限三早期律傳承共有的受食條件與巴利律／四分律共有的師子將軍故事骨架。未見、未聞、未疑不等於證明供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。這是古代出家受食規範，不是現代消費倫理、營養建議、對全部佛教徒的飲食命令，也不保證福報。個人選擇素食可與此並存；不以此裁判宗派。未確認其他部派完整相應段落，不宣稱窮盡。",
    "witnessIds": [
      "E23-KD6",
      "E23-T1428",
      "E23-T1435"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "foodCriteria": {
      "negative": "若見、聞或有理由懷疑肉是特為自己而殺，不應食用。",
      "positive": "未見、未聞、未疑特為自己殺生，只表示通過這三項受食條件",
      "limit": "不證明整個供應鏈無殺生；其他禁食種類、戒律與例外須分別核對。"
    }
  },
  {
    "id": "C13-004-R9-01",
    "senseReadingGroups": [
      {
        "key": "question",
        "label": "誰在問？"
      },
      {
        "key": "eye",
        "label": "眼與所見"
      },
      {
        "key": "feeling",
        "label": "感受不是不存在"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "「世間空」不是什麼都不存在：兩個早期經藏傳承以六種感官及其經驗說明其中不應執取我與我所。",
    "story": "有人問佛陀：「大家說世間空，到底什麼叫空？」佛陀沒有叫他否定眼前世界，而是引導他看眼、所見的色、眼識、眼觸與依接觸而起的感受。其他感官乃至意識活動也依相應方式觀察。苦、樂、不苦不樂的感受仍是經文正在討論的經驗；兩本共同指向其中沒有可執為我所有的恆常主宰，不是說這些經驗從未出現。",
    "differences": "SN35.85:1.1–9 為阿難問，以我或我所空表述；電子巴利本於眼觸後保留 …pe… 略文，末明列依意觸生的三類受。SA232 為三彌離提問，明列眼、色、眼識、眼觸及三類受，另有常、恒、不變易法空及此性自爾；耳鼻舌身意以亦復如是總括。不把任何一方的字句補成另一方的逐字正文。",
    "limitations": "共同命題只限指定經文的六處及經驗之空、我所空語境，不將空解成物質不存在、無須照顧自己或他人，亦不證成全部後世空論。下面的感官條件桌是明示虛構的簡化觀察模型，不是神經科學、哲學證明、實際禪修成就或醫療建議。",
    "witnessIds": [
      "E77-SN35.85",
      "E77-SA232"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C13-004-R9-02",
    "researchSupplementLinks": {"section":"sense-middle-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有校本摘要；未親校殘片與校勘記，梵漢依存未定，鏡像非新增傳承。","links":[{"url":"https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_nidAnasaMyukta.htm","access":"PRIMARY_CHECKED","locator":"NidSa 19.1–19.10；Tripāṭhī 1962 電子校本；GRETIL 2020-07-31","title":"梵文《因緣相應》第19經 Kātyāyanaḥ","displayLocator":"NidSa 19.1–19.10","support":"19.1–4：Nādikā，Sandhākātyāyana 問正見。19.5a–b：不執有無及自我，辨苦生滅；19.7：觀世間集滅；19.8–9：離二邊而說條件式，緣起長段以省略語指回前文；19.10：經文敘述聽法後心解脫。順序近漢譯，巴利本把集滅段前置且無此結尾。未校殘片影像或校勘記，不增計獨立部派。","sourceEdition":"C. Tripāṭhī 1962，Seishi Karashima 電子轉錄，GRETIL TEI 2020-07-31"},{"url":"https://dhammatalks.net/suttacentral/sc2016/sc/skt/sf168.html","access":"CATALOG_ONLY","locator":"SF168 舊版同校本鏡像；本輪未能取回，不作新增獨立見證"},{"url":"https://www.dhammatalks.net/suttacentral/sc2016/sc/sn35.85.html","access":"CATALOG_ONLY","locator":"SN35.85 平行索引"},{"url":"https://dhammatalks.net/suttacentral/sc2016/sc/sn12.15.html","access":"CATALOG_ONLY","locator":"SN12.15 平行索引"}],"version":"C. Tripāṭhī 1962，Seishi Karashima 電子轉錄，GRETIL TEI 2020-07-31","rights":"GRETIL，CC BY-NC-SA 4.0；此處只列原典定位與自撰中文摘要。"},
    "senseReadingGroups": [
      {
        "key": "view",
        "label": "正見與固著"
      },
      {
        "key": "middle",
        "label": "離二邊，不是各取一半"
      },
      {
        "key": "ending",
        "label": "敘事結尾"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "迦旃延問正見：不固守一切有或一切無，觀察苦如何依條件生起與止息。",
    "story": "迦旃延向佛陀請教，怎樣才算正見？佛陀指出人往往依附於有、無兩端，又受執取與固著所束縛。不再取著，不立為我的自體，對苦的生起與苦的止息如實理解，不依他人斷言。看見世間生起，就不執世間無；看見世間止息，就不執世間有。經文把離開兩邊的說法接到以無明為條件的苦聚生起、以及無明止息的苦聚止息；並非把兩個絕對主張各取一半。",
    "differences": "SN12.15:1.1–3.9 記地點舍衛城，先談世間集滅，再談執取與正見，明列一切有、一切無兩端；緣起鏈中有 …pe… 略文。SA301 地點那梨聚落待賓舍，先談取著與正見，後談集滅，明列此有故彼有、此起故彼起，亦用乃至略述緣起，末記迦旃延漏盡解脫成阿羅漢，巴利此經無該結語。梵文 NidSa 19.1–10 的順序、處所與解脫結尾近漢本，另列校本見證但不推定第三個獨立部派。",
    "limitations": "共同內容是兩傳承明載的正見、離有無二邊、苦的緣起與止息；不聲稱全部形上學問題已被回答、古代對話逐字可證或修行效果已經科學實驗證實。簡化模型只演示條件改變、出現與消失的區別，不把開關直接等同十二支緣起，也不宣稱能控制所有感受。",
    "witnessIds": [
      "E78-SN12.15",
      "E78-SA301"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C10-003-R9-01",
    "researchSupplementLinks": {"section":"council-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有未核平行律線索；索引非正文。","links":[{"url":"https://mail.dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd21.html","access":"CATALOG_ONLY","locator":"Kd21 平行律索引"},{"url":"https://dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd.html","access":"CATALOG_ONLY","locator":"Kd22 與犍度總索引"}]},
    "councilDesk": {
      "title": "五百結集：一位沒參加的長老",
      "question": "編一份會議紀錄：富樓那究竟對共同誦集保留了什麼？",
      "shared": "所取傳本均記王舍城共同誦集經律，迦葉問優波離、阿難；富樓那後來到場，保留自己的意見。",
      "different": "富樓那的異議有無具體條目及數量，三本不同；不能從漢本數字補進巴利本。",
      "limit": "這些是律藏記載，不是同時代的逐字會議錄。"
    },
    "scopeStatus": "CORE",
    "statement": "五百結集的早期律藏記載：共同誦出經律，不等於所有異議消失或現存藏經當時已全部定稿。",
    "story": "佛陀去世後，眾人哀慟。有人反而慶幸：從前老師常說這樣能做、那樣不能做，現在可以隨自己心意行事。大迦葉憂慮教法與戒律失去傳承，提議召集熟悉經律的比丘。眾人推薦常隨佛陀、多聞的阿難；律藏敘事又記阿難在會前精勤修行，身體欲躺下而頭未至枕時漏盡。眾人在王舍城聚集，迦葉問優波離戒條何處制定、因何人何事制定，再問阿難諸經在何處說等。阿難轉述佛陀曾允許僧眾廢除小小戒，但未問哪些戒屬小小戒，眾中有不同理解；迦葉主張保留已制定的戒，不另制定。富樓那在南方，後來到場，並未完全接受共同誦集的結果。巴利本記他仍保存親自從佛聽受的內容；兩部漢律另記他要求重述，並對食物相關規定提出異議。",
    "differences": "Kd21:1.1.22–34 稱放言者為晚年出家的Subhadda；兩部漢律稱跋難陀。巴利本在會前選入阿難，四分律亦經勸請選入，五分律至其漏盡後才允入。巴利本以五部經、兩分別作總述；四分律列四阿含、雜藏、律藏及另列一藏，五分律記四阿含及雜藏合為修多羅藏、兩部律合為律藏。後者是各傳本記載的編排，不將被排除文類納為本館教法。富樓那：巴利Kd21:1.11.1–7未列異議條目或數量；四分律T22.968c04–16記八事，五分律T22.191c19–192a05原文稱七條，二漢本的列舉與說法並不全同。阿難受責、細節次序與人物亦有增省。",
    "limitations": "CORE只限三條古代律傳承共同記載的誦集、問答分工、小小戒未明、保留戒律的決議，以及富樓那保留意見。這是現存早期律藏的敘事，不是三份同時代會議錄或獨立目擊，不能證明人數、發言逐字、神異／證果記載為歷史事實，亦不能據此倒推後世全部藏經在同一會議已定稿。其餘律傳承與梵藏異本尚待逐段核對；不從異文判定某宗派全真或全假。",
    "witnessIds": [
      "E56-KD21",
      "E56-T1428-FIRST",
      "E56-T1421-FIRST"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C10-003-R9-02",
    "councilDesk": {
      "title": "七百結集：十事如何核對",
      "question": "同樣有十項爭議，第一項和審查過程一定相同嗎？",
      "shared": "所取傳本均記毘舍離十事、耶舍拒收金銀，離婆多問一切去長老，逐事檢查並結為七百集法。",
      "different": "三本的首項及部分用語不同。共同爭議不代表每個項目、次序或制戒緣由逐字一致。",
      "limit": "這些文字不能獨立證明精確年代、參與人數或根本分裂的歷史原因。"
    },
    "scopeStatus": "CORE",
    "statement": "七百結集的早期律藏記載：面對十項有爭議的做法，包括受取金銀，逐項回到戒律核查。",
    "story": "律藏記載，佛陀入滅後約百年，毘舍離一群比丘宣稱十種做法可以接受，其中有收受金銀。布薩等時機，供養者給出金錢，僧眾分配。耶舍不肯接受自己的那份，說受取金銀不合釋子規範，遂引起爭論。他並向在家供養者解釋。不同地區的比丘和長老聚集，爭議繁多，推舉兩方人員核查。離婆多向一切去長老提問，把有爭議的做法、戒律依據、是否許可逐項檢視；三本均記十事判為不合規範，並以七百人結集作結。這不是以供養金額、誰人多或何人聲望決定戒律內容。",
    "differences": "Kd22:1.1.2及2.8.7–16以角器存鹽為第一項；四分律T22.968c20–23、971b22–29以兩指抄食先列，存鹽排在後面；五分律T22.192a27–b03、193c29–194a05先列鹽薑合共宿，非巴利本完全相同措辭。五分律還有復坐食等不同列項，並記習俗有可習、不可習的區別，不將三本強拼為十個逐字對應的現代規則。巴利與五分記兩方各四人的程序；四分同樣記兩方提出四位平當人，另提堪任勸化者。三本均有逐事放籌的記載，場所、逐項問答詳略和程序細節不同。",
    "limitations": "CORE限三本共同的毘舍離十事爭議、耶舍拒收金銀、依律逐項核查及七百結集敘事骨架。佛滅百年與七百人為傳本文字，不等於獨立斷代、精確人口記錄或根本分裂原因已證實。互動是今日整理不同古代記載的虛構編輯桌，不作現代財務、寺院制度或個案律學裁決；金錢規範的適用範圍仍須讀具體戒條。其餘律傳承、古寫本與歷史旁證仍待核。",
    "witnessIds": [
      "E56-KD22",
      "E56-T1428-SECOND",
      "E56-T1421-SECOND"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C13-005-R9-01",
    "patienceSimiles": [
      {
        "key": "earth",
        "label": "大地",
        "body": "挖地、拋土，不能使廣大土地不再是地。"
      },
      {
        "key": "space",
        "label": "虛空",
        "body": "想用顏料在空中留下畫，無從留下原先設想的畫面。"
      },
      {
        "key": "river",
        "label": "恆河",
        "body": "拿草炬想燒熱寬廣河流，不能如願。"
      },
      {
        "key": "bag",
        "label": "柔軟皮囊",
        "body": "柔軟處理過的皮囊受擾，不發出原先的聲響；兩本器具與細節有異。"
      },
      {
        "key": "saw",
        "label": "鋸喻",
        "body": "經文以受到極端傷害時不瞋與修慈為教誡，不是要求留在危險中。"
      }
    ],
    "scopeStatus": "CORE",
    "statement": "鋸喻與鞞陀提的故事：兩條早期經藏傳承以受批評時的反應、五種言語情境及譬喻，教導不以瞋恨和惡語回報。",
    "story": "佛陀住在舍衛城時，牟犁破群那比丘與比丘尼過度親近；有人批評其中一方，另一方便發怒爭執。佛陀問破群那情形是否屬實，又問他是否因信心出家，勸他離開在家式的執著。兩本接著回顧僧眾曾接受一坐食教導，以善駕馬車和照料娑羅樹林比喻容易受教、去除不善和培養善法。又說富有的鞞陀提素以溫和聞名；勤勞的婢女黑（巴利名 Kāḷī）想知道主人是真的不生氣，還是因為自己總把工作做好。她三次故意晚起，主人的不滿逐次加劇，第三次竟打傷她的頭。她向鄰人揭露此事，主人原先的好名聲便逆轉。經文用此例指出，沒有逆境時的平靜，未必代表遇到不合意的言語仍能不瞋；接受勸告也不應只為衣食等供養。佛陀再列他人言語的五種面向：適時或不適時、真或不真、柔和或粗暴、有益或無益、慈心或瞋心。用挖大地、在空中作畫、以草炬加熱恆河、擾動柔軟皮囊而不能令其發出原先聲響等譬喻，教導心不被惡意牽動；最後以遭盜賊用鋸傷害的極端假設，教導不讓心生瞋、不出惡語，對他人修慈。這不是叫人重演傷害。",
    "differences": "MN21 第6節特別展開受到批評或傷害時的訓練，MA193 T01.744b01–09 著重捨離依家之念；巴利描寫鞞陀提先皺眉、後責罵、第三次用門閂傷人，漢譯第三次晚至日晡並記閉門以杖打頭。巴利五言道的末兩項先利益後慈瞋，漢譯先慈瞋後有義無義；四個譬喻巴利順序為地、空、河、皮囊，漢本為地、河、空、皮囊。巴利勸敬重法而易受教，漢本強調遠離。鋸喻巴利著重慈心遍及世界；漢本另明列悲喜捨，末段又記修習所得果證與安樂，不能把漢本獨有表述稱為共同逐字教法。",
    "limitations": "CORE只限此二經共同敘事及教導方向，不宣稱故事為獨立可證的史實。古代奴婢制度與現代平等人權、勞動關係不同；一坐食的經中經驗不是普遍醫療或飲食處方；鋸喻是出家者不瞋的極端修習譬喻，絕非要求受害者忍受暴力、放棄逃離、求援、依法處理或辨別事實。現代互動只演示訊息處理的選擇與已設定後果，非預測人心、測量忍辱、保證和解或證果。增壹阿含50.8僅取得部分平行索引，未實讀，不計見證。",
    "witnessIds": [
      "E81-MN21",
      "E81-MA193"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C13-003-R9-01",
    "researchSupplementLinks": {"section":"quest-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"部分相應段及索引；不填補缺段或增計第三部派。","links":[{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0125_p0593a24","access":"PRIMARY_CHECKED","locator":"EA19.1 T02 no.125, 593a24–593b23; blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2","title":"《增壹阿含》19.1","displayLocator":"T02 no.125, 593a24–593b23","support":"佛陀起初不欲說法，梵天勸請，蓮花出水的比喻置於梵天話中；佛陀應允。與MN26:19–21部分相應，MA204缺此段，不據此補寫MA204。","sourceBlob":"632a11230ebbcf8bb74e803dbdf900c8160f96c2"},{"url":"https://cbetaonline.dila.edu.tw/zh/T02n0125_p0618a27","access":"PRIMARY_CHECKED","locator":"EA24.5 T02 no.125, 618a27–619b25; blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2","title":"《增壹阿含》24.5","displayLocator":"T02 no.125, 618a27–619b25","support":"第一師已亡七日、第二師前夜半亡；異學問師，五比丘先拒後迎，佛陀問曾否妄語，說四諦、八支道及三轉十二行，兩人與三人輪流乞食，經文敘述五人成阿羅漢。僅部分相應，部派歸屬及依存待查；不是整經平行或第三獨立見證。","sourceBlob":"632a11230ebbcf8bb74e803dbdf900c8160f96c2"},{"url":"https://dhammatalks.net/suttacentral/sc2016/sc/mn26.html","access":"CATALOG_ONLY","locator":"MN26 平行索引"}],"version":"CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0125.xml，blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2","rights":"古代原典定位及自撰中文摘要；不重刊電子檔。"},
    "questPresentation": {
      "scenes": [
        {
          "key": "door",
          "title": "說法者在門外等候",
          "body": "舍衛城，沐浴後，阿難請佛陀前往羅摩梵志的住處。比丘們正在談法，佛陀站在門外等他們談完，才清嗓敲門。入內後，他肯定出家人聚會應說法或默然，接著說明兩種追求：自己受到病、老、死、憂傷與染污的限制，卻執著同樣受限制的人事物；或者看見這些限制，追求經文所稱無上的安隱涅槃。此為對出家求道者的教導，不是說照顧家人、工作或治病沒有價值。"
        },
        {
          "key": "first",
          "title": "第一位老師：得到了，為何仍離開？",
          "body": "佛陀回憶自己尚未覺悟、年輕時，父母哭泣，他仍剃髮著袈裟離家學道。他來到阿羅羅伽羅摩（Āḷāra Kālāma）處，請求在其法中修學，詢問老師親自體證的是什麼。他想：自己也有信心、精進與智慧，於是親自修習並回去核對所得。兩本都記載他達到無所有處，老師把他放在與自己相等的位置，邀請共同帶領弟子。他沒有否認已學到的成果，卻判斷它不能達成自己尋求的覺悟、涅槃，於是離開。"
        },
        {
          "key": "second",
          "title": "第二位老師：更深的成就，也可能不是終點",
          "body": "他又到欝陀羅羅摩子（Udaka Rāmaputta）處修學，詢問羅摩已證的法；欝陀羅說出羅摩的成就。他同樣不以聽到的說法為終點，而是親自修習並回去確認。經文記載他證得非想非非想處，受到高度敬重，又獲得領眾的機會。但他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。兩經皆敘述這一抉擇，不宜把兩位老師貶成完全沒有成就，也不能把經中禪定敘述當作科學已驗證的狀態。"
        },
        {
          "key": "forest",
          "title": "林地、河流，以及新的開始",
          "body": "他到了優樓頻螺（欝鞞羅）附近，見林地宜人、河水可親近，認為適合精勤修行，便留下。經文隨後敘述他達成原先尋求的涅槃，宣稱解脫、不再受生。他想到曾教導他的兩位修行者，希望先與他們分享，卻得知兩人已去世。他惋惜兩人錯過聽法的機會，於是想到過去曾幫助自己的五比丘，往波羅奈鹿野園去。兩傳本都有天神報訊及天眼觀察的敘事；這些是經文的記述，不是現代歷史或科學已證的事件。"
        },
        {
          "key": "five",
          "title": "路上的陌生人，以及不願起身的五比丘",
          "body": "路上一位異學修行者見他神色清淨，詢問他的老師是誰。他以偈答覆已斷貪愛、自覺而將去轉法輪；對方並未因此留下拜師，而是離去。五比丘遠見他來，彼此約定不迎接，認為他已放棄先前苦行；但當他走近，有人起身接衣鉢，有人備座，有人取水。五人起初仍直呼其名，以同輩相稱。他請他們聽法，說自己已經覺悟，五人仍質疑：過去艱苦修行尚未達成，今日怎會得到更高成就？經文記述他說服五人聽法，二人受教時三人乞食，三人受教時二人乞食，所得食物供六人共用。兩本都以五比丘後來解脫作結於此段；這是經文自身的宗教敘事。"
        },
        {
          "key": "deer",
          "title": "最後的鹿喻：能使用，不等於被綁住",
          "body": "經文列舉眼見色、耳聞聲、鼻聞香、舌嚐味、身觸等令人喜愛的感官對象。若貪著其中而看不見危險與出離，就像被獵人的網套困住的鹿；若不貪著、看見危險與出離，便如能離開捕捉處的鹿。兩本又以不在獵人掌控中的野鹿自在行、住、坐或臥比喻修行者的解脫。這不是動物捕獵教學，而是經中的自由譬喻；經文分別交代禪定及解脫的內容，不把感官經驗本身當罪過。"
        }
      ],
      "stops": [
        {
          "key": "first",
          "name": "第一位老師",
          "learn": "經文記載求道者親自修習，達到無所有處（不是本頁引導禪定）。",
          "offer": "阿羅羅認為兩人證得同樣的法，邀請共同領眾。",
          "limit": "兩本都記載他認為這還不能達到覺悟及涅槃，於是離開。"
        },
        {
          "key": "second",
          "name": "第二位老師",
          "learn": "欝陀羅先說明羅摩所證之法；經文記載求道者再親自修習，達到非想非非想處（不是本頁判定你的證悟）。",
          "offer": "欝陀羅提供領眾機會；巴利記讓他領眾，漢譯記共同領眾。",
          "limit": "兩本都記載他仍判斷此法不通向究竟涅槃，再度離開。"
        }
      ]
    },
    "scopeStatus": "CORE",
    "statement": "兩條早期經藏共同保存佛陀覺前求道的敘事：學得高深禪定、獲得領眾機會，仍按是否通向究竟解脫來判斷；感官享受也不應等同於自由。",
    "story": "舍衛城，沐浴後，阿難請佛陀前往羅摩梵志的住處。比丘們正在談法，佛陀站在門外等他們談完，才清嗓敲門。入內後，他肯定出家人聚會應說法或默然，接著說明兩種追求：自己受到病、老、死、憂傷與染污的限制，卻執著同樣受限制的人事物；或者看見這些限制，追求經文所稱無上的安隱涅槃。此為對出家求道者的教導，不是說照顧家人、工作或治病沒有價值。 佛陀回憶自己尚未覺悟、年輕時，父母哭泣，他仍剃髮著袈裟離家學道。他來到阿羅羅伽羅摩（Āḷāra Kālāma）處，請求在其法中修學，詢問老師親自體證的是什麼。他想：自己也有信心、精進與智慧，於是親自修習並回去核對所得。兩本都記載他達到無所有處，老師把他放在與自己相等的位置，邀請共同帶領弟子。他沒有否認已學到的成果，卻判斷它不能達成自己尋求的覺悟、涅槃，於是離開。 他又到欝陀羅羅摩子（Udaka Rāmaputta）處修學，詢問羅摩已證的法；欝陀羅說出羅摩的成就。他同樣不以聽到的說法為終點，而是親自修習並回去確認。經文記載他證得非想非非想處，受到高度敬重，又獲得領眾的機會。但他仍認為這種成就不通向自己所求的究竟安隱，選擇繼續。兩經皆敘述這一抉擇，不宜把兩位老師貶成完全沒有成就，也不能把經中禪定敘述當作科學已驗證的狀態。 他到了優樓頻螺（欝鞞羅）附近，見林地宜人、河水可親近，認為適合精勤修行，便留下。經文隨後敘述他達成原先尋求的涅槃，宣稱解脫、不再受生。他想到曾教導他的兩位修行者，希望先與他們分享，卻得知兩人已去世。他惋惜兩人錯過聽法的機會，於是想到過去曾幫助自己的五比丘，往波羅奈鹿野園去。兩傳本都有天神報訊及天眼觀察的敘事；這些是經文的記述，不是現代歷史或科學已證的事件。 路上一位異學修行者見他神色清淨，詢問他的老師是誰。他以偈答覆已斷貪愛、自覺而將去轉法輪；對方並未因此留下拜師，而是離去。五比丘遠見他來，彼此約定不迎接，認為他已放棄先前苦行；但當他走近，有人起身接衣鉢，有人備座，有人取水。五人起初仍直呼其名，以同輩相稱。他請他們聽法，說自己已經覺悟，五人仍質疑：過去艱苦修行尚未達成，今日怎會得到更高成就？經文記述他說服五人聽法，二人受教時三人乞食，三人受教時二人乞食，所得食物供六人共用。兩本都以五比丘後來解脫作結於此段；這是經文自身的宗教敘事。 經文列舉眼見色、耳聞聲、鼻聞香、舌嚐味、身觸等令人喜愛的感官對象。若貪著其中而看不見危險與出離，就像被獵人的網套困住的鹿；若不貪著、看見危險與出離，便如能離開捕捉處的鹿。兩本又以不在獵人掌控中的野鹿自在行、住、坐或臥比喻修行者的解脫。這不是動物捕獵教學，而是經中的自由譬喻；經文分別交代禪定及解脫的內容，不把感官經驗本身當罪過。",
    "differences": "巴利MN26:5–13有生、老、病、死、憂、染污六項，MA204 T01.776a03–26在相應段列病、老、死、愁憂慼、穢污，未另列生。巴利稱未覺悟時為bodhisatta並稱年輕，漢譯未用菩薩名相且明記29歲。第一師同等領眾；第二師邀請領眾，巴利明記讓求道者領眾，漢譯記共同領眾；都以羅摩為所證之法的前人，不把欝陀羅必然等同於已證者。MN26明列信、精進、念、定、慧，MA204列信、精進、慧。漢本於林中另記草席、誓不離坐至漏盡；巴利在覺後有梵天勸請及蓮花譬喻（19–21），MA204無此段而直接轉入選擇聽法者。兩本都記第一師已亡七日；第二師巴利記前一夜去世，漢譯為二七日。五人疑問後，MN26問是否曾這樣宣稱，MA204問過去是否見其清淨光明，漢本另明說二邊與八正道；MN26此處未逐列八支。鹿喻後，MN26明列四禪、四無色定、想受滅及慧見漏盡，MA204簡述至四禪再詳說漏盡。不可把這些差異揉成同一版本。",
    "limitations": "共同核心限定為兩部早期經典確實共有的敘事、目標與教誡；並非佛陀生平每一細節均由獨立史料證實，不證年齡、兩師實際成就、神通、涅槃或再生已獲科學驗證。經文記載捨家求道，不能據此要求現代人離家、停止醫療或強迫禪修。兩部增壹阿含的部分相應原文另外實讀，因傳承歸屬未確定，不作第三獨立部派計數。下方互動是教學假設路線，非真正禪定練習、證悟或歷史再演。",
    "witnessIds": [
      "E74-MN26",
      "E74-MA204"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-023-R9-01",
    "researchSupplementLinks": {"section":"two-arrows-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"僅索引，非第三原典見證。","links":[{"url":"https://www.dhammatalks.net/suttacentral/sc2016/sc/sn36.6.html","access":"CATALOG_ONLY","locator":"SN36.6 平行索引"},{"url":"https://dhammarain.github.io/canon/sutta/Sn-vs-Sa-dhammarain.htm","access":"CATALOG_ONLY","locator":"相應部／雜阿含對照表"}]},
    "arrowsPresentation": {
      "paragraphs": [
        {
          "title": "兩種人都會感到痛、樂或平常",
          "body": "《相應部》與《雜阿含》共同記載佛陀先提出問題：不熟悉教法的人與多聞聖弟子，感受到舒服、不舒服、既不舒服也不難受的經驗有什麼不同？比丘請他詳細說明。差別不在於誰有肉身、誰完全沒有感覺。"
        },
        {
          "title": "第一箭已經中了，第二箭又從哪來？",
          "body": "佛陀用一個人中箭的譬喻來說明。身體受到苦受，若又隨之增加憂愁、怨歎、哭泣及困亂的心苦，猶如又中第二箭。相較之下，多聞聖弟子依經文描述仍感到身體苦受，但不再因它增加心苦。漢譯稱毒箭，巴利稱箭；不是要求讀者隱藏情緒或拒絕求助。"
        },
        {
          "title": "三種受，三種容易卡住的地方",
          "body": "經文接著說：對苦受起瞋恚；對感官欲樂起貪著；不如實了解集起、消逝、滋味、過患與出離，與不苦不樂受中的無知相連。巴利另明說有人在痛苦時只知道轉向感官欲樂尋求出離；漢譯前後分別說二受與二使，並非逐字相同。三種感受都可能成為被貪瞋癡繫縛的條件，不只是疼痛這一種。"
        },
        {
          "title": "不再被受拉著走，不是把感受刪除",
          "body": "兩本經接著描寫聖弟子不因苦受起瞋恚、不因樂受染著，如實知相關條件，不被三受繫縛。巴利末偈首句有不感受的字面表述，不能脫離正文所說身受仍在；漢譯明說並非不覺知苦樂。巴利另提到觀察此世與彼世，漢譯另述現法盡漏與般涅槃。末偈的共同方向是對可意與不可意不再貪隨或抗拒，通向經文所說的解脫。這是古代教法自身的主張，不能由本頁操作證明修行效果。"
        }
      ],
      "paired": [
        {
          "title": "開場：兩種人都有三種受",
          "limit": "巴利請法段用省略記號；漢譯在此保留較完整的請法語。"
        },
        {
          "title": "雙箭：先有苦受，再有心苦",
          "limit": "漢譯明稱毒箭，並有極重苦痛的敘述；不是把身體疼痛歸罪於患者。"
        },
        {
          "title": "單箭：身受仍然存在",
          "limit": "兩本都沒有說身體免於受傷，亦未提供現代臨床疼痛測量。"
        },
        {
          "title": "苦受與瞋恚",
          "limit": "巴利先說苦受，漢譯在相應段先說樂受。這不是以情緒反應評定人的價值。"
        },
        {
          "title": "欲樂與貪著",
          "limit": "漢譯沒有照巴利相同問答句式明列「欲樂之外的出離」；不可補成逐字共同句。"
        },
        {
          "title": "不苦不樂受與如實知",
          "limit": "漢譯兩處的語法對象分別為二受與二使，巴利為諸受，不擅自改寫漢譯來求一致。"
        },
        {
          "title": "三種受與離繫",
          "limit": "漢譯明列病與三毒。此為經文的解脫敘述，不是遊戲通關效果。"
        },
        {
          "title": "末偈：不要把不執取讀成沒有感覺",
          "limit": "巴利偈首不能孤立於2.1–3.6的身受仍在；漢譯偈首明確保留感受。兩本偈末措辭不同。"
        }
      ],
      "observations": [
        [
          "苦受",
          "經文描述瞋恚可能伴隨苦受；比較不再生起瞋恚的描述。"
        ],
        [
          "樂受",
          "經文描述對感官欲樂的貪著；比較不再被欲樂繫縛的描述。"
        ],
        [
          "不苦不樂受",
          "經文將不如實理解受與無明相連；比較如實知道生滅、味、患、離的描述。"
        ]
      ],
      "routeLabels": [
        "雙箭",
        "單箭"
      ],
      "observationLabels": [
        [
          "凡夫",
          "聖弟子"
        ],
        [
          "凡夫",
          "聖弟子"
        ],
        [
          "凡夫",
          "聖弟子"
        ]
      ]
    },
    "scopeStatus": "CORE",
    "statement": "兩箭譬喻：苦受本身與其後增加的心苦是可以區分的，聖弟子仍有身體感受。",
    "story": "佛陀問比丘：未曾聽聞教法的人與多聞聖弟子，都有樂受、苦受、不苦不樂受，差別在哪裡？兩本經都以中箭比喻：受到身體苦受時，若再有憂悲、怨歎等心的苦受，猶如又中一箭；多聞聖弟子也有身體苦受，但經文描述他不再增加那一層心苦。經文還將苦受引起的瞋恚、對感官樂受的貪著及對不苦不樂受的無知，與受的集起、消逝、滋味、過患與出離連起來，說明如何不被三種受束縛。最後以不隨順、不違逆及如實知受指向經中所說的解脫。",
    "differences": "巴利本用先中箭再中第二箭的連續譬喻，苦受後先說瞋恚，再說因不知道其他出離而轉向欲樂；漢譯有王舍城竹園的開場，明稱雙毒箭及一毒箭，另有大苦逼迫乃至奪命的敘述，先說欲樂貪使再說苦受恚使，偈文末及病、死等用語與巴利不同。巴利末偈有看見此世與彼世的文字；漢譯偈首明言多聞者並非沒有感覺，並說知受、盡漏與般涅槃。不能拼成一個逐字共同版本。",
    "limitations": "這是對修行者的古代教誡與解脫敘述，不是臨床疼痛實驗或保證痛覺能減輕，也不是指有悲傷、疼痛、創傷或需要治療的人做錯了。經文不要求以忍痛取代醫療、不把第一箭歸咎受苦者，亦不等於所有心苦皆能立刻控制。現代示範只是讓讀者比較經文兩種描述；不是心理健康評量、診斷或果位判定。現查平行索引列SN36.6及SA470，其他語系見證未確認。",
    "witnessIds": [
      "E00-ARROWS-SN366",
      "E00-ARROWS-SA470"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C06-002-R9-01",
    "scopeStatus": "CORE",
    "statement": "阿那律的大人八念：以少欲、知足、遠離、精勤、念、定、慧與不戲論作為出家修習的方向。",
    "story": "阿那律在安靜處獨自思惟七種方向：少欲而非多欲，知足而非無厭，遠離而非耽著聚會，精勤而非懈怠，建立念而非失念，定而非散亂，智慧而非愚昧。兩本記載佛陀知道他的思惟，來到面前稱許，再補充第八念：心樂於離開戲論（巴利 nippapañca，漢譯不戲），而非耽著戲論。經文接著把八念與四禪連起來，以知足者對衣、食、樹下住處與草席的安適，對照富家或王室的精美用品；不是說兩種物品的客觀品質完全相同。佛陀囑他在當地安居，又返回眾比丘處解說八念，包括不求別人知道自己的修行德目、斷不善而修善、觀生滅的智慧。兩本結尾皆記阿那律獨住精勤並自證解脫、作偈回顧老師補充第八念。",
    "differences": "巴利首項 appiccha 是少欲，漢譯中阿含用無欲；解釋念時巴利說能憶念久遠所作所說，漢譯說觀身受心法；遠離的詳細解釋也不同。巴利另列簡陋藥物與富家藥品譬喻，中阿含沒有該譬喻，另載四方安樂、善法增長及二果預期。巴利末偈記三明，中阿含末偈另有不樂死不願生與竹林般涅槃。其他兩漢譯傳本的八項順序與內容有異，不能湊成一套跨部派逐字相同的規條。",
    "limitations": "CORE限AN8.30與MA74實讀共有的七念加不戲論、四禪連結、四種資具譬喻、說法及安居解脫敘事。早期經文的神通敘事、禪定與證果並非現代實驗證明；不能把少欲知足解為拒絕必要醫療、食物、安全住所、社交支持或一般人的生活改善。離戲論不等於反對查證、討論、藝術或遊戲。這是對出家修行者的經文，不是以貧困評定修行的測驗。原S06 AN8.53、AN7.83及巴利律方向清單仍待獨立平行證據，不能用本經偷換證成。",
    "witnessIds": [
      "E06-THOUGHTS-AN830",
      "E06-THOUGHTS-MA74"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "eightThoughtsNarrative": [
      {
        "key": "seven",
        "title": "七個方向，少了一個什麼？",
        "body": "阿那律獨坐思惟七項修行方向，從少欲、知足、遠離、精勤，到念、定與智慧。兩部經都把佛陀與阿那律放在不同地點，記載佛陀知道他心中所思，猶如屈伸手臂般來到面前，稱許他所思的七念，接著親自補上第八念：不以戲論為樂。這些神通敘事是古經記載，不是實驗確認。"
      },
      {
        "key": "supplies",
        "title": "簡單用品與豪華用品的對照",
        "body": "佛陀先談八念與初禪至第四禪。巴利逐一詳述四禪，中阿含以簡略語句說至第四禪；兩本接著反覆以前述八念及能自在獲得四禪為條件，比較資具：以廢布製成的糞掃衣，對照裝滿衣服的箱子；乞食對照美食；樹下住處對照樓閣；草席對照華美床座。這些對照是在說知足者的安適，不是物品性能相等，更不是住樹下就能得禪定。巴利另有古代藥物的譬喻，中阿含此處沒有；不作今日醫療建議。"
      },
      {
        "key": "explanation",
        "title": "回到僧眾，逐項解說",
        "body": "佛陀囑他在當地安居，又返回比丘眾處說明八念。中阿含還記阿難奉命召集比丘於講堂，巴利未列此細節。佛陀說，少欲也包括不想讓別人知道自己具有那些德行；精勤用於斷不善、修善；定與四禪相連；智慧是觀察生滅、朝向苦的止息。不戲論的詳細詮釋須依兩本語境，不等於不准遊戲、藝術或提問。念、遠離及知足的解釋另有異文，不能互相補入正文。"
      },
      {
        "key": "verse",
        "title": "安居後的偈頌",
        "body": "兩本都記阿那律依教在當地安居，獨處、不放逸、努力修習，最終成為阿羅漢並說偈，回顧佛陀知道其思惟又教導超出原七念的內容。這是經文自身的解脫敘述，不以閱讀或操作本頁判斷讀者證果。"
      }
    ],
    "eightThoughtsRows": [
      {
        "key": "few",
        "label": "少欲／無欲"
      },
      {
        "key": "content",
        "label": "知足"
      },
      {
        "key": "seclusion",
        "label": "遠離"
      },
      {
        "key": "effort",
        "label": "精勤"
      },
      {
        "key": "mindfulness",
        "label": "念／正念"
      },
      {
        "key": "concentration",
        "label": "定／定意"
      },
      {
        "key": "wisdom",
        "label": "智慧"
      },
      {
        "key": "nonproliferation",
        "label": "不戲論／不戲"
      }
    ],
    "eightThoughtsSupplies": [
      {
        "key": "clothing",
        "label": "衣物",
        "simple": "糞掃衣（以廢棄布料等製成的衣）",
        "rich": "裝滿各色衣物的箱子"
      },
      {
        "key": "food",
        "label": "食物",
        "simple": "乞食所得的食物",
        "rich": "精美餐點"
      },
      {
        "key": "lodging",
        "label": "住處",
        "simple": "樹下住處",
        "rich": "有門窗或樓閣的房舍"
      },
      {
        "key": "seat",
        "label": "座臥",
        "simple": "草席、草葉座",
        "rich": "華美床座與寢具"
      }
    ],
    "eightThoughtsReveal": "不戲論：經文描述心不耽著戲論。它不是反對正當討論或遊戲。",
    "eightThoughtsSupplyConclusion": "經文譬喻的重點在具八念及四禪者的知足安適，不是簡單用品能保證解脫。",
    "researchOnlyNotes": [
      {
        "title": "增壹阿含42.6：已讀，傳承歸屬未定",
        "locator": "T02.754a12–754c13",
        "url": "https://cbetaonline.dila.edu.tw/zh/T02n0125_p0754a12",
        "version": "CBETA xml-p5 T/T02/T02n0125.xml；blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2；2026-12-06 重讀指定段。",
        "support": "阿那律先問戒與多聞孰勝，自己思惟的七項包括持戒與多聞，原文卻稱八大人念；佛陀稱許時還提解脫成就，隨後明說第八為精進，末段列八項。並非AN8.30／MA74補上不戲論的情節，也未見該兩本的四項資具譬喻。歸屬與依存未確認，不增加共同八念的獨立見證。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "rights": "古代正文用語及自撰中文摘要；不重製電子校本全文。",
        "sourcePath": "T/T02/T02n0125.xml",
        "start": "0754a12",
        "sourceBlob": "632a11230ebbcf8bb74e803dbdf900c8160f96c2",
        "transmissionKey": "unresolved-ea42-6",
        "scopeReason": "傳承歸屬及依存關係未確認；七／八項及戒、多聞、精進存在實質差異。",
        "readback": "2026-12-06 直接重讀固定 ref 8ebac86d00719479db5777dc6cd77ba111c3067a 的 T02.754a12–754c13。"
      },
      {
        "title": "《佛說阿那律八念經》T46：已讀，獨立性未定",
        "locator": "T01.835c11–837a02",
        "url": "https://cbetaonline.dila.edu.tw/zh/T01n0046_p0835c11",
        "aliases": [
          "https://cbetaonline.dila.edu.tw/zh/T0046"
        ],
        "version": "CBETA xml-p5 T/T01/T01n0046.xml；blob 7a34936d619d3f8bf403ada2d19d266c431eb7da；2026-12-06 重讀指定段。",
        "support": "傳統題支曜譯；初列少欲、知足、隱處、精進、制心、定意、智慧，佛陀稱八念，衣物譬喻段含不以戲慢；衣、食、住處及藥物譬喻與其他版本部分相應，未見草席對照。制心段說四禪，定意段談觀身、觀意、觀法，智慧段另有四諦及世間／道的八直道長段；不能把這些細節補入共同正文。",
        "publicBoundary": "本別譯另有古代病因及藥物記述；只作分本差異，不作今日醫學證據、用藥建議或責怪患者的理由。傳承及依存未定，不增加獨立見證。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "rights": "古代正文用語及自撰中文摘要；不重製電子校本全文。",
        "sourcePath": "T/T01/T01n0046.xml",
        "start": "0835c11",
        "sourceBlob": "7a34936d619d3f8bf403ada2d19d266c431eb7da",
        "transmissionKey": "unresolved-t46",
        "scopeReason": "別譯傳承及依存關係未確認；四禪、念定解說和四諦長段有異。",
        "readback": "2026-12-06 直接重讀固定 ref 8ebac86d00719479db5777dc6cd77ba111c3067a 的 T01.835c11–837a02。"
      }
    ],
    "eightThoughtsVersionNote": "巴利另以古代腐尿藥（pūtimuttabhesajja）與酥油、新鮮奶油、油、蜜、糖漿等藥物資具比較，並於末偈記述三明；中阿含沒有此藥物譬喻，另有四方安樂、善法增長、兩果其一的預期，以及阿難集眾與竹林般涅槃的偈句。這些是分本敘事，不拼成共同正文，也不是藥效、超自然或果位的實驗證據。"
  },
  {
    "id": "C00-024-R9-01",
    "researchSupplementLinks": {"section":"leaks-research","scopeStatus":"PENDING","publicUse":"RESEARCH_ONLY","scopeReason":"既有索引，未讀相應正文。","links":[{"url":"https://www.dhammatalks.net/suttacentral/sc2016/sc/mn2.html","access":"CATALOG_ONLY","locator":"MN2 平行索引 AN6.58、Up2.069"}]},
    "leaksIntro": "兩部經談到欲漏、有漏、無明漏。「漏」在此是經文用來描述需斷除、會滋長的煩惱之名，不是身體漏水；佛陀說知與見很重要；不適切的作意會讓未生的漏生起、已生的漏增長，適切的作意則朝相反方向。這是經文的解脫教導，不是疾病名稱。",
    "leaksFactorNote": "兩本都將修習指向遠離、離欲、止息與出離。巴利首尾列完整方向，中間有省略；漢譯首尾說明方向，中間五項集中在同一行。這是經文列舉順序，不是七個必須逐級取得的果位；翻閱不等於完成修習。",
    "leaksMethods": [
      {
        "key": "see",
        "label": "見｜看清問題",
        "body": "兩本由過去、未來與自我見解的困局轉向如實知苦、起因、止息及道路，並說身見、疑、戒取三結斷除。現代查證同事心意的情境只借用停止無益臆測的方向，不等於四諦現觀或三結斷除。",
        "diff": "漢譯另說初果、不墮惡法及最多七有；巴利此段未列。"
      },
      {
        "key": "guard",
        "label": "護｜守住六根",
        "body": "兩本均談眼、耳、鼻、舌、身、意防護，避免接觸後增長煩惱。",
        "diff": "中阿含明說不淨觀，巴利此段只列如理反省及防護。"
      },
      {
        "key": "use",
        "label": "用｜妥善使用",
        "body": "衣服遮身防寒熱；飲食支持身體與修行；住處休息、遮蔽；醫藥處理病苦。經文不是拒絕資具。",
        "diff": "資具功能細目各有增省。"
      },
      {
        "key": "endure",
        "label": "忍｜承受暫時不便",
        "body": "兩本談寒熱、飢渴、蟲擾、不善言語及身體苦受等情形的忍耐，甚至述及危及生命的劇痛；是古代出家教誡。",
        "diff": "巴利列難忍乃至危及生命的身體苦受；漢譯另有皮肉乾竭的強烈精進語句及惡聲捶杖。兩本亦另設避險和用藥的方法，不得把忍耐段改成一般人應忍受虐待或不就醫的指令。"
      },
      {
        "key": "avoid",
        "label": "離｜避開危險",
        "body": "兩本均列惡象、馬、牛、狗、蛇與危險地形、不良交往等，教導避開，而非硬闖。",
        "diff": "巴利另列木樁、荊棘、坑洞、懸崖及不宜的坐處與行處等；漢譯另列惡道、江河、深泉、山巖等。不把兩本細目合併成一份逐字相同清單。"
      },
      {
        "key": "remove",
        "label": "除｜不再餵養害念",
        "body": "兩本都說已生的欲念、恚念、害念應除去，不繼續放任。",
        "diff": "巴利明說不容留已生的欲念、瞋念、害念，除去、止息，並總括反覆生起的不善法；漢譯以除斷捨離與不除則生煩惱憂慼表達。刪去訊息只是現代例子，不表示心念必然已止息。"
      },
      {
        "key": "develop",
        "label": "修｜培養七覺支",
        "body": "兩本均列念、擇法、精進、喜、輕安、定、捨七覺支，依遠離、離欲、止息而向出離。",
        "diff": "漢譯用思惟及念、法、精進、喜、息、定、捨等詞；巴利用修習。"
      }
    ],
    "scopeStatus": "CORE",
    "researchOnlyNotes": [
      {
        "title": "安世高譯《佛說一切流攝守因經》T31",
        "locator": "T01.813a05–814b05",
        "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 8d315ef757445513602d29f7b3bd822b62f73ec1；2026-12-06 重新實讀全篇。",
        "url": "https://cbetaonline.dila.edu.tw/zh/T01n0031_p0813a05",
        "support": "開首七類以見、攝、避、更、忍、曉、行念列舉；正文及結尾用守攝、避、用、忍耐、曉、行增等字，次序近中阿含10。護根段明說惡露觀，忍耐段有肌肉骨消乾壞等精進語句，除念段另見「殺欺盜」。這些用字和巴利文不應互相補寫或視為逐字同義。部派與依存未定，不算第三獨立見證。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "sourcePath": "T/T01/T01n0031.xml",
        "start": "0813a05",
        "sourceBlob": "8d315ef757445513602d29f7b3bd822b62f73ec1",
        "transmissionKey": "unresolved-t31",
        "scopeReason": "安世高譯本與其他傳承的部派歸屬及依存未確認。",
        "rights": "古代經文詞語及自撰中文摘要；不重製 XML 全文。",
        "readback": "2026-12-06 固定版本實讀 T01.813a05–814b05；與舊登錄 blob 77d681ee43cb367bddb9052b8c761b193f6c98c3 分開識別，未宣稱兩版逐字一致。"
      },
      {
        "title": "《增壹阿含經》40.6",
        "locator": "T02.740a25–741b16",
        "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；blob 632a11230ebbcf8bb74e803dbdf900c8160f96c2；2026-12-06 重新實讀全段。",
        "url": "https://cbetaonline.dila.edu.tw/zh/T02n0125_p0740a25",
        "support": "開首列六類：見、親近、遠離、娛樂、威儀、思惟；正文實有七段：見、恭敬、親近、遠離、娛樂、威儀、思惟；結尾列六類，包含恭敬而省娛樂。正文「恭敬」段談忍受飢寒及痛苦，「娛樂」段談捨離欲想、瞋恚想、疾想，不能按現代字面解作娛樂活動；「威儀」段談攝護六根。這一版本的開首、正文及結尾不能硬併為與MN2逐項一致的七法表。部派歸屬與依存未定，不另計獨立傳承。",
        "scopeStatus": "PENDING",
        "publicUse": "RESEARCH_ONLY",
        "access": "PRIMARY_CHECKED",
        "sourceKind": "SUTTA",
        "sourcePath": "T/T02/T02n0125.xml",
        "start": "0740a25",
        "sourceBlob": "632a11230ebbcf8bb74e803dbdf900c8160f96c2",
        "transmissionKey": "unresolved-ekottarika",
        "scopeReason": "增壹阿含部派歸屬、依存及列舉差異未確認。",
        "rights": "古代經文詞語及自撰中文摘要；不重製 XML 全文。",
        "readback": "2026-12-06 固定版本實讀 T02.740a25–741b16；舊登錄 blob 9c3a47e4baf35b2f54023ec25b096b012a4bbe74 不冒稱與此次版本逐字一致。"
      }
    ],
    "statement": "一切漏經與漏盡經：七種處理煩惱的不同方法，不以一種方法應付所有情境。",
    "story": "佛陀對比丘說，漏的止息在於知與見；不如理的作意可能使未生的欲漏、有漏、無明漏生起，已生者增長。兩本經都說，有些漏應由見而斷，有些須防護六根，有些須適當使用衣食住藥，有些須忍耐，有些須遠離危險，有些須除去已生的不善念，有些須培養七覺支。以四諦如實知取代陷於自我見解的糾纏；用藥與避開危險的教誡與忍耐並存，並非要忍受一切危害。最後說明七類各以適當方法處理，斷結而至苦的終點。",
    "differences": "巴利MN2排列見、護、用、忍、離、除、修習；中阿含10排列見、護、離、用、忍、除、思惟。漢譯護根明列不淨觀，巴利此段未明列；漢譯另有皮肉乾竭精進及初果七有敘事，巴利相應段未列這些細節。安世高譯T31與增壹阿含40.6亦已實讀，傳承或依存未確定，另列待查，不算第三、第四個獨立見證。",
    "limitations": "共同核心限兩條早期傳承直接核對的七類方法、基本知見、四諦與三結、六根防護、四資具、耐受、避險、不善念與七覺支；不把各本個別語句或排列當唯一順序。原經對出家人而說，並不要求一般人拒醫、挨餓或容忍虐待、危險。七類不是現代臨床療法、心理診斷或已證實療效，也不是遊戲分數或解脫認證。",
    "witnessIds": [
      "E00-LEAKS-MN2",
      "E00-LEAKS-MA10"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "已實讀指定早期傳承正文；只准所列共同部分，異文與限制見本命題。",
    "publicUse": "CORE_STORY_AND_RESEARCH"
  },
  {
    "id": "C00-025-R9-01",
    "scopeStatus": "CORE",
    "statement": "阿難說善友是半個梵行，佛陀說是完整梵行的重要條件：善知識引導人實際修學，而不是代替修行。",
    "story": "阿難向佛陀提出一個想法：好的朋友、同伴與同行者，是否占了出家修行的一半？佛陀不同意這個比例，把善知識與善伴說成完整梵行，並以自己作為善知識來說明如何引導修習。巴利本明說善友支持八支聖道的修習；漢譯768由正見說至正定，726則列七覺分。這些修習都指向遠離、離欲、止息與捨。兩傳承共同強調相伴與實際修學的關係，不是靠朋友替自己取得解脫。",
    "differences": "SN45.2:1.1–4.4在釋迦族城鎮，阿難當面提出半梵行說，列八支聖道（中段有省略），並敘說依佛為善友而脫離生老死與憂苦。SA768 T02.200c03–10在王舍城山谷精舍，寫阿難獨處思惟，省略部分對話及道支，由正見至正定。SA726 T02.195b10–28同在王舍城精舍，較詳述阿難禪思與佛陀答覆，並列七覺分而非八支。兩部雜阿含是同一保存傳承，保守合計一個家族。",
    "limitations": "限定共同內容為善知識、善伴與實際修習的關聯；不可把善友理解成無條件服從權威、交朋友就能保證解脫或現代社會心理學的實證結論。各本地點、問答與所列修習項目不強行拼合；超自然或解脫敘述不是現代科學已證實的效果。",
    "witnessIds": [
      "E00-FRIEND-SN452",
      "E00-FRIEND-SA768",
      "E00-FRIEND-SA726"
    ],
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "2026-12-06 實讀三部指定正文，兩個保守區分的早期傳承支持限定命題；SA726與SA768不另增獨立家族。",
    "publicUse": "CORE_STORY_AND_RESEARCH",
    "reviewedExtension": {
      "component": "eightfold",
      "heading": "善友不是只會按讚的人",
      "bridge": "現代虛構情境：群組有人催你轉發指控，也有人先請你看收據、確認用詞。回到同一個群組訊息工作台，試一次直接送出，再試一次先查證或修正，觀察兩次留下的訊息紀錄。這是日常情境的教學連結，不把現代朋友評定為經中聖者，也不替讀者判定修行成果。"
    }
  }
];
