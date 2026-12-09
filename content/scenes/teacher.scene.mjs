// Scene data for 調查老師 (claim C03-001-R9-01; witnesses E06-MN47, E06-MA186).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/teacher/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "teacher",
  title: "調查老師",
  claim: "C03-001-R9-01",
  witnessesShown: ["E06-MN47", "E06-MA186"],
  invite: "不能直接知道心裡。先用眼睛看、用耳朵聽，把三段時間的言行記進筆記。",
  verbLabel: "觀察",
  labels: ["調查筆記", "現代改編"],
  staticFrames: [
    { caption: "書桌旁坐著一位老師，畫中的人拿著一本調查筆記，準備觀察。（示意）" },
    { caption: "第一段時間：畫中的人用眼睛看、用耳朵聽，把能知道的言行記下一筆。（示意）" },
    { caption: "第二段時間：畫中的人再記一筆。只看一次，不夠看是否持久。（示意）" },
    { caption: "第三段時間：三段時間都有了筆記。筆記記的是言行，不是任何人的內心。（示意）" },
    { caption: "這頁畫面是現代改編。經文登錄摘要見下方出處（登錄摘要，非經文逐字）。（示意）" },
  ],
  closing: {
    saw: "三段時間都記下了。筆記裡只有眼睛和耳朵能知道的言行；隔一段時間再來看一次，才看得出良好行為是長久如此，還是一時的。這本筆記沒有記下任何人的內心。",
    // Verbatim copy of the registry limitations field.
    limits: "共同宗教教誡不等於歷史對話逐字實錄或驗證覺悟、全知、神通的科學方法。外在觀察有取樣與情境限制，無法證明無過失或內在解脫；現代社區海報案例不是古經事件。兩部早期傳承不同，但不推定其共同祖源的細節或所有傳本均一致。",
  },
  quotes: [
    { witness: "E06-MN47", field: "support", snippet: "不能知他心而查驗如來" },
    { witness: "E06-MN47", field: "support", snippet: "親問、聞法與親身理解，建立有根據的信心" },
    { witness: "E06-MA186", field: "support", snippet: "不知他心，眼知色耳聞聲" },
    { witness: "E06-MA186", field: "support", snippet: "問理由、聞法與理解而生靖信" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E06-MN47": "《中部》MN 47〈思察經〉Vīmaṁsakasutta",
    "E06-MA186": "《中阿含經》第186經〈求解經〉",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "調查筆記",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  observeEarly: "觀察第一段時間",
  observeMiddle: "觀察第二段時間",
  observeLate: "觀察第三段時間",
  rest: "停筆",
  reset: "全部重來",
  restHint: "停筆，回到書桌再繼續。",
  earlyLabel: "第一段時間",
  middleLabel: "第二段時間",
  lateLabel: "第三段時間",
  startCaption: "書桌旁坐著一位老師，畫中的人拿著筆。按一段時間，觀察並記下眼睛和耳朵能知道的言行。",
  earlyCaption: "第一段時間：畫中的人用眼睛看、用耳朵聽，把能知道的言行記下一筆。",
  middleCaption: "第二段時間：畫中的人再看一次，又記下一筆。只看一次，不夠看是否持久。",
  lateCaption: "第三段時間：畫中的人第三次記下一筆。三段時間都有了筆記。",
  alreadyEarly: "第一段時間已經記下了。想看別段時間，直接按另一段時間的鈕，或按「停筆」回到書桌。",
  alreadyMiddle: "第二段時間已經記下了。想看別段時間，直接按另一段時間的鈕，或按「停筆」回到書桌。",
  alreadyLate: "第三段時間已經記下了。想看別段時間，直接按另一段時間的鈕，或按「停筆」回到書桌。",
  restCaption: "停筆了。筆記保留，再按另一段時間繼續記。",
  resetCaption: "全部重來：筆記清空，三段時間都還沒觀察。",
  tryOther: "再觀察另一段時間，看看是否持久。",
  allCaption: "三段時間都記下了。往下看收束。",
  notebookTitle: "調查筆記",
  notebookEmpty: "觀察之後，這裡會列出記下的時間。",
  notebookRow: (label) => `${label}：眼睛和耳朵能知道的言行，記下一筆。`,
  notebookNote: "筆記只記眼睛和耳朵能知道的言行，不記心裡。這是現代改編的示意筆記，不是測量，記下的次數也不是看懂了多少。",
  nothingToRest: "筆還沒落下，不用停筆。按一段時間開始觀察。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字（登錄摘要，非經文逐字）。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  quoteCaption: (claimId, witness, field, label) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜登錄欄位 ${field}｜${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { note: "（輕輕的落筆聲）" },
};
