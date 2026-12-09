// Scene data for "象跡" (claim C00-007-R9-01; MN27 / MA146). Data only.
// Everything in `quotes` / `claimQuotes` is a literal snippet of a registry field.
// Everything else is modern adaptation, shown under the label 「現代改編／示意」.
const MN = "E00-MN27";
const MA = "E00-MA146";
const INVITE = "追象者走進森林，沿著小徑找一頭大象。路上的每個痕跡，都值得停下來細看。";
const LIMITS = "這是修道譬喻，不是追蹤野生動物指南；共同文獻記載不等於科學證實涅槃、再生。互動只呈現虛構線索，不認證現實修行。";

export default {
  id: "tracks",
  draft: true, // R11: validated and scanned by build-v2, not yet published (see runtime/R11_HANDOFF.md §4.2)
  title: "象跡",
  claim: "C00-007-R9-01",
  witnessesShown: [MN, MA],
  invite: INVITE,
  verbLabel: "再往前看",
  labels: ["示意模型", "藝術重建", "現代改編／示意"],
  staticFrames: [
    { caption: "現代改編／示意：追象者站在林間小徑的起點，準備沿路往前看。" },
    { caption: "現代改編／示意：地上有很大的腳印。追象者蹲下細看，想著「像是大象留下的」，但還不能確定。" },
    { caption: "現代改編／示意：樹幹高處有被磨過的痕跡、高處有牙痕、高處有折斷的樹枝。這三項只見於巴利本的列舉；追象者每一次都還不能確定。" },
    { caption: "現代改編／示意：追象者撥開樹叢往前再看，親見大象。這時，判斷才不只靠痕跡。" }
  ],
  closing: {
    saw: "追象者每次細看痕跡，心裡有個「像是」，卻停在「還不能確定」。直到撥開樹叢、親見大象，他的判斷才有了依據。回頭再看，隨時可以，也不會改變任何事。",
    limits: LIMITS
  },
  quotes: [
    { witness: MN, field: "title", snippet: "《中部》第27經〈象跡喻小經〉" },
    { witness: MN, field: "locator", snippet: "MN27:2–27" },
    { witness: MN, field: "support", snippet: "論士、象跡、戒定與漏盡。" },
    { witness: MA, field: "title", snippet: "《中阿含》第146經〈象跡喻經〉" },
    { witness: MA, field: "locator", snippet: "T01 no.26, 656a14–658a28" },
    { witness: MA, field: "support", snippet: "論士、三類母象及親見、戒定與漏盡。" },
    { witness: MN, field: "independence", snippet: "兩種不同早期傳承，並非同一現代譯本；共同祖源未定，非兩份目擊記錄。" }
  ],
  // Snippets of claim-level fields (claims-registry). `witnesses` are the two witnesses the claim lists.
  claimQuotes: [
    { field: "statement", snippet: "線索不等於最後確認", witnesses: [MN, MA] },
    { field: "statement", snippet: "四禪也不是修行終點", witnesses: [MN, MA] },
    { field: "story", snippet: "追象者看見大足跡，其他母象也可能留下這些痕跡", witnesses: [MN, MA] },
    { field: "story", snippet: "須繼續觀察直到親見大象", witnesses: [MN, MA] },
    { field: "differences", snippet: "MN27:10.1–23明列高處摩擦、牙痕、折枝與三類母象", witnesses: [MN] },
    { field: "differences", snippet: "MA146 T01.656c12–26反覆以高大母象及大足跡說明，未逐項列巴利諸痕", witnesses: [MA] },
    { field: "limitations", snippet: LIMITS, witnesses: [MN, MA] }
  ],
  related: [],
  // All words the stage shows, kept here so tests can scan them. Modern adaptation.
  ui: {
    stageLabel: "象跡：林間小徑",
    thoughtLabel: "追象者的想法（現代改編／示意）",
    sure: "還不能確定",
    guess: "像是大象留下的……",
    startThought: "這片林子裡，有大象走過嗎？",
    walkThought: "前面好像有東西……",
    settledThought: "這下，親眼看見了。",
    heldThought: "先別急著下結論。",
    seenThought: "眼前，是一頭大象。",
    seenCaption: "現代改編／示意：追象者撥開樹叢，親見大象。",
    seenSound: "（輕輕的腳步聲與樹葉聲）",
    back: "回頭再看",
    ahead: "再往前看",
    conclude: "下結論：是大象",
    stand: "起身",
    reset: "重新走一次",
    litHeading: "經文說的",
    noteHeading: "追象者的小本子",
    noteSure: "暫",
    noteSeen: "親見",
    seenTag: "親見大象",
    captions: {
      start: "現代改編／示意：" + INVITE,
      reset: "現代改編／示意：回到小徑的起點，重新開始。",
      near: "現代改編／示意：前面有個痕跡。點一下發亮的圈圈，追象者會停下來細看；也可以直接再往前看。",
      back: "現代改編／示意：追象者回頭，再看一次。回頭再看，不會改變任何事。",
      held: "現代改編／示意：追象者搖搖頭：還不能確定。想再看，可以細看痕跡、回頭或往前。",
      heldStart: "現代改編／示意：還沒看到任何痕跡，追象者搖搖頭：還不能確定。",
      settled: "現代改編／示意：大象就在眼前，追象者點點頭。這是模型裡唯一能下結論的地方。",
      stood: "現代改編／示意：追象者站起身來。"
    },
    clues: {
      prints: { name: "大足跡", inspect: "現代改編／示意：地上有很大的腳印。追象者蹲下細看。", sound: "（蹲下的窸窣聲）", aria: "細看這個痕跡：大足跡" },
      scrape: { name: "高處摩擦", inspect: "現代改編／示意：樹幹高處有被磨過的痕跡。追象者抬頭細看。這是巴利本列舉的痕跡。", sound: "（抬頭、衣料摩擦聲）", aria: "細看這個痕跡：高處摩擦（巴利本列舉）" },
      tusk: { name: "牙痕", inspect: "現代改編／示意：樹幹高處有一道道牙痕。追象者抬頭細看。這是巴利本列舉的痕跡。", sound: "（抬頭、衣料摩擦聲）", aria: "細看這個痕跡：牙痕（巴利本列舉）" },
      branch: { name: "折枝", inspect: "現代改編／示意：高處有一根折斷的樹枝。追象者抬頭細看。這是巴利本列舉的痕跡。", sound: "（樹葉輕響）", aria: "細看這個痕跡：折枝（巴利本列舉）" }
    },
    heldSound: "現代改編／示意：（搖頭時衣料的聲音）",
    closingHeadings: { saw: "你看到的", scripture: "經文說的", limits: "模型的限制" },
    sawInspected: "你細看過的痕跡：",
    sawNone: "你沒有細看任何痕跡，直接走到了林間空地。",
    sawTried: "你在看見大象以前試過下結論，追象者搖搖頭，說：還不能確定。",
    sawTriedNot: "你在看見大象以前，沒有試著下結論。",
    scriptureSource: "出處",
    summaryLabel: "登錄摘要，不是經文原句",
    separateNote: "兩本傳承在這裡的說法不同，這裡分開寫，不合併。"
  }
};
