// Scene data for 善生禮六方 (claim C15-001-R9-01; witnesses E22-DN31, E22-DA16, E22-MA135).
// Data only. Everything that is not a literal registry quotation is modern adaptation and is shown under a
// visible 「現代改編／示意」 label. Quotation snippets must be literal substrings of the named registry field,
// and each duty text below must equal the named witness's sixDirections row exactly: a text bound to the
// wrong witness must fail (checked by tests/v2/sigala/scene.test.mjs against scripts/data, read-only).
// Every registry summary is captioned （登錄摘要，非經文逐字）. No dialogue or speech is invented here.

export default {
  id: "sigala",
  title: "善生禮六方",
  claim: "C15-001-R9-01",
  witnessesShown: ["E22-DN31", "E22-DA16", "E22-MA135"],
  invite: "按一個方向行禮，看這一本裡這對關係的兩邊責任；換一本，再看一次，文字不合併。",
  verbLabel: "禮",
  labels: ["現代改編", "示意"],
  staticFrames: [
    { caption: "中央有一個示意的人形，周圍六個位置標著方向。這是示意畫面，不是歷史重建。（示意）" },
    { caption: "按一個方向的鈕：畫面朝向那一方，面板列出現在這一本裡這對關係的兩邊責任。（示意）" },
    { caption: "按另一本的書名：面板換成另一本的文字和方向字，只顯示新選的那一本，不合併。（示意）" },
    { caption: "把現在這一本的六個方向都點過：往下看收束。這只是看過的清單，不是測驗結果。（示意）" },
    { caption: "這頁畫面是現代改編。經文登錄摘要見下方出處（登錄摘要，非經文逐字）。（示意）" },
  ],
  closing: {
    saw: "你點過的方向，每一方都只顯示你當下選的那一本的兩邊責任。換一本，同一個關係的文字和方向字可能不同，面板不會把三本合成一張表；看過的方向只記在現在這一本的清單裡。",
    // Verbatim copy of the registry limitations field.
    limits: "CORE只限三傳承共有的六類關係、雙向責任、善生依父遺教禮方及佛陀重新解說的敘事。各本方向、責任細目與果報語句分本呈現；古代家父長制、婚娶安排、奴婢制度不等於現代應奉行的社會制度或勞動法。互動是現代虛構情境，不要求服從不當命令、不以照護換取回報、不判定福報，也不保證家庭安全、財富或生天。梵文殘片未取得，不宣稱窮盡。",
  },
  quotes: [
    { witness: "E22-DN31", field: "support", snippet: "父臨終囑咐、清晨禮六方與佛陀問答" },
    { witness: "E22-DA16", field: "support", snippet: "善生沐浴後禮方、父親遺命、佛陀解說" },
    { witness: "E22-MA135", field: "support", snippet: "父親遺教、沐浴著新衣持草葉向六方行禮" },
  ],
  related: ["salt"],
};

// View-only additions. Not part of the frozen scene schema (named exports, invisible to a default import).
export const extras = {
  // Must equal the registry evidence title of each witness.
  witnessLabels: {
    "E22-DN31": "《長部》DN 31 Siṅgālasutta",
    "E22-DA16": "《長阿含》16 善生經",
    "E22-MA135": "《中阿含》135 善生經",
  },
};

// Relationship labels copied from the claim's sixDirectionRows (key -> label).
export const relationLabels = {
  parent: "親子",
  teacher: "師生",
  spouse: "伴侶",
  friend: "親友",
  worker: "工作關係",
  practitioner: "施主與修行者",
};

// Two-way duty texts per witness and relationship, copied verbatim from each evidence entry's
// sixDirections rows (direction, locator and both texts). One witness at a time is shown; the
// three lists are kept separate and never merged into a single table.
export const duties = [
  { witness: "E22-DN31", key: "parent", direction: "東方", locator: "DN31:28.1–6", texts: ["養育過我的父母，我也養育他們；為他們辦事、維持家族、承接家業、父母亡故後為其布施。", "阻止惡行、導向善行、教授技藝、安排適當婚姻、適時交付財產。"] },
  { witness: "E22-DN31", key: "teacher", direction: "南方", locator: "DN31:29.1–6", texts: ["起身、侍候、願聞教導、服務、認真接受技藝。", "良好訓練、使其掌握所學、教授全部技藝、引介親友、各方保護。"] },
  { witness: "E22-DN31", key: "spouse", direction: "西方", locator: "DN31:30.1–6", texts: ["尊重、不輕慢、不背叛、交付家務權限、給予飾物。", "妥善安排工作、善待家人僕役、忠貞、保護財物、勤於事務。"] },
  { witness: "E22-DN31", key: "friend", direction: "北方", locator: "DN31:31.1–6", texts: ["布施、友善言語、做有益的事、平等相待、不欺騙。", "護放逸者及其財物、為恐懼者依靠、患難不離、尊重其後代。"] },
  { witness: "E22-DN31", key: "worker", direction: "下方", locator: "DN31:32.1–6", texts: ["按能力安排工作、供食與報酬、照顧患病者、分享美食、適時休息。", "早起晚睡、只取所給、做好工作、傳揚主人名聲。"] },
  { witness: "E22-DN31", key: "practitioner", direction: "上方", locator: "DN31:33.1–6", texts: ["以慈心行身業、語業、意業；開門接待、給予物資。", "阻止惡行、導向善行、善心憐念、教未聞、釐清已聞、指示生天之道。"] },
  { witness: "E22-DA16", key: "parent", direction: "東方", locator: "T01.71c08–17", texts: ["生活供給、辦事先告知、恭順、遵從正當命令、延續正業。", "防止作惡、指示善處、深切慈愛、為子求婚配、適時供給需要。"] },
  { witness: "E22-DA16", key: "teacher", direction: "南方", locator: "T01.71c17–26", texts: ["供給所需、禮敬供養、尊重、依教令、善記所學。", "依法調教、教授未知、解答疑問、引介善友、不吝所知。"] },
  { witness: "E22-DA16", key: "spouse", direction: "西方", locator: "T01.71c26–72a04", texts: ["以禮相待、保持威儀（原文「威嚴不𡤏」，不強行釋讀異體字）、適時供給衣食、適時供給裝飾、委付家務。", "先起、後坐、言語和順、敬順、預先承接對方意思。"] },
  { witness: "E22-DA16", key: "friend", direction: "北方", locator: "T01.72a04–11", texts: ["給施、善言、利益、同利、不欺。", "照護放逸者、保護其可能因放逸而失去的財物、救護恐懼者、私下相互規勸、相互稱讚。"] },
  { witness: "E22-DA16", key: "worker", direction: "下方", locator: "T01.72a11–18", texts: ["依能力使役、適時飲食、適時酬勞、患病給醫藥、允許休假。", "早起、辦事周密、不與不取、按次序工作、稱揚主名。"] },
  { witness: "E22-DA16", key: "practitioner", direction: "上方", locator: "T01.72a18–27", texts: ["身行慈、口行慈、意行慈、適時布施、開門接待。", "防惡、指善、教善心、教未聞、使已聞得理解、開示天路。"] },
  { witness: "E22-MA135", key: "parent", direction: "東方", locator: "T01.640c29–641a11", texts: ["增益財物、備辦事情、供給所需、不違所許、自有私物奉上。", "愛念、供給無缺、避免負債、婚娶稱可、將認可的財物交付。"] },
  { witness: "E22-MA135", key: "teacher", direction: "南方", locator: "T01.641a11–21", texts: ["恭順、承事、迅速起身、做好事情、敬奉老師。", "教技術、迅速教、盡教所知、安置善方、託付善知識。"] },
  { witness: "E22-MA135", key: "spouse", direction: "西方", locator: "T01.641a21–641b06", texts: ["憐愛妻兒、不輕慢、供給飾物、家中自在、顧念妻方親屬。", "十三項：敬愛丈夫、供養丈夫、善念丈夫、料理工作、照顧家人、在前瞻侍、在後以愛相待、言語誠實、不禁制門、迎來讚善、備床、備飲食、供養修行者。"] },
  { witness: "E22-MA135", key: "friend", direction: "下方", locator: "T01.641b20–641c02", texts: ["愛敬、不輕慢、不欺、給予珍寶、救助。", "知道對方財物用盡、知道後供給財物、見其放逸便規勸、愛念對方、急難時可依靠。"] },
  { witness: "E22-MA135", key: "worker", direction: "北方", locator: "T01.641b06–19", texts: ["依能力安排工作、適時給食、適時給飲、給予日間休息、患病給湯藥。", "九項：適時工作、專心工作、周全工作、在前瞻侍、在後以愛相待、言語誠實、急時不離、到別處時讚歎、稱頌主人。"] },
  { witness: "E22-MA135", key: "practitioner", direction: "上方", locator: "T01.641c02–13", texts: ["開門接待、迎來稱善、備座、備飲食、依法保護。", "教信、禁戒、多聞、布施、智慧。"] },
];

// Every string the view shows that is not a registry quotation. All of it is modern design text.
export const text = {
  tag: "現代改編／示意",
  modelTag: "六方示意",
  stageLabel: "畫面是現代改編的示意圖，不是歷史重建。",
  chooseWitness: "先選一本",
  rest: "回到中心",
  reset: "全部重來",
  startCaption: "中央的人形還沒朝向任何一方。按下方一個方向的鈕，面板會列出現在這一本裡這對關係的兩邊責任。",
  directionCaption: (direction, label) => `畫面朝向${direction}：${label}。面板只列現在這一本的兩邊責任，換一本再看，文字不合併。`,
  witnessCaption: (label) => `換到這一本了：${label}。面板只顯示這一本的文字，方向和責任可能不同。`,
  restCaption: "回到中心了。已經看過的方向保留在現在這一本的清單裡，可以再點一個方向。",
  resetCaption: "全部重來：回到第一本，所有方向都還沒點過。",
  tryOther: "再點另一個方向看看。",
  allCaption: "現在這一本的六個方向都點過了。往下看收束；換一本，是另一份清單。",
  alreadyBow: "已經在向這一方行禮了。想看另一方，直接按另一方的鈕；想換一本，按上方的書名鈕。",
  alreadyWitness: "現在顯示的就是這一本。面板只列這一本的文字；想看另一本，按另一本的書名鈕。",
  nothingToRest: "人形還在中心，不用回到中心。按一個方向的鈕行禮。",
  bowLabel: (direction, label) => `禮${direction}：${label}`,
  dutiesTitle: "現在這一本，這一方的兩邊責任",
  dutiesEmpty: "還沒點方向。點一個方向，面板會列出這一本裡這對關係的兩邊責任。",
  sideA: "第一邊",
  sideB: "第二邊",
  dutyHeading: (direction, label) => `${direction}：${label}`,
  dutyCaption: (claimId, witness, locator) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜登錄欄位 sixDirections｜定位 ${locator}`,
  seenTitle: "現在這一本已經點過的方向",
  seenEmpty: "現在這一本還沒有點過方向。",
  seenRow: (direction, label) => `${direction}：${label}`,
  dutiesNote: "每一邊的文字旁都標了證據編號和登錄欄位；三本分開看，不合成一張表。",
  closingTitle: "收束",
  sawHeading: "你看到的",
  saidHeading: "經文說的",
  limitsHeading: "限制",
  saidNote: "以下是專案登錄中的摘要，不是經文逐字（登錄摘要，非經文逐字）。完整故事與出處按「這段出自哪裡」。",
  witnessSource: (label) => `證據登錄：${label}`,
  quoteCaption: (claimId, witness, field, label) => `（登錄摘要，非經文逐字）｜命題 ${claimId}｜證據 ${witness}｜登錄欄位 ${field}｜${label}`,
  soundNote: "聲音關閉時，每個動作都有文字說明。",
  sound: { bow: "（輕輕的衣料聲）" },
};
