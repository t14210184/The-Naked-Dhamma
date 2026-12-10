// Scene data for 四重戒的對讀桌 (claim C11-006-R9-01; witnesses E11-PM-pali, E11-PM-dharm,
// E11-PM-mahi-a, E11-PM-mahi-b, E11-PM-sarva, E11-PM-maha, E11-PM-mula).
// Data only. Every quoted or summarised snippet is a literal substring of the named registry field and is
// captioned in the view with its claim/evidence ID and the real field name, marked （登錄摘要，非經文逐字）.
// Everything that is not a literal registry quotation is modern adaptation（現代改編／示意）.
// (Checked by tests/v2/vinaya-parajika/scene.test.mjs against scripts/data, read-only.)

export default {
  id: "vinaya-parajika",
  title: "四重戒的對讀桌",
  claim: "C11-006-R9-01",
  witnessesShown: ["E11-PM-pali", "E11-PM-dharm", "E11-PM-mahi-a", "E11-PM-mahi-b", "E11-PM-sarva", "E11-PM-maha", "E11-PM-mula"],
  invite: "把戒本卡一張張放到閱覽桌上翻看，一次看一本的四條登錄摘要。",
  verbLabel: "放",
  labels: ["示意模型", "現代改編"],
  // One card per witness book. Each of its four rule rows is bound to that witness alone
  // through the evidence `support` field; rows are shown one book at a time, never merged.
  cards: [
    {
      id: "E11-PM-pali", label: "巴利本",
      rules: [
        { field: "support", snippet: "未捨學處而行性交，乃至畜生" },
        { field: "support", snippet: "盜取未給物；以王依法處置盜賊的程度描述" },
        { field: "support", snippet: "故意奪人命或促使死亡；原文有明確心意條件" },
        { field: "support", snippet: "未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）" },
      ],
    },
    {
      id: "E11-PM-dharm", label: "法藏本",
      rules: [
        { field: "support", snippet: "不還戒而犯不淨行" },
        { field: "support", snippet: "村落或閑靜處不與、盜心取；以王及大臣處置的程度描述" },
        { field: "support", snippet: "故意斷人命、授與致死器物或勸死；本戒本條文著重故意及勸誘" },
        { field: "support", snippet: "實無所知自稱得上人法；除增上慢；波羅夷、不共住" },
      ],
    },
    {
      id: "E11-PM-mahi-a", label: "化地甲本",
      rules: [
        { field: "support", snippet: "同學戒法，戒羸不捨而行婬法" },
        { field: "support", snippet: "聚落或空地，盜心不與取；以王或大臣處置描述" },
        { field: "support", snippet: "人或似人；列多種致死方式，並明說因是死" },
        { field: "support", snippet: "不知不見過人法而自稱知見；除增上慢；波羅夷、不共住" },
      ],
    },
    {
      id: "E11-PM-mahi-b", label: "化地乙本",
      rules: [
        { field: "support", snippet: "受具足戒、不還戒而行婬法" },
        { field: "support", snippet: "不與取名盜物；另列輸金罪等王法後果" },
        { field: "support", snippet: "人或似人；列致死行為並明說因是事死" },
        { field: "support", snippet: "不知不見而自稱過人法；除增上慢；波羅夷、不應共事" },
      ],
    },
    {
      id: "E11-PM-sarva", label: "說一切本",
      rules: [
        { field: "support", snippet: "入戒法中、不還戒而行婬法" },
        { field: "support", snippet: "聚落或空地，不與取名盜物；另列輸金罪" },
        { field: "support", snippet: "人或似人，故意奪命或致死；明說因是事死" },
        { field: "support", snippet: "空無所有而自稱過人法；不應共事；除增上慢" },
      ],
    },
    {
      id: "E11-PM-maha", label: "大眾本",
      rules: [
        { field: "support", snippet: "於和合僧中受具足戒、不還戒而行婬法；條間另有制戒敘事" },
        { field: "support", snippet: "聚落或空地不與取隨盜物；王法描述後另附制戒敘事" },
        { field: "support", snippet: "奪人命或促使死亡；明說因是死非餘者；另附制戒敘事" },
        { field: "support", snippet: "未知未見自稱過人聖法；除增上慢；不共住" },
      ],
    },
    {
      id: "E11-PM-mula", label: "根本說一切本",
      rules: [
        { field: "support", snippet: "同得學處、不捨學處而作不淨行" },
        { field: "support", snippet: "聚落或空閑處他不與物以盜心取；王法描述" },
        { field: "support", snippet: "此本明列人或人胎，故意斷命或勸死，彼因死者" },
        { field: "support", snippet: "實不得殊勝證悟而自稱知見；除增上慢；波羅市迦、不應共住" },
      ],
    },
  ],
  // Shared wording from the claim `story` field, kept in its own rows, apart from any one book.
  sharedRows: [
    { field: "story", snippet: "一、未捨戒而行性交" },
    { field: "story", snippet: "二、符合重戒條件的盜取未給物" },
    { field: "story", snippet: "三、故意奪取人命或導致死亡的行為" },
    { field: "story", snippet: "四、未具殊勝證悟卻虛稱自己具備" },
  ],
  staticFrames: [
    { art: "cards.svg", caption: "閱覽桌上空著，旁邊放著七張戒本卡，卡面還沒有字。（示意）" },
    { caption: "把一張戒本卡放到閱覽桌上，下方分兩列列出登錄摘要。（示意）" },
    { caption: "換另一張卡放到桌上，下方這一本的四條換成新一本的字句，共同四條留在上一列不動。（示意）" },
    { caption: "把桌上這一本收回等候區，已經看過的本子還記在下方清單。（示意）" },
    { caption: "登錄摘要（非經文逐字）見下方出處，完整故事也在下方。（示意）" },
  ],
  closing: {
    saw: "你把一本戒本卡放到閱覽桌上，下方先列共同四條的登錄摘要，再列這一本的四條登錄摘要，兩列分開。換一本卡，桌上只換這一本，下方清單仍記得已經看過的本子。全部看過後往下看收束。",
    // Verbatim copy of the registry limitations field.
    limits: "這是古代文本的規則比較，不對現實宗教師證悟、犯罪、懲罰或受戒資格作裁決；法律及人身安全依適用規範。研究只核指定戒本條文，不聲稱已對讀各部廣律的全部釋罪、例外或現行效力。",
  },
  quotes: [
    { witness: "E11-PM-pali", field: "support", snippet: "未證而自稱上人法；除增上慢。結語為 pārājiko hoti asaṁvāso（波羅夷、不共住）" },
    { witness: "E11-PM-dharm", field: "support", snippet: "村落或閑靜處不與、盜心取；以王及大臣處置的程度描述" },
    { witness: "E11-PM-mahi-a", field: "support", snippet: "同學戒法，戒羸不捨而行婬法" },
    { witness: "E11-PM-mahi-b", field: "support", snippet: "不與取名盜物；另列輸金罪等王法後果" },
    { witness: "E11-PM-sarva", field: "support", snippet: "空無所有而自稱過人法；不應共事；除增上慢" },
    { witness: "E11-PM-maha", field: "support", snippet: "未知未見自稱過人聖法；除增上慢；不共住" },
    { witness: "E11-PM-mula", field: "support", snippet: "此本明列人或人胎，故意斷命或勸死，彼因死者" },
  ],
  claimQuotes: [
    { field: "statement", snippet: "六個古代律藏傳承共有四類比丘重戒" },
    { field: "story", snippet: "第四條七本皆排除增上慢，即誤以為自己已證得" },
    { field: "differences", snippet: "化地部兩戒本是同傳承的不同見證，不算兩個獨立部派" },
  ],
  related: ["vinaya-uposatha", "salt"],
};

// View-only additions. Not part of the frozen scene schema (a named export, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E11-PM-pali": "《巴利比丘波羅提木叉》",
    "E11-PM-dharm": "《四分律比丘戒本》",
    "E11-PM-mahi-a": "《彌沙塞五分戒本》",
    "E11-PM-mahi-b": "《五分戒本》",
    "E11-PM-sarva": "《十誦比丘波羅提木叉戒本》",
    "E11-PM-maha": "《摩訶僧祇律大比丘戒本》",
    "E11-PM-mula": "《根本說一切有部戒經》",
  },
};

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "示意模型",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  panelLabel: "戒本卡與閱覽桌",
  tokensLabel: "戒本卡：按一張卡放到閱覽桌上，或拖到閱覽桌上",
  boardLabel: "閱覽桌",
  boardSub: "拖一張戒本卡到這裡放開，或按戒本卡的鈕",
  dragHint: "可以用手拖戒本卡到閱覽桌上放開，也可以按戒本卡的鈕，效果一樣。",
  retry: "收回桌上這一本",
  reset: "全部重來",
  startCaption: "閱覽桌上空著。按一張戒本卡，或把戒本卡拖到閱覽桌上。",
  placedCaption: (label) => `「${label}」放到閱覽桌上了。下方先列共同四條，再列這一本的四條，兩列分開。`,
  alreadyLaid: (label) => `「${label}」已經在閱覽桌上了。想換一本，按另一張戒本卡的鈕，或把卡拖到閱覽桌上。`,
  droppedAway: "戒本卡還在等候區，沒有放到閱覽桌上。按戒本卡的鈕，或把卡拖到閱覽桌上放開。",
  boardHint: "把戒本卡拖到這張閱覽桌上放開，或按戒本卡的鈕，效果一樣。",
  retryCaption: "桌上這一本收回等候區了。已經看過的本子還記在下方清單。",
  resetCaption: "全部重來：戒本卡都回到等候區，閱覽桌上還沒有放上卡。",
  nothingToRetry: "現在沒有剛放上的這一本可以收回。按一張戒本卡放到桌上，或把卡拖到閱覽桌上。",
  tryOther: "再換另一本卡放到桌上，一本一本看。",
  allCaption: "七張卡都看過一遍了。往下看收束。",
  tokenOnBoard: "在閱覽桌上",
  tokenWaiting: "還在等候區",
  readoutTitle: "看過的本子與這張桌上的字句",
  readoutEmpty: "放到桌上之後，這裡會列出看過的本子。",
  readoutCurrent: (label) => `閱覽桌上現在是「${label}」。`,
  readoutRow: (label, state) => `「${label}」：${state}`,
  readoutTried: "已經看過",
  readoutNote: "卡片和桌子是現代改編的示意擺法。下方每一行是登錄中的摘要，標著命題或證據編號和欄位，共同四條與這一本的四條分開列，不併成一句。",
  sharedTitle: "共同的四條",
  rulesTitle: "這一本的四條",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "模型的限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  claimSource: "命題登錄",
  summaryMark: "（登錄摘要，非經文逐字）",
  citeEvidence: (claimId, witness, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜欄位：${field}`,
  citeClaim: (claimId, field) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜欄位：${field}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { lay: "（輕輕的放下聲）" },
};
