// Scene data for 國王的兩問 (claim C00-012-R9-01; witnesses E00-SN3.24, E00-SA1145).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/king/scene.test.mjs against scripts/data, read-only.)
// Registry apparatus is rendered verbatim; the shared builder exempts exact registry text from the product-term scan.

export default {
  id: "king",
  title: "國王的兩問",
  claim: "C00-012-R9-01",
  witnessesShown: ["E00-SN3.24", "E00-SA1145"],
  invite: "桌上有兩條軌道。先把第一問分到第一條軌道，再把第二問分到第二條軌道。",
  verbLabel: "分",
  labels: ["現代改編", "雙軌示意"],
  staticFrames: [
    { caption: "一張桌子，桌上左右各有一條軌道，中間放著兩張問題卡。（示意）" },
    { caption: "把第一問的卡分到第一條軌道，卡片停在左邊。（示意）" },
    { caption: "把第二問的卡分到第二條軌道，卡片停在右邊，兩張卡不疊在一起。（示意）" },
    { caption: "兩條軌道分開，軌道旁的字句各自標明出處。（示意）" },
    { caption: "問題卡是現代畫的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "一邊把第一問的卡分到第一條軌道，另一邊把第二問的卡分到第二條軌道，兩張卡分開停著。卡片放下之後，軌道旁會出現登錄摘要的字句和出處，兩邊的字句不併在一起。",
    // Verbatim copy of the registry limitations field.
    limits: "兩問分立，不將各種公益目的混成單一功德排行榜。戒德與果益是古代宗教表述，不能以制服、家世、頭銜判定證悟。現代搬運情境是虛構類比，不是古代軍事訓練或教人戰鬥，也不評估受助者價值或捐款報酬。",
  },
  quotes: [
    { witness: "E00-SN3.24", field: "support", snippet: "國王兩問及戒德" },
    { witness: "E00-SA1145", field: "support", snippet: "國王兩問；a08–26四方來者、受訓與賞賜" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-SN3.24": "《相應部》SN 3.24〈弓術經〉",
    "E00-SA1145": "《雜阿含》第1145經",
  },
  // One registry summary per track, kept on its own track and never merged with the other track.
  // Both snippets are literal substrings of the claim `story` field, in story order: wish first, fruit second.
  trackCards: {
    wish: { sourceId: "C00-012-R9-01", field: "story", snippet: "先問應把東西施給誰，佛陀答：隨心樂意、有信心之處" },
    fruit: { sourceId: "C00-012-R9-01", field: "story", snippet: "施給誰有大果報？佛陀提醒，這已是另一個問題" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "雙軌示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  separateWish: "把第一問分到第一條軌道",
  separateFruit: "把第二問分到第二條軌道",
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "兩條軌道都空著，中間放著兩張問題卡。先分一張看看。",
  wishCaption: "第一問的卡分到第一條軌道了。軌道旁的字句標明出處。",
  fruitCaption: "第二問的卡分到第二條軌道了。軌道旁的字句標明出處。",
  alreadyWish: "第一問的卡已經分到第一條軌道了。想看另一條軌道，按另一邊的鈕。",
  alreadyFruit: "第二問的卡已經分到第二條軌道了。想看另一條軌道，按另一邊的鈕。",
  crossWish: "第一問的卡不能放到第二條軌道。兩問分開，一問一軌；想放第一問，按第一邊的鈕，或把卡拖到第一條軌道。",
  crossFruit: "第二問的卡不能放到第一條軌道。兩問分開，一問一軌；想放第二問，按第二邊的鈕，或把卡拖到第二條軌道。",
  droppedMiddle: "卡還在中間，沒有分到軌道。按鈕，或把卡拖到一條軌道上。",
  retryCaption: "這一格收起來了。已經分好的軌道還在，可以繼續分另一問。",
  resetCaption: "全部重來：兩條軌道都空著，兩張卡回到中間。",
  nothingToRetry: "現在沒有分起來的這一格，不用收。選一張卡分到軌道。",
  tryOther: "再把另一問分到另一條軌道。",
  bothCaption: "兩條軌道都分好了。往下看收束。",
  readoutTitle: "兩條軌道上的字句",
  readoutEmpty: "分到軌道之後，這裡會列出該軌道的登錄摘要和出處。",
  headingWish: "第一條軌道",
  headingFruit: "第二條軌道",
  trackNote: "兩條軌道的字句分開列，不併成一句。卡片也可以用拖曳分到軌道，按鈕的效果相同。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-012-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C00-012-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { wish: "（卡片輕放的聲音）", fruit: "（卡片輕放的聲音）" },
};
