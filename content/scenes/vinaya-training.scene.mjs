// Scene data for 學戒與授具 (claim C11-017-R9-01; witnesses E52-PALI, E52-DHARM, E52-MAHI,
// E52-SARVA, E52-MAHA, E52-MULA).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-training/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-training",
  title: "學戒與授具",
  claim: "C11-017-R9-01",
  witnessesShown: ["E52-PALI", "E52-DHARM", "E52-MAHI", "E52-SARVA", "E52-MAHA", "E52-MULA"],
  invite: "把木頭標記滑到三個位置，逐本看登錄摘要：時間經過不等於完成學習，完成學習也不等於已授具。",
  verbLabel: "滑",
  labels: ["示意模型", "現代改編"],
  // One entry per marker position the player can slide the marker to. Each witness row is bound to that
  // witness alone through the evidence `support` field; rows are shown one per witness, never merged,
  // and each tradition keeps only its own registered wording. The claim row is the shared wording from
  // the named claim field.
  stops: [
    {
      id: "elapsed", label: "時間經過",
      claimField: "statement", claimSnippet: "時間經過不等於完成學習",
      witnesses: [
        { witness: "E52-PALI", field: "support", snippet: "Pc63制未學滿授具" },
        { witness: "E52-DHARM", field: "support", snippet: "十八歲童女二年學戒" },
        { witness: "E52-MAHI", field: "support", snippet: "已滿年數但未學戒而授具" },
        { witness: "E52-SARVA", field: "support", snippet: "二歲學六法與作屬和尚尼羯磨分列" },
        { witness: "E52-MAHA", field: "support", snippet: "未授學戒與未滿學而授具分列波夜提" },
        { witness: "E52-MULA", field: "support", snippet: "未二年學滿授近圓" },
      ],
    },
    {
      id: "learned", label: "完成學習",
      claimField: "statement", claimSnippet: "完成學習也不等於已授具",
      witnesses: [
        { witness: "E52-PALI", field: "support", snippet: "Pc64制學滿未得僧團另行許可而授具" },
        { witness: "E52-DHARM", field: "support", snippet: "未與六法便授具，尼和尚波逸提" },
        { witness: "E52-MAHI", field: "support", snippet: "另有無難而延拒學滿者的戒條" },
        { witness: "E52-SARVA", field: "support", snippet: "第121事六法涉及共四波羅夷、身觸及八事示貪著相" },
        { witness: "E52-MAHA", field: "support", snippet: "破五戒從犯日重新學起" },
        { witness: "E52-MULA", field: "support", snippet: "學滿不授近圓另立學處" },
      ],
    },
    {
      id: "ordained", label: "已授具",
      claimField: "story", claimSnippet: "不同律本共有先學後授的規範",
      witnesses: [
        { witness: "E52-PALI", field: "support", snippet: "不殺、不與取、非梵行、不妄語、不飲酒、不非時食" },
        { witness: "E52-DHARM", field: "support", snippet: "六法後滿二十授具" },
        { witness: "E52-MAHI", field: "support", snippet: "滿十八童女請二年學戒，僧團應籌量可否並作羯磨" },
        { witness: "E52-SARVA", field: "support", snippet: "作屬和尚尼羯磨分列" },
        { witness: "E52-MAHA", field: "support", snippet: "二歲隨順學十八事" },
        { witness: "E52-MULA", field: "support", snippet: "六法包括獨行、渡河、身觸、同宿、媒嫁、覆尼重罪的限制" },
      ],
    },
  ],
  staticFrames: [
    { caption: "一塊木板上有三個圓盤，木頭標記還停在左邊的起點。（示意）" },
    { caption: "把標記滑到一個圓盤上，標記停在該圓盤，旁邊逐行列出登錄摘要。（示意）" },
    { caption: "換一個圓盤滑過去，標記移動，前面停過的位置還記在下方清單。（示意）" },
    { caption: "把標記放回起點，標記回到左邊，已經停過的位置還留在清單裡。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把木頭標記滑到三個位置：停在「時間經過」時，下面列出時間不等於完成學習的逐本字句；停在「完成學習」時，下面列出完成學習不等於已授具的逐本字句；停在「已授具」時，下面列出各本自己的學法或羯磨字句。每個位置的字句逐行分開，標著證據和欄位，不併成一句；把標記放回起點之後，已經停過的位置還留在清單裡。",
    // Verbatim copy of the registry differences field (apparatus, never reworded).
    differences: "六傳承指定段皆見二年學戒相關規定，但巴利六法、四分六法的違犯處理、十誦六法、大眾部十八事及根有六法六隨法並非同一清單。巴利、五分、十誦、僧祇等另記許可或羯磨的不同條件；根有與五分另制延拒學滿者的規範。不得把某本的學法、年齡、罪責或程序套給其他本。",
    // Verbatim copy of the registry limitations field.
    limits: "只准入指定律文共同的先學戒再授具制度。二年、實際學法、程序及罪責分本呈現；不裁定最初形成日期、當代受戒效力或女性修證能力。根有釋罪回指、其他傳本仍待查。下方志工培訓模型純屬現代虛構，不是僧團儀式或授具資格判定。",
  },
  quotes: [
    { witness: "E52-PALI", field: "support", snippet: "先請二年六法學戒" },
    { witness: "E52-DHARM", field: "support", snippet: "不能移植巴利用詞" },
    { witness: "E52-MAHI", field: "support", snippet: "未滿二年、已滿二年卻無僧羯磨" },
    { witness: "E52-SARVA", field: "support", snippet: "並非巴利的六項清單" },
    { witness: "E52-MAHA", field: "support", snippet: "另述違犯重受" },
    { witness: "E52-MULA", field: "support", snippet: "六隨法另列金銀、剃毛、掘地、草木、未受食及曾觸食" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "學戒與授具：時間經過不等於完成學習，完成學習也不等於已授具" },
    { field: "story", snippet: "不同律本共有先學後授的規範" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E52-PALI": "《巴利律》比丘尼波逸提63、64",
    "E52-DHARM": "《四分律》比丘尼學戒指定段",
    "E52-MAHI": "《五分律》學戒及受具指定段",
    "E52-SARVA": "《十誦律》比丘尼第111、112、121、122事",
    "E52-MAHA": "《摩訶僧祇律》學戒及求聽指定段",
    "E52-MULA": "《根本說一切有部苾芻尼毘奈耶》學處指定段",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "木板與圓盤是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以把按鈕拖到圖上同名的圓盤上放開，也可以按按鈕，或直接點圖上的圓盤，效果一樣。",
  stops: { elapsed: "時間經過", learned: "完成學習", ordained: "已授具" },
  slideTo: (label) => `滑到「${label}」`,
  retry: "標記放回起點",
  reset: "全部重來",
  startCaption: "木頭標記停在左邊的起點，三個圓盤都還沒有停放標記。按一個鈕把標記滑過去，或把鈕拖到圓盤上。",
  placedCaption: (label) => `標記滑到「${label}」的圓盤上了。下面逐行列出登錄摘要，一行一本，不併成一句。`,
  alreadyThere: (label) => `標記已經停在「${label}」的圓盤上了。想看另一個位置，按另一個鈕，或把那個鈕拖到另一個圓盤上。`,
  droppedAway: "標記還沒有滑到圓盤上。按鈕，或把鈕拖到圖上的圓盤上放開。",
  retryCaption: "標記放回起點了。已經停過的位置還記在下方清單，可以再滑過去。",
  resetCaption: "全部重來：標記回到起點，三個圓盤都還沒有停放標記。",
  nothingToRetry: "標記已經在起點了，不用放回。按一個鈕把標記滑到圓盤上。",
  tryOther: "再把標記滑到另一個位置看看。",
  allCaption: "三個位置都停過了。往下看收束。",
  readoutTitle: "停過的位置與逐本摘要",
  readoutEmpty: "把標記滑到圓盤上之後，這裡會列出停過的位置和逐本的字句。",
  readoutCurrent: (label) => `標記現在停在「${label}」。`,
  readoutRow: (label) => `「${label}」：停過`,
  readoutNote: "圓盤和標記是現代改編的示意擺法。下方每一行是登錄中的摘要，標著命題或證據編號和欄位，一行一本分開看，不併成一句；各本的學法與程序不同，字句只屬該本。",
  stopTitle: (label) => label,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "登錄說的",
  diffHeading: "各本之間的差異（登錄原文）",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { slide: "（木頭輕滑的聲音）" },
};
