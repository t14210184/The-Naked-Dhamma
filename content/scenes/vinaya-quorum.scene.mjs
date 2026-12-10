// Scene data for 幾個人可以決議 (claim C11-010-R9-01; witnesses E11-QUORUM-pali, E11-QUORUM-dharm,
// E11-QUORUM-mahi, E11-QUORUM-maha, E11-QUORUM-mula).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-quorum/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-quorum",
  title: "幾個人可以決議",
  claim: "C11-010-R9-01",
  witnessesShown: ["E11-QUORUM-pali", "E11-QUORUM-dharm", "E11-QUORUM-mahi", "E11-QUORUM-maha", "E11-QUORUM-mula"],
  invite: "把人偶一位一位請上墊子，坐到四位、五位、十位、二十位時停下來，逐本看登錄摘要怎麼寫。",
  verbLabel: "坐",
  labels: ["示意模型", "現代改編"],
  // One entry per skeleton size named in the claim statement. Each witness row is bound to that
  // witness alone through the evidence `support` field; rows are shown one per witness, never merged.
  // The claim row is the shared skeleton wording from the claim `story` field.
  sizes: [
    {
      id: "four", count: 4, label: "四位",
      claimField: "story", claimSnippet: "五部指定總表都分列四、五、十、二十人的僧眾",
      witnesses: [
        { witness: "E11-QUORUM-pali", field: "support", snippet: "四人排除受具、自恣、出罪" },
        { witness: "E11-QUORUM-dharm", field: "support", snippet: "四人除自恣、受大戒、出罪" },
        { witness: "E11-QUORUM-mahi", field: "support", snippet: "四人除受戒、出罪，未單列自恣，不能由省略核定其全部程序" },
        { witness: "E11-QUORUM-maha", field: "support", snippet: "四眾列布薩等" },
        { witness: "E11-QUORUM-mula", field: "support", snippet: "四人除隨意（自恣）、近圓（受具）、二十眾出罪" },
      ],
    },
    {
      id: "five", count: 5, label: "五位",
      claimField: "story", claimSnippet: "五部指定總表都分列四、五、十、二十人的僧眾",
      witnesses: [
        { witness: "E11-QUORUM-pali", field: "support", snippet: "五人排除中地受具、出罪" },
        { witness: "E11-QUORUM-dharm", field: "support", snippet: "五人在中地除受大戒、出罪" },
        { witness: "E11-QUORUM-mahi", field: "support", snippet: "五人於中地除受戒、出罪，於邊國除出罪" },
        { witness: "E11-QUORUM-maha", field: "support", snippet: "五眾列受自恣、輸那邊地受具足、一切尼薩耆" },
        { witness: "E11-QUORUM-mula", field: "support", snippet: "五人除中地近圓、出罪" },
      ],
    },
    {
      id: "ten", count: 10, label: "十位",
      claimField: "story", claimSnippet: "五部指定總表都分列四、五、十、二十人的僧眾",
      witnesses: [
        { witness: "E11-QUORUM-pali", field: "support", snippet: "十人排除出罪" },
        { witness: "E11-QUORUM-dharm", field: "support", snippet: "五人在中地除受大戒、出罪；十人除出罪" },
        { witness: "E11-QUORUM-mahi", field: "support", snippet: "於邊國除出罪；十人除出罪" },
        { witness: "E11-QUORUM-maha", field: "support", snippet: "十眾列比丘及比丘尼受具足" },
        { witness: "E11-QUORUM-mula", field: "support", snippet: "五人除中地近圓、出罪；十人除出罪" },
      ],
    },
    {
      id: "twenty", count: 20, label: "二十位",
      claimField: "story", claimSnippet: "五部指定總表都分列四、五、十、二十人的僧眾",
      witnesses: [
        { witness: "E11-QUORUM-pali", field: "support", snippet: "二十及以上。4.2 另列不能充足定數的身分及情形，包括該羯磨所作對象" },
        { witness: "E11-QUORUM-dharm", field: "support", snippet: "二十及以上。缺一人或以不符資格者補數，非如法羯磨" },
        { witness: "E11-QUORUM-mahi", field: "support", snippet: "二十人一切羯磨。第四人不合法定資格時不成，另區分異議是否成立" },
        { witness: "E11-QUORUM-maha", field: "support", snippet: "二十眾列阿浮呵那（出罪）。另列人現前、依法、和合等條件，不外推所有尼律程序" },
        { witness: "E11-QUORUM-mula", field: "support", snippet: "二十及以上可秉一切羯磨。此為該傳承律藏羯磨文本指定總表" },
      ],
    },
  ],
  staticFrames: [
    { art: "figures.svg", caption: "一張空墊子，旁邊站著幾位人偶，人偶還沒有坐上去。（示意）" },
    { caption: "把人偶一位一位請上墊子，墊子上的位數一個一個增加。（示意）" },
    { caption: "坐到四位、五位、十位或二十位時，下面分行列出各本的登錄摘要。（示意）" },
    { caption: "請一位離座，墊子上的位數少一位，已經坐到過的數目還記在清單裡。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把人偶一位一位請上墊子：坐到四位、五位、十位和二十位時，下方分行列出各本的登錄摘要，每一行標著證據和欄位，不併成一句。請一位離座之後，已經坐到過的數目還留在清單裡；墊子上坐滿二十位時，按入座鈕不再增加人數。",
    // Verbatim copy of the registry differences field (apparatus, never reworded).
    differences: "巴利、四分及根有指定總表把自恣、受具、出罪列為四人作法的排除項。五分律卷24列受戒及出罪，未在該條款單列自恣，不能因此認定所有自恣程序有效。僧祇另列受自恣、輸那邊地受具、一切尼薩耆為五眾作法，不能套用到其他律本。十誦律卷55另核得邊地持律第五及有十人而只取五人的局部問答，不算第六份總表。",
    // Verbatim copy of the registry limitations field.
    limits: "限所查共同骨架及各本明列事項，並非六部全律、完整羯磨程序校勘。中地與邊地為古代律文概念，不等於現代中國與其他國家；人數桌不能認定任何人的現代資格、受戒有效性或宗教法效力。不計入席位為明示的虛構假設。",
  },
  quotes: [
    { witness: "E11-QUORUM-pali", field: "support", snippet: "四人排除受具、自恣、出罪" },
    { witness: "E11-QUORUM-dharm", field: "support", snippet: "缺一人或以不符資格者補數，非如法羯磨" },
    { witness: "E11-QUORUM-mahi", field: "support", snippet: "未單列自恣，不能由省略核定其全部程序" },
    { witness: "E11-QUORUM-maha", field: "support", snippet: "另列人現前、依法、和合等條件，不外推所有尼律程序" },
    { witness: "E11-QUORUM-mula", field: "support", snippet: "二十及以上可秉一切羯磨" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "受具與出罪另有條件，不是點到幾個人就一定依法" },
  ],
  related: ["vinaya-uposatha"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E11-QUORUM-pali": "《巴利律》瞻波犍度 Kd9",
    "E11-QUORUM-dharm": "《四分律》卷44・瞻波揵度",
    "E11-QUORUM-mahi": "《彌沙塞部和醯五分律》卷24",
    "E11-QUORUM-maha": "《摩訶僧祇律》卷24",
    "E11-QUORUM-mula": "《根本說一切有部百一羯磨》",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "墊子和人偶是現代改編的示意圖，不是歷史重建。",
  panelLabel: "人偶與墊子",
  seatNext: "請下一位入座",
  tokenWaiting: "等候入座",
  tokenFull: "墊子已滿",
  boardLabel: "墊子",
  boardSub: "拖人偶到這裡放開，或按「請下一位入座」",
  dragHint: "可以用手拖等候的人偶到墊子上放開，也可以按「請下一位入座」，效果一樣。",
  unseat: "請一位離座",
  reset: "全部重來",
  startCaption: "墊子上還沒有人坐。按「請下一位入座」，或把等候的人偶拖到墊子上。",
  seatedCaption: (word) => `墊子上坐著${word}位。`,
  skeletonCaption: (label) => `坐到${label}了。下方分行列出各本的登錄摘要，一行一本，不併成一句。`,
  betweenCaption: "這個數目不在總表分列的四、五、十、二十人裡。下面先不列作法摘要；繼續入座或離座，到了那幾個數目再看各本摘要。",
  fullCaption: "墊子上坐滿二十位了。想減少，按「請一位離座」。",
  unseatedCaption: (word) => `一位離座了，墊子上剩下${word}位。`,
  alreadyFull: "墊子上已經坐滿二十位了，不再增加。想減少，按「請一位離座」。",
  nothingToUnseat: "墊子上還沒有人，不用請離座。按「請下一位入座」。",
  droppedAway: "人偶還在等候，沒有坐到墊子上。按「請下一位入座」，或把人偶拖到墊子上放開。",
  boardHint: "把人偶拖到這張墊子上放開，或按「請下一位入座」，效果一樣。",
  retryCaption: "墊子上的人都離座了。已經坐到過的數目還記在下方清單。",
  resetCaption: "全部重來：墊子空下來，已經坐到過的數目也清掉了。",
  tryOther: "再請一位入座，或請一位離座。",
  allCaption: "四個數目都坐到過一遍了。往下看收束。",
  readoutTitle: "墊子上的數目與各本摘要",
  readoutEmpty: "入座之後，這裡會列出墊子上的數目；坐到四位、五位、十位或二十位時，會列出各本的登錄摘要。",
  readoutCurrent: (word) => `現在墊子上坐著${word}位。`,
  readoutBetween: "這個數目不在總表分列的四、五、十、二十人裡，登錄摘要沒有為這個單獨數目列出作法。",
  readoutTried: "已經坐到過",
  readoutRow: (label, state) => `「${label}」：${state}`,
  skeletonTitle: "這個數目的登錄摘要",
  readoutNote: "墊子和人偶是現代改編的示意擺法。每一行是登錄中的摘要，標著命題或證據編號和欄位，一本一行分開看，不併成一句。坐到人數只對照這幾個數目的摘要，不表示其他條件已經符合。",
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
  sound: { seat: "（輕輕的落座聲）", unseat: "（輕輕的離座聲）" },
};
