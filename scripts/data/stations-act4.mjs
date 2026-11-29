// Act 4 (Stations 19–22): Japan Institution Blueprint, Event-Driven Women Relay, Synchronized Taiwan Photo Strip & Final Detective Workbench
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const ACT4_STATIONS = [
  // S19: Japan Institutional Transformation Blueprint (live 4-dimension blueprint panel + Kyoto photo)
  `<section id="japan" class="chapter theme-documentary" data-station="19" tabindex="-1"><div class="container">
    <div class="kicker">第 19 關 · 為什麼在日本看得到和尚結婚生小孩？</div>
    <h2>日本寺院制度變遷對照圖</h2>
    <p class="story-lead">觀光客常疑惑日本寺院為什麼能成家世襲？其實這不是某一晚突然改壞古制，而是經歷中世紀宗教思想、江戶戶籍管制到 1872 年明治解除國家刑罰的長期制度演變——至今日本各宗派之間做法依然不同！</p>

    <div class="play">
      <span class="kicker">寺院制度藍圖切換器 · 選擇三個時期，看清寺院的四項社會規則怎麼變</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:10px">
            <div class="basin-hud" style="padding:0">
              <div class="basin-vessel" style="padding:6px">
                <img src="assets/history/evidence/extra-kyoto-shinran.jpg" width="960" height="1280" loading="lazy" alt="日本京都六角堂頂法寺木造親鸞堂屋簷上的鬼瓦與「六」字紋飾實景照片" style="width:100%;max-height:240px;object-fit:cover;border-radius:8px;display:block">
                <p class="small" style="margin:6px 0 0">京都六角堂親鸞堂屋瓦實景（後代重修實照）</p>
              </div>
              <div class="drawer-bank" style="margin:0;grid-template-columns:1fr">
                <div class="drawer-box is-active"><strong>🏛️ 住持生活與寺院繼承</strong><p class="small" id="s19-bp-life">早期印度理想：離開原生家庭獨身清修，廟宇財產不傳子孫。</p></div>
                <div class="drawer-box"><strong>📜 國家法律與戶籍控制</strong><p class="small" id="s19-bp-law">與王權保持一定距離，僧團內部依律藏自治。</p></div>
              </div>
            </div>
          </div>
        </div>
        <div class="play-split-side">
          <p class="actor-badge" id="s19-era-badge">⏳ 時代一｜兩千多年前古印度</p>
          <h4 id="s19-era-title" style="margin:4px 0">離開家庭生活、靠大家一起守規矩</h4>
          <div class="tab-row js-only" role="group" aria-label="切換三個日本制度時代">
            <button type="button" data-jpera="india" aria-pressed="true">1. 早年印度出家生活</button>
            <button type="button" data-jpera="medieval" aria-pressed="false">2. 13世紀親鸞與江戶戶籍</button>
            <button type="button" data-jpera="meiji" aria-pressed="false">3. 1872年明治撤除刑罰</button>
          </div>
          <p id="s19-out" class="result" role="status" aria-live="polite">古印度出家人的理想是離開自己原本的家、不結婚、不靠血緣把廟傳給親生兒子，跟國王保持一點獨立距離。</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>兩點關鍵釐清：既非「強迫結婚」，也不是所有日本和尚都相同</h3>
      <p><strong>1872 年太政官佈告</strong>是取消政府過去針對僧侶食肉帶妻施加的國家刑事處分——它並沒有強迫全部僧人都要結婚！親鸞（13 世紀）早已開先例，但直到今天日本仍有守持獨身修行的寺院與尼眾團體，不可一概而論。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段日本史研究從哪裡來？</strong>取材自 Richard M. Jaffe (2001) 對明治國家法規與寺院社會史研究及 1872 佈告史料。</p>
      <a class="button secondary" href="./history-research.html#japan-institutions">看日本與古印度對照詳情與書目 →</a>
    </div>

    <nav class="station-nav" aria-label="第 19 關導覽"><p class="small">目前第 19／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#politics">← 上一關</a><a class="button" href="#women">下一關：女性出家的跨國接力 →</a></div></nav>
  </div></section>`,

  // S20: Cross-Regional Women Ordination Relay Map (dynamic route highlight + balanced two-view Vinaya scale)
  `<section id="women" class="chapter theme-atlas" data-station="20" tabindex="-1"><div class="container">
    <div class="kicker">第 20 關 · 為什麼有的國家有比丘尼，有的地方曾斷過又再接回來？</div>
    <h2>跨越海洋與高山的接力棒</h2>
    <p class="story-lead">早年經典明明記載過許多女性出家修行的故事，後來印度與斯里蘭卡比丘尼大戒失傳，東亞漢地卻早在五世紀靠斯里蘭卡法師渡海赴南京傳下女眾戒脈！點接力地圖與兩派觀點看看這場跨千年歷史。</p>

    <div class="play">
      <span class="kicker">跨亞洲女性傳承地圖（Natural Earth 地理底圖）· 依所選事件顯示該時期具史料基礎的路線與節點</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage">
            <svg viewBox="0 0 800 380" role="img" aria-labelledby="s20-map-t s20-map-d">
              <title id="s20-map-t">亞洲女眾受戒傳承接力真實地圖</title>
              <desc id="s20-map-d">Natural Earth 亞洲海岸上按事件顯示古印度早期記載、429/433 斯里蘭卡赴南京、1996-98 當代菩提伽耶復戒與 2022/2025 不丹大型授戒。</desc>
              <rect class="atlas-sea" width="800" height="380" rx="12"/>
              <g transform="translate(0,-65)">
                <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
              </g>
              <path id="s20-arc-nanjing" d="M${p.anuradhapura[0]} ${p.anuradhapura[1]-65} Q390 310 ${p.nanjing[0]} ${p.nanjing[1]-65}" fill="none" stroke="#18594b" stroke-width="3.5" stroke-dasharray="7 5" opacity="0.25"/>
              <path id="s20-arc-revival" d="M${p.nanjing[0]} ${p.nanjing[1]-65} Q390 140 ${p.magadha[0]} ${p.magadha[1]-65}" fill="none" stroke="#b36500" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.2"/>
              <circle id="s20-baton" cx="${p.lumbini[0]}" cy="${p.lumbini[1]-65}" r="11" fill="#d97706" stroke="#fffdf7" stroke-width="3"/>
              <g font-size="11.5" font-weight="750" fill="#243330">
                <text x="${p.lumbini[0]-10}" y="${p.lumbini[1]-78}" text-anchor="end">古印度早期女眾記載</text>
                <text x="${p.anuradhapura[0]+10}" y="${p.anuradhapura[1]-60}">斯里蘭卡（429/433渡海起點）</text>
                <text x="${p.nanjing[0]+10}" y="${p.nanjing[1]-62}">南京（東亞保存至現代）</text>
                <text x="${p.magadha[0]+10}" y="${p.magadha[1]-52}">菩提伽耶（1998復戒）</text>
                <text x="${p.bhutan[0]+10}" y="${p.bhutan[1]-62}">不丹（2022・2025授戒）</text>
              </g>
            </svg>
          </div>
          <p id="s20-relay-out" class="result" role="status" aria-live="polite">【早年記載與各派規矩】最早的經典記載女性出家一樣能修成大成就；要求尼眾從屬男眾的「八敬法」，研究各派古律的學者發現不同派別寫法歧異，可能保留了後來逐漸增編的歷史痕跡。</p>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換接力站點">
            <button type="button" data-wrelay="early" aria-pressed="true">1. 早年印度與各派異文</button>
            <button type="button" data-wrelay="nanjing" aria-pressed="false">2. 429／433年 斯里蘭卡→南京</button>
            <button type="button" data-wrelay="revival96" aria-pressed="false">3. 1996–98 當代跨派復戒</button>
            <button type="button" data-wrelay="bhutan" aria-pressed="false">4. 2022／2025 不丹大型授戒</button>
          </div>

          <h4 style="margin-top:14px">目前各宗派對「斷後重接」有兩種律學理由，本館不作單方裁判：</h4>
          <div class="tab-row js-only" role="group" aria-label="比較雙方律學觀點">
            <button type="button" data-wview="open" aria-pressed="true">支持跨國跨派協力恢復的一方</button>
            <button type="button" data-wview="conserv" aria-pressed="false">強調依本派舊律條嚴守的一方</button>
          </div>
          <p id="s20-view-out" class="note" role="status" aria-live="polite">支持跨派別協力恢復的法師與學者指出：古戒本裡也曾記錄在特殊情況下彈性處理的方法，而且現存東亞法脈當年就是靠斯里蘭卡幫忙跨海接起來的！</p>
        </div>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段女性受戒歷史研究從哪裡來？</strong>參照 AN 8.51、《比丘尼傳》T2063、Anālayo 律典比較論文及 2025 不丹尼眾基金會正式紀錄（265 人，來自 14 國；部分媒體寫近 270 人）。</p>
      <a class="button secondary" href="./history-research.html#bhikkhuni-history">看各律藏異文、2025不丹人數與研究限制 →</a>
    </div>

    <nav class="station-nav" aria-label="第 20 關導覽"><p class="small">目前第 20／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#japan">← 上一關</a><a class="button" href="#modern">下一關：臺灣百年現場與現代佛教 →</a></div></nav>
  </div></section>`,

  // S21: Modern Buddhism Myths & Synchronized Interactive Taiwan Photo Album
  `<section id="modern" class="chapter theme-documentary" data-station="21" tabindex="-1"><div class="container">
    <div class="kicker">第 21 關 · 走進現代都市與我們身邊的臺灣</div>
    <h2>你以為的佛教，其實只有一百年？</h2>
    <p class="story-lead">很多人說「佛教其實是減壓心理學、不談鬼神」，那是近百多年受西方科學思潮衝擊而重構出來的樣子！點開下方四時期按鈕，同步鎖定對應真實老照片，一眼看穿百年臺灣與現代正念的真相！</p>

    <div class="play">
      <div class="play-split">
        <div class="play-split-main">
          <span class="kicker">互動實驗一｜現代常見迷思解碼器</span>
          <div class="tab-row js-only" role="group" aria-label="檢驗四句現代常見說法">
            <button type="button" data-modclaim="phil" aria-pressed="true">1.「只是哲學，不算宗教」</button>
            <button type="button" data-modclaim="science" aria-pressed="false">2.「全部早年教義等於現代科學」</button>
            <button type="button" data-modclaim="mindfulness" aria-pressed="false">3.「學正念呼吸＝零風險醫療」</button>
            <button type="button" data-modclaim="charity" aria-pressed="false">4.「辦醫院救災自古都一樣」</button>
          </div>
          <p id="s21-mod-out" class="result" role="status" aria-live="polite">把佛教講成純哲學或心理學，其實是近一百多年亞洲改革者面對西方科學跟殖民衝擊時，重新找出來的介紹方式——早年古書裡照樣有寫到諸天鬼神跟脫離生死的宗教追求。</p>
        </div>

        <div class="play-split-side">
          <span class="kicker">互動實驗二｜切換臺灣四時期（同步高亮相應真實照片）</span>
          <div class="tab-row js-only" role="group" aria-label="切換臺灣百年四時期">
            <button type="button" data-twera="qing" aria-pressed="true">1. 清末傳統（龍山寺）</button>
            <button type="button" data-twera="jp" aria-pressed="false">2. 日本時代（西本願寺）</button>
            <button type="button" data-twera="postwar" aria-pressed="false">3. 戰後人間（佛光山實景）</button>
            <button type="button" data-twera="modern" aria-pressed="false">4. 當代慈善（慈濟醫院）</button>
          </div>
          <p id="s21-tw-out" class="result" role="status" aria-live="polite">【清代到近代早期】觀音菩薩、祖先祭祀與地方信仰常同在一座廟裡（下方已標亮約 1895–1922 艋舺龍山寺老照片！）。</p>
        </div>
      </div>
    </div>

    <div class="grid" id="s21-photo-grid">
      <article class="card-box drawer-box is-active" data-twphoto="qing">
        <span class="tag">百年歷史老照片｜清代到近代早期</span>
        <h4>艋舺龍山寺前水池（攝於約 1895–1922）</h4>
        <img src="assets/history/evidence/img09-longshan-1900s.jpg" width="960" height="730" loading="lazy" alt="約百年前臺北艋舺龍山寺與前方水池小舟老照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">見證清代以降觀音信仰與民間地方祭祀同場並存之現場。</p>
      </article>
      <article class="card-box drawer-box" data-twphoto="jp">
        <span class="tag">日治時期老照片｜約 1932 年</span>
        <h4>臺北西本願寺臺灣別院（攝於約 1932）</h4>
        <img src="assets/history/evidence/img10-honganji-1932.jpg" width="960" height="657" loading="lazy" alt="約1932年日治時期臺北西本願寺臺灣別院歷史照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">見證日治時期日本淨土真宗建築、制度與南瀛佛教會等現代佛學組織進入臺灣。</p>
      </article>
      <article class="card-box drawer-box" data-twphoto="postwar">
        <span class="tag">當代園區實景｜說明：該組織創立於 1967 年</span>
        <h4>高雄佛光山園區當代實景</h4>
        <img src="assets/history/evidence/img11-foguangshan.jpg" width="960" height="640" loading="lazy" alt="高雄佛光山園區當代建築風景照" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">反映戰後臺灣人間佛教走向教育與現代機構化發展的當代樣貌（非 1945 年代戰後初期照片）。</p>
      </article>
      <article class="card-box drawer-box" data-twphoto="modern">
        <span class="tag">當代公共醫療建築照｜2011 年</span>
        <h4>臺北慈濟醫院外觀（攝於 2011）</h4>
        <img src="assets/history/evidence/img12-tzuchi-hospital.jpg" width="960" height="720" loading="lazy" alt="臺北慈濟醫院現代大樓外觀照（無個人臉孔特寫）" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">呈現當代臺灣佛教投入醫療與慈善服務的公共空間實景（特別採建築外觀保護行人隱私）。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段近現代與臺灣史從哪裡來？</strong>參見 McMahan (2008)、PMC11300403 禪修安全限制與 Jones / Lin 臺灣佛教史研究。</p>
      <a class="button secondary" href="./history-research.html#buddhist-modernism">看現代正念研究限制與臺灣四期文獻 →</a>
    </div>

    <nav class="station-nav" aria-label="第 21 關導覽"><p class="small">目前第 21／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#women">← 上一關</a><a class="button" href="#lab">最後一關：歷史偵探結案工具台 →</a></div></nav>
  </div></section>`,

  // S22: Final Detective Workbench + License Card + 5-Layer Model + 6 Cautions
  `<section id="lab" class="chapter theme-archive" data-station="22" tabindex="-1"><div class="container">
    <div class="kicker">第 22 關 · 把整座故事館的工具帶回家</div>
    <h2>下一次有人說「這是佛陀講的」……</h2>
    <p class="story-lead">逛完兩千五百年的線索，我們不需要全部相信、也不用一竿子打翻說全都假的！自己拿一句網路常看到的說法在這張七步工作台試查一遍——不打成績、不上傳資料，純粹是讓你隨時帶走的工具。</p>

    <div class="license-card js-only" id="s22-license-card">
      <div class="license-head">
        <div>
          <span class="kicker">你的《看見更多》歷史探索紀念卡</span>
          <h3 id="s22-persona-title">史料小偵探 × 證據查證派</h3>
          <p id="s22-persona-sub" class="small">已造訪 1／22 關 · 本頁只記錄實際逛過的關卡與線索，絕不換算能力分數或修行高低。</p>
        </div>
        <span class="badge" id="s22-clue-badge">已找到 0 條線索</span>
      </div>

      <div class="summary-stats-row" aria-label="本次真實探索紀錄">
        <div class="stat-pill-box"><strong>已造訪關卡</strong><span id="s22-visited-stat">1／22 關</span></div>
        <div class="stat-pill-box"><strong>完成互動操作</strong><span id="s22-interacted-stat">0 項</span></div>
        <div class="stat-pill-box"><strong>實際發現線索</strong><span id="s22-clues-stat">0 條</span></div>
      </div>

      <div class="discovered-clues-wrap">
        <h4>🔎 你這次實際帶回來的線索</h4>
        <div id="s22-clue-chips" class="clue-chip-list"></div>
      </div>

      <div class="ticket-section">
        <h4>📝 值得再次閱讀的內容（只顯示在你自己的畫面上）</h4>
        <div class="ticket-list" id="s22-tickets" aria-live="polite"></div>
      </div>

      <div class="next-recommend-box">
        <h4>🧭 下一步推薦閱讀與邀請朋友</h4>
        <p class="small">想讀原典出處嗎？推薦接著看 <a href="./history-research.html#kalama-context">《伽藍經》雙版本原典與考證</a> 或 <a href="./history-research.html#ashoka-inscriptions">阿育王石柱拓片檔案</a>，也可以回 <a href="#menu">全館 22 關地圖</a> 補逛還沒玩到的現場。</p>
        <div class="qr-share-row">
          <div class="qr-box">
            <canvas id="s22-qr-inline" width="132" height="132" aria-label="前往《看見更多》故事館正式網頁的 QR Code"></canvas>
            <small>掃描開啟故事館正式網頁</small>
          </div>
          <div class="share-controls-col">
            <label class="privacy-toggle"><input type="checkbox" id="share-include-notes"> <span>在分享圖卡附上一句反思備忘（預設不包含個人答錯紀錄）</span></label>
            <div class="controls">
              <button type="button" class="button" id="download-license-png">產生探索紀念圖卡預覽</button>
              <a class="button secondary" id="save-license-file" download="naked-dhamma-explorer-card.png" href="#lab" hidden>儲存 PNG 圖片</a>
              <button type="button" class="button secondary" id="native-share-btn">邀請朋友一起玩</button>
            </div>
            <p id="license-status" class="small" role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>

      <canvas id="license-canvas" width="900" height="1140" hidden></canvas>
      <img id="license-preview" width="900" height="1140" class="license-preview-img" hidden alt="你的《看見更多》歷史探索紀念圖卡預覽圖">
    </div>

    <div class="play" id="workbench">
      <span class="kicker">偵探工作台 · 選題目再勾選檢查，最後可複製純文字筆記（只留在你這台電腦）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="checks" aria-label="七步檢查清單">
            <label><input type="checkbox" class="audit-check"><span><strong>1. 先問：最早是誰、在哪時代講的？</strong>（<a href="#four">第 01 關</a>）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>2. 講得出哪部經嗎？</strong>（注意：網站找得到全文 ≠ 已經證明時代！）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>3. 不同國家與語言版本寫一樣嗎？</strong>（<a href="#drum">第 02 關</a>、<a href="#branches">第 11 關</a>）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>4. 找不找得到真正古老的石頭刻字或樹皮古卷？</strong>（<a href="#evidence">第 08 關</a>）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>5. 有沒有人提出不一樣的考證跟疑問？</strong>（<a href="#texts">第 14 關</a>）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>6. 分清三件事：歷史檔案、哲學推理、宗教信仰。</strong>（<a href="#truth">第 07 關</a>、<a href="#tibet">第 17 關</a>）</span></label>
            <label><input type="checkbox" class="audit-check"><span><strong>7. 最後想：會不會叫人更貪氣、或逼人掏錢別問問題？查不到就說「還不知道」。</strong></span></label>
          </div>
        </div>
        <div class="play-split-side">
          <label class="js-only" for="audit-case"><b>挑一句你想試查的話：</b>
            <select id="audit-case">
              <option value="">— 想一句網路常聽到的說法，或點選下方範例 —</option>
              <option value="拈花微笑是否有早期文獻？">1. 「聽說靈山拈花微笑是佛陀當場發生的事？」</option>
              <option value="《伽藍經》是否叫人只相信自己？">2. 「網路說《伽藍經》就是只要自己喜歡就好？」</option>
              <option value="「佛陀說過」的網路語錄圖卡">3. 「朋友傳了一張『佛陀曾說…』的心靈圖卡！」</option>
            </select>
          </label>
          <div class="controls js-only">
            <button type="button" id="load-case">載入提示線索</button>
            <button type="button" id="copy-notes">複製純文字查證筆記</button>
            <button type="button" id="reset-audit">清空重選</button>
          </div>
          <p id="case-status" class="note" role="status" aria-live="polite">選好題目或自由勾選左側七個確認步驟！</p>
          <p id="audit-status" class="result" role="status" aria-live="polite">目前進度：0／7（只是筆記進度，不是考試分數喔！）</p>
          <p id="copy-status" class="small" role="status" aria-live="polite"></p>
          <textarea id="notes-output" rows="7" hidden readonly aria-label="純文字查證筆記欄"></textarea>
        </div>
      </div>
    </div>

    <div class="play">
      <span class="kicker">像剝千層派一樣看懂今天的佛教（順序只是時間早晚，不是誰高誰低、也不是比例）</span>
      <h3>切換每一層，看兩千五百年怎麼一層層疊起來</h3>
      <details class="layer-item" open>
        <summary>第一層｜歷史上的佛陀教導（約兩千五百年前）</summary>
        <p>從考古旁證和各地都有的古書核心，整理出的早期減苦思考與品行提醒；當年沒有錄音，只能抓出大方向。</p>
      </details>
      <details class="layer-item">
        <summary>第二層｜早年出家團體合誦傳遞跟早期寫本（前4～1世紀起）</summary>
        <p>大家一起對詞背經留下骨架，並在各地分流與早期寫本流傳中慢慢出現詞句差異。</p>
      </details>
      <details class="layer-item">
        <summary>第三層｜哲學整理、大乘與密教出現（西元前後起數百年）</summary>
        <p>把早年想法寫成有系統的哲學論書，同時在印度大寺裡長出大乘經典和後來的密續系統（並非惡意捏造）。</p>
      </details>
      <details class="layer-item">
        <summary>第四層｜各地國王、文化跟戰火塑造的模樣（漢地・西藏・日本・東南亞）</summary>
        <p>中國朝廷印大藏經、全面吃素、日本後來取消僧侶婚禁處罰、斯里蘭卡從泰國請僧人重新接續戒脈……歷史實實在在改變過樣貌。</p>
      </details>
      <details class="layer-item">
        <summary>第五層｜近一百年走進現代科學、減壓與臺灣社區</summary>
        <p>正念課程、人間佛教寺院和醫院志工，讓古老傳統用現代人聽得懂的方式繼續走進生活。</p>
      </details>
    </div>

    <div class="note">
      <h3>遇到哪六種話時，值得多停一秒再相信？</h3>
      <ol>
        <li>「全世界只有我們這一派是真的，其他派全部是錯的。」</li>
        <li>「這位老師一定有神通，所以他的話不准懷疑。」</li>
        <li>「這本書雖然一千多年後才出現，但一定是佛陀當年秘密講的。」</li>
        <li>「只要一直捐錢、繳費參加法會，就能保證消災或買到好下輩子。」</li>
        <li>「因為我宗教身分特別，所以不用理會一般做人道德或國家法律。」</li>
        <li>「問歷史來源或翻出不同證據來看就是沒信心、有罪過。」</li>
      </ol>
      <p class="small">提醒：遇到這些說法不一定代表對方一定是壞人；但只要牽涉叫你掏錢、放棄思考或只聽他一個人時，多花幾倍工夫查清楚是應該的。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>想看本站全部 42 組原始典籍書目、研究命題、證據強度與誠實限制？</strong>全部整理在專業研究與書目詳頁。</p>
      <a class="button secondary" href="./history-research.html">打開完整專業研究頁 →</a>
    </div>

    <nav class="station-nav" aria-label="終點站導覽"><p class="small">全部 22 關探索完成！</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館四幕地圖</a><a class="button secondary" href="#modern">← 上一關</a><a class="button secondary" href="./history-research.html">看完整專業研究頁</a><a class="button" href="#library">往下看 42 組古書與研究來源庫 ↓</a></div></nav>
  </div></section>`
];
