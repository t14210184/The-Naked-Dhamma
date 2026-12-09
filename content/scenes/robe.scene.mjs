// Scene data for 瞿曇彌贈衣 (claim C00-006-R9-01; witnesses E00-MN142, E00-MA180).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/robe/scene.test.mjs against scripts/data, read-only.)
// The two witnesses' accounts of who speaks about the debt of gratitude are kept separate in
// extras.gratitude and never merged into one combined reading.

export default {
  id: "robe",
  title: "瞿曇彌贈衣",
  claim: "C00-006-R9-01",
  witnessesShown: ["E00-MN142", "E00-MA180"],
  invite: "同一件親手做好的新衣。先朝佛陀這邊捧起來看看，再朝僧眾那邊捧起來看看。",
  verbLabel: "施",
  labels: ["現代改編", "示意流向"],
  staticFrames: [
    { caption: "桌上放著一件親手做好的新衣，旁邊站著畫中的人。衣裳還沒送出去。（示意）" },
    { caption: "把這件新衣捧向佛陀這邊：衣裳離開桌面，朝著一個人的方向。（示意）" },
    { caption: "把同一件新衣轉向僧眾那邊：衣裳朝著大家一起的方向。（示意）" },
    { caption: "同一件衣裳，朝兩個方向各試過一次，先後不分，不比較。（示意）" },
    { caption: "衣裳的去向只是示意，經文原句見下方出處。（示意）" },
  ],
  closing: {
    saw: "畫中的人捧著親手做好的新衣，想施給佛陀；一次又一次聽見請她施給僧眾的請託，衣裳轉向僧眾那邊。同一個流向試完，再換一個方向，兩邊分開試看，先後不比較。恩惠由誰來說，兩本各有記載，見下方經文說的，分開看。",
    // Verbatim copy of the registry limitations field.
    limits: "這是古經中的布施倫理與果報論述，不是任何寺院的財務認證；不把供養僧眾當作必須捐給某特定團體的理由，也不以人之財富、服飾或宗教地位推定證悟。實際捐贈仍可考察透明度與用途。虛構贈衣只顯示指定個人與共同用途兩種流向，不預測果報。",
  },
  quotes: [
    { witness: "E00-MN142", field: "support", snippet: "新衣三求、養育與法恩" },
    { witness: "E00-MA180", field: "support", snippet: "新金縷衣三求、養育與法恩" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-MN142": "《中部》第142經〈施分別經〉",
    "E00-MA180": "《中阿含》第180經〈瞿曇彌經〉",
  },
  // Who speaks about the debt of gratitude, one passage per witness, quoted from the claim record.
  // The two accounts differ in the registry (who speaks first and who responds); they are shown
  // on separate blocks and never combined into one merged reading.
  gratitude: {
    pali: { sourceId: "C00-006-R9-01", field: "differences", snippet: "MN 142:3.1–10由阿難陳述養育恩與佛陀的法上助益" },
    ma: { sourceId: "C00-006-R9-01", field: "differences", snippet: "佛陀於a07–19親自回應、陳述助益及法恩難報" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意流向",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  offerPerson: "施給佛陀",
  offerSangha: "施給僧眾",
  retry: "再試一次",
  reset: "全部重來",
  retryHint: "把新衣放回桌上，再選一個方向。",
  startCaption: "一件親手做好的新衣放在桌上，旁邊站著畫中的人。衣裳還沒送出去。",
  personCaption: "新衣捧向佛陀這邊：衣裳離開桌面，朝著一個人的方向。畫中的人聽見一次又一次請她施給僧眾的請託，還沒轉向。",
  sanghaCaption: "新衣轉向僧眾那邊：同一件衣裳，朝著大家一起的方向。畫中的人把衣裳捧向那邊。",
  alreadyPerson: "新衣已經朝佛陀這邊了。想換一個方向，直接按另一個施的鈕，或按「再試一次」。",
  alreadySangha: "新衣已經朝僧眾那邊了。想換一個方向，直接按另一個施的鈕，或按「再試一次」。",
  retryCaption: "新衣放回桌上了。再選一個方向試試看。",
  resetCaption: "全部重來：新衣回到桌上，兩個方向都還沒試。",
  tryOther: "再試另一個方向，看看衣裳朝那邊的時候是什麼樣子。",
  bothCaption: "兩個方向都試過了。往下看收束。",
  readoutTitle: "試過的流向",
  readoutEmpty: "施過去之後，這裡會列出試過的方向。",
  readoutRow: (name) => `${name}：這個方向看過了`,
  nothingToRetry: "新衣還在桌上，不用放回。選一個方向試試看。",
  readoutNote: "兩個方向只是先後試看，不比較先後，也不評等。衣裳的樣子是畫的示意，不是經文裡的圖。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按這段出自哪裡查看。",
  gratitudeHeading: "恩惠由誰來說（登錄摘要）",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜${sourceId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { person: "（衣料輕輕展開的聲音）", sangha: "（衣料展開的聲音）" },
};
