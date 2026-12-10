// Scene data for 八張卡放在一起 (claim C11-002-R9-03; witnesses E17-SN458, E17-SA783, E17-SA784, E17-MA189).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/eightfold/scene.test.mjs against scripts/data, read-only.)
// The no-JS page at s/eightfold.html is written by scripts/build-v2.mjs from this scene (not a draft).

export default {
  id: "eightfold",
  title: "八張卡放在一起",
  claim: "C11-002-R9-03",
  witnessesShown: ["E17-SN458", "E17-SA783", "E17-SA784", "E17-MA189"],
  invite: "把八張卡一張一張放到圓環上，看看每張卡在各本登錄裡怎麼寫。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  // One card per path factor named in the claim pathHeaders. Each card carries the registry
  // pathReading answer of every witness that defines that factor, kept on its own witness and
  // never merged with another witness. E17-SA783 lists the eight factors without per-factor
  // definitions (its support text says so), so it carries no per-factor reading here.
  cards: [
    {
      id: "view", label: "正見", gloss: "認識修行方向",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "四諦之知：知道苦、苦的集起、止息及導向止息的道路。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "正見段列布施、善惡行及其果報、此世彼世、父母等；這是經典記載，不是科學證實。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "辨別邪見與正見，正見段列布施、善惡業及其果報、此世彼世、父母等；這是經典記載，不是科學證實。" },
      ],
    },
    {
      id: "intention", label: "正志／正思惟", gloss: "放下傷害與瞋恚",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "離欲、不瞋、不害。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "出要（離欲）、無恚、不害。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "無欲念、無恚念、無害念。" },
      ],
    },
    {
      id: "speech", label: "正語", gloss: "避免傷人的言語",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "遠離妄語、離間語、粗惡語及無益言語。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "遠離妄語、兩舌、惡口、綺語。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "遠離妄言、兩舌、麤言、綺語。" },
      ],
    },
    {
      id: "action", label: "正業", gloss: "約束行為",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "遠離殺生、不與取、非梵行（比丘修行語境）。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "離殺、盜、婬；本傳本用「婬」。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "離殺、不與取、邪婬；本傳本用「邪婬」，須保留各本戒行語境差異。" },
      ],
    },
    {
      id: "livelihood", label: "正命", gloss: "以正當方式生活",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "捨離邪命，以正命維持生活。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "如法求取衣服、飲食、臥具、湯藥。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "不以邪命生活，如法求衣被、飲食、床榻、湯藥等資具。" },
      ],
    },
    {
      id: "effort", label: "正方便／正精進", gloss: "培養善、止息不善",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "防止未生不善、斷除已生不善、發展未生善法、維持並增長已生善法；部分語句節略。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "概括欲、精進、方便、出離與勤勉不退。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "先斷已生惡，再防未生惡，然後發展未生善及維持、增長已生善。" },
      ],
    },
    {
      id: "mindfulness", label: "正念", gloss: "以念觀察身心",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "身、受、心、法觀，各以熱誠、正知、念，去除世間的貪憂。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "隨順的念、不妄與不虛之念。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "略列觀內身如身，觀至覺、心、法如法；不補寫省略的細節。" },
      ],
    },
    {
      id: "concentration", label: "正定", gloss: "培養心的安定",
      readings: [
        { witness: "E17-SN458", field: "pathReading", snippet: "逐一列出初禪至第四禪的公式。" },
        { witness: "E17-SA784", field: "pathReading", snippet: "心不亂、堅固、攝持、寂止、三昧、一心。" },
        { witness: "E17-MA189", field: "pathReading", snippet: "略說離欲及惡不善法，至得第四禪；不補寫此段未列的中間公式。" },
      ],
    },
  ],
  staticFrames: [
    { caption: "一張桌子前放著八張卡，旁邊有一個空圓環，卡還沒有放上去。（示意）" },
    { caption: "把一張卡放到圓環上，卡停在環邊，卡旁列出各本登錄摘要和欄位。（示意）" },
    { caption: "再把另一張卡放到圓環上，兩張卡分開停著，不疊成一張。（示意）" },
    { caption: "收回剛才放上的那張卡，卡回到桌邊，其他卡還在圓環上。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把卡一張一張放到圓環上，收回剛才那張之後，已放過的卡還留在下面的清單裡。八張卡都放在同一個圓環上，沒有哪一張排在前面，也沒有哪一張被單獨挑出來。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入共同八支框架與逐項可定位的交集；漢譯阿含三經保守合計一條傳承家族。不將各本定義拼成逐字相同；不由經典的業報或解脫敘事主張科學證實。下面的群組訊息情境是現代虛構演練，僅操作查證、言語與改正，不代表證得正念、禪定或其他修證。",
  },
  quotes: [
    { witness: "E17-SN458", field: "support", snippet: "正見四諦之知；正志離欲、不瞋、不害" },
    { witness: "E17-SA783", field: "support", snippet: "列出八支，未逐項定義" },
    { witness: "E17-SA784", field: "support", snippet: "正邪八支對照，正見另含施與業報" },
    { witness: "E17-MA189", field: "support", snippet: "七支資助正定，正邪支分與方便、念的配合" },
  ],
  claimQuotes: [
    { field: "story", snippet: "不能把一種現代練習當作全套八正道" },
  ],
  related: ["salt", "sivaka"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E17-SN458": "《相應部》SN 45.8 分別經",
    "E17-SA783": "《雜阿含經》第783經",
    "E17-SA784": "《雜阿含經》第784經",
    "E17-MA189": "《中阿含經》第189經 聖道經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "圓環是現代改編的示意圖，不是歷史重建。",
  panelLabel: "八張卡與圓環",
  cardsLabel: "八張卡：按一張卡片放到圓環上，或拖到圓環",
  ringLabel: "圓環",
  ringSub: "拖一張卡到這裡放開，或按卡片鈕",
  dragHint: "可以用手拖卡片到圓環上放開，也可以按卡片鈕，效果一樣。",
  retry: "收回這一張",
  reset: "全部重來",
  startCaption: "八張卡都在桌邊。按一張卡片放到圓環上，或把卡片拖到圓環。",
  placedCaption: (label) => `「${label}」放到圓環上了。下方出處列表中，這一張的摘要會標出來，寫著欄位和證據編號。`,
  alreadyPlaced: (label) => `「${label}」已經在圓環上了。想收回，按「收回這一張」。`,
  droppedAway: "卡還在桌邊，沒有放到圓環上。按卡片鈕，或把卡拖到圓環上放開。",
  ringHint: "把卡片拖到這個圓環上放開，或按卡片鈕，效果一樣。",
  retryCaption: "剛才那張收回桌邊了。已放過的卡還記在下面的清單，可以再放上去。",
  resetCaption: "全部重來：卡都回到桌邊，圓環上還沒有放上卡。",
  nothingToRetry: "現在沒有剛放上的那張可以收回。按一張卡片放到圓環上，或把卡拖到圓環。",
  tryOther: "再放一張卡上去，一張一張看。",
  allCaption: "卡都放過一遍了。往下看收束。",
  cardOnRing: "在圓環上",
  cardInPool: "還在桌邊",
  readoutTitle: "放過的卡",
  readoutEmpty: "放上卡片之後，這裡會列出放過的卡。",
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutNote: "圓環和卡是現代改編的擺法。卡片都放在同一個圓環上，不替卡分前後；各本摘要分開列，不併成一句。",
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
  sound: { place: "（輕輕的放下聲）" },
};
