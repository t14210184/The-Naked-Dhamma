// Scene data for 法施與止息 (claim C00-022-R9-01; witnesses E00-DHAMMA-DHP354, E00-DHAMMA-UV2631).
// Data only. Every quoted or summarised snippet is a literal substring (for cards, the exact registry
// body) of the named registry field and is captioned in the view with its claim/evidence ID and field,
// marked （登錄摘要，非經文逐字）. Everything else is modern adaptation （現代改編／示意）.
// Registry apparatus (differences / limitations) is copied verbatim, never reworded.
// (Checked by tests/v2/dhamma-gift/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "dhamma-gift",
  title: "法施與止息",
  claim: "C00-022-R9-01",
  witnessesShown: ["E00-DHAMMA-DHP354", "E00-DHAMMA-UV2631"],
  invite: "把兩種傳承的偈句，一句一句放到對照列裡，看看哪裡相同、哪裡不同。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  // One comparison point per row. Titles are verbatim from the claim meritComparison field.
  points: [
    { key: "giving", title: "法施" },
    { key: "taste", title: "法味" },
    { key: "delight", title: "喜法" },
    { key: "patience", title: "忍耐之力" },
    { key: "craving", title: "渴愛止息" },
  ],
  // One card per witness line. Snippets are the exact meritReading bodies of the named witness,
  // in meritComparison point order, Pali first then Sanskrit within each point. No line is rewritten
  // or merged with the other tradition's line.
  cards: [
    { id: "dhp-giving", point: "giving", label: "法施・巴利本", witness: "E00-DHAMMA-DHP354", field: "meritReading", snippet: "教法的布施勝過一切布施。" },
    { id: "uv-giving", point: "giving", label: "法施・梵文本", witness: "E00-DHAMMA-UV2631", field: "meritReading", snippet: "兩讀均以法施與一切布施相比。" },
    { id: "dhp-taste", point: "taste", label: "法味・巴利本", witness: "E00-DHAMMA-DHP354", field: "meritReading", snippet: "教法之味勝過一切味。" },
    { id: "uv-taste", point: "taste", label: "法味・梵文本", witness: "E00-DHAMMA-UV2631", field: "meritReading", snippet: "指定梵文兩讀沒有法味這一項。" },
    { id: "dhp-delight", point: "delight", label: "喜法・巴利本", witness: "E00-DHAMMA-DHP354", field: "meritReading", snippet: "教法之喜勝過一切喜。" },
    { id: "uv-delight", point: "delight", label: "喜法・梵文本", witness: "E00-DHAMMA-UV2631", field: "meritReading", snippet: "兩讀皆以喜法與一切喜好相比，位於第2項。" },
    { id: "dhp-patience", point: "patience", label: "忍耐之力・巴利本", witness: "E00-DHAMMA-DHP354", field: "meritReading", snippet: "指定巴利偈沒有這一項。" },
    { id: "uv-patience", point: "patience", label: "忍耐之力・梵文本", witness: "E00-DHAMMA-UV2631", field: "meritReading", snippet: "兩讀均以忍耐之力與一切力量相比，位於第3項。" },
    { id: "dhp-craving", point: "craving", label: "渴愛止息・巴利本", witness: "E00-DHAMMA-DHP354", field: "meritReading", snippet: "渴愛的止息勝過一切苦。" },
    { id: "uv-craving", point: "craving", label: "渴愛止息・梵文本", witness: "E00-DHAMMA-UV2631", field: "meritReading", snippet: "兩讀均將渴愛止息與一切樂相比；第一讀用止息，第二讀用耗盡。" },
  ],
  staticFrames: [
    { caption: "一張對照表前放著十張小卡，卡還沒有放上去，畫面是現代改編。（示意）" },
    { caption: "把一張卡放進表裡的一格，格子裡列出登錄摘要和欄位。（示意）" },
    { caption: "再把另一傳承的對應卡放進同一列，兩格分開，不併成一句。（示意）" },
    { caption: "收回剛才放上的那張卡，卡回到卡池，其他卡還在表裡。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把十張卡一張一張放進五列對照表：同一列的兩格分開看，一格一格列出登錄摘要和出處。收回一張卡之後，已經看過的卡還記在下面的清單裡，表格裡的字句不併成一句。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入指定偈頌的共同內容，不將古偈的比較語言換算成捐款金額，不將後代法句故事或偈頌集全部內容一併准入；分享教法不等於使聽者自動解脫，亦非現代實驗證明。",
  },
  quotes: [
    { witness: "E00-DHAMMA-DHP354", field: "support", snippet: "法施、法味、法喜與渴愛止息四句" },
    { witness: "E00-DHAMMA-UV2631", field: "support", snippet: "兩讀均比較法施與喜法、忍耐之力、渴愛止息" },
  ],
  claimQuotes: [
    { field: "differences", snippet: "梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-DHAMMA-DHP354": "《法句經》第354偈",
    "E00-DHAMMA-UV2631": "Udānavarga 涅槃品第31偈",
  },
  // Verbatim copy of the registry differences field (shown unmerged in the closing).
  differences: "梵文兩種讀法的第三項談忍耐之力；巴利第三句談喜法，另有法味一句。梵文末句比較諸樂，巴利末句比較諸苦，不能混成一個版本。漢譯 T0210 的平行偈已實讀，但其傳承獨立性本批尚未核定。",
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "對照表是現代改編的示意擺法，不是歷史重建。",
  panelLabel: "偈句卡與對照表",
  cardsLabel: "偈句卡：按一張卡片放進表裡，或拖到對照表",
  boardLabel: "對照表",
  boardSub: "拖一張卡到這裡放開，或按卡片鈕",
  colPali: "巴利本",
  colSanskrit: "梵文本",
  dragHint: "可以用手拖卡片到對照表放開，也可以按卡片鈕，效果一樣。",
  retry: "收回這一張",
  reset: "全部重來",
  startCaption: "小卡都在卡池裡。按一張卡放進表裡，或把卡拖到對照表。",
  placedCaption: (label) => `「${label}」放進對照表了。格子旁邊的出處寫著欄位和證據編號。`,
  alreadyPlaced: (label) => `「${label}」已經在表裡了。想收回，按「收回這一張」。`,
  droppedAway: "卡還在卡池，沒有放進表裡。按卡片鈕，或把卡拖到對照表上放開。",
  boardHint: "把卡片拖到這塊對照表上放開，或按卡片鈕，效果一樣。",
  retryCaption: "剛才那張收回卡池了。已放過的卡還記在下面的清單，可以再放回去。",
  resetCaption: "全部重來：卡都回到卡池，表裡還沒有放上卡。",
  nothingToRetry: "現在沒有剛放上的那張可以收回。按一張卡片放進表裡，或把卡拖到對照表。",
  tryOther: "再放一張卡進表裡，一張一張看。",
  allCaption: "十張卡都放進表裡了。往下看收束。",
  cardOnBoard: "在表裡",
  cardInPool: "還在卡池",
  rowEmpty: "還沒放這張卡",
  readoutTitle: "對照列",
  readoutEmpty: "放進卡之後，這裡會列出對照列。",
  readoutNote: "對照表和卡是現代改編的示意擺法。同一列的兩格分開列，不併成一句；這裡只看兩邊字句相同與不同的地方，不另加先後。",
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
