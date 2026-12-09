// Scene data for 八念行囊 (claim C06-002-R9-01; witnesses E06-THOUGHTS-AN830, E06-THOUGHTS-MA74).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/eight-thoughts/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "eight-thoughts",
  title: "八念行囊",
  claim: "C06-002-R9-01",
  witnessesShown: ["E06-THOUGHTS-AN830", "E06-THOUGHTS-MA74"],
  invite: "桌上有八件小物，每件都是一個念頭。把一件放進背包，再拿出來擺回桌上，順序不限，也隨時可以再放回去。",
  verbLabel: "裝",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "桌上放著一個空背包，旁邊排著八件小物。（示意）" },
    { caption: "把一件小物放進背包：小物移到背包裡。（示意）" },
    { caption: "把小物從背包裡拿出來，擺回桌上：背包裡少了一件。（示意）" },
    { caption: "八件小物都放進背包，背包裡一件一件排好。（示意）" },
    { caption: "小物是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "桌上的八件小物一件一件放進背包，也可以把放進去的小物拿出來擺回桌上。先放哪一件、取出哪一件，順序不限；放進去之後隨時可以取出，取出來之後隨時可以再放回去。畫面只呈現小物在背包裡還是在桌上。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE限AN8.30與MA74實讀共有的七念加不戲論、四禪連結、四種資具譬喻、說法及安居解脫敘事。早期經文的神通敘事、禪定與證果並非現代實驗證明；不能把少欲知足解為拒絕必要醫療、食物、安全住所、社交支持或一般人的生活改善。離戲論不等於反對查證、討論、藝術或遊戲。這是對出家修行者的經文，不是以貧困評定修行的測驗。原S06 AN8.53、AN7.83及巴利律方向清單仍待獨立平行證據，不能用本經偷換證成。",
  },
  quotes: [
    { witness: "E06-THOUGHTS-AN830", field: "support", snippet: "七念及不戲論、四禪" },
    { witness: "E06-THOUGHTS-MA74", field: "support", snippet: "佛陀補不戲、四禪" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E06-THOUGHTS-AN830": "《增支部》AN 8.30 Anuruddhamahāvitakkasutta",
    "E06-THOUGHTS-MA74": "《中阿含經》第74經〈八念經〉",
  },
  // One registry label per thought, keyed by the claim's eightThoughtsRows key. Each snippet is the
  // literal `label` of that row in the claim registry; the view captions it with the real field name.
  thoughtCards: {
    few: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "少欲／無欲" },
    content: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "知足" },
    seclusion: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "遠離" },
    effort: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "精勤" },
    mindfulness: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "念／正念" },
    concentration: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "定／定意" },
    wisdom: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "智慧" },
    nonproliferation: { sourceId: "C06-002-R9-01", field: "eightThoughtsRows", snippet: "不戲論／不戲" },
  },
  // Verbatim copy of the registry differences field. Registry apparatus is shown exactly as registered.
  differences: "巴利首項 appiccha 是少欲，漢譯中阿含用無欲；解釋念時巴利說能憶念久遠所作所說，漢譯說觀身受心法；遠離的詳細解釋也不同。巴利另列簡陋藥物與富家藥品譬喻，中阿含沒有該譬喻，另載四方安樂、善法增長及二果預期。巴利末偈記三明，中阿含末偈另有不樂死不願生與竹林般涅槃。其他兩漢譯傳本的八項順序與內容有異，不能湊成一套跨部派逐字相同的規條。",
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把桌上的小物拖進背包，包裡的小物也可以拖回桌面；也可以按下面的按鈕，效果一樣。",
  packLabel: (label) => `放進背包：${label}`,
  unpackLabel: (label) => `從背包取出：${label}`,
  unpackAll: "全部取出",
  retry: "全部取出",
  reset: "全部重來",
  bagLabel: "背包",
  tableLabel: "桌面",
  startCaption: "背包空著，八件小物都排在桌上。",
  packedCaption: (label) => `「${label}」放進背包了。`,
  unpackedCaption: (label) => `「${label}」從背包取出來，擺回桌上。`,
  unpackAllCaption: "全部小物都取出來，擺回桌上。再選一件放進背包。",
  fullCaption: "八件小物都在背包裡了。往下看收束。",
  stillMore: "還可以再放進一件，或把已放進去的取出來。",
  alreadyPacked: (label) => `「${label}」已經在背包裡了。想取出來，按同一顆鈕，或把小物拖回桌面。`,
  alreadyUnpacked: (label) => `「${label}」還在桌上，不在背包裡。想放進背包，按同一顆鈕，或把小物拖進背包。`,
  droppedMiddle: "小物還在原處。把小物拖進背包，或拖回桌面；也可以按下面的按鈕。",
  nothingToUnpackAll: "全部小物都還在桌上，不用取出。選一件放進背包。",
  resetCaption: "全部重來：背包空著，八件小物都回到桌上。",
  readoutTitle: "包裡有什麼",
  readoutEmpty: "放進背包之後，這裡會列出包裡的小物和出處。",
  readoutFull: "八件小物都在背包裡了。",
  readoutNote: "小物與背包是現代改編的示意。這裡只呈現小物在包裡還是在桌上，不作任何評定；順序不限，也可以隨時取出來再放回去。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C06-002-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  diffHeading: "傳本之間的差異",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { pack: "（輕放的聲音）", unpack: "（輕輕拿起的聲音）", unpackAll: "（一件一件放回桌面的聲音）" },
};
