// Scene data for 求道之路 (claim C13-003-R9-01; witnesses E74-MN26, E74-MA204).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field.
// (Checked by tests/v2/quest/scene.test.mjs against scripts/data, read-only.)
//
// Draft: the builder renders the claim story verbatim in full, and that registry story text contains a
// product-scan term outside the scrubbed apparatus fields, so a published page cannot pass the builder's
// product scan (scripts/build-v2.mjs scrubApparatus covers only the differences and limitations fields).
// Keep this scene a draft until the builder exemption covers verbatim story text, and commit no
// s/quest.html page while it is a draft (the builder's draft invariant requires none). The closing
// limits are sourced from the registry claim below (verbatim by construction, no copied literal here).
import { R9_CORE_CLAIMS } from "../../scripts/data/claims-registry.mjs";

const questClaim = R9_CORE_CLAIMS.find((c) => c.id === "C13-003-R9-01");

export default {
  draft: true,
  id: "quest",
  title: "求道之路",
  claim: "C13-003-R9-01",
  witnessesShown: ["E74-MN26", "E74-MA204"],
  invite: "沿著路走到每一處停靠點，停下看路旁的登錄摘要。走過的地方可以再回去看，字句不會變。",
  verbLabel: "走",
  labels: ["路徑示意", "現代改編"],
  staticFrames: [
    { caption: "畫中的人站在路起點，面前有一條路，路旁有幾處停靠點。（示意）" },
    { caption: "畫中的人沿著路走到第一處停靠點，停下來看路旁的字句。（示意）" },
    { caption: "畫中的人繼續走到下一處，又停下來看另一段字句。（示意）" },
    { caption: "畫中的人走過好幾處停靠點，每一處的字句都標明出處。（示意）" },
    { caption: "這條路是現代改編的示意，登錄摘要見下方出處。（示意）" },
  ],
  closing: {
    saw: "畫中的人沿著路走到每一處停靠點，停下來看路旁的登錄摘要。已經看過的地方再走回去看，字句不變。還沒看完的幾處，可以沿路繼續走完。",
    // Verbatim copy of the registry limitations field (sourced above, read-only).
    limits: questClaim.limitations,
  },
  quotes: [
    { witness: "E74-MN26", field: "support", snippet: "兩次學習與離開、所求涅槃、鹿野園教導及五欲鹿喻皆可定位" },
    { witness: "E74-MA204", field: "support", snippet: "共享兩師、兩次離開、五比丘教導與鹿喻" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E74-MN26": "《中部》26 Pāsarāsisutta（Ariyapariyesanā，聖求／網套喻經）",
    "E74-MA204": "《中阿含經》204〈羅摩經〉",
  },
  // One registry summary per road stop, in story order. Every snippet is a literal substring of the
  // claim `story` field; the stops are replayed only as views and never rewrite the account.
  stageCards: {
    door: { sourceId: "C13-003-R9-01", field: "story", snippet: "佛陀站在門外等他們談完，才清嗓敲門" },
    first: { sourceId: "C13-003-R9-01", field: "story", snippet: "兩本都記載他達到無所有處" },
    second: { sourceId: "C13-003-R9-01", field: "story", snippet: "經文記載他證得非想非非想處" },
    forest: { sourceId: "C13-003-R9-01", field: "story", snippet: "見林地宜人、河水可親近，認為適合精勤修行，便留下" },
    five: { sourceId: "C13-003-R9-01", field: "story", snippet: "五人起初仍直呼其名，以同輩相稱" },
    deer: { sourceId: "C13-003-R9-01", field: "story", snippet: "便如能離開捕捉處的鹿" },
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "路徑示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  dragHint: "可以用手拖畫中的人到路旁的停靠點放開，也可以按下面的按鈕，效果一樣。",
  stopNames: {
    door: "門外",
    first: "第一位老師",
    second: "第二位老師",
    forest: "林地河邊",
    five: "五人所在處",
    deer: "鹿的譬喻",
  },
  walkTo: (name) => `走到${name}`,
  returnStart: "回到起點",
  reset: "全部重來",
  startCaption: "畫中的人站在路起點。先走到一處停靠點看看。",
  atCaption: (name) => `畫中的人走到${name}，停下來看這一處的字句。`,
  replayCaption: (name) => `又回到${name}看一次。已經看過的字句不變。`,
  alreadyHere: (name) => `畫中的人已經在${name}了。想看別處，按別的按鈕，或沿路拖過去。`,
  returnCaption: "畫中的人回到路起點。已經看過的地方還在路旁，可以再走回去看。",
  nothingToReturn: "畫中的人還在路起點，不用再回去。選一處停靠點走到那裡。",
  droppedElsewhere: "畫中的人沒有停靠到任何一處。把人拖到一處停靠點上放開，或按下面的按鈕。",
  resetCaption: "全部重來：畫中的人回到路起點，還沒有到過任何停靠點。",
  tryOther: "再走到另一處停靠點看看。",
  allCaption: "每一處停靠點都看過了。往下看收束。",
  readoutTitle: "走過的停靠點",
  readoutEmpty: "走到停靠點之後，這裡會列出走過的地方。",
  readoutRow: (name) => `${name}：看過了`,
  readoutNote: "路與停靠點是現代改編的示意。每一處的字句標明命題與登錄欄位，是登錄摘要，不是經文逐字。",
  citeClaim: (field) => `（登錄摘要，非經文逐字）｜命題 C13-003-R9-01｜欄位：${field}`,
  citeEvidence: (sourceId, field) => `（登錄摘要，非經文逐字）｜證據 ${sourceId}｜欄位：${field}`,
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要字句，不是現代改編。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { step: "（輕輕的腳步聲）" },
};
