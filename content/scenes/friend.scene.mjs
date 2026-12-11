// Scene data for 善友同行 (claim C00-025-R9-01; witnesses E00-FRIEND-SN452, E00-FRIEND-SA768, E00-FRIEND-SA726).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/friend/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "friend",
  title: "善友同行",
  claim: "C00-025-R9-01",
  witnessesShown: ["E00-FRIEND-SN452", "E00-FRIEND-SA768", "E00-FRIEND-SA726"],
  invite: "一條小路，路旁站著一位善友。先自己一步一步走看看，再請善友走在旁邊比比看。",
  verbLabel: "走",
  labels: ["同行示意", "現代改編"],
  staticFrames: [
    { caption: "一條小路上有幾塊踏腳石，畫中的人站在第一塊，善友在路旁等著。（示意）" },
    { caption: "善友走到畫中的人旁邊，抬起手指出前面的路。（示意）" },
    { caption: "畫中的人自己邁步走到下一塊踏腳石，善友跟著走在旁邊。（示意）" },
    { caption: "畫中的人也可以自己走，善友留在路旁。（示意）" },
    { caption: "走法只在畫面呈現，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "畫中的人自己一步一步走過踏腳石的時候，善友留在路旁；善友走到旁邊之後，抬手指出前面的路，畫中的人自己邁步，善友跟著走在旁邊。畫面只呈現誰在旁邊、誰邁步，善友沒有替畫中的人走路。",
    // Verbatim copy of the registry limitations field.
    limits: "限定共同內容為善知識、善伴與實際修習的關聯；不可把善友理解成無條件服從權威、交朋友就能保證解脫或現代社會心理學的實證結論。各本地點、問答與所列修習項目不強行拼合；超自然或解脫敘述不是現代科學已證實的效果。",
  },
  quotes: [
    { witness: "E00-FRIEND-SN452", field: "support", snippet: "阿難稱善友、善伴、善同行是半梵行" },
    { witness: "E00-FRIEND-SA768", field: "support", snippet: "佛陀稱滿淨具梵行為善知識" },
    { witness: "E00-FRIEND-SA726", field: "support", snippet: "佛陀不認同並強調清白完整梵行及善伴" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-FRIEND-SN452": "《相應部》SN 45.2 Upaḍḍha（半梵行）",
    "E00-FRIEND-SA768": "《雜阿含經》第768經",
    "E00-FRIEND-SA726": "《雜阿含經》第726經",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "同行示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖路旁的善友到畫中人旁邊的踏腳石上放開，也可以按下面的按鈕，效果一樣。",
  join: "請善友走在旁邊",
  step: "自己走一步",
  retry: "回到起點",
  reset: "全部重來",
  startCaption: "小路上有幾塊踏腳石。畫中的人站在第一塊，善友在路旁等著。每一步都由畫中的人自己走。",
  aloneCaption: "畫中的人自己走了一步，走到下一塊踏腳石。善友還在路旁，沒有替他走。",
  togetherCaption: "善友走在旁邊，抬手指出前面的路。畫中的人自己邁了一步，善友跟著走在旁邊。",
  joinedCaption: "善友走到旁邊站好，抬手指出前面的路。路要自己走，按「自己走一步」邁步看看。",
  endCaption: "已經走到最後一塊踏腳石了。",
  tryOtherAlone: "再試試請善友走在旁邊，一起走幾步。",
  tryOtherTogether: "再試試自己一個人走幾步，比一比。",
  bothCaption: "兩種走法都試過了。往下看收束。",
  alreadyJoined: "善友已經在旁邊了。按「自己走一步」自己邁步，善友不會替你走。",
  alreadyEnd: "已經走到最後一塊踏腳石了。想再走一次，按「回到起點」。",
  droppedElsewhere: "善友還在原地。把善友拖到畫中人旁邊的踏腳石上，或按「請善友走在旁邊」。",
  nothingToRetry: "還在起點，善友也還沒走過來，不用回到起點。先請善友走過來，或自己走一步。",
  retryCaption: "回到第一塊踏腳石，善友也回到路旁等著。已經試過的走法記在下面。",
  resetCaption: "全部重來：畫中的人回到第一塊踏腳石，善友回到路旁，還沒有走半步。",
  readoutTitle: "兩種走法",
  readoutEmpty: "走過之後，這裡會列出試過的走法。",
  readoutAlone: "自己走：畫中的人自己一步一步走，善友留在路旁。",
  readoutTogether: "有善友在旁邊：善友指出前面的路，畫中的人自己邁步，善友跟著走在旁邊。",
  readoutNote: "畫面裡的人與小路是現代改編的示意。善友只在旁邊指路；每一步都是畫中的人自己走的，善友從不替他走，也不會走在他前面。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-025-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { join: "（衣料輕響，腳步停下）", alone: "（輕輕的腳步聲）", together: "（兩人的輕輕腳步聲）" },
};
