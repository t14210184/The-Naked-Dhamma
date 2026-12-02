// Authoritative Parallel Text Alignment Module for The Naked Dhamma R8.1
// Strict separation of verbatim scripture/transliteration vs translation, paraphrase, summary, conclusion, and unavailable materials.
// Rules enforced by validatePrimarySourceIntegrity():
// 1. `original` holds ONLY verbatim primary text (Pāli/lzh/Skt) or scholarly transliteration, or `null` when unavailable/unverified.
// 2. Editorial glosses, summaries, parentheses explanations, `CATALOG_ONLY`, or conclusions are FORBIDDEN inside `original`.
// 3. DA 2 (T01 no.1) uses exact Taishō wording ("持法、持律、持律儀者", "和合眾僧、多聞耆舊") without importing Pāli mātikā terms.
// 4. A09 models EA 28.5, Vinaya Kd 6, and Four Reliances as standalone witness cards (never stuffed into DN16/DA2/AN4.180/SF245 columns).
// 5. Unverified or restricted materials set `original: null` and honest `accessState` (never masked as PRIMARY_CHECKED).

export const SOURCE_KINDS = {
  VERBATIM_CANON: "經文逐字原文",
  VERBATIM_DOCUMENT: "文獻逐字原文",
  SCHOLARLY_TRANSLITERATION: "文獻轉寫",
  PUBLISHED_TRANSLATION: "已出版譯文",
  RESEARCH_PARAPHRASE: "研究者意譯",
  RESEARCH_SUMMARY: "研究者摘要",
  UNOBTAINED_OR_FRAGMENT: "未取得或殘缺材料"
};

export const FOUR_AUTHORITY_WITNESSES = [
  {
    key: "dn16-pi",
    evidenceId: "E01",
    label: "巴利《長部》DN 16 (§4.7–4.11)",
    sutraId: "DN 16",
    edition: "Mahāsaṅgīti (PTS DN 2.123–126)",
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
    sutraId: "DA 2 (T01, no. 1)",
    edition: "CBETA 大正新脩大藏經 第一冊",
    lang: "Classical Chinese",
    tradition: "法藏部（後秦 412–413 CE 佛陀耶舍・竺佛念譯）",
    locator: "T01, no. 1, 17c01–18a22",
    url: "https://suttacentral.net/da2/lzh/taisho",
    access: "PRIMARY_CHECKED",
    defaultVisible: true
  },
  {
    key: "an4-180-pi",
    evidenceId: "E01",
    label: "巴利《增支部》AN 4.180",
    sutraId: "AN 4.180",
    edition: "Mahāsaṅgīti (PTS AN 2.167–170)",
    lang: "Pāli",
    tradition: "上座部（法集情境平行經）",
    locator: "PTS AN 2.167–170 (an4.180:1.1–9.11)",
    url: "https://suttacentral.net/an4.180",
    access: "PRIMARY_CHECKED",
    defaultVisible: false
  },
  {
    key: "sf245-sa",
    evidenceId: "E04",
    label: "吐魯番梵本 SF 245 (MPS 24)",
    sutraId: "MPS 24 / SF 245",
    edition: "Waldschmidt Mahāparinirvāṇasūtra (SuttaCentral text)",
    lang: "Sanskrit",
    tradition: "說一切有部系統（吐魯番抄本復原校本）",
    locator: "Waldschmidt MPS 24（指定段落；非寫本逐字校勘）",
    url: "https://suttacentral.net/sf245/san/waldschmidt",
    access: "PARTIAL_WITNESS",
    defaultVisible: false
  }
];

function makeCell({
  witnessKey,
  witness,
  relation,
  sourceKind,
  locator,
  sourceUrl,
  accessState,
  original = null,
  publishedTranslation = null,
  researchParaphrase,
  researchSummary,
  note,
  conclusion = null
}) {
  return {
    witnessKey,
    sutraId: witness.sutraId,
    edition: witness.edition,
    locator,
    sourceUrl: sourceUrl || witness.url,
    accessState: accessState || witness.access,
    relation,
    sourceKind,
    original,
    publishedTranslation,
    researchParaphrase,
    researchSummary,
    note,
    conclusion
  };
}

const W = Object.fromEntries(FOUR_AUTHORITY_WITNESSES.map(w => [w.key, w]));

export const FOUR_AUTHORITY_UNITS = [
  {
    unitId: "A01",
    claimId: "C01-001",
    heading: "第一教法來源：聲稱親耳從佛陀聽聞",
    glossZh: "若有比丘宣稱「這是我親面從世尊聽聞受持的法與律」。",
    terms: ["bhagavato", "躬從佛聞", "śāstuḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.2–4.8.3",
        original: "‘sammukhā metaṁ, āvuso, bhagavato sutaṁ sammukhā paṭiggahitaṁ, ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
        researchParaphrase: "賢友們，這是我親面從世尊聽聞、親面領受的：這是法、這是律、這是導師的教誡。",
        researchSummary: "以「親見世尊聽聞」作為第一種來客宣稱來源。",
        note: "第一項權威聲明即使搬出親見佛陀，仍不得省略後續檢驗。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c03–04",
        original: "「諸賢！我於彼村、彼城、彼國，躬從佛聞，躬受是教。」",
        researchParaphrase: "各位賢士，我在某村某城某國，親自從佛陀聽聞、親自領受這項教法。",
        researchSummary: "漢譯《長阿含・遊行經》具體寫出「彼村、彼城、彼國」及「躬從佛聞、躬受是教」。",
        note: "與巴利本同樣列在第一條，情節結構一致。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:2.3–2.4",
        original: "‘sammukhā metaṁ, āvuso, bhagavato sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
        researchParaphrase: "這是我親面自世尊聽聞與領受的法、律與導師教誡。",
        researchSummary: "置於一般法會開示而非涅槃遊行前夕，核心措辭與 DN 16 平行。",
        note: "證明四大教法審查原則不限於臨終場合。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "PARALLEL",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.5",
        accessState: "PARTIAL_WITNESS",
        original: "saṁmukhaṁ me bhagavato ’ntikāc chrutaṁ saṁmukham udgṛhītam ayaṁ dharmo ’yaṁ vinaya idaṁ śāstuḥ śāsanam ||",
        researchParaphrase: "我親自於世尊座前聽聞、親自受持：這是法、這是律、這是導師之教。",
        researchSummary: "此校本與巴利第一種受法來源在題旨及部分詞根上平行；現有正規化節錄不表示所有字形均直接見於寫本。",
        note: "由 Waldschmidt 校勘自吐魯番寫本片段復原；個別斷簡標點依 SuttaCentral 電子版。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 GRETIL 2020-07-31 電子版 24.5 的受持、法等字詞有括號復原；不得由整齊的正規化節錄反推完整寫本。"
      })
    }
  },
  {
    unitId: "A02",
    claimId: "C01-001",
    heading: "第二教法來源：某處「合住僧團」與長老上首",
    glossZh: "saṅgha／和合眾僧是指在特定住處共同生活的比丘集體，並非現代俗語所稱「一棟廟」。",
    terms: ["saṅgho", "和合眾僧", "bhikṣusaṁghaḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.9.2–4.9.4",
        original: "‘amukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho. Tassa me saṅghassa sammukhā sutaṁ sammukhā paṭiggahitaṁ, ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
        researchParaphrase: "在名叫某處的住處，有一個包含長老與上首在內的僧團共同居住；我親面從該僧團聽聞領受。",
        researchSummary: "第二種宣稱來源訴諸地方共住僧團集體共識，仍需經律查核。",
        note: "指人員組成的僧團（saṅgha），非建築物本身。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c14–16",
        original: "「我於彼村、彼城、彼國，和合眾僧、多聞耆舊，親從其聞，親受是法、是律、是教。」",
        researchParaphrase: "我在某村城國中，從當地的和合眾僧與多聞耆舊長老親耳聽聞並領受此法、律與教言。",
        researchSummary: "漢譯使用「和合眾僧、多聞耆舊」來對應僧團與上座長老之義。",
        note: "經實讀 CBETA/SuttaCentral T01 17c15 確認：絕無「整間大廟」說法。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:4.2–4.4",
        original: "‘asukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho. Tassa me saṅghassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
        researchParaphrase: "同 DN 16：某住處有長老與上首之僧團共住，親面從彼僧團聽聞領受。",
        researchSummary: "與 DN 16 同為僧團轉述，但此版用 asukasmiṁ，DN 16 用 amukasmiṁ。",
        note: "集體背書不能代替文本比對。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.10–24.11",
        accessState: "PARTIAL_WITNESS",
        original: "amuṣminn āvāse mahān bhikṣusaṁghaḥ prativasati sasthaviraḥ sapramokṣaḥ || saṁmukhaṁ me tasya mahato bhikṣusaṁghasyāntikāc chrutaṁ saṁmukham udgṛhītam ayaṁ dharmo ’yaṁ vinaya idaṁ śāstuḥ śāsanaṁ ||",
        researchParaphrase: "某住處住有包含上座與領導者在內的大比丘僧團，我親面從該大比丘僧團座前聽聞受持。",
        researchSummary: "此校本有 mahān（大）修飾比丘僧團；與巴利版本並讀可見措辭不同，但不能據此判定哪方增刪。",
        note: "與巴利 saṅgho sathero sapāmokkho 對應明確。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 GRETIL 24.10–11：僧團資格及大部分受法句位於括號內；不是完整保存的逐字寫本。"
      })
    }
  },
  {
    unitId: "A03",
    claimId: "C01-001",
    heading: "第三教法來源：「多位」長老（注意：DA 2 不含「持摩夷」）",
    glossZh: "巴利與梵文作 sambahulā（「多位」，複數，並無固定三人），而法藏部漢譯 DA 2 實為「持法、持律、持律儀者」，切勿把巴利「摩呾理迦（mātikā）」強填進 DA 2 原文。",
    terms: ["sambahulā", "持律儀者", "mātṛkādharāḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.10.2–4.10.4",
        original: "‘amukasmiṁ nāma āvāse sambahulā therā bhikkhū viharanti bahussutā āgatāgamā dhammadharā vinayadharā mātikādharā. Tesaṁ me therānaṁ sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
        researchParaphrase: "某住處住有多位（sambahulā）長老比丘，多聞、熟習阿含傳承、持法、持律、持摩呾理迦（論母）。",
        researchSummary: "巴利明確指複數多位長老，並以四項專長（熟阿含・持法・持律・持論母）標定資格，並無「三位」數字限制。",
        note: "比較時可特別注意「mātikā（論母／綱目）」一詞在此處與漢譯 DA 2 的用詞分歧。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c26–29",
        original: "「我於彼村、彼城、彼國，眾多比丘持法、持律、持律儀者，親從其聞，親受是法、是律、是教。」",
        researchParaphrase: "我在彼處親從「眾多比丘持法、持律、持律儀者」聽聞並受持此法、律、教。",
        researchSummary: "法藏部漢譯作「眾多比丘持法、持律、持律儀者」，並不見巴利本 mātikā 或摩夷一詞。",
        note: "R8.1 逐字修正重點：經實查 T01 17c27–28 原文是「持律儀者」，過去筆記曾誤填摩夷／論母，現已依實際大藏經字句更正。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:6.2–6.4",
        original: "‘asukasmiṁ nāma āvāse sambahulā therā bhikkhū viharanti bahussutā āgatāgamā dhammadharā vinayadharā mātikādharā. Tesaṁ me therānaṁ sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
        researchParaphrase: "某住處住有多位多聞、熟習傳承、持法持律持論母的長老比丘，親從彼等聽聞。",
        researchSummary: "第三類皆指多位長老；此版用 asukasmiṁ，DN 16 用 amukasmiṁ。",
        note: "同為 sambahulā therā 複數用法。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.16–24.17",
        accessState: "PARTIAL_WITNESS",
        original: "amuṣminn āvāse saṁbahulā bhikṣavaḥ prativasanti sūtradharā vinayadharā mātṛkādharāḥ || saṁmukhaṁ me teṣāṁ saṁbahulānāṁ bhikṣūṇām antikāc chrutaṁ saṁmukham udgṛhītam ayaṁ dharmo ’yaṁ vinaya idaṁ śāstuḥ śāsanaṁ",
        researchParaphrase: "某住處住有多位比丘，持契經（sūtradharā）、持律、持母（mātṛkādharāḥ），我親面從彼等聽聞受持。",
        researchSummary: "此校本以多位比丘、持經、持律及持母作為受法來源；其中持母等字詞屬校本復原範圍，不能宣稱直接見於原卷。",
        note: "巴利作 therā dhammadharā，梵本作 bhikṣavaḥ sūtradharā，漢譯 DA 2 作持法持律持律儀者，三語各有實據異文。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 GRETIL 24.16 有復原括號，24.17 整段在括號內；與巴利、漢譯比較須保留此不同證據層次。"
      })
    }
  },
  {
    unitId: "A04",
    claimId: "C01-001",
    heading: "第四教法來源：「一位」通達長老（含 SF 245 殘缺註記）",
    glossZh: "第四類仍要求經、律專長（而非俗世名氣）；且 SF 245 該處校本明標省略符號殘簡，不得腦補還原。",
    terms: ["eko thero", "一比丘", "sthaviraḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.11.2–4.11.4",
        original: "‘amukasmiṁ nāma āvāse eko thero bhikkhu viharati bahussuto āgatāgamo dhammadharo vinayadharo mātikādharo. Tassa me therassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
        researchParaphrase: "某住處住有一位多聞、熟習阿含、持法、持律、持論母的長老比丘，我親從這位長老聽聞。",
        researchSummary: "即使搬出單一博學長老權威，一樣不可跳過查驗。",
        note: "經文強調的是「多聞、熟習阿含、持法律論母」的專業資格，不是公眾名聲。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 18a10–12",
        original: "「我於彼村、彼城、彼國，一比丘持法、持律、持律儀者，親從其聞，親受是法、是律、是教。」",
        researchParaphrase: "我在彼處親從一位持法、持律、持律儀的比丘聽聞領受。",
        researchSummary: "與第三大教法對稱，唯將「眾多比丘」改為「一比丘」，同樣作「持律儀者」。",
        note: "核對 T01 18a10–12 確認完全不含摩夷或論母字樣。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:8.2–8.4",
        original: "‘asukasmiṁ nāma āvāse eko thero bhikkhu viharati bahussuto āgatāgamo dhammadharo vinayadharo mātikādharo. Tassa me therassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
        researchParaphrase: "同 DN 16 第四教法：一位多聞持法持律持論母長老。",
        researchSummary: "巴利雙經一致使用 eko thero。",
        note: "同樣不允許因個人威望而免除經律比對。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.22–24.23 / 24.45–46",
        accessState: "PARTIAL_WITNESS",
        original: "amuṣminn āvāse bhikṣuḥ prativasati sthaviraḥ … = 24.45 || saṁmukhaṁ me tasya bhikṣor antikāc chrutaṁ saṁmukham udgṛhītam ayaṁ dharmo ’yaṁ vinaya idaṁ śāstuḥ śāsanaṁ ||",
        researchParaphrase: "某住處有一位上座比丘（資格頭銜在此校本以點列及互見段號處理）；說法者聲稱從他面前聽聞受持。",
        researchSummary: "24.22 與 24.45 互見且皆有點列；不能由其他傳本推補確切專長數、用語或未印出的原卷字形。",
        note: "此處保留校本略號與互見段號，不把略寫當成寫本缺字的直接證明。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 已查 GRETIL 24.22–23、24.45–46；後者同樣保留點列及互見，並非前者遺缺的獨立完整補本。"
      })
    }
  },
  {
    unitId: "A05",
    claimId: "C01-001",
    heading: "首要審慎態度：既不立即讚歎、也不立即斥責毀謗",
    glossZh: "面對以上任何一位來客或傳承主張，第一個動作都是懸置情緒性反應、專心記清文句。",
    terms: ["abhinanditabbaṁ", "不應不信", "notsāhayitavyaṁ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.4–4.8.5",
        original: "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ. Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
        researchParaphrase: "比丘們，對該位比丘的話既不應欣喜讚歎（neva abhinanditabbaṁ），也不應斥拒反對（nappaṭikkositabbaṁ）；應善巧記取那些字詞與文句。",
        researchSummary: "要求先行懸置好惡態度並精確記錄待查話語。",
        note: "直接盲信與直接斥罵皆違背此原則。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c04–05",
        original: "從其聞者，不應不信，亦不應毀，當於諸經推其虛實，",
        researchParaphrase: "聽聞者不應立刻否定或不信任，也不應毀謗嘲諷，而應放到諸經中推究虛實。",
        researchSummary: "「不應不信，亦不應毀」忠實保存懸置預斷的精神。",
        note: "後接直接進入「於諸經推其虛實」。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:2.5–2.6",
        original: "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ. Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte otāretabbāni, vinaye sandassetabbāni.",
        researchParaphrase: "不欣讚亦不斥拒，善巧記清文句（padabyañjanāni）。",
        researchSummary: "與 DN 16 用字同源一致。",
        note: "強調先記清楚原本句子而非先入為主反應。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.2; 24.6",
        accessState: "PARTIAL_WITNESS",
        original: "tasmāt tarhi ta ānanda bhikṣubhiḥ sūtrāntapratisaraṇair bhavitavyaṁ na pudgalapratisaraṇaiḥ || tasya bhikṣavas tan notsāhayitavyaṁ nāvasādayitavyam || anutsāhayitvānavasādayitvā śrotram avadhāya tāni padavyaṁjanāny udgṛhya",
        researchParaphrase: "阿難！因此比丘們應「以契經為依止，不以個人為依止」……既不應附和讚許，也不應貶抑斥責；傾耳諦聽、記取彼等字詞句義。",
        researchSummary: "此校本在 24.2 先提出依經不依人的表述；24.6 另述不先附和或貶斥及聽取字句。兩處非連續引文，不據此推斷形成先後。",
        note: "此校本見「依經莫依人」表述；單憑此處無法確定其形成先後。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 24.2 與 24.6 分開定位；現有節錄拼接二處，不能當作一段連續原文。"
      })
    }
  },
  {
    unitId: "A06",
    claimId: "C01-001",
    heading: "核對基準：經、律（巴利二項）／經、律、法（漢）／經、律、法性（梵）",
    glossZh: "各傳統在此揭示關鍵基準差異：巴利列二項，漢譯 DA 2 列「諸經・律・法」，梵本 SF 245 列「sūtra・vinaya・dharmatā」。",
    terms: ["sutte", "vinaye", "依法", "dharmatāṁ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.5",
        original: "Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
        researchParaphrase: "須將該文句放入「經（sutta）」中比對會通、並在「律（vinaya）」中對照察看。",
        researchSummary: "巴利系明列「經」與「律」兩項核對尺度。",
        note: "此時 sutta 指早年共有口傳核心，尚非指印刷大藏經。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c05–06",
        original: "當於諸經推其虛實，依律、依法究其本末。",
        researchParaphrase: "應在公認諸經中推究真偽虛實，並依循戒律與根本法義追究本末。",
        researchSummary: "漢譯明列「諸經・依律・依法」三項基準。",
        note: "多出「依法」一項，顯示部派對檢驗標準的進一步闡明。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:2.6",
        original: "Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte otāretabbāni, vinaye sandassetabbāni.",
        researchParaphrase: "與 DN 16 同為「於經比對（otāretabbāni / osāretabbāni）、於律檢視」。",
        researchSummary: "動詞拼寫僅微異（otāretabbāni vs osāretabbāni），實質維持經、律兩項基準。",
        note: "不包含後代「阿毘曇／論藏」於此公式中。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.6; 24.29",
        accessState: "PARTIAL_WITNESS",
        original: "sūtre ’vatārayitavyaṁ vinaye sandarśayitavyaṁ || yadi sūtre ’vatāryamāṇā vinaye sandarśyamānāḥ sūtre ’vataranti vinaye saṁdṛśyante dharmatāṁ ca na vilomayanti",
        researchParaphrase: "放入契經中比對、在律中顯現檢查；若確能於經會通、於律可見，且「不違背法性（dharmatāṁ ca na vilomayanti）」……",
        researchSummary: "24.6 是不合經律並違法性的否定條件；24.29 是會通經律、不違法性的肯定條件。此欄節錄跨兩段，不可把兩者合成同一原句。",
        note: "可對讀漢譯「依法」與有部梵本 dharmatā 之間可能的思想呼應。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 GRETIL 24.6、24.29 均有復原括號；24.29 的肯定條件不可反填 24.6 的否定條件。"
      })
    }
  },
  {
    unitId: "A07",
    claimId: "C01-001",
    heading: "比對不合的處置：認定對方誤記，予以下放捨棄",
    glossZh: "若於經律不合，即認定並非世尊所說而是報告者或該師群誤領（duggahitaṁ / 謬受），莫受持而捨棄之。",
    terms: ["chaḍḍeyyātha", "捐捨之", "chorayitavyāḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.6–4.8.9",
        original: "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni na ceva sutte osaranti, na ca vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
        researchParaphrase: "若經此對照既不會通於經、也不見於律，便應下定判斷：這確定非世尊親說，而是該位比丘誤領誤記了，從而將其捨棄。",
        researchSummary: "不歸咎對方存心造偽，而斷定是傳述失誤並予以捨棄（chaḍḍeyyātha）。",
        note: "對待四種來源的拒絕判準皆同。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c06–10",
        original: "若其所言非經、非律、非法，當語彼言：『佛不說此，汝謬受耶！……賢士！汝莫受持，莫為人說，當捐捨之。』",
        researchParaphrase: "若其話語非經、非律、非法，應當指出：「佛陀沒這麼說，是你聽錯領受誤解了吧！賢士請不要受持、也不要轉傳他人，應當捨棄。」",
        researchSummary: "明確禁止受持與再度轉傳（莫受持、莫為人說）。",
        note: "核對 T01 17c06–10 原文逐字無誤（中間省略行字已用刪節號標明）。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:2.7–2.10",
        original: "Tāni ce sutte otāriyamānāni vinaye sandassiyamānāni na ceva sutte otaranti na vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ arahato sammāsambuddhassa; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
        researchParaphrase: "如是，比丘們，你們應當捨棄此說。",
        researchSummary: "結語與 DN 16 全同。",
        note: "對應 AN 4.180 全經四輪結語。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "PARALLEL",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.7–24.8；24.13、24.19、24.25（另三種來源）",
        accessState: "PARTIAL_WITNESS",
        original: "addhāyuṣmann ime dharmā na bhagavatā bhāṣitāḥ || āyuṣmatā vā ime dharmā durgṛhītās… nāyaṁ dharmo nāyaṁ vinayo nedaṁ śāstuḥ śāsanam iti viditvā chorayitavyāḥ ||",
        researchParaphrase: "具壽啊！此等法確非世尊所說，或是尊者誤領受了……知非我法、非律、非導師教，應當捨棄（chorayitavyāḥ）。",
        researchSummary: "24.7–8 對第一種來源作不受持處置；24.13、19、25 則分述另三種來源可能自認所說為法與律，實際卻不相合。",
        note: "對人性犯錯留有寬容而不輕率指控惡意詐欺。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 另三種來源的相關句子須另核 24.13、19、25；不在本欄 24.7–8 的正規化節錄中。"
      })
    }
  },
  {
    unitId: "A08",
    claimId: "C01-001",
    heading: "比對相合的處置：認可受持（屬教內一致判準）",
    glossZh: "相合時許為善領受並予以記持；這表示當代傳承群體內部的法義確認，非現代錄音級歷史實證。",
    terms: ["suggahitaṁ", "慎勿捐捨", "dhārayitavyāḥ"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.10–4.8.13",
        original: "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni sutte ceva osaranti, vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ; imassa ca bhikkhuno suggahitan’ti. Idaṁ, bhikkhave, paṭhamaṁ mahāpadesaṁ dhāreyyātha.",
        researchParaphrase: "若經比對既會通於經、也符合律，便認定：「這確是世尊所說，這位比丘領受無誤」，你們當記持此第一大教法。",
        researchSummary: "確立與經律一致即可納為僧團共有教誡。",
        note: "應注意：在佛教史研究上，這是「教義相容性審查」，不同於現場錄音實證。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c10–13",
        original: "若其所言依經、依律、依法者，當語彼言：『汝所言是真佛所說……賢士！汝當受持，廣為人說，慎勿捐捨。』",
        researchParaphrase: "若符合經、律、法，應肯定其合乎真佛所教之旨，並受持流通、切勿輕棄。",
        researchSummary: "對稱四輪收結，強調確定合乎法理後亦負有傳播義務（廣為人說）。",
        note: "文字經 CBETA / SuttaCentral DA 2 核實。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:3.6–3.9",
        original: "Tāni ce sutte otāriyamānāni vinaye sandassiyamānāni sutte ceva otaranti vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ arahato sammāsambuddhassa; imassa ca bhikkhuno suggahitan’ti. Idaṁ, bhikkhave, paṭhamaṁ mahāpadesaṁ dhāreyyātha.",
        researchParaphrase: "比丘們，你們應記持此第一大教法。",
        researchSummary: "與 DN 16 同款結語。",
        note: "全經共分四段平行對稱完結。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "PARALLEL",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.30–24.31；24.29、24.36、24.50–24.52（上下文與異讀）",
        accessState: "PARTIAL_WITNESS",
        original: "addhāyuṣmann ime dharmā bhagavatā bhāṣitāḥ || āyuṣmatā ceme dharmāḥ sugṛhītās… ayaṁ dharmo ’yaṁ vinaya idaṁ śāstuḥ śāsanam iti viditvā dhārayitavyāḥ ||",
        researchParaphrase: "尊者所言諸法確屬世尊所說、善巧受持……當作如來真法、律與教誡而持誦之。",
        researchSummary: "此校本先列四種不相合處置（24.4–26），再列四種相合處置（24.27–49），末段總結（24.50–52）；不同於巴利按受法來源各自列出正反處置。",
        note: "三種語言的四個見證文本可交叉對讀；DN 16 與 AN 4.180 同屬巴利傳承，不是兩個獨立部派。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 GRETIL 24.36 在第二種來源的肯定處置段保留讀文 na saṃdṛśyante（否定詞）；24.29、24.30 則呈肯定讀文。只記錄電子校本所見，不擅改為肯定式，不判定是抄本異讀、編校或數位轉錄問題；須復核紙本校記與寫本。"
      })
    }
  },
  {
    unitId: "A09",
    claimId: "C01-003",
    heading: "獨立識別之非同源「四大」規範：EA 28.5、律藏 Kd 6 與後世「四依」",
    glossZh: "為防範資料汙染，此單元將各自獨立的三大體系分別立欄標明出處，絕不塞入 DN 16／DA 2／AN 4.180／SF 245 欄位中！",
    terms: ["EA 28.5", "阿毘曇", "Kd 6"],
    standaloneWitnesses: [
      {
        sutraId: "EA 28.5 (T02, no. 125)",
        edition: "CBETA 大正藏《增壹阿含經》卷20（僧伽提婆 397–398 CE 譯改）",
        locator: "T02, no. 125, 652b13–653a18",
        sourceUrl: "https://suttacentral.net/ea28.5/lzh/taisho",
        accessState: "PRIMARY_CHECKED",
        relation: "RELATED_NOT_PARALLEL",
        sourceKind: "VERBATIM_CANON",
        original: "爾時，世尊告諸比丘：「今有四大廣演之義。云何為四？所謂契經、律、阿毘曇、戒，是謂為四。比丘當知，若有比丘從東方來……當向彼比丘說契經、布現律、分別法。……設不與契經、律、阿毘曇相應者，當報彼人作是語：『卿當知之，此非如來所說。……』」",
        researchParaphrase: "漢譯《增壹阿含經》28.5 談的是「東南西北四方來僧」，核對基準卻列出「契經、律、阿毘曇（Abhidharma）、戒」，且對南方來者提示「當取彼義勿受經本」。",
        researchSummary: "結構與 DN 16 四大教法完全不同，甚至已明文出現後期「阿毘曇／三藏」概念，是研究後期編輯層次極明確的反例證據。",
        note: "已獨立分欄，不與 DA 2 或巴利 DN 16 硬湊成同一組。",
        conclusion: "《增壹阿含》明顯摻入後期教團論藏觀念，不可當作與 DN 16 全等之最古版本。"
      },
      {
        sutraId: "Vinaya Mahāvagga Kd 6 (Bhesajjakkhandhaka §40)",
        edition: "Mahāsaṅgīti (PTS Vin 1.250–251)",
        locator: "pli-tv-kd6:40.1.4–40.1.7 (PTS 1.250–251)",
        sourceUrl: "https://suttacentral.net/pli-tv-kd6",
        accessState: "PRIMARY_CHECKED",
        relation: "RELATED_NOT_PARALLEL",
        sourceKind: "VERBATIM_CANON",
        original: "“Yaṁ, bhikkhave, mayā ‘idaṁ na kappatī’ti appaṭikkhittaṁ tañce akappiyaṁ anulometi, kappiyaṁ paṭibāhati, taṁ vo na kappati. Yaṁ, bhikkhave, mayā ‘idaṁ na kappatī’ti appaṭikkhittaṁ tañce kappiyaṁ anulometi, akappiyaṁ paṭibāhati, taṁ vo kappati.”",
        researchParaphrase: "比丘們！凡我雖未逐一指名「此不許」，但若該物在性質上順從「不開許物（akappiya）」而違背「開許物（kappiya）」者，對你們便不開許；反之順從開許物者，即屬開許。",
        researchSummary: "律藏《大品・藥犍度》同名「四種廣判標準（Cattāro mahāpadesā）」，用途是類推判斷未列明食物藥品的戒律開許，不是審查教義是否為佛說。",
        note: "核對 E04B 完整檢索；嚴防「同名 mahāpadesa 即混為同一事件」誤讀。",
        conclusion: "同名術語在律藏中另有完全不同的實務律制定義。"
      },
      {
        sutraId: "四依公式（Catvāri Pratisaraṇāni）",
        edition: "諸阿毘達磨論書、涅槃經等後期系統（見印順 Y0033／Lamotte 1949）",
        locator: "E04C（印順《原始佛教聖典之集成》及 Lamotte 1949 書目條目）",
        sourceUrl: "https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/assessingyinshun.pdf",
        accessState: "CATALOG_ONLY",
        relation: "RELATED_NOT_PARALLEL",
        sourceKind: "UNOBTAINED_OR_FRAGMENT",
        original: null,
        researchParaphrase: "後代論藏與大乘文獻廣泛流傳「依法不依人、依義不依語、依智不依識、依了義經不依不了義經」四依公式。",
        researchSummary: "與早期經藏以「經與律字句比對（padabyañjana）」不同，四依體現後世解釋學與義理優先轉向；因專著全本尚未完成逐頁核對，原典引文保持 null。",
        note: "未取得合乎逐句引證條件的早年平行寫本原文，誠實顯示存取狀態為 CATALOG_ONLY。",
        conclusion: "不可將後世成熟的「四依」公式直接當作公元前五世紀 DN 16／DA 2 原文。"
      }
    ]
  },
  {
    unitId: "A10",
    claimId: "C01-002",
    heading: "方法界線澄清：古代僧團一致性審查 ≠ 現代歷史學實物斷代",
    glossZh: "檢驗來客是否合乎當時共許「經與律」，只能證明早期重視文本一致，不直接證明某段文字是公元前五世紀逐字錄音；「證據不足」屬現代史學補充選項。",
    terms: ["niṭṭhamettha gantabbaṁ", "依諸經", "sūtrāntapratisaraṇair"],
    cells: {
      "dn16-pi": makeCell({
        witnessKey: "dn16-pi", witness: W["dn16-pi"], relation: "ABSENT_IN_CHECKED_SCOPE",
        sourceKind: "VERBATIM_CANON", locator: "dn16:4.8.6–4.8.12",
        original: "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni na ceva sutte osaranti, na ca vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha. Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni sutte ceva osaranti, vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ; imassa ca bhikkhuno suggahitan’ti.",
        researchParaphrase: "原經文僅設二元處置：「確非世尊所說（捨棄）」與「確屬世尊所說（受持）」，並未另設現代「證據不足先保留」選項。",
        researchSummary: "第 01 站互動工作台案卷丙補充的「證據不足先保留」，屬於現代歷史與資訊識別延伸練習，已明確標註非原典原有第三分支。",
        note: "嚴防現代教育延伸假借古經原文名義。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob 639428bc657a1550d612d7f2638b127d291a6a5f；僅合併段落空白）。",
        conclusion: "古經機制建立「程序審查」，現代歷史學則須在此基礎上補進物證與檔案測年。"
      }),
      "da2-lzh": makeCell({
        witnessKey: "da2-lzh", witness: W["da2-lzh"], relation: "VARIANT",
        sourceKind: "VERBATIM_CANON", locator: "T01, no. 1, 17c05–06",
        original: "當於諸經推其虛實，依律、依法究其本末。",
        researchParaphrase: "當時僧團據以為準的「諸經」乃是尚未印刷定本前的地域群體共有口傳。",
        researchSummary: "當共有誦本自身亦歷經編輯擴充時，單靠合乎後代經本仍不足以推斷「全經自佛陀親口一字未改」。",
        note: "同源文獻（P1）屬於相關分支的共有證詞，不等於彼此各自獨立無關的旁證。",
        conclusion: "需搭配第 08 站碑銘年代實物與第 09 站口傳研究一併讀取。"
      }),
      "an4-180-pi": makeCell({
        witnessKey: "an4-180-pi", witness: W["an4-180-pi"], relation: "PARALLEL",
        sourceKind: "VERBATIM_CANON", locator: "an4.180:9.11",
        original: "Ime kho, bhikkhave, cattāro mahāpadesā”ti.",
        researchParaphrase: "比丘們，此即所謂四種大教法。",
        researchSummary: "Sujato 等討論指出當時 sutta 主要指向早期共有法義誦本核心，並非今日定版全部尼柯耶目錄。",
        note: "不能因 AN 4.180 與 DN 16 字句平行，就雙重計算為兩名互不關聯的獨立歷史見證人。 原文直接擷取 SuttaCentral Mahāsaṅgīti 指定段落（Git blob d6dbd39fef628d3aa44cacf5cdc51d46be15907d；僅合併段落空白）。",
        conclusion: "確認早期重視文本一致性的態度極為可信，但其核對樣本仍有時代範圍限制。"
      }),
      "sf245-sa": makeCell({
        witnessKey: "sf245-sa", witness: W["sf245-sa"], relation: "VARIANT",
        sourceKind: "SCHOLARLY_TRANSLITERATION", locator: "Wal 24.2",
        accessState: "PARTIAL_WITNESS",
        original: "tasmāt tarhi ta ānanda bhikṣubhiḥ sūtrāntapratisaraṇair bhavitavyaṁ na pudgalapratisaraṇaiḥ ||",
        researchParaphrase: "應依契經（原則文本），不依個人名聲權威。",
        researchSummary: "四大教法共同支持不以轉述者身分免除查證；本欄是現代綜合導讀，24.2 的依經不依人不能直接等同後世完整四依，也不能據此證明逐字佛說。",
        note: "全部出處串聯見 E01, E02, E03, E04, E04B, E04C。 既有正規化校本節錄，不是寫本逐字轉寫；2026-12-02 參照 GRETIL Waldschmidt 第24章部分段落（含括號復原、略號及互見），尚未核寫本影像、全章逐字轉寫或全部校記。 24.2 與 24.52 為首尾相關表述；所核電子校本不是獨立部派系譜或佛世實錄。",
        conclusion: "可高度確立早期僧團確實擁有反個人盲從之審查規則。"
      })
    }
  }
];

function extraCell({
  label, sutraId, edition, locator, sourceUrl, accessState, sourceKind,
  original = null, publishedTranslation = null, researchParaphrase, note = "", conclusion = null
}) {
  return {
    label, sutraId, edition, locator, sourceUrl, accessState, sourceKind,
    original, publishedTranslation, researchParaphrase, note, conclusion
  };
}

export const EXTRA_PARALLELS = [
  {
    sectionId: "drum-parallels",
    station: 2,
    claimId: "C02-001",
    heading: "S02 古鼓譬喻：巴利 SN 20.7 vs 漢譯《雜阿含》SA 1258 逐字對讀",
    honestyNote: "兩本均已直接全文核對 SuttaCentral 原文（PRIMARY_CHECKED）；尚無可核對之同經梵文或犍陀羅完整平行本，絕不補造第三欄。",
    rows: [
      {
        unit: "古鼓原本與歷次修補差異（木楔替換 vs 牛皮纏縛）",
        rel: "VARIANT",
        w1: extraCell({
          label: "巴利《相應部》SN 20.7 Āṇisutta",
          sutraId: "SN 20.7",
          edition: "Mahāsaṅgīti (PTS SN 2.266–267)",
          locator: "sn20.7:1.2–1.5",
          sourceUrl: "https://suttacentral.net/sn20.7",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "“Bhūtapubbaṁ, bhikkhave, dasārahānaṁ ānako nāma mudiṅgo ahosi. Tassa dasārahā ānake ghaṭite aññaṁ āṇiṁ odahiṁsu. Ahu kho so, bhikkhave, samayo yaṁ ānakassa mudiṅgassa porāṇaṁ pokkharaphalakaṁ antaradhāyi. Āṇisaṅghāṭova avasissi.”",
          researchParaphrase: "從前陀舍羅訶族有面名叫阿能訶的大鼓，鼓身裂開時眾人就楔入一根木楔；終於有一天，古鼓原本的木材完全消失，只剩下一堆木楔聚合體。",
          note: "譬喻主軸為「原本實質被新材料一塊塊悄悄替換殆盡」。"
        }),
        w2: extraCell({
          label: "漢譯《雜阿含》SA 1258",
          sutraId: "SA 1258 (T02, no. 99)",
          edition: "CBETA 大正藏 第二冊（求那跋陀羅譯）",
          locator: "T02, no. 99, 345b03–08",
          sourceUrl: "https://suttacentral.net/sa1258/lzh/taisho",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "「過去世時，有一人名陀舍羅訶，彼陀舍羅訶有鼓名阿能訶，好聲、美聲、深聲，徹四十里。彼鼓既久，處處裂壞。爾時，鼓士裁割牛皮，周匝纏縛；雖復纏縛，鼓猶無復高聲、美聲、深聲。彼於後時，轉復朽壞，皮大剝落，唯有聚木。」",
          researchParaphrase: "陀舍羅訶有面阿能訶鼓聲徹四十里，久裂後鼓匠割牛皮層層纏補，從此再也沒有原有美妙聲音，後來牛皮爛落、只剩聚木。",
          note: "可見修補材質（木楔 vs 牛皮）與喪失效果（原木替換 vs 聲音走樣剝落）在兩個傳承中各自獨立演化。",
          conclusion: "顯示兩本同根故事各有顯著工藝與隱喻變化，並皆將核心警惕指向後代專好辭藻（kavikatā kāveyyā／文辭綺飾世俗雜句）而疏遠深義。"
        })
      }
    ]
  },
  {
    "sectionId": "teacher-investigation",
    "station": 3,
    "claimId": "C03-001",
    "heading": "S03 觀察導師：MN 47《思察經》vs MA 186《求解經》",
    "honestyNote": "2026-11-30 重新讀回巴利 MN47 與 CBETA MA186 全段（PRIMARY_CHECKED）；長期善行共見，名聞／利養的問法及次序有差異，不冒稱逐句相同。應區分「經文中對宣稱圓滿覺悟者之檢驗」與「S03 現代教育課堂中觀察老師日常言行（含認錯示範）」兩層脈絡。 此輪另核對指定巴利段落，新增各段漢譯對應尚待獨立校勘。",
    "rows": [
      {
        "unit": "無法直探他心者如何透過眼耳查證言行",
        "rel": "PARALLEL",
        "w1": {
          "label": "巴利《中部》MN 47 Vīmaṁsakasutta",
          "sutraId": "MN 47",
          "edition": "Mahāsaṅgīti (PTS MN 1.317)",
          "locator": "mn47:2.1; mn47:4.1",
          "sourceUrl": "https://suttacentral.net/mn47",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "“vīmaṁsakena, bhikkhave, bhikkhunā parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā ‘sammāsambuddho vā no vā’ iti viññāṇāyā”ti. … “dvīsu dhammesu tathāgato samannesitabbo cakkhusotaviññeyyesu dhammesu",
          "publishedTranslation": null,
          "researchParaphrase": "無讀心神通（不知他人心行）的查驗比丘，應從眼睛看得見與耳朵聽得見兩類實際表現去長期察驗如來。",
          "note": "不鼓勵只聽自稱悟境或幻想讀心，主張眼見耳聞實績。",
          "conclusion": null
        },
        "w2": {
          "label": "漢譯《中阿含》MA 186《求解經》",
          "sutraId": "MA 186 (T01, no. 26)",
          "edition": "CBETA 大正藏 第一冊（僧伽提婆譯）",
          "locator": "T01, no. 26, 731b03–11",
          "sourceUrl": "https://suttacentral.net/ma186/lzh/taisho",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "「緣於彼意，不知他心如真者，當以二事求解如來，一者眼知色，二者耳聞聲。」",
          "publishedTranslation": null,
          "researchParaphrase": "若人無法如實知悉他人的內心狀態，應從看得到的舉止與聽得到的言辭兩項事實驗證。",
          "note": "隨後條目皆問成名與獲供養後之清淨行持是否一致。",
          "conclusion": "跨語共同確立「反對盲從、反對打開他人內心黑盒臆測、堅持長期眼耳驗證」。"
        }
      },
      {
        "unit": "名聞後的過患及非因恐懼而止息",
        "rel": "PRIMARY_PENDING",
        "w1": {
          "label": "巴利 MN47",
          "sutraId": "MN 47",
          "edition": "SuttaCentral Mahāsaṅgīti；bilara-data blob 59554b8bbb2d3f7ae4f34ff0573ef7031530b793",
          "locator": "mn47:7.3; mn47:8.3; mn47:9.3; mn47:10.8",
          "sourceUrl": "https://suttacentral.net/mn47",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "‘dīgharattaṁ samāpanno ayamāyasmā imaṁ kusalaṁ dhammaṁ, udāhu ittarasamāpanno’ti? ‘ñattajjhāpanno ayamāyasmā bhikkhu yasappatto, saṁvijjantassa idhekacce ādīnavā’ti? ‘abhayūparato ayamāyasmā, nāyamāyasmā bhayūparato; abhayūparatohamasmi, nāhamasmi bhayūparato, vītarāgattā kāme na sevāmi khayā rāgassā’ti.",
          "researchParaphrase": "依序詢問善法是否持久、成名後有無過患、是否出於恐懼而止息，以及因離貪不受用欲樂。",
          "note": "四處不連續段落；外在可觀察行為不等於證實內在動機。；原文快照：https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn47_root-pli-ms.json"
        },
        "w2": {
          "label": "漢譯及其他傳承對應待核",
          "sutraId": "尚待確認",
          "edition": "未確認漢譯平行本",
          "locator": "未完成獨立校勘",
          "sourceUrl": "https://cbetaonline.dila.edu.tw/",
          "accessState": "PRIMARY_PENDING",
          "sourceKind": "UNOBTAINED_OR_FRAGMENT",
          "original": null,
          "researchParaphrase": "本輪只核對指定巴利原文；對應關係待研究。",
          "note": "不得將現代漢語意譯當作古漢譯原典。"
        }
      }
    ]
  },
  {
    sectionId: "kalama-context",
    station: 4,
    claimId: "C04-001",
    heading: "S04《伽藍經》：巴利 AN 3.65 十項清單 vs 漢譯 MA 16 之真實結構差距",
    honestyNote: "兩本全文直接核對（PRIMARY_CHECKED）。十項「勿僅因…」清單實只見於巴利 AN 3.65，MA 16 並不載此十條；決不可將兩者混為一談。",
    rows: [
      {
        unit: "十條不單憑理由清單 vs 漢譯直接入三業因果結構",
        rel: "ABSENT_IN_CHECKED_SCOPE",
        w1: extraCell({
          label: "巴利《增支部》AN 3.65 Kesamuttisutta",
          sutraId: "AN 3.65",
          edition: "Mahāsaṅgīti (PTS AN 1.189)",
          locator: "an3.65:4.1–4.2",
          sourceUrl: "https://suttacentral.net/an3.65",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "Etha tumhe, kālāmā, mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena, mā takkahetu, mā nayahetu, mā ākāraparivitakkena, mā diṭṭhinijjhānakkhantiyā, mā bhabbarūpatāya, mā samaṇo no garūti.",
          researchParaphrase: "迦羅摩人！不要只因口耳相傳、傳統延續、流行轉述、藏經所載、邏輯推理、推論方法、表面理由、合於自己見解偏好、講者看似莊重可信、或是自己的導師尊長就直接認定。",
          note: "緊接第 4.2–4.3 節即以貪瞋癡、損害自他及智者稱譽／呵責作為判準。"
        }),
        w2: extraCell({
          label: "漢譯《中阿含》MA 16《伽藍經》",
          sutraId: "MA 16 (T01, no. 26)",
          edition: "CBETA 大正藏 第一冊（僧伽提婆譯）",
          locator: "T01, no. 26, 438c13–17",
          sourceUrl: "https://suttacentral.net/ma16/lzh/taisho",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "「伽藍！汝等自無淨智，為有後世，為無後世？……伽藍！當知諸業有三，因習本有。云何為三？伽藍！謂貪是諸業，因習本有。伽藍！恚及癡是諸業，因習本有。」",
          researchParaphrase: "漢譯並未出現「十種不單憑的理由」列舉，而是直接點破伽藍人沒有天眼淨智判定他派真偽，旋即轉入貪、恚、癡三不善業及五戒善法。",
          note: "且結尾「四安隱住處」首條亦作「有此世彼世，有善惡業報，我得此正見相應業」。",
          conclusion: "「十項檢驗清單」專屬於巴利 AN 3.65 結構特色，而兩本均以離貪瞋癡不害及四種安穩收束。"
        })
      }
    ]
  },
  {
    sectionId: "rahula-reflection",
    station: 5,
    claimId: "C05-001",
    heading: "S05 羅睺羅教誡：MN 61、MA 14 序列差異與拜拉特石刻第 6 行",
    honestyNote: "MN 61、MA 14 與拜拉特碑銘均直接查核原文（PRIMARY_CHECKED）；藏譯與梵本 SHT 49 未取全文，不強增欄位。",
    rows: [
      {
        unit: "銅盆四步示範：MN 61 與 MA 14 原文對照",
        rel: "VARIANT",
        w1: extraCell({
          label: "巴利《中部》MN 61 Ambalaṭṭhikarāhulovāda",
          sutraId: "MN 61",
          edition: "Mahāsaṅgīti (PTS MN 1.414–415)",
          locator: "mn61:3.1–6.4",
          sourceUrl: "https://suttacentral.net/mn61",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "Atha kho bhagavā parittaṁ udakāvasesaṁ udakādhāne ṭhapetvā āyasmantaṁ rāhulaṁ āmantesi: “passasi no tvaṁ, rāhula, imaṁ parittaṁ udakāvasesaṁ udakādhāne ṭhapitan”ti? … parittaṁ udakāvasesaṁ chaḍḍetvā … taṁ udakādhānaṁ nikkujjitvā … taṁ udakādhānaṁ ukkujjitvā …",
          researchParaphrase: "依序以少量餘水、將水倒棄、將盆倒覆（nikkujjitvā）、將空盆仰轉（ukkujjitvā）示範故意妄語無愧者修行空虛。",
          note: "固定版本：SuttaCentral bilara-data published Mahāsaṅgīti，blob dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3。MN61:7 王象、8 鏡喻、9–17 三業反省；引文省略處以 … 明示。"
        }),
        w2: extraCell({
          label: "漢譯《中阿含》MA 14《羅云經》",
          sutraId: "MA 14 (T01, no. 26)",
          edition: "CBETA 大正藏 第一冊（僧伽提婆譯）",
          locator: "T01, no. 26, 436a19–436b12",
          sourceUrl: "https://suttacentral.net/ma14/lzh/taisho",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "於是，世尊即取水器，瀉留少水已……盡瀉棄已……覆著地已……取此覆水器，發令仰已……謂知已妄言，不羞不悔，不慚不愧，羅云！彼亦無惡不作。是故，羅云！當作是學，不得戲笑妄言。",
          researchParaphrase: "四步次序（瀉留少水 → 盡瀉棄 → 覆著地 → 發令仰）與巴利相合。MA 14 先說王象（T01.436b12–27），再說偈頌（436b27–c06），而後鏡喻（436c07起）；非先偈頌再王象。",
          note: "固定 CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a，T/T01/T01n0026.xml，blob b663ce5abbfe76d84586569652780369f59a85af。引文省略處以 …… 明示；末句取 436b09–12。另參拜拉特石刻題旨 E11，不由碑銘推定故事細節。",
          conclusion: "拜拉特石碑證明公元前三世紀已將此「誠實勿戲笑妄語」教誡作為對羅睺羅教法的標誌典例。"
        })
      }
    ]
  },
  {
    "sectionId": "direction-tests",
    "station": 6,
    "claimId": "C06-001",
    "heading": "S06 八組方向、七項準則及 S07 守護真實：獨立巴利段落",
    "honestyNote": "依指定 bilara-data 版本逐段核對；不宣稱漢譯或全文跨部派校勘完成。",
    "rows": [
      {
        "unit": "AN 8.53 八組不符合教法的方向",
        "rel": "PRIMARY_PENDING",
        "w1": {
          "label": "巴利 AN8.53",
          "sutraId": "AN 8.53",
          "edition": "SuttaCentral Mahāsaṅgīti；bilara-data blob cbfd05579fa11582fcaa1da424cfbf97bc90a440",
          "locator": "an8.53:2.3; an8.53:2.4; an8.53:2.5; an8.53:2.6; an8.53:2.7; an8.53:2.8; an8.53:2.9; an8.53:2.10",
          "sourceUrl": "https://suttacentral.net/an8.53",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "‘ime dhammā sarāgāya saṁvattanti, no virāgāya; saṁyogāya saṁvattanti, no visaṁyogāya; ācayāya saṁvattanti, no apacayāya; mahicchatāya saṁvattanti, no appicchatāya; asantuṭṭhiyā saṁvattanti, no santuṭṭhiyā; saṅgaṇikāya saṁvattanti, no pavivekāya; kosajjāya saṁvattanti, no vīriyārambhāya; dubbharatāya saṁvattanti, no subharatāyā’ti,",
          "researchParaphrase": "增貪、繫縛、積聚、大欲、不知足、群聚、懈怠、難養。",
          "note": "連續八段；非覺悟量表。；原文快照：https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an8/an8.53_root-pli-ms.json"
        },
        "w2": {
          "label": "漢譯及其他傳承對應待核",
          "sutraId": "尚待確認",
          "edition": "未確認漢譯平行本",
          "locator": "未完成獨立校勘",
          "sourceUrl": "https://cbetaonline.dila.edu.tw/",
          "accessState": "PRIMARY_PENDING",
          "sourceKind": "UNOBTAINED_OR_FRAGMENT",
          "original": null,
          "researchParaphrase": "本輪只核對指定巴利原文；對應關係待研究。",
          "note": "不得將現代漢語意譯當作古漢譯原典。"
        }
      },
      {
        "unit": "AN 8.53 八組符合教法的方向",
        "rel": "PRIMARY_PENDING",
        "w1": {
          "label": "巴利 AN8.53",
          "sutraId": "AN 8.53",
          "edition": "SuttaCentral Mahāsaṅgīti；bilara-data blob cbfd05579fa11582fcaa1da424cfbf97bc90a440",
          "locator": "an8.53:3.2; an8.53:3.3; an8.53:3.4; an8.53:3.5; an8.53:3.6; an8.53:3.7; an8.53:3.8; an8.53:3.9",
          "sourceUrl": "https://suttacentral.net/an8.53",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "‘ime dhammā virāgāya saṁvattanti, no sarāgāya; visaṁyogāya saṁvattanti, no saṁyogāya; apacayāya saṁvattanti, no ācayāya; appicchatāya saṁvattanti, no mahicchatāya; santuṭṭhiyā saṁvattanti, no asantuṭṭhiyā; pavivekāya saṁvattanti, no saṅgaṇikāya; vīriyārambhāya saṁvattanti, no kosajjāya; subharatāya saṁvattanti, no dubbharatāyā’ti,",
          "researchParaphrase": "離貪、離結、減聚、少欲、知足、遠離、精進、易養。",
          "note": "喬達彌問答，連續八段。；原文快照：https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an8/an8.53_root-pli-ms.json"
        },
        "w2": {
          "label": "漢譯及其他傳承對應待核",
          "sutraId": "尚待確認",
          "edition": "未確認漢譯平行本",
          "locator": "未完成獨立校勘",
          "sourceUrl": "https://cbetaonline.dila.edu.tw/",
          "accessState": "PRIMARY_PENDING",
          "sourceKind": "UNOBTAINED_OR_FRAGMENT",
          "original": null,
          "researchParaphrase": "本輪只核對指定巴利原文；對應關係待研究。",
          "note": "不得將現代漢語意譯當作古漢譯原典。"
        }
      },
      {
        "unit": "AN 7.83 優波離問答的七項準則",
        "rel": "PRIMARY_PENDING",
        "w1": {
          "label": "巴利 AN7.83",
          "sutraId": "AN 7.83",
          "edition": "SuttaCentral Mahāsaṅgīti；bilara-data blob 66c3c08389d4ed9b394c2d8635e1d5e4eeb18ae1",
          "locator": "an7.83:2.3; an7.83:2.7",
          "sourceUrl": "https://suttacentral.net/an7.83",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "‘ime dhammā na ekantanibbidāya virāgāya nirodhāya upasamāya abhiññāya sambodhāya nibbānāya saṁvattantī’ti; ‘ime dhammā ekantanibbidāya virāgāya nirodhāya upasamāya abhiññāya sambodhāya nibbānāya saṁvattantī’ti;",
          "researchParaphrase": "是否導向厭離、離貪、止息、寂靜、證智、正覺、涅槃。",
          "note": "非連續正反兩段；不是 AN 8.53 第九項。；原文快照：https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/an/an7/an7.83_root-pli-ms.json"
        },
        "w2": {
          "label": "漢譯及其他傳承對應待核",
          "sutraId": "尚待確認",
          "edition": "未確認漢譯平行本",
          "locator": "未完成獨立校勘",
          "sourceUrl": "https://cbetaonline.dila.edu.tw/",
          "accessState": "PRIMARY_PENDING",
          "sourceKind": "UNOBTAINED_OR_FRAGMENT",
          "original": null,
          "researchParaphrase": "本輪只核對指定巴利原文；對應關係待研究。",
          "note": "不得將現代漢語意譯當作古漢譯原典。"
        }
      },
      {
        "unit": "MN 95 信念表述與守護真實",
        "rel": "PRIMARY_PENDING",
        "w1": {
          "label": "巴利 MN95",
          "sutraId": "MN 95",
          "edition": "SuttaCentral Mahāsaṅgīti；bilara-data blob 4d5d8f0ca60ccea46d464d3b684bfaf7b02e7b74",
          "locator": "mn95:15.3; mn95:15.4; mn95:15.5",
          "sourceUrl": "https://suttacentral.net/mn95",
          "accessState": "PRIMARY_CHECKED",
          "sourceKind": "VERBATIM_CANON",
          "original": "“Saddhā cepi, bhāradvāja, purisassa hoti; ‘evaṁ me saddhā’ti— iti vadaṁ saccamanurakkhati, na tveva tāva ekaṁsena niṭṭhaṁ gacchati:",
          "researchParaphrase": "可以如實說明自己的信念；不得僅憑信念作絕對結論。",
          "note": "連續三段；非六個現代例句的逐字原文。；原文快照：https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/sutta/mn/mn95_root-pli-ms.json"
        },
        "w2": {
          "label": "漢譯及其他傳承對應待核",
          "sutraId": "尚待確認",
          "edition": "未確認漢譯平行本",
          "locator": "未完成獨立校勘",
          "sourceUrl": "https://cbetaonline.dila.edu.tw/",
          "accessState": "PRIMARY_PENDING",
          "sourceKind": "UNOBTAINED_OR_FRAGMENT",
          "original": null,
          "researchParaphrase": "本輪只核對指定巴利原文；對應關係待研究。",
          "note": "不得將現代漢語意譯當作古漢譯原典。"
        }
      }
    ]
  },
  {
    sectionId: "early-core",
    station: 11,
    claimId: "C11-002",
    heading: "S11 五語傳統《無我相經》平行比對：SN 22.59 / SA 34 / 犍陀羅 Senior 22",
    honestyNote: "SN 22.59 與 SA 34 所列原文已直接核對（PRIMARY_CHECKED），本輪不宣稱全文逐字校勘；RS22.02 已讀正式校勘導讀及 Allon (2020) 指定研究段落；多語原典未全校，維持 CATALOG_ONLY，原文欄留空。",
    rows: [
      {
        unit: "五蘊非我常主宰推論：巴漢原典與犍陀羅校勘研究",
        rel: "PARALLEL",
        w1: extraCell({
          label: "巴利《相應部》SN 22.59 / 漢譯《雜阿含》SA 34",
          sutraId: "SN 22.59 & SA 34",
          edition: "Mahāsaṅgīti / CBETA T02, no. 99",
          locator: "sn22.59:2.1–2.5; T02, 7c14–18",
          sourceUrl: "https://suttacentral.net/sn22.59",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "SN 22.59: “Rūpaṁ, bhikkhave, anattā. Rūpañca hidaṁ, bhikkhave, attā abhavissa, nayidaṁ rūpaṁ ābādhāya saṁvatteyya… ｜ SA 34: 「色非有我。若色有我者，於色不應病、苦生，亦不得於色欲令如是、不令如是。」",
          researchParaphrase: "這是 SN 22.59 控制論證的段義；SA 34 共有無常、苦、非我的問答，但得／不得讀文須另保留。",
          note: "SA 34 T02.7c15–18 現存文字：有我時「亦不得」、無我時「亦得」。與巴利控制論證表面相反，保留原文，不擅改或推定其原因。"
        }),
        w2: extraCell({
          label: "大犍陀羅 Senior 22 (RS 22)／梵本／藏律",
          sutraId: "RS 22 (Aṇatvalakṣaṇa) / Mahāvastu / 根本有部律",
          edition: "University of Sydney, Journal of Gandhāran Buddhist Texts (2020)",
          locator: "RS22.02 r.8–30；Allon (2020), pp.214–233 (E17B)",
          sourceUrl: "https://doi.org/10.30722/JGBT.2020.001",
          accessState: "CATALOG_ONLY",
          sourceKind: "UNOBTAINED_OR_FRAGMENT",
          original: null,
          researchParaphrase: "研究段落對讀（非原文轉寫）：r.8–18 開首及五蘊不可任意控制的論證，部分文字需補復；r.19–24 無常、苦、變易與不應認為我；r.25–28 厭離、離欲、解脫，承接而無 §16–17 的過去未來現在等分類段；r.28–30 解脫敘事先於歡喜結語，與巴利 SN 22.59 的結尾順序有別。",
          note: "據 Allon (2020) VI.1–3：方括號表示不確定字，星號括號為據上下文補復，加號為缺字；不得把學者補字當作寫本墨跡。未親自驗讀全部影像及藏文，original 保留 null。",
          conclusion: "五語文獻共同見證五蘊非我論證，同時提醒不同傳統的文本組織與殘損界線。"
        })
      }
    ]
  },
  {
    sectionId: "heart-sutra-origin",
    station: 14,
    claimId: "C14-002",
    heading: "S14《心經》中段與《大品般若經》（T0223〈習應品〉）逐字核對",
    honestyNote: "T0223（卷1, 223a13–21）已實證對讀（E20）；Attwood (2020 Pacific World) 公開全文已讀（E20D）；Attwood (2021) 與 Nattier (1992) 為 ABSTRACT_ONLY，福井文雅為 CATALOG_ONLY。",
    rows: [
      {
        unit: "大品般若核心空性段 vs《心經》開首「度一切苦厄」差異",
        rel: "VARIANT",
        w1: extraCell({
          label: "羅什譯《摩訶般若波羅蜜經》（T0223, 404 CE）",
          sutraId: "T0223 卷1〈習應品〉",
          edition: "CBETA 大正藏 第八冊（鳩摩羅什譯）",
          locator: "T08, no. 223, 223a13–21",
          sourceUrl: "https://cbetaonline.dila.edu.tw/zh/T0223",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "「舍利弗！非色異空、非空異色，色即是空、空即是色，受想行識亦如是。舍利弗！是諸法空相，不生不滅、不垢不淨、不增不減……無苦集滅道，亦無智亦無得。」",
          researchParaphrase: "T0223 早於《心經》流行約兩百年即有此完整漢字核心句；同時 T0223 該段前後未有「觀自在菩薩……照見五蘊皆空，度一切苦厄」。",
          note: "為釐清漢地編輯回譯說（Nattier 1992 / Attwood 2020）最核心的文字重合區段。"
        }),
        w2: extraCell({
          label: "Attwood (2020) 轉述梵文 calque & 福井文雅異說",
          sutraId: "Pacific World (2020) / Nattier (1992) / 福井文雅",
          edition: "Shin-IBS Open Access / JIABS / 春秋社書目",
          locator: "Attwood 2020, pp. 159–176 (E20B / E20C / E20D)",
          sourceUrl: "https://www.shin-ibs.edu/documents/pwj4/1/4-9-Attwood.pdf",
          accessState: "ABSTRACT_ONLY",
          sourceKind: "RESEARCH_SUMMARY",
          original: null,
          researchParaphrase: "通行梵本缺「度一切苦厄」且出現對應《大品般若》『以無所得故』的 aprāptitvāt；但福井文雅 (1987/1994) 主張陀羅尼咒語傳統與摘錄解釋，且 2021 論文 22 點受阻未能讀全。",
          note: "研究綜述不可代替《心經》未讀日文／付費全論文原文，故 original 置為 null。",
          conclusion: "漢文編輯來源證據強，但確切成書人物、過程及是否存心偽作（knowing forgery）尚無學界單一共識。"
        })
      }
    ]
  },
  {
    sectionId: "china-adaptation",
    station: 15,
    claimId: "C15-001",
    heading: "S15 漢地適應：DN 31 / DA 16 早期孝道與 MN 55 三淨肉律條",
    honestyNote: "DN 31、DA 16 與 MN 55 已直接全文核對（PRIMARY_CHECKED）；Kieschnick (2005) 及 OUP 孝道專章為 ABSTRACT_ONLY。",
    rows: [
      {
        unit: "早期五事奉侍父母與三淨肉律文",
        rel: "PARALLEL",
        w1: extraCell({
          label: "巴利 DN 31《善生經》＆ 漢譯 DA 16",
          sutraId: "DN 31 / DA 16",
          edition: "Mahāsaṅgīti / CBETA T01, no. 1",
          locator: "dn31:28.1–2; T01, 71c08–12",
          sourceUrl: "https://suttacentral.net/dn31",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "DN 31: Pañcahi kho, gahapatiputta, ṭhānehi puttena puratthimā disā mātāpitaro paccupaṭṭhātabbā… ｜ DA 16: 「善生！夫為人子，當以五事敬順父母，云何為五？一者供奉能使無乏……」",
          researchParaphrase: "早在印度早期在家人規範中即明列子女五事敬養雙親（及父母五事關愛子女），顯示古印度佛教並非忽視人倫孝道。",
          note: "然而出家人離家遊行、不事家業與華人「無後為大」宗法仍引發衝突與後世重組。"
        }),
        w2: extraCell({
          label: "巴利《中部》MN 55《耆婆經》三淨肉開許",
          sutraId: "MN 55",
          edition: "Mahāsaṅgīti (PTS MN 1.369)",
          locator: "mn55:5.4–5.6",
          sourceUrl: "https://suttacentral.net/mn55",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "“Tīhi kho ahaṁ, jīvaka, ṭhānehi maṁsaṁ paribhoganti vadāmi. Adiṭṭhaṁ, asutaṁ, aparisaṅkitaṁ— imehi kho ahaṁ, jīvaka, tīhi ṭhānehi maṁsaṁ paribhoganti vadāmi.”",
          researchParaphrase: "佛陀答耆婆言：不曾親眼見為己殺、不曾耳聞為己殺、不懷疑為己而殺（三淨肉）者，允許受食。",
          note: "漢傳僧團全面吃素是六世紀梁武帝倡議至十世紀方穩固建立之中國演變（Religions 2025 / Kieschnick）。",
          conclusion: "不應拿漢地後世全面素食規範去批評依古律受持三淨肉的南傳比丘。"
        })
      }
    ]
  },
  {
    sectionId: "flower-sermon",
    station: 16,
    claimId: "C16-001",
    heading: "S16「拈花微笑」：四段原典、三組對讀與未取得的寫本",
    honestyNote: "四段漢文已直接讀取 CBETA 指定卷頁，保留原字（含□缺字），不把後世禪籍稱為早期佛說。所見差異是現存文本比較，不等於證明故事首次創作年或歷史上從未發生。敦煌原卷、《寶林傳》殘卷與部分研究專著仍有限制。",
    rows: [
      {
        unit: "早期寫本／殘卷：未取得的材料不補造",
        rel: "RELATED_NOT_PARALLEL",
        w1: extraCell({
  "label": "敦煌《壇經》S.5475",
  "sutraId": "Or.8210/S.5475",
  "edition": "大英圖書館 IDP",
  "locator": "S.5475",
  "sourceUrl": "https://idp.bl.uk/collection/C4D4682ACF944CAF9378F5C5701576A0/",
  "accessState": "CATALOG_ONLY",
  "sourceKind": "UNOBTAINED_OR_FRAGMENT",
  "original": null,
  "researchParaphrase": "早本與後世增編版本的關係仍須直接逐行對勘。",
  "note": "本輪未取得掃描原卷，不以1310年高麗刻本替代。"
}),
        w2: extraCell({
  "label": "《寶林傳》現存殘卷",
  "sutraId": "《寶林傳》",
  "edition": "801 年成書；現存殘卷目錄",
  "locator": "SEP Chan Buddhism / E24",
  "sourceUrl": "https://plato.stanford.edu/entries/buddhism-chan/",
  "accessState": "CATALOG_ONLY",
  "sourceKind": "UNOBTAINED_OR_FRAGMENT",
  "original": null,
  "researchParaphrase": "研究涉及西天祖師世系的形成。",
  "note": "原書殘缺；未取得完整可校電子版，不宣稱逐字查無。"
})
      },
      {
        unit: "1004年與1029／1036年：同一傳法敘事增加了什麼？",
        rel: "VARIANT",
        w1: extraCell({
  "label": "《景德傳燈錄》",
  "sutraId": "T51n2076",
  "edition": "CBETA 大正藏／卍續藏 XML 電子版",
  "locator": "T51, no. 2076, p. 205b27–29",
  "sourceUrl": "https://github.com/cbeta-git/xml-p5/blob/master/T/T51/T51n2076.xml",
  "accessState": "PRIMARY_CHECKED",
  "sourceKind": "VERBATIM_DOCUMENT",
  "original": "吾以清淨法眼涅槃妙心實相無相微妙正法將付於汝。汝當護持。并勅阿難副貳傳化無令斷絕。",
  "researchParaphrase": "此段記錄迦葉護持法與阿難協助傳化，該段未敘述拈花微笑。",
  "note": "已核對指定段落，來源 Git blob 6a79cc0fcdc351f192054a74c027725dac3a98d4。電子版屬現存版本見證，並非原作者手稿或佛世錄音。"
}),
        w2: extraCell({
  "label": "《天聖廣燈錄》",
  "sutraId": "X78n1553",
  "edition": "CBETA 大正藏／卍續藏 XML 電子版",
  "locator": "X78, no. 1553, p. 428c02–05",
  "sourceUrl": "https://github.com/cbeta-git/xml-p5/blob/master/X/X78/X78n1553.xml",
  "accessState": "PRIMARY_CHECKED",
  "sourceKind": "VERBATIM_DOCUMENT",
  "original": "如來在靈山說法。諸天献華。世尊持華示眾。迦葉微笑。",
  "researchParaphrase": "明文出現靈山、持華與迦葉微笑，可與1004年傳法段直接比較。",
  "note": "已核對指定段落，來源 Git blob 13bf4437701772b9775158f4f849cccfa2a26399。電子版屬現存版本見證，並非原作者手稿或佛世錄音。"
})
      },
      {
        unit: "《決疑經》兩種續藏本：缺字與敘事增補不能抹平",
        rel: "VARIANT",
        w1: extraCell({
  "label": "《大梵天王問佛決疑經》X26 本",
  "sutraId": "X01n0026",
  "edition": "CBETA 大正藏／卍續藏 XML 電子版",
  "locator": "X01, no. 26, p. 418c18–21",
  "sourceUrl": "https://github.com/cbeta-git/xml-p5/blob/master/X/X01/X01n0026.xml",
  "accessState": "PRIMARY_CHECKED",
  "sourceKind": "VERBATIM_DOCUMENT",
  "original": "爾時世尊即拈奉獻□色婆羅華。瞬目揚眉。示諸大眾。是時大眾。默然毋措。□□有迦葉□□破顏微笑",
  "researchParaphrase": "另有瞬目揚眉與眾人默然，缺字照錄，不猜補。",
  "note": "已核對指定段落，來源 Git blob da1dd922da87f7382d4179d90aa8cdce1b61ba8a。電子版屬現存版本見證，並非原作者手稿或佛世錄音。"
}),
        w2: extraCell({
  "label": "《大梵天王問佛決疑經》X27 本",
  "sutraId": "X01n0027",
  "edition": "CBETA 大正藏／卍續藏 XML 電子版",
  "locator": "X01, no. 27, p. 442a07–12",
  "sourceUrl": "https://github.com/cbeta-git/xml-p5/blob/master/X/X01/X01n0027.xml",
  "accessState": "PRIMARY_CHECKED",
  "sourceKind": "VERBATIM_DOCUMENT",
  "original": "於時長老摩訶迦葉。見佛拈華示眾佛事。即今廓然。破顏微笑。佛即告言是也。我有正法眼藏涅槃妙心。實相無相微妙法門。不立文字。教外別傳。",
  "researchParaphrase": "此版本還將不立文字、教外別傳明寫進佛陀的話。",
  "note": "已核對指定段落，來源 Git blob b9199d58332eeb323d8c196eb0d887d1e5b6e440。電子版屬現存版本見證，並非原作者手稿或佛世錄音。"
})
      }
    ]
  },
  {
    sectionId: "bhikkhuni-history",
    station: 20,
    claimId: "C20-001",
    heading: "S20 比丘尼受戒史：AN 8.51 原典與 Anālayo 跨派律學研究",
    honestyNote: "巴利 AN 8.51 與 Anālayo（2 篇漢堡大學開源 PDF）已全文讀取；《比丘尼傳》T2063 僅定位章節，Hüsken 論著未全讀且 Buddhistdoor 403，維持整體組別 ABSTRACT_ONLY 口徑。",
    rows: [
      {
        unit: "大愛道求受大戒故事（AN 8.51 原文）與各派律本異文",
        rel: "VARIANT",
        w1: extraCell({
          label: "巴利《增支部》AN 8.51 Gotamīsutta",
          sutraId: "AN 8.51",
          edition: "Mahāsaṅgīti (PTS AN 4.274–276)",
          locator: "an8.51:2.3–5.5",
          sourceUrl: "https://suttacentral.net/an8.51",
          accessState: "PRIMARY_CHECKED",
          sourceKind: "VERBATIM_CANON",
          original: "“Alaṁ, gotami. Mā te rucci mātugāmassa tathāgatappavedite dhammavinaye agārasmā anagāriyaṁ pabbajjā”ti. … Atha kho mahāpajāpatī gotamī kese chedāpetvā kāsāyāni vatthāni acchādetvā sambahulāhi sākiyānīhi saddhiṁ yena vesālī tena pakkāmi.",
          researchParaphrase: "佛陀初三拒摩訶波闍波提喬達彌之出家請求後，喬達彌與眾釋迦族女眾自行剃髮披袈裟步行至毗舍離，後續經阿難請示而立「八敬法」。",
          note: "與漢譯《中阿含》等他派律本比對顯示八敬法制定時序與條款曾受後世編整。"
        }),
        w2: extraCell({
          label: "429/433 南京傳戒（T2063）與 2025 不丹大型授戒",
          sutraId: "T2063《比丘尼傳》& Bhutan Nuns Foundation (2025)",
          edition: "CBETA T50（僅章節定位）／Anālayo Open PDF／BNF 官網",
          locator: "E28 (T50, no. 2063; Nov 2025 14國 265位 / 媒約 270)",
          sourceUrl: "https://www.buddhismuskunde.uni-hamburg.de/pdf/5-personen/analayo/bhikkhuniordination.pdf",
          accessState: "ABSTRACT_ONLY",
          sourceKind: "RESEARCH_SUMMARY",
          original: null,
          researchParaphrase: "史籍記載 429/433 年斯里蘭卡尼眾兩批赴南京建康補足受戒法定人數成為法藏部尼戒法脈；現代 1996/1998 與 2022/2025 不丹透過跨派協力授戒，各教團對律學有效性仍持保守與開放並存。",
          note: "因 T2063 未納入逐行全文核對且綜述涵蓋跨史階段，該格誠實設 original: null。",
          conclusion: "傳承中斷與當代復戒俱有史實依據，本網站公平並陳兩種律學詮釋立場。"
        })
      }
    ]
  }
];

/**
 * Programmatic Primary-Source Integrity Validator (enforced by verify-history.mjs).
 * Throws immediately if paraphrases/editorial markers leak into `original`,
 * if unobtained texts pretend to have verbatim originals, if DA 2 imports Pali `mātikā`,
 * or if A09 hijacks DN16/DA2/AN4.180/SF245 slots.
 */
// Pinned independently fetched primary segments, limited to DN16 and AN4.180 in A01–A10.
export const PALI_SOURCE_CHECKS = {
  "A01.dn16-pi": {
    "locator": "dn16:4.8.2–4.8.3",
    "original": "‘sammukhā metaṁ, āvuso, bhagavato sutaṁ sammukhā paṭiggahitaṁ, ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A01.an4-180-pi": {
    "locator": "an4.180:2.3–2.4",
    "original": "‘sammukhā metaṁ, āvuso, bhagavato sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A02.dn16-pi": {
    "locator": "dn16:4.9.2–4.9.4",
    "original": "‘amukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho. Tassa me saṅghassa sammukhā sutaṁ sammukhā paṭiggahitaṁ, ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A02.an4-180-pi": {
    "locator": "an4.180:4.2–4.4",
    "original": "‘asukasmiṁ nāma āvāse saṅgho viharati sathero sapāmokkho. Tassa me saṅghassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A03.dn16-pi": {
    "locator": "dn16:4.10.2–4.10.4",
    "original": "‘amukasmiṁ nāma āvāse sambahulā therā bhikkhū viharanti bahussutā āgatāgamā dhammadharā vinayadharā mātikādharā. Tesaṁ me therānaṁ sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A03.an4-180-pi": {
    "locator": "an4.180:6.2–6.4",
    "original": "‘asukasmiṁ nāma āvāse sambahulā therā bhikkhū viharanti bahussutā āgatāgamā dhammadharā vinayadharā mātikādharā. Tesaṁ me therānaṁ sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A04.dn16-pi": {
    "locator": "dn16:4.11.2–4.11.4",
    "original": "‘amukasmiṁ nāma āvāse eko thero bhikkhu viharati bahussuto āgatāgamo dhammadharo vinayadharo mātikādharo. Tassa me therassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo ayaṁ vinayo idaṁ satthusāsanan’ti.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A04.an4-180-pi": {
    "locator": "an4.180:8.2–8.4",
    "original": "‘asukasmiṁ nāma āvāse eko thero bhikkhu viharati bahussuto āgatāgamo dhammadharo vinayadharo mātikādharo. Tassa me therassa sammukhā sutaṁ sammukhā paṭiggahitaṁ— ayaṁ dhammo, ayaṁ vinayo, idaṁ satthusāsanan’ti.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A05.dn16-pi": {
    "locator": "dn16:4.8.4–4.8.5",
    "original": "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ. Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A05.an4-180-pi": {
    "locator": "an4.180:2.5–2.6",
    "original": "Tassa, bhikkhave, bhikkhuno bhāsitaṁ neva abhinanditabbaṁ nappaṭikkositabbaṁ. Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte otāretabbāni, vinaye sandassetabbāni.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A06.dn16-pi": {
    "locator": "dn16:4.8.5",
    "original": "Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte osāretabbāni, vinaye sandassetabbāni.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A06.an4-180-pi": {
    "locator": "an4.180:2.6",
    "original": "Anabhinanditvā appaṭikkositvā tāni padabyañjanāni sādhukaṁ uggahetvā sutte otāretabbāni, vinaye sandassetabbāni.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A07.dn16-pi": {
    "locator": "dn16:4.8.6–4.8.9",
    "original": "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni na ceva sutte osaranti, na ca vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A07.an4-180-pi": {
    "locator": "an4.180:2.7–2.10",
    "original": "Tāni ce sutte otāriyamānāni vinaye sandassiyamānāni na ceva sutte otaranti na vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ arahato sammāsambuddhassa; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A08.dn16-pi": {
    "locator": "dn16:4.8.10–4.8.13",
    "original": "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni sutte ceva osaranti, vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ; imassa ca bhikkhuno suggahitan’ti. Idaṁ, bhikkhave, paṭhamaṁ mahāpadesaṁ dhāreyyātha.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A08.an4-180-pi": {
    "locator": "an4.180:3.6–3.9",
    "original": "Tāni ce sutte otāriyamānāni vinaye sandassiyamānāni sutte ceva otaranti vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ arahato sammāsambuddhassa; imassa ca bhikkhuno suggahitan’ti. Idaṁ, bhikkhave, paṭhamaṁ mahāpadesaṁ dhāreyyātha.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  },
  "A10.dn16-pi": {
    "locator": "dn16:4.8.6–4.8.12",
    "original": "Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni na ceva sutte osaranti, na ca vinaye sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ na ceva tassa bhagavato vacanaṁ; imassa ca bhikkhuno duggahitan’ti. Iti hetaṁ, bhikkhave, chaḍḍeyyātha. Tāni ce sutte osāriyamānāni vinaye sandassiyamānāni sutte ceva osaranti, vinaye ca sandissanti, niṭṭhamettha gantabbaṁ: ‘addhā idaṁ tassa bhagavato vacanaṁ; imassa ca bhikkhuno suggahitan’ti.",
    "sourceBlob": "639428bc657a1550d612d7f2638b127d291a6a5f"
  },
  "A10.an4-180-pi": {
    "locator": "an4.180:9.11",
    "original": "Ime kho, bhikkhave, cattāro mahāpadesā”ti.",
    "sourceBlob": "d6dbd39fef628d3aa44cacf5cdc51d46be15907d"
  }
};

export function validatePrimarySourceIntegrity(fourUnits = FOUR_AUTHORITY_UNITS, extraBlocks = EXTRA_PARALLELS) {
  const errors = [];
  const cbetaPins = {
  "T51n2076": {
    "locator": "T51, no. 2076, p. 205b27–29",
    "original": "吾以清淨法眼涅槃妙心實相無相微妙正法將付於汝。汝當護持。并勅阿難副貳傳化無令斷絕。"
  },
  "X78n1553": {
    "locator": "X78, no. 1553, p. 428c02–05",
    "original": "如來在靈山說法。諸天献華。世尊持華示眾。迦葉微笑。"
  },
  "X01n0026": {
    "locator": "X01, no. 26, p. 418c18–21",
    "original": "爾時世尊即拈奉獻□色婆羅華。瞬目揚眉。示諸大眾。是時大眾。默然毋措。□□有迦葉□□破顏微笑"
  },
  "X01n0027": {
    "locator": "X01, no. 27, p. 442a07–12",
    "original": "於時長老摩訶迦葉。見佛拈華示眾佛事。即今廓然。破顏微笑。佛即告言是也。我有正法眼藏涅槃妙心。實相無相微妙法門。不立文字。教外別傳。"
  }
};
  const pollutionPatterns = [
    /（大意/, /大意定位/, /系統對讀/, /對應段/, /系統\）/, /【CATALOG_ONLY】/, /【ABSENT/,
    /^對讀結論：/, /^後世論書/, /^同源於/, /^意譯：/, /PRIMARY_PENDING/
  ];

  const checkCell = (ctx, cell, allowNull = true) => {
    if (!cell || typeof cell !== "object") {
      errors.push(`${ctx}: cell missing`);
      return;
    }
    for (const req of ["sutraId", "edition", "locator", "sourceUrl", "accessState", "sourceKind", "researchParaphrase"]) {
      if (!cell[req] || typeof cell[req] !== "string") {
        errors.push(`${ctx}: missing required metadata field '${req}'`);
      }
    }
    if (cell.witnessKey === "sf245-sa" && (cell.sourceKind !== "SCHOLARLY_TRANSLITERATION" || cell.accessState !== "PARTIAL_WITNESS" || !cell.note?.includes("不是寫本逐字轉寫"))) {
      errors.push(`SF245_CRITICAL_EDITION_MISLABELED: ${ctx}`);
    }
    // Preserve the precise checked context and unresolved reading; this does not certify the manuscript.
    if (ctx === "A08.sf245-sa" && (!cell.locator?.includes("24.36") || !cell.note?.includes("na saṃdṛśyante") || !cell.note?.includes("不擅改為肯定式"))) {
      errors.push(`SF245_CONTEXT_LIMIT_MISSING: ${ctx}`);
    }
    const cb = cbetaPins[cell.sutraId];
    if (cb && (cell.original !== cb.original || cell.locator !== cb.locator || cell.sourceKind !== "VERBATIM_DOCUMENT" || cell.accessState !== "PRIMARY_CHECKED")) errors.push(`PINNED_CBETA_MISMATCH: ${ctx}`);
    const pinned = PALI_SOURCE_CHECKS[ctx];
    if (pinned && (cell.witnessKey !== ctx.split(".")[1] || cell.locator !== pinned.locator || cell.original !== pinned.original || cell.sourceKind !== "VERBATIM_CANON" || cell.accessState !== "PRIMARY_CHECKED")) {
      errors.push(`PINNED_PALI_MISMATCH: ${ctx} differs from source blob ${pinned.sourceBlob} / ${pinned.locator}`);
    }
    if (cell.sourceKind === "UNOBTAINED_OR_FRAGMENT" || ["CATALOG_ONLY", "PRIMARY_PENDING"].includes(cell.accessState)) {
      if (cell.original !== null) {
        errors.push(`${ctx}: unobtained/catalog/pending source MUST have original=null (got ${String(cell.original).slice(0, 40)})`);
      }
    }
    if (cell.original !== null) {
      if (!allowNull && !cell.original) errors.push(`${ctx}: empty original string`);
      for (const re of pollutionPatterns) {
        if (re.test(cell.original)) {
          errors.push(`${ctx}: editorial/paraphrase/conclusion leaked into original: ${re} -> ${cell.original.slice(0, 60)}`);
        }
      }
      if (cell.witnessKey === "da2-lzh" && /(摩夷|摩呾理迦|mātikā)/i.test(cell.original)) {
        errors.push(`${ctx}: Pāli term leaked into DA 2 verbatim original`);
      }
    }
  };

  for (const u of fourUnits) {
    if (u.unitId === "A09") {
      if (u.cells) {
        errors.push("A09 must NOT store EA 28.5/Kd 6/Four Reliances inside DN16/DA2/AN4.180/SF245 cells");
      }
      if (!Array.isArray(u.standaloneWitnesses) || u.standaloneWitnesses.length < 3) {
        errors.push("A09 must declare standaloneWitnesses for EA 28.5, Kd 6, and Four Reliances");
      } else {
        u.standaloneWitnesses.forEach((sw, i) => checkCell(`A09[${i}](${sw.sutraId})`, sw));
      }
    } else {
      if (!u.cells) {
        errors.push(`${u.unitId}: missing cells map`);
        continue;
      }
      for (const wk of ["dn16-pi", "da2-lzh", "an4-180-pi", "sf245-sa"]) {
        checkCell(`${u.unitId}.${wk}`, u.cells[wk]);
      }
    }
  }

  for (const b of extraBlocks) {
    if (!b.claimId || !Array.isArray(b.rows)) {
      errors.push(`${b.sectionId}: malformed block`);
      continue;
    }
    b.rows.forEach((r, idx) => {
      checkCell(`${b.sectionId}[${idx}].w1`, r.w1);
      checkCell(`${b.sectionId}[${idx}].w2`, r.w2);
    });
  }

  if (errors.length) {
    throw new Error("PRIMARY_SOURCE_INTEGRITY_FAILED:\n - " + errors.join("\n - "));
  }
  return { fourUnits: fourUnits.length, extraBlocks: extraBlocks.length, checked: true };
}
