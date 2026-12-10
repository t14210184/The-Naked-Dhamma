// Scene data for 雨季安居 (claim C11-014-R9-01; witnesses E49-PALI, E49-DHARM, E49-MAHI,
// E49-SARVA, E49-MAHA, E49-MULA).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// The map distances are 示意 only: no distance figure is given anywhere in this scene.
// (Checked by tests/v2/vinaya-retreat/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-retreat",
  title: "雨季安居",
  claim: "C11-014-R9-01",
  witnessesShown: ["E49-PALI", "E49-DHARM", "E49-MAHI", "E49-SARVA", "E49-MAHA", "E49-MULA"],
  invite: "在簡單地圖上把住處標記放到靠近比丘住處的空地看看，再放到離得遠的空地比比看。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一張簡單地圖，圖上有比丘住處，住處旁有一塊空地，遠處還有一塊空地，標記還沒有放下。（示意）" },
    { caption: "把住處標記放到靠近比丘住處的空地，標記停在那塊空地上。（示意）" },
    { caption: "把同一個住處標記放到離得遠的空地，標記停在遠處那塊空地上。（示意）" },
    { caption: "把標記收回圖的下方，標記回到原位，已經試過的地方還列在下面的清單裡。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把住處標記放到靠近比丘住處的空地，標記停在那塊空地上；再把同一個標記放到離得遠的空地，標記停在遠處那塊空地上。兩塊空地都試過之後，下面逐本列出登錄摘要，每一本的字句都標明自己的出處，分開看，不併成一句。",
    // Verbatim copy of the registry differences field (apparatus, never reworded).
    differences: "巴利律以能否前往教誡或共住解釋無比丘處，並列安居後比丘離去等不犯。四分律有疑無可諮問的敘事及多種危難例外；五分律明列依比丘眾、無教誡另有罪級。十誦律的修闍多故事及隨離隨得罪、僧祇律三由延內通結界與道路危難應對、根有尼律回指釋罪相，均不得合為一套共同規則。",
    // Verbatim copy of the registry limitations field.
    limits: "僅准入比丘尼安居時須考慮比丘僧可及性的共同規範，不將六本故事、距離、罪級、例外或性別制度適用範圍宣稱相同。不判定制定年代、現行律學效力或現代性別權利。尚未完整核對僧祇獨立相應戒條、根有回指釋罪及梵藏異本。下方為虛構社區共學路線模型，不是安居羯磨、教誡或罪責判定。",
  },
  quotes: [
    { witness: "E49-PALI", field: "support", snippet: "回答當地沒有比丘。1.16.1 禁無比丘處安居" },
    { witness: "E49-DHARM", field: "support", snippet: "無受教授處、有疑無可諮問" },
    { witness: "E49-MAHI", field: "support", snippet: "不依比丘眾安居為波逸提，雖依而無教誡為突吉羅" },
    { witness: "E49-SARVA", field: "support", snippet: "制離有比丘住處安居為波夜提" },
    { witness: "E49-MAHA", field: "support", snippet: "先請比丘或自行請比丘並安排供給" },
    { witness: "E49-MULA", field: "support", snippet: "其他尼眾提醒不可在無苾芻處安居" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "比丘尼安居：選擇住處時，必須考慮與比丘僧的聯繫。" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E49-PALI": "《巴利律》比丘尼波逸提56",
    "E49-DHARM": "《四分律》比丘尼戒指定段",
    "E49-MAHI": "《五分律》比丘尼戒指定段",
    "E49-SARVA": "《十誦律》比丘尼第149事",
    "E49-MAHA": "《摩訶僧祇律》第七敬法指定段",
    "E49-MULA": "《根本說一切有部苾芻尼毘奈耶》第128學處",
  },
  // One registry summary per witness, kept in its own block and never merged with another witness.
  // Each snippet is a literal substring of that witness's `support` field.
  witnessCards: {
    "E49-PALI": { field: "support", snippet: "解釋為不能前往教誡或共住" },
    "E49-DHARM": { field: "support", snippet: "列依比丘僧安居、比丘命過、遠行、休道、遭賊或獸、水漂等不犯情形" },
    "E49-MAHI": { field: "support", snippet: "尼眾有度人、受戒、作衣與戒律疑問無人可問，另受輕侮" },
    "E49-SARVA": { field: "support", snippet: "因舊識鬱多羅而離有比丘住處安居" },
    "E49-MAHA": { field: "support", snippet: "無比丘而開始安居稱越敬法；本段不是獨立波逸提條" },
    "E49-MULA": { field: "support", snippet: "制無苾芻處安居為波逸底迦，定義為三月夏安居" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "簡單地圖是現代改編的示意圖，不是歷史重建；圖上遠近只是示意，沒有量過的距離。",
  dragHint: "可以按放標記的鈕，也可以把鈕拖到圖上的空地放開，或直接點圖上的空地，效果一樣。",
  placeNear: "放到靠近比丘的空地",
  placeFar: "放到離得遠的空地",
  places: { near: "靠近比丘住處的空地", far: "離得遠的空地" },
  retry: "收回標記",
  reset: "全部重來",
  startCaption: "標記還在圖的下方，兩塊空地都還沒有放過標記。選一塊空地放放看。",
  nearCaption: "標記放到靠近比丘住處的空地了，停在比丘住處旁邊那塊空地上。",
  farCaption: "同一個標記放到離得遠的空地了，停在圖的另一邊。",
  alreadyNear: "標記已經在靠近比丘住處的空地上了。想換一塊空地，直接按另一邊的鈕，或按「收回標記」。",
  alreadyFar: "標記已經在離得遠的空地上了。想換一塊空地，直接按另一邊的鈕，或按「收回標記」。",
  droppedAway: "標記還沒有拖到圖上的空地。按放標記的鈕，或直接點圖上的一塊空地，效果一樣。",
  retryCaption: "標記收回圖的下方了。已經試過的地方還記在下面的清單，可以再放一次。",
  resetCaption: "全部重來：標記回到圖的下方，兩塊空地都還沒有試過。",
  nothingToRetry: "標記還在圖的下方，不用收回。選一塊空地放放看。",
  tryOther: "再把標記放到另一塊空地比比看。",
  bothCaption: "兩塊空地都試過了。往下看收束。",
  readoutTitle: "兩塊空地都試過之後：逐本登錄摘要",
  readoutEmpty: "把標記放到空地之後，這裡會列出試過的地方。",
  readoutNear: "靠近比丘住處的空地：標記放過這裡",
  readoutFar: "離得遠的空地：標記放過這裡",
  readoutNote: "地圖和空地是現代改編的示意，遠近只是示意，沒有量過的距離。六本摘要分開列，各本只標自己的出處，不併成一套。",
  statementHeading: "命題摘要",
  witnessHeading: (label) => label,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "登錄說的",
  diffHeading: "各本之間的差異（登錄原文）",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { place: "（標記輕放的聲音）" },
};
