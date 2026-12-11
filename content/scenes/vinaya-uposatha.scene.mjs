// Scene data for 布薩的人數骨架 (claim C11-009-R9-01; witnesses E11-UP-pali, E11-UP-dharm, E11-UP-mahi-a, E11-UP-sarva, E11-UP-maha, E11-UP-mula).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-uposatha/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-uposatha",
  title: "布薩的人數骨架",
  claim: "C11-009-R9-01",
  witnessesShown: ["E11-UP-pali", "E11-UP-dharm", "E11-UP-mahi-a", "E11-UP-sarva", "E11-UP-maha", "E11-UP-mula"],
  invite: "擺出一位、兩位、三位或四位比丘的人偶，看看人數不同，骨架怎樣不同。",
  verbLabel: "擺",
  labels: ["示意模型", "現代改編"],
  // One entry per group size the player can set out. Each witness row is bound to that witness
  // alone through the evidence `support` field; rows are shown one per witness, never merged.
  // The claim row is the shared skeleton wording from the claim `story` field.
  sizes: [
    {
      id: "one", count: 1, label: "一位比丘",
      claimField: "story", claimSnippet: "六本律文都有一人自行作法",
      witnesses: [
        { witness: "E11-UP-pali", field: "support", snippet: "整備場地、等待，未有人來則自行決意" },
        { witness: "E11-UP-dharm", field: "support", snippet: "掃灑、準備座具燈水；一人心念口言三說" },
        { witness: "E11-UP-mahi-a", field: "support", snippet: "等待他人，無人來則心念口言受布薩" },
        { witness: "E11-UP-sarva", field: "support", snippet: "掃塔、整備，等待；未有人來則自行心念口言" },
        { witness: "E11-UP-maha", field: "support", snippet: "整備並待客；無人來自行受布薩，有罪另待如法除" },
        { witness: "E11-UP-mula", field: "support", snippet: "整備、觀望；無人來心念口言守持長淨" },
      ],
    },
    {
      id: "two", count: 2, label: "兩位比丘",
      claimField: "story", claimSnippet: "二人或三人互相表明清淨等相向作法",
      witnesses: [
        { witness: "E11-UP-pali", field: "support", snippet: "兩人互相表明清淨" },
        { witness: "E11-UP-dharm", field: "support", snippet: "兩人相向三說" },
        { witness: "E11-UP-mahi-a", field: "support", snippet: "相向說淨，三說" },
        { witness: "E11-UP-sarva", field: "support", snippet: "一處集三語作布薩，不誦戒本" },
        { witness: "E11-UP-maha", field: "support", snippet: "相向說淨；有罪先如法悔" },
        { witness: "E11-UP-mula", field: "support", snippet: "對首更互作法" },
      ],
    },
    {
      id: "three", count: 3, label: "三位比丘",
      claimField: "story", claimSnippet: "二人或三人互相表明清淨等相向作法",
      witnesses: [
        { witness: "E11-UP-pali", field: "support", snippet: "三人先告知後相向表明清淨" },
        { witness: "E11-UP-dharm", field: "support", snippet: "三人各各相向三說" },
        { witness: "E11-UP-mahi-a", field: "support", snippet: "相向說淨，三說" },
        { witness: "E11-UP-sarva", field: "support", snippet: "一處集三語作布薩，不誦戒本" },
        { witness: "E11-UP-maha", field: "support", snippet: "三人亦如是" },
        { witness: "E11-UP-mula", field: "support", snippet: "更互作法" },
      ],
    },
    {
      id: "four", count: 4, label: "四位比丘",
      claimField: "story", claimSnippet: "四人進行誦戒或集體長淨的共同結構",
      witnesses: [
        { witness: "E11-UP-pali", field: "support", snippet: "四人可誦波羅提木叉。26.10 不許以缺席者傳達清淨把三人補成四人" },
        { witness: "E11-UP-dharm", field: "support", snippet: "四人或以上先白後說戒；三人不得受第四人欲清淨而白說戒" },
        { witness: "E11-UP-mahi-a", field: "support", snippet: "四人或以上廣布薩；另段限制集會者與持清淨欲人數" },
        { witness: "E11-UP-sarva", field: "support", snippet: "四人同處廣誦；二至四人不取與清淨，過四人另有病者條件" },
        { witness: "E11-UP-maha", field: "support", snippet: "四人廣誦波羅提木叉" },
        { witness: "E11-UP-mula", field: "support", snippet: "滿四人如法長淨、不取欲淨；五人以上有因緣另有開許" },
      ],
    },
  ],
  staticFrames: [
    { art: "figures.svg", caption: "座位區空著，旁邊放著四組人偶，人偶還沒有坐上去。（示意）" },
    { caption: "把一組人偶擺到座位區，座位上出現人偶，下方逐行列出登錄摘要。（示意）" },
    { caption: "換另一組人偶擺上去，座位上的人偶數目改變，逐行字句分開標示，不併成一句。（示意）" },
    { caption: "收回這次擺出的人偶，座位區空下來，已經擺過的人數還記在下方清單。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把人偶擺到座位區：一位時坐著一位，兩位、三位時坐著兩位或三位，四位時坐著四位。每個數目下方列出的字句逐行分開，標著證據和欄位，不併成一句；收回這次擺出的人偶之後，已經擺過的人數還留在清單裡。",
    // Verbatim copy of the registry limitations field.
    limits: "本節只比較各本所列比丘布薩人數結構及指定缺席條文，不是對某地僧團實際儀式的效力認證。界域、參與者資格、清淨及悔過、時日、程序、缺席條件及其他羯磨另有規則。畫面只調整虛構的人數和到場狀態，不模擬宗教效力。",
  },
  quotes: [
    { witness: "E11-UP-pali", field: "support", snippet: "三人先告知後相向表明清淨" },
    { witness: "E11-UP-dharm", field: "support", snippet: "掃灑、準備座具燈水" },
    { witness: "E11-UP-mahi-a", field: "support", snippet: "等待他人，無人來則心念口言受布薩" },
    { witness: "E11-UP-sarva", field: "support", snippet: "一處集三語作布薩，不誦戒本" },
    { witness: "E11-UP-maha", field: "support", snippet: "整備並待客；無人來自行受布薩" },
    { witness: "E11-UP-mula", field: "support", snippet: "對首更互作法" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "布薩不是湊人頭：一人、二三人、四人有不同的共同作法骨架" },
    { field: "story", snippet: "巴利律及四分律另明說：若實有四位比丘，三人不能只靠第四人傳達清淨來補足誦戒的人數" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E11-UP-pali": "《巴利律》布薩犍度",
    "E11-UP-dharm": "《四分律》卷36說戒揵度",
    "E11-UP-mahi-a": "《五分律》卷18布薩法",
    "E11-UP-sarva": "《十誦律》卷22布薩法",
    "E11-UP-maha": "《摩訶僧祇律》卷27四布薩",
    "E11-UP-mula": "《根本說一切有部百一羯磨》卷3",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  panelLabel: "人偶與座位區",
  tokensLabel: "人偶組：按一組人偶擺出，或拖到座位區",
  boardLabel: "座位區",
  boardSub: "拖一組人偶到這裡放開，或按人偶組的鈕",
  dragHint: "可以用手拖人偶組到座位區上放開，也可以按人偶組的鈕，效果一樣。",
  retry: "收回這次擺出",
  reset: "全部重來",
  startCaption: "座位區空著。按一組人偶擺出，或把人偶組拖到座位區。",
  placedCaption: (label) => `座位上擺出了「${label}」。下方逐行列出登錄摘要，一行一本，不併成一句。`,
  alreadySetOut: (label) => `「${label}」已經擺在座位上了。想換人數，按另一組人偶的鈕，或把人偶拖到座位區。`,
  droppedAway: "人偶還在等候區，沒有擺到座位上。按人偶組的鈕，或把人偶拖到座位區上放開。",
  boardHint: "把人偶拖到這塊座位區上放開，或按人偶組的鈕，效果一樣。",
  retryCaption: "這次擺出的人偶收回等候區了。座位空下來，已經擺過的人數還記在下方清單。",
  resetCaption: "全部重來：人偶都回到等候區，座位上還沒有擺出人偶。",
  nothingToRetry: "現在沒有剛擺出的這組可以收回。按一組人偶擺出，或把人偶拖到座位區。",
  tryOther: "再換另一組人偶擺出來，一組一組看。",
  allCaption: "四組人偶都擺過一遍了。往下看收束。",
  tokenOnBoard: "在座位上",
  tokenWaiting: "還在等候區",
  readoutTitle: "擺過的人數與骨架摘要",
  readoutEmpty: "擺出人偶之後，這裡會列出擺過的人數。",
  readoutCurrent: (label) => `座位上現在是「${label}」。`,
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutTried: "已經擺出過",
  readoutNote: "人偶和座位是現代改編的示意擺法。下方每一行是登錄中的摘要，標著命題或證據編號和欄位，一行一本分開看，不併成一句。",
  skeletonTitle: "這一組的骨架摘要",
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
