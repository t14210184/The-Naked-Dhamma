// Scene data for 三種福業事 (claim C00-021-R9-01; witnesses E00-THREE-AN836, E00-THREE-DA9).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/three-merits/scene.test.mjs against scripts/data, read-only.)
//
// One verb: place the three kinds of merit-making the text lists side by side onto one shelf, one at a
// time. The three cards are placed in parallel on a single shelf level; no card is ranked against another.
// Each card shows both witnesses' register summaries separately (never merged into one wording): the
// Pali-side wording 布施所成／戒所成／修習所成 and the Han wording 施業／平等業／思惟業 stay apart, exactly
// as the registry differences field keeps them apart.

export default {
  id: "three-merits",
  title: "三種福業事",
  claim: "C00-021-R9-01",
  witnessesShown: ["E00-THREE-AN836", "E00-THREE-DA9"],
  invite: "一張一張把卡放到同一層架上，三張並排，看看它們一起列出。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  // One card per kind named in the claim story (label words are literal words of the claim story field).
  // Each card carries one literal snippet from each witness's support field.
  cards: [
    {
      id: "giving", label: "布施",
      sources: [
        { witness: "E00-THREE-AN836", field: "support", snippet: "三種福業事，布施所成、戒所成" },
        { witness: "E00-THREE-DA9", field: "support", snippet: "三福業：施業、平等業" },
      ],
    },
    {
      id: "conduct", label: "持戒",
      sources: [
        { witness: "E00-THREE-AN836", field: "support", snippet: "布施所成、戒所成、修習所成" },
        { witness: "E00-THREE-DA9", field: "support", snippet: "三福業：施業、平等業、思惟業" },
      ],
    },
    {
      id: "cultivation", label: "修習",
      sources: [
        { witness: "E00-THREE-AN836", field: "support", snippet: "三種福業事，布施所成、戒所成、修習所成" },
        { witness: "E00-THREE-DA9", field: "support", snippet: "平等業、思惟業；並列位置" },
      ],
    },
  ],
  staticFrames: [
    { caption: "一層木架前放著三張卡，卡還沒有放上去，畫面是現代改編。（示意）" },
    { caption: "把一張卡放到架上，卡停在架面，卡旁列出兩本登錄摘要和欄位。（示意）" },
    { caption: "再把另一張卡放到同一層架上，兩張卡並排分開，不疊在一起。（示意）" },
    { caption: "收回剛才放上的那張卡，卡回到桌上，其他卡還在架上。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把卡一張一張放到同一層架上，收回剛才那張之後，已經放過的卡還記在下面的清單裡。架上的卡並排分開，沒有疊成一張，也沒有分出先後。卡旁邊兩本的摘要分開列出，原文差異見下方故事。",
    // Verbatim copy of the registry limitations field.
    limits: "准入僅限三類修福的共同列舉。經文談宗教修行與福業，不提供可觀測功德單位；不把修福等同科學量化的效應，也不主張三者必須按固定順序。",
  },
  quotes: [
    { witness: "E00-THREE-AN836", field: "support", snippet: "三種福業事，布施所成、戒所成、修習所成" },
    { witness: "E00-THREE-DA9", field: "support", snippet: "三福業：施業、平等業、思惟業" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "修福不只有布施：早期經文並列三類修福之事" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-THREE-AN836": "《增支部》8.36 福業事經",
    "E00-THREE-DA9": "《長阿含》第9經《眾集經》",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "架面是現代改編的示意圖，不是歷史重建。",
  panelLabel: "修福卡與木架",
  cardsLabel: "修福卡：按一張卡片放上架，或拖到木架",
  shelfLabel: "同一層架",
  shelfSub: "拖一張卡到這裡放開，或按卡片鈕",
  dragHint: "可以用手拖卡片到木架上放開，也可以按卡片鈕，效果一樣。",
  retry: "收回這一張",
  reset: "全部重來",
  startCaption: "卡都在桌上。按一張卡片放上架，或把卡片拖到木架上。",
  placedCaption: (label) => `「${label}」放到架上了。卡旁邊的出處寫著欄位和編號。`,
  alreadyPlaced: (label) => `「${label}」已經在架上了。想收回，按「收回這一張」。`,
  droppedAway: "卡還在桌上，沒有放到架上。按卡片鈕，或把卡拖到木架上放開。",
  shelfHint: "把卡片拖到這層架上放開，或按卡片鈕，效果一樣。",
  retryCaption: "剛才那張收回桌上。放過的卡還記在下面的清單，可以再放出來。",
  resetCaption: "全部重來：卡都回到桌上，架上還沒有放上卡。",
  nothingToRetry: "現在沒有剛放上的那張可以收回。按一張卡片放上架，或把卡拖到木架上。",
  tryOther: "再放一張卡上架，一張一張看。",
  allCaption: "三張卡都放過一遍了。往下看收束。",
  cardOnShelf: "在架上",
  cardOnTable: "還在桌上",
  readoutTitle: "放過的卡",
  readoutEmpty: "放上卡片之後，這裡會列出放過的卡。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "架和卡是現代改編的示意擺法。卡片並排分開，不合併成一句；這裡不把卡片排成先後，漢譯的寫法見下方差異。",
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
  sound: { place: "（輕輕的放下聲）" },
};
