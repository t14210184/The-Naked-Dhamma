// Scene data for 鋸喻 (claim C13-005-R9-01; witnesses E81-MN21, E81-MA193).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/saw/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "saw",
  title: "鋸喻",
  claim: "C13-005-R9-01",
  witnessesShown: ["E81-MN21", "E81-MA193"],
  invite: "桌上有三格空面板。先翻開第一格，再翻到第三格，看看鋸喻旁邊的限制。",
  verbLabel: "翻",
  labels: ["現代改編", "面板示意"],
  staticFrames: [
    { caption: "桌上有三格空面板，面板下面放著三張卡片。（示意）" },
    { caption: "把第一張卡片放到第一格，面板上出現故事的登錄摘要。（示意）" },
    { caption: "把第二張卡片放到第二格，面板上換成同一段故事後續的登錄摘要。（示意）" },
    { caption: "把第三張卡片放到第三格，鋸喻的登錄摘要旁邊同時出現限制的登錄摘要。（示意）" },
    { caption: "卡片與面板是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "三格面板依序翻開：前兩格是同一段故事先後的登錄摘要，第三格是鋸喻的登錄摘要，旁邊同時列出限制的登錄摘要。三張卡片停在各自的格子裡，每格的字句分開標明出處，不併成一句。傷害的場面沒有畫出來。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE只限此二經共同敘事及教導方向，不宣稱故事為獨立可證的史實。古代奴婢制度與現代平等人權、勞動關係不同；一坐食的經中經驗不是普遍醫療或飲食處方；鋸喻是出家者不瞋的極端修習譬喻，絕非要求受害者忍受暴力、放棄逃離、求援、依法處理或辨別事實。現代互動只演示訊息處理的選擇與已設定後果，非預測人心、測量忍辱、保證和解或證果。增壹阿含50.8僅取得部分平行索引，未實讀，不計見證。",
  },
  quotes: [
    { witness: "E81-MN21", field: "support", snippet: "三次晚起令平日溫和名聲破滅" },
    { witness: "E81-MA193", field: "support", snippet: "三次晚起及名聲逆轉" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E81-MN21": "《中部》21 Kakacūpamasutta（鋸喻經）",
    "E81-MA193": "《中阿含經》193〈牟犁破群那經〉",
  },
  // One registry summary per panel, kept in story order and never merged with another panel.
  // Snippets are literal substrings of the named claim field, in story order: story first, saw last.
  panelCards: {
    vede: { sourceId: "C13-005-R9-01", field: "story", snippet: "富有的鞞陀提素以溫和聞名；勤勞的婢女黑（巴利名 Kāḷī）想知道主人是真的不生氣，還是因為自己總把工作做好" },
    turn: { sourceId: "C13-005-R9-01", field: "story", snippet: "她三次故意晚起，主人的不滿逐次加劇，第三次竟打傷她的頭。她向鄰人揭露此事，主人原先的好名聲便逆轉" },
    saw: { sourceId: "C13-005-R9-01", field: "story", snippet: "最後以遭盜賊用鋸傷害的極端假設，教導不讓心生瞋、不出惡語，對他人修慈。這不是叫人重演傷害。" },
  },
  // The limitations summary shown beside the saw panel, copied verbatim from the named claim field.
  sawLimit: { sourceId: "C13-005-R9-01", field: "limitations", snippet: "鋸喻是出家者不瞋的極端修習譬喻，絕非要求受害者忍受暴力、放棄逃離、求援、依法處理或辨別事實。" },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "面板示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把卡片拖到格子上放開，也可以按下面的鈕，效果一樣。按鈕可以直接翻開下一格，不用拖。",
  showFirst: "翻開第一格",
  showSecond: "翻開第二格",
  showThird: "翻開第三格",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "三格都還沒翻開。桌上放著三張卡片，先翻開第一格看看。",
  firstCaption: "第一格翻開了。面板上的字句標明出處。",
  secondCaption: "第二格翻開了。面板上的字句標明出處，仍然分開列。",
  thirdCaption: "第三格翻開了。鋸喻的字句旁邊同時列出限制的登錄摘要。",
  alreadyFirst: "第一格已經翻開了。想看下一格，按下一格的鈕，或把下一張卡片拖到下一格。",
  alreadySecond: "第二格已經翻開了。想看下一格，按下一格的鈕，或把下一張卡片拖到下一格。",
  alreadyThird: "第三格已經翻開了。三格都翻開了，往下看收束。",
  wrongSlot: "這張卡片不能放到這一格。一張卡片只能放到自己的格子，按鈕也對應同一格。",
  needPrevious: (name) => `要先翻開${name}，才能翻開這一格。先按${name}的鈕，或把那張卡片拖到對應的那一格。`,
  droppedMiddle: "卡片還沒有放到格子上。按對應格子的鈕，或把卡片拖到一格的格框裡面。",
  retryCaption: "這一格收起來了。已經翻開的格子還在，可以繼續翻下一格。",
  resetCaption: "全部重來：三格都還沒翻開，三張卡片回到桌上。",
  nothingToRetry: "現在沒有翻開到這一格，不用收。選一格翻開看看。",
  tryNext: "再翻開下一格看看。",
  allCaption: "三格都翻開了。往下看收束。",
  readoutTitle: "面板上的字句",
  readoutEmpty: "翻開格子之後，這裡會列出該格的登錄摘要和出處。",
  headingFirst: "第一格",
  headingSecond: "第二格",
  headingThird: "第三格：鋸喻",
  limitsPanelHeading: "同一格旁邊的限制",
  panelNote: "三格的字句分開列，不併成一句。第三格旁邊的限制字句逐字照登錄列出，不改寫。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C13-005-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C13-005-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { vede: "（卡片輕放的聲音）", turn: "（卡片輕放的聲音）", saw: "（卡片輕放的聲音）" },
};
