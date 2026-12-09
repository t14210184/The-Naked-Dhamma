// Scene data for C01-001-R9-01 (DN 16 / AN 4.180 / DA 2). Data only.
// Scripture statements below occur only inside `quotes` / `claimQuotes` (literal registry
// snippets) and closing.limits (the registry `limitations` text verbatim). Every other
// sentence is modern adaptation shown under the visible label 「現代改編／示意」.
export default {
  id: "four-authority",
  draft: true, // R11: validated and scanned by build-v2, not yet published (see runtime/R11_HANDOFF.md §4.2)
  title: "渡口公告欄",
  claim: "C01-001-R9-01",
  witnessesShown: ["E01-DN16-F", "E01-AN4.180-F", "E02-DA2-F"],
  invite: "渡口的公告欄前來了一位旅人，帶著一卷聽來的話，想貼上去。先不要點頭，也不要搖頭：把卷軸拿到架子前，一格一格對照。",
  verbLabel: "對照",
  labels: ["示意模型", "藝術重建", "現代改編／示意"],
  staticFrames: [
    { caption: "現代改編／示意：旅人抵達渡口，帶來一卷卷軸，說是聽來的，並說出自己聽自哪一類來源。卷軸上只有抽象的圖樣條，沒有任何字句。" },
    { caption: "現代改編／示意：公告欄上沒有任何表態的按鈕。唯一能做的事，是把卷軸拿到架子前，和架上的圖樣條逐格對照。" },
    { caption: "現代改編／示意：每一格都對上，卷軸就釘上公告欄；有格對不上，卷軸就輕輕放到一旁。來源標籤換成別的，結果不變。" },
    { caption: "現代改編／示意：巴利一系的架子有經、律兩層；漢譯《長阿含經》的架子有經、律、法三層。兩種排法分開顯示，不合併，也不計成兩個傳承。" },
  ],
  closing: {
    saw: "五位旅人各自說了聽自四類來源中的哪一類。你沒有先表態，而是把卷軸拿到架子前逐格對照：全部對上的被釘上公告欄，有格對不上的被輕輕放到一旁。把同一卷軸的來源標籤換掉，結果仍然一樣。這是示意模型：圖樣條不是經文，旅人也不是史實人物。",
    limits: "經文中的古代教內裁決把相應的說法認作佛說；它不等於現代文獻學證明每句為歷史人物逐字原話，也不表示當時已有今日全部定型大藏經。證據不足暫存、不發布冒稱原話的現代教學第三路是本作品設計，不是兩經另列的第三種處置。",
  },
  quotes: [
    { witness: "E01-DN16-F", field: "support", snippet: "不先讚同／斥責，記清文句，核對經律；相應或不相應的處理" },
    { witness: "E01-DN16-F", field: "independence", snippet: "DN 16 與 AN 4.180 同一早期傳承，不得互算獨立部派" },
    { witness: "E01-AN4.180-F", field: "support", snippet: "分別敘述四類的相應與不相應處置" },
    { witness: "E02-DA2-F", field: "support", snippet: "諸經推究虛實，依法依律；相應則受持廣說，不相應則捐捨" },
    { witness: "E02-DA2-F", field: "independence", snippet: "與巴利系統屬不同早期傳承；不是同一現代譯本或兩個獨立目擊者" },
  ],
  // Literal snippets of claim fields (not evidence); an addition to the frozen scene schema.
  claimQuotes: [
    { field: "story", snippet: "接收者都不應只憑來源先表示贊成或反對" },
    { field: "story", snippet: "巴利經文說仔細記取文句，以經與律查驗；漢譯說於諸經推究虛實，依法、依律究其本末" },
    { field: "story", snippet: "身分不能代替查驗。" },
    { field: "differences", snippet: "不能把漢譯「法」抹去，也不把巴利資格強加給漢譯" },
  ],
  related: [],
};
