// Scene data for 人生差異 (claim C00-014-R9-01; witnesses E00-MN135, E00-MA170).
// Data only. Every snippet below is a literal substring of the named registry field of the claim or of a
// shown witness, and is captioned in the view with its claim/evidence ID, the real field name it came
// from, and （登錄摘要，非經文逐字）. Everything else is modern adaptation under a visible 現代改編／示意 label.
// (Checked by tests/v2/life/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "life",
  title: "人生差異",
  claim: "C00-014-R9-01",
  witnessesShown: ["E00-MN135", "E00-MA170"],
  invite: "桌上有幾張觀察卡。先看一張卡，看看問題旁邊的登錄摘要，再一張一張看完。",
  verbLabel: "看",
  labels: ["觀察卡", "現代改編"],
  staticFrames: [
    { caption: "桌上放著幾張觀察卡，卡面朝下，旁邊有一本打開的登錄摘要。（示意）" },
    { caption: "翻開一張卡：卡面上方是問題名稱，下方列出登錄摘要裡寫的行為對照。（示意）" },
    { caption: "把看過的卡放在一邊，下一張還在桌上等著看。（示意）" },
    { caption: "幾張卡都看過之後，桌上只剩登錄摘要與限制說明。（示意）" },
    { caption: "卡面字句是登錄摘要，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "卡一張一張看過：每張卡上方是問題名稱，下方分開列出登錄摘要寫的行為對照，出處欄位照登錄原名標示。看過卡之後，畫面只呈現卡與字句的對應，不用卡面判斷任何人的遭遇。",
    // Verbatim copy of the registry limitations field.
    limits: "不以外貌、健康、身分、財富判定人格與道德，不保證行善可取得任何現世財富、容貌或健康結果。疾病及生活困境有多重可研究的因素；照顧、支持、無障礙與專業協助不應受業報推測阻礙。與MN136／MA171並讀，拒絕從結果倒推唯一原因。虛構活動室的移箱、門口及路線試走只呈現幾何障礙與可見結果，不是實際無障礙尺寸認證或業果推算。",
  },
  quotes: [
    { witness: "E00-MN135", field: "support", snippet: "少病、不施／施而未指定慳惜動機" },
    { witness: "E00-MA170", field: "support", snippet: "705a26–28無疾病而706a23少疾病" },
  ],
  // Claim-level summary, captioned in the view with the claim ID and the real field name.
  claimQuotes: [
    { field: "statement", snippet: "不能倒過來責怪受苦者" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E00-MN135": "《中部》MN 135〈小業分別經〉",
    "E00-MA170": "《中阿含》第170經〈鸚鵡經〉",
  },
  // One observation card per paired-reading row of the claim, in registry order. Each card pairs the
  // row label (the registry's question topic, from the row `label` field) with literal snippets from
  // the named registry field only: `story` snippets are claim-field substrings, `pairedReadingRows`
  // snippets are substrings of that row's `body` field. Variant wording stays in its own snippet and
  // keeps its own attribution words (巴利／漢譯）; snippets are never joined across witnesses.
  cards: [
    {
      key: "life",
      label: "壽命長短",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "story", snippet: "為何有人長壽、有人短壽" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "life", snippet: "殺害或停止殺害、放下傷害工具並憐憫眾生，對照來生人間短壽／長壽的宗教性果報" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "life", snippet: "不可用來推斷個別人的壽命" },
      ],
    },
    {
      key: "illness",
      label: "疾病多少",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "story", snippet: "有人多病、有人少病" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "illness", snippet: "以手、石、木杖或刀具等傷害眾生，或不傷害；經文說及來生疾病的差異" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "illness", snippet: "這不是疾病診斷或治療保證" },
      ],
    },
    {
      key: "appearance",
      label: "容貌差異",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "appearance", snippet: "聽到一點話便發怒怨恨，或即使聽到許多話也不發怒（漢譯說柔軟、粗強言）；經文談容貌的宗教性結果，不可拿來評價人的外貌" },
      ],
    },
    {
      key: "influence",
      label: "影響力差異",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "influence", snippet: "見他人受敬重、供養便嫉妒，或不嫉妒；漢譯另提不企求他人物品" },
      ],
    },
    {
      key: "wealth",
      label: "財物多少",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "wealth", snippet: "不布施或布施飲食、衣物、住處、燈等" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "wealth", snippet: "不額外斷言不施者必然貪吝" },
      ],
    },
    {
      key: "family",
      label: "家世差異",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "family", snippet: "傲慢不敬或謙敬，例如經文說對應給座位、道路、敬意的人是否做到；漢譯先談這組，再談布施" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "family", snippet: "不能據人的出生家世判定道德" },
      ],
    },
    {
      key: "wisdom",
      label: "智慧差異",
      snippets: [
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "wisdom", snippet: "向修行者請益或不請益" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "wisdom", snippet: "巴利問善不善、可責不可責、該不該親近、長期苦樂" },
        { sourceId: "C00-014-R9-01", field: "pairedReadingRows", rowKey: "wisdom", snippet: "漢譯另問妙不妙、黑白及其來源、現報後報，並提到問後是否實行" },
      ],
    },
  ],
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "觀察卡示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手把卡拖到畫面下方的觀察區放開，也可以按下面的按鈕，效果一樣。",
  trayLabel: "觀察區",
  viewCard: (label) => `看：${label}`,
  retry: "收起這一格",
  reset: "全部重來",
  startCaption: "卡都還在桌上。先看一張卡，看看旁邊的登錄摘要。",
  openedCaption: (label) => `看了「${label}」這張卡。登錄摘要在下方觀察區。`,
  alreadyFront: (label) => `「${label}」這張卡已經在看了。想看別張，按別張卡的鈕。`,
  droppedOutside: "卡還在桌上，沒有放到觀察區。按鈕，或把卡拖到觀察區。",
  retryCaption: "這一格收起來了。已經看過的卡還在，可以再看別張。",
  resetCaption: "全部重來：卡都回到桌上，還沒有看過。",
  nothingToRetry: "現在沒有打開的這一格，不用收。選一張卡看看。",
  tryOther: "再看另一張卡。",
  allCaption: "卡都看過了。往下看收束。",
  readoutTitle: "觀察區：登錄摘要",
  readoutEmpty: "看下去之後，這裡會列出登錄摘要和出處。",
  readoutNote: "每張卡的字句分開列，出處欄位照登錄原名標示，不併成一句。卡也可以拖到觀察區，按鈕的效果相同。",
  citeCard: (sourceId, field, rowKey) => `（登錄摘要，非經文逐字）｜命題 ${sourceId}｜欄位：${field}（${rowKey}）`,
  citeClaim: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 ${sourceId}｜欄位：${field}`,
  citeQuote: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { open: "（卡片輕放的聲音）" },
};
