// Scene data for 十善業 (claim C00-016-R9-01; witnesses E00-AN10.176, E00-SA1039, E00-MN41, E00-SA1042).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/ten-deeds/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "ten-deeds",
  title: "十善業",
  claim: "C00-016-R9-01",
  witnessesShown: ["E00-AN10.176", "E00-SA1039", "E00-MN41", "E00-SA1042"],
  invite: "桌上擺著卡片和三個托盤。把每張卡放到對的地方，或按下面的按鈕，效果一樣。",
  verbLabel: "放",
  labels: ["現代改編", "分側示意"],
  staticFrames: [
    { caption: "桌上放著卡片，旁邊有三個托盤，托盤上方各有一格。（示意）" },
    { caption: "把一張卡放到托盤上，卡停在托盤裡。（示意）" },
    { caption: "已經放好的卡留在托盤裡，桌上還剩沒放的卡。（示意）" },
    { caption: "每張卡各自停在自己的托盤，不疊成一堆。（示意）" },
    { caption: "卡片是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "卡片一張一張放進托盤，放好的卡留在托盤裡。把卡放到不屬於它的托盤時，卡會回到桌上，旁邊會出現登錄摘要的字句和出處。",
    // Verbatim copy of the registry limitations field.
    limits: "這是古代宗教倫理與業果敘事，不代表來世、禪定或證悟已被科學證明。正見的宗教性內容照錄其意，不將懷疑或要求證據描述為現代道德過錯；現代關係倫理的同意、不傷害等說明為明示改編，不冒稱古經逐字。互動僅觀察虛構物品的歸還與如實紀錄，並不計量人的善惡、清淨或功德。",
  },
  quotes: [
    { witness: "E00-AN10.176", field: "support", snippet: "觸地、牛糞、青草等不能取代身語意行為" },
    { witness: "E00-SA1039", field: "support", snippet: "清淨儀式與身語意行為的區分" },
    { witness: "E00-MN41", field: "support", snippet: "分別列身三、語四、意三的不善與善" },
    { witness: "E00-SA1042", field: "support", snippet: "十不善與十善以首末省略中間各項" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-AN10.176": "《增支部》AN10.176〈淳陀經〉",
    "E00-SA1039": "《雜阿含經》第1039經",
    "E00-MN41": "《中部》第41經〈娑羅村經〉",
    "E00-SA1042": "《雜阿含經》第1042經",
  },
  // The ten courses of action, copied verbatim from the claim `tenCourseRows` field, in registry order.
  // Each row stays bound to its own key: label, group, unwholesome and wholesome are never merged across rows.
  // (Checked by tests/v2/ten-deeds/scene.test.mjs against scripts/data, read-only.)
  courses: [
    { key: "kill", group: "身", label: "不殺生", unwholesome: "傷害、殺害眾生而不離殺生。", wholesome: "遠離殺生，放下刀杖，對眾生存悲憫。" },
    { key: "steal", group: "身", label: "不偷盜", unwholesome: "取走他人未給的財物。", wholesome: "離偷盜；別人未給的財物不取。" },
    { key: "sexual", group: "身", label: "不邪淫", unwholesome: "對古經所列受保護、已有婚約等關係作不當性行為。", wholesome: "離不當性行為；漢譯另有強干措辭。各本的古代關係清單有差異，不是現代法律或同意規範的完整定義。" },
    { key: "lie", group: "語", label: "不妄語", unwholesome: "明知事實卻作不實陳述，例如未見說見；為自己、他人或利益故意說謊。", wholesome: "如實陳述，遠離故意妄語；漢譯善行段簡述實說。" },
    { key: "divide", group: "語", label: "不兩舌", unwholesome: "向兩邊傳話，破壞和合、助長分裂。", wholesome: "不以傳話分裂他人；促成和合。" },
    { key: "harsh", group: "語", label: "不惡口", unwholesome: "使用粗暴、使人不適的言語。", wholesome: "遠離粗暴辱罵，採合宜、使人願意聽聞的言語。" },
    { key: "idle", group: "語", label: "不綺語", unwholesome: "說不合時宜、不實、無益之言。", wholesome: "說合時、真實、有義之話；不是禁止一般聊天或幽默。" },
    { key: "covet", group: "意", label: "不貪欲", unwholesome: "見到他人的財物，想要據為己有。", wholesome: "不把他人的所有物想成自己應有。" },
    { key: "illwill", group: "意", label: "不瞋恚", unwholesome: "懷有希望他人受傷、被殺等害意。", wholesome: "不存使眾生受害的意念；巴利另有願眾生安樂的措辭。" },
    { key: "view", group: "意", label: "正見", unwholesome: "古經在此列否定布施、善惡業果、父母、修行者證知等的顛倒見。", wholesome: "依古經此處的宗教性見解，包括布施、善惡業果、此世彼世、父母、眾生及修行證知等；不是科學證明或現代道德評分。" },
  ],
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "分側示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把桌上的卡拖到托盤上放開，也可以按下面的按鈕，效果一樣。",
  actionsLabel: "放卡：把卡放到托盤",
  trayLabels: { body: "身", speech: "語", mind: "意" },
  placeCourse: (label, groupLabel) => `把「${label}」放到${groupLabel}`,
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "卡片都還在桌上，三個托盤都空著。先放一張看看。",
  placedCaption: (label, groupLabel) => `「${label}」放到${groupLabel}了。`,
  alreadyPlaced: (label) => `「${label}」已經在托盤裡了。想放另一張，按另一張的鈕。`,
  crossPlaced: (label) => `「${label}」不能放到別的托盤。下面列出登錄裡這張卡的字句和出處。`,
  droppedMiddle: "卡還在桌上，沒有放到托盤。按鈕，或把卡拖到一個托盤上。",
  retryCaption: "這一格收起來了。已經放好的卡還在托盤裡，可以繼續放別張卡。",
  resetCaption: "全部重來：卡片都回到桌上，三個托盤都空著。",
  nothingToRetry: "現在沒有放起來的這一格，不用收。選一張卡放進托盤。",
  tryOther: "再把別張卡放進托盤。",
  allPlacedCaption: "卡片都放好了。往下看收束。",
  readoutTitle: "托盤裡的卡與字句",
  readoutEmpty: "放進托盤之後，這裡會列出那張卡的登錄摘要和出處。",
  readoutNote: "卡片與托盤是現代改編的示意。放好之後，這裡列出登錄摘要和出處；放錯托盤時也會列出。",
  feedbackTitle: "這張卡的登錄字句",
  feedbackNote: "下面是登錄中這張卡的字句，不是現代改編。卡片放回桌上，可以再試一次，或按按鈕放好。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-016-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeCourse: (field) => `（登錄摘要，非經文逐字）｜命題 C00-016-R9-01｜登錄欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { body: "（卡片輕放的聲音）", speech: "（卡片輕放的聲音）", mind: "（卡片輕放的聲音）" },
};
