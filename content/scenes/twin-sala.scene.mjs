// Scene data for 雙樹之間 (claim C00-001-R9-01; witnesses E01-DN16-W, E02-DA2-W).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and field, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/twin-sala/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "twin-sala",
  title: "雙樹之間",
  claim: "C00-001-R9-01",
  witnessesShown: ["E01-DN16-W", "E02-DA2-W"],
  invite: "雙樹之間空地有兩種擺法。先擺出花與音樂那一種看看，再擺出依教法而行那一種比比看。",
  verbLabel: "擺",
  labels: ["現代改編", "雙樹示意"],
  staticFrames: [
    { caption: "兩棵樹並排立著，樹與樹之間是一片空地，空地上還沒有擺放。（示意）" },
    { caption: "把花與音樂那一種擺出來：空地鋪滿花瓣，空中浮著音樂的記號。（示意）" },
    { caption: "再把依教法而行那一種擺出來：空地收起花瓣，改放一本翻開的書。（示意）" },
    { caption: "兩種擺法分開看，一次只看一種，旁邊的字句各自標明出處。（示意）" },
    { caption: "畫面是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "花與音樂先擺出來，空地鋪滿花瓣；再換依教法而行的擺法，空地改放翻開的書。兩種都擺過之後，下面的字句會分開列出，看登錄怎麼寫所強調的供養。",
    // Verbatim copy of the registry limitations field.
    limits: "超常花雨、神祇及天界音樂是原典宗教敘述，非史實照片或科學實證；原典不提供可計算的功德分數、金錢換算或保證。現代道歉更正故事另依已核羅睺羅教誡設計，並非雙樹事件；更正不保證已造成的傷害消失。",
  },
  quotes: [
    { witness: "E01-DN16-W", field: "support", snippet: "四眾如法修行乃最高供養" },
    { witness: "E02-DA2-W", field: "support", snippet: "受法能行；另偈以陰界入無我稱第一供" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E01-DN16-W": "《長部》DN 16〈大般涅槃經〉Mahāparinibbānasutta",
    "E02-DA2-W": "《長阿含經》第2經〈遊行經〉",
  },
  // One registry summary per kind, kept on its own block and never merged with the other kind.
  // Both snippets are literal substrings of the claim `statement` field, in statement order: flowers first, teaching second.
  kindCards: {
    flowers: { sourceId: "C00-001-R9-01", field: "statement", snippet: "花供養不是最深的禮敬" },
    teaching: { sourceId: "C00-001-R9-01", field: "statement", snippet: "實際受持並依教法修行才是所強調的供養" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "雙樹示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  panelLabel: "兩種擺法",
  cardsLabel: "兩種擺法：按鈕擺出，或拖到空地",
  groundLabel: "雙樹之間的空地",
  groundSub: "拖一種擺法到這裡放開，或按上面的鈕",
  dragHint: "可以用手拖一種擺法到空地放開，也可以按鈕，效果一樣。",
  layFlowers: "擺出花與音樂",
  layTeaching: "擺出依教法而行",
  retry: "收起這一種",
  reset: "全部重來",
  startCaption: "空地還空著。按一種擺法擺出來，或把擺法拖到空地放開。",
  flowersCaption: "花與音樂那一種擺出來了：空地鋪滿花瓣，空中浮著音樂的記號。",
  teachingCaption: "依教法而行那一種擺出來了：空地改放翻開的書。",
  alreadyFlowers: "花與音樂那一種已經擺出來了。想看另一種，按另一種的鈕，或把它拖到空地。",
  alreadyTeaching: "依教法而行那一種已經擺出來了。想看另一種，按另一種的鈕，或把它拖到空地。",
  droppedAway: "擺法還沒有放下。按鈕，或拖到空地放開。",
  groundHint: "把一種擺法拖到這片空地放開，或按鈕，效果一樣。",
  retryCaption: "剛才這一種收起來了。已經擺過的還記在下面的字句裡，可以再擺出來。",
  resetCaption: "全部重來：空地空著，兩種擺法都還沒有擺出。",
  nothingToRetry: "現在沒有擺出來的這一種，不用收。按一種擺法擺出來，或拖到空地。",
  tryOther: "再擺另一種出來比比看。",
  bothCaption: "兩種都擺過了。往下看收束。",
  cardFront: "正在看這一種",
  cardLaid: "看過了",
  cardTodo: "還沒擺出",
  headingFlowers: "花與音樂那一種",
  headingTeaching: "依教法而行那一種",
  readoutTitle: "兩種擺法的字句",
  readoutEmpty: "擺出來之後，這裡會列出該種擺法的登錄摘要和出處。",
  readoutNote: "兩種擺法的字句分開列，不併成一句。畫面和擺法是現代改編的示意，空地上的花瓣與書都是畫出來的記號。拖曳和按鈕效果相同。",
  citeQuote: (sourceId, field) => `（登錄摘要，非經文逐字）｜命題 C00-001-R9-01｜證據 ${sourceId}｜欄位：${field}`,
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C00-001-R9-01｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { flowers: "（輕輕的花瓣聲與音樂聲）", teaching: "（輕輕的翻書聲）" },
};
