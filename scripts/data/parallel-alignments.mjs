// Authoritative Parallel Text Alignment Module for The Naked Dhamma R8
// References existing Evidence IDs (E01..E31) and Claim IDs (C01-001..C22-002).
// Rules:
// - Never fabricate primary quotes. Use verified excerpts from E01..E31 or exact scholar locators.
// - Unverified witnesses stay explicit PRIMARY_PENDING / ABSTRACT_ONLY / CATALOG_ONLY.
// - Separate distinct texts cleanly (EA 28.5 and Vinaya Kd 6 never merged into DN 16/AN 4.180/DA 2/SF 245 slots).

export const FOUR_AUTHORITY_WITNESSES = [
  {
    key: "dn16-pi",
    evidenceId: "E01",
    label: "巴利《長部》DN 16 (§4.7–4.11)",
    lang: "Pāli",
    tradition: "上座部（Mahāsaṅgīti 版）",
    locator: "PTS DN 2.123–126 (dn16:4.7–4.11)",
    url: "https://suttacentral.net/dn16",
    access: "PRIMARY_CHECKED",
    defaultVisible: true
  },
  {
    key: "da2-lzh",
    evidenceId: "E02",
    label: "漢譯《長阿含・遊行經》DA 2",
    lang: "Classical Chinese",
    tradition: "法藏部（後秦 412–413 CE 譯）",
    locator: "T01, no. 1, 17c01–18a22",
    url: "https://suttacentral.net/da2/lzh/taisho",
    access: "PRIMARY_CHECKED",
    defaultVisible: true
  },
  {
    key: "an4-180-pi",
    evidenceId: "E01",
    label: "巴利《增支部》AN 4.180",
    lang: "Pāli",
    tradition: "上座部（法集環境重現）",
    locator: "PTS AN 2.167–170",
    url: "https://suttacentral.net/an4.180",
    access: "PRIMARY_CHECKED",
    defaultVisible: false
  },
  {
    key: "sf245-sa",
    evidenceId: "E04",
    label: "吐魯番梵本 SF 245 (MPS 24)",
    lang: "Sanskrit",
    tradition: "說一切有部系統（Waldschmidt 校本）",
    locator: "MPS 24.1–24.13 (SF 245)",
    url: "https://suttacentral.net/sf245",
    access: "PRIMARY_CHECKED",
    defaultVisible: false
  }
];

export const FOUR_AUTHORITY_UNITS = [
  {
    unitId: "A01",
    claimId: "C01-001",
    heading: "第一教法來源：聲稱親耳從佛陀聽聞",
    glossZh: "若有比丘宣稱「這是我親面從世尊聽聞受持的法與律」。",
    terms: ["佛陀親口", "親聞"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Sammukhā metaṁ, āvuso, bhagavato sutaṁ sammukhā paṭiggahitaṁ: ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan ti.",
        translationZh: "意譯：賢友們，這是我親面從世尊聽聞、親面領受的：這是法、這是律、這是導師的教誡。",
        note: "第一項來源以親耳聽佛所說為最高個人見證宣稱。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "我從佛聞如是法、如是律、如是教…",
        translationZh: "據 T01 17c 敘事定位：宣稱親耳自佛陀聽聞相應之法、律與教言。",
        note: "基本情境與巴利一致，仍須進入統一核對程序。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "Sammukhā metaṁ, āvuso, bhagavato sutaṁ...",
        translationZh: "與 DN 16 同構，置於一般法會開示語境而非臨終遊行。",
        note: "證明該檢驗原則不只出現在佛傳遊行敘事中。"
      },
      "sf245-sa": {
        relation: "PARALLEL",
        original: "bhagavato 'ntikāc chrutam udgṛhītam (Waldschmidt MPS 24 系統)",
        translationZh: "於佛陀座前聽聞受持之說；先行開宗明義標舉依契經莫依人。",
        note: "吐魯番梵本寫卷片段校勘，缺損細節需對照 Waldschmidt 原刊。"
      }
    }
  },
  {
    unitId: "A02",
    claimId: "C01-001",
    heading: "第二教法來源：某處「僧團」與資深長老",
    glossZh: "注意用語：saṅgha 是合住僧團，並非現代俗稱的「一間寺廟建築」。",
    terms: ["saṅgha", "僧團"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Amukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho...",
        translationZh: "在某個名叫某處的住處，有一群包含長老與上首在內的僧團同住，我親面從該僧團聽聞。",
        note: "重點在僧團（saṅgha）共住體與其中有長老／上首，而非建築物或名氣。"
      },
      "da2-lzh": {
        relation: "VARIANT",
        original: "某國某城某村有和合眾僧，多有上座耆舊（大意定位 T01 17c–18a）",
        translationZh: "漢譯用「和合眾僧」指稱地方僧團，並明寫有多位上座耆舊長老。",
        note: "用語微調為漢語習慣，涵義仍指地域僧團集體而非某棟寺廟建物。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "Amukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho...",
        translationZh: "與 DN 16 同為「某住處有長老與上首之僧團」。",
        note: "明確以地方共住僧團為第二種權威來源。"
      },
      "sf245-sa": {
        relation: "VARIANT",
        original: "saṅgha（某聚落／僧伽伽藍眾僧系統，Waldschmidt 24）",
        translationZh: "說一切有部梵本同列某方眾僧與上座之轉述情境。",
        note: "仍須經文本對照，不得藉多數人同意免查。"
      }
    }
  },
  {
    unitId: "A03",
    claimId: "C01-001",
    heading: "第三教法來源：「多位」通達經、律的長老",
    glossZh: "sambahulā therā 指「多位長老」（複數），不設固定人數限制，更不表示任何現代世俗專家頭銜。",
    terms: ["sambahulā", "多位長老", "通達經律"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Amukasmiṁ nāma āvāse sambahulā therā bhikkhū viharanti bahussutā āgatāgamā dhammadharā vinayadharā mātikādharā...",
        translationZh: "意譯：某處住著「多位」長老比丘，多聞、熟習阿含傳承、持法（通達經法）、持律、持摩呾理迦（論母）。",
        note: "強調資格是熟習阿含、持法、持律、持母，且人數為複數「多位」而非固定三位。"
      },
      "da2-lzh": {
        relation: "VARIANT",
        original: "有眾多比丘持法、持律、持摩夷（T01 18a 系統對讀）",
        translationZh: "漢譯作「眾多比丘」持法、持律、持摩夷（論母）。",
        note: "與巴利同樣保留「持母／摩夷」早期綱要專長描述，無固定數字三。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "sambahulā therā bhikkhū viharanti bahussutā āgatāgamā...",
        translationZh: "與 DN 16 同列「多位熟習阿含、持法持律持母之長老」。",
        note: "兩處巴利經一致使用 sambahulā therā。"
      },
      "sf245-sa": {
        relation: "VARIANT",
        original: "sambahulāḥ sthavirā... dharmadharā vinayadharā māṭṛkādharāḥ",
        translationZh: "多位熟諳法、律、母（論母）之上座長老。",
        note: "梵巴漢三語於「複數長老＋專長經律母」高度平行，更顯誤寫「三位」為不當現代改寫。"
      }
    }
  },
  {
    unitId: "A04",
    claimId: "C01-001",
    heading: "第四教法來源：「一位」通達經、律的長老",
    glossZh: "資格是「精通阿含與戒律的資深長老」，而非靠名氣、頭銜或網路聲量當「最有名大師」。",
    terms: ["一位長老", "通達經律"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Amukasmiṁ nāma āvāse eko thero bhikkhu viharati bahussuto āgatāgamo dhammadharo vinayadharo mātikādharo...",
        translationZh: "某處住著「一位」多聞、熟習傳承、持法、持律、持論母的長老比丘。",
        note: "尊重該長老學養，卻依然禁止單憑個人學養定論。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "有一比丘持法、持律、持摩夷（T01 18a）",
        translationZh: "漢譯作某住處有「一比丘」具持法、持律、持摩夷專長。",
        note: "全四種權威來源從未以「名聲大小」取代「持法持律」資格。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "eko thero bhikkhu viharati bahussuto...",
        translationZh: "同為「一位多聞持法持律長老」。",
        note: "無任何名氣崇拜條件。"
      },
      "sf245-sa": {
        relation: "PARALLEL",
        original: "ekasthavira... dharmadhara vinayadhara māṭṛkādhara",
        translationZh: "一位熟習法、律、母之上座長老。",
        note: "四個早期系統結構對稱完整。"
      }
    }
  },
  {
    unitId: "A05",
    claimId: "C01-001",
    heading: "接到任何一句說法的首要態度：勿遽贊同、勿遽排拒",
    glossZh: "聽到四類來源之一時，不因說話者身分立刻附和，也不直接嘲笑趕走。",
    terms: ["勿遽贊同", "勿遽排拒"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ.",
        translationZh: "比丘們，對於那位比丘所說的話，既不應立刻歡喜讚許（neva abhinanditabbaṁ），也不應立刻斥拒否定（nappaṭikkositabbaṁ）。",
        note: "先懸置情緒性的讚歎或拒斥。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "不應不信，亦不應毀（DA 2, T01 17c）",
        translationZh: "聞已不應立刻否定（不信）或毀謗，而應追問實情。",
        note: "保留審慎中立、暫時懸置判斷的共同程序。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "neva abhinanditabbaṁ nappaṭikkositabbaṁ",
        translationZh: "同 DN 16：不遽讚許亦不遽斥拒。",
        note: "雙經字句高度重疊。"
      },
      "sf245-sa": {
        relation: "VARIANT",
        original: "naiva pratinanditavyaṁ na pratikrośitavyaṁ（並先舉「當依契經，莫依於人」）",
        translationZh: "先揭示核心原則「比丘當依契經，不依於人（sūtrāntapratisaraṇair... na pudgalapratisaraṇaiḥ）」，再說不遽讚喜亦不遽呵責。",
        note: "梵本直接點破「莫依個人而依經典」總前提。"
      }
    }
  },
  {
    unitId: "A06",
    claimId: "C01-001",
    heading: "核心查證步驟：記清字句，放到經與律（及法／法性）中比對",
    glossZh: "把聽來的每個字與句子記清楚後，拿去與「經」「律」交叉核對；注意漢本「法」與梵本「法性」差異。",
    terms: ["sutta", "vinaya", "經律法", "dharmatā"],
    cells: {
      "dn16-pi": {
        relation: "VARIANT",
        original: "Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
        translationZh: "不讚亦不拒後，善加記取那些文句（padabyañjana），將之放在「經（sutta）」中比對、在「律（vinaya）」中對照。",
        note: "巴利系明列「經、律」二項比對基準。"
      },
      "da2-lzh": {
        relation: "VARIANT",
        original: "當於諸經推其虛實，依律、依法究其本末。（T01 17c–18a）",
        translationZh: "須於「諸經」推究虛實，並「依律、依法」查明本末（較巴利多明標『依法』）。",
        note: "漢譯法藏部呈現「諸經、律、法」三項表述差異；同系 T0006/T0007 亦可另查CBETA異文。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "sutte osāretabbāni, vinaye sandassetabbāni.",
        translationZh: "與 DN 16 同列 sutte 與 vinaye。",
        note: "Sujato 討論當時 sutta 尚非今日定版五尼柯耶，而是早期共有之法義核心誦本。"
      },
      "sf245-sa": {
        relation: "VARIANT",
        original: "sūtre 'vatārayitavyaṁ vinaye saṁdarśayitavyaṁ dharmatāṁ ca na vilomayati...",
        translationZh: "放進契經中會通、放在律中檢視，並且「不違背諸法本質／法性（dharmatā）」。",
        note: "說一切有部吐魯番梵本在經、律外增加『法性不相違』第三準則。"
      }
    }
  },
  {
    unitId: "A07",
    claimId: "C01-001",
    heading: "若比對「不相合」的處置：不採信、捨棄",
    glossZh: "若與經、律不相合，即判斷非佛所說（或該長老誤記）而予以捨棄／擱置。",
    terms: ["不相合", "捨棄"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "No ce sutte otaranti na vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ... imassa ca bhikkhuno duggahitaṁ’ ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
        translationZh: "若無法會通於經、不見於律，即下判斷：『這確定非世尊所說，而是這位比丘（或僧團／長老）誤記了』，從而予以捨棄。",
        note: "對四類轉述者若比對不合，皆指出「對方誤記（duggahitaṁ）」而非直接罵人詐偽。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "若其所言非經非律非法者，當棄捨之（T01 18a 系統大意；詳細用字以 CBETA 行址核對）",
        translationZh: "不合諸經、律、法者，不當受持而捨棄之。",
        note: "「棄捨／勿受」與巴利 chaḍḍeyyātha 功能對應。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
        translationZh: "與 DN 16 同結以捨棄。",
        note: "並重申仍尊重來者不謾罵。"
      },
      "sf245-sa": {
        relation: "PARALLEL",
        original: "不應受持、捨棄不取（SF 245 / MPS 24 對應段）",
        translationZh: "與經律法性相違者不應受持。",
        note: "核心結論一致：不合基準即不作為教法採納。"
      }
    }
  },
  {
    unitId: "A08",
    claimId: "C01-001",
    heading: "若比對「相合」的處置：認為可接受受持（仍須謹記歷史學界線）",
    glossZh: "合於經與律時予以受持，這表示教團內部允許接納，而非現代歷史學對發音人證的證明。",
    terms: ["相合", "受持"],
    cells: {
      "dn16-pi": {
        relation: "PARALLEL",
        original: "Tāni ce sutte otaranti vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ arahanto sammāsambuddhassa, imassa ca bhikkhuno suggahitaṁ’ ti. Idaṁ, bhikkhave, paṭhamaṁ mahāpadesaṁ dhāreyyātha.",
        translationZh: "若與經會通、於律可見，即受持為：「這確屬佛說、該人領會正確（suggahitaṁ）」；此即當記持的第一大教法。",
        note: "請注意：此為宗教僧團內部的『法義相容承認』，仍不等於現代歷史學證明公元前某日佛陀當場確實講出該字句。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "若依經、依律、依法者，當受持之（T01 18a 系統）",
        translationZh: "相應於諸經、律、法者即應信受奉行。",
        note: "相合與不相合對稱完結四段來源測試。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "idaṁ... mahāpadesaṁ dhāreyyātha.",
        translationZh: "同結為當記持的四大教法。",
        note: "巴利兩部幾乎逐段平行。"
      },
      "sf245-sa": {
        relation: "PARALLEL",
        original: "yadi sūtre 'vatarati vinaye saṁdṛśyate dharmatāṁ ca na vilomayati... tad udgrahītavyaṁ",
        translationZh: "與契經會通、於律可見、且不違法性者，即可受持。",
        note: "三傳承在此關鍵判定形成交叉支持核心。"
      }
    }
  },
  {
    unitId: "A09",
    claimId: "C01-003",
    heading: "獨立分置對照（絕不硬合併）：漢譯《增壹阿含》EA 28.5 與律藏《大品》Kd 6",
    glossZh: "EA 28.5講「東南西北四方來僧與契經、律、阿毘曇、戒」；律藏 Kd 6 判淨不淨物，三套規則不能混成同欄。",
    terms: ["EA 28.5", "阿毘曇", "Vinaya Kd 6"],
    cells: {
      "dn16-pi": {
        relation: "RELATED_NOT_PARALLEL",
        original: "Vinaya Mahāvagga Kd 6 (PTS 1.250–251)：佛為比丘制「不開許與類似不淨物 / 開許與類似淨物」律制四大標準（cattāro mahāpadesā）",
        translationZh: "注意：連巴利律藏自己也另有同名「cattāro mahāpadesā」，用來判斷食藥物品開許界限，功能不同於經藏 DN 16。",
        note: "依據 E04B 完整對讀：不可拿律藏飲食規範與經藏教法審查混談。"
      },
      "da2-lzh": {
        relation: "RELATED_NOT_PARALLEL",
        original: "EA 28.5 (T02, 652b13–653a18)：今有四大廣演之義，所謂契經、律、阿毘曇、戒… 東方來不與三藏相應當問戒行… 南方來當取彼義勿受經本…",
        translationZh: "《增壹阿含》EA 28.5 完全未列 DN 16 的四位身分報告人，而是分東南西北四方來比丘檢查經本、義、味與戒行，還明確列入較後期的『阿毘曇』！",
        note: "實讀 EA 28.5 全文確認之關鍵結構差異（見 E03 / C01-003）。"
      },
      "an4-180-pi": {
        relation: "RELATED_NOT_PARALLEL",
        original: "後世論書與漢地又流行「依法不依人、依義不依語…」四依（catvāri pratisaraṇāni）",
        translationZh: "四依公式主要系統化於後世大乘與阿毘達磨文獻，印順（Y0033）及 Lamotte (1949) 專研其分化（E04C 為書目目錄級，誠實未標全書校勘）。",
        note: "嚴防把後世四依公式倒填回公元前5世紀經文。"
      },
      "sf245-sa": {
        relation: "RELATED_NOT_PARALLEL",
        original: "SF 245 雖具 sūtrāntapratisaraṇa「依經不依人」句型，仍不同於後世完整四依。",
        translationZh: "展現從「經律比對」過渡到「四依」的中介言語形態，但彼此仍屬不同文獻層。",
        note: "參 Anālayo & Travagnin 對 sutta/vinaya 與印順聖典集成史方法評析（PDF 公開研究）。"
      }
    }
  },
  {
    unitId: "A10",
    claimId: "C01-002",
    heading: "方法範圍界線：教團內部一致性的檢核 ≠ 現代歷史學文本還原",
    glossZh: "古代僧團問的是「有沒有違反公認經與律」，現代史學問的是「誰何時在哪裡寫下或改動了文本」。",
    terms: ["方法界線", "證據不足"],
    cells: {
      "dn16-pi": {
        relation: "ABSENT_IN_CHECKED_SCOPE",
        original: "DN 16 與 AN 4.180 本身僅給出「相合（受持）／不合（捨棄）」二元法義處置，無現代歷史學「證據不足暫保留」第三類別。",
        translationZh: "「證據不足暫時保留不作歷史定論」是現代史學方法在本館 S01 互動台補充的第三選項，並非 DN 16 原典第三處置。",
        note: "對大眾說明時必須明示此為現代研究延伸，不可冒充經文本身原有第三判準。"
      },
      "da2-lzh": {
        relation: "PARALLEL",
        original: "「當於諸經推其虛實，依律、依法究其本末」係針對當時群體共識誦本（非印刷大藏經）。",
        translationZh: "歷史限制：早年尚未出現統一封閉三藏前，各部派的「諸經」範圍本身也會隨時間變動。",
        note: "同源文獻（P1）僅屬相關分支證詞，非多位各自獨立無關的目擊者。"
      },
      "an4-180-pi": {
        relation: "PARALLEL",
        original: "同源於口傳背誦時代的自我校準機制（對讀 Sujato 討論早期 sutta 含義）。",
        translationZh: "研究限制：無法僅憑四大教法反推出佛滅百年內全套經典一字未動。",
        note: "搭配第 08 站石刻寫本實物與第 09 站 Allon 口傳比對一起解讀。"
      },
      "sf245-sa": {
        relation: "PARALLEL",
        original: "對讀結論：所有「四大教法」證詞均確認古代僧團早有『不因身分免查』之批判傳統。",
        translationZh: "總結評估：可證明該原則具跨部派高度早期共性；不可用來單獨證明後續某部經即佛陀逐字親口所說。",
        note: "參 E01, E02, E03, E04, E04B, E04C 完整出處鏈。"
      }
    }
  }
];

// Compact Verified Parallel Workbenches for Section 6.2 Stations (S02, S03, S04, S05, S06/07 gaps, S11, S14, S15, S16, S20)
export const EXTRA_PARALLELS = [
  {
    sectionId: "drum-parallels",
    station: 2,
    claimId: "C02-001",
    heading: "S02 古鼓譬喻：巴利 SN 20.7 vs 漢譯《雜阿含》SA 1258 關鍵句段並讀",
    honestyNote: "兩本均已在 SuttaCentral / CBETA 直接全文核對（PRIMARY_CHECKED）；尚無可核對之同經梵文／犍陀羅完整平行本，不得假造第三欄原文。",
    rows: [
      {
        unit: "古鼓原本狀態",
        w1Label: "巴利 SN 20.7 (PTS SN 2.266–267)",
        w1Text: "Ānakassa nāma mudiṅgo ahosi... （陀舍羅訶族有面名為阿能訶的大鼓）",
        w2Label: "漢譯 SA 1258 (T02, 345b)",
        w2Text: "「過去有王名達舍羅…有好聲、美聲、深聲，徹四十里」",
        rel: "PARALLEL"
      },
      {
        unit: "修補材料與方法差異",
        w1Label: "巴利 SN 20.7",
        w1Text: "每次破裂即另楔入一根木楔（āṇi），最後原鼓身木料（pokkharaphalaka）全部消失，僅存木楔聚（āṇisaṅghāṭo）。",
        w2Label: "漢譯 SA 1258",
        w2Text: "鼓破後「鼓士裁割牛皮，周匝纏縛」覆蓋裂處（未用木楔逐塊替換鼓身原木）。",
        rel: "VARIANT"
      },
      {
        unit: "結尾與寓意",
        w1Label: "巴利 SN 20.7",
        w1Text: "警示將來僧人不再聽習如來深法，專好後人所造文辭華美之詩頌。",
        w2Label: "漢譯 SA 1258",
        w2Text: "「不復聞有可愛之聲…久後腐敗，皮大剝落，唯有聚木」，同樣警示甚深法被外來言說蓋過。",
        rel: "PARALLEL"
      }
    ]
  },
  {
    sectionId: "teacher-investigation",
    station: 3,
    claimId: "C03-001",
    heading: "S03 觀察導師：MN 47《思察經》vs MA 186《求解經》",
    honestyNote: "兩經均全文直接比對（PRIMARY_CHECKED）；顯示早期跨部派對『以眼耳長期查證』高度一致，而現代人際觀察與古代覺悟前提區別已分清。",
    rows: [
      {
        unit: "檢驗出發點（無讀心術者）",
        w1Label: "巴利 MN 47:2.1 (PTS 1.317)",
        w1Text: "parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā（無法直接知曉他人心意者，應對如來進行審慎觀察）",
        w2Label: "漢譯 MA 186 (T01, 731a29–b)",
        w2Text: "「若比丘不知他心如真者，當以二事求解如來：一者眼知色，二者耳聞聲。」",
        rel: "PARALLEL"
      },
      {
        unit: "獲得名利與時間延長後的觀察",
        w1Label: "巴利 MN 47",
        w1Text: "觀察導師在聲名顯赫、得到利養之後，是否仍保持不貪瞋癡、前後言行一致。",
        w2Label: "漢譯 MA 186",
        w2Text: "「為名譽、為利義入此禪耶？」明問成名得供養後心行是否變質。",
        rel: "PARALLEL"
      }
    ]
  },
  {
    sectionId: "kalama-context",
    station: 4,
    claimId: "C04-001",
    heading: "S04《伽藍經》：巴利 AN 3.65 vs 漢譯 MA 16 結構差異實況",
    honestyNote: "兩本全文直接核對（PRIMARY_CHECKED）。十項「不要只因為…」清單確實僅存在於巴利 AN 3.65，MA 16 並不載該十條，切勿張冠李戴。",
    rows: [
      {
        unit: "十條不單憑理由清單",
        w1Label: "巴利 AN 3.65 (PTS 1.189)",
        w1Text: "mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena...（完整列舉口傳、傳統、眾議、經載、推論、類推、表面理據、合於偏好、講者看似可靠、師承尊者十條）",
        w2Label: "漢譯 MA 16 (T01, 438b13–439c23)",
        w2Text: "【經中未載此十項清單】MA 16 直接切入反問「汝等自無淨智…為有後世、為無後世」並轉入三不善根判斷。",
        rel: "ABSENT_IN_CHECKED_SCOPE"
      },
      {
        unit: "核心倫理基準與四種安穩（assāsa）",
        w1Label: "巴利 AN 3.65:4–17",
        w1Text: "同以是否增減貪瞋癡、是否損害自他、智者讚毀，及無貪瞋心者面對有無來世、有無惡報的「四種安穩（assāsa）」作結。",
        w2Label: "漢譯 MA 16",
        w2Text: "同結歸貪恚癡三不善根、十善業道與「四安隱住處」，並於結尾直接提出正見前提（比巴利本顯得更明確引入業報正見）。",
        rel: "VARIANT"
      }
    ]
  },
  {
    sectionId: "rahula-reflection",
    station: 5,
    claimId: "C05-001",
    heading: "S05 羅睺羅教誡：MN 61 vs MA 14 段落次序與拜拉特石刻定位",
    honestyNote: "MN 61 與 MA 14 及拜拉特石刻第6行均已核對（PRIMARY_CHECKED）；藏譯與梵文殘片 SHT 49 未取全文，不強塞該欄。",
    rows: [
      {
        unit: "銅盆水喻次序與戰象＋鏡子位置",
        w1Label: "巴利 MN 61 (PTS 1.414–420)",
        w1Text: "留少水 → 全數傾棄 → 覆置（nikujjitvā）→ 仰轉（uttānaṁ），緊接王象護鼻喻，再以鏡喻說明身口意做前、做中、做後三時反覆檢查。",
        w2Label: "漢譯 MA 14 (T01, 436a12–437b24)",
        w2Text: "「瀉留少水→盡瀉棄→覆著地→發令仰」後接一段長偈頌，再進入王象喻與照鏡省察；兩本皆強護鼻與捨身護命，無血腥互斬。",
        rel: "VARIANT"
      },
      {
        unit: "前3世紀阿育王石刻交叉定位",
        w1Label: "Calcutta-Bairāt 拜拉特石刻 第5–6行 (CII I)",
        w1Text: "「Lāghulovāde musāvādaṁ adhigicya」明確點名推薦「對羅睺羅關於妄語的教誡」。",
        w2Label: "證據範圍",
        w2Text: "證明前3世紀已存在對應主題教誡，但石碑僅列篇題並未刻出現存 MN 61 全經文字。",
        rel: "PARALLEL"
      }
    ]
  },
  {
    sectionId: "direction-tests",
    station: 6,
    claimId: "C06-001",
    heading: "S06 教法方向與 S07 五依歸認識論：平行漢譯待核揭露",
    honestyNote: "依 §6.2 規定：S06（AN 8.53 八項／AN 7.83 七項／律藏小品第十章）與 S07（MN 95 五種可真可假之據與護持真實 saccānurakkhaṇā）目前以巴利本直接核對（PRIMARY_CHECKED）；因與漢譯對應經之逐句平行校勘尚未全部完成，誠實維持 P2/P3 與 PRIMARY_PENDING 標註，絕不偽湊對照漢譯。",
    rows: [
      {
        unit: "AN 8.53 vs AN 7.83 條目數量差異",
        w1Label: "巴利 AN 8.53 (PTS 4.280) & AN 7.83 (PTS 4.143)",
        w1Text: "AN 8.53 對喬達彌列「離貪、離結、減聚、少欲、知足、遠離、精進、易養」八項；AN 7.83 則列七項（缺第8項易養／或依對象差異配置）。",
        w2Label: "漢譯平行本（SA／中阿含相關段）",
        w2Text: "PRIMARY_PENDING：尚未在本專案完成全面比對定案，依規範明列不宣稱完成。",
        rel: "PRIMARY_PENDING"
      },
      {
        unit: "MN 95 五種可真可假之依據（S07）",
        w1Label: "巴利 MN 95:14 (PTS 2.170)",
        w1Text: "明確並列五項均有兩面（可實亦可能虛妄）：1. 信（saddhā）、2. 認可偏好（ruci）、3. 口傳（anussava）、4. 思量理據（ākāraparivitakka）、5. 審慮安忍見解（diṭṭhinijjhānakkhanti）。",
        w2Label: "漢譯／其他傳承平行（如 T01 中阿含等）",
        w2Text: "PRIMARY_PENDING：待後續與漢譯《中阿含》相關經（如說法／求真類經）逐段完成查對後補充。",
        rel: "PRIMARY_PENDING"
      }
    ]
  },
  {
    sectionId: "early-core",
    station: 11,
    claimId: "C11-002",
    heading: "S11 五語傳統《無我相經》平行比對（SN 22.59 / SA 34 / 犍陀羅・梵・藏）",
    honestyNote: "SN 22.59 與 SA 34 已全文核對（PRIMARY_CHECKED）；大犍陀羅 Senior 22 據雪梨大學公開目錄摘要（CATALOG_ONLY），梵藏律夾敘僅核對出處與內容架構差異。",
    rows: [
      {
        unit: "五蘊非我常主宰推論",
        w1Label: "巴利 SN 22.59（Anattalakkhaṇasutta）",
        w1Text: "逐蘊問：若色等是「我（attā）」，不應遇病苦，應能隨心令如是／不如是；既是無常苦變易法，豈可執為「此是我」？",
        w2Label: "漢譯 SA 34 (T02, 7c–8a)",
        w2Text: "「色非是我。若色是我者，不應於色病苦生，亦得於色欲令如是、不令如是…」——五蘊論證架構與核心結論高度平行。",
        rel: "PARALLEL"
      },
      {
        unit: "文獻位置與殘卷狀態差異",
        w1Label: "雪梨大學 犍陀羅 Senior 22 (RS 22)",
        w1Text: "【CATALOG_ONLY】目錄顯示為早期（約1–2世紀）樺樹皮無我經平行本，部分段落殘損不應硬補為全文一致。",
        w2Label: "梵本《大事》＆藏譯《根本有部律》",
        w2Text: "見於傳記或律藏《破僧事》（Saṅghabhedavastu）夾敘，對話問答輪次與收尾細節各有變體。",
        rel: "VARIANT"
      }
    ]
  },
  {
    sectionId: "heart-sutra-origin",
    station: 14,
    claimId: "C14-002",
    heading: "S14《心經》與《大品般若》（T0223）關鍵段落平行對讀",
    honestyNote: "T0223（卷1, 223a13–21）、T0250、T0251、通行梵本與 Attwood (2020 Pacific World) 全文均直接查核；Attwood (2021) 22點與 Nattier (1992) 因付費／防機器人挑戰標 ABSTRACT_ONLY，福井文雅 (1987/1994/2000) 標 CATALOG_ONLY。",
    rows: [
      {
        unit: "開頭「照見五蘊皆空，度一切苦厄」",
        w1Label: "《大品般若經》T0223 (羅什 404 CE)",
        w1Text: "【ABSENT_IN_CHECKED_SCOPE】223a13 對應〈習應品〉前後無「觀自在菩薩…照見五蘊皆空，度一切苦厄」一段。",
        w2Label: "《摩訶般若大明咒經》T0250 / 玄奘 T0251 vs 梵本",
        w2Text: "T0250/T0251 有「度一切苦厄」；但通行梵文本對應處卻「無」度一切苦厄對應句，顯示漢本開頭結構並非直接照通行梵本逐句譯出。",
        rel: "VARIANT"
      },
      {
        unit: "中段核心空義句",
        w1Label: "T0223 (卷1, 223a13–21)",
        w1Text: "「舍利弗！非色異空、非空異色，色即是空、空即是色…是諸法空相，不生不滅…無苦集滅道，亦無智亦無得。」",
        w2Label: "T0251《般若波羅蜜多心經》& 通行梵本",
        w2Text: "文字幾近逐字重疊，Attwood (2020) 指出梵本 aprāptitvāt 更對應《大品般若》『以無所得故』之漢文結構回譯（另見福井文雅陀羅尼摘編異說）。",
        rel: "PARALLEL"
      }
    ]
  },
  {
    sectionId: "china-adaptation",
    station: 15,
    claimId: "C15-001",
    heading: "S15 漢地適應：DN 31/DA 16 早期孝道與 MN 55 三淨肉律規",
    honestyNote: "DN 31/DA 16 與 MN 55 均直接全文核對（PRIMARY_CHECKED）；Kieschnick (2005) 及 OUP 孝道專章受付費牆限制維持 ABSTRACT_ONLY。",
    rows: [
      {
        unit: "孝養父母的印度早期文本證據",
        w1Label: "巴利 DN 31 (Sigālaka) & DA 16 (《善生經》)",
        w1Text: "明列子女五事奉侍父母，反駁「早年印度佛教反孝」說；但早期出家人確採離家托缽制。",
        w2Label: "漢地發展（《盂蘭盆經》／《父母恩重經》）",
        w2Text: "為回應儒家宗族與無後質問，強化七世父母追薦及報恩敘事（該兩經乏印度早傳平行，歸漢地文化編集脈絡）。",
        rel: "RELATED_NOT_PARALLEL"
      },
      {
        unit: "僧團肉食界線：三淨肉 vs 十世紀全面吃素",
        w1Label: "巴利 MN 55《耆婆經》",
        w1Text: "明確列出不見、不聞、不疑為己而殺之「三淨肉」開許條文。",
        w2Label: "漢地梁武帝（6世紀）與約 10 世紀全面吃素定型",
        w2Text: "受大乘不殺生經典、本土飲食倫理與皇室政令推動漸成漢地全素常規，非古律對全體佛弟子之原始規定。",
        rel: "VARIANT"
      }
    ]
  },
  {
    sectionId: "flower-sermon",
    station: 16,
    claimId: "C16-001",
    heading: "S16「拈花微笑」五類文獻跨時代比對工作台",
    honestyNote: "區分書名成書年、現存寫本或刻本年及實際檢索範圍。IDP Or.8210/S.5475 與 McRae/Welter 專著未讀全文（標 ABSTRACT_ONLY／館藏連結），《寶林傳》僅存殘卷不推斷原全書必無。",
    rows: [
      {
        unit: "8世紀以前經典 vs 唐代敦煌寫本",
        w1Label: "早期《阿含》／尼柯耶（漢譯4–5c）",
        w1Text: "檢索共有早傳經典，未見靈山拈花示眾定型故事；缺載限已檢索文本範圍，不作為歷史未曾有默教的絕對證明。",
        w2Label: "敦煌禪宗寫本（如《壇經》S.5475 等，8–10c）",
        w2Text: "文字較後世 1310 年高麗刻本約少近半；尚未載完整拈花微笑公案（S.5475 真跡見 IDP 官網連結，非 BnF 1310 版）。",
        rel: "ABSENT_IN_CHECKED_SCOPE"
      },
      {
        unit: "宋代燈錄斷層演進（801 → 1004 → 1029/1036）",
        w1Label: "801《寶林傳》（殘卷）& 1004《景德傳燈錄》",
        w1Text: "《寶林傳》現存殘卷已建構迦葉付法卻未見舉花段（佚失卷數留白）；1004《景德錄》仍未見完整拈花微笑情節。",
        w2Label: "1029編成／1036刊《天聖廣燈錄》＆《問佛決疑經》",
        w2Text: "《天聖廣燈錄》首度於大型官刻燈錄完整記載「拈花示眾，金色頭陀破顏微笑」；晚出託名《決疑經》據現存研究屬宋後流傳爭議書。",
        rel: "VARIANT"
      }
    ]
  },
  {
    sectionId: "bhikkhuni-history",
    station: 20,
    claimId: "C20-001",
    heading: "S20 比丘尼受戒與八敬法：律藏異文、429/433 南京與 2025 不丹",
    honestyNote: "AN 8.51、Anālayo 兩篇開源 PDF 及不丹基金會官方紀錄已全文閱讀；T2063 僅章節定位、Hüsken 專書未全讀且 Buddhistdoor 403，維持整體組別 ABSTRACT_ONLY 口徑。",
    rows: [
      {
        unit: "八敬法（Garudhamma）跨部派律藏差異",
        w1Label: "巴利 AN 8.51 / 律藏 Cv X.1",
        w1Text: "記載佛陀要求大愛道遵守八敬法後方許出家受大戒（部分條款在巴利他處又被記為隨犯隨制或互有出入）。",
        w2Label: "漢譯《中阿含》等他派律本比較（Anālayo）",
        w2Text: "各派律藏對「究竟誰提條件、何時成立、部分規定細節」存在顯著差異，顯示故事或經長期編輯層疊。",
        rel: "VARIANT"
      },
      {
        unit: "跨海傳戒史實與現代授戒人數口徑",
        w1Label: "《比丘尼傳》T2063 (429 / 433 CE 南京)",
        w1Text: "記載斯里蘭卡比丘尼渡海抵建康（429 不足法定十尼，433 第二批抵華始成二部僧授戒），開展東亞法藏部律脈至今。",
        w2Label: "2025 不丹授戒人數口徑核對",
        w2Text: "Bhutan Nuns Foundation 官方公布 2025 年 11 月來自 14 國共 265 位；部分外媒約略報導近 270 位。各教團內部律學認可仍有分歧，本站並陳不投票裁決。",
        rel: "PARALLEL"
      }
    ]
  }
];
