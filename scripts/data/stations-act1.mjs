// Act 1 (Stations 01–07): Dark Museum Exhibits, Direct-Read Narratives & Authentic Canonical Semantics (R8)

export const ACT1_STATIONS = [
  // S01: Four Visitors at the Gate (P0 Semantic Accuracy + Ancient/Modern Context + Interactive Clause Check)
  `<section id="four" class="chapter theme-storybook" data-station="1" tabindex="-1"><div class="container">
    <div class="kicker">第 01 關｜查證方法的起點 · 佛陀晚年遊行留下的規矩</div>
    <h2>誰的話可以直接相信？</h2>
    <p class="story-lead">如果今天有人跑來跟你說「這段話才是真正佛法」，還搬出「佛陀親口」「某個僧團」「好多位長老」或「一位精通經律的長老」，誰說的話可以不用查證就直接點頭？</p>

    <div class="story-narrative">
      <h3>先讀懂這個故事（不用玩遊戲也能完整看懂）</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 當時發生了什麼？</h4>
          <p>在《大般涅槃經》（DN 16 §4.7–4.11 與漢譯《長阿含・遊行經》DA 2）等古經裡，佛陀講了四種轉述情境：聲稱親耳聽佛陀說、來自某處有長老的<strong>僧團（saṅgha，指合住出家團體，不是一棟廟）</strong>、來自<strong>多位（sambahulā，不是固定三位）</strong>通達經律的長老，或<strong>一位（eko）</strong>通達經律的長老。重點是：四位無一例外，接到話時都不先歡呼附和，也不立刻斥責趕走，而是把文句記清楚，拿到公認的經典與戒律前核對。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 現存有何證據？</h4>
          <p>這組「四大教法」保存於巴利《長部》DN 16、《增支部》AN 4.180、法藏部漢譯《長阿含・遊行經》DA 2（T01, 17c–18a），以及說一切有部吐魯番梵文殘卷 SF 245（Waldschmidt MPS 24）。不同語系高度共有「不因身分免查」的批判骨架 <a class="src" href="./history-research.html#four-authority">見 A01–A10 原典對讀</a>。</p>
          <p class="note">四部文獻不是四個獨立部派：DN 16 與 AN 4.180 同屬巴利傳承。另見《佛般泥洹經》T0005 T01.167a23–167c06，經文另說追溯師名、向明經戒長老參問及共同處經戒；不能把它冒充四類轉述者逐項對譯，也不能據此證明今日三藏在佛世已定稿。<a href="https://cbetaonline.dila.edu.tw/zh/T0005" target="_blank" rel="noopener noreferrer">讀漢譯全文</a> · <a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0005.xml" target="_blank" rel="noopener noreferrer">本次固定 XML 版本</a> · <a class="src" href="./history-research.html#e02">核證限制 E02</a>。</p>
        </div>
        <div class="story-subbox">
          <h4>3. 版本之間有何差別？</h4>
          <p>巴利本寫拿到「經（sutta）與律（vinaya）」核對；漢譯 DA 2 多了一項「依法」（諸經、律、法）；梵本 SF 245 則在前面明講「當依契經，不依於人」並加「不違法性（dharmatā）」。另外，《增壹阿含》EA 28.5（T02, 652b）雖然標題也出現「四大」，講的卻是「從東南西北四方來比丘核對契經、律、阿毘曇、戒」，不能和巴利四轉述者混成同一件事；巴利律藏《大品》Kd 6 也另有判斷物品開許的同名規則。</p>
        </div>
        <div class="story-subbox">
          <h4>4. 仍不確定什麼？</h4>
          <p>這項程序證明早期僧團很重視「教內文本一致性」，但當時的「經（sutta）」很可能還是口傳核心法義綱要，而不是今天印好的整套《大藏經》；因此「經律裡合得上」屬於宗教團體內部的認同判準，還不等於現代歷史學證明某句話是佛陀當年逐字錄音。</p>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="scene-label-tag" id="s01-scene-kind">古代原典情境 × 多步驟經律查證台（切換情境不改動經文原意）</span>
      <span class="kicker">你是今天的查證員。請來客上前、收下紙條，翻開證據再決定。</span>
      <div class="tab-row js-only" role="group" aria-label="切換古代原典與現代虛構模擬情境">
        <button type="button" data-s01ctx="canon" aria-pressed="true">回到古代｜四位來客</button>
        <button type="button" data-s01ctx="modern" aria-pressed="false">來到今天｜群組傳聞（虛構）</button>
      </div>

      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s01-visitors.webp" width="1200" height="675" loading="lazy" alt="四位行者走進院子走向擺放棕櫚葉經典的木桌（現代繪本原創示意圖，非歷史寫真）">
            <div class="stage-overlay-row">
              <span class="badge ok" id="s01-stage-badge">目前站在桌前：1. 親自聽說的來客</span>
              <span class="badge" id="s01-desk-stamp">階段：尚未聽取並紀錄</span>
            </div>
          </div>

          <div class="s01-visitor-stage js-only" aria-label="四位來客站在門前與查證狀態階段">
            <div class="s01-visitor-figure is-active" id="s01-fig-v1" data-state="HEARD">
              <div class="s01-figure-avatar" aria-hidden="true">一</div>
              <strong>1. 親聞佛說</strong>
              <span class="s01-figure-state" id="s01-figst-v1">已站在桌前</span>
            </div>
            <div class="s01-visitor-figure" id="s01-fig-v2" data-state="UNTOUCHED">
              <div class="s01-figure-avatar" aria-hidden="true">二</div>
              <strong>2. 合住僧團</strong>
              <span class="s01-figure-state" id="s01-figst-v2">尚未聽說</span>
            </div>
            <div class="s01-visitor-figure" id="s01-fig-v3" data-state="UNTOUCHED">
              <div class="s01-figure-avatar" aria-hidden="true">三</div>
              <strong>3. 多位長老</strong>
              <span class="s01-figure-state" id="s01-figst-v3">尚未聽說</span>
            </div>
            <div class="s01-visitor-figure" id="s01-fig-v4" data-state="UNTOUCHED">
              <div class="s01-figure-avatar" aria-hidden="true">四</div>
              <strong>4. 一位長老</strong>
              <span class="s01-figure-state" id="s01-figst-v4">尚未聽說</span>
            </div>
          </div>

          <div id="s01-slip-card" class="speech-bubble" draggable="true" tabindex="0" aria-label="目前來客遞上的傳聞紙條，可點擊或拖入經律核對盤">
            <span class="badge" id="s01-slip-badge">📝 來客陳述字條（可點或拖放至下方經／律比對盤）</span>
            <p id="s01-visitor-text" style="margin:6px 0 0">第一位來客說：「這是我從佛陀親自聽來的教法，這是法、這是律、這是導師教誡！」</p>
          </div>

          <div class="drawer-bank" style="margin:10px 0 0">
            <div class="drawer-box" id="s01-tray-sutta" tabindex="0"><strong>📜 經（Sutta 核心教導）比對盤</strong><p class="small" id="s01-tray-sutta-txt">等待把字句記清楚並放入此盤，再到下方翻開經藏原典核對…</p></div>
            <div class="drawer-box" id="s01-tray-vinaya" tabindex="0"><strong>⚖️ 律（Vinaya 戒行原則）核對盤</strong><p class="small" id="s01-tray-vinaya-txt">等待核對戒行精神與版本檢證範圍…</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="actor-strip js-only" role="group" aria-label="請四位來客依序走上前">
            <button type="button" class="actor-card" data-visitor="v1" aria-pressed="true"><span class="actor-badge" id="s01-chk-v1">正談</span><strong id="s01-lbl-v1">1. 親自聽佛說的來客</strong><small id="s01-sub-v1">「我當面從世尊聽受！」</small></button>
            <button type="button" class="actor-card" data-visitor="v2" aria-pressed="false"><span class="actor-badge" id="s01-chk-v2">未查</span><strong id="s01-lbl-v2">2. 某處合住僧團所傳</strong><small id="s01-sub-v2">「某處有長老的僧團這樣持誦！」</small></button>
            <button type="button" class="actor-card" data-visitor="v3" aria-pressed="false"><span class="actor-badge" id="s01-chk-v3">未查</span><strong id="s01-lbl-v3">3. 多位通達經律長老</strong><small id="s01-sub-v3">「多位通達經律者這樣教！」</small></button>
            <button type="button" class="actor-card" data-visitor="v4" aria-pressed="false"><span class="actor-badge" id="s01-chk-v4">未查</span><strong id="s01-lbl-v4">4. 一位通達經律長老</strong><small id="s01-sub-v4">「一位多聞持法持律長老這樣說！」</small></button>
          </div>

          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="你打算怎麼回應這位來客">
            <button type="button" data-vaction="believe" aria-pressed="false">直接相信</button>
            <button type="button" data-vaction="reject" aria-pressed="false">直接否定</button>
            <button type="button" data-vaction="check" aria-pressed="false">把紙條拿去查證</button>
            <button type="button" id="s01-reset">全部重設再來</button>
          </div>
          <div id="s01-result" class="result" role="status" aria-live="polite">先挑來客並選擇回應方式；即使先猜「相信」或「斥回」，也隨時可以改送經律工作台親自查對！</div>

          <div id="s01-compare-bench" class="card-box" style="margin-top:12px">
            <span class="kicker">拆開兩份證據，看看話裡有沒有漏洞</span>
            <div class="tab-row js-only" role="group" aria-label="挑選一宗待查證的具體說法">
              <button type="button" data-s01case="caseA" aria-pressed="false">紙條 A｜身心能完全掌控嗎？</button>
              <button type="button" data-s01case="caseB" aria-pressed="false">紙條 B｜花錢祭祀就能抵罪？</button>
              <button type="button" data-s01case="caseC" aria-pressed="false">紙條 C｜一張神奇養生圖卡</button>
            </div>
            <p class="small" id="s01-case-claim">步驟 1：點上方「案卷甲／乙／丙」檢視具體待查宣稱（按鈕不預告答案，請自行比對下方的經典與戒律原文）。</p>

            <details class="s01-evidence-drawer" id="s01-ev-sutta">
              <summary>📖 打開經典：這句話有出處嗎？</summary>
              <p class="small" id="s01-case-sutta">尚未挑選待查案卷。</p>
            </details>
            <details class="s01-evidence-drawer" id="s01-ev-vinaya">
              <summary>⚖️ 打開戒律：哪些規則適用？</summary>
              <p class="small" id="s01-case-vinaya">尚未挑選待查案卷。</p>
            </details>

            <div class="controls js-only" style="margin-top:10px" role="group" aria-label="看過經與律兩個抽屜後，下你的判斷（可隨時修改）">
              <button type="button" data-s01judge="align" aria-pressed="false">結論：與公認經律相合，可接受</button>
              <button type="button" data-s01judge="conflict" aria-pressed="false">結論：與公認經律相違，禮貌放下</button>
              <button type="button" data-s01judge="insufficient" aria-pressed="false">結論：出處不明／證據不足，暫先保留</button>
            </div>
            <p id="s01-judge-out" class="small" role="status" aria-live="polite">未看過上面經（2a）與律（2b）兩個原文抽屜前，系統不會讓你直接過關，也不會扣分或羞辱，隨時能重新查改。</p>
          </div>

          <p id="s01-progress" class="small" role="status" aria-live="polite">已實文查完並下判斷的來客：0／4 位 · 雙抽屜證據核對：尚未完成</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>帶回生活的一句話</h3>
      <p>故事既不叫人「誰有頭銜就照單全收」，也不鼓勵「沒看內容就斥拒」。無論說話者是親耳聽聞、整個僧團（saṅgha），或是一位、多位熟習經律的長老，都要把字句記清楚、放進經與律裡檢驗；至於「史料還不足時先保留」，則是現代歷史學者延伸加入的誠實邊界。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>DN 16 (§4.7–4.11)、AN 4.180、DA 2 (T01, 17c–18a)、SF 245 (MPS 24)；區別 EA 28.5 (T02, 652b) 與 Vinaya Kd 6。</p>
      <a class="button secondary" href="./history-research.html#four-authority">進入 #four-authority 巴漢梵 A01–A10 原典對讀工作台 →</a>
    </div>

    <details class="story-more">
      <summary>想再多看一點：不同早期版本在「拿什麼比對」上的真實差異</summary>
      <div class="table-wrap"><table role="table"><caption>《四大教法》跨部派對照與同名異文提示</caption><thead><tr><th>文獻系統與編號</th><th>四來源描述重點</th><th>比對標準與學者提醒</th></tr></thead><tbody>
        <tr><th data-label="版本">巴利 DN 16 / AN 4.180</th><td data-label="來源">親聞佛説 / 某住處有長老與上首之僧團 / 多位（sambahulā）熟習經律論母（mātikā）長老 / 一位長老</td><td data-label="標準">於經（sutta）會通、於律（vinaya）對照。當時 sutta 可能指早期法義綱要，非今日印刷全本大藏經。</td></tr>
        <tr><th data-label="版本">漢譯《長阿含・遊行經》DA 2 (T01, 17c–18a)</th><td data-label="來源">從佛聞 / 某處和合眾僧上座 / 眾多比丘持法、持律、持律儀者 / 一比丘（實文無「摩夷」一詞）</td><td data-label="標準">「於諸經推其虛實，依律、依法究其本末」——比巴利明確多寫「依法」。</td></tr>
        <tr><th data-label="版本">說一切有部梵本 SF 245 (Waldschmidt 24)</th><td data-label="來源">明揭「比丘當依契經，不依於人」；第三項有 mātṛkādhara，第四項殘本省略僅存 sthaviraḥ</td><td data-label="標準">以契經（sūtra）、律（vinaya）並加「不違法性（dharmatā）」檢驗。</td></tr>
        <tr><th data-label="版本">《般泥洹經》T0006</th><td data-label="來源">佛／聖眾／耆舊長老／賢才高明者；末項不可直接改作一位上座。</td><td data-label="標準">以法句、經義、律語等解說、勸諫；另有不承經戒者的僧團處置與同道不得互相譏笑。<a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0006.xml" target="_blank" rel="noopener noreferrer">固定 XML：T01.182c02–183a16</a></td></tr>
        <tr><th data-label="版本">《大般涅槃經》T0007</th><td data-label="來源">佛／比丘僧眾／眾多上座／一上座；名為四決定說。</td><td data-label="標準">請說法者完整陳說，思惟修多羅、毘尼、法相中是否有此法；合則受持稱讚，不合則不受持亦勿稱讚。<a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T01/T01n0007.xml" target="_blank" rel="noopener noreferrer">固定 XML：T01.195c05–196a14</a></td></tr>
        <tr id="s01-mahayana-four-reliances"><th data-label="版本">曇無讖譯大乘《大般涅槃經》T0374（不是法顯譯 T0007）</th><td data-label="來源">卷六 T12.401b25–401c18：依法不依人，依義不依語，依智不依識，依了義經不依不了義經。</td><td data-label="標準">T12.402c07–10 將四依解為法性、如來常住不變、知眾生有佛性、通達大乘經典；卷七 T12.407b09–11 又以如來藏及佛性解釋我義。這不是四種權威來源的平行版本。<a href="./history-research.html#e04d">查證 E04D</a> · <a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T12/T12n0374.xml" target="_blank" rel="noopener noreferrer">固定 XML</a>。只能比較所引段落，不能憑同名或近似措辭證明兩部經的形成關係。</td></tr>
        <tr><th data-label="版本">《增壹阿含》EA 28.5 (T02, 652b) &amp; 律藏 Kd 6</th><td data-label="來源">分別敘述「東南西北四方來僧」與「飲食淨物四大標準」</td><td data-label="標準">同名但架構完全不同，不得把 EA 28.5 四方來僧或「阿毘曇」混入 DN 16。</td></tr>
      </tbody></table></div>
      <div class="story-subbox" id="s01-chinese-witness-check"><h4>三張傳本標籤被貼錯了，你能找出來嗎？</h4><p>先比較上表，再打開三個案卷核對。這是文獻查證練習，不另計原站完成，也不把古代規範當成今天的處置命令。</p>
      <details class="story-more"><summary>案卷甲：「第四位一定是單一上座」——哪個傳本不支持？</summary><p><strong>修正：</strong>T0006 第四類原文為「賢才高明智達福慧眾所宗事」（T01.182c19–20），而 T0007 第四類明列「有一上座比丘」。不能把後者套入前者。<a href="./history-research.html#e02">查證 E02</a>。</p></details>
      <details class="story-more"><summary>案卷乙：「古代查證就是先排斥說錯的人」——漏掉了什麼？</summary><p><strong>修正：</strong>T0006 先有「當舉佛語以解曉之，趣使其人入經承律」（T01.183a01–02），後文才記不承經戒的處置，且說同道不可互相譏笑；T0007 則要求先請說、思惟、再決定是否受持。不能把拒絕某項教說直接等同排斥個人，也不外推現代規範。</p></details>
      <details class="story-more" id="s01-same-title-case"><summary>案卷丙：「同名《大般涅槃經》都在講四依」——館員貼錯哪張展牌？</summary><p><strong>修正：</strong>先別讓書名決定答案。法顯譯 T0007 的四決定說（T01.195c05–196a14）是查核佛、僧團、多位上座、一位上座所轉述的教說，審查修多羅、毘尼、法相；曇無讖譯 T0374 的四依（T12.401b25–401c18、402c07–10）另有如來常住、佛性等義理。請將兩張展牌分別放回各自經號：<a href="./history-research.html#e02">T0007 查證 E02</a>、<a href="./history-research.html#e04d">T0374 查證 E04D</a>。相同書名不是相同文本；只憑這些段落也不能判定完整的形成關係或宗教真偽。</p></details></div>
      <p class="small"><a href="#s-four">在本頁來源庫查看 DN 16 / DA 2 / EA 28.5 / SF 245 書目詳情 →</a></p>
    </details>

    <nav class="station-nav" aria-label="第 1 關導覽"><p class="small">位置：第 01／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#all">切換完整故事閱讀</a><a class="button" href="#drum">下一站：古鼓的兩種故事 →</a></div></nav>
  </div></section>`,

  // S02: Ancient Drum Workshop (Dual canonical visual versions + undo + honest disclaimer)
  `<section id="drum" class="chapter theme-workshop" data-station="2" tabindex="-1"><div class="container">
    <div class="kicker">第 02 關｜口傳年代的警世故事為何留下不同版本？</div>
    <h2>這面鼓還是原本那面鼓嗎？</h2>
    <p class="story-lead">木匠桌上有面流傳數百年的大鼓出現裂痕。神奇的是，連這則警告大家「教導可能慢慢變樣」的故事自己，在南傳與漢傳古經裡也留下了「換木頭楔子」跟「改繃牛皮」兩種不同的修法！</p>

    <div class="story-narrative">
      <h3>先讀懂這個故事（不用動手也能看懂）</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 當時發生了什麼？</h4>
          <p>在巴利《相應部》SN 20.7（Āṇisutta）裡，每次木鼓破裂就塞入一塊新木楔，久而久之原本的鼓木消失殆盡，只剩補上去的木楔；在漢譯《雜阿含經》SA 1258（T02, 345b）裡，鼓破後鼓匠卻裁割牛皮層層纏縛，結果原本能傳四十里的好聲音消失了，最後牛皮腐爛剝落，只剩零碎聚木。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 現存證據與差別</h4>
          <p>2026-12-01 直接核讀巴利 SN 20.7 全經與 CBETA T02.345b01–23 的漢譯全文 <a class="src" href="./history-research.html#drum-parallels">見 SN 20.7 vs SA 1258 原典對讀</a>。兩版都警告後人忽略甚深教法、偏好華麗文辭，並明列與空相應的教法。漢譯另明列隨順緣起、出離饒益，以及修身、修戒、修心、修慧；巴利本在舍衛城開場，漢譯在波羅㮈鹿野苑開場。這些是文本實際差異，不是兩份獨立的佛世目擊紀錄。</p>
        </div>
        <div class="story-subbox">
          <h4>3. 為何可能改變？</h4>
          <p>口傳、編輯、翻譯或傳本分化都可能造成不同敘事。現有兩本足以確認差異，但尚不能證明是各地匠師的生活經驗造成，也不能判定修補材料、說法地點或修行段落何者先變。</p>
        </div>
        <div class="story-subbox">
          <h4>4. 仍不確定什麼？</h4>
          <p>目前沒有史料可以證明「木楔版」還是「牛皮版」更早出現；這只是提醒大家要抱持審查態度的譬喻，絕不能拿這個譬喻直接判定哪個現代宗派「整本經都被換光了」。</p>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代繪本示意 × SVG 雙版本修鼓互動（點擊數量為教學道具示範，非經文竄改比例）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="basin-stage" style="padding:10px">
            <img class="stage-art" src="assets/history/illustrations/s02-workshop.webp" width="1200" height="675" loading="lazy" style="border-radius:10px;margin-bottom:10px;max-height:220px" alt="木匠工坊桌上的古木鼓、木楔與牛皮條（現代繪本原創插畫）">
            <div class="basin-vessel">
              <svg viewBox="0 0 360 230" role="img" aria-labelledby="drum-title drum-desc">
                <title id="drum-title">古木鼓雙版本修補過程</title>
                <desc id="drum-desc">故事 A 逐次塞入五塊木楔改變鼓身構造；故事 B 改以牛皮條纏緊鼓面並出現剝落剩餘聚木的結局。</desc>
                <ellipse cx="180" cy="204" rx="108" ry="18" fill="#0B1115" opacity="0.35"/>
                <path id="drum-body" d="M88 64 Q58 132 88 194 Q180 226 272 194 Q302 132 272 64 Z" fill="#9f6537" stroke="#e9c47f" stroke-width="2.5"/>
                <ellipse cx="180" cy="64" rx="92" ry="30" fill="#eccb9c" stroke="#6c401e" stroke-width="3.5"/>
                <path d="M110 88 Q180 112 250 88" fill="none" stroke="#8b552a" stroke-width="2.5" opacity="0.55"/>
                <path d="M150 54 L196 74 L172 80" fill="none" stroke="#472814" stroke-width="3" stroke-linecap="round"/>
                <g id="drum-wedges" fill="#A5E0C7" stroke="#15211E" stroke-width="2">
                  <rect class="drum-patch" x="92" y="96" width="32" height="92" rx="6"/>
                  <rect class="drum-patch" x="128" y="106" width="32" height="94" rx="6"/>
                  <rect class="drum-patch" x="164" y="109" width="32" height="95" rx="6"/>
                  <rect class="drum-patch" x="200" y="106" width="32" height="94" rx="6"/>
                  <rect class="drum-patch" x="236" y="96" width="32" height="92" rx="6"/>
                </g>
                <g id="leather" opacity="0">
                  <ellipse cx="180" cy="64" rx="94" ry="31" fill="#6f3e22" stroke="#f0c779" stroke-width="4.5"/>
                  <path d="M100 72 Q180 99 260 72 M114 55 Q180 35 246 55" stroke="#f0c779" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
                  <path d="M96 86 L108 178 M264 86 L252 178" stroke="#d4b577" stroke-width="8" stroke-linecap="round"/>
                </g>
                <g id="leather-peel" opacity="0">
                  <path d="M104 68 L256 58 L236 86 L122 92 Z" fill="#efe5d6" stroke="#c85346" stroke-width="3" stroke-dasharray="5 3"/>
                  <rect x="106" y="176" width="48" height="14" rx="4" transform="rotate(-8 130 183)" fill="#9f6537" stroke="#f0c779" stroke-width="2"/>
                  <rect x="194" y="178" width="54" height="14" rx="4" transform="rotate(9 221 185)" fill="#8a542c" stroke="#f0c779" stroke-width="2"/>
                </g>
              </svg>
            </div>
          </div>
        </div>
        <div class="play-split-side">
          <p id="drum-mode" class="speech-bubble" style="margin-top:0">故事 A（巴利 SN 20.7 木楔版）：每次裂縫就楔入一塊新木頭，鼓身原木漸被替代。</p>
          <p id="drum-status" class="result" role="status" aria-live="polite">還沒有動手修補，原木鼓身有一條裂痕。</p>
          <div class="controls drum-modes js-only" role="group" aria-label="切換兩個版本的修鼓故事">
            <button id="mode-pali" type="button" aria-pressed="true">故事 A：SN 20.7 木楔版</button>
            <button id="mode-han" type="button" aria-pressed="false">故事 B：SA 1258 牛皮版</button>
            <button id="drum-sound" type="button" aria-pressed="false">鼓聲示範：目前靜音</button>
          </div>
          <div class="drum-actions js-only" style="margin-top:10px">
            <button class="button" id="patch" type="button">動手修補一步</button>
            <button id="unpatch" type="button">退回上一步</button>
            <button id="reset-drum" type="button">恢復原本的鼓</button>
          </div>
          <div class="parallel-grid" style="margin-top:12px">
            <div class="parallel-card"><h4>SN 20.7（巴利本）</h4><p class="small">每次補進一塊木楔（āṇi），原鼓面不見、僅剩木楔聚。</p></div>
            <div class="parallel-card"><h4>SA 1258（漢譯雜阿含）</h4><p class="small">改以牛皮纏縛失去四十里美聲，腐敗剝落剩餘聚木。</p></div>
          </div>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>帶回生活的一句話</h3>
      <p>連提醒人們「經典可能會改頭換面」的故事，在傳承途中也各自出現了木楔版與牛皮版。兩者不是拿來否定後人用心解讀的工具，而是提醒我們：沒有單一傳本從未經過調整。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>PTS SN 2.266–267 (SN 20.7) 與 T02, no. 99, 345b01–24 (SA 1258)。</p>
      <a class="button secondary" href="./history-research.html#drum-parallels">看兩個古本的原文對讀與研究者筆記 →</a>
    </div>

    <nav class="station-nav" aria-label="第 2 關導覽"><p class="small">位置：第 02／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#four">← 上一站</a><a class="button" href="#teacher">下一站：觀察老師的筆記本 →</a></div></nav>
  </div></section>`,

  // S03: Observing a Teacher (3-Page Diary + Contradictory Clue Evidence Classifier)
  `<section id="teacher" class="chapter theme-storybook" data-station="3" tabindex="-1"><div class="container">
    <div class="kicker">第 03 關｜沒有讀心術時，怎麼觀察一位老師？</div>
    <h2>名氣，等於值得信任嗎？</h2>
    <p class="story-lead">如果有一位老師很有名氣，或甚至說自己已經毫無煩惱，一般人又看不到他腦袋裡面在想什麼——早期經典給了一張非常實際的「長期觀察方法清單」。</p>

    <div class="story-narrative">
      <h3>先讀懂這個故事</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 當時發生了什麼？</h4>
          <p>《思察經》（MN 47）與漢譯《中阿含・求解經》（MA 186）明確表示：無法知道他人內心（cetopariya）的人，可以用眼睛看動作、用耳朵聽言語，長期觀察這位導師在沒有出名前與出名得利養之後，有沒有開始染著貪婪、瞋恚或愚癡。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 現存證據與差別</h4>
          <p>兩部平行經文在 SuttaCentral 與 CBETA 均已直接核對 <a class="src" href="./history-research.html#teacher-investigation">見 MN 47 / MA 186 原典對讀</a>，兩系同樣鼓勵弟子公開提問、驗證導師前後是否如一。</p>
        </div>
        <div class="story-subbox">
          <h4>3. 宗教語境與現代界線</h4>
          <p>在經文語境裡，佛陀預期能通過檢驗而使弟子生起「有理據的信心（ākāravatī saddhā）」；而在現代生活中，如果觀察發現言行出現矛盾，我們當然也有權利保持保留甚至停止追隨。</p>
        </div>
        <div class="story-subbox">
          <h4>4. 仍不確定什麼？</h4>
          <p>外在言行長期穩定，最多能排除明顯的貪瞋詐偽，卻永遠無法用肉眼或統計實證某位人物具有超越經驗的「全知或宿命通」。虛構角色日記不指涉任何現實人物或團體。</p>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代虛構教學模擬・偵探觀察筆記（不針對現實團體與人士）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:14px">
            <div class="basin-vessel" id="s03-diary-card" style="text-align:left;padding:14px">
              <p class="actor-badge" id="s03-time-badge">📅 第一頁｜剛認識前兩週</p>
              <h3 id="s03-scene-title" style="margin:4px 0">看起來樸素客氣、講課很有條理</h3>
              <p id="s03-scene-metrics" class="small" style="margin:6px 0">👀 我看見的：上課語氣柔和，衣著簡樸。<br>🗣️ 我聽說的：朋友轉述說他從來不收紅包。<br>❓ 還缺什麼：還沒見過他面對利益衝突或公開批評時的反應。</p>
            </div>
            <div class="drawer-bank" style="margin:10px 0 0">
              <div class="drawer-box is-active" id="s03-box-visible"><strong>👁️ 我看見／耳聞的事實</strong><p class="small" id="s03-vis-log">已檢視第 1 頁紀錄：前兩週樣本仍太短。</p></div>
              <div class="drawer-box" id="s03-box-hearsay"><strong>💬 我只聽說＆發現矛盾處</strong><p class="small" id="s03-hearsay-log">注意第 2、3 頁會出現言行不一致的對照線索！</p></div>
              <div class="drawer-box" id="s03-box-blackbox"><strong>🔒 測不到的內心領域</strong><p class="small" id="s03-mind-lock">無法實證對方是否無我或神通；不該用推測內心取代觀察。</p></div>
            </div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換觀察的時間點">
            <button type="button" data-tstage="early" aria-pressed="true">第 1 頁：剛認識兩週</button>
            <button type="button" data-tstage="famous" aria-pressed="false">第 2 頁：成名與大筆捐款進來後（出現矛盾）</button>
            <button type="button" data-tstage="critic" aria-pressed="false">第 3 頁：被學生公開質疑錯誤時</button>
          </div>
          <p id="s03-stage-text" class="speech-bubble">「剛上完前兩堂課，大家都很稱讚他——但現在就可以下結論嗎？」</p>
          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="整理這頁筆記與結論">
            <button type="button" data-tjudge="observe" aria-pressed="false">拆開紀錄：我看見的 vs 我只聽說的</button>
            <button type="button" data-tjudge="insufficient" aria-pressed="false">留意時間太短與前後矛盾點，暫不下絕對結論</button>
            <button type="button" data-tjudge="mind" aria-pressed="false">憑人氣認定他內心早已完全開悟</button>
            <button type="button" id="s03-reset">重設筆記本</button>
          </div>
          <p id="s03-judge-result" class="result" role="status" aria-live="polite">先試著翻過第 2、3 頁看看出現了什麼前後矛盾紀錄，再整理你的筆記判斷。</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>帶回生活的一句話</h3>
      <p>信任不用靠讀心術：拉長時間看一個人在獲得名利後有沒有改變、被人指錯時能不能平實面對，比看頭銜和追蹤人數可靠得多。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>PTS MN 1.317–320 (MN 47) 與 T01, no. 26, 731a29–732a12 (MA 186)。</p>
      <a class="button secondary" href="./history-research.html#teacher-investigation">看兩經原文對照與「有理據信心」討論 →</a>
    </div>

    <nav class="station-nav" aria-label="第 3 關導覽"><p class="small">位置：第 03／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#drum">← 上一站</a><a class="button" href="#kalama">下一站：小鎮傳聞與四種安穩 →</a></div></nav>
  </div></section>`,

  // S04: Kalama Town Rumor Detective + MA 16 Comparison + 2x2 Assasa Scenario
  `<section id="kalama" class="chapter theme-storybook" data-station="4" tabindex="-1"><div class="container">
    <div class="kicker">第 04 關｜大家都說自己最對的小鎮 · 真正完整的《伽藍經》</div>
    <h2>群組裡十種傳聞，怎麼判斷？</h2>
    <p class="story-lead">網路最常只截半句說《伽藍經》教大家「什麼都別信，自己感覺對就好」。但打開原典看全篇，後面緊接著問的卻是「會不會讓人更貪、更恨、危害別人」跟四種理性的生命選擇！</p>

    <div class="story-narrative">
      <h3>先讀懂這個故事（完整三段與跨版本差異）</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 十條理由出自哪裡？</h4>
          <p>「不要只因為口傳、傳統、眾議、經書記載、推論、類推、表面理據、合我心意、講者貌似可靠、是我老師所教就輕信」這套著名的十項清單，保存於巴利《增支部》AN 3.65；而漢譯同源《中阿含》MA 16（《伽藍經》）<strong>並沒有列那十條</strong>，而是直接問卡拉瑪人對善惡與他世有無淨智確認。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 後半段的實質標準</h4>
          <p>在 AN 3.65 與 MA 16 兩本裡，真正的檢驗標準一致扣緊「貪、瞋、癡」與倫理後果：若一種看法讓你更貪求、更易怒、傷害他人，連有智慧的人也會批評；反之以無貪瞋癡與慈悲喜捨四無量心生活，才是安全之道（參 Bodhi 1988 <a class="src" href="./history-research.html#kalama-context">看研究對讀</a>）。</p>
        </div>
        <div class="story-subbox">
          <h4>3. 四種安穩（Assāsa）不是科學證明</h4>
          <p>經文以兩個條件展開四句安慰：一、若有後世與業報；二、若沒有後世與業報（漢譯作此世彼世及惡作果報條件），心無怨害的人無論在哪種情況都安心踏實。但這屬於道德實踐推想，不能當成科學證實或證偽來世，也不保證好心者永遠不受他人意外傷害。</p>
        </div>
        <div class="story-subbox">
          <h4>4. 版本切換注意</h4>
          <p>因此當大家引用「十不輕信」時，嚴謹的做法應註明出自巴利 AN 3.65，而不硬說漢譯 MA 16 也逐條寫了一模一樣的十條清單。</p>
        </div>
      </div>
    </div>

    <div class="play" id="s04-game-a">
      <span class="scene-label-tag">現代繪本示意 × AN 3.65 街坊十理由與版本對照台</span>
      <h3>點點看鎮上十位居民拿出的理由，並放上「是否增減貪瞋傷害」天平</h3>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s04-town-square.webp" width="1200" height="675" loading="lazy" alt="古印度榕樹廣場上不同村民與行旅交談（現代繪本原創示意）">
            <div class="stage-overlay-row">
              <span class="badge ok" id="s04-speaker-tag">目前走到廣場中間：1. 愛講古的村口阿伯</span>
              <span class="badge" id="s04-saved-badge">標記為「仍需其他證據」：0／10 則</span>
            </div>
          </div>
          <p id="s04-npc-quote" class="speech-bubble">村口阿伯說：「我們從祖父那一代就這樣代代相傳了（anussava）！」</p>
          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="操作鎮民提供的理由">
            <button type="button" id="s04-flip-clue" aria-pressed="false">看這個理由的用處與風險</button>
            <button type="button" id="s04-weigh-harm" aria-pressed="false">放上「貪瞋傷害與智者評價」天平</button>
            <button type="button" id="s04-pin-hold" aria-pressed="false">標記「還需查證」（不否定理人品）</button>
            <button type="button" id="s04-next-npc">換下一位居民 →</button>
          </div>
          <div id="s04-clue-out" class="result" role="status" aria-live="polite">提醒：傳統、典籍與老師的話都可能是好線索，不能單憑其中一項決定；但也別因為這樣就說鄰居都是壞人。</div>
        </div>
        <div class="play-split-side">
          <div class="actor-strip js-only" role="group" aria-label="選擇十位小鎮居民">
            <button type="button" class="actor-card" data-kalama-npc="n1" aria-pressed="true"><span class="actor-badge">1｜口耳相傳</span><strong>村口阿伯</strong><small>聽來的故事</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n2" aria-pressed="false"><span class="actor-badge">2｜傳統規矩</span><strong>宗族長輩</strong><small>代代這樣做</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n3" aria-pressed="false"><span class="actor-badge">3｜大家都這樣講</span><strong>茶館老闆娘</strong><small>眾議都這樣說</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n4" aria-pressed="false"><span class="actor-badge">4｜古書有寫</span><strong>捧書先生</strong><small>手冊寫著這句</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n5" aria-pressed="false"><span class="actor-badge">5｜推理合理</span><strong>年輕辯論員</strong><small>邏輯推得出來</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n6" aria-pressed="false"><span class="actor-badge">6｜依此類推</span><strong>市集算帳人</strong><small>上次案例這樣</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n7" aria-pressed="false"><span class="actor-badge">7｜琢磨義理</span><strong>愛想學生</strong><small>覺得道理好美</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n8" aria-pressed="false"><span class="actor-badge">8｜剛好合胃口</span><strong>挑水大姊</strong><small>與我先見吻合</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n9" aria-pressed="false"><span class="actor-badge">9｜看似能幹</span><strong>體面大講者</strong><small>外觀看來可信</small></button>
            <button type="button" class="actor-card" data-kalama-npc="n10" aria-pressed="false"><span class="actor-badge">10｜是我師父</span><strong>忠實徒弟</strong><small>這是我們老師說</small></button>
          </div>
          <div class="parallel-grid" style="margin-top:8px">
            <div class="parallel-card"><h4>巴利 AN 3.65</h4><p class="small">具備完整十不輕信清單 → 貪瞋癡 → 四安穩。</p></div>
            <div class="parallel-card"><h4>漢譯 MA 16</h4><p class="small">無十條清單，直接由無淨智切入三不善根與四安隱住處。</p></div>
          </div>
        </div>
      </div>
    </div>

    <div class="play" id="s04-game-b">
      <span class="kicker">探索二｜四種安穩（Assāsa）：切開「有無來世」與「有無惡報」的原典條件推理</span>
      <h3>對比角色阿明的選擇：不傷害人、培養寬厚友善的心，在哪一種假設條件下都會安心？</h3>
      <div class="story-stage">
        <div class="basin-hud">
          <div class="basin-vessel" id="s04-world-card" style="text-align:left;padding:14px">
            <p class="actor-badge" id="s04-world-badge">假設世界 1／4｜假設有他世與善惡業報</p>
            <h4 id="s04-world-title" style="margin:4px 0">阿明誠實工作、不害別人</h4>
            <p id="s04-world-scene" class="small" style="margin:6px 0">📌 條件前提：有來世，且善惡確有果報。<br>🌿 結果推論：因不害人而身壞命終後得生善處（第一安穩）。</p>
          </div>
          <div>
            <p id="s04-assasa-out" class="result" role="status" aria-live="polite">世界 1：若有來世又有報應，平常無怨無害的人臨終時能安穩。（經文推想，並非用這個故事證明存在或不存在來世）</p>
            <p class="small">誠實邊界：此推理不把這四條視為獨立統計象限，也不保證行善這輩子絕不會遭遇天災或別人欺侮。</p>
          </div>
        </div>
      </div>
      <div class="tab-row js-only" role="group" aria-label="切換四種假設條件">
        <button type="button" data-assasa="a1" aria-pressed="true">1. 若有他世＆有報</button>
        <button type="button" data-assasa="a2" aria-pressed="false">2. 若無他世＆無報（此生無怨）</button>
        <button type="button" data-assasa="a3" aria-pressed="false">3. 若作惡者有惡果（不作即不受）</button>
        <button type="button" data-assasa="a4" aria-pressed="false">4. 若作惡無報（兩方面都清白無愧）</button>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>PTS AN 1.188–193 (AN 3.65)、T01, no. 26, 438b13–439c23 (MA 16) 與 Bhikkhu Bodhi (1988)。</p>
      <a class="button secondary" href="./history-research.html#kalama-context">看兩版本佛經原文與對照論文 →</a>
    </div>

    <nav class="station-nav" aria-label="第 4 關導覽"><p class="small">位置：第 04／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#teacher">← 上一站</a><a class="button" href="#rahula">下一站：水盆、大象與鏡子 →</a></div></nav>
  </div></section>`,

  // S05: Rahula Water Basin, Healthy Elephant, Mirror + Reversible Consequence
  `<section id="rahula" class="chapter theme-storybook" data-station="5" tabindex="-1"><div class="container">
    <div class="kicker">第 05 關｜對年輕人羅睺羅的生活比喻 · 兼談阿育王石碑交叉證據</div>
    <h2>水盆、大象，和一面鏡子</h2>
    <p class="story-lead">經文記載佛陀以洗腳用的水盆、國王的戰象與鏡子教導羅睺羅不要故意說謊，並反覆省察身、口、意。以下銅盆、象的姿勢及生活故事是現代繪本演示，不是歷史現場紀錄。</p>

    <div class="story-narrative">
      <h3>先讀懂三段經文故事</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 三組故事怎麼演變？</h4>
          <p>巴利《中部》MN 61 與漢譯《中阿含・羅云經》MA 14 都講倒水、倒覆水盆與再翻仰、保護長鼻的大象，以及像照鏡一樣在做前、做中、做後檢查行為會不會傷己害人；兩本的共同骨架都是水器、王象、鏡喻；MA 14 在王象之後、鏡喻之前另有偈頌（T01.436b27–436c07），結尾亦有偈頌（437b10–20）。巴利 MN 61:7–8 則由王象直接轉入鏡喻。漢譯口業依身業類推，意業先說過去、再說未來與現在，不能把巴利逐段次序套進漢譯。<a class="src" href="./history-research.html#rahula-reflection">比較原典及版本限制</a>。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 西元前 3 世紀石刻能證明什麼？</h4>
          <p>阿育王在拜拉特（Calcutta-Bairāt）石刻第 5–6 行點名推薦「《對羅睺羅關於妄語的教誡》」。這證實前 3 世紀確實已流傳同名核心主題教誡；嚴謹表述上仍採「常被學者辨識為對應今天 MN 61／MA 14 母題，但石刻沒刻出整篇經文，對應細節需留心版本演變」<a class="src" href="./history-research.html#bairat-rahula">見交叉證據</a>。</p>
        </div>
      </div>
    </div>

    <details class="story-more" id="s05-vinaya-witness">
      <summary>第三份原典｜羅怙羅指錯路，為什麼還沒有制戒？</summary>
      <p>《根本說一切有部毘奈耶》T1442 的故事有另一個開頭：來訪者詢問佛陀住在哪裡，羅怙羅故意指錯地方，讓人來回奔波。接下來才是水器、王象與明鏡的教誡。</p>
      <div class="parallel-grid"><div class="parallel-card"><h4>MN 61／MA 14</h4><p>水器比喻、王象與照鏡省察；倒覆後翻仰是這兩本的對照重點。各本偈頌和三業排列仍有差異。</p></div><div class="parallel-card"><h4>T1442</h4><p>留少水、瀉盡、傾側、覆地；王象與偈頌之後進入鏡喻。語業、意業依身業類推。不要把「傾側」當作「翻仰」。</p></div></div>
      <details id="s05-vinaya-question"><summary>查證練習：羅怙羅的故事結尾是否已正式制定妄語戒？</summary><p><strong>尚未。</strong> T23.761b17 原文明說「此是緣起，尚未制戒。」後文另敘法手苾芻事件，至762b01才列故妄語波逸底迦學處。故事教誡與律條制定是兩層文本，不能混為同一事件。</p><p class="small">這是漢譯傳本的敘事次序，不代表事件年代已經考古證實。此查證練習不計入遊戲通關。</p></details>
      <p class="small">原典定位：T23.760b16–761b17、761b18–762b01。<a href="https://github.com/cbeta-org/xml-p5/blob/8ebac86d00719479db5777dc6cd77ba111c3067a/T/T23/T23n1442.xml" target="_blank" rel="noopener noreferrer">核讀固定漢譯 XML</a> · <a href="./history-research.html#e08b">查看版本、支持範圍與限制</a></p>
    </details>

    <div class="play" id="s05-scene-a">
      <span class="scene-label-tag">故事場景一｜繪本示意＋立體銅盆（可倒水、全棄、覆盆、翻回）</span>
      <h3>伸手推一下銅盆：刻意說謊卻不知愧疚，就像盆裡的這點水……</h3>
      <div class="play-split">
        <div class="play-split-main">
          <div class="basin-stage">
            <img class="stage-art" src="assets/history/illustrations/s05-rahula-courtyard.webp" width="1200" height="675" loading="lazy" style="max-height:210px" alt="石階走廊上師父與小羅睺羅與銅水盆對談（現代繪本原創插畫）">
            <div class="basin-vessel" style="margin:10px">
              <svg viewBox="0 0 300 210" role="img" aria-labelledby="s05-basin-t s05-basin-d">
                <title id="s05-basin-t">立體銅洗腳盆倒水與翻蓋動作</title>
                <desc id="s05-basin-d">依步驟改變水位高度，將銅盆整個翻覆蓋於地面，或再度仰翻回來。</desc>
                <defs>
                  <linearGradient id="copperGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#dfab75"/><stop offset="52%" stop-color="#b5713d"/><stop offset="100%" stop-color="#7c4722"/></linearGradient>
                  <linearGradient id="rimGrad" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stop-color="#f2cc9b"/><stop offset="50%" stop-color="#d28d52"/><stop offset="100%" stop-color="#f0c792"/></linearGradient>
                  <linearGradient id="waterGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#8ae0da"/><stop offset="100%" stop-color="#369693"/></linearGradient>
                  <clipPath id="s05-cup-clip"><path d="M84 62 L216 62 L195 144 Q150 156 105 144 Z"/></clipPath>
                </defs>
                <ellipse cx="150" cy="176" rx="88" ry="15" fill="#0B1115" opacity="0.28"/>
                <ellipse id="basin-puddle" cx="150" cy="182" rx="108" ry="18" fill="#5abcb7" opacity="0"/>
                <g id="basin-drops" fill="#77d6d0" opacity="0"><circle cx="94" cy="154" r="4"/><circle cx="150" cy="166" r="5"/><circle cx="204" cy="152" r="4"/></g>
                <g id="basin-bowl">
                  <ellipse cx="150" cy="62" rx="70" ry="14" fill="#6b3e1f"/>
                  <g clip-path="url(#s05-cup-clip)">
                    <rect id="basin-water" x="78" y="66" width="144" height="86" fill="url(#waterGrad)"/>
                    <ellipse id="basin-surface" cx="150" cy="66" rx="64" ry="10" fill="#b7f2ed" opacity="0.88"/>
                  </g>
                  <path d="M80 62 L220 62 L198 145 Q150 160 102 145 Z" fill="url(#copperGrad)" fill-opacity="0.78" stroke="#f0c779" stroke-width="2.5" stroke-linejoin="round"/>
                  <path d="M77 62 Q150 76 223 62" fill="none" stroke="url(#rimGrad)" stroke-width="7" stroke-linecap="round"/>
                  <ellipse cx="150" cy="62" rx="73" ry="14" fill="none" stroke="#f0c779" stroke-width="2"/>
                  <circle cx="80" cy="96" r="6" fill="none" stroke="#dfab75" stroke-width="3"/>
                  <circle cx="220" cy="96" r="6" fill="none" stroke="#dfab75" stroke-width="3"/>
                </g>
                <text id="basin-svg-label" class="map-label" x="150" y="203" text-anchor="middle" font-size="14">盆裡原本裝滿乾淨的水</text>
              </svg>
            </div>
          </div>
        </div>
        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="操作羅睺羅的洗腳盆">
            <button type="button" data-basin="little" aria-pressed="false">1. 倒掉一些水</button>
            <button type="button" data-basin="empty" aria-pressed="false">2. 把水全部倒光</button>
            <button type="button" data-basin="flipped" aria-pressed="false">3. 把盆子倒過來</button>
            <button type="button" data-basin="upright" aria-pressed="false">4. 把盆子翻回來</button>
            <button type="button" data-basin="full" aria-pressed="true">重新裝滿水</button>
          </div>
          <p id="s05-basin-out" class="result" role="status" aria-live="polite">銅盆裡原本留下一點洗腳水。點點看四步操作，觀察水位與翻覆動作！</p>
        </div>
      </div>
    </div>

    <div class="play" id="s05-scene-b">
      <span class="scene-label-tag">故事場景二｜現代繪本示意・健康亞洲戰象（不作史實考古圖）</span>
      <h3>王象的比喻：護著長鼻，與連長鼻也投入</h3>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s05-elephant-king.webp" width="1200" height="675" loading="lazy" alt="皇宮庭院中的亞洲象，四肢粗壯，將長鼻護在象牙後方（現代繪本原創插畫）">
            <div class="stage-overlay-row"><span class="badge ok" id="s05-el-badge">目前聚焦：看清楚大象四足、象牙與敏感長鼻</span></div>
          </div>
        </div>
        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="看看大象為什麼護著鼻子">
            <button type="button" data-elstep="look" aria-pressed="true">1. 看身體構造與保護順序</button>
            <button type="button" data-elstep="protect" aria-pressed="false">2. 把長鼻捲進象牙後面</button>
            <button type="button" data-elstep="meaning" aria-pressed="false">3. 對應講話時的不傷害</button>
          </div>
          <p id="s05-el-out" class="result" role="status" aria-live="polite">MN 61:7.1–11 描寫王象以多個身體部位作戰，先護著長鼻；當牠連鼻子也投入時，馴象者認為牠已捨命、無所不為。經文用此警示故意說謊而不知羞愧的危險；插畫中的捲鼻姿勢不是原文的動物行為學結論。</p>
        </div>
      </div>
    </div>

    <div class="play" id="s05-scene-c">
      <span class="scene-label-tag">故事場景三｜鏡前自照 · 含「回到上一步改選擇」生活模擬</span>
      <h3>身、口、意的三時反覆檢查：做之前、正在做、做之後</h3>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" id="s05-mirror-img" src="assets/history/illustrations/s05-mirror-triptych.webp" width="1200" height="675" loading="lazy" alt="三段情境繪本：照鏡思考、說話急剎車、事後道歉修補（現代繪本示意）">
            <div class="mirror-markers" aria-hidden="true">
              <div class="mirror-zone is-focus" id="s05-mz-before">左幕｜做前停一下</div>
              <div class="mirror-zone" id="s05-mz-during">中幕｜做中趕緊停</div>
              <div class="mirror-zone" id="s05-mz-after">右幕｜事後修補</div>
            </div>
            <div class="stage-overlay-row"><span class="badge ok" id="s05-mirror-tag">故事定格：左邊畫面｜做之前先照鏡思考</span></div>
          </div>
        </div>
        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換三個故事瞬間與改選擇試煉">
            <button type="button" data-mirror="before" aria-pressed="true">1. 做之前先問會傷人嗎</button>
            <button type="button" data-mirror="during" aria-pressed="false">2. 說到一半停下來煞車</button>
            <button type="button" data-mirror="after" aria-pressed="false">3. 已經講錯、轉傳後怎麼辦</button>
          </div>
          <p id="s05-mirror-out" class="result" role="status" aria-live="polite">【做之前想一想】如果這句話發出去會害自己跟別人受損，在心裡照一下鏡子就先收手。</p>
          <button type="button" id="s05-mirror-redo" class="js-only">⏪ 假裝事後發現錯了：試著退回「做之前」改寫結果</button>
        </div>
      </div>
    </div>

    <div class="source-door">
      <p><strong>進一步核對：</strong>巴利 MN 61:8.4、9–17 分別省察身、口、意：有害的行為做前不做、做中停止；事後有害身行與語行向導師或有智慧的同修揭露並防止再犯，有害意行則知其不善、厭離並防止再犯；無害善行繼續培育。現代道歉情境是應用示例，不是三種原典程序完全相同。<a class="src" href="https://suttacentral.net/mn61/pli/ms">巴利原典 MN 61</a>。</p>
      <p>📖 <strong>主張精確出處：</strong>PTS MN 1.414–420 (MN 61)、T01, no. 26, 436a12–437b24 (MA 14) 及阿育王拜拉特碑銘第 5–6 行。</p>
      <a class="button secondary" href="./history-research.html#bairat-rahula">看 MN 61/MA 14 對讀與拜拉特石刻細節 →</a>
    </div>

    <nav class="station-nav" aria-label="第 5 關導覽"><p class="small">位置：第 05／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#kalama">← 上一站</a><a class="button" href="#direction">下一站：兩條生活方向 →</a></div></nav>
  </div></section>`,

  // S06: Direction (AN 8.53 vs AN 7.83 clearly separated + Non-quantified Backpack Journey)
  `<section id="direction" class="chapter theme-storybook" data-station="6" tabindex="-1"><div class="container">
    <div class="kicker">第 06 關｜實踐結果的檢查 · 不拿生活戒尺來推測經書年份</div>
    <h2>一種教導把生活帶往何處？</h2>
    <p class="story-lead">摩訶波闍波提（照顧佛陀長大的姨母）希望得到一句方便天天檢查修行的短準則。經典列出「是走向減輕貪著、少執著，還是越來越想佔有跟煩躁？」</p>

    <div class="story-narrative">
      <h3>先讀懂這個故事（版本差異與適用邊界）</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. AN 8.53 與 AN 7.83 並不完全相同</h4>
          <p>巴利《增支部》AN 8.53 對喬達彌列出<strong>八組方向</strong>（離貪、離結、減聚、少欲、知足、遠離、精進、易養）；而另一處 AN 7.83（及對優波離的相似問答）則是<strong>七項</strong>。本館誠實標註兩者條數差別，且目前漢譯對應本尚屬待核狀態（<code>PRIMARY_PENDING</code>），絕不宣稱已完成跨派別全部比對。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 這把尺只量修心生活，不量宗教或歷史</h4>
          <p>這個練習可以用來檢視一種教導會不會把日常生活綁得喘不過氣、只叫人一直花錢累積外在物件；但絕不能因為某套外表很樸素，就斷言它一定是公元前寫出來的早期佛經，也絕不把物質財富、功德或覺悟換算成數字分數。</p>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代繪本示意 × 兩條生活路（行囊物象變化均為生活譬喻，非量化評分）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s06-two-paths.webp" width="1200" height="675" loading="lazy" alt="森林輕快步道與沉重金幣爬坡的兩條岔路（現代繪本原創插畫）">
            <div class="stage-overlay-row">
              <span class="badge ok" id="s06-path-badge">🚶 旅人方向：走上左邊清爽森林小徑</span>
              <span class="badge" id="s06-pack-badge">行囊負荷：輕便自足（少囤積執著）</span>
            </div>
          </div>
          <div class="drawer-bank" style="margin:8px 0 0">
            <div class="drawer-box is-active" id="s06-col-calm"><strong>🌿 減輕執著與心理負擔</strong><p class="small" id="s06-calm-txt">離貪、知足、精進、好照顧（AN 8.53 八項條目）。</p></div>
            <div class="drawer-box" id="s06-col-heavy"><strong>🎒 行囊負荷與常見誤區警示</strong><p class="small" id="s06-heavy-txt">目前輕鬆！記住：外觀節儉不等於心無執著，更無法代替測年研究。</p></div>
          </div>
        </div>
        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="試走不同生活情境">
            <button type="button" data-dir="d1" aria-pressed="true">路途 A：分享清楚知識、自己知足少欲</button>
            <button type="button" data-dir="d2" aria-pressed="false">路途 B：被話術推銷一直買護身法物、越背越重</button>
            <button type="button" data-dir="d3" aria-pressed="false">路途 C：認真工作養家、按能力照顧自己與家人</button>
            <button type="button" data-dir="d_counter" aria-pressed="false">⚠️ 陷阱提醒：外表穿破舊就可以推定年代古老嗎？</button>
          </div>
          <p id="s06-dir-out" class="result" role="status" aria-live="polite">【路途 A｜減輕負擔】離貪（virāga）與知足（santuṭṭhi）讓生活變得爽快專心；普通人在家上班養家、負起生活責任同樣合理，這條準則不是在教人逃避責任！</p>
        </div>
      </div>
    </div>

    <div class="play" id="s06-directions-workshop"><span class="scene-label-tag">現代虛構情境｜選擇、回看與修正</span><h3>十五個旅途岔路：教導會把人帶往哪裡？</h3><p>經文中，摩訶波闍波提喬達彌（AN 8.53:1–3）及優波離（AN 7.83:1–2）各自請求簡要教導以獨處精進。佛陀分別提出八組正反方向、七項究竟修行方向；不是同一張十五項評分表。下方都是教學模擬，不是修證或業報的量化測驗。</p><div class="js-only"><label for="s06-workshop-case"><strong>選擇一個岔路</strong></label><select id="s06-workshop-case"><optgroup label="喬達彌的八組方向"><option value="eight-0">離貪</option><option value="eight-1">離結</option><option value="eight-2">減聚</option><option value="eight-3">少欲</option><option value="eight-4">知足</option><option value="eight-5">遠離</option><option value="eight-6">精進</option><option value="eight-7">易養</option></optgroup><optgroup label="優波離的七項方向"><option value="seven-0">厭離</option><option value="seven-1">離貪</option><option value="seven-2">止息</option><option value="seven-3">寂靜</option><option value="seven-4">直接知／證知</option><option value="seven-5">覺悟</option><option value="seven-6">涅槃</option></optgroup></select><p id="s06-workshop-source"></p><p id="s06-workshop-scene" class="note"></p><div class="controls" role="group" aria-label="選擇並回看不同路徑"><button type="button" data-s06-action="rush"></button><button type="button" data-s06-action="reflect"></button></div><p id="s06-workshop-effect" class="result" role="status"></p><p id="s06-workshop-progress" class="small" role="status"></p><button type="button" id="s06-workshop-check" disabled>整理生活方向與史料界線</button><p id="s06-workshop-result" role="status"></p></div><details class="story-more"><summary>全部八組方向：AN 8.53 原句與八個情境</summary><p>正反段落見 <a href="https://suttacentral.net/an8.53/pli/ms" target="_blank" rel="noopener noreferrer">AN 8.53:2.3–2.10、3.2–3.9</a>；以下巴利引文為正面段落，中文情境是現代例示。</p><ol><li class="r83-snapshot-card" data-s06-direction="eight-0" data-s06-group="eight"><h4 data-direction-title>離貪</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.2" target="_blank" rel="noopener noreferrer">AN 8.53:3.2</a> · <code lang="pi" data-direction-quote>‘ime dhammā virāgāya saṁvattanti, no sarāgāya;</code></p><p data-direction-scene>買一件受稱讚的法物後，朋友說還必須再買更多才安心。</p><p><strong data-direction-choice="rush">一直追買以維持安心</strong> → <span data-direction-effect="rush">本情境中支出與對保證的依賴增加。</span></p><p><strong data-direction-choice="reflect">暫停購買，觀察自己對保證的依賴</strong> → <span data-direction-effect="reflect">暫停追逐，較能檢視真正需求；不把不購物當覺悟證明。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-1" data-s06-group="eight"><h4 data-direction-title>離結</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.3" target="_blank" rel="noopener noreferrer">AN 8.53:3.3</a> · <code lang="pi" data-direction-quote>visaṁyogāya saṁvattanti, no saṁyogāya;</code></p><p data-direction-scene>參加學習團體後，主辦者要求退出就會受罰。</p><p><strong data-direction-choice="rush">接受恐懼與附帶束縛</strong> → <span data-direction-effect="rush">你更不敢自主決定。</span></p><p><strong data-direction-choice="reflect">詢問退出規則，保留自願選擇</strong> → <span data-direction-effect="reflect">你減少外在壓迫；經文的離結不只指退出組織。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-2" data-s06-group="eight"><h4 data-direction-title>減聚</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.4" target="_blank" rel="noopener noreferrer">AN 8.53:3.4</a> · <code lang="pi" data-direction-quote>apacayāya saṁvattanti, no ācayāya;</code></p><p data-direction-scene>房裡已有多件用不到的修行用品，但新款即將上市。</p><p><strong data-direction-choice="rush">為了收藏身分再囤一批</strong> → <span data-direction-effect="rush">空間與管理負擔增加。</span></p><p><strong data-direction-choice="reflect">盤點用途，停止無需要的積聚</strong> → <span data-direction-effect="reflect">你減少不必要的累積；不代表生活必需品有錯。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-3" data-s06-group="eight"><h4 data-direction-title>少欲</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.5" target="_blank" rel="noopener noreferrer">AN 8.53:3.5</a> · <code lang="pi" data-direction-quote>appicchatāya saṁvattanti, no mahicchatāya;</code></p><p data-direction-scene>社區提供普通座位，但你可要求更豪華的安排。</p><p><strong data-direction-choice="rush">堅持每次都要獲得特殊待遇</strong> → <span data-direction-effect="rush">他人得一直滿足擴大的要求。</span></p><p><strong data-direction-choice="reflect">提出必要需求，接受合宜安排</strong> → <span data-direction-effect="reflect">需要仍獲照顧，減少不必要的要求。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-4" data-s06-group="eight"><h4 data-direction-title>知足</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.6" target="_blank" rel="noopener noreferrer">AN 8.53:3.6</a> · <code lang="pi" data-direction-quote>santuṭṭhiyā saṁvattanti, no asantuṭṭhiyā;</code></p><p data-direction-scene>你已有適用的用品，看到朋友買了更昂貴的版本。</p><p><strong data-direction-choice="rush">把他人的擁有當成自己不足</strong> → <span data-direction-effect="rush">比較與不滿在情境中擴大。</span></p><p><strong data-direction-choice="reflect">辨認足夠的條件，不追逐比較</strong> → <span data-direction-effect="reflect">你把足夠與攀比區分；知足不是不求改善。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-5" data-s06-group="eight"><h4 data-direction-title>遠離</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.7" target="_blank" rel="noopener noreferrer">AN 8.53:3.7</a> · <code lang="pi" data-direction-quote>pavivekāya saṁvattanti, no saṅgaṇikāya;</code></p><p data-direction-scene>群組持續爭論誰的老師比較高明，你原訂今晚安靜練習。</p><p><strong data-direction-choice="rush">留在群組回擊每一句</strong> → <span data-direction-effect="rush">時間與注意力被爭論占用。</span></p><p><strong data-direction-choice="reflect">暫離爭論，保留安靜實踐時間</strong> → <span data-direction-effect="reflect">你有安靜檢視身心的時間；並非拒絕必要的人際責任。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-6" data-s06-group="eight"><h4 data-direction-title>精進</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.8" target="_blank" rel="noopener noreferrer">AN 8.53:3.8</a> · <code lang="pi" data-direction-quote>vīriyārambhāya saṁvattanti, no kosajjāya;</code></p><p data-direction-scene>你收藏許多教學資料，但每次都說明天再練習。</p><p><strong data-direction-choice="rush">繼續收藏，延後所有實踐</strong> → <span data-direction-effect="rush">資料更多，實踐仍未開始。</span></p><p><strong data-direction-choice="reflect">設定合宜時段，持續練習並檢視</strong> → <span data-direction-effect="reflect">開始可持續的實踐；不以過勞當精進。</span></p></li><li class="r83-snapshot-card" data-s06-direction="eight-7" data-s06-group="eight"><h4 data-direction-title>易養</h4><p><a data-direction-source href="https://suttacentral.net/an8.53/pli/ms#3.9" target="_blank" rel="noopener noreferrer">AN 8.53:3.9</a> · <code lang="pi" data-direction-quote>subharatāya saṁvattanti, no dubbharatāyā’ti,</code></p><p data-direction-scene>志工準備足夠餐食與住宿，有人希望額外提供昂貴特殊用品。</p><p><strong data-direction-choice="rush">要求他人長期支應額外享受</strong> → <span data-direction-effect="rush">供養者的負擔在情境中增加。</span></p><p><strong data-direction-choice="reflect">說明真正需要，接受適當供養</strong> → <span data-direction-effect="reflect">減少不必要的要求；不否定醫療、照護與合理生活需求。</span></p></li></ol></details><details class="story-more"><summary>全部七項方向：AN 7.83 原句與七個情境</summary><p>AN 7.83:2.7：<q lang="pi">‘ime dhammā ekantanibbidāya virāgāya nirodhāya upasamāya abhiññāya sambodhāya nibbānāya saṁvattantī’ti;</q>。原研究第251行未完整列出厭離；abhiññāya 在此譯作直接知／證知，不僅是泛稱智慧。這七項是整體修行方向，不是由一個日常行為就能判定達成。</p><ol><li class="r83-snapshot-card" data-s06-direction="seven-0" data-s06-group="seven"><h4 data-direction-title>厭離</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>ekantanibbidāya</code></p><p data-direction-scene>你反覆依靠別人的稱讚獲得安心，一停止就焦躁。</p><p><strong data-direction-choice="rush">繼續追逐稱讚</strong> → <span data-direction-effect="rush">注意力反覆被稱讚牽引。</span></p><p><strong data-direction-choice="reflect">觀察依賴的無常與不滿足</strong> → <span data-direction-effect="reflect">開始看清追逐的限制；厭離不是厭惡自己或他人。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-1" data-s06-group="seven"><h4 data-direction-title>離貪</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>virāgāya</code></p><p data-direction-scene>你把每次好感受都視為必須留住的成果。</p><p><strong data-direction-choice="rush">要求感受永不改變</strong> → <span data-direction-effect="rush">抓取使你更害怕感受消失。</span></p><p><strong data-direction-choice="reflect">觀察變化，減少抓取</strong> → <span data-direction-effect="reflect">嘗試減少執取；不能由一次練習判定離貪已圓滿。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-2" data-s06-group="seven"><h4 data-direction-title>止息</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>nirodhāya</code></p><p data-direction-scene>一條不實傳聞使你反覆想報復，每次回想又加深憤怒。</p><p><strong data-direction-choice="rush">繼續餵養報復想法</strong> → <span data-direction-effect="rush">衝突可能延續。</span></p><p><strong data-direction-choice="reflect">停止轉傳，檢查促成反應的條件</strong> → <span data-direction-effect="reflect">你停止部分助長衝突的行動；不等於證達經中究竟止息。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-3" data-s06-group="seven"><h4 data-direction-title>寂靜</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>upasamāya</code></p><p data-direction-scene>有人公開批評你的看法，你正準備氣憤回覆。</p><p><strong data-direction-choice="rush">立刻回擊並擴大爭執</strong> → <span data-direction-effect="rush">衝突在情境中升高。</span></p><p><strong data-direction-choice="reflect">暫緩回覆，察看事實與情緒</strong> → <span data-direction-effect="reflect">有機會減少激動，仍需處理正當問題。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-4" data-s06-group="seven"><h4 data-direction-title>直接知／證知</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>abhiññāya</code></p><p data-direction-scene>你聽別人說某種體驗代表已得究竟智慧。</p><p><strong data-direction-choice="rush">將轉述當成自己已直接知道</strong> → <span data-direction-effect="rush">你把他人說法誤作自身知見。</span></p><p><strong data-direction-choice="reflect">分辨親自觀察、他人說法與未證實的解釋</strong> → <span data-direction-effect="reflect">你不冒稱已證知；本練習不證明神通或修證。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-5" data-s06-group="seven"><h4 data-direction-title>覺悟</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>sambodhāya</code></p><p data-direction-scene>你得到一張課程證書，有人說它能認證已經完全覺悟。</p><p><strong data-direction-choice="rush">把證書當覺悟證明</strong> → <span data-direction-effect="rush">證書被過度解讀成修證。</span></p><p><strong data-direction-choice="reflect">繼續考察教法、苦及止息的實踐</strong> → <span data-direction-effect="reflect">你區分學習紀錄與覺悟；不由網站授予果位。</span></p></li><li class="r83-snapshot-card" data-s06-direction="seven-6" data-s06-group="seven"><h4 data-direction-title>涅槃</h4><p><a data-direction-source href="https://suttacentral.net/an7.83/pli/ms#2.7" target="_blank" rel="noopener noreferrer">AN 7.83:2.7</a> · <code lang="pi" data-direction-quote>nibbānāya</code></p><p data-direction-scene>一次愉快的活動讓你放鬆，有人宣布這就等於究竟解脫。</p><p><strong data-direction-choice="rush">將短暫舒適等同涅槃</strong> → <span data-direction-effect="rush">你混淆一時感受與經中目標。</span></p><p><strong data-direction-choice="reflect">區分短暫安適與經文的究竟修行方向</strong> → <span data-direction-effect="reflect">你保留兩者差異；模擬和短期效果不能證明涅槃。</span></p></li></ol></details><p class="small">巴利原文：SuttaCentral Mahāsaṅgīti，2026-11-30 重新讀取 bilara-data 指定文本；<a href="./history-research.html#direction-tests">進階閱讀：版本、校勘與跨傳承限制</a>。漢譯獨立平行尚未完成查證。</p></div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>PTS AN 4.280–281 (AN 8.53 八項)、AN 4.143 (AN 7.83 七項) 與律藏小品 Cv X.5；漢譯平行目前誠實標記待核。</p>
      <a class="button secondary" href="./history-research.html#direction-tests">看 AN 8.53 與 AN 7.83 原典說明與待核揭露 →</a>
    </div>

    <nav class="station-nav" aria-label="第 6 關導覽"><p class="small">位置：第 06／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#rahula">← 上一站</a><a class="button" href="#truth">下一站：三個誠實抽屜 →</a></div></nav>
  </div></section>`,

  // S07: Epistemology Three Movable Drawers (All 5 grounds named cleanly! Reclassification + Simulated vs Verified disclosure)
  `<section id="truth" class="chapter theme-archive" data-station="7" tabindex="-1"><div class="container">
    <div class="kicker">第 07 關｜《商伽經》MN 95 · 分開信念、證據與尚未確認的事</div>
    <h2>一張說法卡，證據改變後會怎樣？</h2>
    <p class="story-lead">《中部・商伽經》MN 95 列了<strong>五種常見的認定基礎</strong>：信仰、偏好喜歡、口耳相傳、自己想出來的理由、仔細思量而接受的見解。經裡直言：這五種即使被認得很牢，依然「可能為真，也可能為假」！</p>

    <div class="story-narrative">
      <h3>先讀懂「保護真實（saccānurakkhaṇā）」三步態度</h3>
      <div class="story-subgrid">
        <div class="story-subbox">
          <h4>1. 五種會真也會假的基礎（補齊全部五項）</h4>
          <p>MN 95 明列：<strong>① 信仰（saddhā）、② 認可與偏好（ruci）、③ 口傳聽聞（anussava）、④ 推論思量理由（ākāraparivitakka）、⑤ 經反覆思慮接受之見解（diṭṭhinijjhānakkhanti）</strong>。甚至自己理性推想出來的道理都可能出錯——不能把「想得很通」誤當成絕對證明。</p>
        </div>
        <div class="story-subbox">
          <h4>2. 如何做到「守護真實」？</h4>
          <p>遇到還沒親證或沒公開證據的事，先老實說「這是我現在的信念／這目前還找不到證明」；等日後有新的公開研究或考古證據出現時，就能夠誠實地把卡片改放到合適的新抽屜，而不是死不認錯或亂罵他人。</p>
        </div>
      </div>

      <div class="table-wrap"><table data-report-table="T01" role="table"><caption>原報告第 1 章｜認識論與史學證據六層級判準（拒絕偽精確百分比，如假裝「80% 為真」或「95% 被竄改」）</caption><thead><tr><th>可信程度</th><th>判定依據（定性證據強弱，非投票或虛構分數）</th></tr></thead><tbody>
        <tr data-report-row="T01-R01"><th data-label="極高">極高</th><td data-label="依據">有可靠年代的考古遺跡、碑銘、實物及相互印證的證據（如阿育王石柱、可定年手稿）</td></tr>
        <tr data-report-row="T01-R02"><th data-label="高">高</th><td data-label="依據">不同語言、不同傳承的早期文獻相互印證（如巴利尼柯耶與漢譯阿含共義）</td></tr>
        <tr data-report-row="T01-R03"><th data-label="中">中</th><td data-label="依據">有歷史文獻與合理推論，但缺乏同時代直接證據（如佛滅後早年集體背誦記憶）</td></tr>
        <tr data-report-row="T01-R04"><th data-label="低">低</th><td data-label="依據">主要依賴數百年後的宗教傳記、宗派自述或單一傳承</td></tr>
        <tr data-report-row="T01-R05"><th data-label="極低">極低</th><td data-label="依據">缺乏獨立證據的神話、神蹟、秘密傳承與神聖身分主張</td></tr>
        <tr data-report-row="T01-R06"><th data-label="無法判定">無法判定</th><td data-label="依據">現有歷史研究方法無法證實或證偽（如超驗神通或心識輪迴宣稱）</td></tr>
      </tbody></table></div>

      <div class="table-wrap"><table data-report-table="T02" role="table"><caption>影響兩千五百年佛教傳承與文獻變化的十一項主要因素</caption><thead><tr><th>影響因素</th><th>可能造成的歷史結果</th></tr></thead><tbody>
        <tr data-report-row="T02-R01"><th data-label="1">長期口耳相傳</th><td data-label="結果">遺漏、記憶偏差、公式化編排與內容擴寫</td></tr>
        <tr data-report-row="T02-R02"><th data-label="2">語言與文字轉換</th><td data-label="結果">原始概念在轉譯或新語境中被重新解釋</td></tr>
        <tr data-report-row="T02-R03"><th data-label="3">宗派競爭</th><td data-label="結果">新增支持自身立場或批判對手的教義</td></tr>
        <tr data-report-row="T02-R04"><th data-label="4">政治權力介入</th><td data-label="結果">選擇性保存、禁止、統合或重編官修藏經</td></tr>
        <tr data-report-row="T02-R05"><th data-label="5">戰爭與宗教迫害</th><td data-label="結果">寺院、文獻與傳承人群體中斷消失（形成存世偏差）</td></tr>
        <tr data-report-row="T02-R06"><th data-label="6">經濟與生存需求</th><td data-label="結果">宗教儀式、祈福消災與喪葬超度服務增加</td></tr>
        <tr data-report-row="T02-R07"><th data-label="7">地方文化融合</th><td data-label="結果">吸收當地神祇、孝道習俗與社會價值觀</td></tr>
        <tr data-report-row="T02-R08"><th data-label="8">性別與社會階級</th><td data-label="結果">教義詮釋及受戒出家制度受到社會階級與性別規範影響</td></tr>
        <tr data-report-row="T02-R09"><th data-label="9">祖師權威與正統競爭</th><td data-label="結果">建構祖師世系、追溯神聖來源以確認制度正統</td></tr>
        <tr data-report-row="T02-R10"><th data-label="10">後世抄寫與編輯</th><td data-label="結果">註解混入正文、不同傳承版本互相合併擴寫</td></tr>
        <tr data-report-row="T02-R11"><th data-label="11">殖民與現代化</th><td data-label="結果">佛教在近代衝擊下被重新詮釋成哲學、心理科學或民族文化</td></tr>
      </tbody></table></div>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代知識分類實作（非三大終極世界真理；可拖放／點擊移動與拿出重分）</span>
      <span class="kicker">移動卡片抽屜台 · 已分類：<strong id="s07-sorted-count">0／4 已收妥</strong></span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="drawer-bank" id="s07-drawers">
              <div class="drawer-box is-active" id="s07-dr-belief">
                <strong>🧺 個人相信（還找不到公開檢驗支持）</strong>
                <p class="small" id="s07-dr-belief-txt">目前抽屜卡片：<span id="s07-list-belief">尚未放入</span></p>
              </div>
              <div class="drawer-box" id="s07-dr-supported">
                <strong>🏛️ 可查證支持（有公開實物、檔案或限制下的研究）</strong>
                <p class="small" id="s07-list-supported">尚未放入</p>
              </div>
              <div class="drawer-box" id="s07-dr-unknown">
                <strong>🕰️ 資料不足、現在未判定</strong>
                <p class="small" id="s07-list-unknown">尚未放入</p>
              </div>
            </div>
            <p id="s07-item-text" class="speech-bubble" draggable="true">卡片 1：「聽說某位師父具有神奇預知能力，能算準明天樂透獎號。」</p>
          </div>
        </div>
        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="換一張說法卡片">
            <button type="button" data-epitem="t1" aria-pressed="true">卡片 1：預知樂透</button>
            <button type="button" data-epitem="t2" aria-pressed="false">卡片 2：藍毘尼石柱</button>
            <button type="button" data-epitem="t3" aria-pressed="false">卡片 3：佛陀出生年日</button>
            <button type="button" data-epitem="t4" aria-pressed="false">卡片 4：研究信封（模擬）</button>
          </div>
          <div class="controls js-only" role="group" aria-label="放入哪個抽屜">
            <button type="button" data-epcat="belief" aria-pressed="false">放入「目前只有個人相信」</button>
            <button type="button" data-epcat="supported" aria-pressed="false">放入「目前有可查證的支持」</button>
            <button type="button" data-epcat="unknown" aria-pressed="false">放入「資料不足未判定」</button>
            <button type="button" id="s07-sim-evidence" hidden>打開新研究信封（教學模擬）</button>
            <button type="button" id="s07-reset">全部拿出重分類</button>
          </div>
          <p id="s07-result" class="result" role="status" aria-live="polite">選一張說法卡，拖到抽屜，或直接點抽屜。第四張卡還有一封新研究：證據變了，你會把它搬去哪？（純教學模擬）</p>
        </div>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>巴利《中部》MN 95 (Cankīsutta, PTS MN 2.164–177) 對五種依據及守護真實（saccānurakkhaṇā）之說明；漢譯平行誠實標待核。</p>
      <a class="button secondary" href="./history-research.html#truth-epistemology">看 MN 95 原典五依據與認識論說明 →</a>
    </div>

    <nav class="station-nav" aria-label="第 7 關導覽"><p class="small">位置：第 07／22 站 · 第一區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#direction">← 上一站</a><a class="button" href="#evidence">進入第二區：真實古物大探索 →</a></div></nav>
  </div></section>`
];
