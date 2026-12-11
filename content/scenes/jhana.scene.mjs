// Scene data for 四禪 (claim C11-003-R9-02; witnesses E17-MN39-JHANA, E17-MA98-JHANA, E17-DN33-JHANA, E17-DA9-JHANA, E17-SN458-JHANA).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/jhana/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "jhana",
  title: "四禪",
  claim: "C11-003-R9-02",
  witnessesShown: ["E17-MN39-JHANA", "E17-MA98-JHANA", "E17-DN33-JHANA", "E17-DA9-JHANA", "E17-SN458-JHANA"],
  invite: "桌上有兩層架。先把公式卡放到公式架，再把譬喻卡放到譬喻架，兩層分開。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  // Four formula cards (one per formula summary in the claim story) and four simile cards
  // (the four similes named in the claim story). The two groups stay on separate shelves:
  // the registry keeps the formula layer and the simile layer separate, and the view never
  // merges one layer's cards with the other's.
  cards: [
    { id: "formula-first", shelf: "formula", label: "初禪", witness: "claim", field: "story", snippet: "初禪有尋伺與離生喜樂" },
    { id: "formula-second", shelf: "formula", label: "第二禪", witness: "claim", field: "story", snippet: "第二禪尋伺止息、心統一，有定生喜樂" },
    { id: "formula-third", shelf: "formula", label: "第三禪", witness: "claim", field: "story", snippet: "第三禪離喜、住捨與念，身受樂" },
    { id: "formula-fourth", shelf: "formula", label: "第四禪", witness: "claim", field: "story", snippet: "第四禪離苦樂、先前憂喜已止息，不苦不樂、捨念清淨" },
    { id: "simile-bath", shelf: "simile", label: "浴師拌濕澡豆", witness: "claim", field: "story", snippet: "浴師拌濕澡豆" },
    { id: "simile-spring", shelf: "simile", label: "池底泉水遍滿全池", witness: "claim", field: "story", snippet: "池底泉水遍滿全池" },
    { id: "simile-lotus", shelf: "simile", label: "水中蓮花自根至花浸潤", witness: "claim", field: "story", snippet: "水中蓮花自根至花浸潤" },
    { id: "simile-cloth", shelf: "simile", label: "衣物覆蓋全身", witness: "claim", field: "story", snippet: "衣物覆蓋全身" },
  ],
  staticFrames: [
    { caption: "一張桌子，桌面上放著公式卡和譬喻卡，旁邊有上下兩層架子。（示意）" },
    { caption: "把一張公式卡放到公式架，卡停在公式那層，卡旁列出登錄摘要和欄位。（示意）" },
    { caption: "把一張譬喻卡放到譬喻架，卡停在譬喻那層，兩層的卡分開看。（示意）" },
    { caption: "收回剛才放上的那張卡，卡回到桌面，其他卡還在架上。（示意）" },
    { caption: "登錄摘要見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把公式卡放到公式架，把譬喻卡放到譬喻架，兩層分開看。收回剛才那張之後，已擺過的卡還留在下面的清單裡。卡片放下之後，卡旁邊會出現登錄摘要的字句和出處，公式那層和譬喻那層的字句不併在一起。",
    limits: "四禪公式與四個譬喻分別核定共同性：公式依巴利與DA9，譬喻依MN39與MA98。不得用MA98證明四禪名目、尋伺或固定配對。MN39、DN33、SN45.8同屬巴利，不重算家族；中阿含與長阿含不表示各自全然獨立。譬喻是古代教學文學，不是操作指令或腦科學模型；圖形覆蓋程度不測量禪定，不以點擊、時間或感受給修證評級。",
  },
  quotes: [
    { witness: "E17-MN39-JHANA", field: "support", snippet: "四禪公式與澡豆、池泉、蓮花、白布譬喻逐一並列。" },
    { witness: "E17-MA98-JHANA", field: "support", snippet: "身觀中的離生喜樂、定生喜樂、無喜生樂與清淨心；四譬喻皆描述遍滿。" },
    { witness: "E17-DN33-JHANA", field: "support", snippet: "直接列舉四禪及四個公式，不含四譬喻。" },
    { witness: "E17-DA9-JHANA", field: "support", snippet: "直接列四禪：覺觀、離生喜樂，定生喜樂，離喜捨念進，離苦樂與捨念清淨。" },
    { witness: "E17-SN458-JHANA", field: "support", snippet: "正定定義明列四禪，與DN33公式相應。" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-MN39-JHANA": "《中部》MN 39 大馬邑經",
    "E17-MA98-JHANA": "《中阿含經》第98經〈念處經〉四譬喻",
    "E17-DN33-JHANA": "《長部》DN 33 眾集經",
    "E17-DA9-JHANA": "《長阿含經》第9經〈眾集經〉",
    "E17-SN458-JHANA": "《相應部》SN 45.8 分別經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "兩層架是現代改編的示意圖，不是歷史重建。",
  panelLabel: "公式卡、譬喻卡與兩層架",
  cardsLabel: "卡片：按一張卡放上架，或拖到對的那層架",
  formulaCardsLabel: "公式卡",
  simileCardsLabel: "譬喻卡",
  formulaShelfLabel: "公式架",
  simileShelfLabel: "譬喻架",
  formulaShelfSub: "拖公式卡到這裡放開，或按卡片鈕",
  simileShelfSub: "拖譬喻卡到這裡放開，或按卡片鈕",
  shelfFormulaCount: (n) => `公式架上：${n} 張`,
  shelfSimileCount: (n) => `譬喻架上：${n} 張`,
  dragHint: "可以用手拖卡片到對的那層架上放開，也可以按卡片鈕，效果一樣。公式卡放公式架，譬喻卡放譬喻架。",
  retry: "收回這一張",
  reset: "全部重來",
  startCaption: "卡都在桌面上。按一張卡放上架，或把卡拖到對的那層架。",
  placedCaption: (label) => `「${label}」放上架了。卡旁邊的出處寫著欄位和命題編號。`,
  alreadyPlaced: (label) => `「${label}」已經在架上了。想收回，按「收回這一張」。`,
  wrongShelfFormula: (label) => `「${label}」是公式那層的卡，不能放到譬喻架。公式卡放公式架，按鈕或拖到公式架都可以。`,
  wrongShelfSimile: (label) => `「${label}」是譬喻那層的卡，不能放到公式架。譬喻卡放譬喻架，按鈕或拖到譬喻架都可以。`,
  droppedAway: "卡還在桌面，沒有放上架。按卡片鈕，或把卡拖到對的那層架上放開。",
  shelfHintFormula: "把公式卡拖到公式架上放開，或按公式卡的鈕，效果一樣。",
  shelfHintSimile: "把譬喻卡拖到譬喻架上放開，或按譬喻卡的鈕，效果一樣。",
  retryCaption: "剛才那張收回桌面了。已擺過的卡還記在下面的清單，可以再放出來。",
  resetCaption: "全部重來：卡都回到桌面，架上還沒有放上卡。",
  nothingToRetry: "現在沒有剛放上的那張可以收回。按一張卡放上架，或把卡拖到對的那層架。",
  tryOther: "再放一張卡上架，一張一張看。",
  allCaption: "卡都擺過一遍了。往下看收束。",
  toClosing: "看收束",
  srcsFormulaHeading: "公式層",
  srcsSimileHeading: "譬喻層",
  cardOnShelf: "在架上",
  cardOnTable: "還在桌面",
  readoutTitle: "擺過的卡",
  readoutEmpty: "放上卡片之後，這裡會列出擺過的卡。",
  readoutRow: (label, shelfLabel, state) => `「${label}」：${shelfLabel}，${state}`,
  readoutNote: "架子和卡是現代改編的示意擺法。公式那層和譬喻那層分開看，卡旁的字句分開列，不併成一句。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { setOn: "（輕輕的放下聲）" },
};
