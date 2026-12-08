// Scene data for "raft" (claim C00-004-R9-01; witnesses MN 22 / MA 200). Data only.
// Everything in `quotes` / `witnessCards` is a literal substring of an allowed registry field.
// Everything else is modern adaptation (shown under the visible label 「現代改編／示意」).
export default {
  id: "raft",
  draft: true, // R11: validated and scanned by build-v2, not yet published (see runtime/R11_HANDOFF.md §4.2)
  title: "筏與對岸",
  claim: "C00-004-R9-01",
  witnessesShown: ["E00-MN22", "E00-MA200"],
  invite: "前面是一片沒有船、也沒有橋的大水，岸邊散著草和木。動手紮一個筏，渡到對岸，再看看筏要怎麼辦。",
  verbLabel: "紮筏、渡水、放下",
  labels: ["示意模型", "藝術重建", "現代改編／示意"],
  staticFrames: [
    { caption: "岸邊散著草和木，前面是一片沒有船也沒有橋的大水。旅人一件一件撿起草木，排到水邊。（現代改編／示意）" },
    { caption: "草木還散著，中間有縫隙。旅人用繩子一道一道紮緊，縫隙慢慢合起來。（現代改編／示意）" },
    { caption: "筏紮好了，推下平靜的紙雕水面。旅人在筏上，用手和腳划水。（現代改編／示意）" },
    { caption: "筏一點一點靠近對岸，旅人走上岸。筏還在水邊。（現代改編／示意）" },
    { caption: "把筏頂在頭上或扛在肩上，旅人的背彎了，腳步慢了；把筏留在岸邊或水中，旅人輕輕地往前走。（現代改編／示意）" },
    { caption: "畫面結束時並排看三件事：你看到的、經文說的、模型的限制。（現代改編／示意）" }
  ],
  closing: {
    saw: "旅人用手和腳划水渡到對岸。上岸後，帶著筏走的人姿勢變彎、腳步變慢；把筏留在岸邊或水中的人走得輕。這是模型裡的畫面，不是處罰。",
    limits: "這是示意模型：水面是平靜的紙雕波紋，不是水域安全指南，也不教人造筏或渡水。手腳划水取自中部本的說法，漢譯本的渡水描述不同，這裡沒有把兩者合成同一件事。人物、草木、筏和場景都是現代設計，不是歷史重建。"
  },
  quotes: [
    {
      claim: "C00-004-R9-01", field: "story", witnesses: ["E00-MN22", "E00-MA200"], role: "setup",
      snippet: "接著有人遇到無船無橋的大水，收集草木紮成筏，渡到對岸。"
    },
    {
      claim: "C00-004-R9-01", field: "story", witnesses: ["E00-MN22", "E00-MA200"], role: "question",
      snippet: "他想念筏的幫助，是否該從此頂在頭上或扛在肩上？"
    },
    {
      claim: "C00-004-R9-01", field: "story", witnesses: ["E00-MN22", "E00-MA200"], role: "answer",
      snippet: "佛陀指出上岸後可將筏留在岸邊或水中再走，教法為渡越而說，不為執取，連法尚須放下，何況非法。"
    },
    {
      claim: "C00-004-R9-01", field: "differences", witnesses: ["E00-MN22", "E00-MA200"], role: "differs",
      snippet: "MN 22:13–14稱此岸危險、彼岸安全並明說以手腳努力，MA 200 T01.764b18–c14稱急流深廣且對岸有事，並不逐字相同。"
    },
    {
      claim: "C00-004-R9-01", field: "limitations", witnesses: ["E00-MN22", "E00-MA200"], role: "limit",
      snippet: "筏譬不鼓勵尚未理解、尚未渡越就棄置方法、任意取消倫理或停止適當照護。虛構渡河模型不是水域安全指南。"
    },
    { witness: "E00-MN22", field: "support", snippet: "渡筏非執取" },
    { witness: "E00-MA200", field: "support", snippet: "渡水與棄筏" }
  ],
  // Literal evidence fields shown in the source panel (「這段出自哪裡」).
  witnessCards: [
    {
      id: "E00-MN22",
      title: "《中部》第22經〈蛇喻經〉",
      locator: "MN 22:2–12、13.1–26、14.1",
      independence: "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
      url: "https://suttacentral.net/mn22/pli/ms"
    },
    {
      id: "E00-MA200",
      title: "《中阿含》第200經〈阿梨吒經〉",
      locator: "T01 no.26, 763b01–764c14；764a10–b18蛇譬、764b18–c14筏譬",
      independence: "兩種不同早期傳承，並非同一現代譯本；共同祖源與傳播過程未定，非兩份目擊記錄。",
      url: "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0763b01"
    }
  ],
  related: ["salt", "drum"]
};
