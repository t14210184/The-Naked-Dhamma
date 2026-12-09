// Scene data for 百鍋／三百釜與慈心 (claim C00-005-R9-01; witnesses E00-SN20.4, E00-SA1253).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// The two witnesses are kept apart: the Pali witness and the Han witness each carry their own wording and
// their own count, never a merged number.
// (Checked by tests/v2/metta/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "metta",
  title: "百鍋／三百釜與慈心",
  claim: "C00-005-R9-01",
  witnessesShown: ["E00-SN20.4", "E00-SA1253"],
  invite: "先看一條長長的送食列，再看一小段慈心片刻。兩條放在一起比一比。",
  verbLabel: "比",
  labels: ["示意模型", "現代改編"],
  staticFrames: [
    { caption: "一條長長的送食列，分成早晨、中午、傍晚三段。旁邊只有一小段慈心片刻。畫中的人站在兩條中間看。（示意）" },
    { caption: "長條先出現：早晨一段，中午一段，傍晚一段，每段都畫著一鍋一鍋的食物。（示意）" },
    { caption: "小段出現：短短一截，像擠牛乳時的一小會兒，長度只有長條的一小截。（示意）" },
    { caption: "長條很長，小段很短。兩條放在同一張畫裡比長短，眼睛看得很清楚。這是示意畫面，不是測量。（示意）" },
    { caption: "長短只是幫助看見對比，經文原句見下方出處。（示意）" },
  ],
  closing: {
    saw: "先看到一條很長的送食列，分成早晨、中午、傍晚三段，每段都畫著一鍋一鍋的食物；再看到一小段慈心片刻，短得只有一小截。兩條放在一起，長短很不一樣。畫面只用長短幫你看這兩件事的對比，不量任何東西。",
    // Verbatim copy of the registry limitations field.
    limits: "果益比較屬經文宗教表述，不是量化功德、改善身體健康的實驗或捐款兌換率。不以虛構食物數或祝願次數代表功德。操作呈現各本數字與想像中的練習範圍，不測心念或療效。",
  },
  quotes: [
    { witness: "E00-SN20.4", field: "support", snippet: "三時各百鍋，短暫慈心果益比較及反覆修習" },
    { witness: "E00-SA1253", field: "support", snippet: "三時各三百釜，向一切眾生短暫修慈、比較及勸修" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-SN20.4": "《相應部》SN 20.4〈大口鍋經〉",
    "E00-SA1253": "《雜阿含》第1253經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  showGift: "看三時送食那一條",
  showMetta: "看慈心片刻那一條",
  retry: "放回再選",
  reset: "全部重來",
  retryHint: "先把這一條收起來，再選另一條看。",
  giftLabel: "三時送食",
  mettaLabel: "慈心片刻",
  startCaption: "畫面中央有兩條空軌道：一條長長的，一條短短的。先選一條看。",
  giftCaption: "送食那一條出現了：早晨、中午、傍晚三段，每段畫著一鍋一鍋的食物。另一條空著。",
  mettaCaption: "慈心片刻那一小段出現了：短短一截，像擠牛乳時的一小會兒。另一條空著。",
  alreadyGift: "送食那一條已經在畫面上了。想看另一條，直接按另一個鈕，或按「放回再選」。",
  alreadyMetta: "慈心片刻那一小段已經在畫面上了。想看另一條，直接按另一個鈕，或按「放回再選」。",
  retryCaption: "這一條收起來了。再選一條看。",
  resetCaption: "全部重來：兩條都收起來，還沒看過。",
  tryOther: "再看另一條，比一比。",
  bothCaption: "兩條都看過了。往下看收束。",
  readoutTitle: "示意模型：兩條的長短",
  readoutEmpty: "選一條看之後，這裡會列出畫面的長短。",
  readoutCommon: "兩條都在同一張畫裡比長短（示意長短）",
  readoutRow: (name, units) => `${name}：示意長度 ${units}（畫面比例，不是經文數字）`,
  readoutCompare: () => "送食那條長得多，慈心片刻只有一小截。長短只是畫面比例，不是換算出來的數值。",
  nothingToRetry: "兩條都還沒出現，不用收。選一條看。",
  readoutNote: "長短是畫面自訂的比例：長條畫三個時段反覆出現的送食，小段畫片刻。兩本的數字分開寫在下方引文，不合併，不換算。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄的摘要文字（登錄摘要，非經文逐字），不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { gift: "（輕輕的鍋蓋聲，食物一鍋一鍋排開）", metta: "（短短的擠乳聲，停在片刻）" },
};
