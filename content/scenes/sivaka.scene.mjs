// Scene data for 感受的條件 (claim C00-019-R9-01; witnesses E00-SIVAKA-SN3621, E00-SIVAKA-SA977).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/sivaka/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "sivaka",
  title: "感受的條件",
  claim: "C00-019-R9-01",
  witnessesShown: ["E00-SIVAKA-SN3621", "E00-SIVAKA-SA977"],
  invite: "把條件卡一張一張擺到板上，看看業果那張排在哪些卡中間。",
  verbLabel: "擺",
  labels: ["示意模型", "現代改編"],
  // One card per condition word named in the registry differences field. The board is a modern
  // illustrative arrangement （示意模型）: cards are set out one at a time, and no card is tallied
  // against another. The past-action card （業果） is one card among the others.
  cards: [
    { id: "bile", label: "膽汁", witness: "claim", field: "differences", snippet: "巴利 SN 36.21 明列膽汁、痰" },
    { id: "phlegm", label: "痰", witness: "claim", field: "differences", snippet: "明列膽汁、痰、風、混合" },
    { id: "wind", label: "風", witness: "claim", field: "differences", snippet: "膽汁、痰、風、混合、季節" },
    { id: "combined", label: "混合", witness: "claim", field: "differences", snippet: "痰、風、混合、季節、不當調護" },
    { id: "season", label: "季節", witness: "claim", field: "differences", snippet: "風、混合、季節、不當調護、外力" },
    { id: "care", label: "不當調護", witness: "claim", field: "differences", snippet: "混合、季節、不當調護、外力及業果" },
    { id: "external", label: "外力", witness: "claim", field: "differences", snippet: "季節、不當調護、外力及業果八類" },
    { id: "kamma", label: "業果", witness: "claim", field: "differences", snippet: "不當調護、外力及業果八類（古代語彙）" },
  ],
  staticFrames: [
    { caption: "一塊板前放著幾張條件卡，卡還沒有擺上去，畫面是現代改編。（示意）" },
    { caption: "把一張卡擺到板上，卡片停在板面，卡旁列出登錄摘要和欄位。（示意）" },
    { caption: "再把另一張卡擺上去，兩張卡在板上分開，不疊成一張。（示意）" },
    { caption: "收回剛才擺上的那張卡，卡回到卡池，其他卡還在板上。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把卡片一張一張擺上板，收回剛才那張之後，已擺過的卡還留在下面的清單裡。業果那張排在其他卡裡面，沒有單獨放在板外，板上的卡一張一張分開看。",
    // Verbatim copy of the registry limitations field.
    limits: "此為古代反對單一宿因解釋的經文，不把膽汁、風、痰等古代分類當成現代病理學，也不推論業完全無作用。不可用宗教歸因責怪受苦者、替代醫療或承諾療效；虛構案卷只練習證據與推論的界線，不供診斷。",
  },
  quotes: [
    { witness: "E00-SIVAKA-SN3621", field: "support", snippet: "膽汁等、親知與世間所知" },
    { witness: "E00-SIVAKA-SA977", field: "support", snippet: "自害他害、節氣等與駁一切宿因" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "不能把一切感受武斷地歸為過去所作" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-SIVAKA-SN3621": "《相應部》36.21 Sīvakasutta（尸婆經）",
    "E00-SIVAKA-SA977": "《雜阿含經》第977經（尸婆）",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "擺放板是現代改編的示意圖，不是歷史重建。",
  panelLabel: "條件卡與擺放板",
  cardsLabel: "條件卡：按一張卡片擺出，或拖到擺放板",
  boardLabel: "擺放板",
  boardSub: "拖一張卡到這裡放開，或按卡片鈕",
  dragHint: "可以用手拖卡片到擺放板上放開，也可以按卡片鈕，效果一樣。",
  retry: "收回這一張",
  reset: "全部重來",
  startCaption: "條件卡都在卡池裡。按一張卡片擺出，或把卡片拖到擺放板。",
  placedCaption: (label) => `「${label}」擺到板上了。卡旁邊的出處寫著欄位和命題編號。`,
  pastCaption: (label) => `「${label}」這張也擺到板上了，和其他卡並排在板上。`,
  alreadySetOut: (label) => `「${label}」已經在板上了。想收回，按「收回這一張」。`,
  droppedAway: "卡還在卡池，沒有擺到板上。按卡片鈕，或把卡拖到擺放板上放開。",
  boardHint: "把卡片拖到這塊板上放開，或按卡片鈕，效果一樣。",
  retryCaption: "剛才那張收回卡池了。已擺過的卡還記在下面的清單，可以再擺出來。",
  resetCaption: "全部重來：卡都回到卡池，板上還沒有擺上卡。",
  nothingToRetry: "現在沒有剛擺上的那張可以收回。按一張卡片擺出，或把卡拖到擺放板。",
  tryOther: "再擺一張卡出來，一張一張看。",
  allCaption: "卡都擺過一遍了。往下看收束。",
  cardOnBoard: "在板上",
  cardInPool: "還在卡池",
  readoutTitle: "擺過的卡",
  readoutEmpty: "擺出卡片之後，這裡會列出擺過的卡。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "板和卡是現代改編的示意擺法。卡片分開擺，不合併成一句；這裡不把卡片排成先後，也不由一張卡推論感受的來處。",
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
  sound: { setOut: "（輕輕的放下聲）" },
};
