// Scene data for 先到不等於創造 (claim C00-017-R9-01; witnesses E00-BRAHMA-DN1, E00-BRAHMA-DA21).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/brahma/scene.test.mjs against scripts/data, read-only.)
// Registry apparatus is rendered verbatim; the shared builder exempts exact registry text from the product-term scan.

export default {
  id: "brahma",
  title: "先到不等於創造",
  claim: "C00-017-R9-01",
  witnessesShown: ["E00-BRAHMA-DN1", "E00-BRAHMA-DA21"],
  invite: "把視點沿著時間軸移一格，重播先後到達的次序，看看先到並不等於創造。",
  verbLabel: "重播",
  labels: ["時間軸示意", "現代改編"],
  staticFrames: [
    { caption: "一條時間軸，軸上有幾個空節點，旁邊放著一個視點標記。（示意）" },
    { caption: "把視點移到最前面的節點停下，那個節點亮起。（示意）" },
    { caption: "視點再移到後面的節點，後面的節點亮起，看過的節點還亮著。（示意）" },
    { caption: "每個節點旁的字句分開標明出處，重播只換正在看的位置。（示意）" },
    { caption: "時間軸和節點是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "視點沿著時間軸停在每個節點。先到的節點排在前面，後來者的節點排在後面，每個節點旁都標有登錄摘要和出處；重播只是換正在看的位置，時間軸上的次序和字句都不變。",
    // Verbatim copy of the registry limitations field.
    limits: "此為古代經典宗教敘事的共同內容，不是證明梵天、宿命記憶、世界成壞或宇宙起源已經科學驗證，也不是對其他宗教的真偽裁決。現代因果判斷示意為自撰虛構情境；不以此代替經中離著與出離的修行目標。本批僅核這一見解及相關結語，未將全部六十二見逐一准入。",
  },
  quotes: [
    { witness: "E00-BRAHMA-DN1", field: "support", snippet: "2.5.1–12 兩方由先後形成造物者之見" },
    { witness: "E00-BRAHMA-DA21", field: "support", snippet: "90b21–90c05 空梵天、愛著願望、先後與化造推論" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-BRAHMA-DN1": "《長部》第1經 Brahmajālasutta（梵網經）",
    "E00-BRAHMA-DA21": "《長阿含經》第21經《梵動經》卷14",
  },
  // One registry summary per timeline step, kept in story order and never merged with another step.
  // Every snippet is a literal substring of the claim `story` field.
  stepCards: {
    first: { sourceId: "C00-017-R9-01", field: "story", snippet: "世界重新形成時，一個眾生因壽命或福報等條件終了，先到空的梵天住處" },
    wish: { sourceId: "C00-017-R9-01", field: "story", snippet: "他獨自生活，希望其他眾生也來。後來其他眾生也因自身條件終了而來" },
    creator: { sourceId: "C00-017-R9-01", field: "story", snippet: "他心想：「我先在這裡，後來的人是我創造的。」" },
    followers: { sourceId: "C00-017-R9-01", field: "story", snippet: "後來者也因為看到他先在，認定自己由他所造" },
    memory: { sourceId: "C00-017-R9-01", field: "story", snippet: "憶起先前在梵天的生活，於是認定大梵永恆不變、自己等眾生則無常" },
    net: { sourceId: "C00-017-R9-01", field: "story", snippet: "經末再以細網捕魚比喻執在各類見解" },
    release: { sourceId: "C00-017-R9-01", field: "story", snippet: "指出應如實知六觸的生起、消失、滋味、過患及出離" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "時間軸示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以拖視點標記到時間軸的節點上放開，也可以按下面的按鈕，效果一樣。",
  stepLabels: {
    first: "最前面的節點",
    wish: "後來者到達的節點",
    creator: "先來者推論的節點",
    followers: "後來者推論的節點",
    memory: "憶起一段經歷的節點",
    net: "細網譬喻的節點",
    release: "六觸出離的節點",
  },
  viewFirst: "停在最前面的節點",
  viewWish: "停在後來者到達的節點",
  viewCreator: "停在先來者推論的節點",
  viewFollowers: "停在後來者推論的節點",
  viewMemory: "停在憶起一段經歷的節點",
  viewNet: "停在細網譬喻的節點",
  viewRelease: "停在六觸出離的節點",
  retry: "收回視點重播",
  reset: "全部重來",
  startCaption: "時間軸上還沒有亮起的節點。視點標記停在軸的旁邊，先移到最前面的節點看看。",
  firstCaption: "視點停在最前面的節點，這個節點亮起，排在時間軸的最前面。",
  wishCaption: "視點停在下一個節點，後來者到達的節點亮起，先來者排前面、後來者排後面。",
  creatorCaption: "視點停在先來者推論的節點。節點旁的字句標明，這是先來者形成的想法。",
  followersCaption: "視點停在後來者推論的節點。兩個推論排在先後之間，次序可以重播回去看。",
  memoryCaption: "視點停在憶起一段經歷的節點，前面看過的節點還亮著。",
  netCaption: "視點停在細網譬喻的節點，時間軸走到了後段。",
  releaseCaption: "視點停在最後一段的節點，時間軸即將看完。",
  alreadyViewing: (label) => `視點已經停在${label}了。想看別處，按別的節點鈕，或把視點標記拖到別的節點。`,
  droppedOutside: "視點標記還在旁邊，沒有停到節點上。按鈕，或把標記拖到一個節點上放開。",
  retryCaption: "視點收回來了。看過的節點還亮著，可以換一個節點停下重播。",
  resetCaption: "全部重來：視點回到軸的旁邊，時間軸上還沒有亮起的節點。",
  nothingToRetry: "視點還沒有停到任何節點，不用收回。選一個節點停下看看。",
  tryOther: "再把視點移到別的節點。",
  allCaption: "時間軸上的節點都看過了。往下看收束。",
  readoutTitle: "時間軸上看過的節點",
  readoutEmpty: "視點停到節點之後，這裡會列出該節點的登錄摘要和出處。",
  readoutNote: "各節點的字句分開列，不併成一句。重播只換正在看的位置，次序和字句都不變；標記也可以用拖曳停到節點，按鈕的效果相同。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-017-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C00-017-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { view: "（輕輕停下的聲音）" },
};
