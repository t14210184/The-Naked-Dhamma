// Authoritative, non-conflated Evidence & Bibliography Registry for The Naked Dhamma v2.0 (Round 2)
// Rules:
// 1. Separate distinct works and distinct access depths (PRIMARY_CHECKED, FULLTEXT_CHECKED, ABSTRACT_ONLY, CATALOG_ONLY).
// 2. Preserve every legacy #s-* identifier needed for backward deep-linking.
// 3. Never mark paywalled monographs or unread translations as FULLTEXT_CHECKED.

// Historical evidence records: preserved original fields, archive-only qualification.
export const EVIDENCE_ITEMS = [
  {
    "id": "E01",
    "legacyAnchor": "s-four",
    "type": "P1",
    "author": "巴利三藏（Mahāsaṅgīti 版）；Bhikkhu Sujato 英譯",
    "title": "《長部》第16經《大般涅槃經》（DN 16）4.7–4.11 & 《增支部》AN 4.180 四大教法",
    "year": "戰前傳承／現代電子校勘版",
    "lang": "Pāli / English",
    "locator": "PTS DN 2.123–126 (dn16:4.7–4.11)；PTS AN 2.167–170",
    "url": "https://suttacentral.net/dn16",
    "altUrl": "https://suttacentral.net/an4.180",
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ... tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
    "summary": "面對四種權威轉述者（聲稱親聞佛說、某和合僧團、多位博學長老、一位博學長老），均須「勿遽讚喜、勿遽斥責」，先記清文句，再以『經（sutta）』與『律（vinaya）』兩項比對。",
    "rights": "SuttaCentral Mahāsaṅgīti Pāli & Sujato CC0 1.0",
    "supports": "證明巴利傳承明確禁止因說話者權威高低而跳過文本查對，並列明「經、律」二標準。",
    "doesNotSupport": "不證明當時已有今日定型印刷版全套五部尼柯耶，亦不等於歷史佛陀本人逐字原音。",
    "topics": [
      "四大教法",
      "DN 16",
      "AN 4.180",
      "S01",
      "P1"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "id": "E02",
    "legacyAnchor": "s-four-da2",
    "type": "P1",
    "author": "佛陀耶舍、竺佛念譯（法藏部傳承）",
    "title": "《長阿含經》第2經《遊行經》（DA 2）四大教法段（並參法顯《大般涅槃經》T0007／《佛般泥洹經》T0005／《般泥洹經》T0006）",
    "year": "後秦弘始年間（412–413 CE）漢譯",
    "lang": "Classical Chinese (lzh)",
    "locator": "DA 2 T01.17c01–18a22；T0006 T01.182c02–183a16（固定 XML blob c8de48f2a3480f1ce90772f3b4514d74e7838773）；T0007 T01.195c05–196a14（固定 XML blob d4b725b20c7e44f33000118ce026d43dc6da868a；兩段於 2026-12-02 實讀）；T0005 T01.167a23–167c06（固定 XML blob 55ea96c695c1aad96fa6e7944bd6444d93db6f05，2026-12-02 實讀）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0001",
    "altUrl": "https://suttacentral.net/da2/lzh/taisho",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T0006",
      "https://cbetaonline.dila.edu.tw/zh/T0007",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0006.xml",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0007.xml",
      "https://cbetaonline.dila.edu.tw/zh/T0005",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0005.xml"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "不應不信，亦不應毀，當於諸經推其虛實，依律、依法究其本末。",
    "summary": "DA 2 與巴利 DN 16 同列四種權威轉述情境，查驗列諸經、律、法三項。另實讀《佛般泥洹經》T0005：追溯師名、向明經戒長老參問、共同處經戒；在結經中者用、在外者棄，並記不樂經者逐出及僧團和持。另核 T0006 T01.182c02–183a16：四類為佛、聖眾、耆舊長老、賢才高明者；異說先解說、勸諫，使入經承律，另有僧團處置及不可互相譏笑的規範。T0007 T01.195c05–196a14 稱四決定說，列佛、比丘僧眾、眾多上座、一上座，問修多羅、毘尼、法相是否有此法，合則受持稱讚，不合則不受持亦勿稱讚。此段有共同查核主旨，但不是四類轉述者逐項對譯；亦不能把文本中的結經程序當作今日定型大藏經或可確定的歷史會議紀錄。",
    "rights": "CBETA / SuttaCentral Taishō base text",
    "supports": "證實法藏部漢譯長阿含共有「不先迷信亦不輕毀、按標準追查」之程序架構及跨部派三項／兩項異文。",
    "doesNotSupport": "不能將漢譯「諸經、律、法」直接回推為巴利原字；T0005 不證四類轉述者逐項一致、歷史佛世已定稿或應照搬其僧團處置。T0006 的賢才高明者不能直接改寫為一位上座；T0007 的法相也不等於各傳本逐詞相同。只核指定電子版段落，未校勘兩經全文、梵本及其全部傳承系譜；不能將古代僧團處置當成現代指令。",
    "topics": [
      "四大教法",
      "長阿含",
      "遊行經",
      "DA 2",
      "T0006",
      "T0007",
      "S01",
      "P1"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "id": "E03",
    "legacyAnchor": "s-fourmore",
    "type": "P1/P3",
    "author": "瞿曇僧伽提婆譯／整編（所屬部派學界未定）",
    "title": "《增壹阿含經》28.5〈聲聞品／廣演義〉（EA 28.5）四方來僧與經律阿毘曇戒審查",
    "year": "東晉（約397–398 CE）",
    "lang": "Classical Chinese (lzh)",
    "locator": "T02, no. 125, 652b13–653a18",
    "url": "https://suttacentral.net/ea28.5/lzh/taisho",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T0125",
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "今有四大廣演之義。云何為四？所謂契經、律、阿毘曇、戒… 若有比丘從東方來…不與契經、律、阿毘曇相應者…當問戒行… 南方來…當取彼義勿受經本… 西方來…正解味，不解義…復以戒行而問之… 北方來…盡與契經、律、阿毘曇、戒共相應者，便當問義。",
    "summary": "不同於巴利 DN 16/AN 4.180 的「四位轉述來源身分」，EA 28.5 以「四大廣演（契經、律、阿毘曇、戒）」為名，分東南西北四方來僧情境，並按「經本 vs. 義理 vs. 文辭（味） vs. 戒行」差異作四種細緻處置，包含列入較晚近三藏分類「阿毘曇」。",
    "rights": "CBETA / SuttaCentral",
    "supports": "確證早期不同傳承對「四大」名稱下的審查對象與歷史層次曾發生顯著結構重編（且將阿毘曇納入準則）。",
    "doesNotSupport": "不可把 EA 28.5 四方來僧程序直接等同為巴利「親聞佛說／僧團／長老」四權威轉述，亦不能以本經「阿毘曇」證明佛陀在世已有論藏定本。",
    "topics": [
      "四大教法",
      "EA 28.5",
      "增壹阿含",
      "阿毘曇",
      "T0125",
      "S01"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E04",
    "legacyAnchor": "s-fourmore-sf245",
    "type": "P1",
    "author": "Ernst Waldschmidt 校勘刊布（吐魯番梵文寫本，說一切有部系統）",
    "title": "梵本《大般涅槃經》（Mahāparinirvāṇasūtra, SF 245）四大教法段",
    "year": "中亞梵文寫本／Waldschmidt 1950–1951 刊本",
    "lang": "Sanskrit",
    "locator": "Waldschmidt MPS 24.1–52（GRETIL 2020-07-31 電子校本；指定段落核讀）",
    "url": "https://suttacentral.net/sf245",
    "altUrl": "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_mahAparinirvANasUtra.htm",
    "retrieved": "2026-12-02",
    "access": "PARTIAL_WITNESS",
    "excerpt": "校本導讀（非逐字引文）：依契經而不依個人；對轉述的教法以經、律及是否違背法性查驗。參 24.2、24.6、24.29、24.52。",
    "summary": "Waldschmidt 梵文校本第24章保存依經不依人的表述，並列經、律及不違法性判準；先列四種不相合處置、再列四種相合處置。2026-12-02 實讀 GRETIL 指定章節，復原括號、點列、互見及 24.36 肯定處置內的否定讀文均須保留查證限制。",
    "rights": "Waldschmidt 1950–1951；GRETIL（Klaus Wille 錄入，2020-07-31 TEI 電子版，CC BY-NC-SA 4.0）。本欄僅作自撰導讀及定位，不新增長篇校本文字。",
    "supports": "指定電子校本支持四類受法來源、經律及法性查驗的文獻框架；參 S01 九個對讀單元的逐節限制。",
    "doesNotSupport": "不等於已核古寫本全部字形、紙本校記、獨立部派系譜或佛陀逐字親說；不能把梵文校本讀法當成巴利原始讀法、後世四依全文，或判定異文形成先後。",
    "topics": [
      "SF 245",
      "梵本",
      "依經不依人",
      "dharmatā",
      "S01"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C01-001-R9-01"
    ]
  },
  {
    "id": "E04B",
    "legacyAnchor": "s-fourmore-vinaya",
    "type": "P3/R",
    "author": "巴利律藏 Mahāvagga；Bhikkhu Sujato（2023 討論文章）",
    "title": "律藏《大品》淨法四大標準（Vinaya Kd 6）與 Sujato 對 sutta 早期含義之當代討論",
    "year": "巴利律藏／2023 Sujato",
    "lang": "Pāli / English",
    "locator": "Vinaya Kd 6 (Bhesajjakkhandhaka PTS 1.250–251)；SuttaCentral Discourse Thread 28178",
    "url": "https://suttacentral.net/pli-tv-kd6",
    "altUrl": "https://discourse.suttacentral.net/t/the-more-i-look-at-the-mahapadesas-the-less-i-am-convinced-that-the-obvious-reading-is-the-right-one/28178",
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "已完整閱讀巴利律藏 Kd 6 原文與 Sujato 討論：律藏《大品》係判別佛未明言之「淨物／不淨物」律制四大標準，與經藏《四大教法》各司不同功能；Sujato 進而提出早期 sutta 或指核心教義綱要而非封閉三藏。",
    "summary": "只納入直接完整閱讀的律藏與 Sujato 討論；印順《原始佛教聖典之集成》與 Lamotte（1949）《四依》已分拆至 E04C 獨立評級，絕不混同取得深度。",
    "rights": "SuttaCentral Open / Creative Commons Discourse",
    "supports": "清晰區分經藏教法審查與律藏開遮判準；呈現當代學者對早期 sutta 詞義的詮釋。",
    "doesNotSupport": "Sujato 討論屬當代個人文獻學詮釋，非全學界定論，亦不能等效替代印順漢文原著。",
    "topics": [
      "律藏",
      "大品",
      "Kd 6",
      "Sujato",
      "S01"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E04C",
    "legacyAnchor": "s-fourmore-yinshun",
    "type": "R",
    "author": "印順法師（1971）；Étienne Lamotte（1949，經學術書目轉引）",
    "title": "印順《原始佛教聖典之集成》（Y0033／可用原著網址保留）與 Lamotte《四依（catvāri pratisaraṇāni）》比較線索",
    "year": "1949 / 1971",
    "lang": "Traditional Chinese / French",
    "locator": "印順《原始佛教聖典之集成》第二章（CBETA Y0033 / mahabodhi.org）；Lamotte (1949), Le Traité / 四依轉引書目",
    "url": "https://www.mahabodhi.org/files/yinshun/33/yinshun33-02.html",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/Y0033",
    "retrieved": "2026-11-28",
    "access": "CATALOG_ONLY",
    "excerpt": "印順法師《原始佛教聖典之集成》原著節本網址（HTTP 200）與 CBETA 電子佛典 Y0033 官方目錄均已確認可用；Lamotte 關於「四大教法與後世依法不依人四依歷史演變」之法文原論在本站尚未逐頁核對全文，故全組誠實維持 CATALOG_ONLY（僅書目與章節定位）。",
    "summary": "恢復原著正式入口並與 E04B 徹底分離：不用 SuttaCentral 討論區文章替代印順中文原著，亦不把未逐頁查閱的 Lamotte 研究混充為 FULLTEXT_CHECKED。",
    "rights": "CBETA Y0033 / Mahabodhi web edition / Bibliographic citation",
    "supports": "保留三大「四大／四依」規則歷史分化之書目追溯路徑與中文原著入口。",
    "doesNotSupport": "本站不可自稱已對 Lamotte (1949) 法文全書或印順全書進行逐段校勘，故論述限於章節與名詞區分層級。",
    "topics": [
      "印順",
      "原始佛教聖典之集成",
      "Y0033",
      "Lamotte",
      "四依",
      "S01"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E04D",
    "legacyAnchor": "s-four-reliances-t374",
    "type": "P4",
    "author": "北涼曇無讖譯（大乘《大般涅槃經》）",
    "title": "大乘《大般涅槃經》T0374：四依、如來常住與佛性（非 T0007）",
    "year": "北涼漢譯；不以漢譯年代推定原典各段形成時間",
    "lang": "Classical Chinese (lzh)",
    "locator": "T12.401b25–401c18、402c07–10、407b09–11；固定 XML blob d525ff8d816b1aeed6ac812e099016db4eebcd03",
    "url": "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T12/T12n0374.xml",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T0374",
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "依法不依人，依義不依語，依智不依識，依了義經不依不了義經。",
    "summary": "T0374 卷六明列四依，且於 T12.402c07–10 將法、義、智、了義分別解釋為法性、如來常住不變、知眾生有佛性與通達大乘經典；卷七 T12.407b09–11 又以如來藏、佛性解釋我義。與法顯譯同名 T0007 的四決定說、修多羅／毘尼／法相檢驗不是同一程序。",
    "rights": "CBETA 大正藏電子校錄；短引古代漢譯原文；指定電子版本",
    "supports": "支持這兩部同名經典的指定段落在查證程序與教義脈絡上有明確差異。",
    "doesNotSupport": "不是四大教法的獨立早期平行經；未核 T0374 全文、梵藏異文或形成年代，不能由四依的相似措辭推斷單線演變、歷史佛陀逐字原說或宗教真偽。",
    "topics": [
      "大般涅槃經",
      "四依",
      "佛性",
      "如來常住",
      "T0374",
      "S01"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E05",
    "legacyAnchor": "s-drum",
    "type": "P1",
    "author": "巴利《相應部》；求那跋陀羅譯《雜阿含經》；Bhikkhu Sujato（討論筆記）",
    "title": "古鼓譬喻雙版本：SN 20.7（Āṇisutta《楔子經》）與《雜阿含》1258《鼓經》（並附 Sujato 討論）",
    "year": "巴利本／宋元嘉年間（435–443 CE）漢譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "PTS SN 2.266–267 (SN 20.7 §§1.1–2.5)；T02, no. 99, 345b01–23 (SA 1258)",
    "url": "https://suttacentral.net/sn20.7",
    "altUrl": "https://suttacentral.net/sa1258",
    "extraUrls": [
      "https://buddhaspace.org/agama/sub/1258.html",
      "https://discourse.suttacentral.net/t/on-drums-and-pegs/2914"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SN 20.7：「ānakassa mudiṅgassa porāṇaṁ pokkharaphalakaṁ antaradhāyi. Āṇisaṅghāṭova avasissi」；SA 1258：「好聲、美聲、深聲，徹四十里…鼓士裁割牛皮，周匝纏縛…皮大剝落，唯有聚木」。",
    "summary": "2026-12-01 直接核讀固定電子原典：SuttaCentral SN20.7 blob 313e23340244666cd1d5ebfc7d25053a9c60332a；CBETA T02n0099 blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f。兩版均警惕忽略甚深、與空相應的教法；漢譯另載緣起、出離饒益和修身戒心慧，開場地點與修補材料亦有差異。不確定哪版更早及傳承分化原因。",
    "rights": "SuttaCentral / CBETA / Discourse forum discussion",
    "supports": "證實「警告失真」母題為早期共有，同時細節本身歷經演化。",
    "doesNotSupport": "不證明存在過真實徹聲四十里神鼓，亦不構成對任一當代宗派的全面否定。",
    "topics": [
      "古鼓",
      "SN 20.7",
      "SA 1258",
      "雜阿含1258",
      "異文",
      "S02"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C02-001-R9-01"
    ]
  },
  {
    "id": "E06",
    "legacyAnchor": "s-teacher",
    "type": "P1",
    "author": "巴利《中部》（Bodhi 英譯）；僧伽提婆譯《中阿含經》186",
    "title": "調查導師：MN 47《思察經》（Vīmaṃsakasutta）與 MA 186《求解經》",
    "year": "巴利本／東晉（397–398 CE）漢譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "PTS MN 1.317–320 (MN 47)；T01, no. 26, 731a29–732a12 (MA 186)",
    "url": "https://suttacentral.net/mn47",
    "altUrl": "https://suttacentral.net/ma186",
    "extraUrls": [
      "https://suttacentral.net/MN47/en/bodhi"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MN 47:2.1：「parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā」；MA 186：「不知他心如真者，當以二事求解如來，一者眼知色，二者耳聞聲…為名譽、為利義入此禪耶？」",
    "summary": "無法直接知道他人內心者，應長期觀察導師身語表現、名利前後是否染著，甚至直接就經義向導師核問，最終在經文語境中建立「有根據的信心（ākāravatī saddhā）」。",
    "rights": "SuttaCentral / PTS / CBETA",
    "supports": "建立「不能讀心故須長期眼見耳聞查驗導師言行」的經典根據。",
    "doesNotSupport": "行為無明顯過失不證實導師具全知神通；現代讀者亦須區分宗教信心終點與批判開放保留。",
    "topics": [
      "調查導師",
      "MN 47",
      "MA 186",
      "思察經",
      "求解經",
      "Bodhi",
      "S03"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C03-001-R9-01"
    ]
  },
  {
    "id": "E07",
    "legacyAnchor": "s-kalama",
    "type": "P1/P2",
    "author": "巴利《增支部》；僧伽提婆譯《中阿含經》16；Thanissaro 英譯",
    "title": "《伽藍經》原典：AN 3.65（Kesamuttisutta）與漢譯 MA 16《伽藍經》對讀",
    "year": "巴利本／東晉（397–398 CE）漢譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "PTS AN 1.188–193 (AN 3.65)；T01, no. 26, 438b13–439c23 (MA 16)",
    "url": "https://suttacentral.net/an3.65",
    "altUrl": "https://suttacentral.net/ma16",
    "extraUrls": [
      "https://accesstoinsight.org/tipitaka/an/an03/an03.065.than.html"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "AN 3.65 列十不輕信清單（mā anussavena...）後問貪瞋癡與智者讚毀及四安穩；MA 16 無十項清單，直接反問「汝等自無淨智，為有後世…」並歸結貪恚癡三不善根、十善及四安隱住處。",
    "summary": "兩經共同回應多師爭論下如何抉擇，並一致以離貪瞋癡、不傷害他者與四安穩為準則；同時確證十條清單僅存於巴利本，不可硬套漢譯。",
    "rights": "SuttaCentral / Access to Insight / CBETA",
    "supports": "破除「伽藍經教人只信感覺、放棄倫理與智者基準」之常見誤讀。",
    "doesNotSupport": "不證明「來世果報」已由現代科學驗證；十條清單出現先後尚無定論。",
    "topics": [
      "伽藍經",
      "AN 3.65",
      "MA 16",
      "四種安穩",
      "S04"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C04-001-R9-01"
    ]
  },
  {
    "id": "E07B",
    "legacyAnchor": "s-kalama-bodhi",
    "type": "R",
    "author": "Bhikkhu Bodhi (菩提比丘)",
    "title": "A Look at the Kalama Sutta (Bodhi 1988, BPS Essay)",
    "year": "1988",
    "lang": "English",
    "locator": "Buddhist Publication Society Looking at the Kalama Sutta (kalama.essay.bodhi.htm)",
    "url": "https://buddhadust.net/dhammatalk/bhk_bodhi/kalama.essay.bodhi.htm",
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "Bodhi 明確反對把《伽藍經》曲解為否定正信與律儀的「佛教自由憲章」，指出經文是針對尚未歸依之卡拉瑪人所設的務實出發點，判準緊扣「無貪、無瞋、無癡」與不造成傷害。",
    "summary": "專論全文直接查核，補齊 AN 3.65 在現代通俗討論中被去脈絡化誤用之學界矯正視角。",
    "rights": "BPS / BuddhaDust open essay",
    "supports": "證實「智者讚歎」與「貪瞋癡後果」才是《伽藍經》實質核心，而非個人主觀好惡。",
    "doesNotSupport": "屬上座部當代學者詮釋立場，亦不能取代對 MA 16 結構差異的比較分析。",
    "topics": [
      "伽藍經",
      "Bodhi",
      "AN 3.65",
      "去脈絡誤讀",
      "S04"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E08",
    "legacyAnchor": "s-rahula",
    "type": "P1",
    "author": "巴利《中部》；僧伽提婆譯《中阿含經》14",
    "title": "羅睺羅教誡：MN 61《Ambalaṭṭhikarāhulovādasutta》與 MA 14《羅云經》",
    "year": "巴利本／東晉（397–398 CE）漢譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "MN 61:3–18（PTS MN 1.414–420）；MA 14 T01.436a19–437b22（2026-12-01 核讀固定電子版）",
    "url": "https://suttacentral.net/mn61",
    "altUrl": "https://suttacentral.net/ma14",
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：MA 14 水器（436a19–b12）→王象（436b12–27）→偈頌（436b27–c06）→鏡喻及省察（436c07–437b10）→結尾偈頌（437b10–20）；MN 61:3–6 水器四步（仰轉 ukkujjitvā）、7 王象、8 鏡喻、9–17 三業反省、18 結語。",
    "summary": "兩本共同保存戒故意妄語、水器、王象、鏡喻與身口意反省。MN 61:9–17 逐業依行前、行中、行後展開；MA 14 T01.436c09–437a05 先列身業、口業類推，再於 437a05–437b02 依過去、未來、現在展開意業。",
    "rights": "SuttaCentral / CBETA",
    "supports": "本次核讀巴漢兩本指定段落，支持戒妄語與反省的共同骨架；拜拉特碑銘只支持相應教誡題旨。根本說一切有部律等其他平行本不在本次校讀範圍。",
    "doesNotSupport": "MA 14 T01.437a29–b01 現生意業仍讀「不淨」而接善、樂果；保留所見讀文，不擅校改。兩本細節不同，不能推定偈頌形成先後、佛世實錄或修行效果。",
    "topics": [
      "羅睺羅",
      "MN 61",
      "MA 14",
      "羅云經",
      "水盆",
      "鏡子",
      "S05"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C05-001-R9-01"
    ]
  },
  {
    "id": "E08B",
    "legacyAnchor": "s-rahula-vinaya",
    "type": "P1/P3",
    "author": "義淨譯《根本說一切有部毘奈耶》卷二十四",
    "title": "羅怙羅教誡與故妄語學處：T1442 第三傳承對讀",
    "year": "唐代漢譯（義淨）",
    "lang": "Classical Chinese",
    "locator": "T23.760b16–761b17（羅怙羅緣起）；761b18–762b01（法手苾芻緣起與制戒）",
    "url": "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T23/T23n1442.xml",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T1442",
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：羅怙羅指錯佛陀所在處，使尋訪者疲倦與抱怨；水器依次留少水、瀉盡、傾側、覆地；再述王象、偈頌、明鏡與三業省察。T23.761b17：「此是緣起，尚未制戒。」其後另敘法手苾芻事件，至762b01才列故妄語波逸底迦學處。",
    "summary": "直接核讀 CBETA 固定 XML blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818。T23.760b16–29 前因、760c01–21 水器、760c21–761a05 王象及偈、761a06–761b09 鏡喻及三業、761b10–14 結尾偈。761b01–02 將語業意業依身業類推，與 MN 61 逐業完整展開及 MA 14 意業排列不同。",
    "rights": "CBETA 固定 XML；此卡為研究摘要與短段引文",
    "supports": "第三傳承同樣保存戒故意妄語與水器、王象、明鏡及三業省察的共同核心；亦可核見羅怙羅故事與後續制戒事件明確分段。",
    "doesNotSupport": "不將傾側、覆地等同於巴利本的倒覆、翻仰；不把制戒緣起中的故事認定為佛世實錄，也不以傳承數目推定原始措辭或證明三藏整體一致。藏譯、梵文殘片未在本次核讀範圍。",
    "topics": [
      "羅怙羅",
      "根本說一切有部",
      "T1442",
      "故妄語",
      "水器",
      "王象",
      "明鏡",
      "S05"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C05-001-R9-01"
    ]
  },
  {
    "id": "E09",
    "legacyAnchor": "s-direction",
    "type": "P2/P3",
    "author": "巴利《增支部》與律藏《小品》（Cullavagga）",
    "title": "教法方向：AN 8.53《簡要經》、AN 7.83 與律藏《小品》第十章（Cv X.5 / pli-tv-kd20）",
    "year": "巴利三藏",
    "lang": "Pāli / English",
    "locator": "PTS AN 4.280–281 (AN 8.53)；AN 4.143 (AN 7.83)；Vinaya Cv X.5 (pli-tv-kd20)",
    "url": "https://suttacentral.net/an8.53",
    "altUrl": "https://suttacentral.net/pli-tv-kd20",
    "extraUrls": [
      "https://suttacentral.net/an7.83"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "AN 8.53:2.3–2.10、3.2–3.9 列八組正反方向：virāgāya（離貪）、visaṁyogāya（離結）、apacayāya（減聚）、appicchatāya（少欲）、santuṭṭhiyā（知足）、pavivekāya（遠離）、vīriyārambhāya（精進）、subharatāya（易養）。AN 7.83:2.7 另列 ekantanibbidāya（厭離）、virāgāya、nirodhāya、upasamāya、abhiññāya、sambodhāya、nibbānāya 七項。",
    "summary": "AN 8.53 八組正反方向及 AN 7.83 七項究竟修行方向各自列出；漢譯完全對應本尚未完成逐句核對，故謹慎列為 P2/P3 而非 P1。",
    "rights": "SuttaCentral",
    "supports": "區分使人貪執加重或漸趨淡泊的實修判準。",
    "doesNotSupport": "不能用來判斷經典歷史真偽或作者年代，也不應錯讀為否定在家人正當經濟生活。",
    "topics": [
      "教法方向",
      "AN 8.53",
      "AN 7.83",
      "pli-tv-kd20",
      "喬達彌",
      "S06"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E10",
    "legacyAnchor": "s-truth",
    "type": "P2",
    "author": "巴利《中部》（Mahāsaṅgīti／Sujato 譯）",
    "title": "護持、發現與證達真實：MN 95《商伽經》（Caṅkīsutta）",
    "year": "巴利三藏（另有吐魯番梵文殘片 SHT 25 線索待全校）",
    "lang": "Pāli / English",
    "locator": "PTS MN 2.164–177 (mn95:14, 19–21)",
    "url": "https://suttacentral.net/mn95",
    "altUrl": "https://suttacentral.net/mn95/en/sujato",
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "Pañca kho ime, bhāradvāja, dhammā diṭṭheva dhamme dvedhā vipākā: Saddhā, ruci, anussavo, ākāraparivitakko, diṭṭhinijjhānakkhanti... Saccamanurakkhatā... nālamettha ekaṁsena niṭṭhaṁ gantuṁ: ‘idameva saccaṁ, moghamaññan’ti.",
    "summary": "五種依據（信、喜好、口傳、推理、見解忍可）皆可真可假；「守護真理」是只如實表態自己的信或依據，而不宣告「唯有此真，餘皆愚妄」。",
    "rights": "SuttaCentral",
    "supports": "區分主觀信心與獨斷定論的古典認識論基礎。",
    "doesNotSupport": "經中最終「證達真理（saccānupatti）」屬反覆實修體驗，非自然科學實驗驗證。",
    "topics": [
      "相信與知道",
      "MN 95",
      "商伽經",
      "守護真理",
      "S07"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E11",
    "legacyAnchor": "s-ashoka",
    "type": "A",
    "author": "孔雀王朝阿育王；Eugen Hultzsch 校勘（1925）；UNESCO 666",
    "title": "阿育王實物碑銘（前3世紀；各碑年代分開）：藍毘尼、拜拉特、尼迦利薩格爾、鹿野苑分裂詔令",
    "year": "約西元前 3 世紀中葉（晚於歷史佛陀約一個半至兩世紀）",
    "lang": "Prakrit (Brāhmī script) / English",
    "locator": "Hultzsch, CII Vol. I (1925): Rummindei 1–5 (pp.164–165), Calcutta-Bairāṭ 4–8 (pp.172–174), Nigālī Sāgar 1–4；Sārnāth D–H（奧斯陸大學 Bibliotheca Polyglotta 電子校錄）",
    "url": "https://whc.unesco.org/en/list/666/",
    "altUrl": "https://archive.org/details/InscriptionsOfAsoka.NewEditionByE.Hultzsch",
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "Hultzsch 1925 公開校錄：藍毘尼第2行 hida Budhe jāte Sakyamunī ti，第4–5行記租稅待遇；拜拉特第4–8行列七題及僧尼、在家男女研習要求（第5–6行跨行 Lāghulo- / vāde musā-vādaṁ adhigichya）。尼迦利薩格爾第1–2行記灌頂後14年擴過去佛塔，後段有殘缺；鹿野苑 D 段記破僧者改穿白衣、離開僧居。以上為公開轉寫及譯文限定查閱，非本次親驗拓片全部字形。",
    "summary": "獨立於宗教編年史之外、具明確王年與古文字學根據的最早實體佛教檔案；本身仍晚於佛陀入滅數十年至一個半世紀。",
    "rights": "ASI 1896 & Hultzsch 1925 (Public Domain Mark 1.0) / UNESCO",
    "supports": "證實前3世紀釋迦牟尼生處聖地崇拜、過去佛信仰、部分教法名目與王權管理僧團之歷史事實。",
    "doesNotSupport": "不早於佛陀，亦不證明出生走七步或全套尼柯耶／阿含定本已於當時成書。",
    "topics": [
      "阿育王",
      "藍毘尼",
      "拜拉特",
      "尼迦利薩格爾",
      "分裂詔令",
      "考古",
      "S05",
      "S08"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E12",
    "legacyAnchor": "s-scroll",
    "type": "A",
    "author": "大英圖書館 BL Or. 14915（Richard Salomon 等研究）；美國國會圖書館 2018305008",
    "title": "大犍陀羅佉盧文樺樹皮手稿實物群（BL Or. 14915 & LOC 2018305008）",
    "year": "約西元前 1 世紀至西元 4 世紀（晚於佛陀約數百年）",
    "lang": "Gāndhārī (Kharoṣṭhī script)",
    "locator": "BL Or. 14915 part 31 (約西元1世紀); LOC Asian Division 2018305008 (Bahubuddha Sūtra)",
    "url": "https://www.loc.gov/item/2018305008/",
    "altUrl": "https://www.loc.gov/resource/asianscd.2018305008/",
    "extraUrls": [
      "https://commons.wikimedia.org/wiki/File:Fragmentary_Buddhist_text_-_Gandhara_birchbark_scrolls_(1st_C),_part_31_-_BL_Or._14915.jpg",
      "https://www.loc.gov/item/prn-19-073/"
    ],
    "retrieved": "2026-11-28",
    "access": "CATALOG_ONLY",
    "excerpt": "2026-11-30 讀回 LOC 官方館藏 2018305008：犍陀羅語、佉盧文樺皮卷，約前1至後1世紀，敘述十五位佛（館藏暫名多佛說）；Public Domain Mark 1.0。館藏文字可讀，先前圖檔自動擷取 HTTP 403 尚未重新驗證。不同於雪梨大學 RS 22 text 2《無我相經》（正面8–30行，約140 CE，出土地未定）；本輪讀館藏／版本導讀，未校全部犍陀羅原字。",
    "summary": "現存最古老的實物佛典寫本群，提供直接古文字與碳十四斷代證據；與釋迦牟尼在世年代仍相隔數百年。",
    "rights": "BL Or. 14915: CC0 1.0；LOC 2018305008: Public Domain Mark 1.0（先前圖檔自動擷取 HTTP 403；2026-11-30 可讀官方館藏文字；未重驗圖檔擷取）",
    "supports": "證實西元前1世紀至後1世紀已有大犍陀羅地區書寫佛經實物。",
    "doesNotSupport": "絕非佛陀親筆或同時代紀錄；不能排除其他潮濕地區同時期貝葉早已毀滅。",
    "topics": [
      "犍陀羅",
      "樺樹皮",
      "手稿",
      "國會圖書館",
      "大英圖書館",
      "S08"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E13",
    "legacyAnchor": "s-baums",
    "type": "A/R",
    "author": "Harry Falk & Seishi Karashima（2012）",
    "title": "犍陀羅般若寫本第一章校本：Split Collection 1",
    "year": "2012",
    "lang": "English / Gāndhārī",
    "locator": "ARIRIAB XV (2012), pp.19–61（第一章）；本次核讀 pp.19–25 指定正文及1-50、1-52、1-53行討論；2013 XVI pp.97–169（第五章，未全文核）",
    "url": "https://iriab.soka.ac.jp/content/pdf/karashima/Falk-Karashima2012-Split%201.pdf",
    "altUrl": "https://www.gandhara.indologie.uni-muenchen.de/publications/index.html",
    "extraUrls": [
      "https://www.academia.edu/3561698/prajnaparamita_1",
      "https://dlbs.liberal.ntu.edu.tw/search/search_detail.jsp?seq=582361",
      "https://doi.org/10.1093/acrefore/9780199340378.013.588"
    ],
    "retrieved": "2026-12-02",
    "access": "PARTIAL_WITNESS",
    "excerpt": "研究者校讀第一、第五章平行殘段，辨認形近誤讀與重複省略指令。",
    "summary": "校正舊書目19–91為19–61。出版社PDF直取502，以公開索引正文、刊本文字鏡像及LMU出版目錄核讀指定範圍；未取頁面影像、全卷或全部校記。測年原發表另見E72；Baums 2022另見E59。",
    "rights": "IRIAB Soka Univ. / LMU open bibliography / OUP",
    "supports": "早期犍陀羅般若文字的流傳與抄寫層次；與早期漢譯相近不等於同一卷。",
    "doesNotSupport": "不證精確成書、抄寫年、佛世親說、現行完整八千頌、全部大乘起源或確切出土地點。",
    "topics": [
      "犍陀羅",
      "Split",
      "般若",
      "Falk",
      "Karashima",
      "Baums",
      "LMU",
      "S08",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E14",
    "legacyAnchor": "s-allon",
    "type": "R",
    "author": "Mark Allon（2022）；Alexander Wynne（2004）",
    "title": "早期佛典口傳保守性、集體合誦與跨語言異文實證（Allon 2022；Wynne 2004）",
    "year": "2004 / 2022",
    "lang": "English",
    "locator": "Allon, JIP 50 (2022): 523–556 (PMC8789374 / DOI 10.1007/s10781-021-09499-6)；Wynne, JIABS 27(1) (2004): 97–127",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8789374/",
    "altUrl": "https://doi.org/10.1007/s10781-021-09499-6",
    "extraUrls": [
      "https://wiswo.org/books/_resources/book-reference-pdfs/Wynne-2004-The%20Oral%20Transmission%20of%20Early%20Buddhist%20Literature.pdf"
    ],
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "Allon (2022) 全文對比巴利、犍陀羅、漢譯與藏譯經典（含 SN 22.59），歸納出既高度保守又確有字詞替換、模板擴編與角色遷移的具體變化；Wynne (2004) 論證律儀與定型句集體校對如何抑制隨機遺失。",
    "summary": "突破「完全錄音機不變」與「派對耳語傳話必全錯」的二元對立。",
    "rights": "Open Access PMC (CC BY 4.0) / Springer DOI / Open PDF",
    "supports": "以實證比較研究定位早期經典「核心骨架穩定、細節邊緣演變」的雙重特徵。",
    "doesNotSupport": "無法藉此推算「95% 可信」之類無實證數字，或判定整齊定型本必更原始。",
    "topics": [
      "口傳",
      "Allon",
      "Wynne",
      "PMC8789374",
      "S09"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E14B",
    "legacyAnchor": "s-allon-tw",
    "type": "R",
    "author": "越建東（2007）；溫宗堃（2010）",
    "title": "漢譯《阿含經》與巴利《尼柯耶》定型句、模板化編集與文獻校勘研究",
    "year": "2007 / 2010",
    "lang": "Traditional Chinese",
    "locator": "越建東《臺大佛學研究》14 (2007)；溫宗堃《福嚴佛學研究》5 (2010)",
    "url": "https://buddhism.lib.ntu.edu.tw/",
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "從目錄與摘要核對兩篇臺灣學者研究：分析《雜阿含》與巴利《相應部》之重複套語（formulas）如何輔助口傳記憶，同時產生系統化整編與模板差異，提示巴利本部分段落亦可表現更整齊的後世編修痕跡。",
    "summary": "與 Allon (2022) 獨立分割評級，如實標記本站僅核對目錄摘要（ABSTRACT_ONLY），尚未取得兩論文完整 PDF 逐頁驗證。",
    "rights": "NTU DLBS / 福嚴佛學研究",
    "supports": "支持「文本整齊完整不必然代表更古老，亦可能是後期標準化編輯結果」。",
    "doesNotSupport": "不能把未讀全文之論文細節當成已在站內全文核實。",
    "topics": [
      "定型句",
      "越建東",
      "溫宗堃",
      "S09"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E15",
    "legacyAnchor": "s-buddha",
    "type": "R",
    "author": "Mark Siderits / Stanford Encyclopedia of Philosophy",
    "title": "歷史佛陀年代與生平評估：SEP Buddha 哲學史綜述條目",
    "year": "SEP 現行同行評審修訂版",
    "lang": "English",
    "locator": "Stanford Encyclopedia of Philosophy: entries/buddha (Mark Siderits)",
    "url": "https://plato.stanford.edu/entries/buddha/",
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "SEP 公開全文明確區分傳統生卒記載與現代歷史批判學派（多傾向將喬達摩定於前5世紀沙門運動環境，並明言沒有前5世紀同時代文字檔案）。",
    "summary": "僅將已完整閱讀的 SEP 同儕評審條目列為 FULLTEXT_CHECKED；Bechert 與 Gombrich 編年史專著已獨立分拆至 E15B（CATALOG_ONLY）。",
    "rights": "Stanford Encyclopedia of Philosophy (Open Access)",
    "supports": "合理採認「前5世紀沙門運動導師喬達摩」作為高度可信的歷史區間。",
    "doesNotSupport": "不能將29/35/80歲數字、出生走七步與精確佛滅年代說成已證歷史事實。",
    "topics": [
      "歷史佛陀",
      "SEP",
      "S10"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E15B",
    "legacyAnchor": "s-buddha-bechert",
    "type": "R",
    "author": "Heinz Bechert（編）& Richard Gombrich（佛滅年代研討集）",
    "title": "歷史佛陀入滅年代爭議（The Dating of the Historical Buddha）：臺大佛學著者規範書目",
    "year": "1991–1997",
    "lang": "English / German",
    "locator": "Heinz Bechert (ed.), The Dating of the Historical Buddha (Göttingen 1991–1997); NTU DLBS Author ID 38477",
    "url": "https://dlbs.liberal.ntu.edu.tw/author/authorinfo.jsp?ID=38477",
    "retrieved": "2026-11-28",
    "access": "CATALOG_ONLY",
    "excerpt": "從臺大佛學數位圖書館著者規範與 SEP／Wynne (2004, p.126) 書目核對 Bechert 主編與 Gombrich（約前405年短紀年派代表）論著定位；因哥廷根三卷原書未取得全文逐頁核驗，謹慎維持 CATALOG_ONLY，僅供學者回查年代爭議線索。",
    "summary": "與 E15 嚴格分開取得深度：不把只核對書目的學術論文集混充為已讀全文。",
    "rights": "NTU DLBS bibliographic catalog / Vandenhoeck & Ruprecht",
    "supports": "證實學界對佛滅確切年份仍在「約前5世紀區間」內存有長紀年 vs 短紀年爭論。",
    "doesNotSupport": "不可宣稱某單一年份（如前405或前486）已成唯一共識或已完成哥廷根原書全文逐頁校閱。",
    "topics": [
      "佛滅年代",
      "Bechert",
      "Gombrich",
      "DLBS",
      "S10"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E16",
    "legacyAnchor": "s-council",
    "type": "R/P3",
    "author": "Jan Nattier & Charles Prebish (1977)；Prebish (1974)；Bhikkhu Sujato & Brahmali；《舍利弗問經》T1465",
    "title": "四次結集可信度與根本分裂（Mahāsāṃghika / Sthavira）三種歷史敘事",
    "year": "1974 / 1977 / KABS 論文",
    "lang": "English / Classical Chinese",
    "locator": "History of Religions 16(3): 237–272 (1977)；JAS 33(2) (1974)；KABS Journal (KGxZ)；T24, no. 1465",
    "url": "https://doi.org/10.1086/462767",
    "altUrl": "https://journal.kabs.re.kr/articles/article/KGxZ/",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T1465"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "KABS (200 OK) 與 Nattier & Prebish (1977 摘要) 及《舍利弗問經》T1465 共同揭示：上座系與大眾部根本分裂早於阿育王且原因在《島史》（十事非法）、有部論書（大天五事）與《舍利弗問經》（律本增廣）互有歧異；第一次結集細節與第三次結集均無單一共識證據。",
    "summary": "同時保留 Prebish 1974 懷疑派、集體口傳記憶派及 KABS 經藏漸成論文入口；Paywalled 1974/1977 期刊誠實列 ABSTRACT_ONLY。",
    "rights": "KABS Open / CBETA / University of Chicago Press citations",
    "supports": "證明「四次結集一次定稿全部佛經」與「各派第四次結集係同一事件」俱無法成立。",
    "doesNotSupport": "未讀 Nattier & Prebish 1977 付費全文，不直接援引其文中未摘錄之個別頁碼引句。",
    "topics": [
      "結集",
      "根本分裂",
      "大眾部",
      "Nattier",
      "Prebish",
      "KABS",
      "S10",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C10-003-R9-01",
      "C10-003-R9-02"
    ]
  },
  {
    "id": "E17",
    "legacyAnchor": "s-core",
    "type": "P1",
    "author": "巴利《相應部》；漢譯《雜阿含經》（求那跋陀羅譯）",
    "title": "早期核心思想巴漢對讀：四諦、無我、緣起、八正道與四念住",
    "year": "巴利本／劉宋元嘉年間（435–443 CE）漢譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "SN 56.11／SA 379 (T02.103c13–104a29)；SN 12.2／SA 298 (T02.85a11–85b20)；SN 22.59／SA 34 (T02.7c13–8a04)；SN 45.8／SA 783 (T02.202c12–29)；MN 10／MA 98 (T01.582b07–584b29)",
    "url": "https://suttacentral.net/sn22.59",
    "altUrl": "https://suttacentral.net/sa34",
    "extraUrls": [
      "https://suttacentral.net/sn56.11",
      "https://suttacentral.net/sa379",
      "https://suttacentral.net/sn12"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SA 379／SN 56.11 共傳四諦三轉十二行，但 SA 379 未明列二邊與中道八支；SA 34／SN 22.59 共論五蘊無常苦、非我，並保留 SA 34 得／不得異讀；SA 298／SN 12.2 共見緣起及支分解說；SA 783／SN 45.8 共見八道支（部分對應）；MA 98／MN 10 共見四念住。",
    "summary": "2026-11-30 逐組讀回五對巴漢原典相關段落，明示共同核心與異文；原稿六組對讀表中的 MN 61／MA 14 另見 E08。不是十部經逐句完整校勘。",
    "rights": "SuttaCentral / CBETA",
    "supports": "高度支持四諦、緣起、五蘊無我屬於跨部派共有之早期核心教義。",
    "doesNotSupport": "共同古老不證明超自然輪迴在自然科學實驗室已成定論。",
    "topics": [
      "早期核心",
      "四諦",
      "緣起",
      "無我",
      "SN 56.11",
      "SA 379",
      "SN 12",
      "SN 22.59",
      "SA 34",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-002-R9-01",
      "C11-002-R9-02",
      "C11-002-R9-03",
      "C11-003-R9-01",
      "C11-003-R9-02",
      "C11-004-R9-01"
    ]
  },
  {
    "id": "E17B",
    "legacyAnchor": "s-core-senior22",
    "type": "A/R",
    "author": "悉尼大學犍陀羅佛典研究計畫（Mark Allon）；梵本《大事》；藏文甘珠爾律藏系統線索",
    "title": "《無我相經》犍陀羅語 Senior 22 殘卷與梵藏平行狀況（誠實標示殘卷與系統差別）",
    "year": "2020–2022",
    "lang": "Gāndhārī / Sanskrit / Tibetan",
    "locator": "University of Sydney Gandhārī Texts (Senior Scroll 22)；Mahāvastu；SuttaCentral parallels",
    "url": "https://gandhari-texts.sydney.edu.au/",
    "retrieved": "2026-11-28",
    "access": "CATALOG_ONLY",
    "excerpt": "2026-11-30 核對 Allon、Majcher、McCrabb (2020) RS22.02 正式數位校勘入口（DOI 10.30722/JGBT.2020.001）及 Allon (2020), pp.207, 214–223, 228–233 指定段落。梵文有 CPS §15、SBhV I 138–139、《大事》及 Avadānaśataka 等，藏本見於根本有部律相關敘事；各傳本不可視為五份獨立且完全相同的逐字證詞。",
    "summary": "RS22.02 正面第8–30行約140 CE；論文指上段殘損最重，後五或六行較完整。正式數位版分轉寫、重建及譯文；本站僅核指定研究段落，未親自驗讀影像全部字形。",
    "rights": "University of Sydney Gandhari Texts Project",
    "supports": "確認無我教導見於五大佛教語系文獻圈，且明確區分「獨立經本」與「殘卷／律典夾敘」。",
    "doesNotSupport": "未取得藏文全文逐字校對，未直接驗讀全部犍陀羅字形；整筆多語材料維持 CATALOG_ONLY 作保守分級，不把部分研究閱讀提升為原典全校。",
    "topics": [
      "犍陀羅",
      "無我",
      "Senior 22",
      "S11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E18",
    "legacyAnchor": "s-gethin",
    "type": "R/H",
    "author": "Rupert Gethin (1998)；Max Deeg (2024)；Benjamin Schonthal (2017)",
    "title": "南傳上座部歷史重整：大寺整合、無畏山寺史料（Deeg 2024）與泰國僧團法（Schonthal 2017）",
    "year": "1998 / 2017 / 2024",
    "lang": "English",
    "locator": "Gethin, Foundations of Buddhism (1998); Deeg, Acta Asiatica Varsoviensia 37 (2024); Schonthal, I-CON 15(3):705",
    "url": "https://obo.genaud.net/resources/pdf/gethin/foundations_of_buddhism.pdf",
    "altUrl": "https://academic.oup.com/icon/article/15/3/705/4582628",
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "分析12世紀波羅迦羅摩跋訶一世統一僧團掩蓋無畏山寺與祇陀林寺多元傳統；Deeg (2024) 透過漢地行記重新還原無畏山寺史實；Schonthal (2017) 考察近代國家法制對上座部僧團組織的重構。",
    "summary": "將「古典巴利經典價值」與「現代宗派機構並未原封不動」清楚切割。",
    "rights": "OUP / Gethin / Acta Asiatica Varsoviensia",
    "supports": "證實南傳機構史亦歷經多次競爭整合與外緣改造。",
    "doesNotSupport": "Schonthal 與 Deeg 論文目前據公開摘要與目錄驗證（ABSTRACT_ONLY）。",
    "topics": [
      "南傳",
      "無畏山寺",
      "大寺派",
      "Max Deeg",
      "Schonthal",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E18B",
    "legacyAnchor": "s-kuthodaw",
    "type": "A/R",
    "author": "UNESCO Memory of the World / Kuthodaw Texts Collection / Derangala Kusalagnana",
    "title": "緬甸固都陶 729 經文石碑研究與 1753–1803 斯里蘭卡暹羅派／阿摩羅補羅派傳戒史",
    "year": "1860–1871 刻碑／現代數位研究",
    "lang": "English / Burmese / Pāli",
    "locator": "Kuthodaw Pagoda 729 Tipiṭaka Slabs；DLBS seq 679842 (Amarapura Nikāya)",
    "url": "https://kuthodaw-texts.net/s/pali-texts/page/collection",
    "altUrl": "https://www.unescoicdh.org/eng/print.php?listCnt=10&menukey=289&mod=view&no=37728&page=19&scode=00000005",
    "extraUrls": [
      "https://dlbs.liberal.ntu.edu.tw/search/search_detail.jsp?seq=679842"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "UNESCO 世界記憶專案及 Kuthodaw Digital Collection（HTTP 200）詳錄敏東王 1860–1868 刻成 729 塊巴利三藏大理石碑（1871 第五次結集，另有說明碑非 730 塊經文碑）；DLBS seq=679842 收錄阿摩羅補羅派創立脈絡目錄摘要（Derangala 學位論文全文未閱，故全組審慎維持 ABSTRACT_ONLY）。",
    "summary": "補齊 v1.1 原列三個全部可連通的公開研究入口（HTTP 200），並據以訂正部分報導將經文碑數誤寫為 730 之處。",
    "rights": "UNESCO ICDH / Kuthodaw Texts Collection / NTU DLBS",
    "supports": "確認18–19世紀南傳上座部戒脈外援重建與石刻文本整編史實。",
    "doesNotSupport": "石碑文本反映19世紀緬甸王室校訂版，非西元前原始貝葉。",
    "topics": [
      "固都陶",
      "729",
      "阿摩羅補羅派",
      "暹羅派",
      "UNESCO",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E19",
    "legacyAnchor": "s-mahayana",
    "type": "R",
    "author": "David Drewes (2010)；Paul Harrison (1995, 2018)；Gregory Schopen",
    "title": "大乘起源：推翻「在家居士反抗運動」舊說與僧團交織河道（Braided Stream）模型",
    "year": "1995 / 2010 / 2018",
    "lang": "English",
    "locator": "Religion Compass 4(2) (2010): 55–74；Three Early Mahāyāna Treatises from Gandhāra (OAPEN 2018)",
    "url": "https://doi.org/10.1111/j.1749-8171.2009.00195.x",
    "altUrl": "https://library.oapen.org/bitstream/handle/20.500.12657/75824/9780295750750.pdf",
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "結合碑銘與早出犍陀羅大乘寫本，Harrison 與 Drewes 反對「平民在家人反抗出家僧團」過時舊說，改指早期大乘核心由出家修行者在傳統部派僧團內部書寫推動，呈多條交織河道。",
    "summary": "修正教科書舊說；因 Religion Compass 全文受機構授權保護，標示 ABSTRACT_ONLY 並搭配開源 OAPEN 論文集參考。",
    "rights": "Wiley DOI / OAPEN Open Access monograph",
    "supports": "說明大乘源於印度僧俗多脈絡演變而非單一抗議派別或中國杜撰。",
    "doesNotSupport": "不證明大乘經典出於歷史佛陀本人親說。",
    "topics": [
      "大乘",
      "Drewes",
      "Harrison",
      "Schopen",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E20",
    "legacyAnchor": "s-heart",
    "type": "P4",
    "author": "CBETA 大正藏《大品般若經》T0223（鳩摩羅什譯）、T0250（題羅什譯）、T0251（玄奘譯）",
    "title": "《心經》與《大品般若》〈習應品〉原典逐句實證比對（T223 vs T250 vs T251）",
    "year": "東晉／後秦／唐代漢譯",
    "lang": "Classical Chinese (lzh) / Sanskrit",
    "locator": "T08, no. 223, 0223a13–21（習應品）；T08, no. 250, 0847c10–29；T08, no. 251, 0848c06–23",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0251",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T0250",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T0223"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "【實讀 CBETA 原典校正】T223 卷1〈習應品〉(223a13–21) 原文為：「舍利弗！非色異空、非空異色，色即是空、空即是色，受想行識亦如是。舍利弗！是諸法空相，不生不滅、不垢不淨、不增不減…無苦集滅道，亦無智亦無得。」——直接重疊於 T250 與 T251 核心段落；而開首「照見五蘊皆空，度一切苦厄」（T250作「五陰空」）則未見於 T223 〈習應品〉該段，且標準通行梵本寫本缺乏「度一切苦厄」對應句。",
    "summary": "實讀 CBETA 經文修正前一輪誤將「度一切苦厄」當作直接抄自 T223 之疏失；清楚展示漢本與大品般若的精確重疊範圍及漢文增潤片段。",
    "rights": "CBETA Taishō primary text",
    "supports": "確鑿證實《心經》核心「非色異空…無智亦無得」在詞彙結構上高度貼合羅什《大品般若》（T223）〈習應品〉。",
    "doesNotSupport": "單靠三本漢字比對不能單獨排除「印度原有更短前身或咒本經漢語潤譯重整」之可能解釋。",
    "topics": [
      "心經",
      "T251",
      "T250",
      "T223",
      "大品般若",
      "度一切苦厄",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E20B",
    "legacyAnchor": "s-heart-nattier",
    "type": "R",
    "author": "Jan Nattier (1992)；Jayarava Attwood (2021)",
    "title": "《心經》漢編回譯假說：Nattier (1992, JIABS 15) 與 Attwood (2021, JIABS 44 二十二點比較，均受技術或付費阻擋)",
    "year": "1992 / 2021",
    "lang": "English",
    "locator": "JIABS 15(2) (1992): 153–223 (DOI 10.2143/JIABS.15.2.3286001；海德堡 UB ID 8800)；JIABS 44 (2021): 13–52 (DOI 10.2143/JIABS.44.0.3290289)",
    "url": "https://doi.org/10.2143/JIABS.15.2.3286001",
    "altUrl": "https://doi.org/10.2143/JIABS.44.0.3290289",
    "extraUrls": [
      "https://journals.ub.uni-heidelberg.de/index.php/jiabs/article/view/8800",
      "https://philarchive.org/versions/ATTTCO-4",
      "https://dlbs.liberal.ntu.edu.tw/en/search/search_detail.jsp?seq=659300",
      "https://www.academia.edu/78199454/The_Chinese_Origins_of_the_Heart_Sutra_Revisited_A_Comparative_Analysis_of_the_Chinese_and_Sanskrit_Texts"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "2026-11-28 合法實測結果：海德堡大學 UB (Nattier 1992) 設 Techaro Anubis 工作量證明反機器人驗證（ACCESS_BLOCKED，依規範絕不繞過）；Attwood (2021) 於 PhilArchive (ATTTCO-4) 與 Academia.edu 均回傳 Cloudflare HTTP 403（ACCESS_BLOCKED），且 Peeters DOI 屬訂閱付費期刊。故兩文自身之細部頁碼與 Attwood 22 項比較表目前均尚未取得合法全文逐點驗證，維持 ABSTRACT_ONLY 並絕不虛構該 22 點（其經 Attwood 2020 Pacific World 開源全文轉述的核心語言比對結構另列於 E20D）。2026-12-02 重試原刊與 PhilArchive 仍未得全文；臺大佛學數位圖書館 seq=659300 可查2021目錄22節及摘要，不等於逐點核證。Nattier 2006日譯指定段另見 E109，非英文原刊或獨立新研究。",
    "summary": "誠實交代三處典藏網址的實際存取阻礙，並嚴守「未取得全文則不虛構 22 點明細」；原個人網站鏡像 pdf（silkqin.com）已排除依賴。",
    "rights": "Peeters Publishers / JIABS DOIs / Heidelberg UB (Anubis PoW) / PhilArchive & Academia (Cloudflare 403)",
    "supports": "保留 Nattier (1992) 與 Attwood (2021) 之正式 DOI 與書目定位，並供讀者本人於瀏覽器開啟大學圖書館／公開倉儲檢閱。",
    "doesNotSupport": "本站不可宣稱已直接讀過 Nattier (1992) 或 Attwood (2021) 全文或已逐條查對全數 22 點。",
    "topics": [
      "心經",
      "Nattier",
      "Attwood",
      "JIABS",
      "ACCESS_BLOCKED",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E20C",
    "legacyAnchor": "s-heart-fukui",
    "type": "R",
    "author": "福井文雅（Fukui Fumimasa, 1934–2017）",
    "title": "《心經》神咒／陀羅尼脈絡與反方書誌：福井文雅 1987（先於 1992）、1994 回應與 2000 改題增補書目",
    "year": "1987 / 1994 / 2000",
    "lang": "Japanese",
    "locator": "『般若心経の歴史的研究』(春秋社 1987，NDL R100000002-I000001848268)；〈般若心経の研究史——現今の問題点〉『佛教学』36 (1994.12): 79–99 (CiNii 1520572357862706560)；『般若心経の総合的研究』(春秋社 2000，NCID BA50009656)；NTU DLBS ID 58071",
    "url": "https://ndlsearch.ndl.go.jp/books/R100000002-I000001848268",
    "altUrl": "https://dlbs.liberal.ntu.edu.tw/author/authorinfo.jsp?ID=58071",
    "extraUrls": [
      "https://cir.nii.ac.jp/crid/1520572357862706560",
      "https://ge.nii.ac.jp/ncid/BA50009656"
    ],
    "retrieved": "2026-11-28",
    "access": "CATALOG_ONLY",
    "excerpt": "三項關鍵區辨：(1) 福井 1987 專著早於 Nattier (1992) 五年出版，本身提出「《心經》屬修持儀軌用陀羅尼而非純經典」觀點，絕非對 1992 論文之反駁；(2) 1994《佛教学》36 論文（79–99頁）始為針對 Nattier (1992) 的回應；(3) 2000 年春秋社專書係 1987 年研究之改題增補延伸，不可重複當成第三條獨立證據。2026-11-28 實測僅取得 NDL 1987（200 OK）、NTU DLBS（200 OK）書目及 Attwood (2020 pp. 158–159) 之二手英文綜述（CiNii 1994 回 202、NCID 2000 連線失敗），尚未取得日文全文，故嚴守 CATALOG_ONLY，不將二手轉述寫成已核實作者原話。",
    "summary": "只據已查證書誌規範與明確標記之二手引述記錄整理，釐清 1987／1994／2000 年序與從屬關係。",
    "rights": "NDL Search / NTU DLBS / CiNii bibliographic records",
    "supports": "證明日本佛學界確實發表過以陀羅尼／咒語性質質疑 Nattier 1992 論點之研究（並保留正確出版年序與書目入口）。",
    "doesNotSupport": "未讀福井日文原著全文前，不自稱已核實作者日文細部立論細節或以 1987／2000 雙計為獨立反證。",
    "topics": [
      "心經",
      "福井文雅",
      "大明咒",
      "陀羅尼",
      "NDL",
      "CATALOG_ONLY",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E20D",
    "legacyAnchor": "s-heart-palimpsest",
    "type": "R",
    "author": "Jayarava Attwood (2020)",
    "title": "《The History of the Heart Sutra as a Palimpsest》（Pacific World 4th ser., no. 1: 157–184 公開 PDF 全文已讀）",
    "year": "2020",
    "lang": "English",
    "locator": "Pacific World, 4th series, no. 1 (2020): 157–184 (Shin-IBS Open Access PDF, 411,548 bytes)",
    "url": "https://www.shin-ibs.edu/documents/pwj4/1/4-9-Attwood.pdf",
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "公開 PDF 全文（pp. 157–184）實際讀回兩層截然不同之論點：(1) 語文學與抄經史論證（pp. 159–163, 171–176）：整合 Nattier (1992) 與 Huifeng (2014)「以無所得故 (anupalambhayogena)→梵本 aprāptitvāt」、tryadhvavyavasthitāḥ sarvabuddhāḥ 漢式語序 calque，及窺基 T1710（別出此經）與圓測 T1711（於諸般若簡集綱要）屬中國「抄經 / 別生經（chao jing）」體裁；(2) 明知故作／偽作假說（pp. 157, 181–182）：Attwood 更主張《大明咒經》T250 與梵本似屬「明知為非古而刻意造作以建立虛假前史（knowing forgeries）」——須明確標示後者為 Attwood 個人歷史假說，並非全學界共識（對比 Tokuno 稱 indigenous scriptures、紀贇 2012/2017 否定偽經定性，以及 Silk 2015／Lusthaus 2003／福井 1994 之反對漢源說）。",
    "summary": "本站合法取得全文並明確把「漢文摘編回譯語文學證據」與「個人針對 T250／梵本之蓄意偽作推論」切開呈現，亦不虛構「全部學者同意不存在蓄意偽造」的錯誤概括。",
    "rights": "Institute of Buddhist Studies / Pacific World Open Access PDF",
    "supports": "提供可獨立下載查核的當代英文專論全文、抄經歷史脈絡、窺基／圓測引文（T1710/T1711）及對學界各派歧異的精確頁碼索引。",
    "doesNotSupport": "不代表 Attwood「knowing forgery」假說已獲學界一致定論，亦不等於已取得其 2021 JIABS 44 二十二點論文全文。",
    "topics": [
      "心經",
      "Attwood",
      "Palimpsest",
      "Pacific World",
      "抄經",
      "T1710",
      "T1711",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E21",
    "legacyAnchor": "s-attribution",
    "type": "R/P4",
    "author": "CBETA T0945／T0642；《出三藏記集》T2145；Jin-Hua Jia (2022)；CBC@",
    "title": "《楞嚴經》T945 vs 《首楞嚴三昧經》T642、疑經錄與房融參與研究（Jia 2022）",
    "year": "東晉至唐代／2022",
    "lang": "Classical Chinese / English",
    "locator": "T19, no. 945；T15, no. 642；T55, no. 2145；Religions 13(6):474 (2022)；CBC@",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0945",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T0642",
    "extraUrls": [
      "https://www.mdpi.com/2077-1444/13/6/474",
      "https://cbc.dila.edu.tw/cbc/"
    ],
    "retrieved": "2026-11-28",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "直接開啟 T945（題唐般剌蜜帝譯《大佛頂如來密因修證了義諸菩薩萬行首楞嚴經》）與 T642（羅什譯《首楞嚴三昧經》）確認為截然不同兩部經（後者確有中亞梵本平行，前者歷代爭議大）；Jia (2022) 開源全文重審房融參與譯場潤色之跨文化互動，反對極端「一人惡意捏造說」。",
    "summary": "恢復 v1.1 T0642 與 T0945 直接 CBETA 連結，並結合 MDPI 全文維持謹慎非極端定論。",
    "rights": "CBETA / MDPI CC BY 4.0 / CBC@",
    "supports": "破除將兩部同含「首楞嚴」經名混淆之誤，及「入藏等於佛陀親宣」迷思。",
    "doesNotSupport": "既不證明 T945 為佛陀親宣原經，亦不證實其出於單一人蓄意詐欺。",
    "topics": [
      "楞嚴經",
      "T945",
      "T642",
      "Jia",
      "疑經錄",
      "CBETA",
      "CBC@",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E21B",
    "legacyAnchor": "s-attribution-books",
    "type": "R",
    "author": "Robert Buswell (ed., 1990)；John Jorgensen 等 (2019)；Victor H. Mair (2012)",
    "title": "《大乘起信論》T1666（Jorgensen 2019）、漢地本土撰述（Buswell）與《格義》考證（Mair 2012）",
    "year": "1990 / 2012 / 2019",
    "lang": "English",
    "locator": "OUP 2019 (DOI 10.1093/oso/9780190297701.001.0001)；Mair, J. Chinese Hist. / China Report 48(1-2) (DOI 10.1177/000944551104800203)",
    "url": "https://doi.org/10.1093/oso/9780190297701.001.0001",
    "altUrl": "https://doi.org/10.1177/000944551104800203",
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "Buswell (1990) 提倡將本土撰述（indigenous scriptures）視為東亞宗教思想創造而非卑劣贗品；Jorgensen 等（2019）綜述望月信亨（1922）以來考證，認為 T1666 高度屬 6 世紀北朝／漢地論書；Mair (2012, DOI 回傳 HTTP 403 paywall) 考察「格義」原僅短暫指名數清單講經法，非魏晉譯經普世現象。",
    "summary": "獨立歸類為 `ABSTRACT_ONLY` 學術研究組（含 Mair 2012 原有 DOI）。",
    "rights": "Oxford University Press / SAGE Publications (abstract & DOI citation)",
    "supports": "區分哲學／宗教貢獻與文本歷史歸屬考訂。",
    "doesNotSupport": "付費專書與 SAGE 期刊尚未取得全文逐頁核驗，保持 ABSTRACT_ONLY。",
    "topics": [
      "起信論",
      "T1666",
      "格義",
      "Mair",
      "Buswell",
      "Jorgensen",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E22",
    "legacyAnchor": "s-filial",
    "type": "P1/R",
    "author": "巴利 DN 31 / AN 2.31–32；漢譯 DA 16《善生經》；Guang Xing (廣興)；Gregory Schopen (1997)；Oxford 孝道研究",
    "title": "早期印度佛教孝道與漢地文化重組（DN 31／DA 16、《盂蘭盆經》與《父母恩重經》）",
    "year": "早期經文／1997–2023",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "DN31:27.3、28.1–5；DA16 T01.71c05–17；Oxford Filial Piety chap. (OUP edited-volume/62249)",
    "url": "https://suttacentral.net/dn31",
    "altUrl": "https://suttacentral.net/da16",
    "extraUrls": [
      "https://academic.oup.com/edited-volume/62249/chapter-abstract/551404488"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "DN31:28.1–5 與 DA16 T01.71c05–17 均有親子相互五項責任，但巴利子女第五項為亡親施供，漢譯第五項為不斷父母正業；二者不可逐項互套。OUP 孝道專章仍僅書誌／摘要，T685 另見 E68。",
    "summary": "2026-12-02 重新讀回 DN31 blob e3d6db7e3cc6279394cbd4a058b997019b636278 及 CBETA T01n0001 XML blob a108fba6d5cd24ee5fb98f3974b05878b79aef6b 指定段；雙經共同支持早期佛教重視親子責任。六項漢地適應機制仍需歷史史料，E67/E68 分別登錄亡者受施與 T685。",
    "rights": "SuttaCentral / CBETA / OUP citation",
    "supports": "證實印度早期經律本即重視孝親，而漢傳儀式則結合本地家族與冥福觀念重組。",
    "doesNotSupport": "《盂蘭盆經》及《父母恩重經》缺乏早期印度實物或巴漢早傳平行支持為佛陀親說。",
    "topics": [
      "孝道",
      "善生經",
      "DN 31",
      "DA 16",
      "盂蘭盆",
      "父母恩重經",
      "S15"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C15-001-R9-01"
    ]
  },
  {
    "id": "E23",
    "legacyAnchor": "s-meat",
    "type": "P1/R",
    "author": "巴利 MN 55《耆婆經》、漢譯《四分律》；John Kieschnick (2005)；Religions (2025) 梁武帝研究",
    "title": "早期三淨肉受食規範與後世素食史研究入口（MN55、Kd6、四分律）",
    "year": "早期經律／2005／2025",
    "lang": "Pāli / 中文 / English",
    "locator": "MN55:4.1、5.1–6、12.1–9；Kd6:31.14.4–6；《四分律》T22.872b05–17、998b14–16（CBETA blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89）；Kieschnick DOI 10.1057/9781403979278_10；Religions 16(2):164 (2025)",
    "url": "https://suttacentral.net/mn55",
    "altUrl": "https://www.mdpi.com/2077-1444/16/2/164",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0872b07",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T22/T22n1428.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MN55 與巴利律 Kd6 明列為己殺的見聞疑判準；法藏部《四分律》保存相應條件並限制大祀處肉。後世經說、梁代文書另見 E65、E66。",
    "summary": "指定三份早期經律原文已核：MN55 blob 56268c9d428c4a3674d06b68305493891559db15、Kd6 blob 18832931733c19b76d2af8baecd038b296fcae6b、CBETA T1428 固定 blob。Kieschnick 及2025論文保留為研究入口；本批未重新取得兩者全文，不以此證成十世紀各地全面普及。",
    "rights": "SuttaCentral / MDPI CC BY / Palgrave citation",
    "supports": "嚴格切分「印度反殺生與三淨肉」與「漢傳全面禁肉制度形成史」。",
    "doesNotSupport": "不可把出家受食規則當成現代一切飲食選擇的許可或義務；不否定素食倫理、各傳承附加戒規，也不把所核兩傳承推為所有律藏全文一致。",
    "topics": [
      "素食",
      "三淨肉",
      "MN 55",
      "梁武帝",
      "Kieschnick",
      "S15"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C15-002-R9-01"
    ]
  },
  {
    "id": "E24",
    "legacyAnchor": "s-chan",
    "type": "R/P4",
    "author": "SEP (Chan Buddhism)；John McRae (2003)；Albert Welter；釋惠敏 (2013)",
    "title": "禪宗祖師世系建構、《寶林傳》到《天聖廣燈錄》「拈花微笑」斷層及敦煌／1310 版《壇經》",
    "year": "2000–2013",
    "lang": "English / Traditional Chinese",
    "locator": "SEP entries/buddhism-chan；《正觀》65 (2013): 5–60；801《寶林傳》；1004《景德》；1029/1036《天聖廣燈錄》；IDP Or.8210/S.5475；BnF Coréen 110",
    "url": "https://plato.stanford.edu/entries/buddhism-chan/",
    "altUrl": "https://dlbs.liberal.ntu.edu.tw/DLMBS/search/search_detail.jsp?comefrom=periodical&seq=390273",
    "extraUrls": [
      "https://idp.bl.uk/collection/C4D4682ACF944CAF9378F5C5701576A0/"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "SEP 條目完整閱讀並結合釋惠敏（2013《正觀》65，DLBS seq=390273 目錄）、McRae (2003) 與 Welter 書誌（後數者專著／全文尚未逐頁閱讀，故整組不升格為 FULLTEXT_CHECKED 而誠實列 ABSTRACT_ONLY）。「拈花微笑」與迦葉付法首度結合見於北宋《天聖廣燈錄》，《寶林傳》現存殘本無此故事。敦煌 Or.8210/S.5475 展示早期簡本（IDP 受反爬蟲保護 ACCESS_BLOCKED，不繞過），BnF 1310 高麗刻本僅供後世版演對比，絕非敦煌替身。",
    "summary": "同時兼顧文獻史實與哲學象徵意涵。",
    "rights": "SEP Open / NTU DLBS / IDP official link / BnF Public Domain (1310 print)",
    "supports": "證明禪宗二十八祖全譜系與拈花情節形成於唐宋中國禪林。",
    "doesNotSupport": "不構成對禪宗心性哲學價值的否定，亦不證明編纂者必存惡意。",
    "topics": [
      "禪宗",
      "拈花微笑",
      "寶林傳",
      "景德傳燈錄",
      "天聖廣燈錄",
      "壇經",
      "達摩",
      "S16"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E25",
    "legacyAnchor": "s-tibet",
    "type": "R/H",
    "author": "Christian Wedemeyer (2012)；Cambridge Buddhism & Constitutional Law (Himalayan Asia)；OUP 藏傳史摘",
    "title": "印度密教符號學、吐蕃桑耶寺碑銘、伏藏批判（薩迦班智達）與轉世／金瓶掣籤制度",
    "year": "2012–2017",
    "lang": "English",
    "locator": "Wedemeyer, Making Sense of Tantric Buddhism (2012)；Cambridge Himalayan Asia；OUP Historical Sketch (61799)",
    "url": "https://www.cambridge.org/core/books/buddhism-and-comparative-constitutional-law/himalayan-asia/10146D1BD089C99893970DAAB4EDD31A",
    "altUrl": "https://www.samyeinstitute.org/wiki/terma/",
    "extraUrls": [
      "https://academic.oup.com/edited-volume/61799/chapter-abstract/546327410"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "肯定吐蕃約 779 建桑耶寺及後弘期譯存大量印度已佚失中觀／因明／密續文獻之極高史料價值；同時區分伏藏（11世紀桑傑喇嘛起，曾受薩迦班智達批判）與轉世信念無法以歷史實證驗證（samyeinstitute.org 標記為宗派自述，OUP/Cambridge 據摘要驗證）。",
    "summary": "恢復 v1.1 原 OUP 西藏史摘要連結並嚴格分離史實制度與宗教信念。",
    "rights": "Cambridge / OUP abstracts / Samye Institute (labeled sectarian self-description)",
    "supports": "確立藏傳文獻承載印度後期佛教之關鍵歷史地位及政教制度演化史。",
    "doesNotSupport": "不支持將所有藏傳因素一概歸為苯教，亦不驗證轉世唯心實有。",
    "topics": [
      "密宗",
      "藏傳",
      "伏藏",
      "轉世",
      "金瓶掣籤",
      "桑耶寺",
      "Wedemeyer",
      "S17"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E26",
    "legacyAnchor": "s-fogelin",
    "type": "R/A",
    "author": "Lars Fogelin (2015)；Tansen Sen (2015)；CHIBS 開寶藏研究",
    "title": "印度北方寺院衰退研究（Fogelin）、跨歐亞佛教貿易交流（Sen）與《開寶藏》選錄篩選",
    "year": "2015",
    "lang": "English / Chinese",
    "locator": "Fogelin (OUP 2015), ch.6 pp.180–201、ch.7 pp.202–224（摘要）；Sen, Cambridge World History；CHIBS chbj1808（開寶藏 971–983）",
    "url": "https://academic.oup.com/book/7301",
    "altUrl": "https://www.chibs.edu.tw/ch_html/chbj/18/chbj1808.htm",
    "extraUrls": [
      "https://www.cambridge.org/core/books/cambridge-world-history/spread-of-buddhism/3FDC0DD76C76AF2CFA056ACD9E620C66",
      "https://academic.oup.com/book/7301/chapter-abstract/152034877",
      "https://academic.oup.com/book/7301/chapter-abstract/152036987"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "Fogelin 第6、7章公開摘要討論居士支持、宗教融合、土地財富集中及入侵等機制；不據摘要確認原報告七因素逐項皆出自作者。Sen 與 CHIBS 的既有研究索引保留。",
    "summary": "同時承載原 `#s-sen` 與 `#s-fogelin` 雙錨點。2026-12-01 直接核讀 Fogelin 第6、7章公開摘要；未取得章節全文或驗證原報告七因素的完整因果鏈。",
    "rights": "OUP / Cambridge citations / CHIBS Open Access",
    "supports": "展示經濟、政治及藏經編輯如何造成歷史知識「存活者偏差」。",
    "doesNotSupport": "不為古代戰亂毀損編造未有檔案支持的具體量化數字。",
    "topics": [
      "那爛陀",
      "超戒寺",
      "Fogelin",
      "Tansen Sen",
      "開寶藏",
      "滅佛",
      "存活者偏差",
      "S18"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E27",
    "legacyAnchor": "s-japan",
    "type": "R/H",
    "author": "Richard M. Jaffe (2001)",
    "title": "日本近現代僧侶肉食妻帶與寺院制度研究（Jaffe 2001）",
    "year": "2001",
    "lang": "English",
    "locator": "Neither Monk nor Layman, Princeton UP (DOI 10.2307/j.ctt6wqgk1)；1872 太政官 133 號佈告",
    "url": "https://www.jstor.org/stable/j.ctt6wqgk1",
    "altUrl": "https://doi.org/10.2307/j.ctt6wqgk1",
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "1872 年法令係明治政府取消國家層級對僧侶婚食之刑事管制，而非強制結婚；親鸞與淨土真宗早已婚配，而德川檀家戶籍制塑造家族寺院經濟（專著全本屬付費檢索，僅依公開介紹與書目驗證）。",
    "summary": "區分制度受政治法令長期塑形與日本宗派內部實際差異。",
    "rights": "Princeton UP / JSTOR abstract citation",
    "supports": "解釋印度戒律理想與近現代日本常見寺院形態巨大差異之制度根源。",
    "doesNotSupport": "不能推論「日本全無守持獨身之僧尼或失去所有禪修精神」。",
    "topics": [
      "日本佛教",
      "親鸞",
      "淨土真宗",
      "肉食妻帶",
      "Jaffe",
      "S19"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E28",
    "legacyAnchor": "s-nuns",
    "type": "R/P3",
    "author": "Bhikkhu Anālayo；Ute Hüsken；《比丘尼傳》T2063；AN 8.51；Bhutan Nuns Foundation (2022, 2025)；Tricycle / Sakyadhita",
    "title": "女性受戒史：《八敬法》、429/433 南京傳戒、當代復戒爭論與 2022/2025 不丹大戒",
    "year": "429–2025",
    "lang": "English / Pāli / Classical Chinese",
    "locator": "AN 8.51；T50, no. 2063；Anālayo validity.pdf & bhikkhuniordination.pdf；Bhutan 2022 (144) & Nov 2025 (265 / ~270, 14國)",
    "url": "https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/validity.pdf",
    "altUrl": "https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/bhikkhuniordination.pdf",
    "extraUrls": [
      "https://suttacentral.net/an8.51",
      "https://bhutannuns.org/bhutan-nuns-foundation-2nd-bhikkhuni-ordination-2025/",
      "https://tricycle.org/article/bhikshuni-lineage-restored-in-bhutan/",
      "https://sakyadhita.org/ordination-issue/",
      "https://www.buddhistdoor.net/features/reflections-from-the-historic-gelongma-ordination-in-bhutan/"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "已全文閱讀 Anālayo（validity.pdf／bhikkhuniordination.pdf）、AN 8.51、BNF (2025)、Tricycle 與 Sakyadhita（200 OK）；但因《比丘尼傳》T2063 本組原僅定位章節（另見 E62 指定三傳原文核讀）、Hüsken 論著尚未逐頁閱讀全文且 Buddhistdoor 回傳 403 WAF，整組誠實維持 ABSTRACT_ONLY 而不混充整組已讀全文。2025 不丹授戒主辦方報告 265 位（媒體有作近 270 位），各派承認度不同。",
    "summary": "忠實呈現「授戒事件真實發生」與「傳統律學合律性存在長期分歧」。",
    "rights": "Univ. of Hamburg Open PDFs / SuttaCentral / BNF / Tricycle / Sakyadhita",
    "supports": "跨區域受戒接力史實與當代女眾受戒律學爭點並陳。",
    "doesNotSupport": "本站不替任何宗派裁定哪種受戒有效。",
    "topics": [
      "比丘尼",
      "八敬法",
      "AN 8.51",
      "南京",
      "不丹",
      "Anālayo",
      "Tricycle",
      "Sakyadhita",
      "S20"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E29",
    "legacyAnchor": "s-modern",
    "type": "R/E",
    "author": "David L. McMahan (2008, OBO)；Erik Braun (2013)；C. Pierce Salguero (2026)；PMC11300403 (2024)",
    "title": "佛教現代主義、殖民改革、世俗正念與禪修不良經驗（McMahan / Braun / Salguero / PMC）",
    "year": "2008–2026",
    "lang": "English",
    "locator": "OUP 2008 (book/36354)；OBO (10.1093/obo/9780195393521-0041)；Braun 2013；Salguero 2026；PMC11300403",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11300403/",
    "altUrl": "https://academic.oup.com/book/36354",
    "extraUrls": [
      "https://doi.org/10.1093/obo/9780195393521-0041"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "PMC11300403 (FULLTEXT_CHECKED) 檢討正念與心理健康研究之文化限制及安全界線；McMahan、Braun 與 Salguero 專書（含 OBO DOI HTTP 403）目前據公開介紹／摘要核對，闡明「重理性禪修、輕超自然儀式」形象與19–20世紀殖民現代性之交互建構。",
    "summary": "降級嚴謹標記：McMahan/Braun/Salguero 專書為 ABSTRACT_ONLY，PMC11300403 為開源已讀。",
    "rights": "PMC Open Access / OUP & Chicago UP citations",
    "supports": "打破「世俗正念等於全部古佛教」及「靜坐完全零風險」神話。",
    "doesNotSupport": "不把禪修視為醫療替代方案，亦不否定其在特定條件下對減壓與專注力的助益。",
    "topics": [
      "佛教現代主義",
      "正念",
      "內觀",
      "McMahan",
      "Braun",
      "Salguero",
      "PMC11300403",
      "S21"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E30",
    "legacyAnchor": "s-tw",
    "type": "R/H",
    "author": "Charles B. Jones (1999)；Marcus Bingenheimer (2004)；Richard Madsen (2007)；Pei-ying Lin / 林佩瑩 (2020)",
    "title": "臺灣佛教四期形成史：清代齋教民間、日治（1895–1945）、戰後整合與現代人間佛教組織",
    "year": "1999–2020",
    "lang": "English / Chinese",
    "locator": "DLBS seq 130480 (Jones 1999)；UC Press (Madsen 2007)；Religions 11(2):61 (Lin 2020)；NTU Taiwanese Buddhism Portal (bit.htm)",
    "url": "https://doi.org/10.3390/rel11020061",
    "altUrl": "https://buddhism.lib.ntu.edu.tw/museum/TAIWAN/md/bit/bit.htm",
    "extraUrls": [
      "https://dlbs.liberal.ntu.edu.tw/DLMBS/en/search/search_detail.jsp?seq=130480",
      "https://www.ucpress.edu/books/democracys-dharma/paper"
    ],
    "retrieved": "2026-11-28",
    "access": "ABSTRACT_ONLY",
    "excerpt": "恢復 v1.1 之 NTU DLBS Jones 記錄、UC Press Madsen 書頁及 NTU 臺灣佛教史入口（全部 HTTP 200），搭配 Lin (2020) MDPI 開源論文解析日治時期女眾教育與齋堂轉型。",
    "summary": "呈現清代至當代臺灣佛教四重歷史累積（Jones/Madsen 專書部分標 ABSTRACT_ONLY，Lin 2020 論文可公開取閱）。",
    "rights": "MDPI CC BY / NTU DLBS / UC Press / UH Press",
    "supports": "說明今日臺灣民間佛道融合、大型人間佛教團體與多語傳承並興的多層歷史緣起。",
    "doesNotSupport": "不得拿現代機構建築實景照片當作戰後初期原始史料。",
    "topics": [
      "臺灣佛教",
      "人間佛教",
      "印順",
      "太虛",
      "佛光山",
      "慈濟",
      "法鼓山",
      "日治",
      "S21"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E31",
    "legacyAnchor": "s-lib",
    "type": "R/A",
    "author": "SuttaCentral / CBETA / CBC@ / 臺大佛學數位圖書館 / Sydney / LOC / SEP / OUP / Cambridge / 本站 GitHub",
    "title": "核心公開佛典與佛學研究基礎資料庫暨本計畫公開儲存庫（含問題追蹤 Issues 入口）",
    "year": "持續更新",
    "lang": "Multi-lingual",
    "locator": "10 institutional portals + github.com/t14210184/The-Naked-Dhamma",
    "url": "https://suttacentral.net/",
    "altUrl": "https://cbetaonline.dila.edu.tw/",
    "extraUrls": [
      "https://github.com/t14210184/The-Naked-Dhamma",
      "https://github.com/t14210184/The-Naked-Dhamma/issues"
    ],
    "retrieved": "2026-11-28",
    "access": "PRIMARY_CHECKED",
    "excerpt": "統合十座原始研究資料庫及本開源專案勘誤通道（恢復 v1.1 GitHub Repo 與 Issues 連結）；嚴守「電子收錄不等於真偽認證、工具不能取代文獻查證」。",
    "summary": "第 22 站研究工具與全站勘誤入口。",
    "rights": "Respective institutional terms",
    "supports": "讓一般讀者與專業研究者能自主復核本網站任何條目並回報勘誤。",
    "doesNotSupport": "僅列入口網址不足以單獨證明個別命題為真。",
    "topics": [
      "資料庫",
      "SuttaCentral",
      "CBETA",
      "CBC@",
      "臺大佛學",
      "GitHub",
      "勘誤",
      "S22"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E32",
    "legacyAnchor": "s-abhidhamma-formation",
    "type": "P4",
    "author": "巴利《法集論》《論事》；提婆設摩造、玄奘譯《阿毘達磨識身足論》；CBETA 大正藏書目",
    "title": "兩套論藏的十四種書目與三個原典對讀：分類、補特伽羅、三世存在",
    "year": "部派佛教形成期；漢譯年代與原作形成期分開",
    "lang": "Pāli / Classical Chinese",
    "locator": "Dhammasaṅgaṇī ds1.1:1.1–3.1；Kathāvatthu kv1.1:1.1–2.7、kv1.6:1.1–3.6；T26n1539 531a05–b16、537b02–24；T26n1536–1540、1542、1544 書目",
    "url": "https://suttacentral.net/kv1.6",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T1539",
    "extraUrls": [
      "https://suttacentral.net/kv1.1",
      "https://suttacentral.net/ds1.1",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T26/T26n1539.xml"
    ],
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "《法集論》分善、不善、無記三類；《論事》1.1 對實義上的補特伽羅作辯難，1.6 質疑過去未來皆有；《識身足論》開首反駁過去未來無、現在無為有的主張，又記補特伽羅論者與性空論者的辯問。",
    "summary": "兩套七論不是一一相同的書目。確切原典例證既有共同分析方法、共享辯題，又有不同論證立場；這是後期論典的限定原文查核，不是早期經藏平行經。",
    "rights": "古典原文；SuttaCentral Mahāsaṅgīti／CBETA 電子版，各依其來源條件",
    "supports": "支持部派間論藏有不同編成、分類與論辯，並與經藏已有的法數及問答傳統相連。",
    "doesNotSupport": "不能由兩套書目不同直接推論每一段都不可能源於早期教導；不能把譯者署名、宗派自稱或七部數目當成歷史作者與確切定稿年代；未逐卷校完十四部論。",
    "topics": [
      "阿毘達磨",
      "論藏",
      "論事",
      "識身足論",
      "部派",
      "S11"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E33",
    "legacyAnchor": "s-core-variants",
    "type": "P1",
    "author": "巴利《相應部》《長部》；漢譯《雜阿含》《長阿含》《中阿含》",
    "title": "中道、三學、解脫與不同緣起公式的原典對讀",
    "year": "傳世巴利本；漢譯東晉、劉宋",
    "lang": "Pāli / Classical Chinese",
    "locator": "SN12.15:2–3／SA301 T02.85c17–86a03；DN33:1.10.114–115／DA9 T01.50a28–50b01；SN22.59:11.2–12.3／SA34 T02.7c27–8a04；SN12.2:2／DN15:2.1–3.1／DA13 T01.60b13–29／MA97 T01.578b23–c05",
    "url": "https://suttacentral.net/sn12.15",
    "altUrl": "https://suttacentral.net/sa301",
    "extraUrls": [
      "https://suttacentral.net/dn33",
      "https://suttacentral.net/da9",
      "https://suttacentral.net/dn15",
      "https://suttacentral.net/da13",
      "https://suttacentral.net/ma97",
      "https://suttacentral.net/sn12.2"
    ],
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SN12.15／SA301 以有、無二邊與苦生滅談正見；DN33／DA9 共列增上戒、心、慧；SN22.59／SA34 記五比丘漏盡心得解脫。DN15:3.1 的識與名色相依、名色緣觸，與 DA13 的十二支全列不同。",
    "summary": "分開考察同一教義的具體語境及版本差異。MA97 開首的受字依 CBETA 校注對應取義，不能望文把它與後段覺受混為同一支。",
    "rights": "SuttaCentral Mahāsaṅgīti／CBETA 電子版",
    "supports": "支持跨傳承中道、三學與解脫教導；早期傳世緣起公式確有長短與組織差異。",
    "doesNotSupport": "不可把 SN12.15 的有無二邊與 SN56.11 的欲樂、苦行二邊混同；現存公式的差異不能決定哪一條最先出現，亦不能當作可實測的物理定律。",
    "topics": [
      "中道",
      "三學",
      "阿羅漢",
      "十二支緣起",
      "異文",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-004-R9-01"
    ]
  },
  {
    "id": "E34",
    "legacyAnchor": "s-six-vinaya",
    "type": "P1",
    "author": "六傳承比丘戒本；SuttaCentral Mahāsaṅgīti、CBETA XML",
    "title": "六傳承比丘四波羅夷戒：七個戒本的原典定位與異文",
    "year": "傳世戒本；不同翻譯與編纂年代",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利 pli-tv-bu-pm:9.1–12.4；T1429 T22.1015c06–21；T1422a T22.195a08–20；T1422b T22.200c20–201a06；T1436 T23.471a04–21；T1426 T22.549b27–549c24；T1454 T24.501a08–25",
    "url": "https://suttacentral.net/pli-tv-bu-pm",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T1429",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T1422a",
      "https://cbetaonline.dila.edu.tw/zh/T1422b",
      "https://cbetaonline.dila.edu.tw/zh/T1436",
      "https://cbetaonline.dila.edu.tw/zh/T1426",
      "https://cbetaonline.dila.edu.tw/zh/T1454"
    ],
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：七本皆見未捨戒而行性交、達重罪條件的不與取、故意斷人命或致死、虛稱殊勝證法四類重戒；第四條均除增上慢。細部要件、語句和附帶敘事不同。",
    "summary": "六傳承、七戒本各四條的直接原典定位；化地部兩戒本不重複計為獨立傳承。詳見第11站及研究頁逐條矩陣（包含各電子版 blob）。2026-12-01 重新讀回七本指定條文；六個舊漢譯 CBETA blob 回傳 404，改採官方儲存庫列出的六個可實讀 XML 固定版本，四條定位與異文摘要核對一致。巴利原 blob 仍可讀。舊版不可取回並不證明其經文有誤；不稱新舊 XML 逐字相等。",
    "rights": "古典文本；電子版依 SuttaCentral Mahāsaṅgīti 與 CBETA 來源條件；僅列定位與研究摘要",
    "supports": "支持跨傳承共享四項比丘重戒骨架，並可查明具體異文及各自後果用語。",
    "doesNotSupport": "不證明六部廣律全文、戒條數量、例外或制度完全一致；不能直接證明佛世制戒故事的精確日期或據此裁定現代個案。",
    "topics": [
      "比丘戒本",
      "波羅夷",
      "六律藏",
      "增上慢",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-006-R9-01"
    ]
  },
  {
    "id": "E35",
    "legacyAnchor": "s-council-primary",
    "type": "P3",
    "author": "《島史》（Oldenberg 校本及譯文）；《大史》（Geiger 譯文）；玄奘、辯機《大唐西域記》",
    "title": "第三次與兩種第四次結集：編年史及旅行記原典限定對讀",
    "year": "古代斯里蘭卡編年史；7世紀漢文旅行記；1879／1912 校譯",
    "lang": "Pāli / Classical Chinese / English",
    "locator": "《島史》VII.39–43、49–59、XX.19–21；《大史》XXXIII.100–101；T2087 T51.0886b23–c19、0887a05–15（CBETA XML blob 4b8759598a03254a7dc73e57ab0cc27d2a97f82c）",
    "url": "https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/20-Tissa.htm",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T2087",
    "extraUrls": [
      "https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/07-Third-Council.htm",
      "https://www.vipassana.org/resources/mahavamsa/mhv33.html"
    ],
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定研究摘要：《島史》VII 記目犍連子帝須、《論事》、千人與九個月；XX 與《大史》XXXIII 記三藏及註釋由口傳轉為書寫。玄奘則記迦膩色迦王召集賢聖，編釋三藏並刻赤銅板。",
    "summary": "直接閱讀《島史》巴利校本及譯文、《大史》英譯與《大唐西域記》漢文指定段落；分離阿育王碑銘、斯里蘭卡書寫傳統與迦濕彌羅編釋傳統。兩史書所核段落未稱第四次結集。",
    "rights": "古典文本；Oldenberg 1879、Geiger 1912；CBETA 電子版。此處只列定位及自撰研究摘要。",
    "supports": "核證各傳統實際記載的不同事件及內容，為 SRC-HIST-L0178 的限定文本核證提供直接證據。",
    "doesNotSupport": "不證明會議確切年份、與會人數、阿盧寺會址、銅板實物、今日經論當時全部定稿或編年史神異敘事。E16 的現代期刊摘要另保留原存取分級。",
    "topics": [
      "結集",
      "島史",
      "大史",
      "大唐西域記",
      "編年史",
      "S10"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E36",
    "legacyAnchor": "s-srilanka-primary",
    "type": "P3",
    "author": "法顯《高僧法顯傳》；玄奘、辯機《大唐西域記》；Vēḷäikkāra 石碑及 Parakkama-Bāhu I Gal-Vihāra 石刻（Wickremasinghe 校譯）",
    "title": "斯里蘭卡僧團多元與統合：兩漢文行記、兩件石刻的原典校讀",
    "year": "5世紀行記、7世紀旅行記；12世紀碑銘；1912–27 校譯",
    "lang": "Classical Chinese / Sinhala / Tamil / English",
    "locator": "T2085 T51.0864c23–27、0865b12–16、0865c24–26（blob d8c94090727f3131aa2912b7b3057f2de9b7e5b6）；T2087 T51.0934a14–19（blob 4b8759598a03254a7dc73e57ab0cc27d2a97f82c）；IN03103 行5–15、16–21；IN03104 行9–18、18–24、25–30",
    "url": "https://siddham.network/inscription/in03104/?section=translation",
    "altUrl": "https://siddham.network/inscription/in03103/?section=translation",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T2085",
      "https://cbetaonline.dila.edu.tw/zh/T2087",
      "https://doi.org/10.60018/AcAsVa.lrct5018"
    ],
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定研究摘要：法顯記無畏山寺五千僧、大寺三千僧並取得彌沙塞律、長阿含、雜阿含及雜藏；玄奘所載大寺與無畏山寺對大乘態度不同。較早 Vēḷäikkāra 碑記三僧團整頓及請阿羅摩那僧；Gal-Vihāra 碑記三僧團合一與僧團制定的學習、修行規則。",
    "summary": "直接讀回兩個 CBETA 原典指定段及兩碑公開校譯。區分法顯在島上求得文本、玄奘轉述島上情況、較早政治整頓及波羅迦羅摩跋訶一世的統合政令。Deeg 2024 的出版社摘要另供研究索引，未將其標為全文已讀。",
    "rights": "古典原文及公開碑銘校譯；只重述指定材料並列可查來源，未重製原物照片。",
    "supports": "直接支持多個僧團並立、跨傳承文本交流及十二世紀王權參與制度統合；現存碑銘也可辨識制度重整的具體規範。",
    "doesNotSupport": "碑銘之王室自述不證明政令全面執行；不證明無畏山寺全部典籍銷毀、僧人皆奉同一教義，亦不證明法顯所取四種文獻全部出自同一寺。IN03104 未在本次親驗石面原字，且不以其附帶的阿育王故事證明第三次結集細節。",
    "topics": [
      "斯里蘭卡",
      "大寺",
      "無畏山寺",
      "三僧團",
      "王權",
      "碑銘",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E37",
    "legacyAnchor": "s-ordination-letters",
    "type": "P3",
    "author": "1756 暹羅使臣書信與羯磨殘文（Jacqueline Filliozat, 2021 校錄）；1801 緬甸僧王 Ñāṇābhivaṃsa 書信（Jens W. Borgland, 2025 英譯）",
    "title": "1756 暹羅書信與 1801 緬甸僧王書信：跨海受戒、文書與建派年份分離",
    "year": "1756／1801 文書；2021／2025 公開校譯",
    "lang": "Pāli / English",
    "locator": "JOCBS 21 (2021), pp.44–45、51–52（fols 1–4）、65–67（fols 34–37）；JPTS 36 (2025), §5.2 p.33、§§14–21 pp.42–45、§33",
    "url": "https://jocbs.org/index.php/jocbs/article/download/246/340",
    "altUrl": "https://hasp.ub.uni-heidelberg.de/journals/jpts/article/download/28259/27650/57502",
    "retrieved": "2026-11-30",
    "access": "PRIMARY_CHECKED",
    "excerpt": "指定校錄及譯文摘要：1756 暹羅書信涉及外交使團，其附存羯磨殘文記雙式三皈、依止、受具資格問答。1801 緬甸僧王書信記六名沙彌於同日受具、另一人後受具；研究者換算約為1800-10-30、1801-04-24。",
    "summary": "直接核讀暹羅文書指定巴利轉寫及緬甸書信指定英譯。1753 首次復戒日期來自 Filliozat pp.44–45 所引研究，不是1756書信本身的事件日期。Borgland §5.2 揭示最後一人受具日期約在書信自述完成日次日，故日期換算保留不確定性。",
    "rights": "公開期刊校譯；僅列出處及自撰研究摘要，不重製原件或現代全文。",
    "supports": "具體支持18至19世紀跨境僧團交流、受戒規範傳遞及赴緬實際受具；分開文書年份、受戒事件與後續制度建立。",
    "doesNotSupport": "未親驗兩封原件全部字形；1801材料係現代英譯，非本次巴利原字校勘。1753首次復戒與1803建派及種姓限制政令需各自來源；不以這兩份文書證明全島一切佛法中斷、全部經典重造或判決今日任何戒脈有效性。",
    "topics": [
      "斯里蘭卡",
      "暹羅",
      "緬甸",
      "具足戒",
      "書信",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E38",
    "legacyAnchor": "s-vinaya-institutions",
    "type": "P1",
    "author": "六傳承廣律；SuttaCentral Mahāsaṅgīti、漢譯傳本電子閱讀",
    "title": "六傳承廣律制戒十利與巴利金錢捨墮程序",
    "year": "古代傳世律藏；現存版本年代各異",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利 pli-tv-bu-vb-pj1:5.11.31–32、np18:1.28.1、2.5–2.52、2.59.1–63；T1421、T1425、T1428、T1435、T1442 各卷1指定十利段落",
    "url": "https://suttacentral.net/pli-tv-bu-vb-pj1",
    "altUrl": "https://deerpark.app/cbeta/T1428/1",
    "extraUrls": [
      "https://suttacentral.net/pli-tv-bu-vb-np18",
      "https://deerpark.app/cbeta/T1428/1",
      "https://deerpark.app/cbeta/T1421/1",
      "https://jnbooks.oss-cn-qingdao.aliyuncs.com/books/cbeta2016html/T/%E5%8D%81%E8%AA%A6%E5%BE%8B%20T1435.html",
      "https://zh.wikisource.org/zh-hant/%E6%91%A9%E8%A8%B6%E5%83%A7%E7%A5%87%E5%BE%8B/%E5%8D%B7%E7%AC%AC_01",
      "https://deerpark.app/cbeta/T1442/1",
      "https://cbetaonline.dila.edu.tw/zh/T1435",
      "https://cbetaonline.dila.edu.tw/zh/T1425"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：六傳承均有十項制戒利益的列舉，排列與末項不同；大眾部的十利問答位置及首戒敘事人物亦異。巴利金銀戒分別規範自己取、使人取、接受為自己存放，並記載捨物與僧團程序。",
    "summary": "直接讀取巴利原文兩段固定 blob；漢譯五本實讀卷1指定段落（其中兩本為可讀文字鏡像）。明列各自定位與限制，見第11站廣律工作台。",
    "rights": "古典原文電子版；本館僅列原典定位、短語和自撰研究摘要，不重製現代校譯或整部律藏。",
    "supports": "支持共同制戒目的的文本對讀、戒條與制戒故事分離，以及巴利律確有個人財物處置和僧團任命程序。",
    "doesNotSupport": "不證明佛世制戒事件的精確年代、異文形成時間、五部漢譯金銀戒程序相同、現代寺院一切財務均違律或現代戒脈效力。漢文未核固定 XML 字形與整卷，財產制度尚未完成六部逐條比對。",
    "topics": [
      "廣律",
      "制戒十利",
      "金銀戒",
      "僧團決議",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E39",
    "legacyAnchor": "s-vinaya-money-comparison",
    "type": "P1",
    "author": "六傳承比丘廣律；SuttaCentral、CBETA 公開電子文本與 SAT",
    "title": "六部廣律金銀收受、捨墮處置與財物界線的指定段落比較",
    "year": "傳世律藏；文本形成及翻譯年代各異",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利 np18:1.28.1、2.5–52、2.59.1–63；T1428卷8第18、19事；T1421卷5第29、30事；T1435卷7第18事；T1425卷10生色似色戒；T1442卷21捉金銀等學處第18",
    "url": "https://suttacentral.net/pli-tv-bu-vb-np18",
    "altUrl": "https://deerpark.app/cbeta/T1428/8",
    "extraUrls": [
      "https://zh.wikisource.org/wiki/彌沙塞部和醯五分律/卷第_05",
      "https://deerpark.app/cbeta/T1435/7",
      "https://deerpark.app/cbeta/T1425/10",
      "https://deerpark.app/cbeta/T1442/21",
      "https://21dzk.l.u-tokyo.ac.jp/SAT/ddb-sat2.php?key=%E4%BE%86&mode=detail&useid=1421_%2C22%2C0037",
      "https://zh.wikisource.org/zh-hant/根本說一切有部毘奈耶/卷第_21"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：六本皆有金銀收受及使他人收受的限制。五分律的僧中捨、十誦律的幣材罪級、大眾部無盡物和法藏部淨人處置等不可混成單一程序。",
    "summary": "依第11站六部廣律指定段落逐項比較戒條、違犯與處理、例外及材料缺口；巴利固定電子版原文，漢譯公開原典電子閱讀或明示鏡像，五分律指定處分另以 SAT T22.37a05–26 核對。",
    "rights": "古典原文；僅提供定位、原典閱讀入口及自撰研究摘要，未嵌入現代校勘全文。",
    "supports": "支持跨部派對個人收受貴金屬財物及使人收受的共同限制、相應的捨墮制度，以及不同財物種類、用途、淨人或僧團處置的差異。",
    "doesNotSupport": "不證明六本制度一字不差、其規定全部同時成立於佛世、僧團禁止一切公有財物、或任何特定當代金融交易的戒律裁決。漢譯指定段落未完成固定 XML 逐字校勘；根有完整捨悔流程另待核。",
    "topics": [
      "廣律",
      "捨墮",
      "財產",
      "淨人",
      "羯磨",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-008-R9-01"
    ]
  },
  {
    "id": "E40",
    "legacyAnchor": "s-vinaya-uposatha-comparison",
    "type": "P1",
    "author": "六傳承比丘律與羯磨文獻；SuttaCentral、CBETA 公開電子文本",
    "title": "六傳承布薩人數與僧團作法的指定段落比較",
    "year": "傳世律藏；文本形成及翻譯年代各異",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利 Kd2:26.1–10；T1428卷36說戒揵度下；T1421卷18布薩法；T1435卷22布薩法；T1425卷27四布薩、四說；T1453 T24.469a17–b24",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "altUrl": "https://deerpark.app/cbeta/T1428/36",
    "extraUrls": [
      "https://deerpark.app/cbeta/T1421/18",
      "https://hermit.place/zh-TW/canon/t/t23n1435/juan-22/",
      "https://hermit.place/zh-TW/canon/t/t22n1425/juan-27/",
      "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0469a21",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/vinaya/pli-tv-kd/pli-tv-kd2_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T24/T24n1453.xml"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "研究摘要：指定六傳承材料都有四人誦戒、二三人相向與一人自行作法的共同結構。不同作法的宣告、缺席及憶罪等條件須分本核查。",
    "summary": "比丘布薩人數對讀；巴利固定電子版 blob 82dc229964497c1fa32a14434f13b2d8b1ccac02，根有百一羯磨 CBETA XML blob ee9aee049028434587335b2ff6ba5ad71d6a7424；其他四漢譯以指定卷公開原典電子閱讀或明示鏡像。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典原文；僅提供定位、原典閱讀入口及自撰研究摘要，未嵌入現代校勘全文。",
    "supports": "支持六傳承布薩規範具有依人數變更作法的共同骨架；支持個別傳本區分布薩定數、缺席傳達及其他作法的必要性。",
    "doesNotSupport": "不證明六本儀軌完全一致、所有羯磨都只要四人、缺席傳達可任意替代到場，亦不裁定當代僧團的宗教或法律效力。四漢譯尚未固定XML校勘。",
    "topics": [
      "布薩",
      "波羅提木叉",
      "羯磨",
      "僧團定數",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-009-R9-01"
    ]
  },
  {
    "id": "E41",
    "legacyAnchor": "s-vinaya-quorum",
    "type": "P1",
    "author": "巴利律、四分律、摩訶僧祇律、百一羯磨與另兩部指定受戒材料",
    "title": "羯磨定數、受戒與出罪：四部總表及兩部邊地例外",
    "year": "傳世律藏及羯磨材料，形成與翻譯年代各異",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利 Kd9:4.1–2；T1428卷44瞻波揵度；T1425卷23、24；T1453 T24.468b12–19；T1421卷21；T1435卷56；T1441卷7（另部律學材料）",
    "url": "https://suttacentral.net/pli-tv-kd9",
    "altUrl": "https://deerpark.app/cbeta/T1428/44",
    "extraUrls": [
      "https://deerpark.app/cbeta/T1425/24",
      "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0468b12",
      "https://deerpark.app/cbeta/T1421/21",
      "https://deerpark.app/cbeta/T1435/56",
      "https://deerpark.app/cbeta/T1425/23",
      "https://deerpark.app/cbeta/T1441/7"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "指定段落研究摘要：四部材料明列四、五、十、二十人的不同作法條件；五分律與十誦律另見邊地五人受具開許。各本的其他羯磨及足數資格並非全部相同。",
    "summary": "直接核對巴利 Kd9 固定 blob 774537dc26f65ebebc6ee14016af2fe870aaf2b2、CBETA T1453 固定 blob ee9aee049028434587335b2ff6ba5ad71d6a7424 及四部漢譯指定卷公開文本；另讀 T1441 卷7，不當成 T1435 同段。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典原文電子版；僅提供精確定位、原典入口及自撰摘要。",
    "supports": "支持四、五、十、二十人依事分流的跨傳承規範，以及邊地受具的特定開許、足數資格及程序另有要求。",
    "doesNotSupport": "不證明六部完整定數總表已逐條校勘、各派羯磨完全一致、古代中地即現代中國、任何現代地區必然可用五人受戒或當代戒脈有效性。",
    "topics": [
      "羯磨",
      "具足戒",
      "自恣",
      "出罪",
      "定數",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-010-R9-01"
    ]
  },
  {
    "id": "E42",
    "legacyAnchor": "s-thai-sangha-act-1902",
    "type": "P3",
    "author": "暹羅拉瑪五世僧團法（R.S.121）；泰國國家佛教辦公室公開重排本",
    "title": "1902年暹羅僧團法：指定條文與國家治理界線",
    "year": "1902（R.S.121）；現代重排 PDF",
    "lang": "Thai",
    "locator": "1902 僧團法前言及第1–7條，國家佛教辦公室重排PDF第1–2頁（已逐頁讀圖）；皇家公報書目卷19第13期頁214–223（1902-06-29，原始掃描本輪未取回）",
    "url": "https://law.onab.go.th/th/file/get/file/20210721391a9037e153158d1a8519b06b6e0f69203300.pdf",
    "altUrl": "https://commons.wikimedia.org/wiki/File:%E0%B8%9E%E0%B8%A3%E0%B8%9A_%E0%B8%84%E0%B8%93%E0%B8%B0%E0%B8%AA%E0%B8%87%E0%B8%86%E0%B9%8C_%E0%B9%91%E0%B9%92%E0%B9%91_(%E0%B9%91).pdf",
    "extraUrls": [
      "https://ratchakitcha.soc.go.th/DATA/PDF/2445/013/214.PDF"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "條文摘要：第1條以各地生效公告為準；第3條保留宗派既有專屬事務並統一共同治理；第4條設共同高階裁決架構；第5–7條區分寺院及土地類型。",
    "summary": "直接讀泰文重排法令第1、2頁，並以網頁截圖核對第1–7條。皇家公報原始檔案入口存取未成功；不聲稱已校原始公報、全法或逐地生效公告。",
    "rights": "歷史法律文本；僅提供公開閱讀入口與自撰條文摘要，不嵌入掃描圖。",
    "supports": "支持近代暹羅以法律重整跨宗派共同治理、寺院分類與宗教財產制度；第1及第3條限制對實施範圍和宗派差異的推論。",
    "doesNotSupport": "不證明1902同日所有地區完成實施、所有宗派教義被消滅、法令更改了巴利經文、地方僧團從此前完全無治理，或此歷史法仍現行有效。",
    "topics": [
      "暹羅",
      "1902",
      "僧團法",
      "國家治理",
      "S12",
      "S18"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E43",
    "legacyAnchor": "s-amarapura-documents",
    "type": "P3",
    "author": "1814殖民政府證書、1829 Vilegoda Puññasara呈請；Kitsiri Malalgoda（1976）轉錄及歷史研究",
    "title": "阿摩羅補羅派形成：受戒、政治承認與種姓分化的文書節錄",
    "year": "1814／1829文書；1976研究",
    "lang": "English",
    "locator": "Malalgoda, Buddhism in Sinhalese Society 1750–1900, pp.97–99（註73–82）、148–149（註12–17）；1814-01-14證書 C.N.A. 5/63/45/(2)；1829-06-04呈請 C.O.416/30 petition 190（書內引錄）",
    "url": "https://noolaham.net/project/810/80970/80970.pdf#page=110",
    "altUrl": "https://noolaham.net/project/810/80970/80970.pdf",
    "extraUrls": [
      "https://doi.org/10.1093/icon/mox049",
      "https://www.academia.edu/32135310"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "所讀文書節錄的摘要：1814證書允許受任者在英屬地使用緬甸授予的榮銜等，受既有規章限制；1829呈請要求本種姓取得其他群體享有的宗教權利。",
    "summary": "直接閱讀1976專書所引1814證書與1829呈請指定節錄及pp.97–99、148–149的論述。1803巴拉皮提亞結界及傳戒、1825宗派正式承認來自作者的歷史研究；2000年代以後的宗派結構不能從這兩份文書直接推定。PDF頁面截圖未取回、原始檔案未取回。",
    "rights": "只提供自撰研究摘要、精確頁碼及文書檔號，不重製現代研究全文或掃描圖。",
    "supports": "支持區分赴緬受具、1803年本島傳戒、1814個人榮銜承認、1825宗派承認及1829仍有種姓權利爭議；後兩份文書直接核讀限所刊節錄。",
    "doesNotSupport": "不證明1764王令原文或年份已核、不裁決各次受具有效性、不證明1803立即消除所有種姓隔閡；1803與1825的原始紀錄未直接取回。",
    "topics": [
      "斯里蘭卡",
      "阿摩羅補羅派",
      "種姓",
      "受戒",
      "殖民治理",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E44",
    "legacyAnchor": "s-mongkut-sima-letter",
    "type": "P3",
    "author": "Vajirañāṇa（後來的拉瑪四世蒙固）及法宗派長老；Petra Kieffer-Pülz（2011）校訂",
    "title": "1844巴利結界書信：重新受戒、水界與羯磨文句的爭論",
    "year": "1844書信；2011校訂",
    "lang": "Pāli / English",
    "locator": "Sīmāvicāraṇa, Introduction §§2–3 pp.xv–xx、§5 pp.xxiv–xxvi；Letter 2 pp.32–33 Se1 CVI / Se2 XXXV、pp.35–38 Se1 CXIII–CXXVI；Reeder 2020/2021 指定段落及Wat Bowonniwet寺史（背景）",
    "url": "https://www.lirilumbini.com/images/lirilumbini/virtual_library_pdf/a_pali_letter_by_petra_kieffer_pulz.pdf",
    "altUrl": "https://doi.org/10.1017/S0026749X20000207",
    "extraUrls": [
      "https://watbowon.org/the-history-of-wat-bowonniwet-vihara/history/",
      "https://www.academia.edu/32135310"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "書信指定巴利段落摘要：重受戒的加固作法並未直接載於經律正文與註釋，但作者認為可類推；作者重視水界，仍區別羯磨文句與集會僧眾清淨的疑慮。",
    "summary": "直接讀2011公開羅馬字巴利校訂本 Letter 2 pp.32–33、35–38 及導論指定段；另讀 Reeder 論文所述1824、約1833、1837與現代寺史1836。兩個日期表述分別保留。PDF頁面截圖失敗，未逐校底本或全文。",
    "rights": "古代近代文書之現代校訂出版；僅列自撰摘要、定位與閱讀入口，不重製校訂全文。",
    "supports": "支持十九世紀暹羅王室相關僧人重整受戒與戒律解釋、跨國論辯及水界見解；書信明言是其師長所持解釋，不等於所有上座部同意。",
    "doesNotSupport": "不能把1844師長主張當成佛世原話或古代經律明文，也不能以當時的宗派見解認證現代受戒、水界或全部泰國僧團皆採相同作法。未讀原件全部字形、1902施行細節另見E42。",
    "topics": [
      "暹羅",
      "蒙固",
      "法宗派",
      "結界",
      "羯磨",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E45",
    "legacyAnchor": "s-vinaya-sima",
    "type": "P1",
    "author": "巴利律、四分律、五分律、十誦律、摩訶僧祇律及根有百一羯磨",
    "title": "僧團結界：界相、共同布薩、界量與交通條件",
    "year": "古代傳世律典及羯磨文獻；各傳本年代不同",
    "lang": "Pāli / Classical Chinese",
    "locator": "Kd2:6.1–2、7.1–2、12.5–7、13.1–2；T1428卷35；T1421卷18；T1435卷22 T23.158b07–17、159a08–22；T1425大正藏卷8 T22.295b12–27、296a16–296b07；T1453 T24.467a17–468a29",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "altUrl": "https://deerpark.app/cbeta/T1428/35",
    "extraUrls": [
      "https://deerpark.app/cbeta/T1421/18",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0158b07",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0295b12",
      "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0467a17"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定核對摘要：六傳承指定段均已直接核讀，見僧團界域、作法或解除程序；各本界量、跨河及水域規範有異。十誦未結界另依聚落或方一拘盧舍；僧祇跨河、河中有洲的作法與避難規則各有條件。",
    "summary": "直接讀巴利 Kd2 固定 blob 82dc229964497c1fa32a14434f13b2d8b1ccac02、CBETA T1453 固定 blob ee9aee049028434587335b2ff6ba5ad71d6a7424、四分卷35及五分卷18公開電子原文；追加十誦 XML blob 58691aad3a043ad8438fdbf54640b135554ce7f3、僧祇 XML blob 7ad27a9ea7b2e962f27712501d855f295a30d60b 指定上下文。依大正藏卷次改正原僧祇卷9定位為卷8；未完成六部整卷逐字對校。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典電子原文；使用自撰摘要、原典定位與來源連結，不重製現代翻譯、XML 全文或版面。",
    "supports": "支持古代僧團以界域組織共同作法、規避跨河及相涉界等實際困難；各本具體界量、交通例外及水域規則需各自閱讀。",
    "doesNotSupport": "不證明六部所有規則相同、古代長度單位可固定換算、指定段核對等於整卷或異本校勘、現代國家寺院產權等同律藏結界或任何當代受戒必然有效。",
    "topics": [
      "結界",
      "布薩",
      "羯磨",
      "水界",
      "界相",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-011-R9-01"
    ]
  },
  {
    "id": "E46",
    "legacyAnchor": "s-vinaya-nuns",
    "type": "P1",
    "author": "巴利律、四分律、五分律、十誦律、摩訶僧祇律、根有雜事及百一羯磨",
    "title": "六傳承比丘尼制度：創立、八敬法異文與受具程序",
    "year": "古代傳世律典及羯磨文獻；各傳本年代不同",
    "lang": "Pāli / Classical Chinese",
    "locator": "Kd20:1.3.15–2.2.15、17.2.4；T1428 T22.923a22–c12、649a02–22；T1421 T22.185c16–186a28、45c26–46a11；T1435 T23.290c22–291a09、293b29–c09、345c08–22、410a21–26；T1425 T22.471a25–475a13指定段；T1451 T24.350b10–352b01指定段；T1453 T24.462b23–463a14",
    "url": "https://suttacentral.net/pli-tv-kd20",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0923a22",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0185c16",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0290c22",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0471a25",
      "https://cbetaonline.dila.edu.tw/zh/T24n1451_p0350b10",
      "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0462b23"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定核對摘要：六傳承保存比丘尼規範的相關材料，創立敘事、八敬法次序與內容、一般授具與例外的文字不完全相同；不得用一種傳本填補另一種。",
    "summary": "前輪 PR 已核巴利 Kd20、四分、五分指定段；本輪直接讀 CBETA 固定 blob：十誦 58691aad3a043ad8438fdbf54640b135554ce7f3、僧祇 7ad27a9ea7b2e962f27712501d855f295a30d60b、根有雜事 e6f9e976a6cee2809c6e69351412d0c498a4e153、百一羯磨 ee9aee049028434587335b2ff6ba5ad71d6a7424。先前三本固定識別及各段見共用比較表。僧祇創立敘事指回線經；未據此宣稱已取得完整創立故事。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典電子原文；使用自撰摘要、原典定位與來源連結，不重製現代翻譯、XML 全文或版面。",
    "supports": "支持不同古律中確有女性出家、八敬法或相關僧團規範與不同受具作法的記載；可對照制度、敘事及異文。",
    "doesNotSupport": "不能證明創立事件全部細節、八敬法逐條原始年代、各本受戒制度完全相同、女性修證的實際結果或任何當代受戒的效力。",
    "topics": [
      "比丘尼",
      "大愛道",
      "八敬法",
      "二部受戒",
      "羯磨",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-014-R9-01",
      "C11-015-R9-01",
      "C11-016-R9-01",
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E47",
    "legacyAnchor": "s-vinaya-formation",
    "type": "P2",
    "author": "巴利上座部律藏；SuttaCentral Mahāsaṅgīti 電子版",
    "title": "巴利比丘尼波逸提七條：制戒故事、條文、罪責與例外",
    "year": "古代傳世律典；現存電子版不等於原始制定日期",
    "lang": "Pāli",
    "locator": "Kd20:1.4.5–19；Pc52:1.1–1.29.1、2.1.5–10、2.3.1–6；Pc56:1.1–1.16.1、2.1.5–8、2.2.1–5；Pc57:1.1–1.15.1、2.1.7、2.2.1–7；Pc59:1.1–1.11.1、2.3–2.7、2.8.1–2.14；Pc61:1.1–1.17.1、2.1.5–13、2.2.1–6；Pc63:1.1–1.41.1、2.1.5–15、2.2.1–6；Pc64:1.1–1.36.1、2.9–2.23",
    "url": "https://suttacentral.net/pli-tv-kd20",
    "altUrl": "https://suttacentral.net/pli-tv-bi-vb-pc52",
    "extraUrls": [
      "https://suttacentral.net/pli-tv-bi-vb-pc56",
      "https://suttacentral.net/pli-tv-bi-vb-pc57",
      "https://suttacentral.net/pli-tv-bi-vb-pc59",
      "https://suttacentral.net/pli-tv-bi-vb-pc61",
      "https://suttacentral.net/pli-tv-bi-vb-pc63",
      "https://suttacentral.net/pli-tv-bi-vb-pc64"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "自撰摘要：比較第2、3、4、6、7敬法與對應個別戒條；Pc61只作背景。區分制戒故事、正式規範、例外與羯磨是否合法。",
    "summary": "直接讀取 SuttaCentral bilara-data published 七個原典JSON；Pc52 blob 518c2b8cf8b430f451e23f0ad7a832311a246c73；Pc56 blob 661bf452c2fb0295cf041ef3b92d823b582a992c；Pc57 blob 2682ae8655317e4ffafded320e883fe1784d1202；Pc59 blob 54d70538771dfaa933a3c72dd73128661f894b35；Pc61 blob 344eb4fccf281bcd13524842d832e6dc9deeeba7；Pc63 blob dd610d9548f098b6467e183751e19df300066dba；Pc64 blob caf5358c85acb8b007f474320062adf67ed43883。Kd20 blob f8f14b6cec02e837bf04713dac8af8b2928ad40b。",
    "rights": "古典文本，自撰中文摘要、段落定位及連結；不重製現代譯文。",
    "supports": "支持現存巴利文本的相似規範、獨立制戒敘事、例外、罪責及依法羯磨分類。",
    "doesNotSupport": "不證明八敬法全部後增、全屬佛陀親說、古代事件實際順序或當代受戒效力。",
    "topics": [
      "比丘尼",
      "八敬法",
      "制戒因緣",
      "波逸提",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-014-R9-01",
      "C11-015-R9-01",
      "C11-016-R9-01",
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E48",
    "legacyAnchor": "s-vinaya-formation-studies",
    "type": "R",
    "author": "Bhikkhu Anālayo；Thanissaro Bhikkhu",
    "title": "八敬法形成與一般原則／戒條關係：兩份現代研究的指定段落",
    "year": "2018；線上律學回應出版年未核",
    "lang": "English",
    "locator": "Anālayo, Bhikkhunī Ordination: From Ancient India to Contemporary Sri Lanka (2018), pp.82,98,100,102 指定英文段；Thanissaro, On Ordaining Bhikkhunīs Unilaterally, The Status of the Garudhammas 及 Are the Garudhammas Anomalous? 指定段",
    "url": "https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/bhikkhuni.pdf#page=83",
    "altUrl": "https://www.dhammatalks.org/books/QuestionofBhikkhuniOrdination/Section0004.html",
    "retrieved": "2026-12-01",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "兩份指定論述段直接閱讀；研究範圍不是整本著作。無著比丘（2018）pp.82、98、100、102：八項指導原則的組合可能古老，部分表述可能發展；第六敬法的二年學戒可能後增，但第63條故事也已提及二年六法，作者保留判斷。Thanissaro Bhikkhu〈The Buddha’s Legislative Principles: The Status of the Garudhammas〉及〈Are the Garudhammas Anomalous?〉：認為一般原則可先於具體的制戒與罪責，重複本身不能證明較晚；此為律學解釋，不是獨立史料。",
    "summary": "指定頁及線上章節的全文段落已讀；未核2016專著全文、2018全書及PDF頁面影像。兩位作者的研究目的及律學立場不同，不將解釋當獨立歷史記錄。",
    "rights": "僅自撰摘要與原出版／作者網站連結，不重製書籍或現代翻譯。",
    "supports": "提供兩種可競爭的形成與律學解釋，及二年學戒可能後增而仍有反證的論證。",
    "doesNotSupport": "不證成任一歷史假說已定論，不以作者立場代替所有傳承或當代法律效力。",
    "topics": [
      "比丘尼",
      "八敬法",
      "文獻形成",
      "Anālayo",
      "S11"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E49",
    "legacyAnchor": "s-vinaya-retreat",
    "type": "P1",
    "author": "巴利律；四分律、五分律、十誦律、摩訶僧祇律、根本說一切有部苾芻尼毘奈耶",
    "title": "六傳承比丘尼安居材料：共通規範、不同制戒因緣及例外",
    "year": "古代傳世律典；各本形成時間不等於制定年代",
    "lang": "Pāli / Classical Chinese",
    "locator": "Pc56:1.1–1.16.1、2.1.5–8、2.2.1–5；四分律 T1428 T22.766b10–c02；649a18–19；五分律 T1421 T22.89a20–b03；185c20–22；十誦律 T1435 T23.339b07–21；345c12–13；摩訶僧祇律 T1425 T22.475c26–476a12；苾芻尼毘奈耶 T1443 T23.1008c27–29、1009a01–14",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc56",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0766b10",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089a20",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b07",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475c26",
      "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a01"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定對讀：五個別戒條與僧祇第七敬法程序皆見安居與比丘僧聯繫的相關規範。五分及根有敘事回指先前規範；十誦另記修闍多。不同例外及罪級須分開。",
    "summary": "直接讀SuttaCentral bilara-data published Mahāsaṅgīti與CBETA xml-p5固定電子版：巴利上座部 blob 661bf452c2fb0295cf041ef3b92d823b582a992c；法藏部 blob 865c13852d4a4201d8835499a9a852f83ce29ed7；化地部 blob a3b63250bd3399d9825bca571259baf96dbecbe0；說一切有部 blob 58691aad3a043ad8438fdbf54640b135554ce7f3；大眾部 blob 7ad27a9ea7b2e962f27712501d855f295a30d60b；根本說一切有部 blob e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9。各材料的精確段落、敘事及例外見共用展牌，非全本校勘。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典原典，使用自撰摘要、定位與正式電子版連結，不重製現代翻譯或XML全文。",
    "supports": "支持共同安居規範、異文敘事、不同不犯或應對程序；支持把規範與敘事分開核證的方法。",
    "doesNotSupport": "不證明哪個故事較早、哪段確實後增、六本罪級與程序完全一致或當代安居的法律及宗教效力。僧祇獨立波逸提平行條未核。",
    "topics": [
      "比丘尼",
      "安居",
      "八敬法",
      "制戒因緣",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-014-R9-01"
    ]
  },
  {
    "id": "E50",
    "legacyAnchor": "s-vinaya-invitation",
    "type": "P1",
    "author": "巴利律；四分律、五分律、十誦律、摩訶僧祇律、根本說一切有部苾芻尼毘奈耶",
    "title": "六傳承比丘尼自恣：見聞疑、代表作法、日期及罪責",
    "year": "古代傳世律典；所載制戒年代未定",
    "lang": "Pāli / Classical Chinese",
    "locator": "Pc57:1.1–1.15.1、2.1.5–7、2.2.1–7；四分律 T1428 T22.765c14–766b09；五分律 T1421 T22.89b10–19；十誦律 T1435 T23.339b22–c08、345c13–14；摩訶僧祇律 T1425 T22.476a12–b11；苾芻尼毘奈耶 T1443 T23.1009a15–29",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc57",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765c14",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089b10",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b22",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0476a12",
      "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a15"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "五個別戒條和僧祇第八敬法指定段均涉及安居後請見聞疑；四分另列代表羯磨、日期、遣信及危難不犯。五分與根有敘事回指既有規範，十誦另記助調達比丘尼。",
    "summary": "2026-12-01核讀SuttaCentral bilara-data published與CBETA xml-p5固定電子版指定段：巴利上座部 blob 2682ae8655317e4ffafded320e883fe1784d1202；法藏部 blob 865c13852d4a4201d8835499a9a852f83ce29ed7；化地部 blob a3b63250bd3399d9825bca571259baf96dbecbe0；說一切有部 blob 58691aad3a043ad8438fdbf54640b135554ce7f3；大眾部 blob 7ad27a9ea7b2e962f27712501d855f295a30d60b；根本說一切有部 blob e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9。僅指定段對讀，非六部尼律全文校勘。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "自撰研究摘要、定位及正式電子版入口，不轉載現代譯文或XML全文。",
    "supports": "支持比較六本自恣相關規範與敘事、程序、日期和例外差異。",
    "doesNotSupport": "不能判定各版本成文順序、實際佛世日期、僧祇獨立相應戒罪、根有完整釋罪相或當代儀式效力。",
    "topics": [
      "比丘尼",
      "自恣",
      "隨意",
      "八敬法",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-015-R9-01"
    ]
  },
  {
    "id": "E51",
    "legacyAnchor": "s-vinaya-admonition",
    "type": "P1",
    "author": "六傳承律典",
    "title": "六傳承半月教誡：求師、布薩與受教誡",
    "year": "古代傳世律典；形成日期未定",
    "lang": "Pāli / Classical Chinese",
    "locator": "Pc59 1.1–1.11.1、2.1–2.14；T22.765a01–10、765a11–c13；T22.90a21–b01；T23.339c09–22、339c23–340a07；T22.475a13–475b11、475c13–26；T23.1008c04–16、1008c17–29",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc59",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765a11",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0090a21",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339c09",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475a13",
      "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1008c04"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "六傳承均有半月教誡相關規範，但布薩、求師與受教誡不可混同。",
    "summary": "巴利律 Pc59 1.1–1.11.1、2.1–2.14（blob 54d70538771dfaa933a3c72dd73128661f894b35）：尼眾未詢問布薩、未前往教誡；條文規定每半月兩項義務。十四或十五日；放棄義務構成波逸提；危難、無同行者及病等列不犯。；法藏部《四分律》 T22.765a01–10、765a11–c13（blob 865c13852d4a4201d8835499a9a852f83ce29ed7）：分列受教誡與求教誡，後者設代表白二羯磨。另述同行、迎接、遣信；前一條有病與佛法僧事等例外，不可合併。；化地部《五分律》 T22.90a21–b01（blob a3b63250bd3399d9825bca571259baf96dbecbe0）：半月不乞教誡師；故事回指八敬法。請不得、有病不犯；式叉摩那、沙彌尼另有突吉羅規定。；說一切有部《十誦律》 T23.339c09–22、339c23–340a07（blob 58691aad3a043ad8438fdbf54640b135554ce7f3）：第151事求教誡與第152事實際受教誡分立；皆涉及助調達比丘尼。第152事列有病不犯，不能逕移至第151事。；大眾部《摩訶僧祇律》 T22.475a13–475b11、475c13–26（blob 7ad27a9ea7b2e962f27712501d855f295a30d60b）：第六敬法程序包含布薩與教誡；無教誡師時傳達不放逸。教誡師十二資格及羯磨；教誡涉及九部修多羅與波羅提木叉。獨立相應罪條本輪未核。；根本說一切有部《苾芻尼毘奈耶》 T23.1008c04–16、1008c17–29（blob e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9）：第126學處半月求教授，第127學處無苾芻處作長淨；吐羅難陀故事。黑白十五日求教授；長淨另列，釋罪回指前文，本輪未完整追讀。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "自撰研究摘要、原典定位及正式電子版入口，不轉載現代譯文或XML全文。",
    "supports": "六傳承存在相關制度與各自文本差異。",
    "doesNotSupport": "不證明六傳承程序、罪級、例外完全一致，也不能判定形成日期或現代效力；僧祇獨立罪條及根有完整回指仍待核。",
    "topics": [
      "比丘尼",
      "教誡",
      "布薩",
      "八敬法",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-016-R9-01"
    ]
  },
  {
    "id": "E52",
    "legacyAnchor": "s-vinaya-training",
    "type": "P1",
    "author": "六傳承律典",
    "title": "六傳承比丘尼學戒與授具：年數、學法及羯磨",
    "year": "古代傳世律典；形成日期未定",
    "lang": "Pāli / Classical Chinese",
    "locator": "巴利上座部 Pc63 1.13–1.41.1、2.1.5–2.3.4；Pc64 1.16–1.36.1、2.5–2.27；法藏部《四分律》 T22.756b23–c24；化地部《五分律》 T22.91b13–23、91c19–27、92a06–23；90c11–18（回指）；說一切有部《十誦律》 T23.327c16–328a09、329b25–329c22（第111、112、121、122事）；大眾部《摩訶僧祇律》 T22.535a07–535b24；根本說一切有部《苾芻尼毘奈耶》 T23.1005a03–21、1006c12–20、1007b01–25（第116、119、120學處）",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc63",
    "altUrl": "https://suttacentral.net/pli-tv-bi-vb-pc64",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0756b23",
      "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0092a06",
      "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0329c02",
      "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0535a08",
      "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1007b08"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "共同有授具前學戒相關規範，但六法內容、學戒完成及僧團許可不得混同。",
    "summary": "巴利上座部 Pc63 1.13–1.41.1、2.1.5–2.3.4；Pc64 1.16–1.36.1、2.5–2.27（blob dd610d9548f098b6467e183751e19df300066dba；caf5358c85acb8b007f474320062adf67ed43883）：Pc63：不殺、不盜、不淫、不妄語、不飲酒、不非時食；先求二年學戒白二羯磨。未學滿而授具，和尚尼波逸提。 Pc64：已學滿仍須另求授具許可（白二羯磨）；合法與不合法羯磨的罪級分列，不能只以和尚尼罪責推定所有受戒效力。；法藏部《四分律》 T22.756b23–c24（blob 865c13852d4a4201d8835499a9a852f83ce29ed7）：年十八童女二歲學戒，未授六法而滿二十授具，和尚尼波逸提。條文釋義分別規定滅擯、缺戒重受及羯磨階段的突吉羅。 重大行為與其他違犯的處理不同；不得以巴利六法的用字替換此段戒相。；化地部《五分律》 T22.91b13–23、91c19–27、92a06–23；90c11–18（回指）（blob a3b63250bd3399d9825bca571259baf96dbecbe0）：滿十八童女學戒須僧羯磨；未滿二歲、滿二歲而無僧羯磨、滿二歲卻未學戒，分列波逸提。 另有無難而延拒學滿者受具的戒條；T22.92a10、17、23 皆回指畜眷屬條；再核 T22.90c11–18：畜眷屬指為人作和尚，發心至白四羯磨未竟為突吉羅，羯磨竟和尚波逸提、餘尼師僧突吉羅。這是所回指條文的罪相，不單憑罪相裁定授具效力。；說一切有部《十誦律》 T23.327c16–328a09、329b25–329c22（第111、112、121、122事）（blob 58691aad3a043ad8438fdbf54640b135554ce7f3）：弟子或滿二十童女未二歲學六法而畜眾，以及學滿未作屬和上尼羯磨而畜眾，分列。 第121事六法包括共四波羅夷、身觸及八事示貪著相；不得把它改成巴利不飲酒、不非時食的六項清單。；大眾部《摩訶僧祇律》 T22.535a07–535b24（blob 7ad27a9ea7b2e962f27712501d855f295a30d60b）：未授學戒與未滿學而授具分列波夜提；十法、眾、白與羯磨的成立條件分明；二歲應隨順學十八事。 另述違犯重受學法、破五戒從犯日重新學起及學滿求聽羯磨，不能把十八事等同巴利六法。；根本說一切有部《苾芻尼毘奈耶》 T23.1005a03–21、1006c12–20、1007b01–25（第116、119、120學處）（blob e135f3a1a0a6e55d6cf47d143bdd0dc1276afdd9）：六法含獨行、獨渡、身觸、同宿、媒嫁及覆重罪的限制；六隨法另含金銀、剃毛、掘地、草木、未受食與曾觸食。 未滿二歲學六法及六隨法授近圓與學法已滿不授近圓各有學處；釋罪回指尚待逐段追讀。 2026-12-01 再核：前次登錄的相關 CBETA blob 在本次官方 API 讀回為 404；現列 CBETA 識別碼為本次從官方目錄取得並實際讀回、核對指定段落的 XML 版本，不宣稱新舊全文相同。",
    "rights": "古典文本，僅自撰研究摘要、精確定位與連結；不重製現代譯文或XML全文。",
    "supports": "支持六傳承現存指定學戒條文及程序、內容的差異。",
    "doesNotSupport": "六傳承均有授具前學戒相關規範；學期、實學內容、羯磨成立、授戒者罪責及現代效力不可混為一談。固定電子版指定段核讀非全律校勘，不裁定最初制定日期或現代受戒效力。 五分畜眷屬回指已追至明列罪相；根有釋罪通則回指尚待完整追讀。",
    "topics": [
      "比丘尼",
      "學戒",
      "授具足戒",
      "羯磨",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C11-017-R9-01"
    ]
  },
  {
    "id": "E53",
    "legacyAnchor": "s-miracle-inquiry",
    "title": "DN 11／長阿含24《堅固經》：神變、他心與教誡",
    "locator": "DN11:3.8–10、5.1–7、7.1–8、8.1–4；bilara-data blob 64192d27d51aadccf0918e76bd5380720a6adb2a；DA24 T01.101b17–102a21（CBETA blob c58eeb71af9574cb98879b6a0ac5903a79c746f1）",
    "url": "https://suttacentral.net/dn11",
    "extraUrls": [
      "https://api.github.com/repos/suttacentral/bilara-data/git/blobs/64192d27d51aadccf0918e76bd5380720a6adb2a",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0001.xml"
    ],
    "excerpt": "Iddhipāṭihāriyaṁ, ādesanāpāṭihāriyaṁ, anusāsanīpāṭihāriyaṁ.",
    "summary": "在家人希望比丘表演神變以增進信心；佛陀列神變、他心示現、教誡三類。前兩類均有旁觀者提出不同解釋的情境；第8段則說明應如何思惟、作意、捨離及實踐的教誡。 漢譯 DA24 同列神足、觀察他心及教誡；另記瞿羅呪、乾陀羅呪的替代解釋，及隱藏功德、發露過失、閑處修道的教導；教誡段展開聞法、出家、精勤乃至三明，與巴利指定段的簡要教誡形式不同。",
    "supports": "兩傳承指定段都區分神異示現與教誡，並保存對神異示現的不同解釋與不宜向居士表演的敘事。",
    "doesNotSupport": "不證明神通存在或不存在、表演者已解脫或其一切教說皆真；漢譯的出家與三明段不可當成巴利逐字內容。限巴漢指定段，未核梵藏傳本全文。",
    "topics": [
      "神通",
      "教誡",
      "DN11",
      "S22"
    ],
    "type": "P1",
    "author": "巴利三藏（Mahāsaṅgīti 電子版）／漢譯《長阿含》",
    "year": "古代傳世經典；形成日期未定",
    "lang": "Pāli／漢文",
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "rights": "SuttaCentral Mahāsaṅgīti 巴利原文與 CBETA 古典漢譯指定段落；自撰研究摘要、精確定位及連結，不轉載現代譯文或 XML 全文。",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0101b17",
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E54",
    "legacyAnchor": "s-prayer-karma",
    "title": "SN 42.6／中阿含17《伽彌尼經》：祈求、石沉與油浮",
    "locator": "SN42.6:4.1–5.9、6.1–7.6；bilara-data blob f84b2bee0b59db984ba142383d757061ad9d0279；MA17 T01.439c26–440c11（CBETA blob b663ce5abbfe76d84586569652780369f59a85af）",
    "url": "https://suttacentral.net/sn42.6",
    "extraUrls": [
      "https://api.github.com/repos/suttacentral/bilara-data/git/blobs/f84b2bee0b59db984ba142383d757061ad9d0279",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0026.xml"
    ],
    "excerpt": "Seyyathāpi, gāmaṇi, puriso mahatiṁ puthusilaṁ gambhīre udakarahade pakkhipeyya.",
    "summary": "以石頭入深水仍沉、破碎油罐中的油脂向上為譬喻，對照眾人祈願惡行者生善處、善行者生惡處；經文否定僅憑眾人祈求即可反轉所述去向。 MA17 同見十不善／十善業道、重石入水及酥油瓶破裂的譬喻；漢譯另述身體毀壞、心意識受信、精進、多聞、布施、智慧所熏及八支聖道，並非與巴利逐句一致。",
    "supports": "兩傳承指定段均區分個人善惡行與旁人祈求；漢譯並明述布施等修行因素，不能把經意簡化成布施無作用。",
    "doesNotSupport": "不提供指定捐款金額可消除全部舊業的公式；不能否定布施、回向或修行的其他作用，也不是死後去向的現代實證。只核巴漢指定段。",
    "topics": [
      "祈願",
      "石油譬喻",
      "業報",
      "SN42.6",
      "S22"
    ],
    "type": "P1",
    "author": "巴利三藏（Mahāsaṅgīti 電子版）／漢譯《中阿含》",
    "year": "古代傳世經典；形成日期未定",
    "lang": "Pāli／漢文",
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "rights": "SuttaCentral Mahāsaṅgīti 巴利原文與 CBETA 古典漢譯指定段落；自撰研究摘要、精確定位及連結，不轉載現代譯文或 XML 全文。",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0439c26",
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E55",
    "legacyAnchor": "s-intention-karma",
    "title": "AN 6.63／中阿含111《達梵行經》：思與業",
    "locator": "AN6.63:33.1–38.3；bilara-data blob d7fedefb5232885c34d12b34e6465f8141f0bc75；MA111 T01.600a23–600b08（CBETA blob b663ce5abbfe76d84586569652780369f59a85af）",
    "url": "https://suttacentral.net/an6.63",
    "extraUrls": [
      "https://api.github.com/repos/suttacentral/bilara-data/git/blobs/d7fedefb5232885c34d12b34e6465f8141f0bc75",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0026.xml"
    ],
    "excerpt": "Cetanāhaṁ, bhikkhave, kammaṁ vadāmi. Cetayitvā kammaṁ karoti—kāyena vācāya manasā.",
    "summary": "經文在論述應知業與業滅道時，明稱思（cetanā，意志／意向）為業，起思後經由身、語、意造業；34–38 段另列觸為業因、業之差別、三時業報、觸滅與八支聖道。 MA111 分思、已思業二項，另論更樂（觸）、業報、業的差別、業滅及八支聖道；不能把漢譯二項逐詞替換為巴利身語意句，也不能抹去兩本在業報分類上的差異。",
    "supports": "巴漢指定段共同保存思與業的關係及業的條件、止息議題，並有不同分類方式。",
    "doesNotSupport": "兩本未承諾付費消除全部既往業的公式，也不證成全部業果機制；不否定布施、悔過或修行。限指定段，非全經逐字校勘。",
    "topics": [
      "思",
      "身口意",
      "業",
      "AN6.63",
      "S22"
    ],
    "type": "P1",
    "author": "巴利三藏（Mahāsaṅgīti 電子版）／漢譯《中阿含》",
    "year": "古代傳世經典；形成日期未定",
    "lang": "Pāli／漢文",
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "rights": "SuttaCentral Mahāsaṅgīti 巴利原文與 CBETA 古典漢譯指定段落；自撰研究摘要、精確定位及連結，不轉載現代譯文或 XML 全文。",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0600a23",
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E56",
    "legacyAnchor": "s-council-vinaya",
    "type": "P1",
    "author": "巴利律《小品》；法藏部《四分律》",
    "title": "第一次與第二次結集：巴利律與四分律原典對讀",
    "year": "古代部派律藏；現存傳本年代不等於事件年代",
    "lang": "巴利文、漢譯",
    "locator": "Kd21 1.2.2–7、1.4.3–14、1.6.1–6、1.7.7–37、1.8.8–19、1.11.1–7；Kd22 1.1.1–18、2.8.126、2.9.1；T22.968a02–968c28、971b26–971c02",
    "url": "https://suttacentral.net/pli-tv-kd21",
    "altUrl": "https://suttacentral.net/pli-tv-kd22",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T22/T22n1428.xml"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定研究摘要：兩本均記五百結集與毘舍離十事爭議。巴利律記阿難答五部、優波離答兩分別；四分律另列阿含、雜藏、阿毘曇藏及三藏結集。兩本均記富樓那保留親聞內容，但四分律另載八事爭論。",
    "summary": "本次直接核讀固定電子原典：巴利 Kd21 blob 78bd33f3f2df96babaded6cc29b909054a55c91f；Kd22 blob 06fba165e8f3be3a4e953d7c06c9430041842e94；CBETA T1428 blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89。兩個傳承的共同敘事與具體差別可確認；現存編纂體例不能倒推為歷史事件當時的完整定稿。",
    "rights": "原典定位及研究摘要；不複製現代譯文。",
    "supports": "五百與七百結集的律藏傳承、阿難與優波離角色、毘舍離十事及不同編纂敘事。",
    "doesNotSupport": "不能獨立證實確切年代、人數、現存全藏逐字定稿、首次部派分裂或第二次事件的相對歷史機率。",
    "topics": [
      "結集",
      "律藏",
      "S10"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C10-003-R9-01",
      "C10-003-R9-02"
    ]
  },
  {
    "id": "E57",
    "legacyAnchor": "s-asoka-missions-tradition",
    "type": "P3",
    "author": "《島史》（Oldenberg 1879 校本）；增廣《大史》（Malalasekera 1937 校本）；僧伽婆羅譯《阿育王經》",
    "title": "阿育王使團與八萬四千塔／僧院：古代敘事的不同說法",
    "year": "後世古代編年史及傳記；近現代校本",
    "lang": "巴利文、漢譯",
    "locator": "《島史》VII.7、10–12、VIII.1–13；增廣《大史》XII.1–9（普通本 XII.1–8）；T2043 T50.0147c14–23（CBETA XML blob 4607e8c5509f0681533ab1cb6585c3b0db471f7b）",
    "url": "https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/08-Missions.htm",
    "altUrl": "https://ancient-buddhist-texts.net/Texts-and-Translations/Dipavamsa/07-Third-Council.htm",
    "extraUrls": [
      "https://ancient-buddhist-texts.net/Texts-and-Translations/Asokan-Missions/12-01.htm",
      "https://github.com/cbeta-org/xml-p5/blob/dbdea41071e1e260ad84b72faefd4587333cf76d/T/T50/T50n2043.xml"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定研究摘要：《島史》及增廣《大史》均將使團的派遣動作歸於目犍連子帝須；《島史》VIII.6 未具名 Rakkhita 所往地，增廣《大史》XII.4 則明列 Vanavāsī。《島史》VII.7、10–11 說的是 vihāra／ārāma；漢譯《阿育王經》T50.147c19 說的是塔。",
    "summary": "分開確認使團傳說的敘事主體、地名異同與八萬四千所指建築物。南傳編年史與漢譯傳記並非阿育王當朝的工程或派遣清冊。指定巴利校本、漢譯固定 XML 已讀；未完成所有傳本全文校勘。",
    "rights": "古典文本指定定位及自撰摘要；不轉載現代譯文或整部電子文本。",
    "supports": "後世佛教傳統確實保存跨地區傳法與大量建設的敘事；不同文本所述名目不宜混同。",
    "doesNotSupport": "不能證實九個使團實際出發日期、完整旅程、皈依人數、地名精確現代位置或八萬四千座塔的考古總數。",
    "topics": [
      "阿育王",
      "使團",
      "島史",
      "大史",
      "佛塔",
      "S10"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E58",
    "legacyAnchor": "s-asoka-dhamma-edict",
    "type": "A",
    "author": "阿育王第十三大岩詔；S. Dhammika 英譯（Buddhist Publication Society 1993）",
    "title": "第十三大岩詔：王室所宣稱的法勝與使節",
    "year": "西元前3世紀；1993 英譯",
    "lang": "古代印度語碑銘／英譯",
    "locator": "Major Rock Edict XIII，法勝、境內外諸地及使節未到之地三段；另參 V 的跨宗教法大官與 XII 的宗教和諧",
    "url": "https://accesstoinsight.org/lib/authors/dhammika/wheel386.html",
    "altUrl": "https://www.livius.org/sources/content/ashoka-s-rock-edicts/",
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "限定譯文核讀：第十三大岩詔由王室自述法勝及其所及地區，並明言有使節未曾到達的地區。第五大岩詔的法大官面向各宗教，不能一概當成佛教僧侶。",
    "summary": "閱讀 Dhammika 1993 公開英譯第十三大岩詔指定段及第五、十二大岩詔相關段。銘文的王室自述與晚出僧團傳法敘事分開；未親驗石面原字、各地版本全本或精確航線。",
    "rights": "只列公開譯文入口與自撰研究摘要；不轉載現代譯文。",
    "supports": "阿育王時代確有對境內外推行 dhamma 的王室主張及使節概念。",
    "doesNotSupport": "所查詔文不列九組佛教僧侶使團、目犍連子帝須派遣名冊、摩哂陀航程或八萬四千座建築；王室主張亦非各地實際採行的獨立證明。",
    "topics": [
      "阿育王",
      "岩詔",
      "法勝",
      "使節",
      "S10"
    ],
    "scopeStatus": "EXTERNAL",
    "scopeReason": "原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
    "scopeReview": "EXTERNAL／相關輔證候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E59",
    "legacyAnchor": "s-baums-canon-commentary",
    "type": "R",
    "author": "Stefan Baums",
    "title": "犍陀羅早期寫本的經、註釋與論書：Canon and Commentary in the Earliest Buddhist Manuscripts",
    "year": "2022-08-15",
    "lang": "English",
    "locator": "Oxford Research Encyclopedia of Religion, DOI 10.1093/acrefore/9780199340378.013.588；作者公開 PDF pp.1–9 正文；重點 pp.1–3、5–8",
    "url": "https://stefanbaums.com/publications/baums_2022_2.pdf",
    "altUrl": "https://doi.org/10.1093/acrefore/9780199340378.013.588",
    "retrieved": "2026-12-01",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "研究摘要（非原典）：2022年盤點約150卷樺皮及相近數量的小貝葉殘片；1994年大英圖書館購入29件。早期卷軸與後期葉冊的材料、選編規模不同。Senior 經卷有巴利平行材料但排列有異；另存早期大乘及註釋、論書。",
    "summary": "作者公開全文正文已讀，並查閱可取得的頁面影像；個別底層原卷、全部圖像、引用研究與測年報告未逐一核證。多數近代取得寫本無可靠科學發掘脈絡。",
    "rights": "公開研究連結與本站自撰摘要；不轉載論文或原卷影像。",
    "supports": "支持手稿的數量口徑、體裁多樣性及傳本差異；註釋《眾集經》的編排近漢譯本而異於巴利及梵本（pp.7–8）。",
    "doesNotSupport": "不等於2026年全球完整清冊、300部完整佛經、各卷皆有可信出土地點、全部古經同年成形或佛陀逐字親說。",
    "topics": [
      "犍陀羅",
      "寫本",
      "經藏",
      "註釋",
      "S08",
      "S11"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E60",
    "legacyAnchor": "s-japan-edict-1872",
    "type": "R",
    "author": "神戶市立中央圖書館；國立國會圖書館參考協同資料庫",
    "title": "明治五年第133號太政官布告：圖書館核對《法令全書》的公開轉錄",
    "year": "1872（布告）；2017（參考事例）",
    "lang": "日文",
    "locator": "《法令全書》第五卷之一（明治五年），第133號，四月二十五日；參考事例1000225880，回答與回答流程",
    "url": "https://crd.ndl.go.jp/reference/entry/index.php?id=1000225880&page=ref_view",
    "retrieved": "2026-12-01",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "自今僧侶肉食妻帯蓄髪等可爲勝手事",
    "summary": "公開參考事例全文已讀；圖書館以法令索引查得日期後核對《法令全書》，此為該館轉錄而非本站親驗原件影像。",
    "rights": "短句歷史法令轉錄與自撰解說。",
    "supports": "1872年的世俗政策准許僧侶肉食、妻帶、蓄髮等事項。",
    "doesNotSupport": "不證明宗派戒律同日改變、政府強制結婚、實際婚配比例或原始佛教允許比丘結婚。原件影像未取得。",
    "topics": [
      "日本佛教",
      "太政官布告",
      "S19"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E61",
    "legacyAnchor": "s-japan-clerical-marriage-study",
    "type": "R",
    "author": "Pham Thi Thu Giang；Jessica Starling（英譯）",
    "title": "The Clerical Marriage Problem in Early Meiji Buddhism",
    "year": "2011",
    "lang": "英文",
    "locator": "The Eastern Buddhist 42(2), pp.115–142；主要核證 pp.115–118、128–129、140–141",
    "url": "https://otani.repo.nii.ac.jp/record/8059/files/EB42-2_OCR_11.pdf",
    "retrieved": "2026-12-01",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "研究摘要：德川時代淨土真宗已有婚配及肉食許可；1872年法令解除國家禁制，1878年政府通知澄清各宗派內規不受影響，1884年曹洞宗仍禁止僧侶婚配。",
    "summary": "公開論文正文文字已核讀，主要查核範圍為指定頁段；PDF頁面影像未取回，未逐件查原檔、各宗派統計及引文底本。",
    "rights": "公開學術文獻連結與自撰摘要，不轉載論文譯文。",
    "supports": "日本淨土真宗近代以前已有僧侶婚姻傳統，1872年國家政策擴大許可，國家法令與宗派內規不能混同。",
    "doesNotSupport": "不能據此量化全日本婚配比率、認定所有宗派或寺院相同，或判決佛陀原始戒律效力。",
    "topics": [
      "日本佛教",
      "宗派內規",
      "S19"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E62",
    "legacyAnchor": "s-nuns-chronology",
    "type": "P3",
    "author": "寶唱《比丘尼傳》卷二（CBETA 2026.R2）",
    "title": "南京重受戒：慧果、僧果、寶賢三傳的年代與事件區別",
    "year": "梁代編纂；記述劉宋元嘉年間",
    "lang": "漢文",
    "locator": "T50, no.2063, p.937b25–c06；p.939c12–24；p.941a17–22",
    "url": "https://github.com/cbeta-org/xml-p5/blob/dbdea41071e1e260ad84b72faefd4587333cf76d/T/T50/T50n2063.xml",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T50n2063_p0937b25",
      "https://cbetaonline.dila.edu.tw/zh/T50n2063_p0939c12",
      "https://cbetaonline.dila.edu.tw/zh/T50n2063_p0941a17"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "慧果傳記元嘉九年五人重受；僧果傳記六年難提載尼至宋都、十年鐵薩羅等十一尼至，後記南林寺三百餘人重受；寶賢傳記十一年南林寺重受，並說非謂先受不得。",
    "summary": "已直接核讀指定三段電子原文，固定 commit dbdea41071e1e260ad84b72faefd4587333cf76d、blob 3ab400391ebdefe1cbec415533d3d786e1476e53。元嘉六、九、十、十一年分別約429、432、433、434年。不同傳記可能記述不同重受事件；不強行合併或裁決日期。",
    "rights": "古典文獻短句引述與自撰摘要；提供 CBETA 原典入口。",
    "supports": "五世紀跨海來華與重受戒的僧傳記載，並能區分抵達、重受及此前受戒效力的文本觀點。",
    "doesNotSupport": "同一部梁代僧傳內三段，不是三件獨立同時代文書。未核所有傳本、原件影像、精確航程、各代師承、完整法藏部傳承史或今日各派律學效力。",
    "topics": [
      "比丘尼",
      "南京",
      "寶唱",
      "元嘉",
      "S20"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E63",
    "legacyAnchor": "s-nalanda-vikramashila-official",
    "type": "R/A",
    "author": "UNESCO World Heritage Centre；Archaeological Survey of India, Patna Circle；印度文化部",
    "title": "那爛陀與超戒寺：官方遺址辨識、年代範圍及保存界線",
    "year": "2016；官方網頁；2026",
    "lang": "English",
    "locator": "UNESCO Archaeological Site of Nalanda Mahavihara, property 1502, Brief synthesis / Integrity / Authenticity；ASI Patna Circle, Monuments Details, Vikramshila Monastery, Antichak；PIB 2026-03-09 protected monuments list",
    "url": "https://whc.unesco.org/en/list/1502/",
    "extraUrls": [
      "https://whc.unesco.org/en/decisions/6798/",
      "https://asipatnacircle.gov.in/monuments-details",
      "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2236999&lang=2&reg=48"
    ],
    "retrieved": "2026-12-01",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "官方網頁記述那爛陀遺存的年代範圍、主要教育機構及保存歷程；ASI 遺址資料識別 Antichak 超戒寺及其方形僧院、208 間僧房與中央十字形塔。",
    "summary": "已核讀官方公開網頁相關內容，而非考古發掘原始報告或實地勘查。照片僅呈現現代遺址外觀；官方遺址資料與研究摘要分開引用。",
    "rights": "官方公開網頁連結與自撰摘要；未重製官方圖片。",
    "supports": "遺址辨識、建築規模、官方記錄的年代範圍與保存情形。",
    "doesNotSupport": "不能以照片確認單次軍事行動、破壞者、確切日期或全印度佛教衰退的七項因果權重。",
    "topics": [
      "那爛陀",
      "超戒寺",
      "考古",
      "證據界線",
      "S18"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E64",
    "legacyAnchor": "early-nuns-witness",
    "type": "P1",
    "author": "巴利《增支部》《中部》；漢譯《雜阿含經》",
    "title": "女性出家與解脫：AN 8.51、MN 73 與 SA 964 指定原典",
    "year": "早期傳承文獻；電子版本 2026-12-01 讀取",
    "lang": "巴利文／漢文",
    "locator": "AN 8.51 §§9.5–10.1、11.1、18.1、19.1；MN 73 §§8.2–8.3；T02 no. 99 p. 246c12–16（SA 964）",
    "url": "https://suttacentral.net/an8.51",
    "altUrl": "https://suttacentral.net/mn73",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246c12",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an8/an8.51_root-pli-ms.json",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn73_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T02/T02n0099.xml"
    ],
    "retrieved": "2026-12-01",
    "access": "PRIMARY_CHECKED",
    "excerpt": "AN 8.51 §9.6 肯定女性能證四果；§10.1 記大愛道接受八敬法與受具足戒的關聯。MN 73 §8.3 記多於五百名比丘尼漏盡解脫；SA 964 記「不但一、二、三比丘尼，乃至五百，有眾多比丘尼於此法、律盡諸有漏，乃至不受後有。」",
    "summary": "指定電子原文直接核對。AN 8.51 blob eeb7ace85c28b76572bf77c8cb92034ca76f7006；MN 73 blob fba000ab7c1aa7942321c7e3da64034603b3c3ec；CBETA T02n0099 XML blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f。",
    "rights": "引用古典原文短句並連結原電子文本；非全文再製。",
    "supports": "早期佛教文本承認女性出家與證果，巴漢平行經共同記載比丘尼漏盡解脫；制度規範與解脫能力是不同問題。",
    "doesNotSupport": "不能確定最初受戒制度形成日期、所有八敬法原始性、歷史人口精確數字、每位人物證果的獨立外部驗證或現代受戒法律效力。",
    "topics": [
      "比丘尼",
      "女性解脫",
      "巴漢平行經",
      "S20"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C20-003-R9-01"
    ]
  },
  {
    "id": "E65",
    "legacyAnchor": "s-mahaparinirvana-meat",
    "type": "P3",
    "author": "曇無讖譯大乘《大般涅槃經》",
    "title": "大乘《大般涅槃經》對三淨肉的漸制詮釋與全面斷肉",
    "year": "漢譯五世紀；所核為現行電子版",
    "lang": "漢文",
    "locator": "T12 no.374, 386a09–20、386a29–b03",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0374_p0386a09",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T12/T12n0374.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "迦葉問三種淨肉，經文答「是三種淨肉，隨事漸制」，並說「不得復食一切肉也」。",
    "summary": "直接核讀固定 CBETA XML blob d525ff8d816b1aeed6ac812e099016db4eebcd03 指定段。此大乘經以大慈為理由，將先前允食詮釋為漸次施設，連自死者亦斷；與早期《大般涅槃經》DN16 不同。",
    "rights": "古典原文短句及自撰摘要，連結電子原典。",
    "supports": "至少一部大乘經明確主張全面斷肉，並對先前允許三淨肉作再詮釋。",
    "doesNotSupport": "不能據此證明歷史佛陀最後親說此一禁令、其他大乘經皆同或全印度／中國僧團同時實行。",
    "topics": [
      "素食",
      "大乘涅槃經",
      "S15"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E66",
    "legacyAnchor": "s-liang-meat-edict",
    "type": "P3",
    "author": "梁武帝蕭衍《斷酒肉文》，唐道宣編《廣弘明集》",
    "title": "梁武帝《斷酒肉文》：帝王援引經教與僧官治理",
    "year": "梁代文書；唐代文集保存",
    "lang": "漢文",
    "locator": "T52 no.2103, 294b16–26、294c01–06、295a01–12、295c14–24",
    "url": "https://cbetaonline.dila.edu.tw/zh/T52n2103_p0294b16",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T52/T52n2103.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "文中自稱蕭衍，向僧尼與寺官發言，援引涅槃經斷肉，並稱「梁國編戶一民。弟子今日力能治制」。",
    "summary": "直接核讀固定 CBETA XML blob 28865bb4c1ca5d00c52cb332898b77fe8cbadc42 指定段。文中反駁非己殺及買肉無嫌等理由，引用《涅槃經》《楞伽經》，要求僧官約束徒眾；文本是後世文集保存，不是當朝原件影像。",
    "rights": "古典原文短句及自撰摘要，連結電子原典。",
    "supports": "梁武帝推動斷酒肉及援用帝王治理權的文獻記載；可見所反駁的不同解釋。",
    "doesNotSupport": "不能證明所有僧侶實際違反、全國同日改制、爭議規模或十世紀全面普及的精確時間；未核原件及其餘異本。",
    "topics": [
      "梁武帝",
      "斷酒肉文",
      "S15"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E67",
    "legacyAnchor": "s-ancestor-early",
    "type": "P1",
    "author": "巴利《增支部》AN10.177；漢譯《雜阿含經》1041",
    "title": "亡者受施的條件、施者自身果報與善惡業：巴漢平行經",
    "year": "早期傳承文獻；2026-12-02 電子版本讀回",
    "lang": "巴利文／漢文",
    "locator": "AN10.177:2.1–6、3.2–9.3、10.3–17.3；SA1041 T02.272b08–c17",
    "url": "https://suttacentral.net/an10.177",
    "altUrl": "https://suttacentral.net/sa1041",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b08",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an10/an10.177_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T02/T02n0099.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "兩本均問亡親能否接受布施，答覆有條件；漢譯明稱「入處餓鬼」，並說「施者不失達嚫」。巴利 §2.6 說在適當處才有益，§7.2–4 記餓鬼境界；§9.3 稱施者也非無果。",
    "summary": "直接核讀 Mahāsaṅgīti AN10.177 blob fcfffff145bacb7d354bd66a8529abfd35ec39d3；CBETA T02n0099 XML blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2。漢譯限入處餓鬼且另有貧窮乞士等施予對象；巴利 §6.4 現行固定讀文 aṭṭhānaṁ 與 upakappati 並列，未見否定詞 na，與上下文構式有疑，待異本校讀，不擅補原文。兩本皆將殺生列為不善業，不說布施可以一筆勾銷先前行為。",
    "rights": "古典原文短句、自撰意譯及電子原典連結；不重製全文。",
    "supports": "早期巴漢傳承已有亡親受施、施者福報、地獄等觀念及不殺生規範；受施與施者自身果報分立。",
    "doesNotSupport": "不證亡者實際所在或超自然果報；不證所有亡者皆可受施、付費消業、固定七月十五儀式已在佛世形成，亦不裁定巴利 §6.4 最初讀文。",
    "topics": [
      "亡者供養",
      "布施",
      "不殺生",
      "AN10.177",
      "SA1041",
      "S15"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E68",
    "legacyAnchor": "s-yulanpen-witness",
    "type": "P3",
    "author": "《佛說盂蘭盆經》T685（現行經首署西晉竺法護譯）",
    "title": "目連救母、僧自恣日與七世父母：T685 現存漢譯經說",
    "year": "傳統譯者題署；成書及流傳史另待核",
    "lang": "漢文",
    "locator": "T16 no.685, 779a27–b15、779b20–27、779b28–c13",
    "url": "https://cbetaonline.dila.edu.tw/zh/T16n0685_p0779a27",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T16/T16n0685.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "目連供飯給亡母而食化火炭；經說須仰眾僧之力，並規定七月十五日僧自恣時供養十方僧，為現在及七世父母祈願。",
    "summary": "直接核讀 CBETA T16n0685 XML blob 3e49328757aeaa661d4e6f87e6de3f4493115949。經首譯者題署只是現存版本資訊，不是獨立確證；僧眾威神、救度、壽命及生天是經文敘述，不是歷史方法已證實的效果。",
    "rights": "古典原文內容自撰摘要及電子原典連結；未重製全文。",
    "supports": "此現存漢文經典把親恩、亡者、供僧、自恣日期、七世父母及救度敘事具體結合，可與早期經文作限定對比。",
    "doesNotSupport": "不證譯者、精確成書地或起源；不能只由兩組經文差異證明整個盂蘭盆節在中國憑空創造，也不證超度效果或各地歷史普及程度。",
    "topics": [
      "盂蘭盆經",
      "孝道",
      "目連",
      "七月十五",
      "僧自恣",
      "S15"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E69",
    "legacyAnchor": "s-deeg-abhayagiri",
    "type": "R",
    "author": "Max Deeg",
    "title": "無畏山寺失落史與上座部制度統合：The “Fearless Mountain” That (Almost) Disappeared",
    "year": "2024",
    "lang": "English",
    "locator": "Acta Asiatica Varsoviensia 37 (2024), pp.5–66；本次核讀 pp.6–9 正文；DOI 10.60018/AcAsVa.lrct5018",
    "url": "https://doi.org/10.60018/AcAsVa.lrct5018",
    "altUrl": "https://orca.cardiff.ac.uk/id/eprint/177132/",
    "extraUrls": [
      "https://artefacts-discovery.researcher.life/full_text/DA-2/cb/cbd7c46c0b8f306bad227f7cb3cfcefa/full_text/ae7fa511e8dfd734a4ba14e998823c4d.pdf"
    ],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "研究摘要（非原典）：現代上座部與巴利文獻的統一面貌掩蓋古代島上多元僧團；無畏山寺一度居主導地位，十二世紀王權統合改變制度格局。其自身文獻多藉間接資料認識，具體部派歸屬與經藏內容仍有爭論。",
    "summary": "本次讀回公開刊本鏡像 pp.6–9 的文字及 Cardiff 大學正式書目；出版社 PDF 原連結與頁面影像未成功取得，未宣稱全篇通讀。作者指出《島史》與《大史》均出於大寺背景，並提出與漢文史料對讀的方法；所引底層材料另需核對。",
    "rights": "論文 CC BY-NC-SA 4.0；本站僅列書目、連結及自撰研究摘要，不重製論文全文。",
    "supports": "支持原稿 L333 對 Deeg 2024 研究主張的歸屬，及 L321、L337 的制度主導與史料存留限定論證。",
    "doesNotSupport": "不證全部無畏山寺典籍皆被銷毀、全部巴利經文由大寺新創、失傳文獻的完整內容、各派教義真偽或任一現行戒脈的佛世原樣。",
    "topics": [
      "斯里蘭卡",
      "無畏山寺",
      "大寺",
      "史料立場",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E70",
    "legacyAnchor": "s-visuddhimagga-layer",
    "type": "P1/H",
    "author": "巴利相應部 Mahāsaṅgīti 版；漢譯雜阿含；覺音《清淨道論》",
    "title": "解開纏結：SN 1.23、SA 599 與《清淨道論》序論",
    "year": "早期經典傳承／約5世紀論著／現代校本",
    "lang": "Pāli / Classical Chinese",
    "locator": "SN 1.23:1.1–4.4（bilara-data published blob 4ba3689821e98caf8bce53e4ebdea6fe848c4d26）；SA 599 T02.160b13–26（CBETA T0099 blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f）；Visuddhimagga Nidānādikathā, PTS Rhys Davids 1920–1921 pp.1–4（GRETIL 2014 電子版）",
    "url": "https://gretil.sub.uni-goettingen.de/gretil/2_pali/4_comm/buvismpu.htm",
    "altUrl": "https://suttacentral.net/sn1.23/pli/ms",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T0099",
      "https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T02/T02n0099.xml",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/sn/sn1/sn1.23_root-pli-ms.json"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SN 1.23 與 SA 599 的共同答偈：以戒、心慧與精勤解除纏結（自撰摘要）。《清淨道論》序論以該巴利偈為起點，依大寺傳承展開戒定慧詮釋。",
    "summary": "直接核對固定巴利、漢文電子版及 GRETIL PTS 校本序論指定頁。漢譯首偈「外纏結非纏」與巴利內外纏結問法不同；巴利另述貪瞋癡盡與名色等止息，漢譯此處以天子讚偈結尾。論著 pp.2–4 自述依大寺住者教導，將心與慧解為定與觀。PRIMARY_CHECKED 只指指定段文字，不等於全文校勘。",
    "rights": "巴利 Mahāsaṅgīti CC0；CBETA 電子版；GRETIL PTS/Dhammakaya Foundation CC BY-SA 4.0（列定位與自撰摘要）",
    "supports": "早期平行經的共同偈與後出論著引文、特定詮釋分層。",
    "doesNotSupport": "不能證明論著全部解釋皆首創、全部可追溯佛世或覺音名下所有註釋皆出一手。未校 PTS 紙本、古寫本、SA2 173、SN7.6 或全論；不裁定修行成效。",
    "topics": [
      "清淨道論",
      "覺音",
      "SN 1.23",
      "SA 599",
      "註釋",
      "S12"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／混合／須分離",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E71",
    "legacyAnchor": "s-visuddhimagga-scholarship",
    "type": "R",
    "author": "Maria R. Heim；Noa Ronkin",
    "title": "《清淨道論》年代、註釋與實踐手冊地位：現代研究",
    "year": "2017起／2026修訂",
    "lang": "English",
    "locator": "Heim, Oxford Bibliographies, Visuddhimagga (Buddhaghosa), DOI 10.1093/obo/9780195393521-0245，公開 Introduction；Ronkin, SEP Abhidharma §1（2026-03-31修訂）",
    "url": "https://doi.org/10.1093/obo/9780195393521-0245",
    "altUrl": "https://plato.stanford.edu/archives/sum2026/entries/abhidharma/",
    "retrieved": "2026-12-02",
    "access": "ABSTRACT_ONLY",
    "excerpt": "現代研究把《清淨道論》定為約5世紀的後出論著，並討論它作為南傳實踐及義理手冊的地位。",
    "summary": "Heim 公開導論已讀，付費完整條目未取得；Ronkin 公開 §1 已核。組合書目採保守較低存取分級，不聲稱兩篇全文讀完。",
    "rights": "OUP / SEP；僅自撰摘要、書目及連結",
    "supports": "約5世紀的學界年代判斷、註釋文獻層次及後世影響；其他歸名著作作者仍有爭議。",
    "doesNotSupport": "不等於直接斷代古寫本、逐卷核證全部註釋或證明各時期所有修行者均使用此書。",
    "topics": [
      "覺音",
      "清淨道論",
      "註釋史",
      "S12"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E72",
    "legacyAnchor": "s-split-dating-report",
    "type": "R/A",
    "author": "Harry Falk（2011）",
    "title": "Split 般若樺皮測年原發表與2012校本出版索引",
    "year": "2011；2012校本另見E13",
    "lang": "English",
    "locator": "Falk, The ‘Split’ Collection of Kharoṣṭhī Texts, ARIRIAB XIV (2011) pp.13–23，§5 pp.20–23；KIA 26906（2005-08-02）；LMU Publications 2012 XV pp.19–61",
    "url": "https://www.academia.edu/3561702/split_collection",
    "altUrl": "https://www.gandhara.indologie.uni-muenchen.de/publications/index.html",
    "extraUrls": [
      "https://asvin.dhii.jp/INBUDS/adm.php?a=&m=trdd&usid=219431"
    ],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "Falk報告樺皮校準值74 CE；二倍標準差區間25–43 CE（14.3%）、47–147 CE（81.1%）。",
    "summary": "公開刊本文字pp.13–23已閱讀，重點核對§5及2012出版書目；寫本圖版、實驗室原始報告及出土層位未取得。作者明示確切來源不清楚；般若殘卷有第一、第五章平行文字。",
    "rights": "刊本文字與學術書目；自撰摘要與來源連結，不複製圖版或全文。",
    "supports": "早期印度文化圈已有般若類寫本的歷史論證；2011測年公開報告及2012第一章校本出版歸屬。",
    "doesNotSupport": "材料年代非精確抄寫或成書年；不裁定佛世親說、完整八千頌起源、個別宗派、考古出土地點；未重做測年。",
    "topics": [
      "Split",
      "犍陀羅",
      "般若",
      "碳十四",
      "KIA 26906",
      "S08",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E73",
    "legacyAnchor": "s-compassion-brahmavihara",
    "type": "P1",
    "author": "巴利《增支部》AN 3.65；漢譯《中阿含》16《伽藍經》",
    "title": "慈悲不是後期大乘獨有：巴漢伽藍經的四無量心",
    "year": "早期傳承；電子版2026-12-02讀回",
    "lang": "巴利文／漢文",
    "locator": "AN3.65:42.1–42.4（Mahāsaṅgīti blob 23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630）；MA16 T01.439b02–07（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）",
    "url": "https://suttacentral.net/an3.65",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0439b02",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an3/an3.65_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0026.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "漢譯：「心與慈俱，遍滿一方」及「如是，悲、喜心與捨俱」；巴利§42.1為 mettā，§42.2為 karuṇā（其餘依本版略文讀）。",
    "summary": "兩傳承皆在聖弟子減少貪瞋癡的脈絡敘述慈悲喜捨遍滿諸方。巴利本有省略符號，不冒稱展開文字為逐字原文。漢譯方位與詞組並非逐字翻譯。",
    "rights": "古典原文短引及自撰摘要，連結電子版本；未重製全文。",
    "supports": "原稿 hist L361：慈悲早見於跨傳承經典，非某後世宗派獨有。",
    "doesNotSupport": "不證所有後世慈悲概念均與早期相同、普遍菩薩誓願已定型、實際歷史說法日期或修行效果。",
    "topics": [
      "慈悲",
      "四無量心",
      "AN3.65",
      "MA16",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-003-R9-01"
    ]
  },
  {
    "id": "E74",
    "legacyAnchor": "s-bodhisatta-noble-search",
    "type": "P1",
    "author": "巴利《中部》26；漢譯《中阿含》204《羅摩經》",
    "title": "未覺悟時的求道：MN26 與 MA204 的共同敘事及名相差異",
    "year": "早期傳承；電子版2026-12-02讀回",
    "lang": "巴利文／漢文",
    "locator": "MN26:13.1–14.1（Mahāsaṅgīti blob 13c55a047999949e081742fa770cffb971acf12b）；MA204 T01.776a26–776b08（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）",
    "url": "https://suttacentral.net/mn26",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0776a26",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn26_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0026.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MN26:13.1 稱 pubbeva sambodhā anabhisambuddho bodhisattova samāno；MA204：「我本未覺無上正盡覺時」。",
    "summary": "巴利稱尚未覺悟的菩薩；漢譯對應段沒有「菩薩」名相，但同樣自述未覺悟時思惟病老死等過患、尋求無上安隱涅槃。漢譯另記29歲，巴利此處只稱年輕，不能互補為共同原話。",
    "rights": "古典原文短引及自撰摘要，連結電子版本。",
    "supports": "早期文本中有佛陀覺前求道敘事與巴利 bodhisatta 名相；須分開名相與共同故事。",
    "doesNotSupport": "不證當年精確年齡、完整歷史生平、兩本逐字相同或普遍成佛誓願已見於所核段落。",
    "topics": [
      "菩薩",
      "聖求",
      "MN26",
      "MA204",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-003-R9-01"
    ]
  },
  {
    "id": "E75",
    "legacyAnchor": "s-bodhisattva-daoxing",
    "type": "P3",
    "author": "《道行般若經》T224（經首署後漢支婁迦讖譯）",
    "title": "般若經中的度眾生誓願與不可執取：T224 指定段",
    "year": "現存漢譯經；譯者題署不等於獨立成書定年",
    "lang": "漢文",
    "locator": "T08 no.224, 427c03–13、427c14–27、428a06–13（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T08n0224_p0427c03",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0224.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T224：「我當度不可計阿僧祇人悉令般泥洹」；又用幻化之喻討論度者與被度者不可執取。",
    "summary": "所核段落把菩薩度不可計眾生與本無、幻化、無著無縛無脫相結合；後文以摩訶衍與空作比。這不是只有慈善的敘述，也不可將幻喻理解為鼓勵實際傷害。",
    "rights": "古典原文短引及自撰摘要，連結電子版本。",
    "supports": "現存般若經已有廣大菩薩行與般若思想的特定結合，可與早期覺前求道敘事對照。",
    "doesNotSupport": "不證所有大乘經完全同一、普遍菩薩道的精確起始年月、這段即Split殘卷相同段落或歷史佛陀逐字親說；未校梵犍陀羅異本。",
    "topics": [
      "菩薩",
      "道行般若經",
      "T224",
      "般若",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E76",
    "legacyAnchor": "s-bodhisattva-genesis-study",
    "type": "R",
    "author": "Bhikkhu Anālayo",
    "title": "菩薩理想形成史：The Genesis of the Bodhisattva Ideal",
    "year": "2010",
    "lang": "English",
    "locator": "Hamburg Buddhist Studies 1, Hamburg University Press；DOI 10.15460/hup.223.1645；出版社公開 Synopsis（僅摘要）",
    "url": "https://doi.org/10.15460/hup.223.1645",
    "altUrl": "https://hup.sub.uni-hamburg.de/oa-pub/en/catalog/book/223",
    "retrieved": "2026-12-02",
    "access": "ABSTRACT_ONLY",
    "excerpt": "作者研究早期經文中菩薩概念、求成佛誓願及授記觀念的逐步形成。",
    "summary": "出版社公開摘要已讀；作者認為早期求覺敘事未把慈悲利他呈為求覺的動機，並追查後續菩薩理想。此為學者的歷史論證方向，不替代各章及其原典核查。",
    "rights": "出版社公開書目及自撰摘要；未重製全文。",
    "supports": "比較文獻學研究將菩薩概念、誓願及授記分開追索。",
    "doesNotSupport": "未讀全書，不能據摘要獨立確定每項發展年代、所有部派情況或無其他早期菩薩材料。",
    "topics": [
      "菩薩",
      "早期佛教",
      "比較文獻學",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E77",
    "legacyAnchor": "s-empty-world-parallel",
    "type": "P1",
    "author": "巴利《相應部》35.85；漢譯《雜阿含》232",
    "title": "世間空：六處、我及我所的早期平行經",
    "year": "早期傳承；電子版2026-12-02讀回",
    "lang": "巴利文／漢文",
    "locator": "SN35.85:1.2–1.9（Mahāsaṅgīti blob 0c1864212e49786e86f1c6a52ea6df36be56a72a）；SA232 T02.56b21–c01（CBETA T02n0099 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2）",
    "url": "https://suttacentral.net/sn35.85",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b21",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/sn/sn35/sn35.85_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T02/T02n0099.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SN35.85:1.4：suññaṁ attena vā attaniyena vā；SA232：「眼空，常、恒、不變易法空，我所空」。",
    "summary": "兩本以眼等感官及其所緣、識、觸、受討論世間空；巴利為阿難問，漢譯為三彌離提問，漢譯多列常恒不變易法空及此性自爾。巴利略文不自行補為逐字引文。",
    "rights": "古典原文短引及自撰摘要；電子原典連結。",
    "supports": "早期跨傳承經典已用空說明經驗中缺少恆常可執取的我或我所；空不是後期大乘才出現的詞。",
    "doesNotSupport": "不能由這兩段證明所有早期空觀只此一義、完整中觀已在佛世形成，或等同任何後世宗派的空性哲學。",
    "topics": [
      "空",
      "六處",
      "無我",
      "SN35.85",
      "SA232",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-004-R9-01",
      "C13-004-R9-02"
    ]
  },
  {
    "id": "E78",
    "legacyAnchor": "s-kaccana-middle-way",
    "type": "P1",
    "author": "巴利《相應部》12.15；漢譯《雜阿含》301",
    "title": "有無二邊與苦的生滅：迦旃延經的早期平行本",
    "year": "早期傳承；電子版2026-12-02讀回",
    "lang": "巴利文／漢文",
    "locator": "SN12.15:2.1–3.9（Mahāsaṅgīti blob f62b192efa378ad4d2ef11b4d24d6e1a493efaee）；SA301 T02.85c17–86a03（CBETA T02n0099 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2）",
    "url": "https://suttacentral.net/sn12.15",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085c17",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/sn/sn12/sn12.15_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T02/T02n0099.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SA301：「離於二邊說於中道」；巴利§3.3 majjhena tathāgato dhammaṁ deseti。",
    "summary": "正見問答均反對執取有無二邊，以無明等條件說苦聚集滅。漢譯另有此有故彼有、此起故彼起及迦旃延解脫的結語；巴利此處未見同樣結語。",
    "rights": "古典原文短引及自撰摘要；電子原典連結。",
    "supports": "為後世中觀引用的迦旃延經母題提供早期平行傳本對照。",
    "doesNotSupport": "不能證《中論》作者讀過現存巴利或此漢譯本，不能把兩部經及中觀視為同一套逐字論證。",
    "topics": [
      "緣起",
      "中道",
      "有無",
      "SN12.15",
      "SA301",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-004-R9-01",
      "C13-004-R9-02"
    ]
  },
  {
    "id": "E79",
    "legacyAnchor": "s-madhyamaka-citation",
    "type": "P3",
    "author": "《中論》T1564（現存漢本署龍樹造、青目釋、鳩摩羅什譯）",
    "title": "《中論》引迦旃延經及緣起無自性論證",
    "year": "後出印度論著傳統；現存漢譯題署；電子版2026-12-02讀回",
    "lang": "漢文",
    "locator": "T30 no.1564 〈觀有無品〉20b01–06、〈觀四諦品〉33a22–25、33b01–26、33c03–15（CBETA T30n1564 blob abde3888504c0e48d3fba8ee10db0872a8e35265）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T30n1564_p0020b01",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T30n1564_p0033b11",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T30/T30n1564.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T30.20b01–02 偈：「佛能滅有無，如化迦旃延」；T30.33b11 偈讀「眾因緣生法，我說即是無」，33b15 釋文則作「我說即是空」。",
    "summary": "第15品明引迦旃延經離有無，顯示文本層次上的連結；第24品以因緣、無定性、假名、中道反駁空破壞因果四諦的質疑。保留現存漢本偈「無」和釋文「空」的不同讀文，不將慣用引句冒充本版原字。偈頌與青目釋也應分讀。",
    "rights": "古典原文短引、自撰摘要及電子原典連結。",
    "supports": "具體支持早期中道緣起母題與後出中觀論證的關聯，並顯示哲學論證的拓展。",
    "doesNotSupport": "未核梵藏及異版校記，不能裁定偈頌原始讀文、全部中觀起源、成書精確年代、傳承單線系譜或所有大乘空性詮釋。",
    "topics": [
      "中論",
      "空性",
      "緣起",
      "龍樹",
      "T1564",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E80",
    "legacyAnchor": "s-early-practice-elements",
    "type": "P2",
    "author": "巴利《增支部》8.54、《相應部》45.8",
    "title": "在家四具足與八正道：早期修行要素的不同組合",
    "year": "早期經典傳承；電子版2026-12-02讀回",
    "lang": "巴利文",
    "locator": "AN8.54:9.1–9.3、11.1–13.3（Mahāsaṅgīti blob 8c089e6465a79ed31a61f4ac5a8624b2a9e52802）；SN45.8:8.1–8.6、10.1–10.6（blob f114637d34c6054d03c83481be56cb03593be8d5）",
    "url": "https://suttacentral.net/an8.54",
    "altUrl": "https://suttacentral.net/sn45.8",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an8/an8.54_root-pli-ms.json",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/sn/sn45/sn45.8_root-pli-ms.json"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "AN8.54:9.3：Saddhāsampadā, sīlasampadā, cāgasampadā, paññāsampadā.",
    "summary": "AN8.54以在家者信、戒、施捨、慧四具足為一組，12.2具體提及樂於分施；SN45.8的正精進（四種努力）與正定（四禪）是八正道支分。兩經目的及組合不同，並未在所核段自稱六波羅蜜。",
    "rights": "古典原文短引、自撰摘要與公開電子原典連結。",
    "supports": "直接支持布施、戒、慧、精進及禪定等修行要素在早期傳承已有具體教說。",
    "doesNotSupport": "不證六度術語或全部六項已被早期僧團編為一套，不證所有平行經用詞或精確形成年代。",
    "topics": [
      "布施",
      "戒",
      "八正道",
      "精進",
      "禪定",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-005-R9-01"
    ]
  },
  {
    "id": "E81",
    "legacyAnchor": "s-patience-saw-parallel",
    "type": "P1",
    "author": "巴利《中部》21；漢譯《中阿含》193《牟犁破群那經》",
    "title": "鋸喻與不瞋：忍辱相關的跨傳承早期教誡",
    "year": "早期傳承；電子版2026-12-02讀回",
    "lang": "巴利文／漢文",
    "locator": "MN21:19.12–15、20.1–5、21.1–5（Mahāsaṅgīti blob 8388da261c4b895776318e7c9caf64c2ec63f7f5）；MA193 T01.746a13–24（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）",
    "url": "https://suttacentral.net/mn21",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0746a13",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn21_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0026.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MA193：「心不變易，口無惡言」，向傷害者起慈愍心。",
    "summary": "兩本以極端傷害譬喻訓練不瞋、避免惡言及培養慈心；漢本續列悲、喜、捨，巴利指定段集中慈心。這是忍受逆境、不以怨報怨的早期教誡，不是兩本皆已使用忍辱波羅蜜術語。",
    "rights": "古典原文短引、自撰摘要與電子原典連結。",
    "supports": "跨傳承保存忍耐、不瞋與慈心的修行內容。",
    "doesNotSupport": "不證忍辱波羅蜜名相、六度清單或要求受暴者不尋求安全與救助；不判全部異本相同。",
    "topics": [
      "忍辱",
      "慈心",
      "鋸喻",
      "中阿含",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": [
      "C13-005-R9-01"
    ]
  },
  {
    "id": "E82",
    "legacyAnchor": "s-six-perfections-daoxing",
    "type": "P3",
    "author": "《道行般若經》T224（現存漢本署支婁迦讖譯）",
    "title": "六波羅蜜在早期般若文獻中的組合與般若地位",
    "year": "現存漢譯經；譯者題署不等於獨立定年",
    "lang": "漢文",
    "locator": "T08 no.224, 434b03–20、436b09–11（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T08n0224_p0434b03",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T08n0224_p0436b09",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0224.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T08.436b10：「都盧六波羅蜜皆行」；434b07：「般若波羅蜜於五波羅蜜中最尊」。",
    "summary": "434b03–17先列檀、尸、羼提、惟逮、禪與般若，並逐一連到布施、戒、忍辱、精進、一心、智慧。434b18–20以大地譬喻般若地位；436b09–11明言六度皆行。這是明確整組的修行及其般若詮釋，不可簡化為只修智慧或直接倒填到早期經律。",
    "rights": "古典原文短引、自撰摘要及電子原典連結。",
    "supports": "現存早期般若漢本具體保存六波羅蜜及其菩薩修行結構。",
    "doesNotSupport": "不證六度首次發明、所有大乘相同、不同傳承的十度等同、確切成書日期或歷史佛陀逐字說過；未校梵犍陀羅全文。",
    "topics": [
      "六波羅蜜",
      "六度",
      "道行般若經",
      "T224",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E83",
    "legacyAnchor": "s-buddhas-across-time",
    "type": "P1",
    "author": "巴利《長部》14、26；漢譯《長阿含》1、6",
    "title": "過去六佛與未來彌勒：不同時期的佛陀敘事",
    "year": "早期傳承；2026-12-02電子版讀回",
    "lang": "巴利文／漢文",
    "locator": "DN14:1.4.1–7（Mahāsaṅgīti blob cedafa40199a91d827c61f553a83ce99d5da03cf）；DN26:25.1–6（03f7989f83a4bbe998929772d56eb2e4976d4002）；DA1 T01.1c27–2a03、DA6 T01.41c29–42a06（CBETA T01n0001 blob a108fba6d5cd24ee5fb98f3974b05878b79aef6b）",
    "url": "https://suttacentral.net/dn14",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0001c27",
    "extraUrls": [
      "https://suttacentral.net/dn26",
      "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0041c29",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/dn/dn14_root-pli-ms.json",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/dn/dn26_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0001.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "DA1：「過九十一劫，有毘婆尸佛」；DA6：「當於爾時，有佛出世，名為彌勒如來」。",
    "summary": "兩個巴漢經對均保存多位佛陀跨時間出世的敘事。DN14與DA1列過去六佛及現在釋迦牟尼；DN26與DA6說未來彌勒出世。相近敘事不等於每個段落同一年代，也不等於不同佛國現在同時有佛。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "現存早期經典傳承已保存多佛及未來佛觀念。",
    "doesNotSupport": "不證這些超長年代是實際歷史測年、過去與未來佛已由考古證實、佛國同時並存，或這些特定經段可確切定於佛世。",
    "topics": [
      "過去佛",
      "彌勒",
      "長阿含",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E84",
    "legacyAnchor": "s-two-buddhas-world",
    "type": "P1",
    "author": "巴利《中部》115；漢譯《中阿含》181《多界經》",
    "title": "兩佛並出不可：世界範圍與平行經用語",
    "year": "早期傳承；2026-12-02電子版讀回",
    "lang": "巴利文／漢文",
    "locator": "MN115:14.1–4（Mahāsaṅgīti blob 5e016fad9530076b7cc22f3ed92cfa7279b8f9a3）；MA181 T01.723c26–724a02（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）",
    "url": "https://suttacentral.net/mn115",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0723c26",
    "extraUrls": [
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn115_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0026.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MN115:14.1：ekissā lokadhātuyā ... apubbaṁ acarimaṁ；MA181：「世中有二如來者，終無是處」。",
    "summary": "巴利本明定同一世界界域及不先不後的兩位正等覺佛不可能並出；漢本用「世中」，並先述兩位轉輪王。不可把巴利明示的範圍與時間限定逐字套入漢本，也不由本段推論所有可能世界合計只能有一位佛。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "早期傳承存在限制兩佛並出的表述，並可核對巴漢用語差異。",
    "doesNotSupport": "不證其他世界是否實際存在或有佛，也不證早期已完整具備後出十方佛國體系。",
    "topics": [
      "多界經",
      "世界界域",
      "兩佛",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E85",
    "legacyAnchor": "s-prajna-other-buddha-fields",
    "type": "P3",
    "author": "《道行般若經》T224（現存漢本題署支婁迦讖譯）",
    "title": "其他佛國及現在諸佛：般若經的不同敘事層次",
    "year": "後出般若文獻傳承；譯者題署非獨立成書定年",
    "lang": "漢文",
    "locator": "T08 no.224, 435b09–20、440a02–10（CBETA T08n0224 blob fc2ab97ec040ca1717faf122d537f9208722e0da）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T08n0224_p0435b09",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T08n0224_p0440a02",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0224.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "435b15：「但見餘佛國」；440a07：「過去、當來、今現在佛」。",
    "summary": "前段是善男子善女人夢見其他佛國與佛說法的宗教敘事，後段以大量佛剎及三世諸佛說明勸助功德；可見多佛國與現在諸佛的文獻觀念，不能把夢喻或功德譬量當作天文觀測。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "具體顯示般若文獻的佛國世界觀與修行敘事。",
    "doesNotSupport": "不證佛國物理存在、宇宙距離、教說首次出現的日期或確切地域，不將所有般若經判為同時成書。",
    "topics": [
      "佛國",
      "三世諸佛",
      "道行般若",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E86",
    "legacyAnchor": "s-amitabha-t362",
    "type": "P3",
    "author": "《佛說阿彌陀三耶三佛薩樓佛檀過度人道經》T362",
    "title": "曇摩迦二十四願與西方須摩題",
    "year": "大本淨土經漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T12 no.362, 300b04–07、301a11–22、303b17–22（CBETA T12n0362 blob d6043aaeb112d645d09ab52d1b1f96719ad5af64）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0362_p0301a11",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T12n0362_p0303b17",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T12n0362_p0300b04",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0362.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "301a14：「是二十四願經」；303b18：「名須摩題，正在西方」。",
    "summary": "本經先說過去、當來及他方現在佛，再敘曇摩迦選取佛國所願、二十四願、成阿彌陀佛及西方須摩題。十小劫、千億萬須彌山佛國等是本經敘事，並非實測。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "此大本淨土漢譯確有佛國選願、二十四願及西方阿彌陀佛的敘事。",
    "doesNotSupport": "不證全部二十四願的逐願對勘、確切譯年及譯者歸屬、最早形成地域、宗教敘事的物理真實性。",
    "topics": [
      "阿彌陀佛",
      "二十四願",
      "須摩題",
      "S13",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E87",
    "legacyAnchor": "s-amitabha-t360",
    "type": "P3",
    "author": "《佛說無量壽經》T360",
    "title": "法藏願文、安樂國與十念的限定條件",
    "year": "大本淨土經漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T12 no.360, 268a26–b02、270a03–08、272c04–09（CBETA T12n0360 blob c8ed748c131e7941ccb5be0e68e4e940a88aa927）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0360_p0268a26",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T12n0360_p0270a03",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T12n0360_p0272c04",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0360.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "268a26–28：「至心信樂欲生我國，乃至十念」；「唯除五逆、誹謗正法」。",
    "summary": "所核願文包括至心信樂、欲生佛國、乃至十念及排除條件；下一願另述發菩提心、修功德及臨終現前。270a03–08說法藏已成佛、西方安樂、十劫；272c04–09另有下輩發菩提心及專念。不能抽去條件或把不同願文合為一句。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "T360指定段的願文、佛國名稱與往生相關條件可直接核對。",
    "doesNotSupport": "未逐條清點全願文，不推斷其他版本的願數、成書先後、譯者、十念與現代口頭稱名完全相同或宗教結果已實證。",
    "topics": [
      "無量壽經",
      "法藏",
      "安樂國",
      "十念",
      "S13",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E88",
    "legacyAnchor": "s-amitabha-t366",
    "type": "P3",
    "author": "《佛說阿彌陀經》T366",
    "title": "西方極樂、執持名號與一至七日",
    "year": "短本淨土經漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T12 no.366, 346c10–16、347b09–21（CBETA T12n0366 blob 8b983b818d02c649b3b110672b997d695335add0）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0366_p0346c10",
    "altUrl": "https://cbetaonline.dila.edu.tw/zh/T12n0366_p0347b09",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0366.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "346c10–12：「從是西方過十萬億佛土」；347b11–13：「執持名號」及「一心不亂」。",
    "summary": "短本說西方極樂、阿彌陀今現在說法，並述少善根福德因緣不足、執持名號一至七日、一心不亂與臨終往生；另述東方等諸佛稱歎。不把此經的時間、名稱及條件改成T360的乃至十念。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "短本淨土經的特定佛國與修持敘事及多佛觀念。",
    "doesNotSupport": "未校T367、梵藏本及所有傳承，不證精確初創時地、宗教往生效果或早期經藏窮盡性不存在判斷。",
    "topics": [
      "阿彌陀經",
      "極樂",
      "執持名號",
      "S13",
      "S14"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E89",
    "legacyAnchor": "s-tathagatagarbha-t666",
    "type": "P3",
    "author": "《大方等如來藏經》T666（題署佛陀跋陀羅譯）",
    "title": "蓮花中佛身、煩惱覆藏與佛性",
    "year": "東晉漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T16 no.666, 457b26–c12（CBETA T16n0666 blob 67143db96dfde20b41c8df03517c00f958062c90）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T16n0666_p0457b26",
    "extraUrls": [
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T16/T16n0666.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "457c02–03：「煩惱身中有如來藏，常無染污、德相備足」；457c07–08：「一切眾生如來之藏常住不變」。",
    "summary": "蓮花萎變而其中化佛顯現，是經中用以解釋煩惱覆藏及除障顯現佛性的譬喻。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "指定漢譯明確提出如來藏及常住不變的表述。",
    "doesNotSupport": "不證初創時地、T667與梵藏異文、所有佛性學說一致或譬喻為實物觀測。",
    "topics": [
      "如來藏",
      "佛性",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E90",
    "legacyAnchor": "s-srimala-t353",
    "type": "P3",
    "author": "《勝鬘師子吼一乘大方便方廣經》T353",
    "title": "覆藏、法身與空／不空如來藏",
    "year": "漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T12 no.353, 221b17–20、221c13–19（CBETA T12n0353 blob 4f6c633ac1b6c0108d34d90345e818b03365630e）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0353_p0221c13",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T12n0353_p0221b17",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0353.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "221c16–18：「空如來藏，若離、若脫、若異一切煩惱藏」；「不空如來藏，過於恒沙不離、不脫、不異、不思議佛法」。",
    "summary": "法身章區分被煩惱所纏之如來藏與出煩惱藏法身；空義章分別提出空、不空兩面。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "支持特定後出大乘文本的兩種空智語境，不把不空佛法混作五蘊常住。",
    "doesNotSupport": "未遍校其他漢梵藏本或判定哲學真理；不能推出一切佛性思想皆同一常我論。",
    "topics": [
      "勝鬘經",
      "如來藏",
      "空不空",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E91",
    "legacyAnchor": "s-trimsika-t1586",
    "type": "P3",
    "author": "《唯識三十論頌》T1586（題署世親造、玄奘譯）",
    "title": "三能變、阿賴耶識與三性",
    "year": "唐漢譯；印度論書的形成年代另依研究估定",
    "lang": "漢文",
    "locator": "T31 no.1586, 60a27–b19、61a14–23（CBETA T31n1586 blob b5e034f914f8ab94945b96a861857e6cc2e00be3）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T31n1586_p0060a27",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T31n1586_p0061a14",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T31/T31n1586.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "60a28–29：「此能變唯三：謂異熟、思量，及了別境識」；61a16–17：「依他起自性，分別緣所生。圓成實於彼，常遠離前性」。",
    "summary": "第1–8頌列三能變、初阿賴耶識、第二思量與第三六種了境識；第20–23頌另析遍計所執、依他起、圓成實及三無性。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "現存漢譯有高度系統化的心識與三性分類；不是將早期五蘊之識單純改名。",
    "doesNotSupport": "不證世親全部作品的作者歸屬、原梵本全文、任何單一唯識解釋排他正確或現代神經科學已證實。",
    "topics": [
      "唯識",
      "三能變",
      "三性",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E92",
    "legacyAnchor": "s-mahayanasamgraha-t1594",
    "type": "P3",
    "author": "《攝大乘論本》T1594（題署無著造、玄奘譯）",
    "title": "自性身、受用身、變化身",
    "year": "唐漢譯；印度論書的形成年代另依研究估定",
    "lang": "漢文",
    "locator": "T31 no.1594, 133a14–21、149a18–26（CBETA T31n1594 blob 419028e96ef0ecf944e64d778898feb623e32f41）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T31n1594_p0149a18",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T31n1594_p0133a14",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T31/T31n1594.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "149a19–20：「一、由自性身，二、由受用身，三、由變化身」。",
    "summary": "彼果智分第十一明列自性身為法身、受用身依法身而有清淨佛土眾會及大乘法樂、變化身依法身而示現出生至入涅槃等敘事。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "完整三身的特定分類及各身角色可直接在論書定位。",
    "doesNotSupport": "不證三身理論的第一創作者、所有宗派用詞一致、各佛身的客觀實存或傳統作者逐字原稿。",
    "topics": [
      "攝大乘論",
      "三身",
      "法身",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E93",
    "legacyAnchor": "s-early-body-mind",
    "type": "P2",
    "author": "巴利尼柯耶（Mahāsaṅgīti 電子版）",
    "title": "無我之識、見法見佛與法身稱謂",
    "year": "現存巴利經典電子校勘版",
    "lang": "巴利文",
    "locator": "SN22.59:5.1–5.4（blob b9fa2679d0ff4b0e4bda9595c9b40787453269be）；SN22.87:3.2–3.3（blob def5d942eaa8c2499c91f91bd3a7696ba4994081）；DN27:9.6（blob 48b705bea1339f0d17feccbc681958cb3b92a255）",
    "url": "https://suttacentral.net/dn27",
    "extraUrls": [
      "https://suttacentral.net/sn22.59",
      "https://suttacentral.net/sn22.87",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/dn/dn27_root-pli-ms.json"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "SN22.59:5.1: Viññāṇaṁ anattā.；SN22.87:3.2: Yo kho, vakkali, dhammaṁ passati so maṁ passati;；DN27:9.6: ‘dhammakāyo’ itipi",
    "summary": "前者論識非我；病中跋迦梨的經文談見法見佛；DN27把法身等作如來的稱謂。各段議題不同。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "提供具體早期術語及語境作比較，不能單憑法身一詞將完整三身體系回投到早期經文。",
    "doesNotSupport": "本卡只核指定巴利段落，未窮盡阿含及其他傳本，不能證明所有早期資料不存在後期術語。",
    "topics": [
      "識",
      "無我",
      "法身",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E94",
    "legacyAnchor": "s-yogacara-sep-2024",
    "type": "R",
    "author": "Stanford Encyclopedia of Philosophy",
    "title": "Yogācāra",
    "year": "2024",
    "lang": "英文",
    "locator": "導言；§3.2 三性；§3.3 唯心說起源；2026-12-02 讀取指定正文",
    "url": "https://plato.stanford.edu/entries/yogacara/",
    "extraUrls": [],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "導言把無著、世親約置於四至五世紀，視為最早的系統化者；三性分析與唯心詮釋有爭論，最早瑜伽行文獻並非都具有成熟唯心說。",
    "rights": "自撰摘要；連結公開研究正文，不重製全文。",
    "supports": "支持原稿約四至五世紀的系統化概述與思想層次之區別。",
    "doesNotSupport": "非原典成書日或所有作者身分的確證；指定正文不是全面閱讀其全部引據。",
    "topics": [
      "唯識",
      "思想史",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E95",
    "legacyAnchor": "s-buddhanature-gardner-2019",
    "type": "R",
    "author": "Alex Gardner",
    "title": "A History of Buddha-Nature Theory: The Literature and Traditions",
    "year": "2019-09-10",
    "lang": "英文",
    "locator": "Tathāgatagarbha Scripture 段；2026-12-02 讀取指定正文",
    "url": "https://buddhanature.tsadra.org/index.php/History",
    "extraUrls": [],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "指定段比較 Radich 對大乘涅槃經早至二世紀的估計與 Zimmermann 對如來藏經三世紀的估計；早期如來藏經群的出現順序未有充分共識。",
    "rights": "自撰摘要；連結公開研究正文，不重製全文。",
    "supports": "支持如來藏屬大乘思想發展而形成先後存在爭議。",
    "doesNotSupport": "未讀其引用的兩位作者全部著作，不把二、三世紀估計寫成精確起源年份。",
    "topics": [
      "如來藏",
      "佛性史",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E96",
    "legacyAnchor": "s-dhammadinna-mn44-ma210",
    "type": "P1",
    "author": "巴利《中部》MN44／漢譯《中阿含》MA210",
    "title": "法樂比丘尼問答、如法認可及敘事異文",
    "year": "兩傳承的現存電子版本；非佛世原始抄卷",
    "lang": "巴利文／漢文",
    "locator": "MN44:29.14–30.6（Mahāsaṅgīti blob dea57b5a0b0c7ec84037b692046bbfa12b22e480）；MA210 T01.788a14–24、790a14–b07（CBETA T01n0026 blob 4e71dc255731518b4ad13f24f43bf02631fd543e）",
    "url": "https://suttacentral.net/mn44",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0788a14",
      "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0790a14",
      "https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn44_root-pli-ms.json",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T01/T01n0026.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "MN44:30.5: ahampi taṁ evamevaṁ byākareyyaṁ；MA210 790a27–29：「汝說真實，說如法、說法次法」。",
    "summary": "兩本都保存法樂比丘尼答問、最後由佛陀確認回答如法的敘事。巴利本稱提問者 Visākha 為 upāsaka（男居士），由其向佛轉述；漢本稱毘舍佉優婆夷（女居士），由法樂比丘尼向佛回報。巴利在涅槃之對問止於梵行以涅槃為究竟；漢本明答涅槃無對。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "早期巴漢指定文本容納弟子說法及佛陀認可的敘事，並非只有佛陀作每一句回答。",
    "doesNotSupport": "不證歷史人物身分已決、問答原話或佛陀對所有後出文獻的認可；兩本有共同傳承的可能，非兩位獨立目擊者。",
    "topics": [
      "佛語",
      "法樂比丘尼",
      "MN44",
      "MA210",
      "S13"
    ],
    "scopeStatus": "PENDING",
    "scopeReason": "原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
    "scopeReview": "PENDING／早期正文候選",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E97",
    "legacyAnchor": "s-mahayanasamgraha-authority",
    "type": "P3",
    "author": "《攝大乘論》T1593（題署真諦譯）／《攝大乘論本》T1594（題署玄奘譯）",
    "title": "大乘佛語權威論證及三身譯詞",
    "year": "現存兩種漢譯；原作形成、傳本系譜另考",
    "lang": "漢文",
    "locator": "T31 no.1593, 113b28–c11、129c01–10、132c04–07（CBETA T31n1593 blob b58a3fe2a4f046b85056302d7725c3d6fe0dc51b）；T31 no.1594, 133a03–27、149a18–26（CBETA T31n1594 blob 419028e96ef0ecf944e64d778898feb623e32f41）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T31n1593_p0113c03",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T31n1594_p0133a03",
      "https://cbetaonline.dila.edu.tw/zh/T31n1593_p0129c01",
      "https://cbetaonline.dila.edu.tw/zh/T31n1594_p0149a18",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T31/T31n1593.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T31/T31n1594.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T1593 113c08：「是如來正說」；T1594 133a27：「故許大乘真佛語」。",
    "summary": "兩譯都以十項殊勝內容、導向無上菩提及一切智智等論證大乘正當性。T1593 113c03稱自性身、應身、化身，129c03–10又用自性身、受用身、變化身；T1594 149a19–20用自性身、受用身、變化身。應依指定段落，不混譯詞，也不將同一論書兩譯算成兩份獨立的佛世見證。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "支持特定大乘論書的內部佛語正當性論證及三身術語異文。",
    "doesNotSupport": "不把論書自身主張當作歷史佛陀親說的外部證明，不證所有早期經文都無十項內容、所有宗派皆接受同一標準或最早定型年代。",
    "topics": [
      "佛語",
      "攝大乘論",
      "三身",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E98",
    "legacyAnchor": "s-tathagatagarbha-t667",
    "type": "P3",
    "author": "《大方廣如來藏經》T667（題署不空譯）",
    "title": "蓮花譬喻與常恒不變的另一漢譯見證",
    "year": "唐漢譯傳承；現存電子本非原始抄卷",
    "lang": "漢文",
    "locator": "T16 no.667, 461a10–21、461c16–28（CBETA T16n0667 blob a22eecadcfe11d4b0f4069015310a453645ca013）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T16n0667_p0461c16",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T16n0667_p0461a10",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T16/T16n0667.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "461c20–21：「法性、法界、一切有情如來藏常恒不變」。",
    "summary": "T667 以萎花內如來示現、除遣煩惱藏與修行取得清淨如來實體為敘事；T666 457c07–08 用「一切眾生如來之藏常住不變」。共有覆藏與不變表述，但 T667 此段另有法性、法界等用語。",
    "rights": "古典短引、自撰摘要及電子原典連結。",
    "supports": "支持兩種漢譯指定段的共同意象與措辭差異。",
    "doesNotSupport": "未遍校兩經全部譬喻、梵藏本或譯詞來源，不證最初形成先後、譬喻實物存在及佛陀親說。",
    "topics": [
      "如來藏",
      "佛性",
      "T667",
      "S13"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "retrieved": "2026-12-02",
    "rights": "古典短引、自撰摘要、原典連結。",
    "topics": [
      "大乘起源",
      "居家",
      "出家",
      "S13"
    ],
    "id": "E99",
    "legacyAnchor": "s-ugra-lay-renunciant",
    "type": "P3",
    "author": "《法鏡經》T322／《郁迦羅越問菩薩行經》T323",
    "title": "居家與出家菩薩：知足、閑居與居家郁迦",
    "year": "現存漢譯，非佛世原件",
    "lang": "漢文",
    "locator": "T12.15c06–19、19a20–24、19c08–14（T12n0322 blob 18e7cc5423f4b26f96c55ef3683be715716098be）；T12.23b14–23、27c14–23、28a18–25、30c03–07（T12n0323 blob 7f45caf14fec315485fba64dca64c6dfceeac2d6）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T12n0322_p0019a20",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T12n0323_p0028a18",
      "https://cbetaonline.dila.edu.tw/zh/T12n0323_p0030c03",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0322.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T12/T12n0323.xml"
    ],
    "access": "PRIMARY_CHECKED",
    "excerpt": "T322 19a21–22：「未曾有開士在家為得道者，皆去家，入山澤」。",
    "summary": "兩譯皆談居家與出家修行；T322推重出家知足；T323列樹下塚間、少求及三昧，又在30c03–07肯定居家郁迦教化與智慧勝於眾多出家菩薩。",
    "supports": "不能概括早期大乘文本一律反僧、輕視出家修行。",
    "doesNotSupport": "兩譯非獨立人口樣本；未校T310第19會及藏本，不證創始者身分、實際人數或修證效果。",
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "retrieved": "2026-12-02",
    "rights": "古典短引、自撰摘要、原典連結。",
    "topics": [
      "大乘起源",
      "居家",
      "出家",
      "S13"
    ],
    "id": "E100",
    "legacyAnchor": "s-pratyutpanna-lay-monastic",
    "type": "P3",
    "author": "《般舟三昧經》T418",
    "title": "白衣與比丘菩薩修行及布施動機",
    "year": "現存漢譯見證",
    "lang": "漢文",
    "locator": "T13.909b20–29、910b12–21（T13n0418 blob 7e905d7096ea403401bc6581b229f68ee802b367）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T13n0418_p0910b12",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T13n0418_p0909b20",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T13/T13n0418.xml"
    ],
    "access": "PRIMARY_CHECKED",
    "excerpt": "910b19–20：「不念我當自得其福，當用萬民故施」。",
    "summary": "白衣段要求五戒、八關齋、離欲、學守三昧及敬持戒比丘；比丘段批評為後世欲樂持戒。",
    "supports": "居家道路不必然降低修行門檻。",
    "doesNotSupport": "規範不等於實踐，不證寺院沒有經濟利益或全部創始者動機；未校其他傳本。",
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "retrieved": "2026-12-02",
    "rights": "自撰摘要及論文入口。",
    "topics": [
      "大乘起源",
      "居家",
      "出家",
      "S13"
    ],
    "id": "E101",
    "legacyAnchor": "s-harrison-1987-identity",
    "type": "R",
    "author": "Paul Harrison",
    "title": "Who Gets to Ride in the Great Vehicle? Self-Image and Identity Among the Followers of the Early Mahāyāna",
    "year": "1987",
    "lang": "英文",
    "locator": "JIABS 10(1),67–89；pp.74–76、86 指定正文；p.75頁面影像另核，p.76影像取回失敗",
    "url": "https://doi.org/10.2143/JIABS.10.1.3286156",
    "extraUrls": [
      "https://journals.ub.uni-heidelberg.de/index.php/jiabs/article/download/8709/2616/8517#page=11"
    ],
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "分析早期漢譯居家參與與出家理想並存，推測其文本觀點可能以大乘比丘為主。",
    "supports": "在家反僧單一起源說受到文本研究挑戰。",
    "doesNotSupport": "指定正文不等於全部引據複核；不以規範推算歷史參與比例或證實唯一森林起源。",
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "retrieved": "2026-12-02",
    "rights": "公開摘要自撰轉述。",
    "topics": [
      "大乘起源",
      "居家",
      "出家",
      "S13"
    ],
    "id": "E102",
    "legacyAnchor": "s-drewes-origin-abstract",
    "type": "R",
    "author": "David Drewes",
    "title": "Early Indian Mahāyāna Buddhism I: Recent Scholarship",
    "year": "2010",
    "lang": "英文",
    "locator": "Religion Compass 4(2):55–65 公開摘要；Oxford Bibliographies Early Mahayana (2013, 2021 reviewed) 公開導言",
    "url": "https://doi.org/10.1111/j.1749-8171.2009.00195.x",
    "extraUrls": [
      "https://doi.org/10.1093/obo/9780195393521-0145"
    ],
    "access": "ABSTRACT_ONLY",
    "excerpt": "",
    "summary": "綜述修正在家反僧及大眾部單線起源舊說，另有森林修行者與經書崇拜假說。",
    "supports": "研究史導讀，非已核證原稿依據。",
    "doesNotSupport": "未讀全文，不證替代假說為確證或所有學者一致。",
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E103",
    "legacyAnchor": "s-catalog-sengyou-daonan",
    "type": "P3",
    "author": "釋僧祐《出三藏記集》卷五（保存道安錄）",
    "title": "抄經、疑經與記名撰述的古代經錄",
    "year": "梁代經錄；保存東晉道安材料",
    "lang": "漢文",
    "locator": "T55.37c01–09、37c22；38b07–16、38c16–27；39a01–07、39a19–25（CBETA T55n2145 blob 918b18705930757ab6e8080870b73ffee033735f）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T55n2145_p0038b07",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T55n2145_p0037c01",
      "https://cbetaonline.dila.edu.tw/zh/T55n2145_p0038c17",
      "https://cbetaonline.dila.edu.tw/zh/T55n2145_p0039a06",
      "https://cbetaonline.dila.edu.tw/zh/T55n2145_p0039a24",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T55/T55n2145.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "道安錄序 38b14–16：「今列意謂非佛經者如左」；僧祐 39a06–07：「又無此經故入疑錄」。39a25 記曇靖撰。",
    "summary": "抄經錄區分省文略說與後人抄撮，37c22列抄法華藥王品；道安疑經錄結計26部30卷；僧祐疑經偽撰雜錄將《比丘應供法行經》因舊無譯名、羅什所出亦無此經列疑，另記《提謂波利經》為曇靖撰。",
    "rights": "古典短引、自撰摘要及原典連結。",
    "supports": "古代佛教經錄已明確討論疑偽、摘編及譯者歸屬，且區分存疑與記名撰述；收錄本身不是佛世親說證明。",
    "doesNotSupport": "現存經錄不是道安手稿，僧祐的記載及判準不等於現代獨立鑑定；未取所列經典的完整版本，不能判定所有疑經偽造或作者欺騙動機，本卡不以古代經錄代替現代政策證據；後者另見 E104。",
    "topics": [
      "S14",
      "經錄",
      "疑經",
      "抄經"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E104",
    "legacyAnchor": "s-cbeta-collection-policy",
    "type": "R",
    "author": "財團法人佛教電子佛典基金會（CBETA）",
    "title": "現代電子佛典的收錄立場與歷代經錄差異",
    "year": "官方網頁（2026-12-02 查閱）",
    "lang": "中文",
    "locator": "常見問答「經文與收錄」第3、4題；官方〈關於 CBETA 收錄疑偽經及學者針對疑偽經討論的立場〉正文第2、3段（以「CBETA 是電子佛典提供者」「其實不僅現代學者」起首定位）",
    "url": "https://cbeta.org/post/30674",
    "extraUrls": [
      "https://cbeta.org/faq"
    ],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "基金會將自身定位為數位文獻提供者，不為所收作品認定真偽或宗派優劣；其聲明說明歷代經錄編者對疑偽的判斷及入藏內容有差異。另設現代典籍收錄審議制度，不等於佛陀親說的歷史認證。",
    "rights": "官方公開正文之自撰摘要及連結；未轉載全文。",
    "supports": "限定證實 CBETA 自述的現代收錄政策，及其對歷代藏經差異的說明；不是某部佛典的真偽鑑定。",
    "doesNotSupport": "機構政策不是所有典籍的歷史鑑定，也不證明某一經必真或必偽；未逐部驗查歷代入藏標準、各藏經版本及政策實際執行。兩頁同一機構，不算獨立歷史證據。",
    "topics": [
      "S14",
      "CBETA",
      "現代收錄政策",
      "疑偽經"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E105",
    "legacyAnchor": "s-surangama-distinct-texts",
    "type": "P3",
    "author": "《大佛頂如來密因修證了義諸菩薩萬行首楞嚴經》T945／《佛說首楞嚴三昧經》T642",
    "title": "兩部首楞嚴經的獨立題署、說法場景及指定語彙",
    "year": "現存漢文見證；題署各屬唐、後秦",
    "lang": "漢文",
    "locator": "T19.106b02–24、145c01–10（T19n0945 blob ee052d16bf6b1bb0d8b2dd24e3c5459c0511fd35）；T15.629b11–16、629c10–20、630a21–29（T15n0642 blob adaf4543532d5c357165adf35c19fa0b1aceb3ab）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T19n0945_p0106b06",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T19n0945_p0145c01",
      "https://cbetaonline.dila.edu.tw/zh/T15n0642_p0629b11",
      "https://cbetaonline.dila.edu.tw/zh/T15n0642_p0630a21",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T19/T19n0945.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T15/T15n0642.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T945 題署「房融筆授」；T642 題署「三藏鳩摩羅什譯」。T945 145c01–03 先說不依正覺修三摩地，再列十種仙。",
    "summary": "T945 卷首有般剌蜜帝、房融、彌伽釋迦三種角色，場景為室羅筏城；T642 為王舍城堅意菩薩問三昧。T945 145c03–10 列服餌、草木、金石、津液、呪禁等術語。",
    "rights": "古典短引、自撰摘要及原典直連。",
    "supports": "兩經非同一經本；T945 確實包含相關語彙，且該段以不依正覺修三摩地為前提。",
    "doesNotSupport": "題署不是譯場原始簽名；未取得 T945 梵本、譯稿、房山石經原件或全部 T642 梵藏平行；不能由語彙或相似經名推定唯一成書地、作者動機或修行效果。",
    "topics": [
      "S14",
      "楞嚴經",
      "首楞嚴三昧經",
      "經名",
      "十種仙"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E106",
    "legacyAnchor": "s-surangama-catalog-attributions",
    "type": "P3",
    "author": "智昇《開元釋教錄》T2154、《續古今譯經圖紀》T2152；圓照《貞元新定釋教目錄》T2157",
    "title": "唐代經錄中的懷迪筆受、房融筆受與懷迪證譯",
    "year": "唐代經錄傳本",
    "lang": "漢文",
    "locator": "T55.571c14–26、603a21–24（T55n2154 blob e78f7dad7078fc9f31290fc04476a5040593fc66）；371c24–372a06（T55n2152 blob 72659c2ad1cf63a2a7302fb946c0f9cc2eb8684c）；874a14–27、935a01–03（T55n2157 blob 96c960748fd96ef48509d464ef47c5421b368c38）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T55n2154_p0571c14",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T55n2154_p0603a21",
      "https://cbetaonline.dila.edu.tw/zh/T55n2152_p0371c24",
      "https://cbetaonline.dila.edu.tw/zh/T55n2157_p0874a14",
      "https://cbetaonline.dila.edu.tw/zh/T55n2157_p0935a01",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T55/T55n2154.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T55/T55n2152.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T55/T55n2157.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T2154 571c24–25：「迪筆受經旨兼緝綴文理」；T2152 372a04–05：「房融筆受……懷迪證譯」。",
    "summary": "《開元錄》說懷迪遇未具名梵僧並共同譯出十卷；《續圖紀》記般剌蜜帝神龍元年於廣州、彌伽釋迦譯語、房融筆受、懷迪證譯。《貞元錄》保存近似後一敘事，另列般剌蜜帝譯十卷。",
    "rights": "古典短引、自撰摘要及原典連結。",
    "supports": "限定證明現存唐代經錄對同名十卷經的譯場角色記載有差異，並存在敘事傳承。",
    "doesNotSupport": "同作者經錄及後出的續錄不能當作三份獨立目擊；兩套署名的原始傳本和後代改寫尚未全校，不直接證實705年譯場、梵本實存或政治動機。",
    "topics": [
      "S14",
      "楞嚴經",
      "懷迪",
      "房融",
      "經錄"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E107",
    "legacyAnchor": "s-jia-2022-surangama-debate",
    "type": "R",
    "author": "Jinhua Jia",
    "title": "Translation and Interaction: A New Examination of the Controversy over the Translation and Authenticity of the Śūraṃgama-sūtra",
    "year": "2022",
    "lang": "英文",
    "locator": "Religions 13(6), 474；pp.4–5、7、10–12 指定正文及結論；房山傳本、譯者歸屬、日本舊錄、道教語彙的討論",
    "url": "https://doi.org/10.3390/rel13060474",
    "extraUrls": [
      "https://www.mdpi.com/2077-1444/13/6/474",
      "https://www.wisdomlib.org/uploads/journals/mdpi-relig/2022-volume-13-issue-6--2077-1444-13-6-474-.pdf",
      "https://www.academia.edu/121802246/Translation_and_Interaction_A_New_Examination_of_the_Controversy_over_the_Translation_and_Authenticity_of_the_%C5%9A%C5%ABra%E1%B9%83gama_s%C5%ABtra"
    ],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "作者整理望月信亨等對譯者及漢地語彙的質疑，提出房山本與另一流通本可解釋署名差異，並主張政治處境、翻譯替換及潤色能解釋若干中國元素。作者另引玄叡等史料中的日本爭論。",
    "rights": "開放授權論文 CC BY 4.0；自撰摘要及出版入口。",
    "supports": "直接確認2022年研究仍在檢驗來源爭議，並有具體的翻譯互動替代解釋；其論證不可省略為單人偽造定論。",
    "doesNotSupport": "本次讀公開正文指定範圍，PDF頁面影像取回失敗；未取得房山原石、玄叡原本、日本舊寫本或望月等原論全文；作者的政治及印度原本重建是論證，不等同所有學者接受，也不證佛陀親說。",
    "topics": [
      "S14",
      "楞嚴經",
      "Jia",
      "房融",
      "翻譯互動"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E108",
    "legacyAnchor": "s-heart-chinese-variants",
    "type": "P4",
    "author": "CBETA T223、T250、T251",
    "title": "《大品般若》與兩部《心經》的逐段漢文異讀",
    "year": "現存漢文傳本；題署年代不等同成書年代",
    "lang": "漢文",
    "locator": "T08.223a10–24（T08n0223 blob 18f1917011c203e821ade3779eef93830e7a8f7d）；847c09–29（T08n0250 blob 63632301b20c056ee8856ed71de5745016926d6f）；848c02–23（T08n0251 blob cb980a574c2119d7b5e9a6280d5b081d12f6a0e4）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T08n0223_p0223a10",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T08n0250_p0847c09",
      "https://cbetaonline.dila.edu.tw/zh/T08n0251_p0848c06",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0223.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0250.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T08/T08n0251.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "T223 223a16 與 T250 847c16 都有「是空法非過去、非未來、非現在」，T251 848c09–10 在不增不減後直接接空中無色。",
    "summary": "T223 223a10–12 與 T250 847c11–13 有各蘊空故無相的句組，T251 未載；核心空相句組高度重疊。T250/T251 起首皆有度一切苦厄而 T223 本段未載；T223 223a21–24 繼續列果位，兩心經轉入以無所得故。",
    "rights": "古典原文短引及自撰段落對照。",
    "supports": "現存漢文文字高度重疊並有可精確定位的取捨、譯語與順序差異；與摘編說相容。",
    "doesNotSupport": "未由這三段獨立核對梵文原件；不能僅依漢文重疊或題署決定梵漢方向、T250與T251相對年代、唯一作者及意圖。",
    "topics": [
      "S14",
      "心經",
      "T223",
      "T250",
      "T251",
      "異文"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E109",
    "legacyAnchor": "s-nattier-japanese-translation",
    "type": "R",
    "author": "Jan Nattier 著；工藤順之、吹田隆道 日譯",
    "title": "1992《心經》來源論文的2006年公開日譯：指定段與結論",
    "year": "1992原刊；2006日譯",
    "lang": "日文（英文論文之譯本）",
    "locator": "《三康文化研究所年報》37（2006）17–83；日譯 pp.18–20（研究設計及小本）、35–37（原刊段落標記170.11–172.5及語文比較）、62–63（198.10–199.12 結論）、72–73（注47–48）",
    "url": "https://iriab.soka.ac.jp/content/pdf/kudo/Kudo2006%28J%29-Heart%20Sutra%20%28J.Nattier%29.pdf#page=2",
    "extraUrls": [
      "https://dlbs.liberal.ntu.edu.tw/search/search_detail.jsp?seq=586988",
      "https://doi.org/10.2143/JIABS.15.2.3286001"
    ],
    "retrieved": "2026-12-02",
    "access": "FULLTEXT_CHECKED",
    "excerpt": "",
    "summary": "已取得創價大學網站公開日譯文字，讀指定正文與結論。作者以梵漢大品和心經四者的差異支持漢語中介後回譯；例如老死盡的兩個梵文詞及不生等否定語法。玄奘本人角色是額外假設，非必須條件。注47–48討論陀羅尼與摘編體裁的替代解釋。",
    "rights": "公開日譯論文連結；自撰摘要，不重製全文。",
    "supports": "直接確認該論文的論證（經2006日譯）、其限定假說及體裁討論，不再僅靠其他研究轉述。",
    "doesNotSupport": "1992英文原刊仍未取得；日譯與原刊不是獨立證據；未逐字比對全篇、梵文寫本或福井原著，PDF頁面影像取回失敗；不能由此決定玄奘確為作者、詐欺意圖或修行效果。",
    "topics": [
      "S14",
      "心經",
      "Nattier",
      "日譯",
      "回譯",
      "陀羅尼"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  },
  {
    "id": "E110",
    "legacyAnchor": "s-heart-early-commentaries",
    "type": "P3",
    "author": "窺基《般若波羅蜜多心經幽贊》T1710；圓測《佛說般若波羅蜜多心經贊》T1711",
    "title": "唐代註釋對大經摘錄與簡集綱要的記載",
    "year": "唐代註釋現存傳本",
    "lang": "漢文",
    "locator": "T33.524a25–29（T33n1710 blob 1c348ec51a1cc5c1909a25825a63ec9c0eb8a0cf）；543b16–19（T33n1711 blob f60712befabf23203ae50b2fe729c63c27784ce4）",
    "url": "https://cbetaonline.dila.edu.tw/zh/T33n1710_p0524a25",
    "extraUrls": [
      "https://cbetaonline.dila.edu.tw/zh/T33n1711_p0543b16",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T33/T33n1710.xml",
      "https://github.com/cbeta-org/xml-p5/blob/master/T/T33/T33n1711.xml"
    ],
    "retrieved": "2026-12-02",
    "access": "PRIMARY_CHECKED",
    "excerpt": "窺基：「錄其堅實妙最之旨，別出此經」；圓測：「於諸般若簡集綱要，故唯正宗」。",
    "summary": "窺基用大經廣博、傳習不易解釋抽取要旨；圓測以簡集綱要解釋小本無序及流通分。",
    "rights": "古典短引、自撰摘要及原典直連。",
    "supports": "早期漢文註釋確有摘錄／簡集的解釋，補強文本重疊可由摘編理解的歷史脈絡。",
    "doesNotSupport": "兩註釋未在指定句證明摘編者姓名、漢梵翻譯方向或偽托動機；不是現場編纂手稿。",
    "topics": [
      "S14",
      "心經",
      "窺基",
      "圓測",
      "摘編"
    ],
    "scopeStatus": "EXCLUDED",
    "scopeReason": "原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。",
    "scopeReview": "EXCLUDED／封存原記錄",
    "publicUse": "ARCHIVE_BOOKMARK_ONLY",
    "relatedCoreIds": []
  }
];

// R9 claim-specific primary witnesses; repeated texts are not independent traditions.
export const R9_CORE_EVIDENCE = [
  {
    "id": "E05-SN20.7",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SN20.7",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 20.7 Āṇisutta（古鼓／木楔）",
    "locator": "SN 20.7:1.1–2.5；PTS SN II 266–267",
    "version": "SuttaCentral bilara-data published root-pli-ms；Git blob 313e23340244666cd1d5ebfc7d25053a9c60332a，2026-12-02 實讀",
    "url": "https://suttacentral.net/sn20.7/pli/ms",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文",
    "support": "1.2–1.5 敘述鼓與木楔；1.6–2.5 敘述忽略甚深、與空相應的教法而重視華美辭句，並勸認真聽習。",
    "independence": "與漢譯《雜阿含》為不同早期傳承見證；共同祖源或交流路徑未確定，不是兩份獨立目擊。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "shortReading": {
      "heading": "巴利正文短引",
      "quote": "ānakassa mudiṅgassa porāṇaṁ pokkharaphalakaṁ antaradhāyi. Āṇisaṅghāṭova avasissi.",
      "lang": "pi",
      "locator": "SN 20.7:1.4–1.5",
      "start": "1.4",
      "note": "教誡另見1.6–2.5。",
      "sourceBlob": "313e23340244666cd1d5ebfc7d25053a9c60332a"
    }
  },
  {
    "id": "E05-SA1258",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA1258",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（依現行通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1258經〈鼓〉",
    "locator": "T02 no. 99, 345b01–23；故事 b01–08，教誡 b08–23",
    "version": "CBETA xml-p5 T/T02/T02n0099.xml；Git blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2，2026-12-02 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01",
    "rights": "古代漢譯正文定位及自撰摘要；不重製現代譯文／校記",
    "support": "古鼓裂壞、牛皮修補、聚木；忽略與空相應隨順緣起的深義經說而頂受綺飾文辭，教法消失，勸修身戒心慧、受持崇習。",
    "independence": "不同部派系傳承的漢譯見證；不能以語言差異單獨證明獨立性，不能確定細節先後。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "shortReading": {
      "heading": "漢譯正文短引",
      "quote": "鼓士裁割牛皮，周匝纏縛",
      "locator": "SA 1258，T02.345b05–06",
      "start": "0345b05",
      "note": "教誡另見b08–23。",
      "sourceBlob": "15b4a320aa7090232440b3e9a0802e2b7c0ac8a2"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MN61",
    "sourceKind": "SUTTA",
    "textKey": "MN61",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 61〈羅睺羅教誡〉",
    "locator": "MN 61:2.1–18.5；水器3–6、王象7、明鏡8、身語意9–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn61_root-pli-ms.json；Git blob dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3；2026-12-02 直接讀回",
    "url": "https://suttacentral.net/mn61/pli/ms",
    "support": "留少水、瀉盡、倒覆、翻仰；王象護鼻／連鼻也用的比喻；即使戲笑也不故意妄語；照鏡、逐業省察三時。",
    "independence": "與漢譯兩本為不同早期傳承，非同部現代譯本；共同祖源未確定。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "rahulaReading": {
      "heading": "巴利正文短引",
      "quote": "hassāpi na musā bhaṇissāmī",
      "lang": "pi",
      "locator": "MN 61:7.10",
      "start": "7.10",
      "note": "自撰白話：即使開玩笑，也不說假話。",
      "sourceBlob": "dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MA14",
    "sourceKind": "SUTTA",
    "textKey": "MA14",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第14經〈羅云經〉",
    "locator": "T01 no.26, 436a19–437b22；水器436a19–b12、王象b12–27、偈b27–c07、鏡喻及省察c07–437b10、結偈437b10–20",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19",
    "support": "水器、王象、戲笑妄言警告、鏡喻與三業省察；口業依身業類推，意業依過去、未來、現在排列；現生意業善樂果句仍作「不淨」，不自行改字。",
    "independence": "與巴利上座部為不同早期傳承；與根本說一切有部律可能有系譜關聯，保守同組。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "rahulaReading": {
      "heading": "《中阿含》正文短引",
      "quote": "不得戲笑妄言。",
      "locator": "MA 14 T01.436a24",
      "start": "0436a24",
      "note": "水器、王象教誡在 T01.436a–b；436c–437b 為省察。T01.437a29–b01 善樂果句仍作「不淨」，如實記錄而不擅改。",
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08B-T1442",
    "sourceKind": "VINAYA",
    "textKey": "T1442-v24",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "根本說一切有部律傳承（另一文本見證，保守不另計獨立家族）",
    "language": "漢譯",
    "title": "《根本說一切有部毘奈耶》卷24",
    "locator": "T23 no.1442, 760b16–761b17；前因b16–29、水器760c01–21、王象及偈760c21–761a05、鏡喻與三業761a06–b09、結偈b10–14",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；Git blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16",
    "support": "故意指錯路的個別緣起；留少水、瀉盡、傾側、覆地；王象、明鏡及三時三業；761b17 明言尚未制戒。",
    "independence": "另一部廣律文本見證，與《中阿含》可能有共同系譜，不以漢譯數量推定完全獨立。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "rahulaReading": {
      "heading": "廣律正文短引",
      "quote": "此是緣起，尚未制戒。",
      "locator": "T1442 T23.761b17",
      "start": "0761b17",
      "note": "羅怙羅故事與後續制戒不同，個別緣起不作共同歷史。",
      "sourceBlob": "2cf07bd3d5cf78ac22c68ac719b747cd3d093818"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MN47",
    "textKey": "MN47",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 47〈思察經〉Vīmaṁsakasutta",
    "locator": "MN 47:2.1–13.4、14.1–16.7；PTS MN I 317–320",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn47_root-pli-ms.json；Git blob 59554b8bbb2d3f7ae4f34ff0573ef7031530b793；2026-12-02 直接核讀正文",
    "url": "https://suttacentral.net/mn47/pli/ms",
    "support": "不能知他心而查驗如來；眼耳所知染污、混雜、清淨、持久、名聲後的過患、非恐懼而離欲；親問、聞法與親身理解，建立有根據的信心。；3.1–4 亦保存比丘請佛說明及佛允答。14.4、15.8 明列對佛法僧的信心。",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一文本的兩個現代譯本；同源傳承史仍有待查。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "shortReading": {
      "heading": "巴利正文短引",
      "quote": "parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā",
      "lang": "pi",
      "locator": "MN 47:2.1",
      "start": "2.1",
      "note": "4.1 另明眼耳可知的法；8.3–7 為成名後過患；14–16 為聞法、親身理解及信心。這不是外人已實證他人內心。",
      "sourceBlob": "59554b8bbb2d3f7ae4f34ff0573ef7031530b793"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MA186",
    "textKey": "MA186",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第186經〈求解經〉",
    "locator": "T01 no.26, 731b03–732a08；眼耳與持久 b09–20、名利禪修 b21–24、動機問答 b24–c06、問法 c06–16、聽法及信根 c16–732a08",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0731b03",
    "support": "不知他心，眼知色耳聞聲；穢污、雜、白淨、長夜或暫行；問名譽利義入禪，保留答句異文；問理由、聞法與理解而生靖信。",
    "independence": "與巴利上座部是不同早期系統的見證；不由漢譯年代推定原句年代。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "shortReading": {
      "heading": "漢譯正文短引",
      "quote": "不知他心如真者，當以二事求解如來，一者眼知色，二者耳聞聲。",
      "locator": "MA 186，T01.731b09–11",
      "start": "0731b09",
      "note": "b21–24 問名譽、利義入禪，答句保留「非為災患故入此禪也」；不改成巴利本的名聲後過患句。T01.731c16–732a08 記聞法理解及信根。",
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "textKey": "DN16",
    "title": "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn16_root-pli-ms.json；Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；2026-12-02 指定正文直接核讀",
    "id": "E01-DN16-F",
    "locator": "DN 16:4.7–4.11；4.8.4–12 為聽取及兩種判斷",
    "url": "https://suttacentral.net/dn16/pli/ms#4.7.1",
    "support": "四類轉述來源；不先讚同／斥責，記清文句，核對經律；相應或不相應的處理。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "fourDeskReading": {
      "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f",
      "rows": [
        {
          "key": "v1",
          "locator": "DN 16:4.8.1–13",
          "start": "4.8.4",
          "quote": "neva abhinanditabbaṁ nappaṭikkositabbaṁ ... sutte osāretabbāni, vinaye sandassetabbāni.",
          "body": "聲稱親聞佛陀。不先讚同或斥責，記清文字，查對經、律；相違則捨棄，相應則認作正確受持。"
        },
        {
          "key": "v2",
          "locator": "DN 16:4.9.1–14",
          "start": "4.9.2",
          "quote": "saṅgho viharati sathero sapāmokkho ... sutte osāretabbāni, vinaye sandassetabbāni.",
          "body": "聲稱親聞有長老與領導者的僧團，仍須完整查對經、律，不能因團體背書跳過。"
        },
        {
          "key": "v3",
          "locator": "DN 16:4.10.1–15",
          "start": "4.10.2",
          "quote": "sambahulā therā bhikkhū ... dhammadharā vinayadharā mātikādharā.",
          "body": "聲稱親聞多位長老，通達法、律及本母等；本段以省略句承接查驗，仍分相違及相應的處置。"
        },
        {
          "key": "v4",
          "locator": "DN 16:4.11.1–15",
          "start": "4.11.2",
          "quote": "eko thero bhikkhu ... dhammadharo vinayadharo mātikādharo.",
          "body": "聲稱親聞一位長老，仍不先讚同或斥責，查對經、律，再依相應或不相應處置。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "id": "E01-AN4.180-F",
    "textKey": "AN4.180",
    "title": "《增支部》AN 4.180〈四大教法經〉Mahāpadesasutta",
    "locator": "AN 4.180:1–9；2.5–10、3.4–9 為第一種來源的反面及正面處置",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an4/an4.180_root-pli-ms.json；Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；2026-12-02 直接核讀",
    "url": "https://suttacentral.net/an4.180/pli/ms#1.1",
    "support": "分別敘述四類的相應與不相應處置；otāretabbāni 與 DN16 osāretabbāni 有讀文差異，同屬巴利傳承。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "fourDeskReading": {
      "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d",
      "rows": [
        {
          "key": "v1",
          "locator": "AN 4.180:2–3",
          "start": "2.2",
          "quote": "sammukhā metaṁ, āvuso, bhagavato sutaṁ",
          "body": "同巴利傳承，第一類分述相違與相應。"
        },
        {
          "key": "v2",
          "locator": "AN 4.180:4–5",
          "start": "4.2",
          "quote": "saṅgho viharati sathero sapāmokkho",
          "body": "同巴利傳承，第二類分述僧團轉述的相違與相應。"
        },
        {
          "key": "v3",
          "locator": "AN 4.180:6–7",
          "start": "6.2",
          "quote": "sambahulā therā bhikkhū",
          "body": "同巴利傳承，第三類分述多位長老轉述的相違與相應。"
        },
        {
          "key": "v4",
          "locator": "AN 4.180:8–9",
          "start": "8.2",
          "quote": "eko thero bhikkhu",
          "body": "同巴利傳承，第四類分述一位長老轉述的相違與相應。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "textKey": "DA2",
    "title": "《長阿含經》第2經〈遊行經〉",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-02 指定正文直接核讀",
    "independence": "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。",
    "id": "E02-DA2-F",
    "locator": "T01 no.1, 17c01–18a22；17c03–14、14–26、26–18a09、18a09–22 四類",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01",
    "support": "四種受法來源均不應不信、亦不應毀；諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨。",
    "supportedClaimIds": [
      "C01-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "fourDeskReading": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "rows": [
        {
          "key": "v1",
          "locator": "DA 2 T01.17c03–14",
          "start": "0017c03",
          "quote": "不應不信，亦不應毀，當於諸經推其虛實，依律、依法究其本末。",
          "body": "聲稱躬從佛聞，仍查諸經、律、法；相違捐捨，相應受持廣說。"
        },
        {
          "key": "v2",
          "locator": "DA 2 T01.17c14–26",
          "start": "0017c14",
          "quote": "和合眾僧、多聞耆舊 ... 當於諸經推其虛實，依法、依律究其本末。",
          "body": "聲稱親聞和合眾僧及多聞耆舊，仍須核對經、法、律。"
        },
        {
          "key": "v3",
          "locator": "DA 2 T01.17c26–18a09",
          "start": "0017c26",
          "quote": "眾多比丘持法、持律、持律儀者 ... 當於諸經推其虛實，依法、依律究其本末。",
          "body": "稱眾多持法、持律、持律儀比丘，不明稱長老；仍核對經、法、律。"
        },
        {
          "key": "v4",
          "locator": "DA 2 T01.18a09–22",
          "start": "0018a09",
          "quote": "一比丘持法、持律、持律儀者 ... 當於諸經推其虛實，依法、依律究其本末。",
          "body": "稱一位持法、持律、持律儀比丘，仍核對經、法、律；相違捐捨，相應受持。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派；與法藏部系漢譯為不同傳承見證。不是獨立目擊或歷史原音。",
    "textKey": "DN16",
    "title": "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn16_root-pli-ms.json；Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；2026-12-02 指定正文直接核讀",
    "id": "E01-DN16-W",
    "locator": "DN 16:5.1–5.3，尤其 5.3.8–11",
    "url": "https://suttacentral.net/dn16/pli/ms#5.3.8",
    "support": "雙樹、非時花、天花檀香與樂聲；四眾如法修行乃最高供養。",
    "supportedClaimIds": [
      "C00-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文、校記或註釋",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "textKey": "DA2",
    "title": "《長阿含經》第2經〈遊行經〉",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-02 指定正文直接核讀",
    "independence": "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者，形成順序仍有待查。",
    "id": "E02-DA2-W",
    "locator": "T01 no.1, 21a02–18；a09–12 為問答，a13–18 為偈",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0021a02",
    "support": "雙樹神非時花，阿難問供養；受法能行；另偈以陰界入無我稱第一供。",
    "supportedClaimIds": [
      "C00-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一現代譯本；共同祖源細節未定，非獨立目擊。",
    "id": "E07-AN3.65",
    "kalamaResearchNote": {
      "sourceBlob": "23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630",
      "scopeStatus": "PENDING",
      "publicUse": "RESEARCH_ONLY",
      "title": "只在本次巴利本出現的十項",
      "quote": "mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena, mā takkahetu, mā nayahetu, mā ākāraparivitakkena, mā diṭṭhinijjhānakkhantiyā, mā bhabbarūpatāya, mā samaṇo no garūti.",
      "paragraphs": [
        "4.1",
        "25.3",
        "26.1",
        "41.3"
      ],
      "body": "白話：口傳、傳承、傳聞、典籍、思辨、推論、反覆考察理由、接受所思見解、看似有能力、是自己的老師。後續還有倫理判準；不是廢除推理和經典。MA16未列十項，先後待查，不作共同十項關卡。"
    },
    "kalamaScenes": {
      "sourceBlob": "23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630",
      "rows": [
        {
          "key": "doubt",
          "start": "3.1",
          "label": "AN 3.65:3–4"
        },
        {
          "key": "harm",
          "start": "5.2",
          "label": "AN 3.65:5–41"
        },
        {
          "key": "boundless",
          "start": "42.1",
          "label": "AN 3.65:42–53"
        }
      ]
    },
    "textKey": "AN3.65",
    "title": "《增支部》AN 3.65 Kesamuttisutta",
    "locator": "AN 3.65:1–53；3–4疑惑與十項、5–41倫理問答、42四無量、43–46四安穩、48–53重述與歸依",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.65_root-pli-ms.json blob 23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630，2026-12-02 實讀",
    "url": "https://suttacentral.net/an3.65/pli/ms",
    "support": "多師互貶、貪瞋癡與四類傷害、智者讚毀、慈悲喜捨與四安穩。",
    "supportedClaimIds": [
      "C04-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "kalamaAssurances": {
      "sourceBlob": "23f0f597f2dffc3c0b8362cb8b631e6f8ad4e630",
      "rows": [
        {
          "text": "死後將生善趣天界（AN 3.65:43.3）。",
          "start": "43.3"
        },
        {
          "text": "現生無怨、無害、無苦、安樂自處（AN 3.65:44.1）。",
          "start": "44.1"
        },
        {
          "text": "假如作惡有惡果，我不對人起惡意、不作惡，這種苦從何而來？（AN 3.65:45.1–2）",
          "start": "45.1"
        },
        {
          "text": "假如作惡沒有惡果，我仍見自己兩方面清淨（AN 3.65:46.1）。",
          "start": "46.1"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02 實讀指定段",
    "independence": "不同早期傳承見證，非巴利現代譯本；不由漢譯年代推定原句年代。",
    "id": "E07-MA16",
    "kalamaScenes": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "rows": [
        {
          "key": "doubt",
          "start": "0438c07",
          "label": "MA 16 T01.438c07–18"
        },
        {
          "key": "harm",
          "start": "0438c18",
          "label": "MA 16 T01.438c18–439a28"
        },
        {
          "key": "boundless",
          "start": "0439a28",
          "label": "MA 16 T01.439a28–439c21"
        }
      ]
    },
    "textKey": "MA16",
    "title": "《中阿含》第16經〈伽藍經〉",
    "locator": "T01 no.26, 438b14–439c21；c07–24多師與三根、438c24–439a28清淨業、439a28–b07四無量、439b08–26四安隱、b26–c21重述與歸依",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14",
    "support": "多師爭論、貪恚癡、不作惡、四無量及四安隱；第二、第四保留異文。",
    "supportedClaimIds": [
      "C04-001-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "kalamaAssurances": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "rows": [
        {
          "text": "受持正見相應業，身壞命終至善處生天（T01.439b09–12）。",
          "start": "0439b09"
        },
        {
          "text": "現法不因這些行為被毀，反為正智者稱譽（T01.439b13–17）。",
          "start": "0439b13"
        },
        {
          "text": "若有所作，必不作惡，我不念惡；自不作惡，苦何由生？（T01.439b17–21）",
          "start": "0439b17"
        },
        {
          "text": "若有所作必不作惡，不犯世怖與不怖，慈愍一切，不與眾生共諍，無濁歡悅（T01.439b21–26）。",
          "start": "0439b21"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一現代譯本；共同祖源細節未定，非獨立目擊。",
    "id": "E00-AN9.20",
    "velamaScenes": {
      "sourceBlob": "0997b32034ee2c00ff7211145befc823b05a9ef9",
      "rows": [
        {
          "key": "meal",
          "start": "2.1",
          "label": "AN 9.20:2–3"
        },
        {
          "key": "gift",
          "start": "4.1",
          "label": "AN 9.20:4",
          "card": {
            "number": "84,000",
            "body": "巴利金盤盛銀、銀盤盛金、銅盤盛金，各八萬四千。"
          }
        },
        {
          "key": "identity",
          "start": "5.1",
          "label": "AN 9.20:5"
        },
        {
          "key": "practice",
          "start": "6.1",
          "label": "AN 9.20:6–9"
        }
      ]
    },
    "velamaReading": {
      "sourceBlob": "0997b32034ee2c00ff7211145befc823b05a9ef9",
      "key": "pali",
      "name": "巴利 AN 9.20",
      "locator": "AN 9.20:6.1–9.9",
      "rows": [
        {
          "text": "比較起點：隨藍的大布施（6.1）。",
          "start": "6.1"
        },
        {
          "text": "供食一位具見者：經文明說果益勝過隨藍的大布施（6.1）。",
          "start": "6.1"
        },
        {
          "text": "供食一位一來者：勝過供食百位具見者（7.1）。",
          "start": "7.1"
        },
        {
          "text": "百位一來者與一位不還者的比較（8.1）。",
          "start": "8.1"
        },
        {
          "text": "百位不還者與一位阿羅漢的比較（8.2）。",
          "start": "8.2"
        },
        {
          "text": "百位阿羅漢與一位獨覺的比較（8.3）。",
          "start": "8.3"
        },
        {
          "text": "百位獨覺與一位如來的比較（8.4）。",
          "start": "8.4"
        },
        {
          "text": "續列供食佛為首的比丘僧團（8.5）。",
          "start": "8.5"
        },
        {
          "text": "為四方僧團建造住所（8.6）。",
          "start": "8.6"
        },
        {
          "text": "以信心歸依佛、法、僧（三歸；8.7）。",
          "start": "8.7"
        },
        {
          "text": "以信心受持五學處：不殺、不盜、不邪淫、不妄語、不飲酒等致放逸物（8.8–9）。",
          "start": "8.8"
        },
        {
          "text": "至少短暫修習慈心（8.9）。",
          "start": "8.9"
        },
        {
          "text": "最後重新列舉前述各項，指出即使一彈指修無常想也有更大果益（9.1–9.9）。",
          "start": "9.9"
        }
      ],
      "ending": "無常想",
      "note": "8.1–8.8 的電子正文有省略記號；9.1–9.9 又回列前項再比較無常想，不把省略語段補寫成逐字原文。慈心 gandhohanamattampi 不強定秒數；末項一彈指。"
    },
    "textKey": "AN9.20",
    "title": "《增支部》AN 9.20 Velāmasutta",
    "locator": "AN 9.20:1–9；2–3粗妙與用心，4–5大施及身分，6–9比較次序",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an9/an9.20_root-pli-ms.json blob 0997b32034ee2c00ff7211145befc823b05a9ef9，2026-12-02 實讀",
    "url": "https://suttacentral.net/an9.20/pli/ms",
    "support": "粗妙布施、恭敬與否、隨藍大施及過去世，供養、僧房、三歸五戒慈心與無常想；末項一彈指。",
    "supportedClaimIds": [
      "C00-002-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、定位及自撰白話，不重製現代譯文或註釋",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02 實讀指定段",
    "independence": "不同早期傳承見證，非巴利現代譯本；不由漢譯年代推定原句年代。",
    "id": "E00-MA155",
    "velamaScenes": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "rows": [
        {
          "key": "meal",
          "start": "0677a12",
          "label": "MA 155 T01.677a12–b08"
        },
        {
          "key": "gift",
          "start": "0677b09",
          "label": "MA 155 T01.677b09–21",
          "card": {
            "number": "84,000",
            "body": "漢譯金銀鉢交錯四類，各八萬四千。"
          }
        },
        {
          "key": "identity",
          "start": "0678a05",
          "label": "MA 155 T01.678a05–20"
        },
        {
          "key": "practice",
          "start": "0677b21",
          "label": "MA 155 T01.677b21–678a05"
        }
      ]
    },
    "velamaReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "key": "ma",
      "name": "漢譯 MA 155",
      "locator": "T01.677b21–678a05",
      "rows": [
        {
          "text": "比較起點：隨藍的大布施（677b21–22）。",
          "start": "0677b21"
        },
        {
          "text": "供食滿閻浮場的凡夫：經文明說勝過隨藍的大布施（677b22–23）。",
          "start": "0677b22"
        },
        {
          "text": "供食一位須陀洹（初果）：比較對象為前列大施及滿閻浮場凡夫食（677b23–25）。",
          "start": "0677b23"
        },
        {
          "text": "供食一位斯陀含（一來）：比較對象為大施、凡夫食、百位須陀洹（677b25–28）。",
          "start": "0677b25"
        },
        {
          "text": "供食一位阿那含（不還）：比較對象為大施、凡夫食、百位須陀洹及百位斯陀含（677b28–677c02）。",
          "start": "0677b28"
        },
        {
          "text": "供食一位阿羅漢：前列再加百位阿那含（677c03–06）。",
          "start": "0677c03"
        },
        {
          "text": "供食一位辟支佛：前列再加百位阿羅漢（677c06–09）。",
          "start": "0677c06"
        },
        {
          "text": "供食一位如來：前列再加百位辟支佛（677c09–13）。",
          "start": "0677c09"
        },
        {
          "text": "造房舍施四方比丘眾：比較對象列到百位辟支佛，沒有明列供食如來或佛為首僧團（677c13–17）。",
          "start": "0677c13"
        },
        {
          "text": "歡喜心歸命三尊及受戒：比較對象再列四方比丘眾房舍（677c17–22）。",
          "start": "0677c17"
        },
        {
          "text": "為一切眾生行慈心乃至𤛓牛頃：比較對象再列歸依及受戒（677c22–28）。",
          "start": "0677c22"
        },
        {
          "text": "觀一切諸法無常、苦、空及非神：比較對象再列慈心（677c28–678a05）。",
          "start": "0677c28"
        }
      ],
      "ending": "無常、苦、空及非神",
      "note": "漢譯在多段重列前項而作累加比較，不能只理解成相鄰兩階比較。慈心為𤛓牛頃（擠牛奶之頃），末項未指定一彈指。"
    },
    "textKey": "MA155",
    "title": "《中阿含》第155經〈須達哆經〉",
    "locator": "T01 no.26, 677a10–678a21；677a12–b08粗妙與至心，b09–21大施，b21–678a05比較，678a05–20身分及昔未脫苦",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0677a10",
    "support": "糠飯麻羹薑菜、至心施、大施及過去世、四方僧房、三歸受戒、慈心及無常苦空非神；昔未脫苦。",
    "supportedClaimIds": [
      "C00-002-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MN63",
    "pairedReading": {
      "sourceBlob": "74b638af83385cc90342e7de8f3fe7a0b607ba6b",
      "segments": [
        {
          "key": "射箭者姓名與身分",
          "locator": "MN 63:5.9、5.11",
          "url": "https://suttacentral.net/mn63/pli/ms#5.9"
        },
        {
          "key": "射箭者外貌與來處",
          "locator": "MN 63:5.13–17",
          "url": "https://suttacentral.net/mn63/pli/ms#5.13"
        },
        {
          "key": "弓與弓弦的細節",
          "locator": "MN 63:5.19–21",
          "url": "https://suttacentral.net/mn63/pli/ms#5.19"
        },
        {
          "key": "箭桿與箭頭的細節",
          "locator": "MN 63:5.23、5.29",
          "url": "https://suttacentral.net/mn63/pli/ms#5.23"
        },
        {
          "key": "箭羽與箭的纏束",
          "locator": "MN 63:5.25–27",
          "url": "https://suttacentral.net/mn63/pli/ms#5.25"
        }
      ]
    },
    "textKey": "MN63",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第63經〈小摩羅迦經〉",
    "locator": "MN 63:2–4、5.6–35、6–10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn63_root-pli-ms.json，blob 74b638af83385cc90342e7de8f3fe7a0b607ba6b，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn63/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "鬘童子十問、未曾約定、毒箭延誤、四項教導。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "arrowDoctrine": {
      "sourceBlob": "74b638af83385cc90342e7de8f3fe7a0b607ba6b",
      "segments": [
        {
          "key": "eternal",
          "kind": "view",
          "text": "世界是恆常的",
          "locator": "MN 63:2.3"
        },
        {
          "key": "noneternal",
          "kind": "view",
          "text": "世界不是恆常的",
          "locator": "MN 63:2.3"
        },
        {
          "key": "finite",
          "kind": "view",
          "text": "世界有邊界",
          "locator": "MN 63:2.3"
        },
        {
          "key": "infinite",
          "kind": "view",
          "text": "世界沒有邊界",
          "locator": "MN 63:2.3"
        },
        {
          "key": "same",
          "kind": "view",
          "text": "生命與身體相同",
          "locator": "MN 63:2.3"
        },
        {
          "key": "different",
          "kind": "view",
          "text": "生命與身體不同",
          "locator": "MN 63:2.3"
        },
        {
          "key": "after-exists",
          "kind": "view",
          "text": "如來死後存在",
          "locator": "MN 63:2.3"
        },
        {
          "key": "after-absent",
          "kind": "view",
          "text": "如來死後不存在",
          "locator": "MN 63:2.3"
        },
        {
          "key": "after-both",
          "kind": "view",
          "text": "如來死後既存在又不存在",
          "locator": "MN 63:2.3"
        },
        {
          "key": "after-neither",
          "kind": "view",
          "text": "如來死後既非存在也非不存在",
          "locator": "MN 63:2.3"
        },
        {
          "key": "suffering",
          "kind": "teaching",
          "text": "苦",
          "locator": "MN 63:9.2"
        },
        {
          "key": "arising",
          "kind": "teaching",
          "text": "苦的成因",
          "locator": "MN 63:9.3–4"
        },
        {
          "key": "cessation",
          "kind": "teaching",
          "text": "苦的止息",
          "locator": "MN 63:9.5–6"
        },
        {
          "key": "path",
          "kind": "teaching",
          "text": "通往苦止息的道路",
          "locator": "MN 63:9.7–8"
        }
      ]
    }
  },
  {
    "id": "E00-MA221",
    "pairedReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "射箭者姓名與身分",
          "locator": "T01.804c27–29",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804c27"
        },
        {
          "key": "射箭者外貌與來處",
          "locator": "T01.804c28–805a01",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804c28"
        },
        {
          "key": "弓與弓弦的細節",
          "locator": "T01.805a01–06",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a01"
        },
        {
          "key": "箭桿與箭頭的細節",
          "locator": "T01.805a07、a11–15",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a07"
        },
        {
          "key": "箭羽與箭的纏束",
          "locator": "T01.805a08–11",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a08"
        }
      ]
    },
    "textKey": "MA221",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第221經〈箭喻經〉",
    "locator": "T01 no.26, 804a21–805c09；804c24–805a25毒箭；805b15–c08四項教導",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804a21",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "十問、反問未曾約定、親友求醫及未答而命終、四項教導。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "arrowDoctrine": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "eternal",
          "kind": "view",
          "text": "世有常",
          "locator": "T01.804a26"
        },
        {
          "key": "noneternal",
          "kind": "view",
          "text": "世無有常",
          "locator": "T01.804a26"
        },
        {
          "key": "finite",
          "kind": "view",
          "text": "世有底",
          "locator": "T01.804a26"
        },
        {
          "key": "infinite",
          "kind": "view",
          "text": "世無底",
          "locator": "T01.804a26–27"
        },
        {
          "key": "same",
          "kind": "view",
          "text": "命即是身",
          "locator": "T01.804a27"
        },
        {
          "key": "different",
          "kind": "view",
          "text": "命異身異",
          "locator": "T01.804a27"
        },
        {
          "key": "after-exists",
          "kind": "view",
          "text": "如來終",
          "locator": "T01.804a27"
        },
        {
          "key": "after-absent",
          "kind": "view",
          "text": "如來不終",
          "locator": "T01.804a27–28"
        },
        {
          "key": "after-both",
          "kind": "view",
          "text": "如來終不終",
          "locator": "T01.804a28"
        },
        {
          "key": "after-neither",
          "kind": "view",
          "text": "如來亦非終亦非不終",
          "locator": "T01.804a28"
        },
        {
          "key": "suffering",
          "kind": "teaching",
          "text": "苦",
          "locator": "T01.805c03"
        },
        {
          "key": "arising",
          "kind": "teaching",
          "text": "苦習",
          "locator": "T01.805c03"
        },
        {
          "key": "cessation",
          "kind": "teaching",
          "text": "苦滅",
          "locator": "T01.805c03"
        },
        {
          "key": "path",
          "kind": "teaching",
          "text": "苦滅道跡",
          "locator": "T01.805c03"
        }
      ]
    }
  },
  {
    "id": "E00-MN22",
    "textKey": "MN22",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第22經〈蛇喻經〉",
    "locator": "MN 22:2–12、13.1–26、14.1",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn22_root-pli-ms.json，blob 07e7677d245aa40846239954aaf6acde8dd3e618，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn22/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "阿梨吒爭議、錯解與正解、蛇譬、求問、渡筏非執取。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-004-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA200",
    "textKey": "MA200",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第200經〈阿梨吒經〉",
    "locator": "T01 no.26, 763b01–764c14；764a10–b18蛇譬、764b18–c14筏譬",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0763b01",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "行欲爭議、顛倒與善解、捉蛇譬喻、渡水與棄筏。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-004-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SN20.4",
    "textKey": "SN20.4",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 20.4〈大口鍋經〉",
    "locator": "SN 20.4:1.2–5",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn20/sn20.4_root-pli-ms.json，blob 19968dba595a7af44aef916ed3cc623ee44ee8c3，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/sn20.4/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三時各百鍋，短暫慈心果益比較及反覆修習。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-005-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "mettaReading": {
      "sourceBlob": "19968dba595a7af44aef916ed3cc623ee44ee8c3",
      "key": "pali",
      "name": "巴利 SN 20.4",
      "count": 100,
      "practice": [
        "早晨",
        "中午",
        "傍晚"
      ],
      "summary": "SN 20.4：早、中、晚各百鍋。慈心修習也分別提到三個時段。",
      "segments": [
        {
          "key": "comparison",
          "locator": "SN 20.4:1.2",
          "body": "上午、中午、傍晚（pubbaṇhasamayaṁ、majjhanhikasamayaṁ、sāyanhasamayaṁ）各布施一百鍋；三個時段也各提到即使短至擠牛乳般的慈心修習。經文說後者果益更大。"
        },
        {
          "key": "training",
          "locator": "SN 20.4:1.3–5",
          "body": "末段勸修習慈心解脫，使它成為多修、依止、基礎、持續、熟習而善加修持的修行。"
        }
      ]
    }
  },
  {
    "id": "E00-SA1253",
    "textKey": "SA1253",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1253經",
    "locator": "T02 no.99, 344b25–c05",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344b25",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "三時各三百釜，向一切眾生短暫修慈、比較及勸修。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-005-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "mettaReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "key": "han",
      "name": "漢譯 SA 1253",
      "count": 300,
      "practice": [
        "向一切眾生的短暫慈心"
      ],
      "summary": "SA 1253：早、中、晚各三百釜。慈心另說短暫向一切眾生修習，未指定三個時段。",
      "segments": [
        {
          "key": "comparison",
          "locator": "SA 1253 T02.344b27–c02",
          "body": "第一位施主早、中、晚各以三百釜食施給眾生；第二位「時節須臾，於一切眾生修習慈心」，乃至擠牛乳片刻。經文說前者惠施功德不能相比，以百分、千分、巨億萬分及算數譬類說明，不重列三時，也就是沒有為第二位逐一指定早中晚。"
        },
        {
          "key": "training",
          "locator": "SA 1253 T02.344c02–05",
          "body": "末段重申即使短至擠牛乳片刻，也向一切眾生修慈；另記比丘歡喜奉行。"
        }
      ]
    }
  },
  {
    "id": "E00-MN142",
    "pairedReading": {
      "sourceBlob": "33a3e36b4ed468e95fec439edab98dfcf53771dc",
      "segments": [
        {
          "key": "yn",
          "locator": "MN 142:10.1–3",
          "url": "https://suttacentral.net/mn142/pli/ms#10.1"
        },
        {
          "key": "ny",
          "locator": "MN 142:11.1–3",
          "url": "https://suttacentral.net/mn142/pli/ms#11.1"
        },
        {
          "key": "nn",
          "locator": "MN 142:12.1–3",
          "url": "https://suttacentral.net/mn142/pli/ms#12.1"
        },
        {
          "key": "yy",
          "locator": "MN 142:13.1–4",
          "url": "https://suttacentral.net/mn142/pli/ms#13.1"
        }
      ]
    },
    "textKey": "MN142",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第142經〈施分別經〉",
    "locator": "MN 142:2–4、5–8、9–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn142_root-pli-ms.json，blob 33a3e36b4ed468e95fec439edab98dfcf53771dc，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn142/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "新衣三求、養育與法恩、十四私施、七施眾、施受四種清淨。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-006-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA180",
    "pairedReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "yn",
          "locator": "MA 180 T01.722c03–07",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c03"
        },
        {
          "key": "ny",
          "locator": "MA 180 T01.722c07–12",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c07"
        },
        {
          "key": "nn",
          "locator": "MA 180 T01.722c12–17",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c12"
        },
        {
          "key": "yy",
          "locator": "MA 180 T01.722c17–21",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c17"
        }
      ]
    },
    "textKey": "MA180",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第180經〈瞿曇彌經〉",
    "locator": "T01 no.26, 721c21–723a07；721c23–722a19贈衣與恩、722a19–b27施眾與私施、722b27–723a06四種清淨",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0721c21",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "新金縷衣三求、養育與法恩、七施眾、十四私施、施受四種清淨。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-006-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MN27",
    "pairedReading": {
      "sourceBlob": "52d897cd9d393372ea6a0117db645595ac696232",
      "segments": [
        {
          "key": "piloti",
          "locator": "MN 27:2.1–7.21",
          "url": "https://suttacentral.net/mn27/pli/ms#2.1"
        },
        {
          "key": "reconsider",
          "locator": "MN 27:8.1–10.1",
          "url": "https://suttacentral.net/mn27/pli/ms#8.1"
        },
        {
          "key": "conduct",
          "locator": "MN 27:11–14",
          "url": "https://suttacentral.net/mn27/pli/ms#11.1"
        },
        {
          "key": "guard",
          "locator": "MN 27:15–19.1",
          "url": "https://suttacentral.net/mn27/pli/ms#15.1"
        },
        {
          "key": "jhana",
          "locator": "MN 27:19.2–22.4",
          "url": "https://suttacentral.net/mn27/pli/ms#19.2"
        },
        {
          "key": "liberation",
          "locator": "MN 27:23–27",
          "url": "https://suttacentral.net/mn27/pli/ms#23.1"
        }
      ],
      "edition": [
        {
          "key": "0",
          "label": "又長又寬的大足跡",
          "body": "大腳的矮小母象也可能留下它；還不能斷定。",
          "trace": "foot",
          "locator": "MN 27:10.2–6",
          "url": "https://suttacentral.net/mn27/pli/ms#10.2"
        },
        {
          "key": "1",
          "label": "大足跡與高處摩擦痕",
          "body": "大腳的高大母象也可能留下痕跡；還不能斷定。",
          "trace": "rub",
          "locator": "MN 27:10.8–12",
          "url": "https://suttacentral.net/mn27/pli/ms#10.8"
        },
        {
          "key": "2",
          "label": "再加上高處象牙痕",
          "body": "另一類高大的母象也可能留下痕跡；仍不是最後確認。",
          "trace": "tusk",
          "locator": "MN 27:10.14–18",
          "url": "https://suttacentral.net/mn27/pli/ms#10.14"
        },
        {
          "key": "3",
          "label": "再見高處折枝，並親眼看見大象",
          "body": "經中的追象者此時才確認那頭大象；不是只見折枝便確認。",
          "trace": "branch",
          "locator": "MN 27:10.20–23",
          "url": "https://suttacentral.net/mn27/pli/ms#10.20"
        }
      ]
    },
    "textKey": "MN27",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第27經〈象跡喻小經〉",
    "locator": "MN27:2–27",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn27_root-pli-ms.json，blob 52d897cd9d393372ea6a0117db645595ac696232，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/mn27/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "論士、象跡、戒定與漏盡。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-007-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA146",
    "pairedReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "piloti",
          "locator": "T01.656a16–b28",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656a16"
        },
        {
          "key": "reconsider",
          "locator": "T01.656b29–c12",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656b29"
        },
        {
          "key": "conduct",
          "locator": "T01.656c27–657c01",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c27"
        },
        {
          "key": "guard",
          "locator": "T01.657c01–22",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0657c01"
        },
        {
          "key": "jhana",
          "locator": "T01.657c22–658a10",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0657c22"
        },
        {
          "key": "liberation",
          "locator": "T01.658a11–28",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0658a11"
        }
      ],
      "edition": [
        {
          "key": "0",
          "label": "林中的第一個大象跡",
          "body": "名叫加梨㝹的高大母象也可能留下它；保留判斷。",
          "trace": "foot",
          "locator": "T01.656c12–16",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c12"
        },
        {
          "key": "1",
          "label": "繼續尋找，又見大象跡",
          "body": "還有名叫加羅梨的高大母象；其他母象也可能留下足跡。",
          "trace": "foot",
          "locator": "T01.656c16–19",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c16"
        },
        {
          "key": "2",
          "label": "第三次看見大象跡",
          "body": "另一種名叫婆惒㝹的高大母象也可能留下足跡；仍不能確認。",
          "trace": "foot",
          "locator": "T01.656c19–23",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c19"
        },
        {
          "key": "3",
          "label": "又長又廣、深入地面的足跡，並親見大象",
          "body": "經中的象師此時才確認；漢譯沒有逐項加入巴利的摩擦、牙痕及折枝。",
          "trace": "deep",
          "locator": "T01.656c23–26",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656c23"
        }
      ]
    },
    "textKey": "MA146",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第146經〈象跡喻經〉",
    "locator": "T01 no.26, 656a14–658a28",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0656a14",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "論士、三類母象及親見、戒定與漏盡。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-007-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-AN3.57",
    "giftReading": {
      "sourceBlob": "bbea80159f0c0f3cc10b16570a5746e2a8c32acf",
      "dialogue": [
        [
          "1.3–2.5",
          "1.3"
        ],
        [
          "2.6–2.9",
          "2.6"
        ],
        [
          "3.1–3.4",
          "3.1"
        ],
        [
          "6.1–11.4",
          "6.1"
        ]
      ],
      "readings": [
        [
          "1.1–2.5",
          "1.1"
        ],
        [
          "2.6–2.9",
          "2.6"
        ],
        [
          "3.1–3.5",
          "3.1"
        ],
        [
          "4.1–5.4",
          "4.1"
        ],
        [
          "6.1–14.4",
          "6.1"
        ]
      ]
    },
    "textKey": "AN3.57",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN3.57〈婆蹉經〉",
    "locator": "AN3.57:1–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.57_root-pli-ms.json，blob bbea80159f0c0f3cc10b16570a5746e2a8c32acf，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an3.57/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "1.1–2.9否認排他布施與三障；3.2–3.5有意使生物維生的洗器水及持戒者果益；4.1–5.4五蓋與五無學蘊；6.1–14.4牛譬、出身、戒德及宗教性果益。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SA95",
    "giftReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "dialogue": [
        [
          "26a08–20",
          "0026a08"
        ],
        [
          "26a20–21",
          "0026a20"
        ],
        [
          "26a21–23",
          "0026a21"
        ],
        [
          "26a27–b09",
          "0026a27"
        ]
      ],
      "readings": [
        [
          "26a05–20",
          "0026a05"
        ],
        [
          "26a20–21",
          "0026a20"
        ],
        [
          "26a21–26",
          "0026a21"
        ],
        [
          "26a27–b09",
          "0026a27"
        ],
        [
          "26b10–17",
          "0026b10"
        ]
      ]
    },
    "textKey": "SA95",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第95經",
    "locator": "T02 no.99, 26a05–b17",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0026a05",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "26a05–21求證、否認排他布施與二障；26a21–26淨地洗器餘食、持犯戒差別及來客認同；26a27–b15牛譬、出身、戒德與宗教性果益；26b16–17歡喜作禮離去。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-AN10.177",
    "additionalReadingUrls": [{"url":"https://buddhadust.net/dhamma-vinaya/pali/an/10_tens/an10.177.pali.bd.htm","locator":"AN10.177:6.4","role":"SAME_TRANSMISSION_VARIANT","qualification":"Buddhadust BJT transcription variant already documented in witness support; not an independent witness."}],
    "textKey": "AN10.177",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN10.177〈生聞經〉",
    "locator": "AN10.177:1–19；2–9受用條件與追問，6.4天界異文，10–17施者果報，18–19結尾",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an10/an10.177_root-pli-ms.json，blob fcfffff145bacb7d354bd66a8529abfd35ec39d3，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an10.177/pli/ms",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "兩本共同核心所需的亡者受用條件、其他符合親族、施者施果與業行。固定電子版6.4有 aṭṭhānaṁ 與 upakappati 並存的矛盾，Buddhadust依1995年數位BJT改編的相應轉錄保留 na；僅作同巴利傳承版本比較，不能作新獨立見證或決定天界共同教法。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-009-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SA1041",
    "textKey": "SA1041",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1041經〈生聞經〉",
    "locator": "T02 no.99, 272b08–c17",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b08",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "入處餓鬼、其他親族知識、施者不失施果；272b13–18未明列天界，不以巴利版本補漢譯；272c01–16宗教性業行與布施果報，272c16–17歡喜隨喜、起座離去。",
    "independence": "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-009-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-UD6.4",
    "textKey": "UD6.4",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《小部・自說經》Ud 6.4〈外道經第一〉",
    "locator": "Ud 6.4:2–16、17–30、31–33",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/kn/ud/vagga6/ud6.4_root-pli-ms.json，blob f05e77617c3268f8b2d9ce340a3951cfd74addb1，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/ud6.4/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "十見爭論、王集生盲、九部位與爭鬥、執見偈。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-010-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "elephantReading": {
      "sourceBlob": "f05e77617c3268f8b2d9ce340a3951cfd74addb1",
      "segments": [
        {
          "key": "head",
          "label": "頭",
          "desc": "像罐",
          "loc": "Ud 6.4:21.2"
        },
        {
          "key": "ear",
          "label": "耳",
          "desc": "像簸箕",
          "loc": "Ud 6.4:22.2"
        },
        {
          "key": "tusk",
          "label": "牙",
          "desc": "像樁",
          "loc": "Ud 6.4:23.2"
        },
        {
          "key": "trunk",
          "label": "鼻",
          "desc": "像犁轅",
          "loc": "Ud 6.4:24.2"
        },
        {
          "key": "body",
          "label": "身",
          "desc": "像倉",
          "loc": "Ud 6.4:25.2"
        },
        {
          "key": "leg",
          "label": "足",
          "desc": "像柱",
          "loc": "Ud 6.4:26.2"
        },
        {
          "key": "thigh",
          "label": "大腿",
          "desc": "像臼",
          "loc": "Ud 6.4:27.2"
        },
        {
          "key": "tail",
          "label": "尾",
          "desc": "像杵",
          "loc": "Ud 6.4:28.2"
        },
        {
          "key": "tailtip",
          "label": "尾端",
          "desc": "像掃帚",
          "loc": "Ud 6.4:29.2"
        }
      ]
    }
  },
  {
    "id": "E00-DA30",
    "textKey": "DA30",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "《長阿含》法藏部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《長阿含》第30經〈世記經・龍鳥品〉",
    "locator": "T01 no.1, 128a19–129a24；128c11–129a04故事",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0001.xml，blob c58eeb71af9574cb98879b6a0ac5903a79c746f1，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c11",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "異見、鏡面王、十部位及爭鬥、四諦和合。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-010-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "elephantReading": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "segments": [
        {
          "key": "trunk",
          "label": "鼻",
          "desc": "像曲轅",
          "loc": "T01.128c23–24"
        },
        {
          "key": "tusk",
          "label": "牙",
          "desc": "像杵",
          "loc": "T01.128c24"
        },
        {
          "key": "ear",
          "label": "耳",
          "desc": "像箕",
          "loc": "T01.128c24–25"
        },
        {
          "key": "head",
          "label": "頭",
          "desc": "像鼎",
          "loc": "T01.128c25"
        },
        {
          "key": "back",
          "label": "背",
          "desc": "像丘阜",
          "loc": "T01.128c25–26"
        },
        {
          "key": "belly",
          "label": "腹",
          "desc": "像壁",
          "loc": "T01.128c26"
        },
        {
          "key": "hanThigh",
          "label": "䏶（原字）",
          "desc": "像樹",
          "loc": "T01.128c27"
        },
        {
          "key": "shoulder",
          "label": "膊（原字）",
          "desc": "像柱",
          "loc": "T01.128c27"
        },
        {
          "key": "track",
          "label": "跡（原字）",
          "desc": "像臼",
          "loc": "T01.128c28"
        },
        {
          "key": "tail",
          "label": "尾",
          "desc": "像繩（絙）",
          "loc": "T01.128c28"
        }
      ]
    }
  },
  {
    "id": "E00-AN3.100",
    "pairedReading": {
      "sourceBlob": "40402d907916869f15db56d5328314158df2ccfb",
      "segments": [
        {
          "key": "cup",
          "url": "https://suttacentral.net/an3.100/pli/ms#4.1",
          "locator": "AN 3.100:4.1–6"
        },
        {
          "key": "river",
          "url": "https://suttacentral.net/an3.100/pli/ms#4.7",
          "locator": "AN 3.100:4.7–7.3"
        }
      ],
      "edition": [
        {
          "key": "0",
          "label": "開場與修習",
          "body": "原樣受報的說法不留盡苦空間；按應受性質受果的說法則留有修習空間。巴利對照同樣微小的不善行：未修習身戒心慧、心量有限者至地獄，修習身戒心慧、心量廣大者現法受報，經文說微小也難察覺。",
          "locator": "AN 3.100:1.1–3.3",
          "url": "https://suttacentral.net/an3.100/pli/ms#1.1"
        },
        {
          "key": "1",
          "label": "鹽塊",
          "body": "鹽塊入少水與恆河：問答後再重述兩類修習與受報。",
          "locator": "AN 3.100:4.1–7.3",
          "url": "https://suttacentral.net/an3.100/pli/ms#4.1"
        },
        {
          "key": "2",
          "label": "欠款",
          "body": "以半迦哈波那、一迦哈波那、百迦哈波那為例；窮人可能被拘繫，富人不被拘繫。",
          "locator": "AN 3.100:8.1–12.3",
          "url": "https://suttacentral.net/an3.100/pli/ms#8.1"
        },
        {
          "key": "3",
          "label": "取羊",
          "body": "先說牧羊人或屠羊者能處置窮的取羊者，再說富人、國王或王臣取羊時，只能合掌請求歸還羊或價金；接回未修習者至地獄、修習者現法受微小不善行之果的對比。這是古代權勢差異的譬喻，不是法律主張。",
          "locator": "AN 3.100:13.3–17.3",
          "url": "https://suttacentral.net/an3.100/pli/ms#13.3"
        },
        {
          "key": "4",
          "label": "結語",
          "body": "重申開場兩種受報措辭與修行能否盡苦的差別。",
          "locator": "AN 3.100:18.1–4",
          "url": "https://suttacentral.net/an3.100/pli/ms#18.1"
        }
      ]
    },
    "textKey": "AN3.100",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN 3.100〈鹽塊經〉",
    "locator": "AN 3.100:1–7、8–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an3/an3.100_root-pli-ms.json，blob 40402d907916869f15db56d5328314158df2ccfb，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/an3.100/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "受報與修習條件、鹽塊與恆河、欠款先於取羊；13.3–15.7取羊例先窮人可受制裁、後富人或王臣難受制裁，接地獄／現法對照。18.1–4重申開場的受報措辭差別。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA11",
    "pairedReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "cup",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433a21",
          "locator": "MA 11 T01.433a21–25"
        },
        {
          "key": "river",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433b01",
          "locator": "MA 11 T01.433b01–12"
        }
      ],
      "edition": [
        {
          "key": "0",
          "label": "開場",
          "body": "兩句「隨人所作業則受其報」字面相同，卻各接不得盡苦、便得盡苦。保留原貌，不從巴利文自行補字。",
          "locator": "T01.433a14–17",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433a14"
        },
        {
          "key": "1",
          "label": "一兩鹽",
          "body": "未修身戒心慧者另說壽命短，修習者說壽命長；一兩鹽入少水、恆水，兩次回答鹹或不鹹。",
          "locator": "T01.433a17–b12",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433a17"
        },
        {
          "key": "2",
          "label": "取羊（先於欠款）",
          "body": "王或王臣奪貧者的羊，貧者合掌求還羊或價金，接地獄之報；貧者竊有勢者的羊，遭收縛並奪回羊，接現法之報。這個例子的對應與巴利本相反。 故不可用貧富或權勢推定宗教果報。",
          "locator": "T01.433b13–c08",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433b13"
        },
        {
          "key": "3",
          "label": "欠款",
          "body": "窮而無勢者欠五錢乃至一錢而被縛；富而有勢者欠百錢乃至千萬也不被縛。",
          "locator": "T01.433c09–434a08",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433c09"
        },
        {
          "key": "4",
          "label": "結尾",
          "body": "經文說修習者於現法受善惡業報而輕微，眾比丘歡喜奉行。",
          "locator": "T01.434a09–10",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0434a09"
        }
      ]
    },
    "textKey": "MA11",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第11經〈鹽喻經〉",
    "locator": "T01 no.26, 433a12–434a11；433a14–b12鹽；433b13–434a09取羊欠款",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0433a12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "修身戒心慧、壽命短長、少水恆河；先取羊後欠款，433b13–c08取羊例的受報對應與巴利相反；開場兩個「隨人所作業則受其報」字面相同而結論不同，434a09現法受報輕微。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SN3.24",
    "giftReading": {
      "sourceBlob": "567cf610507554901f987b30d4c1811a92d373ff",
      "dialogue": [
        [
          "1.3–4",
          "1.3"
        ],
        [
          "1.5–8",
          "1.5"
        ],
        [
          "1.9–2.10",
          "1.9"
        ],
        [
          "3.1–8",
          "3.1"
        ],
        [
          "4–10",
          "4.1"
        ]
      ],
      "readings": [
        [
          "1.1–8",
          "1.1"
        ],
        [
          "1.9–17",
          "1.9"
        ],
        [
          "2.1–10",
          "2.1"
        ],
        [
          "3.1–8",
          "3.1"
        ],
        [
          "4.1–10.6",
          "4.1"
        ]
      ]
    },
    "textKey": "SN3.24",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 3.24〈弓術經〉",
    "locator": "SN 3.24:1.1–8、1.9–2.10、3.1–8、4–10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn3/sn3.24_root-pli-ms.json，blob 567cf610507554901f987b30d4c1811a92d373ff，2026-12-02實讀指定段",
    "url": "https://suttacentral.net/sn3.24/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "1.1–7國王兩問及戒德；1.8–2.10按受訓與否問任用、四出身及省略段；3.1–8任何家族出家者捨五蓋、具足無學五蘊；4–10不問出身、住處、水站、通道、衣食與雷雨施予偈。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-012-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SA1145",
    "giftReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "dialogue": [
        [
          "304a03–04",
          "0304a03"
        ],
        [
          "304a04–07",
          "0304a04"
        ],
        [
          "304a08–26",
          "0304a08"
        ],
        [
          "304a26–b04",
          "0304a26"
        ],
        [
          "304b06–24",
          "0304b06"
        ]
      ],
      "readings": [
        [
          "304a01–07",
          "0304a01"
        ],
        [
          "304a08–17",
          "0304a08"
        ],
        [
          "304a17–26",
          "0304a17"
        ],
        [
          "304a26–b04",
          "0304a26"
        ],
        [
          "304b06–26",
          "0304b06"
        ]
      ]
    },
    "textKey": "SA1145",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含》第1145經",
    "locator": "T02 no.99, 304a01–b26；a03–07兩問、a08–26譬、a26–b04五支、b06–24偈",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0304a01",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "304a01–07國王兩問；a08–26四方來者、受訓與賞賜；a26–b04沙門婆羅門捨五支成五支；b06–24衣食錢財、井橋房舍、雷雨及末偈；b25–26國王歡喜作禮離去。",
    "independence": "兩種不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非兩份目擊記錄。",
    "supportedClaimIds": [
      "C00-012-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MN136",
    "kammaReading": {
      "sourceBlob": "aea0996730c254cadb34eca7038a64115dde0312",
      "dialogue": [
        [
          "2.1–16",
          "2.1"
        ],
        [
          "3–7",
          "3.1"
        ],
        [
          "8.1–10",
          "8.1"
        ],
        [
          "9–16",
          "9.1"
        ],
        [
          "17–20",
          "17.1"
        ]
      ],
      "judgments": [
        [
          "8.3–4；13.1–11",
          "13.1"
        ],
        [
          "8.5–6；14.1–11",
          "14.1"
        ],
        [
          "8.7–8；15.1–11",
          "15.1"
        ],
        [
          "8.9–10；16.1–11",
          "16.1"
        ]
      ],
      "readings": [
        [
          "2.1–16",
          "2.1"
        ],
        [
          "3–7",
          "3.1"
        ],
        [
          "8–12",
          "8.1"
        ],
        [
          "13–16",
          "13.1"
        ],
        [
          "17–20",
          "17.1"
        ],
        [
          "21.1–3",
          "21.1"
        ]
      ]
    },
    "textKey": "MN136",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 136〈大業分別經〉",
    "locator": "MN136:2–7、8–16、17–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn136_root-pli-ms.json，blob aea0996730c254cadb34eca7038a64115dde0312，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn136/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "2–7三彌提問答、傳報及三感受；8–12四例及四種過度推論；13–16認可／拒絕逐項裁決；17–20先前或後來所作、臨終見解及不同時機受報；21四類業及外觀。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-013-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA171",
    "kammaReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "dialogue": [
        [
          "706b14–c17",
          "0706b14"
        ],
        [
          "706c18–707a25",
          "0706c18"
        ],
        [
          "707a26–b05",
          "0707a26"
        ],
        [
          "707b05–708b13",
          "0707b05"
        ],
        [
          "708b13–c20",
          "0708b13"
        ]
      ],
      "judgments": [
        [
          "707b28–c10；708a17–b01",
          "0708a17"
        ],
        [
          "707b05–16；707c22–708a05",
          "0707c22"
        ],
        [
          "707c11–21；708b01–13",
          "0708b01"
        ],
        [
          "707b17–27；708a05–17",
          "0708a05"
        ]
      ],
      "readings": [
        [
          "706b14–c17",
          "0706b14"
        ],
        [
          "706c18–707a25",
          "0706c18"
        ],
        [
          "707a26–c21",
          "0707a26"
        ],
        [
          "707c22–708b13",
          "0707c22"
        ],
        [
          "708b13–c20",
          "0708b13"
        ],
        [
          "708c21–28",
          "0708c21"
        ]
      ]
    },
    "textKey": "MA171",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第171經〈分別大業經〉",
    "locator": "T01 no.26, 706b12–708c29；706b14–707a25問答、707a26–708b13四例與推論、708b13–c26受報與果實譬喻",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0706b12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "706b14–707a25三彌提問答、大周那傳報、三感受；707a26–707c21四例與推論；707c22–708b13認可／拒絕逐項裁決；708b13–c20已受報、後報、先前未盡業與臨終見解；708c21–26四種㮈果譬喻。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-013-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MN135",
    "pairedReading": {
      "sourceBlob": "12bc0f2b7776c35d35e3dae240153291f4e3e803",
      "segments": [
        {
          "key": "request",
          "url": "https://suttacentral.net/mn135/pli/ms#4.1",
          "locator": "MN 135:4"
        },
        {
          "key": "life",
          "url": "https://suttacentral.net/mn135/pli/ms#5.1",
          "locator": "MN 135:5–6"
        },
        {
          "key": "illness",
          "url": "https://suttacentral.net/mn135/pli/ms#7.1",
          "locator": "MN 135:7–8"
        },
        {
          "key": "appearance",
          "url": "https://suttacentral.net/mn135/pli/ms#9.1",
          "locator": "MN 135:9–10"
        },
        {
          "key": "influence",
          "url": "https://suttacentral.net/mn135/pli/ms#11.1",
          "locator": "MN 135:11–12"
        },
        {
          "key": "wealth",
          "url": "https://suttacentral.net/mn135/pli/ms#13.1",
          "locator": "MN 135:13–14"
        },
        {
          "key": "family",
          "url": "https://suttacentral.net/mn135/pli/ms#15.1",
          "locator": "MN 135:15–16"
        },
        {
          "key": "wisdom",
          "url": "https://suttacentral.net/mn135/pli/ms#17.1",
          "locator": "MN 135:17–18"
        },
        {
          "key": "conclusion",
          "url": "https://suttacentral.net/mn135/pli/ms#19.1",
          "locator": "MN 135:19–21"
        }
      ]
    },
    "textKey": "MN135",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 135〈小業分別經〉",
    "locator": "MN135:2–4、5–18、19–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn135_root-pli-ms.json，blob 12bc0f2b7776c35d35e3dae240153291f4e3e803，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn135/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "提問與簡答、七組行為；各組人間再生條件 no ce…sace、少病、不施／施而未指定慳惜動機、四組請益問題及歸依。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-MA170",
    "pairedReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "request",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0704c20",
          "locator": "MA 170 T01.704c20–705a03"
        },
        {
          "key": "life",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705a03",
          "locator": "MA 170 T01.705a03–16"
        },
        {
          "key": "illness",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705a16",
          "locator": "MA 170 T01.705a16–29；706a22–23"
        },
        {
          "key": "appearance",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705a29",
          "locator": "MA 170 T01.705a29–b13"
        },
        {
          "key": "influence",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705b13",
          "locator": "MA 170 T01.705b13–26"
        },
        {
          "key": "wealth",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705c15",
          "locator": "MA 170 T01.705c15–29"
        },
        {
          "key": "family",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705b26",
          "locator": "MA 170 T01.705b26–c14"
        },
        {
          "key": "wisdom",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0705c29",
          "locator": "MA 170 T01.705c29–706a20"
        },
        {
          "key": "conclusion",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0706a20",
          "locator": "MA 170 T01.706a20–b10"
        }
      ]
    },
    "textKey": "MA170",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《中阿含》第170經〈鸚鵡經〉",
    "locator": "T01 no.26, 703c21–706b11；704c20–705a03問答、705a03–706a20七組、706a20–b10結尾",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0703c21",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "七組、謙敬布施次序不同；善惡趣與來生人間表述、705a26–28無疾病而706a23少疾病、布施受者及請益奉行異文、邀入家結尾；白狗情節不列共同。",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-015-R9-01"
    ],
    "id": "E00-MN86",
    "textKey": "MN86",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第86經〈指鬘經〉",
    "locator": "MN86:2–6、8–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn86_root-pli-ms.json，blob 8519ba3784f4dc25d5c3129e43616977e4e0f612，2026-12-02實讀正文",
    "url": "https://suttacentral.net/mn86/pli/ms",
    "support": "止害問答、出家與精勤修行、結尾偈；另有國王、難產、受傷敘事。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "不同早期傳承，非同一現代譯本；共同祖源與傳播依存未定，非獨立目擊資料。",
    "supportedClaimIds": [
      "C00-015-R9-01"
    ],
    "id": "E00-SA1077",
    "textKey": "SA1077",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1077經",
    "locator": "T02 no.99, 280c18–281c02；281a03–21問答與出家，281a22–b29修行與偈",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-02實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0280c18",
    "support": "止息刀杖、捨惡出家、自知解脫、月出雲翳及已受惡報偈；沒有巴利具體受傷事件。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "pali-bu-pm",
    "title": "《巴利比丘波羅提木叉》",
    "locator": "pli-tv-bu-pm:9.1、10.1–3、11.1–4、12.1–4",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bu-pm_root-pli-ms.json，blob 727da35672597c9668f3cfac5c545d9f37aaf694，2026-12-03實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-bu-pm",
    "support": "未捨學處而行性交，乃至畜生。；盜取未給物；以王依法處置盜賊的程度描述。；故意奪人命或促使死亡；原文有明確心意條件。；未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。",
    "ruleNotes": [
      "未捨學處而行性交，乃至畜生。",
      "盜取未給物；以王依法處置盜賊的程度描述。",
      "故意奪人命或促使死亡；原文有明確心意條件。",
      "未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）。"
    ],
    "key": "pali",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "dharm-bu-pm",
    "title": "《四分律比丘戒本》",
    "locator": "T22 no.1429, 1015c06–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1429.xml，blob a5cad2c962d545465e18e0c4b2e61bc9b1349631，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1429_p1015c06",
    "support": "不還戒而犯不淨行。；村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。；故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。；實無所知自稱得上人法；除增上慢；波羅夷、不共住。",
    "ruleNotes": [
      "不還戒而犯不淨行。",
      "村落或閑靜處不與、盜心取；以王及大臣處置的程度描述。",
      "故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘。",
      "實無所知自稱得上人法；除增上慢；波羅夷、不共住。"
    ],
    "key": "dharm",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-mahi-a",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mahi-a-bu-pm",
    "title": "《彌沙塞五分戒本》",
    "locator": "T22 no.1422a, 195a08–20",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422a.xml，blob 2087a0d94b2713fc4334b4eeddcb68e8ae97c76c，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1422a_p0195a08",
    "support": "同學戒法，戒羸不捨而行婬法。；聚落或空地，盜心不與取；以王或大臣處置描述。；人或似人；列多種致死方式，並明說因是死。；不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。",
    "ruleNotes": [
      "同學戒法，戒羸不捨而行婬法。",
      "聚落或空地，盜心不與取；以王或大臣處置描述。",
      "人或似人；列多種致死方式，並明說因是死。",
      "不知不見過人法而自稱知見；除增上慢；波羅夷、不共住。"
    ],
    "key": "mahi-a",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-mahi-b",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mahi-b-bu-pm",
    "title": "《五分戒本》",
    "locator": "T22 no.1422b, 200c20–201a06",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1422b.xml，blob 1222df1f65d4b7ebeab79d5bc3632088967a3884，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1422b_p0200c20",
    "support": "受具足戒、不還戒而行婬法。；不與取名盜物；另列輸金罪等王法後果。；人或似人；列致死行為並明說因是事死。；不知不見而自稱過人法；除增上慢；波羅夷、不應共事。",
    "ruleNotes": [
      "受具足戒、不還戒而行婬法。",
      "不與取名盜物；另列輸金罪等王法後果。",
      "人或似人；列致死行為並明說因是事死。",
      "不知不見而自稱過人法；除增上慢；波羅夷、不應共事。"
    ],
    "key": "mahi-b",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "sarva-bu-pm",
    "title": "《十誦比丘波羅提木叉戒本》",
    "locator": "T23 no.1436, 471a04–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml，blob 8363125203f73a7f64e4fd28ff622371677134aa，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1436_p0471a04",
    "support": "入戒法中、不還戒而行婬法。；聚落或空地，不與取名盜物；另列輸金罪。；人或似人，故意奪命或致死；明說因是事死。；空無所有而自稱過人法；不應共事；除增上慢。",
    "ruleNotes": [
      "入戒法中、不還戒而行婬法。",
      "聚落或空地，不與取名盜物；另列輸金罪。",
      "人或似人，故意奪命或致死；明說因是事死。",
      "空無所有而自稱過人法；不應共事；除增上慢。"
    ],
    "key": "sarva",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "maha-bu-pm",
    "title": "《摩訶僧祇律大比丘戒本》",
    "locator": "T22 no.1426, 549b27–549c24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1426.xml，blob c10d164947c990fa5c9319f06d2eaaffab65b4e6，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1426_p0549b27",
    "support": "於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。；聚落或空地不與取隨盜物；王法描述後另附制戒敘事。；奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。；未知未見自稱過人聖法；除增上慢；不共住。",
    "ruleNotes": [
      "於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事。",
      "聚落或空地不與取隨盜物；王法描述後另附制戒敘事。",
      "奪人命或促使死亡；明說因是死非餘者；另附制戒敘事。",
      "未知未見自稱過人聖法；除增上慢；不共住。"
    ],
    "key": "maha",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-PM-mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-006-R9-01"
    ],
    "textKey": "mula-bu-pm",
    "title": "《根本說一切有部戒經》",
    "locator": "T24 no.1454, 501a08–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1454.xml，blob 48d3484b60ec9915346706a5b539fbd63d32cf49，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1454_p0501a08",
    "support": "同得學處、不捨學處而作不淨行。；聚落或空閑處他不與物以盜心取；王法描述。；此本明列人或人胎，故意斷命或勸死，彼因死者。；實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。",
    "ruleNotes": [
      "同得學處、不捨學處而作不淨行。",
      "聚落或空閑處他不與物以盜心取；王法描述。",
      "此本明列人或人胎，故意斷命或勸死，彼因死者。",
      "實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住。"
    ],
    "key": "mula",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "pali",
    "textKey": "pali-uposatha",
    "title": "《巴利律》布薩犍度",
    "locator": "Kd2:26.1–26.10",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-kd/pli-tv-kd2_root-pli-ms.json，blob 82dc229964497c1fa32a14434f13b2d8b1ccac02，2026-12-03實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "support": "整備場地、等待，未有人來則自行決意。；兩人互相表明清淨。；三人先告知後相向表明清淨。；四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。",
    "ruleNotes": [
      "整備場地、等待，未有人來則自行決意。",
      "兩人互相表明清淨。",
      "三人先告知後相向表明清淨。",
      "四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "dharm",
    "textKey": "dharm-uposatha",
    "title": "《四分律》卷36說戒揵度",
    "locator": "T22 no.1428, 821b14–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml，blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0821b14",
    "support": "掃灑、準備座具燈水；一人心念口言三說。；兩人相向三說。；三人各各相向三說。；四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。",
    "ruleNotes": [
      "掃灑、準備座具燈水；一人心念口言三說。",
      "兩人相向三說。",
      "三人各各相向三說。",
      "四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-mahi-a",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "mahi-a",
    "textKey": "mahi-a-uposatha",
    "title": "《五分律》卷18布薩法",
    "locator": "T22 no.1421, 123b17–24；128a04–09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml，blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0123b17",
    "support": "等待他人，無人來則心念口言受布薩。；相向說淨，三說。；相向說淨，三說。；四人或以上廣布薩；另段限制集會者與持清淨欲人數。",
    "ruleNotes": [
      "等待他人，無人來則心念口言受布薩。",
      "相向說淨，三說。",
      "相向說淨，三說。",
      "四人或以上廣布薩；另段限制集會者與持清淨欲人數。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "sarva",
    "textKey": "sarva-uposatha",
    "title": "《十誦律》卷22布薩法",
    "locator": "T23 no.1435, 159c12–160a15；160a27–160b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml，blob 72c82cf81242c8ced0369d61a7a17786671d4e31，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0159c12",
    "support": "掃塔、整備，等待；未有人來則自行心念口言。；一處集三語作布薩，不誦戒本。；一處集三語作布薩，不誦戒本。；四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。",
    "ruleNotes": [
      "掃塔、整備，等待；未有人來則自行心念口言。",
      "一處集三語作布薩，不誦戒本。",
      "一處集三語作布薩，不誦戒本。",
      "四人同處廣誦；二至四人不取與清淨，過四人另有病者條件。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "maha",
    "textKey": "maha-uposatha",
    "title": "《摩訶僧祇律》卷27四布薩",
    "locator": "T22 no.1425, 450b08–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml，blob 88041d071b2c60e6705815f8dbed9b28a0c6728e，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0450b08",
    "support": "整備並待客；無人來自行受布薩，有罪另待如法除。；相向說淨；有罪先如法悔。；三人亦如是。；四人廣誦波羅提木叉。",
    "ruleNotes": [
      "整備並待客；無人來自行受布薩，有罪另待如法除。",
      "相向說淨；有罪先如法悔。",
      "三人亦如是。",
      "四人廣誦波羅提木叉。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-UP-mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "古代部派律本的通行歸屬；共同祖源及彼此傳承依存未定，非相互獨立的歷史目擊記錄。化地部兩戒本不重複算作獨立傳承。",
    "supportedClaimIds": [
      "C11-009-R9-01"
    ],
    "key": "mula",
    "textKey": "mula-uposatha",
    "title": "《根本說一切有部百一羯磨》卷3",
    "locator": "T24 no.1453, 469a17–469b09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml，blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0469a17",
    "support": "整備、觀望；無人來心念口言守持長淨。；對首更互作法。；更互作法。；滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。",
    "ruleNotes": [
      "整備、觀望；無人來心念口言守持長淨。",
      "對首更互作法。",
      "更互作法。",
      "滿四人如法長淨、不取欲淨；五人以上有因緣另有開許。"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-AN10.176",
    "textKey": "AN10.176",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》AN10.176〈淳陀經〉",
    "locator": "AN10.176:1–45",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an10/an10.176_root-pli-ms.json，blob 5b8f6c3f7dd01952890e2ffcb163eb1dff4ab6bc，2026-12-03實讀指定段",
    "url": "https://suttacentral.net/an10.176/pli/ms",
    "support": "淳陀詢問清淨；觸地、牛糞、青草等不能取代身語意行為；列完整十善及十不善業，含宗教性正見。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "tenCourseReading": {
      "sourceBlob": "5b8f6c3f7dd01952890e2ffcb163eb1dff4ab6bc",
      "label": "AN 10.176",
      "segments": [
        {
          "key": "kill",
          "unwholesome": "6.2",
          "wholesome": "25.2"
        },
        {
          "key": "steal",
          "unwholesome": "7.1",
          "wholesome": "26.1"
        },
        {
          "key": "sexual",
          "unwholesome": "8.1",
          "wholesome": "27.1"
        },
        {
          "key": "lie",
          "unwholesome": "10.2",
          "wholesome": "29.2"
        },
        {
          "key": "divide",
          "unwholesome": "11.1",
          "wholesome": "30.1"
        },
        {
          "key": "harsh",
          "unwholesome": "12.1",
          "wholesome": "31.1"
        },
        {
          "key": "idle",
          "unwholesome": "13.1",
          "wholesome": "32.1–2"
        },
        {
          "key": "covet",
          "unwholesome": "14.2",
          "wholesome": "34.2"
        },
        {
          "key": "illwill",
          "unwholesome": "15.1",
          "wholesome": "35.1"
        },
        {
          "key": "view",
          "unwholesome": "16.1–2",
          "wholesome": "36.1–2"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-SA1039",
    "textKey": "SA1039",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1039經",
    "locator": "T02 no.99, 271b01–272a09；271b20–c16不善，271c22–272a07善",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0271b01",
    "support": "淳陀問答，清淨儀式與身語意行為的區分，完整十項及宗教果報。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "tenCourseReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "label": "雜阿含 1039",
      "segments": [
        {
          "key": "kill",
          "unwholesome": "271b20–23",
          "wholesome": "271c23–24"
        },
        {
          "key": "steal",
          "unwholesome": "271b23",
          "wholesome": "271c24–25"
        },
        {
          "key": "sexual",
          "unwholesome": "271b23–26",
          "wholesome": "271c25–26"
        },
        {
          "key": "lie",
          "unwholesome": "271b26–271c01",
          "wholesome": "271c26–27"
        },
        {
          "key": "divide",
          "unwholesome": "271c01–03",
          "wholesome": "271c27–28"
        },
        {
          "key": "harsh",
          "unwholesome": "271c03–07",
          "wholesome": "271c28–29"
        },
        {
          "key": "idle",
          "unwholesome": "271c07–08",
          "wholesome": "271c29–272a01"
        },
        {
          "key": "covet",
          "unwholesome": "271c08–10",
          "wholesome": "272a01–02"
        },
        {
          "key": "illwill",
          "unwholesome": "271c10–11",
          "wholesome": "272a02–03"
        },
        {
          "key": "view",
          "unwholesome": "271c11–16",
          "wholesome": "272a03–07"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-MN41",
    "textKey": "MN41",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第41經〈娑羅村經〉",
    "locator": "MN41:3–14",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn41_root-pli-ms.json，blob 4a60e9e5520004872b352844434049768b8b910e，2026-12-03實讀指定段",
    "url": "https://suttacentral.net/mn41/pli/ms",
    "support": "婆羅門居士詢問不同去向；7–10與11–14分別列身三、語四、意三的不善與善。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "tenCourseReading": {
      "sourceBlob": "4a60e9e5520004872b352844434049768b8b910e",
      "label": "MN 41",
      "segments": [
        {
          "key": "kill",
          "unwholesome": "8.2",
          "wholesome": "12.2"
        },
        {
          "key": "steal",
          "unwholesome": "8.3",
          "wholesome": "12.3"
        },
        {
          "key": "sexual",
          "unwholesome": "8.4",
          "wholesome": "12.4"
        },
        {
          "key": "lie",
          "unwholesome": "9.2",
          "wholesome": "13.2"
        },
        {
          "key": "divide",
          "unwholesome": "9.3",
          "wholesome": "13.3"
        },
        {
          "key": "harsh",
          "unwholesome": "9.4",
          "wholesome": "13.4"
        },
        {
          "key": "idle",
          "unwholesome": "9.5",
          "wholesome": "13.5"
        },
        {
          "key": "covet",
          "unwholesome": "10.2",
          "wholesome": "14.2"
        },
        {
          "key": "illwill",
          "unwholesome": "10.3",
          "wholesome": "14.3"
        },
        {
          "key": "view",
          "unwholesome": "10.4–5",
          "wholesome": "14.4–5"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經藏正文定位及自撰白話；不重製現代譯文或註疏",
    "independence": "同一傳承內兩經不重複計作兩個部派；巴利與漢譯雜阿含為不同早期傳承，共同祖源及傳播依存未定，非獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-016-R9-01"
    ],
    "id": "E00-SA1042",
    "textKey": "SA1042",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1042經",
    "locator": "T02 no.99, 272c18–273a27；272c25–273a06善惡問答",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T02/T02n0099.xml，blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272c18",
    "support": "婆羅門長者先問地獄後問生天，十不善與十善以首末省略中間各項；其後另列修道及果證。不得把MN41的完整細釋冒稱此經逐條原文。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-pali",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "比丘廣律第18捨墮戒 Rūpiyasikkhāpada",
    "locator": "pli-tv-bu-vb-np18:1.1–1.28.1、2.5–2.52、2.59.1–2.63",
    "version": "SuttaCentral Mahāsaṅgīti bilara-data；blob ee44cd469ef05a1572f56a96820fdd725fcc5997；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-bu-vb-np18",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自己取、使別人取、接受他人為自己放置的金銀貨幣；列僧中捨、悔過及指定處置。遺落物暫存以待物主另有不犯條件。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-dharm",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷8",
    "locator": "T22 no.1428, 619b23–619c10",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0619b23",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉錢、金銀、教人捉、置地受，列捨墮；另有守園人或信樂優婆塞、淨物及施物不返還的處置。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-mahi",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷5 第30事",
    "locator": "T22 no.1421, 37a27–37b06（第30事回指前事）",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0037a27",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "難陀、跋難陀自捉金銀及錢、教人捉、人施亦受；戒語列自捉、使人捉、發心受，餘回指前一事。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-sarva",
    "key": "sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-sarva",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "title": "《十誦比丘波羅提木叉戒本》",
    "locator": "T23 no.1436, 473b29–473c03",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1436.xml；blob 8363125203f73a7f64e4fd28ff622371677134aa；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1436_p0473b29",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手取金銀、使人取、教他取，列捨墮；相鄰條文另列以金銀買物及販賣。此次限定戒本，不以之代替廣律全部釋罪。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-maha",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》卷10",
    "locator": "T22 no.1425, 311a07–09、311b10–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0311b10",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉生色、似色或使人捉舉，貪著者列捨墮；生色為金、似色為銀，並說市用物。病人得使淨人畜，莫貪著；不可略去條件。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-MONEY-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "money-mula",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部毘奈耶》卷21 第18學處",
    "locator": "T23 no.1442, 740c05–740c22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1442_p0740c05",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "自手捉金銀錢等、教人捉列捨墮；另列十八類指示並區別教取與實際捉舉。完整捨悔流程回指前文，本次不宣稱已逐段校勘。",
    "independence": "不同古代部派律本的通行歸屬；不能當作獨立歷史目擊記錄，亦未由此確定共同祖源的精確年代。",
    "supportedClaimIds": [
      "C11-008-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-pali",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "巴利律 布薩犍度 Kd2",
    "locator": "pli-tv-kd2:6.1–2、7.1–2、12.5–6、13.1–2",
    "version": "SuttaCentral Mahāsaṅgīti bilara-data；blob 82dc229964497c1fa32a14434f13b2d8b1ccac02；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd2",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "共同住處、共同布薩，以界相及僧團作法界定；界量至三由旬；跨河須有常船或常橋；解除程序與禁止後界相涉、覆蓋明列。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-dharm",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷35",
    "locator": "T22 no.1428, 819b03–29、819c14–23、820a18–29、820b01–12",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0819b03",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四方界相、一住處一說戒；欲改廣狹先解前界，合二住處亦各先解。820a22–25 是不失衣界的隔急流河常橋條件，不等於巴利共同住處跨河條件。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-mahi",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷18",
    "locator": "T22 no.1421, 124a01–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0124a01",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "界量至三由旬；不唱四方界相、兩界相入等不成。二住處欲共同布薩等先各解本界，再共結。河湖海不得結作界，水中另列自然界條件。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-sarva",
    "key": "sarva",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-sarva",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢譯",
    "title": "《十誦律》卷22",
    "locator": "T23 no.1435, 158b07–17、159a08–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0158b07",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "一至十拘盧舍，唱四方界相，作共住一布薩界；欲縮廣先捨本界。未結界的聚落及空處另有規定；空處方一拘盧舍。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-maha",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》大正藏卷8",
    "locator": "T22 no.1425, 295b12–27、296a16–296b07",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0295b12",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "河水三處、河中有洲五處作羯磨。避難可在指定三由旬內另設共同布薩界，繼續移動先捨先界；突發危難有另條。此非一般新舊界相涉規則的完整核證。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-SIMA-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "sima-mula",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部百一羯磨》",
    "locator": "T24 no.1453, 467a17–467b28、467c01–28、468a01–13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0467a17",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "以界標作同住長淨界，另列解大界及小界場程序；兩瑜膳那半；未解前界不得重結、不得相涉入，圍界有指定例外。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-011-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-QUORUM-pali",
    "key": "pali",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Kd9",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "南傳上座部",
    "language": "巴利文",
    "title": "《巴利律》瞻波犍度 Kd9",
    "locator": "Kd9:4.1.1–10、4.2.1–48",
    "version": "SuttaCentral bilara-data published root-pli-ms；blob 774537dc26f65ebebc6ee14016af2fe870aaf2b2；2026-12-03 實讀指定正文",
    "url": "https://suttacentral.net/pli-tv-kd9/pli/ms",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人排除受具、自恣、出罪；五人排除中地受具、出罪；十人排除出罪；二十及以上。4.2 另列不能充足定數的身分及情形，包括該羯磨所作對象。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    },
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-QUORUM-dharm",
    "key": "dharm",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-44",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢譯",
    "title": "《四分律》卷44・瞻波揵度",
    "locator": "T22.886a22–b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0886a22",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人除自恣、受大戒、出罪；五人在中地除受大戒、出罪；十人除出罪；二十及以上。缺一人或以不符資格者補數，非如法羯磨。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    },
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-QUORUM-mahi",
    "key": "mahi",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-24",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢譯",
    "title": "《彌沙塞部和醯五分律》卷24",
    "locator": "T22.162c13–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0162c13",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四、五、十、二十、無量比丘僧。四人除受戒、出罪，未單列自恣，不能由省略核定其全部程序。五人於中地除受戒、出罪，於邊國除出罪；十人除出罪；二十人一切羯磨。第四人不合法定資格時不成，另區分異議是否成立。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": null,
      "restore": 20,
      "forfeit": null
    },
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-QUORUM-maha",
    "key": "maha",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-24",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢譯",
    "title": "《摩訶僧祇律》卷24",
    "locator": "T22.422b03–14、b20–22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0422b03",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四眾列布薩等；五眾列受自恣、輸那邊地受具足、一切尼薩耆；十眾列比丘及比丘尼受具足，二十眾列阿浮呵那（出罪）。另列人現前、依法、和合等條件，不外推所有尼律程序。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": 5
    },
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E11-QUORUM-mula",
    "key": "mula",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1453-quorum",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢譯",
    "title": "《根本說一切有部百一羯磨》",
    "locator": "T24.468b12–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a T/T24/T24n1453.xml；blob 106cb99cc18d4281bbb3da7a26f4ee4387b3435b；2026-12-03 實讀指定正文",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1453_p0468b12",
    "rights": "古代律藏正文定位及自撰白話；不重製現代譯文或註疏",
    "support": "四人除隨意（自恣）、近圓（受具）、二十眾出罪；五人除中地近圓、出罪；十人除出罪；二十及以上可秉一切羯磨。此為該傳承律藏羯磨文本指定總表。",
    "independence": "不同古代部派律本的通行歸屬；共同祖源及文本依存未定，不是獨立目擊記錄。",
    "supportedClaimIds": [
      "C11-010-R9-01"
    ],
    "thresholds": {
      "center": 10,
      "border": 5,
      "invite": 5,
      "restore": 20,
      "forfeit": null
    },
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-BRAHMA-DN1",
    "brahmaReading": {
      "sourceBlob": "024817255924dfd96c5ddc149054f9952baa117f",
      "rows": [
        {
          "key": "first",
          "locator": "DN 1:2.3.1–4",
          "start": "2.3.1"
        },
        {
          "key": "wish",
          "locator": "DN 1:2.4.1–4",
          "start": "2.4.1"
        },
        {
          "key": "creator",
          "locator": "DN 1:2.5.1–7",
          "start": "2.5.1"
        },
        {
          "key": "followers",
          "locator": "DN 1:2.5.8–12",
          "start": "2.5.8"
        },
        {
          "key": "memory",
          "locator": "DN 1:2.6.3–9",
          "start": "2.6.3"
        },
        {
          "key": "net",
          "locator": "DN 1:3.72.2–4",
          "start": "3.72.2"
        },
        {
          "key": "release",
          "locator": "DN 1:3.71.12、3.72.1",
          "start": "3.71.12"
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DN1",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《長部》第1經 Brahmajālasutta（梵網經）",
    "locator": "DN 1:2.2.1–2.6.9；3.71.12–3.72.4",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn1_root-pli-ms.json；Git blob 024817255924dfd96c5ddc149054f9952baa117f，2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn1/pli/ms",
    "rights": "古代正文定位及自撰中文改編；不重製現代譯文",
    "support": "2.3.2–3 空梵天宮及先到者；2.4.1–4 願望、其他眾生到達；2.5.1–12 兩方由先後形成造物者之見；2.6.5–9 憶及一段前生而不及更早、半常見；3.71.12–3.72.4 觸受愛、六觸如實知及細網譬喻。",
    "independence": "與法藏部長阿含傳本分列；文本共同性不等於獨立歷史目擊。",
    "supportedClaimIds": [
      "C00-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-BRAHMA-DA21",
    "brahmaReading": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "rows": [
        {
          "key": "first",
          "locator": "T01.90b21–23",
          "start": "0090b21"
        },
        {
          "key": "wish",
          "locator": "T01.90b23–26",
          "start": "0090b23"
        },
        {
          "key": "creator",
          "locator": "T01.90b26–c01",
          "start": "0090b26"
        },
        {
          "key": "followers",
          "locator": "T01.90c01–05",
          "start": "0090c01"
        },
        {
          "key": "memory",
          "locator": "T01.90c05–15",
          "start": "0090c05"
        },
        {
          "key": "net",
          "locator": "T01.93c26–94a03",
          "start": "0093c26"
        },
        {
          "key": "release",
          "locator": "T01.93c20–25、94a04–05",
          "start": "0093c20"
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DA21",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸屬法藏部）",
    "language": "漢文",
    "title": "《長阿含經》第21經《梵動經》卷14",
    "locator": "T01 no.1 90b16–90c15；93c16–94a08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1，2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0090b16",
    "rights": "古代正文定位及自撰中文改編；保留原電子版本入口，不重製XML",
    "support": "90b21–90c05 空梵天、愛著願望、先後與化造推論；90c05–15 憶本生、半常半無常；93c16–94a08 受緣生愛、觸緣立論、捕魚細網及六觸集滅味過出要。",
    "independence": "長阿含通常歸屬法藏部，與巴利傳承不同；不是把漢譯語言本身當作傳承證明。",
    "supportedClaimIds": [
      "C00-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-FRUIT-DN2",
    "fruitReading": {
      "sourceBlob": "eb373b3ecc8109896b27a424e3c00e623ad349c7",
      "segments": [
        {
          "key": "moon",
          "locator": "DN 2:1.3–9.3；10.1",
          "start": "1.3"
        },
        {
          "key": "fear",
          "locator": "DN 2:10.2–13.5",
          "start": "10.2"
        },
        {
          "key": "question",
          "locator": "DN 2:14.1–14.5；34.1–34.8",
          "start": "14.1"
        },
        {
          "key": "servant",
          "locator": "DN 2:35.1–36.6",
          "start": "35.1"
        },
        {
          "key": "dependent",
          "locator": "DN 2:37.1–38.6",
          "start": "37.1"
        },
        {
          "key": "deeper",
          "locator": "DN 2:39.1–39.5；97.1–98.9",
          "start": "97.1"
        },
        {
          "key": "confession",
          "locator": "DN 2:99.1–100.3",
          "start": "99.6"
        },
        {
          "key": "departure",
          "locator": "DN 2:100.1–102.4",
          "start": "102.1"
        }
      ],
      "ending": {
        "label": "巴利《長部》DN 2",
        "ack": "王承認為王權殺害父王，請佛接受過失以便未來防護。佛承認過失確實發生，接受他依法改正。",
        "after": "王離開後，佛說王已受損傷；若未殺父，他本可在這一座上得法眼淨。",
        "note": "巴利次序：歸依 → 認過 → 依法改正及未來防護。",
        "ackLocator": "DN 2:99.6–100.3",
        "ackStart": "99.6",
        "afterLocator": "DN 2:102.1–102.4",
        "afterStart": "102.1"
      }
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DN2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《長部》第2經 Sāmaññaphalasutta（沙門果經）",
    "locator": "DN 2:1.1–14.5；34.1–39.5；64.1–83.4；97.1–102.7",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/dn/dn2_root-pli-ms.json；Git blob eb373b3ecc8109896b27a424e3c00e623ad349c7；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn2/pli/ms",
    "rights": "古代正文定位及自撰中文改編；不重製現代譯文",
    "support": "1–14 月夜、耆婆、王恐懼與提問；34–38 僕役、納稅務農居士出家與王禮敬；64–83 守護根門至四禪及觀智起點；97–98 漏盡；99–102 殺父認過、未來防護、未殺父則得法眼淨。",
    "independence": "與一般歸屬法藏部的長阿含傳本分列；不等於兩份獨立史實目擊。",
    "supportedClaimIds": [
      "C00-018-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-FRUIT-DA27",
    "fruitReading": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "segments": [
        {
          "key": "moon",
          "locator": "T01.107a23–c20",
          "start": "0107a23"
        },
        {
          "key": "fear",
          "locator": "T01.107c21–108a15",
          "start": "0107c21"
        },
        {
          "key": "question",
          "locator": "T01.108a16–23；109a12–16",
          "start": "0108a16"
        },
        {
          "key": "servant",
          "locator": "T01.109a16–26",
          "start": "0109a16"
        },
        {
          "key": "dependent",
          "locator": "T01.109a26–b07",
          "start": "0109a26"
        },
        {
          "key": "deeper",
          "locator": "T01.109b07–12",
          "start": "0109b07"
        },
        {
          "key": "confession",
          "locator": "T01.109b13–25",
          "start": "0109b13"
        },
        {
          "key": "departure",
          "locator": "T01.109b17–109c01",
          "start": "0109b26"
        }
      ],
      "ending": {
        "label": "漢譯《長阿含》第27經",
        "ack": "王承認迷於五欲而殺父，請佛接受悔過。佛說能在賢聖法中悔過即自饒益，受其悔過；王後來歸依並承諾五戒。",
        "after": "王離開後，佛說罪咎損減、已拔重咎，同時仍指出若沒有殺父，當時本可得法眼淨。",
        "note": "漢譯次序：認過 → 受悔過 → 歸依及五戒承諾；結尾另說罪咎損減。",
        "ackLocator": "T01.109b13–25",
        "ackStart": "0109b13",
        "afterLocator": "T01.109b26–109c01",
        "afterStart": "0109b26"
      }
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DA27",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸屬法藏部）",
    "language": "漢文",
    "title": "《長阿含經》第27經《沙門果經》",
    "locator": "T01 no.1 107a20–108a23；109a12–109c01",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0001.xml；Git blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0107a20",
    "rights": "古代正文定位及自撰中文改編；保留原電子版本入口，不重製XML",
    "support": "107a20–108a23 月圓夜、壽命童子引王見佛、問現得果報；109a12–109b07 僮使、寄居客民出家與王迎禮請坐；109b07–12 乃至三明、漏盡、精勤不放逸；109b13–109c01 悔過、受悔過及未害父則得法眼淨。",
    "independence": "長阿含通常歸屬法藏部，與巴利傳承不同；不把漢譯語言本身當作部派證明。",
    "supportedClaimIds": [
      "C00-018-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-SIVAKA-SN3621",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SN36.21",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》36.21 Sīvakasutta（尸婆經）",
    "locator": "SN 36.21:1.1–5.5",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn36/sn36.21_root-pli-ms.json；Git blob 1bdd992dcdce5be6e86cc209ec9f2c982de4fc4f；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/sn36.21/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "1.4–6 一切樂苦等由過去所作的主張；2.1–7 膽汁等、親知與世間所知；3.1–15 其他條件與反對超越已知；4.1–3 在家弟子；5.1–4 八類偈。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-019-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "sivakaReading": {
      "sourceBlob": "1bdd992dcdce5be6e86cc209ec9f2c982de4fc4f",
      "title": "巴利本：八類感受來源",
      "intro": "SN 36.21:2–3；5.1–4 偈再次列八類。正文中段有省略符號，以下依實際列項整理；「業果」在本經是其中一項，不是所有感受的唯一原因。",
      "scenes": [
        {
          "key": "question",
          "locator": "SN 36.21:1.1–6"
        },
        {
          "key": "known-conditions",
          "locator": "SN 36.21:2.1–7、3.1–15"
        },
        {
          "key": "other-causes",
          "locator": "SN 36.21:3.4–15"
        },
        {
          "key": "ending",
          "locator": "SN 36.21:4.1–3"
        }
      ],
      "segments": [
        {
          "key": "bile",
          "label": "膽汁",
          "locator": "SN 36.21:2.1"
        },
        {
          "key": "phlegm",
          "label": "痰",
          "locator": "SN 36.21:3.1"
        },
        {
          "key": "wind",
          "label": "風",
          "locator": "SN 36.21:3.2"
        },
        {
          "key": "combined",
          "label": "混合條件",
          "locator": "SN 36.21:3.3"
        },
        {
          "key": "season",
          "label": "季節變化",
          "locator": "SN 36.21:3.4"
        },
        {
          "key": "care",
          "label": "不當調護",
          "locator": "SN 36.21:3.5"
        },
        {
          "key": "external",
          "label": "外力造成的情況",
          "locator": "SN 36.21:3.6"
        },
        {
          "key": "kamma",
          "label": "業果",
          "locator": "SN 36.21:3.7"
        }
      ]
    }
  },
  {
    "id": "E00-SIVAKA-SA977",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA977",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（說一切有部系）",
    "language": "漢文",
    "title": "《雜阿含經》第977經（尸婆）",
    "locator": "T02 no.99 252c12–253a25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；Git blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0252c12",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "252c15–19 宿因與苦行盡業主張；252c20–253a08 自害他害、節氣等與駁一切宿因；253a08–18 心法憂苦與八正道；253a19–25 出家解脫。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-019-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "sivakaReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "title": "漢譯本：七類可知條件",
      "intro": "《雜阿含》977，T02.252c21–253a08。漢譯先列七類，後詳述自害、他害、節氣；未逐項重現巴利八類，也沒有在這段另列業果為第八項。",
      "scenes": [
        {
          "key": "question",
          "locator": "T02.252c12–19"
        },
        {
          "key": "known-conditions",
          "locator": "T02.252c20–253a08"
        },
        {
          "key": "other-causes",
          "locator": "T02.252c23–253a08"
        },
        {
          "key": "ending",
          "locator": "T02.253a08–25"
        }
      ],
      "segments": [
        {
          "key": "wind",
          "label": "風",
          "locator": "T02.252c21–22"
        },
        {
          "key": "phlegm",
          "label": "痰",
          "locator": "T02.252c22"
        },
        {
          "key": "saliva",
          "label": "唌唾（原文用語）",
          "locator": "T02.252c22"
        },
        {
          "key": "equal",
          "label": "等分（原文用語）",
          "locator": "T02.252c23"
        },
        {
          "key": "self",
          "label": "自害",
          "locator": "T02.252c23–28"
        },
        {
          "key": "other",
          "label": "他害",
          "locator": "T02.252c28–29"
        },
        {
          "key": "season",
          "label": "節氣",
          "locator": "T02.253a01–05"
        }
      ],
      "researchNote": {
        "locator": "T02.253a08–18",
        "body": "漢譯先列貪欲、瞋恚、睡眠、掉悔、疑纏與心法憂苦，反面段直接以離貪欲纏作例，並指向八正道；不把未展開的句子補寫為原文。巴利本此經未有同段，不能當成本經共同逐字教說。"
      }
    }
  },
  {
    "id": "E00-INTENT-AN663",
    "meritReading": {
      "sourceBlob": "d7fedefb5232885c34d12b34e6465f8141f0bc75",
      "rows": [
        {
          "key": "questions",
          "locator": "33.1–2",
          "start": "33.1",
          "additional": [
            {
              "locator": "6.1",
              "start": "6.1"
            }
          ]
        },
        {
          "key": "intention",
          "locator": "33.3–5",
          "start": "33.3"
        },
        {
          "key": "contact",
          "locator": "34.1–2",
          "start": "34.1"
        },
        {
          "key": "destinations",
          "locator": "35.1–3",
          "start": "35.1"
        },
        {
          "key": "results",
          "locator": "36.1–4",
          "start": "36.1"
        },
        {
          "key": "cessation",
          "locator": "37.1–4",
          "start": "37.1"
        },
        {
          "key": "ending",
          "locator": "38.1–3",
          "start": "38.1"
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "AN6.63",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》6.63 Nibbedhikasutta",
    "locator": "AN 6.63:6.1；33.1–38.3",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/an/an6/an6.63_root-pli-ms.json；Git blob d7fedefb5232885c34d12b34e6465f8141f0bc75；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/an6.63/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "6.1 完整業的六項認識架構（33.1省略重述）；33.3–5 意向與身語意；34.1–2 觸為生起；35.1–36.4 趣向與三時果報；37.1–38.3 觸滅、業滅、八支聖道。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-020-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-INTENT-MA111",
    "meritReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "rows": [
        {
          "key": "questions",
          "locator": "599b08–23",
          "start": "0599b08"
        },
        {
          "key": "intention",
          "locator": "600a23–24",
          "start": "0600a23"
        },
        {
          "key": "contact",
          "locator": "600a24–26",
          "start": "0600a24"
        },
        {
          "key": "destinations",
          "locator": "600a29–600b03",
          "start": "0600a29"
        },
        {
          "key": "results",
          "locator": "600a26–29",
          "start": "0600a26"
        },
        {
          "key": "cessation",
          "locator": "600b03–05",
          "start": "0600b03"
        },
        {
          "key": "ending",
          "locator": "600b05–08",
          "start": "0600b05"
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "MA111",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部）",
    "language": "漢文",
    "title": "《中阿含經》第111經《達梵行經》",
    "locator": "T01 no.26 599b08–23；600a23–600b08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0600a23",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或XML",
    "support": "599b08–23 經首與業的六項認識架構；600a23–26 思、已思業、更樂；600a26–600b03 黑白等果報與五趣；600b03–08 更樂滅、業滅、八支聖道。",
    "independence": "與另一早期傳承分列；共同正文不等於獨立歷史目擊，不以譯語本身為傳承證明。",
    "supportedClaimIds": [
      "C00-020-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-THREE-AN836",
    "meritReading": {
      "sourceBlob": "553ef968cc3766110bb56f9af900f75a4c518dc8",
      "rows": [
        {
          "key": "giving",
          "body": "布施所成的福業事（dānamaya）",
          "locator": "AN 8.36:1.3",
          "start": "1.3"
        },
        {
          "key": "conduct",
          "body": "持戒所成的福業事（sīlamaya）",
          "locator": "AN 8.36:1.3",
          "start": "1.3"
        },
        {
          "key": "cultivation",
          "body": "修習所成的福業事（bhāvanāmaya）",
          "locator": "AN 8.36:1.3",
          "start": "1.3"
        }
      ],
      "sameTransmission": {
        "title": "DN 33:1.10.83–84",
        "url": "https://suttacentral.net/dn33/pli/ms#1.10.83",
        "blob": "f89d130e88f7be1d12042272005620d4f44722d8",
        "note": "另有相同三項；不重複計為獨立見證。"
      }
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "AN8.36",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《增支部》8.36 福業事經",
    "locator": "AN 8.36:1.1–1.3",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/an/an8/an8.36_root-pli-ms.json；blob 553ef968cc3766110bb56f9af900f75a4c518dc8；2026-12-03指定正文實讀",
    "url": "https://suttacentral.net/an8.36/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯本或XML",
    "support": "三種福業事，布施所成、戒所成、修習所成。",
    "independence": "同系 DN 33:1.10.83–84（blob f89d130e88f7be1d12042272005620d4f44722d8）亦實讀，只作同傳承佐證，未另算獨立見證。",
    "supportedClaimIds": [
      "C00-021-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-THREE-DA9",
    "meritReading": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "rows": [
        {
          "key": "giving",
          "body": "施業",
          "locator": "DA 9 T01.50a19–20",
          "start": null
        },
        {
          "key": "conduct",
          "body": "平等業（平行清單中的對應，不是相同字義）",
          "locator": "DA 9 T01.50a19–20",
          "start": null
        },
        {
          "key": "cultivation",
          "body": "思惟業（平行清單中的對應，不假定為逐字同譯）",
          "locator": "DA 9 T01.50a19–20",
          "start": null
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DA9",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸法藏部）",
    "language": "漢文",
    "title": "《長阿含》第9經《眾集經》",
    "locator": "T01 no.1 50a19–20",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0001.xml；blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0050a19",
    "rights": "古代正文定位及自撰白話；不重製現代譯本或XML",
    "support": "三福業：施業、平等業、思惟業；並列位置與巴利眾集經清單相應。",
    "independence": "一般歸法藏部的長阿含與巴利上座部不同傳承；保留譯語差異。",
    "supportedClaimIds": [
      "C00-021-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-DHAMMA-DHP354",
    "meritReading": {
      "sourceBlob": "a61b06cd30215d01037ded7b8480574be58a5ab4",
      "rows": [
        {
          "key": "giving",
          "body": "教法的布施勝過一切布施。",
          "locator": "Dhp 354:1",
          "start": "354:1"
        },
        {
          "key": "taste",
          "body": "教法之味勝過一切味。",
          "locator": "Dhp 354:2",
          "start": "354:2"
        },
        {
          "key": "delight",
          "body": "教法之喜勝過一切喜。",
          "locator": "Dhp 354:3",
          "start": "354:3"
        },
        {
          "key": "patience",
          "body": "指定巴利偈沒有這一項。",
          "locator": "Dhp 354:1–4",
          "start": "354:1"
        },
        {
          "key": "craving",
          "body": "渴愛的止息勝過一切苦。",
          "locator": "Dhp 354:4",
          "start": "354:4"
        }
      ]
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "DHP354",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《法句經》第354偈",
    "locator": "Dhp 354:1–4",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/kn/dhp/dhp334-359_root-pli-ms.json；blob a61b06cd30215d01037ded7b8480574be58a5ab4；2026-12-03指定正文實讀",
    "url": "https://suttacentral.net/dhp334-359/pli/ms",
    "rights": "古代正文定位及自撰白話；不重製現代譯本或XML",
    "support": "法施、法味、法喜與渴愛止息四句；只取偈頌正文。",
    "independence": "與梵文說一切有部系偈頌分列；不以附帶的故事標題作原典。",
    "supportedClaimIds": [
      "C00-022-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E00-DHAMMA-UV2631",
    "meritReading": {
      "editionVersion": "Franz Bernhard 1965 校本；GRETIL 電子版（2020-07-31）；2026-12-03指定正文實讀",
      "rows": [
        {
          "key": "giving",
          "body": "兩讀均以法施與一切布施相比。",
          "locator": "Uv 26.31 兩讀第1項，1734、1736行",
          "start": null
        },
        {
          "key": "taste",
          "body": "指定梵文兩讀沒有法味這一項。",
          "locator": "Uv 26.31 全偈，1734–1737行",
          "start": null
        },
        {
          "key": "delight",
          "body": "兩讀皆以喜法與一切喜好相比，位於第2項。",
          "locator": "Uv 26.31 兩讀第2項，1734、1736行",
          "start": null
        },
        {
          "key": "patience",
          "body": "兩讀均以忍耐之力與一切力量相比，位於第3項。",
          "locator": "Uv 26.31 兩讀第3項，1735、1737行",
          "start": null
        },
        {
          "key": "craving",
          "body": "兩讀均將渴愛止息與一切樂相比；第一讀用止息，第二讀用耗盡。",
          "locator": "Uv 26.31 兩讀第4項，1735、1737行",
          "start": null
        }
      ],
      "note": "梵文位置依 GRETIL Bernhard 校本之電子正文行；兩讀同屬指定校本，不另算兩部派，未親校原寫本。"
    },
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "UV26.31",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "梵文 Udānavarga（一般歸說一切有部系）",
    "language": "梵文",
    "title": "Udānavarga 涅槃品第31偈",
    "locator": "Uv 26.31（兩種讀法；GRETIL 正文第1734–1737行）",
    "version": "Franz Bernhard 1965 校本；GRETIL 電子版（2020-07-31）；2026-12-03指定正文實讀",
    "url": "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_udAnavarga.htm",
    "rights": "GRETIL電子版 CC BY-NC-SA 4.0；只給定位及自撰白話，不重製校本文字。",
    "support": "兩讀均比較法施與喜法、忍耐之力、渴愛止息；末句比較諸樂。",
    "independence": "依學界通常分類為說一切有部系（參 Mark Allon 2021, The Composition and Transmission of Early Buddhist Texts, 第5章）；使用梵文校本而非第二語言翻譯，兩讀不另算兩部派；未直接檢視寫本。",
    "supportedClaimIds": [
      "C00-022-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-01"
    ],
    "id": "E17-SN5611",
    "textKey": "SN56.11",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 56.11 轉法輪經",
    "locator": "SN 56.11:1.1–14.4；4.1–8.3 四諦與三轉；9.1–14.4 結尾",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn56/sn56.11_root-pli-ms.json；blob 08be6e7ef45f2ade92cf1a74383b89d7f7b8500b；2026-12-03 正文實讀",
    "url": "https://suttacentral.net/sn56.11/pli/ms",
    "support": "1.1–1.2 地點五比丘；2.1–4.10 二邊、中道及四諦定義；5.1–8.3 知、應知／斷／證／修與已完成；9.1–10.3 三轉十二行與覺悟；11.1–14.4 憍陳如、諸天及結尾。",
    "independence": "與漢譯雜阿含所保存的說一切有部系不同早期傳承，並非獨立歷史目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "truthReading": {
      "sourceBlob": "08be6e7ef45f2ade92cf1a74383b89d7f7b8500b",
      "key": "pali",
      "stages": [
        {
          "key": "recognize",
          "locator": "SN 56.11:5.1、6.1、7.1、8.1",
          "texts": [
            "這是苦聖諦",
            "這是苦集聖諦",
            "這是苦滅聖諦",
            "這是走向苦滅之道的聖諦"
          ],
          "starts": [
            "5.1",
            "6.1",
            "7.1",
            "8.1"
          ]
        },
        {
          "key": "task",
          "locator": "SN 56.11:5.2、6.2、7.2、8.2",
          "texts": [
            "充分認識苦",
            "斷除苦的集起",
            "親自證知苦的止息",
            "修習走向苦滅的道路"
          ],
          "starts": [
            "5.2",
            "6.2",
            "7.2",
            "8.2"
          ]
        },
        {
          "key": "completed",
          "locator": "SN 56.11:5.3、6.3、7.3、8.3",
          "texts": [
            "苦已充分認識",
            "苦的集起已斷",
            "苦的止息已證知",
            "道路已修習"
          ],
          "starts": [
            "5.3",
            "6.3",
            "7.3",
            "8.3"
          ]
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-01"
    ],
    "id": "E17-SA379",
    "textKey": "SA379",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸說一切有部系）",
    "language": "漢文",
    "title": "《雜阿含經》第379經 轉法輪經",
    "locator": "T02 no.99 103c13–104a29；103c14–104a02 四諦三轉；104a02–29 結尾",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c13",
    "support": "103c14–17 四項；103c17–24 應知、斷、作證、修；103c24–104a02 已知、斷、作證、修；104a02–08 三轉十二行與覺悟；104a09–29 憍陳如與諸天傳唱。",
    "independence": "與巴利上座部為不同早期經藏傳承；部派歸屬依一般學術分類，非兩次獨立事件之證明。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "truthReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "key": "han",
      "stages": [
        {
          "key": "recognize",
          "locator": "T02.103c14–17",
          "texts": [
            "此苦聖諦",
            "此苦集",
            "此苦滅",
            "此苦滅道跡聖諦"
          ],
          "starts": [
            "0103c14",
            "0103c16",
            "0103c16",
            "0103c16"
          ]
        },
        {
          "key": "task",
          "locator": "T02.103c17–24",
          "texts": [
            "苦聖諦知當復知",
            "苦集聖諦已知當斷",
            "苦滅聖諦已知當作證",
            "此苦滅道跡聖諦已知當修"
          ],
          "starts": [
            "0103c17",
            "0103c19",
            "0103c20",
            "0103c22"
          ]
        },
        {
          "key": "completed",
          "locator": "T02.103c24–104a02",
          "texts": [
            "此苦聖諦已知，知已出",
            "此苦集聖諦已知，已斷出",
            "苦滅聖諦已知、已作證出",
            "苦滅道跡聖諦已知、已修出"
          ],
          "starts": [
            "0103c24",
            "0103c26",
            "0103c27",
            "0103c29"
          ]
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C11-002-R9-02"
    ],
    "id": "E17-SN2259",
    "sourceKind": "SUTTA",
    "textKey": "SN22.59",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 22.59 無我相經",
    "locator": "SN 22.59:1.1–12.4；2.1–5.5 控制論證，6.1–10.1 問答與觀察，11.1–12.3 解脫",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn22/sn22.59_root-pli-ms.json；blob b9fa2679d0ff4b0e4bda9595c9b40787453269be；2026-12-03 正文實讀",
    "url": "https://suttacentral.net/sn22.59/pli/ms",
    "support": "色等非我、若是我則不致病苦且可隨意控制；無常苦變易之問答；各類如實觀與厭離、離欲、解脫。部分重複用省略號表示。",
    "independence": "與各漢譯阿含及不同部派廣律分列，不把同巴利律的平行另算傳承。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "anattaReading": {
      "sourceBlob": "b9fa2679d0ff4b0e4bda9595c9b40787453269be",
      "key": "pali",
      "label": "巴利 SN 22.59",
      "loc": "SN 22.59:2.1–12.3",
      "description": "先以病苦與不能隨意控制論述非我；後以無常、苦、變易問答，說不宜認作我、我所或我是此，最後述厭離、離欲、解脫。部分重複段省略。",
      "passages": [
        {
          "key": "control",
          "label": "控制論證",
          "locator": "SN 22.59:2.1–5.5",
          "start": "2.1"
        },
        {
          "key": "question",
          "label": "無常、苦、非我問答",
          "locator": "SN 22.59:6.1–18",
          "start": "6.1"
        },
        {
          "key": "ending",
          "label": "如實觀察與解脫",
          "locator": "SN 22.59:7.1–12.3",
          "start": "7.1"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C11-002-R9-02"
    ],
    "id": "E17-SA34",
    "sourceKind": "SUTTA",
    "textKey": "SA34",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸說一切有部系）",
    "language": "漢文",
    "title": "《雜阿含經》第34經",
    "locator": "T02 no.99 7c13–8a04；7c15–18 得／不得；7c19–27 問答及觀察；7c28–8a04 結尾",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c13",
    "support": "現存開首「不得／得」與巴利等本反向；但後段明列無常、苦、變易、不見我及我所，五受陰如實觀察與解脫。",
    "independence": "一般歸說一切有部系的漢譯阿含見證，不以漢文語言本身證明獨立性。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "anattaReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "key": "sa",
      "label": "雜阿含 34",
      "loc": "T02.7c15–8a04",
      "description": "現存正文：假設色有我寫「亦不得於色欲令如是」，說色無我時寫「亦得於色欲令如是」。兩句與巴利等本表面反向，不能自行交換得、不得。後段仍明記無常、苦、變易及非我、非我所。",
      "passages": [
        {
          "key": "control",
          "label": "得／不得原文",
          "locator": "T02.7c15–18",
          "start": "0007c15"
        },
        {
          "key": "question",
          "label": "無常、苦、非我問答",
          "locator": "T02.7c19–24",
          "start": "0007c19"
        },
        {
          "key": "ending",
          "label": "如實觀察與解脫",
          "locator": "T02.7c24–8a04",
          "start": "0007c24"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C11-002-R9-02"
    ],
    "id": "E17-DG-VIN",
    "sourceKind": "VINAYA",
    "textKey": "T1428-789",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部四分律",
    "language": "漢文",
    "title": "《四分律》鹿野苑教導段",
    "locator": "T22 no.1428 789a12–789b04",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0789a12",
    "support": "五比丘；色無我、不能隨意令色如此，受想行識同；無常苦變易問答及非我等關係、內外時空觀、厭患不著而解脫；結尾六羅漢。",
    "independence": "法藏部廣律；與同題其他經律的祖源及交流不定，不當作獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "anattaReading": {
      "sourceBlob": "35e7b25abd64a1297a720e1cbeb0fedbff51ca89",
      "key": "dg",
      "label": "四分律",
      "loc": "T22.789a12–789b04",
      "description": "假設色是我應能自在；色無我不能隨意令色如此。受想行識亦如是。問答後列非我、非彼、非彼所、非我所，述厭患、不著及解脫。",
      "passages": [
        {
          "key": "control",
          "label": "控制論證",
          "locator": "T22.789a12–17",
          "start": "0789a12"
        },
        {
          "key": "question",
          "label": "無常、苦、非我問答",
          "locator": "T22.789a17–22",
          "start": "0789a17"
        },
        {
          "key": "ending",
          "label": "如實觀察與解脫",
          "locator": "T22.789a23–789b04",
          "start": "0789a23"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C11-002-R9-02"
    ],
    "id": "E17-MAHI-VIN",
    "sourceKind": "VINAYA",
    "textKey": "T1421-105",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部五分律",
    "language": "漢文",
    "title": "《彌沙塞部和醯五分律》鹿野苑教導段",
    "locator": "T22 no.1421 105a15–105a25",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0105a15",
    "support": "五比丘、無常苦非我三問，受想行識亦如是；內外與過未現皆如實見非我，厭離無染而解脫；沒有其他傳本開首控制論證。",
    "independence": "化地部廣律的較短見證，不能用其他本補成原文。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "anattaReading": {
      "sourceBlob": "94567fb3f2cc5f6bfb1c4fb5bb052f568859d714",
      "key": "mahi",
      "label": "五分律",
      "loc": "T22.105a15–25",
      "description": "本段直接問無常、苦、非我，未列開首控制論證；受想行識問答以亦如是省略。列內外、過未現，敘述厭離、無染、解脫。",
      "passages": [
        {
          "key": "question",
          "label": "無常、苦、非我問答",
          "locator": "T22.105a17–20",
          "start": "0105a17"
        },
        {
          "key": "ending",
          "label": "如實觀察與解脫",
          "locator": "T22.105a20–25",
          "start": "0105a20"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；未重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C11-002-R9-02"
    ],
    "id": "E17-MSV-VIN",
    "sourceKind": "VINAYA",
    "textKey": "T1450-128",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部破僧事",
    "language": "漢文",
    "title": "《根本說一切有部毘奈耶破僧事》",
    "locator": "T24 no.1450 128b16–128c12",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T24/T24n1450.xml；blob fa5281cab0dd58357320fd7bd4ff7ad671677c5f；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T24n1450_p0128b16",
    "support": "向四人說法；五蘊無我與疾苦、不能隨意作色，無常苦變壞、四重我關係及時空分類；無可取、無怖畏而證圓寂，四人解脫、世間六阿羅漢。",
    "independence": "根有律傳本，與說一切有部系相關，兩者祖源並非已證獨立；不將五傳本當成五個獨立起源。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "anattaReading": {
      "sourceBlob": "fa5281cab0dd58357320fd7bd4ff7ad671677c5f",
      "key": "msv",
      "label": "根有破僧事",
      "loc": "T24.128b16–128c12",
      "description": "向四人說色無我、疾苦與不能隨意作色；問答列四種我與色的關係，後述如實觀五取蘊、無可取、無怖畏而證圓寂。四人解脫，經文結尾計六阿羅漢。",
      "passages": [
        {
          "key": "control",
          "label": "控制論證",
          "locator": "T24.128b16–20",
          "start": "0128b16"
        },
        {
          "key": "question",
          "label": "無常、苦、非我問答",
          "locator": "T24.128b20–128c01",
          "start": "0128b20"
        },
        {
          "key": "ending",
          "label": "如實觀察與解脫",
          "locator": "T24.128c02–12",
          "start": "0128c02"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或校本文字",
    "supportedClaimIds": [
      "C11-004-R9-01"
    ],
    "id": "E17-SN122",
    "textKey": "SN12.2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 12.2 分別經",
    "locator": "SN12.2:1.1–15.7；2.2–13集起，3.1–14.3支分，15.1–6集起止息",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn12/sn12.2_root-pli-ms.json；blob 22fcfa11b9b556a038c35a3a5063023ed42921db；2026-12-03 正文實讀",
    "url": "https://suttacentral.net/sn12.2/pli/ms",
    "support": "完整列十二支、苦聚集起，逆序逐支定義；末尾無明無餘離貪止息至苦聚止息，部分中間連鎖節略。",
    "independence": "不同於漢譯雜阿含的傳承見證；不以同一巴利其他經增加家族數。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "segmentReadings": [
      {
        "group": "無明",
        "locator": "SN12.2:14.1–3",
        "answer": "不知苦、集、滅、導向苦止息之道。"
      },
      {
        "group": "行",
        "locator": "SN12.2:13.1–4",
        "answer": "身行、語行、心行。"
      },
      {
        "group": "識",
        "locator": "SN12.2:12.1–4",
        "answer": "眼耳鼻舌身意六識。"
      },
      {
        "group": "名色",
        "locator": "SN12.2:11.1–7",
        "answer": "名為受、想、思、觸、作意；色為四大及依四大之色。"
      },
      {
        "group": "六入",
        "locator": "SN12.2:10.1–3",
        "answer": "眼耳鼻舌身意六處。"
      },
      {
        "group": "觸",
        "locator": "SN12.2:9.1–4",
        "answer": "六類觸。"
      },
      {
        "group": "受",
        "locator": "SN12.2:8.1–4",
        "answer": "六種由眼等觸而生的受。"
      },
      {
        "group": "愛",
        "locator": "SN12.2:7.1–4",
        "answer": "色聲香味觸法六類愛。"
      },
      {
        "group": "取",
        "locator": "SN12.2:6.1–4",
        "answer": "欲、見、戒禁、自我論等四取。"
      },
      {
        "group": "有",
        "locator": "SN12.2:5.1–4",
        "answer": "欲有、色有、無色有。"
      },
      {
        "group": "生",
        "locator": "SN12.2:4.1–3",
        "answer": "眾生出生、諸蘊顯現、取得諸處。"
      },
      {
        "group": "老死",
        "locator": "SN12.2:3.1–7",
        "answer": "衰老、諸根衰退、死亡及諸蘊破壞等。"
      }
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或校本文字",
    "supportedClaimIds": [
      "C11-004-R9-01"
    ],
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸說一切有部系）",
    "language": "漢文",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "independence": "同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。",
    "id": "E17-SA298",
    "textKey": "SA298",
    "title": "《雜阿含經》第298經",
    "locator": "T02 no.99 85a11–85b20；85a14–16法說，85a17–85b19義說",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085a11",
    "support": "此有故彼有、此起故彼起，緣無明行乃至苦聚集；依無明至老死順序逐支義說，名、受、愛的分類有異。本經未另列止息式。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "segmentReadings": [
      {
        "group": "無明",
        "locator": "T02.85a17–25",
        "answer": "另列不知前後際、內外、業報、佛法僧、善惡、緣起及六觸入處等。"
      },
      {
        "group": "行",
        "locator": "T02.85a25–26",
        "answer": "身行、口行、意行。"
      },
      {
        "group": "識",
        "locator": "T02.85a26–28",
        "answer": "六識身。"
      },
      {
        "group": "名色",
        "locator": "T02.85a28–85b02",
        "answer": "名為受、想、行、識四無色陰；色為四大及四大所造色。"
      },
      {
        "group": "六入",
        "locator": "T02.85b02–04",
        "answer": "六內入處。"
      },
      {
        "group": "觸",
        "locator": "T02.85b04–06",
        "answer": "六觸身。"
      },
      {
        "group": "受",
        "locator": "T02.85b06–07",
        "answer": "苦、樂、不苦不樂三受。"
      },
      {
        "group": "愛",
        "locator": "T02.85b07–08",
        "answer": "欲愛、色愛、無色愛。"
      },
      {
        "group": "取",
        "locator": "T02.85b08–09",
        "answer": "欲取、見取、戒取、我取。"
      },
      {
        "group": "有",
        "locator": "T02.85b09–10",
        "answer": "欲有、色有、無色有。"
      },
      {
        "group": "生",
        "locator": "T02.85b10–13",
        "answer": "出生，得陰、界、入處與命根。"
      },
      {
        "group": "老死",
        "locator": "T02.85b13–19",
        "answer": "衰老形貌、行動困難、身壞、壽盡、命滅、捨陰等。"
      }
    ]
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或校本文字",
    "supportedClaimIds": [
      "C11-004-R9-01"
    ],
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸說一切有部系）",
    "language": "漢文",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "independence": "同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。",
    "id": "E33-SA296",
    "textKey": "SA296",
    "title": "《雜阿含經》第296經",
    "locator": "T02 no.99 84b12–84c10；84b14–26因緣法及緣生法",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0084b12",
    "support": "列完整十二支及老病死憂悲惱苦；如來覺知、演說，非由如來是否出世決定。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或校本文字",
    "supportedClaimIds": [
      "C11-004-R9-01"
    ],
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸說一切有部系）",
    "language": "漢文",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 指定正文實讀",
    "independence": "同一漢譯雜阿含三經只算一傳承；與巴利有共同祖源及交流的可能，非獨立目擊。",
    "id": "E33-SA299",
    "textKey": "SA299",
    "title": "《雜阿含經》第299經",
    "locator": "T02 no.99 85b21–85c02；85b23–29問答及集起止息",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085b21",
    "support": "比丘問緣起是否佛或他人所作，答非二者所作；無明行乃至苦聚集、無明滅故行滅乃至苦聚滅。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰摘要，不重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-03"
    ],
    "id": "E17-SN458",
    "textKey": "SN45.8",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 45.8 分別經",
    "locator": "SN45.8:1.1–10.7；3–10 八支分別",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn45/sn45.8_root-pli-ms.json；blob f114637d34c6054d03c83481be56cb03593be8d5；2026-12-03 正文實讀",
    "url": "https://suttacentral.net/sn45.8/pli/ms",
    "support": "正見四諦之知；正志離欲、不瞋、不害；四語、三業、正命、四精進、四念住、四禪。",
    "independence": "與漢譯阿含不同傳承；同一巴利其他經不增加家族數。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "pathReading": {
      "sourceBlob": "f114637d34c6054d03c83481be56cb03593be8d5",
      "segments": [
        {
          "key": "view",
          "locator": "SN45.8:3.1–3.3",
          "answer": "四諦之知：知道苦、苦的集起、止息及導向止息的道路。"
        },
        {
          "key": "intention",
          "locator": "SN45.8:4.1–4.3",
          "answer": "離欲、不瞋、不害。"
        },
        {
          "key": "speech",
          "locator": "SN45.8:5.1–5.3",
          "answer": "遠離妄語、離間語、粗惡語及無益言語。"
        },
        {
          "key": "action",
          "locator": "SN45.8:6.1–6.3",
          "answer": "遠離殺生、不與取、非梵行（比丘修行語境）。"
        },
        {
          "key": "livelihood",
          "locator": "SN45.8:7.1–7.3",
          "answer": "捨離邪命，以正命維持生活。"
        },
        {
          "key": "effort",
          "locator": "SN45.8:8.1–8.6",
          "answer": "防止未生不善、斷除已生不善、發展未生善法、維持並增長已生善法；部分語句節略。"
        },
        {
          "key": "mindfulness",
          "locator": "SN45.8:9.1–9.6",
          "answer": "身、受、心、法觀，各以熱誠、正知、念，去除世間的貪憂。"
        },
        {
          "key": "concentration",
          "locator": "SN45.8:10.1–10.6",
          "answer": "逐一列出初禪至第四禪的公式。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰摘要，不重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-03"
    ],
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "漢譯阿含（保守合計有部系）",
    "language": "漢文",
    "independence": "漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 正文實讀",
    "id": "E17-SA783",
    "pathFramework": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "locator": "T02.202c12–29",
      "text": "《雜阿含》783 的主要問答列八支及斷貪瞋癡的目的，末尾另列調伏等同型經，未逐支定義。"
    },
    "textKey": "SA783",
    "title": "《雜阿含經》第783經",
    "locator": "T02 no.99 202c12–29",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0202c12",
    "support": "阿難回答梵志出家的目的在斷貪瞋癡，列出八支，未逐項定義。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰摘要，不重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-03"
    ],
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "漢譯阿含（保守合計有部系）",
    "language": "漢文",
    "independence": "漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-03 正文實讀",
    "id": "E17-SA784",
    "textKey": "SA784",
    "title": "《雜阿含經》第784經",
    "locator": "T02 no.99 203a01–18",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a01",
    "support": "正邪八支對照，正見另含施與業報；正志、四語、三業及合法資具、精勤、念與心定。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "pathReading": {
      "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
      "segments": [
        {
          "key": "view",
          "locator": "T02.203a04–09",
          "answer": "正見段列布施、善惡行及其果報、此世彼世、父母等；這是經典記載，不是科學證實。"
        },
        {
          "key": "intention",
          "locator": "T02.203a09–10",
          "answer": "出要（離欲）、無恚、不害。"
        },
        {
          "key": "speech",
          "locator": "T02.203a10–11",
          "answer": "遠離妄語、兩舌、惡口、綺語。"
        },
        {
          "key": "action",
          "locator": "T02.203a11–12",
          "answer": "離殺、盜、婬；本傳本用「婬」。"
        },
        {
          "key": "livelihood",
          "locator": "T02.203a12–13",
          "answer": "如法求取衣服、飲食、臥具、湯藥。"
        },
        {
          "key": "effort",
          "locator": "T02.203a13–15",
          "answer": "概括欲、精進、方便、出離與勤勉不退。"
        },
        {
          "key": "mindfulness",
          "locator": "T02.203a15–16",
          "answer": "隨順的念、不妄與不虛之念。"
        },
        {
          "key": "concentration",
          "locator": "T02.203a16–17",
          "answer": "心不亂、堅固、攝持、寂止、三昧、一心。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰摘要，不重製現代譯文",
    "supportedClaimIds": [
      "C11-002-R9-03"
    ],
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "漢譯阿含（保守合計有部系）",
    "language": "漢文",
    "independence": "漢譯阿含間保守合計一個傳承家族；與巴利有共同祖源及交流可能，不當成獨立目擊。",
    "id": "E17-MA189",
    "textKey": "MA189",
    "title": "《中阿含經》第189經 聖道經",
    "locator": "T01 no.26 735c01–736b24；735c15–29 正見，736a01–b17 支分，736b18–24 八／十支",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0735c01",
    "support": "七支資助正定，正邪支分與方便、念的配合；四精進、身受心法觀、第四禪；學人八支、無學十支。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "pathReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "segments": [
        {
          "key": "view",
          "locator": "T01.735c13–27",
          "answer": "辨別邪見與正見，正見段列布施、善惡業及其果報、此世彼世、父母等；這是經典記載，不是科學證實。"
        },
        {
          "key": "intention",
          "locator": "T01.735c28–736a07",
          "answer": "無欲念、無恚念、無害念。"
        },
        {
          "key": "speech",
          "locator": "T01.736a07–15",
          "answer": "遠離妄言、兩舌、麤言、綺語。"
        },
        {
          "key": "action",
          "locator": "T01.736a15–24",
          "answer": "離殺、不與取、邪婬；本傳本用「邪婬」，須保留各本戒行語境差異。"
        },
        {
          "key": "livelihood",
          "locator": "T01.736a24–736b08",
          "answer": "不以邪命生活，如法求衣被、飲食、床榻、湯藥等資具。"
        },
        {
          "key": "effort",
          "locator": "T01.736b08–14",
          "answer": "先斷已生惡，再防未生惡，然後發展未生善及維持、增長已生善。"
        },
        {
          "key": "mindfulness",
          "locator": "T01.736b14–16",
          "answer": "略列觀內身如身，觀至覺、心、法如法；不補寫省略的細節。"
        },
        {
          "key": "concentration",
          "locator": "T01.736b16–17",
          "answer": "略說離欲及惡不善法，至得第四禪；不補寫此段未列的中間公式。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "independence": "與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。",
    "id": "E17-MN10",
    "textKey": "MN10",
    "title": "《中部》MN 10 念住經",
    "locator": "MN10:1.1–47.5；3.2–5 四念住；4–31 身；32–33 受；34–35 心；36–45 法；46–47 結語",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/mn/mn10_root-pli-ms.json；blob 3bade84539810d63dc717174134340d780e818fe；2026-12-03 正文實讀",
    "url": "https://suttacentral.net/mn10/pli/ms",
    "support": "四念住、身體活動及構成、受與心狀態、法觀五蓋、六處、七覺支等；譬喻穀物袋與解脫結語。",
    "supportedClaimIds": [
      "C11-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "mindfulnessReading": {
      "sourceBlob": "3bade84539810d63dc717174134340d780e818fe",
      "label": "巴利 MN10",
      "segments": [
        {
          "key": "body",
          "locator": "MN10:4–31",
          "start": "4.1",
          "body": "先呼吸，後姿勢、正知日常活動；觀身體不淨構成，如兩端開口的袋子盛多種穀物；四界與墓地身體變化。"
        },
        {
          "key": "feeling",
          "locator": "MN10:32–33",
          "start": "32.1",
          "body": "三種受各分 sāmisa／nirāmisa（有物質依繫／離物質依繫），不與漢譯分類直接等同。"
        },
        {
          "key": "mind",
          "locator": "MN10:34–35",
          "start": "34.1",
          "body": "有貪無貪、有瞋無瞋、有癡無癡，另有收縮散亂、廣大不廣大、有上無上、定不定、解脫不解脫。"
        },
        {
          "key": "dhamma",
          "locator": "MN10:36–45",
          "start": "36.1",
          "body": "依序五蓋、五取蘊、六內外處及結、七覺支、四諦；反覆記內外、生滅觀察。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（一般歸說一切有部系）",
    "language": "漢文",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定正文",
    "independence": "不同於巴利的早期中阿含系傳本；祖源與交流路徑不定，不以語言或現存譯本數證明歷史事件。",
    "id": "E17-MA98",
    "textKey": "MA98",
    "title": "《中阿含經》第98經〈念處經〉",
    "locator": "T01 no.26 582b07–584b28；582b18–583c23 身；583c24–584a05 覺；584a06–14 心；584a14–584b15 法；584b16–28 結尾",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582b07",
    "support": "四念處、身觀多個練習與種子容器譬喻，苦樂等覺、心狀態、六處、五蓋及七覺支、修習結果。",
    "supportedClaimIds": [
      "C11-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "mindfulnessReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "label": "漢譯 中阿含98",
      "segments": [
        {
          "key": "body",
          "locator": "MA98 T01.582b20–583c23",
          "start": "582b20",
          "body": "先姿勢、日常活動，另列善念對治、心治心、呼吸、四譬喻等；器中種子譬喻身體構成；地水火風空識六界及身後變化。"
        },
        {
          "key": "feeling",
          "locator": "MA98 T01.583c24–584a05",
          "start": "583c24",
          "body": "三種覺之外，另列身、心、食、無食、欲、無欲等分類，並非與巴利逐項相同。"
        },
        {
          "key": "mind",
          "locator": "MA98 T01.584a06–14",
          "start": "584a06",
          "body": "有欲無欲、有恚無恚、有癡無癡，另列有穢無穢、合散、高下、大小、修不修、定不定、解脫不解脫等。"
        },
        {
          "key": "dhamma",
          "locator": "MA98 T01.584a14–584b15",
          "start": "584a14",
          "body": "先六處與結，再五蓋、七覺支；記覺支生起、不忘、不退及修習增長。此段未另列五取蘊與四諦。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "independence": "與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。",
    "id": "E17-MN39-JHANA",
    "textKey": "MN39",
    "title": "《中部》MN 39 大馬邑經",
    "locator": "MN39:15.1–18.4",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/mn/mn39_root-pli-ms.json；blob 94eb63725f8f73f2d2fdcbf09e80edfbc93bac2d；2026-12-03 實讀指定段落",
    "url": "https://suttacentral.net/mn39/pli/ms",
    "support": "四禪公式與澡豆、池泉、蓮花、白布譬喻逐一並列。",
    "supportedClaimIds": [
      "C11-003-R9-02"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "jhanaReading": {
      "sourceBlob": "94eb63725f8f73f2d2fdcbf09e80edfbc93bac2d",
      "label": "巴利 MN39",
      "segments": [
        {
          "key": "bath",
          "locator": "MN39:15.1–5",
          "start": "15.1",
          "body": "初禪離欲與不善、有尋伺、離生喜樂；浴粉團由水浸潤至內外，並且不滴水。"
        },
        {
          "key": "spring",
          "locator": "MN39:16.1–4",
          "start": "16.1",
          "body": "第二禪尋伺止息、心統一，定生喜樂；水池無四方入水，亦無時雨，泉水自池底湧出。"
        },
        {
          "key": "lotus",
          "locator": "MN39:17.1–4",
          "start": "17.1",
          "body": "第三禪離喜、住捨、念與正知，身受樂；水生蓮花在水中，自根至頂皆浸潤。"
        },
        {
          "key": "cloth",
          "locator": "MN39:18.1–4",
          "start": "18.1",
          "body": "第四禪離苦樂、先前憂喜止息，不苦不樂、捨念清淨；清淨明亮的心遍滿身，如白布連頭覆身。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（一般歸說一切有部系）",
    "language": "漢文",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0026.xml；blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定正文",
    "independence": "不同於巴利的早期中阿含系傳本；祖源與交流路徑不定，不以語言或現存譯本數證明歷史事件。",
    "id": "E17-MA98-JHANA",
    "textKey": "MA98",
    "title": "《中阿含經》第98經〈念處經〉四譬喻",
    "locator": "T01 no.26 582c20–583a21",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0582c20",
    "support": "身觀中的離生喜樂、定生喜樂、無喜生樂與清淨心；四譬喻皆描述遍滿。",
    "supportedClaimIds": [
      "C11-003-R9-02"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "jhanaReading": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "label": "漢譯 中阿含98",
      "segments": [
        {
          "key": "bath",
          "locator": "MA98 T01.582c20–26",
          "start": "582c20",
          "body": "在身念處中敘述離生喜樂遍滿身體，浴師以器盛澡豆，加水浸潤。此段未重列初禪全公式。"
        },
        {
          "key": "spring",
          "locator": "MA98 T01.582c27–583a06",
          "start": "582c27",
          "body": "定生喜樂遍滿身體；山泉不受四方水流入，水自底部湧出。此段未重列第二禪全公式。"
        },
        {
          "key": "lotus",
          "locator": "MA98 T01.583a07–14",
          "start": "583a07",
          "body": "無喜生樂遍滿身體；不同顏色的蓮花在水中，自根莖至花葉皆受水浸潤。"
        },
        {
          "key": "cloth",
          "locator": "MA98 T01.583a15–21",
          "start": "583a15",
          "body": "清淨心意解遍滿身體，如七肘或八肘衣從頭到足覆身。此處不明記衣物白色。"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "independence": "與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。",
    "id": "E17-DN33-JHANA",
    "textKey": "DN33",
    "title": "《長部》DN 33 眾集經",
    "locator": "DN33:1.11.19–23",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/dn/dn33_root-pli-ms.json；blob f89d130e88f7be1d12042272005620d4f44722d8；2026-12-03 指定段落實讀",
    "url": "https://suttacentral.net/dn33/pli/ms",
    "support": "直接列舉四禪及四個公式，不含四譬喻。",
    "supportedClaimIds": [
      "C11-003-R9-02"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "id": "E17-DA9-JHANA",
    "textKey": "DA9",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "漢譯長阿含（一般歸法藏部系）",
    "language": "漢文",
    "title": "《長阿含經》第9經〈眾集經〉",
    "locator": "T01 no.1 50c18–23",
    "version": "CBETA xml-p5 固定8ebac86d00719479db5777dc6cd77ba111c3067a；T/T01/T01n0001.xml；blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0050c18",
    "support": "直接列四禪：覺觀、離生喜樂，定生喜樂，離喜捨念進，離苦樂與捨念清淨。",
    "independence": "長阿含系不同於巴利和漢譯中阿含系；部派歸屬依通行研究，祖源及交流不定。",
    "supportedClaimIds": [
      "C11-003-R9-02"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；未重製現代譯文或校本文字",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "independence": "與漢譯阿含系見證對讀；同一巴利經藏各經不另計傳承家族，並非獨立目擊者。",
    "id": "E17-SN458-JHANA",
    "textKey": "SN45.8",
    "title": "《相應部》SN 45.8 分別經",
    "locator": "SN45.8:10.1–6",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn45/sn45.8_root-pli-ms.json；blob f114637d34c6054d03c83481be56cb03593be8d5；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/sn45.8/pli/ms",
    "support": "正定定義明列四禪，與DN33公式相應。",
    "supportedClaimIds": [
      "C11-003-R9-02"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc57",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提57（Apavāraṇāsikkhāpada）",
    "locator": "1.1–1.15.1；2.1.5–7；2.2.1–7",
    "version": "SuttaCentral bilara-data published root/pli/ms/vinaya/pli-tv-bi-vb/pli-tv-bi-vb-pc/pli-tv-bi-vb-pc57_root-pli-ms.json；blob 2682ae8655317e4ffafded320e883fe1784d1202；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc57/pli/ms",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "1.15.1 明列安居後向二部僧，以所見、所聞、所疑三種情形自恣；2.1.7 放棄責任為波逸提；2.2 列危難、尋求未得、有病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-invitation",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 765c14–766b09",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765c14",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "安居後向比丘僧說三事自恣；因全員到場鬧亂而差代表白二羯磨、差二三尼同行，代表請出於憐愍指出過失；若見罪依法懺悔。另列十四／十五日、遣信、交通或危難例外。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-invitation",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 89b10–19",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089b10",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "敘事回指八敬法；安居竟不從比丘僧請見聞疑罪為波逸提；僧不和集或八難時不犯。本段未列四分律的代表及遣信程序。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-invitation",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第150事",
    "locator": "T23 no.1435 339b22–339c08",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b22",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "助調達比丘尼未在二部僧中求三事自恣；戒條及罪相明列二部僧、見聞疑與波夜提。本段沒有列出巴利的完整不犯清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-invitation",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第八敬法指定段",
    "locator": "T22 no.1425 476a12–476b11",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0476a12",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "安居竟二眾中受自恣；尼眾差一尼代表、依在場眾數分列作法，三說請告見聞疑、依法除過；指定段說十六日不往而十七日往為越敬法，不是獨立波逸提戒全文。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E50-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-invitation",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第129學處",
    "locator": "T23 no.1443 1009a15–29",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a15",
    "rights": "古代律文定位及自撰中文摘要，不重製現代譯文或XML全文",
    "support": "吐羅難陀以在原處作法及自稱熟悉三藏作答，其他尼眾援引既有規範；學處明列安居後二部眾見聞疑三事作隨意（自恣）、不作為波逸底迦；釋罪相餘說如前，未完整追核。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-015-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E64-MN73",
    "segmentReadings": [
      {
        "group": "monks",
        "locator": "MN73:7.2–7.3",
        "answer": "不是只有一百至五百人，而有更多比丘於現法漏盡、心解脫與慧解脫。"
      },
      {
        "group": "nuns",
        "locator": "MN73:8.2–8.3",
        "answer": "不只一百至五百，而有更多比丘尼在現法自證無漏心解脫、慧解脫。"
      },
      {
        "group": "laymen-celibate",
        "locator": "MN73:9.2–9.3",
        "answer": "眾多白衣修梵行的男弟子斷五下分結，於所生處般涅槃、不再返回。"
      },
      {
        "group": "laymen-house",
        "locator": "MN73:10.2–10.3",
        "answer": "有眾多遵從教誡的在家男弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。"
      },
      {
        "group": "laywomen-celibate",
        "locator": "MN73:11.2–11.3",
        "answer": "眾多白衣修梵行的女弟子斷五下分結，於所生處般涅槃、不再返回。"
      },
      {
        "group": "laywomen-house",
        "locator": "MN73:12.2–12.3",
        "answer": "有眾多遵從教誡的在家女弟子越疑、無所猶豫，於導師教法不依賴他人；此段未指定某一果位。"
      }
    ],
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "MN73",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》第73經 Mahāvacchasutta（大婆蹉經）",
    "locator": "MN73:1.1–18.2；19.1–28.10",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn73_root-pli-ms.json；Git blob fba000ab7c1aa7942321c7e3da64034603b3c3ec，2026-12-03 全篇正文實讀",
    "url": "https://suttacentral.net/mn73/pli/ms",
    "rights": "古代經文定位及自撰中文摘要；不重製現代譯文",
    "support": "3–6：善不善、貪瞋癡、十業與漏盡。7–12：六次問答；8.2–3 明說眾多比丘尼於現法漏盡心解脫慧解脫。13–14：各群體成就使梵行具足，恆河趨海喻。15–18：求出家、四個月及因人而異、半月後求法與止觀。19–28：神通等教說、婆蹉證得阿羅漢及轉達，屬經典敘事。",
    "independence": "與一般歸屬說一切有部的漢譯雜阿含分列；兩本共同性不是獨立目擊證明。",
    "supportedClaimIds": [
      "C20-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E64-SA964",
    "segmentReadings": [
      {
        "group": "monks",
        "locator": "SA964 T02.246c08–12",
        "answer": "不只一、二、三，乃至五百；有眾多比丘漏盡、不受後有。"
      },
      {
        "group": "nuns",
        "locator": "SA964 T02.246c12–16",
        "answer": "不只一、二、三，乃至五百；有眾多比丘尼於此法、律漏盡，不受後有。"
      },
      {
        "group": "laymen-celibate",
        "locator": "SA964 T02.246c16–20",
        "answer": "眾多修梵行的優婆塞斷五下分結，成阿那含，不復還生此。"
      },
      {
        "group": "laywomen-celibate",
        "locator": "SA964 T02.246c21–25",
        "answer": "眾多修梵行的優婆夷斷五下分結，成阿那含，不復還生此。"
      },
      {
        "group": "laymen-house",
        "locator": "SA964 T02.246c26–247a02",
        "answer": "眾多有妻子及生活享受的優婆塞斷三結、貪瞋癡薄，得斯陀含（一來）；不能當作全部男性的上限。"
      },
      {
        "group": "laywomen-house",
        "locator": "SA964 T02.247a02–08",
        "answer": "眾多有家庭生活及欲樂的優婆夷斷三結，得須陀洹（入流）；不能當作女性能力的上限。"
      }
    ],
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA964",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（一般歸屬說一切有部）",
    "language": "漢文",
    "title": "《雜阿含經》第964經（婆蹉出家）",
    "locator": "T02 no.99 246b12–247c13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T02/T02n0099.xml；Git blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f，2026-12-03 全篇正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0246b12",
    "rights": "古代經文定位及自撰中文摘要；不重製 XML 或現代譯文",
    "support": "246b12–c08：婆蹉求法、調伏貪恚癡、十善不善與漏盡。246c08–247a08：六群體；246c12–16 比丘尼眾多漏盡。247a09–19：各群體成就與雨水譬喻。247a19–247b17：出家、四月通則、半月後求法、止觀。247b18–c13：禪修與神通等教說、婆蹉獨處精進及轉達。",
    "independence": "按一般部派歸屬與巴利上座部區分，不以翻譯語言本身當作獨立性證明。",
    "supportedClaimIds": [
      "C20-003-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc56",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提56",
    "locator": "1.1–1.16.1；2.1.5–8；2.2.1–5",
    "version": "SuttaCentral bilara-data published；blob 661bf452c2fb0295cf041ef3b92d823b582a992c；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc56/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "尼眾在村落安居，返舍衛城後被問教誡是否順利；回答當地沒有比丘。1.16.1 禁無比丘處安居；2.1.5–6 解釋為不能前往教誡或共住。備辦住處為突吉羅，天明時為波逸提；2.2 列安居中比丘離去、還俗、死亡、轉方，及危難等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-retreat",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 766b10–766c02",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0766b10",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "舍衛城的尼眾被指出無受教授處、有疑無可諮問；無比丘處夏安居為波逸提。列依比丘僧安居、比丘命過、遠行、休道、遭賊或獸、水漂等不犯情形。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-retreat",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 89a20–89b03",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0089a20",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "尼眾有度人、受戒、作衣與戒律疑問無人可問，另受輕侮。故事回指八敬法；不依比丘眾安居為波逸提，雖依而無教誡為突吉羅。比丘眾移去、死亡、罷道、被強力所制或有病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-retreat",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第149事",
    "locator": "T23 no.1435 339b07–21",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339b07",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "比丘尼修闍多因舊識鬱多羅而離有比丘住處安居；佛問是否實作，制離有比丘住處安居為波夜提，並說隨離隨得波夜提。本段未明列巴利完整不犯清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-retreat",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第七敬法指定段",
    "locator": "T22 no.1425 475c26–476a12",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475c26",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "親里邀尼安居，先請比丘或自行請比丘並安排供給；安居中比丘死、罷道或離去時，三由延內有僧伽藍可通結界、半月問布薩；道路賊難等則另安排自恣及請比丘來。無比丘而開始安居稱越敬法；本段不是獨立波逸提條。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E49-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-retreat",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第128學處",
    "locator": "T23 no.1443 1009a01–14",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1009a01",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "長者邀請尼眾安居，其他尼眾提醒不可在無苾芻處安居；吐羅難陀以自己熟悉三藏回應。制無苾芻處安居為波逸底迦，定義為三月夏安居；釋罪相回指前文，本次未完整追讀。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-014-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-PALI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc59",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提59",
    "locator": "1.1–1.11.1；2.1–2.14",
    "version": "SuttaCentral bilara-data published；blob 54d70538771dfaa933a3c72dd73128661f894b35；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc59/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "1.2 尼眾不問布薩、不求教誡；1.11.1 每半月須向比丘僧詢問布薩及前往教誡。2.4 十四或十五日；2.7 放棄義務時為波逸提，2.9–14 列危難、尋不到同行尼、病等不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-admonition",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼戒指定段",
    "locator": "T22 no.1428 765a01–10、765a11–c13",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0765a01",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "先述不往受教授，另列半月不求教授；一切尼眾同往造成鬧亂，改差一位代表，白二羯磨，護行可另差二三人。另記託付、次日問、期往迎接、遣信，以及水陸道斷等例外；受教授條與求教授條的例外不可混用。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-admonition",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》比丘尼戒指定段",
    "locator": "T22 no.1421 90a21–90b01",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0090a21",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "半月布薩不乞教誡師，無人教誡而不能學戒。制半月不乞教誡師為波逸提；式叉摩那、沙彌尼另有突吉羅規定；請不得或病不犯。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-admonition",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第151、152事",
    "locator": "T23 no.1435 339c09–22、339c23–340a07",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0339c09",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "助調達尼眾不往求教誡，第151事制半月不求教誡為波夜提；第152事另制無病不往受教誡為波夜提，若病不犯。不可把第152事病例外直接移入第151事。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-admonition",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》第六敬法指定段",
    "locator": "T22 no.1425 475a13–475b11、475c13–26",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0475a13",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "半月布薩日可由一切尼僧或遣使問布薩、請教誡；若無教誡人則告謹慎莫放逸。另列教誡人十二資格及羯磨；教誡內容在此段釋為九部修多羅與波羅提木叉，不引入後世論書。所讀為敬法程序，未核獨立罪條。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E51-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-admonition",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》第126、127學處",
    "locator": "T23 no.1443 1008c04–16、1008c17–29",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1008c04",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "吐羅難陀自認閑三藏，拒絕求教授。第126學處制半月求教授，解為每月黑白十五日；第127學處另制無苾芻處作長淨，解為說戒經。兩條釋罪回指前文，未核全部上下文。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-016-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-PALI",
    "additionalReadingUrls": [{"url":"https://suttacentral.net/pli-tv-bi-vb-pc64/pli/ms","locator":"Pc64:1.1–1.36.1、2.5–2.27","role":"SAME_TRANSMISSION_ADDITIONAL_RULE","qualification":"Second rule already checked and recorded in witness version and support; not an independent witness."}],
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "Pc63+Pc64",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《巴利律》比丘尼波逸提63、64",
    "locator": "Pc63:1.1–1.41.1、2.1.5–2.3.4；Pc64:1.1–1.36.1、2.5–2.27",
    "version": "SuttaCentral bilara-data published；Pc63 blob dd610d9548f098b6467e183751e19df300066dba；Pc64 blob caf5358c85acb8b007f474320062adf67ed43883；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-bi-vb-pc63/pli/ms",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "先請二年六法學戒；不殺、不與取、非梵行、不妄語、不飲酒、不非時食。Pc63制未學滿授具；Pc64制學滿未得僧團另行許可而授具。兩條均區分準備作法、羯磨完畢與授戒者罪責，不由罪責直接推定授具效力。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-DHARM",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1428-training",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》比丘尼學戒指定段",
    "locator": "T22 no.1428 756b23–756c24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1428.xml；blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0756b23",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "十八歲童女二年學戒、六法後滿二十授具；未與六法便授具，尼和尚波逸提。釋相分重大違犯滅擯與缺戒更受，並按作法階段區分罪相；不能移植巴利用詞。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-MAHI",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1421-training",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部",
    "language": "漢文",
    "title": "《五分律》學戒及受具指定段",
    "locator": "T22 no.1421 91b13–23、91c19–27、92a06–23",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1421.xml；blob 94567fb3f2cc5f6bfb1c4fb5bb052f568859d714；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0091b13",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "滿十八童女請二年學戒，僧團應籌量可否並作羯磨。未滿二年、已滿二年卻無僧羯磨、已滿年數但未學戒而授具，各列波逸提；另有無難而延拒學滿者的戒條。本批未重讀釋罪回指。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-SARVA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1435-training",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》比丘尼第111、112、121、122事",
    "locator": "T23 no.1435 327c16–328a09、329b25–329c22",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1435.xml；blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0327c16",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "二歲學六法與作屬和尚尼羯磨分列；第121事六法涉及共四波羅夷、身觸及八事示貪著相，並非巴利的六項清單。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-MAHA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1425-training",
    "transmissionKey": "mahasamghika",
    "transmissionLabel": "大眾部",
    "language": "漢文",
    "title": "《摩訶僧祇律》學戒及求聽指定段",
    "locator": "T22 no.1425 535a07–535b24",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T22/T22n1425.xml；blob 88041d071b2c60e6705815f8dbed9b28a0c6728e；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1425_p0535a07",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "未授學戒與未滿學而授具分列波夜提；十法、眾、白、羯磨須成就，二歲隨順學十八事。另述違犯重受、破五戒從犯日重新學起及學滿求聽羯磨。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E52-MULA",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "textKey": "T1443-training",
    "transmissionKey": "mulasarvastivada",
    "transmissionLabel": "根本說一切有部",
    "language": "漢文",
    "title": "《根本說一切有部苾芻尼毘奈耶》學處指定段",
    "locator": "T23 no.1443 1005a03–21、1006c12–20、1007b01–25",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T23/T23n1443.xml；blob 3619c57ccd71986c5f1e1355d6cf95229df356a4；2026-12-03 指定正文實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1443_p1005a03",
    "rights": "古代律文定位與自撰中文摘要；不重製現代譯文或 XML 全文",
    "support": "六法包括獨行、渡河、身觸、同宿、媒嫁、覆尼重罪的限制；六隨法另列金銀、剃毛、掘地、草木、未受食及曾觸食。未二年學滿授近圓、學滿不授近圓另立學處；釋罪回指待查。",
    "independence": "按不同古代律藏傳承分列；共同祖源及相互依存仍待研究，不視為獨立歷史目擊。",
    "supportedClaimIds": [
      "C11-017-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-DN31",
    "textKey": "DN31",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《長部》DN 31 Siṅgālasutta",
    "locator": "DN 31:1.1–35.6（全篇；27.1–34.34 六方及偈）",
    "version": "SuttaCentral bilara-data published，root/pli/ms/sutta/dn/dn31_root-pli-ms.json；blob e3d6db7e3cc6279394cbd4a058b997019b636278；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/dn31/pli/ms",
    "support": "父臨終囑咐、清晨禮六方與佛陀問答；東父母、南師長、西妻兒、北親友、下奴僕及工作者、上沙門婆羅門；六對關係的雙向條目。",
    "independence": "與法藏部長阿含及說一切有部系中阿含分列，不將巴利同傳承平行重算。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "sixDirections": {
      "sourceBlob": "e3d6db7e3cc6279394cbd4a058b997019b636278",
      "rows": [
        {
          "key": "parent",
          "direction": "東方",
          "locator": "DN31:28.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#28.1",
          "texts": [
            "養育過我的父母，我也養育他們；為他們辦事、維持家族、承接家業、父母亡故後為其布施。",
            "阻止惡行、導向善行、教授技藝、安排適當婚姻、適時交付財產。"
          ]
        },
        {
          "key": "teacher",
          "direction": "南方",
          "locator": "DN31:29.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#29.1",
          "texts": [
            "起身、侍候、願聞教導、服務、認真接受技藝。",
            "良好訓練、使其掌握所學、教授全部技藝、引介親友、各方保護。"
          ]
        },
        {
          "key": "spouse",
          "direction": "西方",
          "locator": "DN31:30.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#30.1",
          "texts": [
            "尊重、不輕慢、不背叛、交付家務權限、給予飾物。",
            "妥善安排工作、善待家人僕役、忠貞、保護財物、勤於事務。"
          ]
        },
        {
          "key": "friend",
          "direction": "北方",
          "locator": "DN31:31.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#31.1",
          "texts": [
            "布施、友善言語、做有益的事、平等相待、不欺騙。",
            "護放逸者及其財物、為恐懼者依靠、患難不離、尊重其後代。"
          ]
        },
        {
          "key": "worker",
          "direction": "下方",
          "locator": "DN31:32.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#32.1",
          "texts": [
            "按能力安排工作、供食與報酬、照顧患病者、分享美食、適時休息。",
            "早起晚睡、只取所給、做好工作、傳揚主人名聲。"
          ]
        },
        {
          "key": "practitioner",
          "direction": "上方",
          "locator": "DN31:33.1–6",
          "url": "https://suttacentral.net/dn31/pli/ms#33.1",
          "texts": [
            "以慈心行身業、語業、意業；開門接待、給予物資。",
            "阻止惡行、導向善行、善心憐念、教未聞、釐清已聞、指示生天之道。"
          ]
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-DA16",
    "textKey": "DA16",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部系漢譯長阿含",
    "language": "漢文",
    "title": "《長阿含》16 善生經",
    "locator": "T01.70a19–72c06（全經；71c05–72a27 六方）",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T01n0001.xml blob c58eeb71af9574cb98879b6a0ac5903a79c746f1；2026-12-03 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0001_011",
    "support": "善生沐浴後禮方、父親遺命、佛陀解說；六方位置同巴利主要排列，親子、師徒、夫妻、親族、僮使、施主與沙門婆羅門雙向條目。",
    "independence": "法藏部系長阿含，與巴利及中阿含分列；共同祖源不明，非獨立歷史目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "sixDirections": {
      "sourceBlob": "c58eeb71af9574cb98879b6a0ac5903a79c746f1",
      "rows": [
        {
          "key": "parent",
          "direction": "東方",
          "locator": "T01.71c08–17",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c08",
          "texts": [
            "生活供給、辦事先告知、恭順、遵從正當命令、延續正業。",
            "防止作惡、指示善處、深切慈愛、為子求婚配、適時供給需要。"
          ]
        },
        {
          "key": "teacher",
          "direction": "南方",
          "locator": "T01.71c17–26",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c17",
          "texts": [
            "供給所需、禮敬供養、尊重、依教令、善記所學。",
            "依法調教、教授未知、解答疑問、引介善友、不吝所知。"
          ]
        },
        {
          "key": "spouse",
          "direction": "西方",
          "locator": "T01.71c26–72a04",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0071c26",
          "texts": [
            "以禮相待、保持威儀（原文「威嚴不𡤏」，不強行釋讀異體字）、適時供給衣食、適時供給裝飾、委付家務。",
            "先起、後坐、言語和順、敬順、預先承接對方意思。"
          ]
        },
        {
          "key": "friend",
          "direction": "北方",
          "locator": "T01.72a04–11",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a04",
          "texts": [
            "給施、善言、利益、同利、不欺。",
            "照護放逸者、保護其可能因放逸而失去的財物、救護恐懼者、私下相互規勸、相互稱讚。"
          ]
        },
        {
          "key": "worker",
          "direction": "下方",
          "locator": "T01.72a11–18",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a11",
          "texts": [
            "依能力使役、適時飲食、適時酬勞、患病給醫藥、允許休假。",
            "早起、辦事周密、不與不取、按次序工作、稱揚主名。"
          ]
        },
        {
          "key": "practitioner",
          "direction": "上方",
          "locator": "T01.72a18–27",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0072a18",
          "texts": [
            "身行慈、口行慈、意行慈、適時布施、開門接待。",
            "防惡、指善、教善心、教未聞、使已聞得理解、開示天路。"
          ]
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文或電子校本文字",
    "supportedClaimIds": [
      "C15-001-R9-01"
    ],
    "id": "E22-MA135",
    "textKey": "MA135",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部系漢譯中阿含",
    "language": "漢文",
    "title": "《中阿含》135 善生經",
    "locator": "T01.638c06–642a13（實讀至末偈前段；640c28–641c13 六方）",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T01n0026.xml blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-03 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T0026_033",
    "support": "父親遺教、沐浴著新衣持草葉向六方行禮；雙向親子師生夫妻主僕親友及施主修行者規範；主僕為北、親友為下，妻十三事、奴婢九事、沙門五事。",
    "independence": "說一切有部系中阿含，與巴利及法藏部系長阿含分列；不以漢譯語言相同視為同傳承，亦非獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "sixDirections": {
      "sourceBlob": "b663ce5abbfe76d84586569652780369f59a85af",
      "rows": [
        {
          "key": "parent",
          "direction": "東方",
          "locator": "T01.640c29–641a11",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0640c29",
          "texts": [
            "增益財物、備辦事情、供給所需、不違所許、自有私物奉上。",
            "愛念、供給無缺、避免負債、婚娶稱可、將認可的財物交付。"
          ]
        },
        {
          "key": "teacher",
          "direction": "南方",
          "locator": "T01.641a11–21",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641a11",
          "texts": [
            "恭順、承事、迅速起身、做好事情、敬奉老師。",
            "教技術、迅速教、盡教所知、安置善方、託付善知識。"
          ]
        },
        {
          "key": "spouse",
          "direction": "西方",
          "locator": "T01.641a21–641b06",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641a21",
          "texts": [
            "憐愛妻兒、不輕慢、供給飾物、家中自在、顧念妻方親屬。",
            "十三項：敬愛丈夫、供養丈夫、善念丈夫、料理工作、照顧家人、在前瞻侍、在後以愛相待、言語誠實、不禁制門、迎來讚善、備床、備飲食、供養修行者。"
          ]
        },
        {
          "key": "friend",
          "direction": "下方",
          "locator": "T01.641b20–641c02",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b20",
          "texts": [
            "愛敬、不輕慢、不欺、給予珍寶、救助。",
            "知道對方財物用盡、知道後供給財物、見其放逸便規勸、愛念對方、急難時可依靠。"
          ]
        },
        {
          "key": "worker",
          "direction": "北方",
          "locator": "T01.641b06–19",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641b06",
          "texts": [
            "依能力安排工作、適時給食、適時給飲、給予日間休息、患病給湯藥。",
            "九項：適時工作、專心工作、周全工作、在前瞻侍、在後以愛相待、言語誠實、急時不離、到別處時讚歎、稱頌主人。"
          ]
        },
        {
          "key": "practitioner",
          "direction": "上方",
          "locator": "T01.641c02–13",
          "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0641c02",
          "texts": [
            "開門接待、迎來稱善、備座、備飲食、依法保護。",
            "教信、禁戒、多聞、布施、智慧。"
          ]
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C15-002-R9-01"
    ],
    "id": "E23-KD6",
    "textKey": "PLI-TV-KD6",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "巴利律《大品・藥犍度》Kd 6",
    "locator": "Kd6:31.11.1–31.14.6（尤其31.12.7–8、31.13.1–8、31.14.4–6）",
    "version": "SuttaCentral bilara-data 固定原文 blob 18832931733c19b76d2af8baecd038b296fcae6b；2026-12-03實讀",
    "url": "https://suttacentral.net/pli-tv-kd6/pli/ms",
    "support": "將軍邀餐，令人找現成肉，否認故意殺生；佛陀禁止明知為己殺的肉，列見聞疑三項；故食另列突吉羅。",
    "independence": "巴利律傳承；MN55同屬此傳承，不增加獨立傳承數。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "foodRule": {
      "sourceBlob": "18832931733c19b76d2af8baecd038b296fcae6b",
      "locator": "Kd6:31.14.4–6",
      "start": "31.14.4"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C15-002-R9-01"
    ],
    "id": "E23-T1428",
    "textKey": "T1428",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》卷42及卷末三法",
    "locator": "T22.872a17–872b17；998b14–16",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T1428 blob 35e7b25abd64a1297a720e1cbeb0fedbff51ca89；2026-12-03實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0872a18",
    "support": "私呵邀餐，街上傳為佛僧殺牛的指稱；將軍否認，佛制見聞疑與大祀處肉限制；三法彙列另保存相應規定。",
    "independence": "法藏部漢譯廣律，與巴利上座部不同古代傳承；共同來源不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "foodRule": {
      "sourceBlob": "35e7b25abd64a1297a720e1cbeb0fedbff51ca89",
      "locator": "T22.872b05–17",
      "start": "0872b05"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C15-002-R9-01"
    ],
    "id": "E23-T1435",
    "textKey": "T1435",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部",
    "language": "漢文",
    "title": "《十誦律》藥法及調達相關段",
    "locator": "T23.190b07–24；264c27–265a11",
    "version": "CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；T1435 blob 72c82cf81242c8ced0369d61a7a17786671d4e31；2026-12-03實讀",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1435_p0190b09",
    "support": "兩處均明列見、聞、疑及相反條件，可信人轉述、無屠賣或自死且主人可能殺生等疑因；另禁某些為客準備的祭祀用肉。",
    "independence": "說一切有部漢譯廣律；兩處同一部律，不重複計為兩部派。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "foodRule": {
      "sourceBlob": "72c82cf81242c8ced0369d61a7a17786671d4e31",
      "locator": "T23.190b09–24",
      "start": "0190b09"
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C13-004-R9-01"
    ],
    "id": "E77-SN35.85",
    "senseReading": {
      "sourceBlob": "0c1864212e49786e86f1c6a52ea6df36be56a72a",
      "segments": [
        {
          "key": "question",
          "body": "阿難問何謂世間空；佛回答空於我或我所。",
          "locator": "SN35.85:1.1–1.5",
          "url": "https://suttacentral.net/sn35.85/pli/ms#1.1"
        },
        {
          "key": "eye",
          "body": "眼、色、眼識、眼觸空於我或我所，隨後為略文。",
          "locator": "SN35.85:1.6–1.7",
          "url": "https://suttacentral.net/sn35.85/pli/ms#1.6"
        },
        {
          "key": "feeling",
          "body": "末段明列依意觸而生的苦、樂、不苦不樂受皆空於我或我所。",
          "locator": "SN35.85:1.8–1.9",
          "url": "https://suttacentral.net/sn35.85/pli/ms#1.8"
        }
      ]
    },
    "textKey": "SN35.85",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 35.85 Suññatalokasutta",
    "locator": "SN35.85:1.1–1.9",
    "version": "SuttaCentral bilara-data published Mahāsaṅgīti 原文 blob 0c1864212e49786e86f1c6a52ea6df36be56a72a；2026-12-03 實讀",
    "url": "https://suttacentral.net/sn35.85/pli/ms",
    "support": "阿難問世間空；眼、色、眼識、眼觸及意觸因緣三受空於我、我所；保留略文。",
    "independence": "巴利上座部經藏；同一傳承內相似經不另計部派。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C13-004-R9-01"
    ],
    "id": "E77-SA232",
    "senseReading": {
      "sourceBlob": "15b4a320aa7090232440b3e9a0802e2b7c0ac8a2",
      "segments": [
        {
          "key": "question",
          "body": "三彌離提在祇園問同一問題。",
          "locator": "SA232 T02.56b21–24",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b21"
        },
        {
          "key": "eye",
          "body": "明列眼空、常恒不變易法空、我所空；色、眼識、眼觸同樣。",
          "locator": "SA232 T02.56b24–28",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b24"
        },
        {
          "key": "feeling",
          "body": "明列依眼觸而生的三受，其他五處以亦復如是概括；不能把此句補成巴利略文。",
          "locator": "SA232 T02.56b26–56c01",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b26"
        }
      ]
    },
    "textKey": "SA232",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部系",
    "language": "漢文",
    "title": "《雜阿含經》第232經",
    "locator": "T02.56b21–56c01",
    "version": "CBETA xml-p5 master T/T02/T02n0099.xml，實讀 blob e1696cfedb4a60109965403c6cbe0ef8b7eafbdd；2026-12-03；先前指定 commit 回404，改由實際讀回版本記錄。2026-12-05 master 重新實讀 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2 指定段；不宣稱兩版全文逐字一致。",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0056b21",
    "support": "三彌離提問；眼、色、眼識、眼觸及三受空、常恒不變易法空、我所空；其餘五處亦復如是。",
    "independence": "說一切有部系《雜阿含》傳承；與巴利上座部不同經藏傳承，古代共有來源不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C13-004-R9-02"
    ],
    "id": "E78-SN12.15",
    "senseReading": {
      "sourceBlob": "f62b192efa378ad4d2ef11b4d24d6e1a493efaee",
      "segments": [
        {
          "key": "view",
          "body": "世間多依有無二端；先談如實看見世間集滅，再談不取著為我的自體，苦的生滅不依他人斷言。",
          "locator": "SN12.15:2.1–2.7",
          "url": "https://suttacentral.net/sn12.15/pli/ms#2.1"
        },
        {
          "key": "middle",
          "body": "明列一切有、一切無；以無明為條件的行及識，經略文至苦聚生起；無明離貪止息至苦聚止息。",
          "locator": "SN12.15:3.1–3.9",
          "url": "https://suttacentral.net/sn12.15/pli/ms#3.1"
        },
        {
          "key": "ending",
          "body": "止於苦聚止息的教法；無聽者證果結尾。",
          "locator": "SN12.15:3.9–3.10",
          "url": "https://suttacentral.net/sn12.15/pli/ms#3.9"
        }
      ]
    },
    "textKey": "SN12.15",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 12.15 Kaccānagottasutta",
    "locator": "SN12.15:1.1–3.9",
    "version": "SuttaCentral bilara-data published Mahāsaṅgīti 原文 blob f62b192efa378ad4d2ef11b4d24d6e1a493efaee；2026-12-03 實讀",
    "url": "https://suttacentral.net/sn12.15/pli/ms",
    "support": "迦旃延問正見，世間集滅、執取、苦的生滅、有無二邊與無明條件；保留略文。",
    "independence": "巴利上座部經藏；同一傳承內相似經不另計部派。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代經文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C13-004-R9-02"
    ],
    "id": "E78-SA301",
    "senseReading": {
      "sourceBlob": "15b4a320aa7090232440b3e9a0802e2b7c0ac8a2",
      "segments": [
        {
          "key": "view",
          "body": "先談取所觸、依有無、不取不住不計我，苦生而生、苦滅而滅，再談世間集滅。",
          "locator": "SA301 T02.85c21–28",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085c21"
        },
        {
          "key": "middle",
          "body": "明列此有故彼有、此起故彼起，緣無明行乃至苦聚集，無明滅則行滅乃至苦聚滅；並非開關即可證悟。",
          "locator": "SA301 T02.85c28–86a02",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085c28"
        },
        {
          "key": "ending",
          "body": "另記迦旃延聞法漏盡、心得解脫、成阿羅漢。此為該傳本敘事，不是共同結尾或現代實證。",
          "locator": "SA301 T02.86a02–03",
          "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0086a02"
        }
      ]
    },
    "textKey": "SA301",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "說一切有部系",
    "language": "漢文",
    "title": "《雜阿含經》第301經〈迦旃延〉",
    "locator": "T02.85c17–86a03",
    "version": "CBETA xml-p5 master T/T02/T02n0099.xml，實讀 blob e1696cfedb4a60109965403c6cbe0ef8b7eafbdd；2026-12-03；先前指定 commit 回404，改由實際讀回版本記錄。2026-12-05 master 重新實讀 blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2 指定段；不宣稱兩版全文逐字一致。",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0085c17",
    "support": "正見、不計我、苦生苦滅、世間集滅、離二邊、此有故彼有及無明集滅；末有漏盡解脫敘事。",
    "independence": "說一切有部系《雜阿含》傳承；與巴利上座部不同經藏傳承，古代共有來源不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-KD21",
    "councilReading": {
      "label": "巴利律",
      "locator": "Kd21:1.11.1–7",
      "detail": "長老們已善誦經律，但富樓那仍照親聞、親受的內容保持；此段未列條目或數量。",
      "short": "不列數量",
      "links": [
        [
          "Kd21:1.11.1–5",
          "https://suttacentral.net/pli-tv-kd21/pli/ms#1.11.1"
        ],
        [
          "Kd21:1.11.6–7",
          "https://suttacentral.net/pli-tv-kd21/pli/ms#1.11.6"
        ]
      ]
    },
    "textKey": "PLI-TV-KD21",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "巴利律《小品・五百結集》Kd 21",
    "locator": "Kd21:1.1.1–34、1.2.2–7、1.4.3–14、1.6.1–6、1.7.7–37、1.8.8–19、1.9.1–43、1.10.1–23、1.11.1–7",
    "version": "SuttaCentral bilara-data published Mahāsaṅgīti 巴利原文 blob 78bd33f3f2df96babaded6cc29b909054a55c91f；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-kd21/pli/ms",
    "support": "聞佛滅、Subhadda放言、集經律，阿難入選與漏盡、迦葉問優波離及阿難、未問小小戒及不增不減決議、富樓那保留親聞。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-01"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-T1428-FIRST",
    "councilReading": {
      "label": "四分律",
      "locator": "T22.968b28–968c16",
      "detail": "重問經律後，富羅那接受其餘，保留八事。迦葉解釋這些是缺糧時暫許、後來復制的規範。",
      "short": "八事",
      "links": [
        [
          "四分律 T22.968b28–c03",
          "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968b28"
        ],
        [
          "四分律 T22.968c04–16",
          "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c04"
        ]
      ]
    },
    "textKey": "T1428",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》卷54〈五百集法毘尼〉",
    "locator": "T22.966b15–967a05、967a06–967c29、968a02–968a12、968b12–968c17",
    "version": "CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1428.xml；blob 865c13852d4a4201d8835499a9a852f83ce29ed7",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0966b15",
    "support": "跋難陀放言；王舍城集會、阿難受責、問優波離戒起因與阿難諸經；富羅那提出八事異議及迦葉以飢饉開許後復制回應。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-01"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-T1421-FIRST",
    "councilReading": {
      "label": "五分律",
      "locator": "T22.191c19–192a05",
      "detail": "富蘭那要求重論，對食物相關規範提出異議；本段後文明稱七條，仍不願遵行。迦葉說是飢饉時開許、其後重制。",
      "short": "七條",
      "links": [
        [
          "五分律 T22.191c19–29",
          "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0191c19"
        ],
        [
          "五分律 T22.192a01–05",
          "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a01"
        ]
      ]
    },
    "textKey": "T1421",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部（彌沙塞部）",
    "language": "漢文",
    "title": "《五分律》卷30〈五百集法〉",
    "locator": "T22.190b17–191a29、191b01–192a05、192a20–25",
    "version": "CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1421.xml；blob a3b63250bd3399d9825bca571259baf96dbecbe0",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0190b17",
    "support": "跋難陀放言、阿難漏盡後獲准、王舍城問經律、四阿含與雜藏編排、小小戒與富蘭那不接受七條的敘事。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-01"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-KD22",
    "councilReading": {
      "label": "巴利律",
      "locator": "Kd22:1.1.1–18、2.8.7–17、2.8.114–126",
      "detail": "角器儲鹽列首。核問可否儲鹽、在哪裡禁止、犯何戒；金銀為末項，結論十事不合律。",
      "short": "角器存鹽",
      "links": [
        [
          "Kd22:1.1.1–18",
          "https://suttacentral.net/pli-tv-kd22/pli/ms#1.1.1"
        ],
        [
          "Kd22:2.8.7–17",
          "https://suttacentral.net/pli-tv-kd22/pli/ms#2.8.7"
        ],
        [
          "Kd22:2.8.114–126",
          "https://suttacentral.net/pli-tv-kd22/pli/ms#2.8.114"
        ]
      ]
    },
    "textKey": "PLI-TV-KD22",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "巴利律《小品・七百結集》Kd 22",
    "locator": "Kd22:1.1.1–18、2.7.1–7、2.8.1–17、2.8.105–126、2.9.1",
    "version": "SuttaCentral bilara-data published Mahāsaṅgīti 巴利原文 blob 06fba165e8f3be3a4e953d7c06c9430041842e94；2026-12-03 指定正文實讀",
    "url": "https://suttacentral.net/pli-tv-kd22/pli/ms",
    "support": "毘舍離十事、布薩集金錢、耶舍拒領、兩方各四人、離婆多問一切去、存鹽首項、金銀末項、十事判決、七百結集。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-02"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-T1428-SECOND",
    "councilReading": {
      "label": "四分律",
      "locator": "T22.968c19–29、971b22–971c02",
      "detail": "先核兩指抄食：足食後不作餘食法再取食，不應如此；在舍衛國制。其餘逐事檢查，末記七百集。",
      "short": "兩指抄食",
      "links": [
        [
          "四分律 T22.968c19–29",
          "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c19"
        ],
        [
          "四分律 T22.971b22–c02",
          "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0971b22"
        ]
      ]
    },
    "textKey": "T1428",
    "transmissionKey": "dharmaguptaka",
    "transmissionLabel": "法藏部",
    "language": "漢文",
    "title": "《四分律》卷54〈七百集法毘尼〉",
    "locator": "T22.968c18–969a26、970c28–971b29、971c01–02",
    "version": "CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1428.xml；blob 865c13852d4a4201d8835499a9a852f83ce29ed7",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1428_p0968c18",
    "support": "十事次序、布薩日供養及分金銀、耶舍拒受與說明、兩方平當人、別處及大眾中核查、兩指抄食先問、十事皆不合律、七百結集。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-02"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "id": "E56-T1421-SECOND",
    "councilReading": {
      "label": "五分律",
      "locator": "T22.192a27–b03、193c29–194b20",
      "detail": "先核鹽薑合共宿；另記習先所習有可習與不可習。金銀末問，不淨；逐事下籌，並再向大眾核問。",
      "short": "鹽薑共宿",
      "links": [
        [
          "五分律 T22.192a27–b03",
          "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a27"
        ],
        [
          "五分律 T22.192b04起（耶舍拒受）",
          "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192b04"
        ],
        [
          "五分律 T22.193c29–194b20",
          "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0193c29"
        ]
      ]
    },
    "textKey": "T1421",
    "transmissionKey": "mahisasaka",
    "transmissionLabel": "化地部（彌沙塞部）",
    "language": "漢文",
    "title": "《五分律》卷30〈七百集法〉",
    "locator": "T22.192a26–192c28、193b03–25、193c15–194b20",
    "version": "CBETA xml-p5 master；2026-12-03 實讀 T/T22/T22n1421.xml；blob a3b63250bd3399d9825bca571259baf96dbecbe0",
    "url": "https://cbetaonline.dila.edu.tw/zh/T22n1421_p0192a26",
    "support": "十事及盛鉢水求施、耶舍拒受且不轉施、試圖爭取長老支持、兩方各四人、鹽薑共宿首問、逐項下籌、金銀不淨、七百結集。",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "VINAYA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C10-003-R9-02"
    ],
    "independence": "分列此古代律藏傳承；共享早期母材與傳承交流可能存在，不等於獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-005-R9-01"
    ],
    "id": "E81-MN21",
    "patienceReading": {
      "sourceBlob": "8388da261c4b895776318e7c9caf64c2ec63f7f5",
      "segments": [
        {
          "key": "earth",
          "locator": "MN21:12–13",
          "start": "12.1"
        },
        {
          "key": "space",
          "locator": "MN21:14–15",
          "start": "14.1"
        },
        {
          "key": "river",
          "locator": "MN21:16–17",
          "start": "16.1"
        },
        {
          "key": "bag",
          "locator": "MN21:18–19",
          "start": "18.1"
        },
        {
          "key": "saw",
          "locator": "MN21:20–21",
          "start": "20.1"
        }
      ]
    },
    "textKey": "MN21",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》21 Kakacūpamasutta（鋸喻經）",
    "locator": "MN 21:1.1–21.8；破群那1–6、馬車與林7–8、主人婢女9、易受教10、五言道11、地空河皮囊12–19、鋸20–21",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn21_root-pli-ms.json；blob 8388da261c4b895776318e7c9caf64c2ec63f7f5",
    "url": "https://suttacentral.net/mn21/pli/ms",
    "support": "經首互相護短而爭執；三次晚起令平日溫和名聲破滅。五言道含時機、真實、柔和、利益及慈瞋；地、空、河、柔皮囊與鋸喻依次教導不瞋和慈心。",
    "independence": "巴利中部見證；與漢譯中阿含不是同經的現代轉譯。共同前史、傳誦依存及年代仍須文獻學查證。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-005-R9-01"
    ],
    "id": "E81-MA193",
    "patienceReading": {
      "sourceBlob": "4e71dc255731518b4ad13f24f43bf02631fd543e",
      "segments": [
        {
          "key": "earth",
          "locator": "MA193 T01.745b11–26",
          "start": "0745b11"
        },
        {
          "key": "space",
          "locator": "MA193 T01.745c12–27",
          "start": "0745c12"
        },
        {
          "key": "river",
          "locator": "MA193 T01.745b26–745c11",
          "start": "0745b26"
        },
        {
          "key": "bag",
          "locator": "MA193 T01.745c27–746a12",
          "start": "0745c27"
        },
        {
          "key": "saw",
          "locator": "MA193 T01.746a12–746b10",
          "start": "0746a12"
        }
      ]
    },
    "textKey": "MA193",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含・通常歸於說一切有部傳承",
    "language": "古漢語",
    "title": "《中阿含經》193〈牟犁破群那經〉",
    "locator": "T01.744a06–746b10；破群那744a06–744b09、馬車與林744b09–28、易受教744b28–744c04、鞞陀提744c12–745a21、五言道745a29–745b11、地河空皮囊745b11–746a12、鋸746a12–746b10",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；直接讀經文指定欄行，非古寫本",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0744a06",
    "support": "與巴利共同保存破群那、馬車樹林、三次晚起及名聲逆轉、五言道與五喻；部分敘事、譬喻順序及結尾有異，不將漢本新增細目混入共同核心。",
    "independence": "漢譯中阿含的另一早期傳承見證；部派歸屬為通常學術歸屬，非確證所有編輯層獨立。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰繁體中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-003-R9-01"
    ],
    "id": "E74-MN26",
    "questReading": {
      "sourceBlob": "13c55a047999949e081742fa770cffb971acf12b",
      "scenes": [
        {
          "key": "door",
          "locator": "1.1–13.4",
          "start": "1.1"
        },
        {
          "key": "first",
          "locator": "14.1–15.36",
          "start": "14.1"
        },
        {
          "key": "second",
          "locator": "16.1–16.36",
          "start": "16.1"
        },
        {
          "key": "forest",
          "locator": "17.1–18.3、22.1–24.10",
          "start": "17.1"
        },
        {
          "key": "five",
          "locator": "25.1–30.3",
          "start": "25.1"
        },
        {
          "key": "deer",
          "locator": "31.1–42.7",
          "start": "31.1"
        }
      ],
      "stops": [
        {
          "key": "first",
          "locator": "15.1–36",
          "start": "15.1"
        },
        {
          "key": "second",
          "locator": "16.1–36",
          "start": "16.1"
        }
      ]
    },
    "textKey": "MN26",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》26 Pāsarāsisutta（Ariyapariyesanā，聖求／網套喻經）",
    "locator": "MN26:1.1–42.7（42.8篇末題記）；5–13兩種求、14出家、15–16二師、17–18覺悟敘事、19–21梵天勸請、22–30首次教導、31–42五欲與鹿喻",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn26_root-pli-ms.json；blob 13c55a047999949e081742fa770cffb971acf12b；直接讀全經現行電子正文",
    "url": "https://suttacentral.net/mn26/pli/ms",
    "support": "兩次學習與離開、所求涅槃、鹿野園教導及五欲鹿喻皆可定位；省略符號依本版明示，不補作逐字全文。",
    "independence": "巴利上座部傳本；與漢譯中阿含非同一現代翻譯；共同祖本、編輯層及口傳依存待文獻學考察。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰繁體中文摘要；不重製現代譯文／校記",
    "supportedClaimIds": [
      "C13-003-R9-01"
    ],
    "id": "E74-MA204",
    "questReading": {
      "sourceBlob": "4e71dc255731518b4ad13f24f43bf02631fd543e",
      "scenes": [
        {
          "key": "door",
          "locator": "775c08–776a29",
          "start": "0775c08"
        },
        {
          "key": "first",
          "locator": "776b01–776c05",
          "start": "0776b01"
        },
        {
          "key": "second",
          "locator": "776c06–777a05",
          "start": "0776c06"
        },
        {
          "key": "forest",
          "locator": "777a06–777b11",
          "start": "0777a06"
        },
        {
          "key": "five",
          "locator": "777b11–778a10",
          "start": "0777b11"
        },
        {
          "key": "deer",
          "locator": "778a11–778c07",
          "start": "0778a11"
        }
      ],
      "stops": [
        {
          "key": "first",
          "locator": "776b08–776c05",
          "start": "0776b08"
        },
        {
          "key": "second",
          "locator": "776c06–777a05",
          "start": "0776c06"
        }
      ]
    },
    "textKey": "MA204",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》204〈羅摩經〉",
    "locator": "T01.775c08–778c07；775c08–776a29兩種求、776b01–776c05出家與第一師、776c06–777a05第二師、777a06–777b11覺悟與選聽者、777b11–778a10教五比丘、778a11–778c07五欲與鹿喻",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；直接讀正文指定欄行",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0775c08",
    "support": "共享兩師、兩次離開、五比丘教導與鹿喻；保留29歲、二七日、二邊八道及結尾所列內容的異文。",
    "independence": "通常歸說一切有部系的中阿含傳本；歸屬及敘事層次仍具學術限制；不是獨立目擊報告。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-023-R9-01"
    ],
    "id": "E00-ARROWS-SN366",
    "arrowsReading": {
      "sourceBlob": "ef50974de894a35e7ffd542f128da6ba0deed79b",
      "paragraphLocs": [
        "1.1–4",
        "1.5–13、2.1–3.6",
        "1.14–25",
        "3.7–6.4"
      ],
      "paired": [
        {
          "body": "未多聞者與多聞聖弟子同有樂、苦及不苦不樂受；佛陀問兩者差別，隨後依比丘請求說明。",
          "locator": "1.1–4",
          "start": "1.1"
        },
        {
          "body": "遭苦受觸時，憂愁、疲惱、怨歎、哭泣及迷亂；如先中一箭，又中第二箭，經文分身受和心受。",
          "locator": "1.5–13",
          "start": "1.5"
        },
        {
          "body": "聖弟子遭苦受觸，不再憂悲及迷亂；比喻只中第一箭，明說有身受而無新增心受。",
          "locator": "2.1–3.6",
          "start": "2.1"
        },
        {
          "body": "對苦受抗拒時，瞋恚的潛在傾向隨之而起；聖弟子的對照段說不生抗拒，該傾向不隨起。",
          "locator": "1.14–15、3.7–8",
          "start": "1.14"
        },
        {
          "body": "苦受時尋求欲樂，經文追問原因：不知欲樂之外的出離；對照段說知道另有出離，不再以欲樂為唯一方向。",
          "locator": "1.16–19、3.9–12",
          "start": "1.16"
        },
        {
          "body": "不了知諸受的集起、消逝、滋味、過患、出離，與不苦不樂受中的無明傾向相連；對照段說如實知則不隨起。",
          "locator": "1.20–21、3.13–14",
          "start": "1.20"
        },
        {
          "body": "逐項說仍感受三種受，但可以有繫或離繫；結語將兩者與生老死及諸苦相連。",
          "locator": "1.22–25、3.15–19",
          "start": "1.22"
        },
        {
          "body": "偈首有智者不感受樂苦的字面表述，後文談可意法不擾心、不可意法不引生抗拒，並指向超越生存之苦。",
          "locator": "4.1–6.4",
          "start": "4.1"
        }
      ],
      "routes": [
        {
          "locator": "1.5–13",
          "start": "1.5"
        },
        {
          "locator": "2.1–3.6",
          "start": "2.1"
        }
      ],
      "observations": [
        [
          {
            "locator": "1.14–15",
            "start": "1.14"
          },
          {
            "locator": "3.7–8",
            "start": "3.7"
          }
        ],
        [
          {
            "locator": "1.16–19",
            "start": "1.16"
          },
          {
            "locator": "3.9–12",
            "start": "3.9"
          }
        ],
        [
          {
            "locator": "1.20–21",
            "start": "1.20"
          },
          {
            "locator": "3.13–14",
            "start": "3.13"
          }
        ]
      ]
    },
    "textKey": "SN36.6",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 36.6 Sallasutta（箭經）",
    "locator": "SN36.6:1.1–6.5；1.1–4三受與問答，1.5–13雙箭，1.14–25三受與束縛，2.1–3.19單箭及離繫，4.1–6.4偈；6.5篇次",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/sn/sn36/sn36.6_root-pli-ms.json；blob ef50974de894a35e7ffd542f128da6ba0deed79b；2026-12-03 實讀全篇",
    "url": "https://suttacentral.net/sn36.6/pli/ms",
    "support": "明分身受及心受；苦受後瞋恚、欲樂貪著、對不苦不樂受的無明；對照聖弟子如實知道受的生滅、味、患、出離與不被三受繫縛。末偈不能脫離開首及正文而解成完全不感受疼痛。",
    "independence": "不同於漢譯雜阿含所保存的早期傳承；不能單憑語言差異確定兩本祖源、先後或歷史逐字原說。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-023-R9-01"
    ],
    "id": "E00-ARROWS-SA470",
    "arrowsReading": {
      "sourceBlob": "15b4a320aa7090232440b3e9a0802e2b7c0ac8a2",
      "paragraphLocs": [
        "119c28–120a05",
        "120a05–14、120a22–27",
        "120a14–22",
        "120a27–120b14"
      ],
      "paired": [
        {
          "body": "王舍城竹園開場，佛陀問凡夫與聖人差別，比丘稱佛為法根、法眼、法依，請求廣說。",
          "locator": "119c28–120a05",
          "start": "0119c28"
        },
        {
          "body": "苦痛逼迫可至奪命，伴隨憂悲、怨歎及心亂；譬如身中雙毒箭，二受增長。",
          "locator": "120a05–14",
          "start": "0120a05"
        },
        {
          "body": "同樣可遇大苦乃至奪命；經文以一毒箭而不中第二毒箭，比較只有身受的描述。",
          "locator": "120a22–27",
          "start": "0120a22"
        },
        {
          "body": "苦受觸可生瞋恚而受恚使支配；聖弟子段說苦受觸而不生瞋恚、恚使不使。",
          "locator": "120a16–17、120a29–b01",
          "start": "0120a16"
        },
        {
          "body": "不知而受五欲樂，受貪使所制；對照段樂受觸而不染欲樂，貪使不使。",
          "locator": "120a14–16、120a27–29",
          "start": "0120a14"
        },
        {
          "body": "前段說對二受不如實知集滅味患離，為癡使所使；後段改說於彼二使如實知，癡使不使。",
          "locator": "120a17–20、120b01–02",
          "start": "0120a17"
        },
        {
          "body": "三受的繫與不繫明列貪恚癡、生老病死、憂悲惱苦；仍然分辨樂、苦、不苦不樂。",
          "locator": "120a20–22、120b02–05",
          "start": "0120a20"
        },
        {
          "body": "偈首明說多聞者對苦樂並非沒有覺知；後述苦觸不增憂、不順不違、了知諸受及盡漏般涅槃。",
          "locator": "120b06–14",
          "start": "0120b06"
        }
      ],
      "routes": [
        {
          "locator": "120a08–14",
          "start": "0120a08"
        },
        {
          "locator": "120a22–27",
          "start": "0120a22"
        }
      ],
      "observations": [
        [
          {
            "locator": "120a16–17",
            "start": "0120a16"
          },
          {
            "locator": "120a29–b01",
            "start": "0120a29"
          }
        ],
        [
          {
            "locator": "120a14–16",
            "start": "0120a14"
          },
          {
            "locator": "120a27–29",
            "start": "0120a27"
          }
        ],
        [
          {
            "locator": "120a17–19",
            "start": "0120a17"
          },
          {
            "locator": "120b01–02",
            "start": "0120b01"
          }
        ]
      ]
    },
    "textKey": "SA470",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯雜阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《雜阿含經》第470經〈箭〉",
    "locator": "T02 no.99, 119c28–120b14；119c28–120a05問答，120a05–14雙毒箭，120a14–22三受與繫縛，120a22–120b05單毒箭與離繫，120b06–14偈及結尾",
    "version": "CBETA xml-p5 master T/T02/T02n0099.xml；blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2；2026-12-03實讀第470經全段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0119c28",
    "support": "正文以雙毒箭、一毒箭比較身受與心受，明列貪使、恚使、癡使及受的集滅味患離；偈首明示多聞者不是沒有感受，並強調苦觸不增加憂惱。",
    "independence": "通常歸說一切有部系的漢譯見證；文獻歸屬及傳承關係有學術限制，不是事件的第二份獨立目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C06-002-R9-01"
    ],
    "id": "E06-THOUGHTS-AN830",
    "textKey": "AN8.30",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《增支部》AN 8.30 Anuruddhamahāvitakkasutta",
    "locator": "AN8.30:1.1–25.5；1–3七念與第八念；4–12四禪、資具與安居；13–21眾比丘問答；22–25結尾及偈",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/an/an8/an8.30_root-pli-ms.json；blob 5428e75045509742e49a226a6a4279c7aa2b2ef8；2026-12-03實讀正文",
    "url": "https://suttacentral.net/an8.30/pli/ms",
    "support": "七念及不戲論、四禪、五類資具譬喻、八念逐項解釋、安居與解脫偈；其藥物例、念的解釋及三明保留為版本異文。",
    "independence": "與通常歸說一切有部的中阿含為兩個不同早期傳承；共同祖源及語句歷史先後未確定。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "eightThoughtsReading": {
      "sourceBlob": "5428e75045509742e49a226a6a4279c7aa2b2ef8",
      "narrative": [
        {
          "key": "seven",
          "locator": "AN8.30:1–3",
          "start": "1.1"
        },
        {
          "key": "supplies",
          "locator": "AN8.30:4–12.2",
          "start": "4.1"
        },
        {
          "key": "explanation",
          "locator": "AN8.30:12.3–21.5",
          "start": "12.3"
        },
        {
          "key": "verse",
          "locator": "AN8.30:22–25",
          "start": "22.1"
        }
      ],
      "rows": [
        {
          "key": "few",
          "locator": "AN8.30:14",
          "start": "14.1",
          "summary": "不以讓別人知道自己有德行為目的。"
        },
        {
          "key": "content",
          "locator": "AN8.30:15",
          "start": "15.1",
          "summary": "衣、食、住處及所需醫藥等資具知足。"
        },
        {
          "key": "seclusion",
          "locator": "AN8.30:16",
          "start": "16.1",
          "summary": "有比丘、比丘尼、男女居士、王臣及其他修行者來訪時，心仍傾向遠離，樂於出離，談話也以勸人離去為方向。"
        },
        {
          "key": "effort",
          "locator": "AN8.30:17",
          "start": "17.1",
          "summary": "努力斷不善及成就善法，不放棄。"
        },
        {
          "key": "mindfulness",
          "locator": "AN8.30:18",
          "start": "18.1",
          "summary": "能記得很久以前所做、所說。"
        },
        {
          "key": "concentration",
          "locator": "AN8.30:19",
          "start": "19.1",
          "summary": "由離欲離不善至第四禪。"
        },
        {
          "key": "wisdom",
          "locator": "AN8.30:20",
          "start": "20.1",
          "summary": "觀生滅、朝向苦的止息。"
        },
        {
          "key": "nonproliferation",
          "locator": "AN8.30:21",
          "start": "21.1",
          "summary": "心向於戲論止息，清明、安定、解脫。"
        }
      ],
      "supplies": [
        {
          "key": "clothing",
          "locator": "AN8.30:8",
          "start": "8.1",
          "summary": "家主或家主之子裝滿各色衣料的箱子"
        },
        {
          "key": "food",
          "locator": "AN8.30:9",
          "start": "9.1",
          "summary": "精米飯與多種菜餚"
        },
        {
          "key": "lodging",
          "locator": "AN8.30:10",
          "start": "10.1",
          "summary": "有門窗的閣樓"
        },
        {
          "key": "seat",
          "locator": "AN8.30:11",
          "start": "11.1",
          "summary": "精美床榻與床具"
        }
      ],
      "reveal": {
        "key": "eighth",
        "locator": "AN8.30:3.10–11",
        "start": "3.10"
      },
      "variants": [
        {
          "key": "medicine",
          "locator": "AN8.30:12.1–2",
          "start": "12.1"
        },
        {
          "key": "verse",
          "locator": "25.3–4",
          "start": "25.3"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C06-002-R9-01"
    ],
    "id": "E06-THOUGHTS-MA74",
    "textKey": "MA74",
    "transmissionKey": "sarvastivada",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》第74經〈八念經〉",
    "locator": "T01 no.26, 540c18–542b01；540c20–541a12七念與第八念；541a12–541b18四禪、四資具及安居；541b19–542a09說法及逐項解釋；542a09–542b01結尾",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；2026-12-03實讀全經",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0540c18",
    "support": "同樣保留阿那律初七念、佛陀補不戲、四禪、衣食住座四譬喻、八念解說、夏坐及解脫；念、遠離與末偈異文另列。",
    "independence": "通常歸說一切有部系的漢譯正文；不能由語言差異直接確定文本獨立形成，更非神通的獨立目擊證明。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "eightThoughtsReading": {
      "sourceBlob": "4e71dc255731518b4ad13f24f43bf02631fd543e",
      "narrative": [
        {
          "key": "seven",
          "locator": "MA74 T01.540c20–541a12",
          "start": "0540c20"
        },
        {
          "key": "supplies",
          "locator": "MA74 T01.541a12–541b16",
          "start": "0541a12"
        },
        {
          "key": "explanation",
          "locator": "MA74 T01.541b16–542a09",
          "start": "0541b16"
        },
        {
          "key": "verse",
          "locator": "MA74 T01.542a09–542b01",
          "start": "0542a09"
        }
      ],
      "rows": [
        {
          "key": "few",
          "locator": "T01.541c13–17",
          "start": "0541c13",
          "summary": "不欲令他人知我有修習德行。"
        },
        {
          "key": "content",
          "locator": "T01.541c17–20",
          "start": "0541c17",
          "summary": "衣服可覆身、食物可充身。"
        },
        {
          "key": "seclusion",
          "locator": "T01.541c20–23",
          "start": "0541c20",
          "summary": "身與心二者俱遠離。"
        },
        {
          "key": "effort",
          "locator": "T01.541c23–26",
          "start": "0541c23",
          "summary": "斷惡不善、修善，堅固不捨方便。"
        },
        {
          "key": "mindfulness",
          "locator": "T01.541c26–28",
          "start": "0541c26",
          "summary": "觀身、受（覺）、心、法。"
        },
        {
          "key": "concentration",
          "locator": "T01.541c28–542a02",
          "start": "0541c28",
          "summary": "離欲離惡不善，至第四禪成就。"
        },
        {
          "key": "wisdom",
          "locator": "T01.542a02–05",
          "start": "0542a02",
          "summary": "觀興衰，智慧明達，正盡苦。"
        },
        {
          "key": "nonproliferation",
          "locator": "T01.542a05–09",
          "start": "0542a05",
          "summary": "心止息戲論，樂住無餘涅槃，歡喜意解。"
        }
      ],
      "supplies": [
        {
          "key": "clothing",
          "locator": "T01.541a16–20",
          "start": "0541a16",
          "summary": "王或王臣可隨時取用衣箱"
        },
        {
          "key": "food",
          "locator": "T01.541a20–24",
          "start": "0541a20",
          "summary": "王室廚宰調理甘美餚饌"
        },
        {
          "key": "lodging",
          "locator": "T01.541a24–28",
          "start": "0541a24",
          "summary": "屋舍、樓閣宮殿"
        },
        {
          "key": "seat",
          "locator": "T01.541a28–541b05",
          "start": "0541a28",
          "summary": "華美床座、被覆及枕頭"
        }
      ],
      "reveal": {
        "key": "eighth",
        "locator": "MA74 T01.541a10–12",
        "start": "0541a10"
      },
      "variants": [
        {
          "key": "outcomes",
          "locator": "MA74 T01.541b05–18",
          "start": "0541b05"
        },
        {
          "key": "assembly",
          "locator": "541b24–541c06",
          "start": "0541b24"
        },
        {
          "key": "verse",
          "locator": "542a25–28",
          "start": "0542a25"
        }
      ]
    }
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-024-R9-01"
    ],
    "id": "E00-LEAKS-MN2",
    "leaksReading": {
      "sourceBlob": "86d4c2a4384e0c7b933d2a047856c2784eabb7c9",
      "opening": [{"start":"3.1","label":"MN2:3.1–4.1"},{"start":"6.2","label":"6.2–9"}],
      "segments": [
        {
          "key": "see",
          "locator": "MN2:5.1–11.4",
          "start": "5.1"
        },
        {
          "key": "guard",
          "locator": "MN2:12.1–11",
          "start": "12.1"
        },
        {
          "key": "use",
          "locator": "MN2:13.1–17.2",
          "start": "13.1"
        },
        {
          "key": "endure",
          "locator": "MN2:18.1–4",
          "start": "18.1"
        },
        {
          "key": "avoid",
          "locator": "MN2:19.1–5",
          "start": "19.1"
        },
        {
          "key": "remove",
          "locator": "MN2:20.1–4",
          "start": "20.1"
        },
        {
          "key": "develop",
          "locator": "MN2:21.1–10",
          "start": "21.1"
        }
      ],
      "factors": [
        {
          "label": "念",
          "start": "21.2"
        },
        {
          "label": "擇法",
          "start": "21.3"
        },
        {
          "label": "精進",
          "start": "21.4"
        },
        {
          "label": "喜",
          "start": "21.5"
        },
        {
          "label": "輕安",
          "start": "21.6"
        },
        {
          "label": "定",
          "start": "21.7"
        },
        {
          "label": "捨",
          "start": "21.8"
        }
      ]
    },
    "textKey": "MN2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《中部》MN 2 Sabbāsavasutta（一切漏經）",
    "locator": "MN2:1.1–22.5；3.1–4.1知見與七法；5.1–11.4見；12.1–11護；13.1–17.2用；18.1–4忍；19.1–5離；20.1–4除；21.1–10修；22.1–5結尾",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn2_root-pli-ms.json；blob 86d4c2a4384e0c7b933d2a047856c2784eabb7c9；2026-12-03實讀全篇",
    "url": "https://suttacentral.net/mn2/pli/ms",
    "support": "七類斷漏逐類分說；適切作意辨別三漏與四諦、斷三結，六根防護、衣食住藥、忍、避險、除欲恚害念、修七覺支；結尾七類各以其法處理。",
    "independence": "不同於漢譯中阿含保存的早期傳承；兩本非同一現代翻譯，祖源及歷史逐字原說仍不確定。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位及自撰白話；不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-024-R9-01"
    ],
    "id": "E00-LEAKS-MA10",
    "leaksReading": {
      "sourceBlob": "4e71dc255731518b4ad13f24f43bf02631fd543e",
      "opening": [{"start":"0431c14","label":"T01.431c14–432a13"}],
      "segments": [
        {
          "key": "see",
          "locator": "T01.432a13–432b06",
          "start": "0432a13"
        },
        {
          "key": "guard",
          "locator": "T01.432b06–13",
          "start": "0432b06"
        },
        {
          "key": "use",
          "locator": "T01.432b21–432c05",
          "start": "0432b21"
        },
        {
          "key": "endure",
          "locator": "T01.432c05–13",
          "start": "0432c05"
        },
        {
          "key": "avoid",
          "locator": "T01.432b13–21",
          "start": "0432b13"
        },
        {
          "key": "remove",
          "locator": "T01.432c13–16",
          "start": "0432c13"
        },
        {
          "key": "develop",
          "locator": "T01.432c16–21",
          "start": "0432c16"
        }
      ],
      "factors": [
        {
          "label": "念",
          "start": "0432c17"
        },
        {
          "label": "法",
          "start": "0432c18"
        },
        {
          "label": "精進",
          "start": "0432c18"
        },
        {
          "label": "喜",
          "start": "0432c18"
        },
        {
          "label": "息",
          "start": "0432c18"
        },
        {
          "label": "定",
          "start": "0432c18"
        },
        {
          "label": "捨",
          "start": "0432c18"
        }
      ]
    },
    "textKey": "MA10",
    "transmissionKey": "sarvastivada-madhyama",
    "transmissionLabel": "漢譯中阿含（通常歸說一切有部系）",
    "language": "古漢語",
    "title": "《中阿含經》第10經〈漏盡經〉",
    "locator": "T01 no.26, 431c13–432c28；431c14–432a13知見與七法；432a13–b06見；432b06–13護；432b13–21離；432b21–c05用；432c05–13忍；432c13–16除；432c16–21思惟；432c21–28結尾",
    "version": "CBETA xml-p5 master T/T01/T01n0026.xml；blob 4e71dc255731518b4ad13f24f43bf02631fd543e；2026-12-03實讀第10經全段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0431c13",
    "support": "明列七斷漏法；同有如理思惟、四諦、三結、護六根、避險、衣食住藥、忍耐、除欲恚害念與七覺支；順序及個別細節不同。",
    "independence": "中阿含漢譯通常歸說一切有部系；是與巴利不同的早期傳承見證，不等於事件目擊。",
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於所連結的限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話，不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-025-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "id": "E00-FRIEND-SN452",
    "textKey": "SN45.2",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部",
    "language": "巴利文",
    "title": "《相應部》SN 45.2 Upaḍḍha（半梵行）",
    "locator": "SN45.2:1.1–4.4；1.4半梵行，2.1–2.3答覆，3.1–3.10八支，4.1–4.3善友與解脫敘述",
    "version": "SuttaCentral bilara-data published；root/pli/ms/sutta/sn/sn45/sn45.2_root-pli-ms.json；blob e1de35adaa1e52b12e011ede3e6a3cdfb11dd528；2026-12-06正文實讀",
    "sourceBlob": "e1de35adaa1e52b12e011ede3e6a3cdfb11dd528",
    "url": "https://suttacentral.net/sn45.2/pli/ms",
    "support": "阿難稱善友、善伴、善同行是半梵行；佛陀答完整梵行，指向八支聖道修習，並說明依佛為善友的解脫目標。",
    "independence": "與漢譯雜阿含不同保存傳承，仍可能有共同祖源，不視為獨立歷史目擊。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話，不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-025-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "漢譯雜阿含（保守合計有部系）",
    "language": "古漢語",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-06正文實讀",
    "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
    "independence": "與巴利不同早期傳承；兩部漢譯同一家族，不當獨立目擊或逐字佛說證明。",
    "id": "E00-FRIEND-SA768",
    "textKey": "SA768",
    "title": "《雜阿含經》第768經",
    "locator": "T02 no.99, 200c03–200c10；c04–05半梵行，c06–09正見乃至正定",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0200c03",
    "support": "阿難獨處思惟半梵行，佛陀稱滿淨具梵行為善知識，從修正見至修正定皆依遠離、無欲、滅、捨；中段節略。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位與自撰白話，不重製現代譯文或電子校本長文",
    "supportedClaimIds": [
      "C00-025-R9-01"
    ],
    "scopeStatus": "CORE",
    "scopeReview": "R9_ADMITTED",
    "scopeReason": "指定早期經律正文已實讀；僅用於限定共同命題。",
    "publicUse": "CORE_WITNESS_ONLY",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "漢譯雜阿含（保守合計有部系）",
    "language": "古漢語",
    "version": "CBETA xml-p5 固定 8ebac86d00719479db5777dc6cd77ba111c3067a；T/T02/T02n0099.xml；blob 58d4a3c83f5a7053d90f160559bff90bdffbe09f；2026-12-06正文實讀",
    "sourceBlob": "58d4a3c83f5a7053d90f160559bff90bdffbe09f",
    "independence": "與巴利不同早期傳承；兩部漢譯同一家族，不當獨立目擊或逐字佛說證明。",
    "id": "E00-FRIEND-SA726",
    "textKey": "SA726",
    "title": "《雜阿含經》第726經",
    "locator": "T02 no.99, 195b10–195b28；b12–18半梵行，b18–27答覆與七覺分",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0195b10",
    "support": "阿難獨處思惟後報告半梵行說，佛陀不認同並強調清白完整梵行及善伴，列依善知識修七覺分；不是另一獨立漢譯家族。"
  }
];
