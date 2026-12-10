// Scene data for 緣起十二支 (claim C11-004-R9-01; witnesses E17-SN122, E17-SA298, E33-SA296, E33-SA299).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/dependent/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "dependent",
  title: "緣起十二支",
  claim: "C11-004-R9-01",
  witnessesShown: ["E17-SN122", "E17-SA298", "E33-SA296", "E33-SA299"],
  invite: "按登錄列的次序，一環一環把條件卡連到板上，最後拿走「無明」這一環，看看登錄裡的止息字句。",
  verbLabel: "連",
  labels: ["示意模型", "現代改編"],
  // One card per link word, in the order the claim story field lists them. The board is a modern
  // illustrative arrangement （示意模型）: cards are linked one at a time in that listed order, and
  // taking the first link away only reveals the cessation wording the registry records.
  cards: [
    { id: "ignorance", label: "無明", witness: "claim", field: "story", snippet: "無明緣行，行緣識，依次是名色" },
    { id: "volition", label: "行", witness: "claim", field: "story", snippet: "經文記載佛陀向比丘解說：無明緣行" },
    { id: "consciousness", label: "識", witness: "claim", field: "story", snippet: "無明緣行，行緣識，依次是名色、六入" },
    { id: "nameform", label: "名色", witness: "claim", field: "story", snippet: "行緣識，依次是名色、六入、觸、受" },
    { id: "sixbase", label: "六入", witness: "claim", field: "story", snippet: "依次是名色、六入、觸、受、愛、取、有" },
    { id: "contact", label: "觸", witness: "claim", field: "story", snippet: "名色、六入、觸、受、愛、取、有、生" },
    { id: "feeling", label: "受", witness: "claim", field: "story", snippet: "六入、觸、受、愛、取、有、生、老死" },
    { id: "craving", label: "愛", witness: "claim", field: "story", snippet: "觸、受、愛、取、有、生、老死，說明整體苦聚" },
    { id: "clinging", label: "取", witness: "claim", field: "story", snippet: "受、愛、取、有、生、老死，說明整體苦" },
    { id: "becoming", label: "有", witness: "claim", field: "story", snippet: "愛、取、有、生、老死，說明整體苦聚的集起" },
    { id: "birth", label: "生", witness: "claim", field: "story", snippet: "取、有、生、老死，說明整體苦聚的集起" },
    { id: "agingdeath", label: "老死", witness: "claim", field: "story", snippet: "有、生、老死，說明整體苦聚的集起" },
  ],
  staticFrames: [
    { caption: "一塊板前放著十二張條件卡，卡還沒有連上，畫面是現代改編。（示意）" },
    { caption: "按登錄次序把一張卡連到板上，卡片停在板面，旁邊列出登錄摘要和欄位。（示意）" },
    { caption: "一張一張連下去，連著的卡在板上排成一列，不疊成一張。（示意）" },
    { caption: "全部連上之後拿走「無明」這一環，下面出現登錄裡的止息字句。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你按次序一環一環把卡連到板上，全部連上之後拿走「無明」這一環，板旁出現登錄裡的止息字句。連起來的樣子只是在圖上排次序，不是量測，也不是機械式的因果公式。畫面是示意模型。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入兩早期傳承共同十二支及苦聚集起止息方向。四篇見證只屬兩條傳承家族，不代表四個獨立起源；其他短長公式的年代先後尚未判定。不可由此證明輪迴、任一疾病由無明造成，或把每個環節理解成必然按時間依序發生。以下查讀圖只是抽象文本模型，非心理學實驗、修證分數或現實苦痛的療效保證。",
  },
  quotes: [
    { witness: "E17-SN122", field: "support", snippet: "完整列十二支、苦聚集起" },
    { witness: "E17-SA298", field: "support", snippet: "此有故彼有、此起故彼起，緣無明行乃至苦聚集" },
    { witness: "E33-SA296", field: "support", snippet: "列完整十二支及老病死憂悲惱苦" },
    { witness: "E33-SA299", field: "support", snippet: "無明行乃至苦聚集、無明滅故行滅乃至苦聚滅" },
  ],
  claimQuotes: [
    { field: "story", snippet: "無明緣行，行緣識，依次是名色、六入、觸、受、愛、取、有、生、老死" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-SN122": "《相應部》SN 12.2 分別經",
    "E17-SA298": "《雜阿含經》第298經",
    "E33-SA296": "《雜阿含經》第296經",
    "E33-SA299": "《雜阿含經》第299經",
  },
  // The cessation wording revealed after the first link is taken away, kept in its claim field.
  ceaseCard: { sourceId: "C11-004-R9-01", field: "story", snippet: "無明無餘離貪而止息時，行止息，乃至苦聚止息" },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "連接板是現代改編的示意圖，不是歷史重建。",
  panelLabel: "條件卡與連接板",
  cardsLabel: "條件卡：按一張卡片連上，或拖到連接板",
  boardLabel: "連接板",
  boardSub: "拖一張卡到這裡放開，或按卡片鈕",
  dragHint: "可以用手拖卡片到連接板上放開，也可以按卡片鈕，效果一樣。",
  unlink: "拿走一環",
  reset: "全部重來",
  startCaption: "條件卡都在卡池裡。按登錄次序連第一張，或把卡片拖到連接板。",
  linkedCaption: (label) => `「${label}」連到板上了。卡旁邊的出處寫著欄位和命題編號。`,
  ceasedCaption: "「無明」這一環拿走了。下面是登錄裡的止息字句，欄位和出處寫在字句旁邊。",
  alreadyLinked: (label, nextLabel) => `「${label}」已經連上了。下一張是「${nextLabel}」。`,
  alreadyComplete: (label) => `「${label}」已經連上了，全部卡都連完了。想拿走一環，按「拿走一環」。`,
  notYet: (label, nextLabel) => `還沒輪到「${label}」。按登錄次序，先連「${nextLabel}」這一張。`,
  nothingToUnlink: (nextLabel) => `還沒有全部連上。先連「${nextLabel}」這一張，一張一張連到最後，再拿走一環。`,
  alreadyTaken: (label) => `「${label}」這一環已經拿走了。下面是登錄裡的止息字句。想連回去，按「${label}」的卡片鈕或拖到連接板。`,
  droppedAway: "卡還在卡池，沒有連到板上。按卡片鈕，或把卡拖到連接板上放開。",
  boardHint: "把卡片拖到這塊板上放開，或按卡片鈕，效果一樣。",
  resetCaption: "全部重來：卡都回到卡池，板上還沒有連上卡。",
  tryNext: (label) => `再連「${label}」這一張，一張一張看次序。`,
  completeCaption: "全部連上了。按「拿走一環」，看看登錄裡的止息字句。",
  cardLinked: "已連上",
  cardInPool: "在卡池",
  cardTakenAway: "已拿走",
  chainEmpty: "還沒有連上卡",
  takenPrefix: (label) => `「${label}」已拿走`,
  readoutTitle: "連起來的次序",
  readoutEmpty: "連上卡片之後，這裡會列出連過的卡。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  ceaseHeading: "止息字句",
  readoutNote: "板和卡是現代改編的示意擺法。這是示意模型，不是機械式的因果公式，也不是用來逐環推算的工具。拿走一環只讓登錄的止息字句出現；次序只是登錄列出的看圖次序，不讀成必然按時間發生的機關。",
  closingTitle: "收束",
  seeClosing: "看收束",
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
  sound: { link: "（輕輕的放下聲）", unlink: "（輕輕的拿起聲）" },
};
