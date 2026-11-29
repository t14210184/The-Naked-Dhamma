// Act 3 (Stations 13–18): Interactive SVG Thought Tree, 4-Step Scripture Forensics, China Courtyard Hotspots, Wood Bookcase & Dual-Facet Tibet Splitter
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const ACT3_STATIONS = [
  // S13: Genuine Interactive SVG Thought Tree + Doctrinal Precision (No oversimplification of Śūnyatā!)
  `<section id="mahayana" class="chapter theme-atlas" data-station="13" tabindex="-1"><div class="container">
    <div class="kicker">第 13 關 · 大乘經典是從哪裡長出來的？</div>
    <h2>一棵不斷分叉與交會的思想大樹</h2>
    <p class="story-lead">大乘佛教到底是「在家人造反創的新宗教」，還是寺院出家人把早年種子慢慢澆水養大的多條河流？點選下面樹冠上的九個思想花朵，親自對比它的早年線索與後來展開的年代（虛線代表多脈交織，不等於單一線性家譜）！</p>

    <div class="play">
      <span class="kicker">互動思想樹圖解 · 直接點擊樹枝花朵或時期按鈕，檢查觀念演變與原始研究入口</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage tree-stage" style="padding:10px">
            <svg id="s13-tree-svg" viewBox="0 0 680 390" role="img" aria-labelledby="s13-tree-t s13-tree-d">
              <title id="s13-tree-t">大乘思想與早期佛法分枝關聯互動圖（非單線進化樹）</title>
              <desc id="s13-tree-d">呈現底部早年共同種子經虛線多條河道連結至九個大乘哲學與信仰節點，可點擊檢視各時期文獻來源。</desc>
              <rect width="680" height="390" rx="12" fill="var(--bg)"/>
              <!-- Soil & Early Roots -->
              <path d="M20 330 Q340 310 660 330 L660 385 L20 385 Z" fill="#dfd1b4" opacity="0.5"/>
              <rect x="130" y="328" width="420" height="44" rx="10" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
              <text x="340" y="348" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accent)">🌱 早年各派共有根基與出家實修傳統（約前5–前1世紀起）</text>
              <text x="340" y="365" text-anchor="middle" font-size="11.5" fill="var(--muted)">慈悲四無量・無常(變化)・無我(無主宰靈魂)・緣起(相依而生)</text>

              <!-- Braided Uncertain Stream Dashed Connections -->
              <g stroke="var(--line)" stroke-width="2.5" stroke-dasharray="6 5" fill="none" opacity="0.65">
                <path d="M260 328 Q160 260 110 215"/><path d="M300 328 Q240 245 220 145"/><path d="M340 328 Q340 220 340 120"/>
                <path d="M380 328 Q440 245 460 145"/><path d="M420 328 Q520 260 565 215"/><path d="M220 145 Q150 95 140 65"/>
                <path d="M340 120 Q340 75 340 52"/><path d="M460 145 Q510 95 535 65"/><path d="M565 215 Q600 150 610 125"/>
              </g>

              <!-- 9 Interactive Clickable Tree Nodes -->
              <g class="tree-node" data-mahac="compassion" tabindex="0"><rect x="36" y="190" width="145" height="42" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><text x="108" y="216" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">1. 慈悲（全期）</text></g>
              <g class="tree-node" data-mahac="bodhisattva" tabindex="0"><rect x="148" y="122" width="145" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="220" y="148" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">2. 菩薩發願</text></g>
              <g class="tree-node" data-mahac="sunyata" tabindex="0"><rect x="268" y="96" width="148" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="342" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">3. 空性（諸法無自性）</text></g>
              <g class="tree-node" data-mahac="paramita" tabindex="0"><rect x="388" y="122" width="145" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="460" y="148" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">4. 六度套餐</text></g>
              <g class="tree-node" data-mahac="fields" tabindex="0"><rect x="492" y="190" width="150" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="567" y="216" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">5. 十方佛土</text></g>
              <g class="tree-node" data-mahac="amitabha" tabindex="0"><rect x="64" y="42" width="150" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="139" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">6. 阿彌陀淨土</text></g>
              <g class="tree-node" data-mahac="tathagata" tabindex="0"><rect x="266" y="28" width="150" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="341" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">7. 如來藏／佛性</text></g>
              <g class="tree-node" data-mahac="yogacara" tabindex="0"><rect x="462" y="42" width="152" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="538" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">8. 唯識哲學(4–5c)</text></g>
              <g class="tree-node" data-mahac="trikaya" tabindex="0"><rect x="528" y="102" width="136" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="596" y="127" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">9. 三身論</text></g>
            </svg>
          </div>
          <div class="drawer-bank" style="margin:6px 0 0">
            <div class="drawer-box is-active" id="s13-seed-box"><strong>🌱 早期跨派線索</strong><p class="small" id="s13-seed-txt">早在各派都有的古經裡，就能看到對一切眾生溫柔、離苦的心。</p></div>
            <div class="drawer-box" id="s13-bloom-box"><strong>🌿 時期與實物依據範圍</strong><p class="small" id="s13-bloom-txt">西元前後，在寺院裡寫作抄經的出家人把想法越發展越豐富（虛線＝很多條流派交錯，不等於一條直線證明）。</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="點選九個思想主題">
            <button type="button" data-mahac="compassion" aria-pressed="true">1. 慈悲</button>
            <button type="button" data-mahac="bodhisattva" aria-pressed="false">2. 菩薩</button>
            <button type="button" data-mahac="sunyata" aria-pressed="false">3. 空性（嚴格區分無常／無我）</button>
            <button type="button" data-mahac="paramita" aria-pressed="false">4. 六波羅蜜</button>
            <button type="button" data-mahac="fields" aria-pressed="false">5. 十方佛世界</button>
            <button type="button" data-mahac="amitabha" aria-pressed="false">6. 阿彌陀淨土</button>
            <button type="button" data-mahac="tathagata" aria-pressed="false">7. 佛性／如來藏</button>
            <button type="button" data-mahac="yogacara" aria-pressed="false">8. 唯識哲學</button>
            <button type="button" data-mahac="trikaya" aria-pressed="false">9. 佛的三身論</button>
          </div>
          <p id="s13-concept-out" class="speech-bubble">「對大家友善不害人（慈悲）」：這顆種子最早在跨傳承古書裡就已經有了！</p>
          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="用哪一種角度問這是不是佛說">
            <button type="button" data-bvacana="hist" aria-pressed="true">問法一：歷史上當場親口說的嗎？</button>
            <button type="button" data-bvacana="trad" aria-pressed="false">問法二：信徒傳統裡認同的精神嗎？</button>
          </div>
          <p id="s13-bvacana-out" class="result" role="status" aria-live="polite">【歷史學問法】問的是公元前五世紀喬達摩有沒有親口說過這些成套理論。照手邊看得到的考古與寫本證據，成熟理論大多數百年後才逐漸寫定。</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>重要哲學釐清：「空性」不是「一切都在變」那麼簡單！</h3>
      <p>早期經典講過三個相關但不同的概念：<strong>無常</strong>（一切隨時間變化）、<strong>無我</strong>（找不到固定不變的永恆靈魂）和<strong>緣起</strong>（依靠各種條件相連才產生）；後來大乘特別是中觀派深入展開的<strong>空性（śūnyatā）</strong>，講的是「一切現象沒有獨立自存的實體自性」，而唯識派、如來藏系統和早期上座部（常講「空於我與我所」）之間也有細緻不同的哲學講法，不可全混為同一句話。另外，碳十四測年約西元 75 年的大犍陀羅《八千頌般若》殘片與寺院研究（Drewes、Harrison）顯示，早期大乘寫本出於印度文化圈出家修行群體，並非「在家人反抗出家人」或「中國人憑空杜撰」。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段發現從哪裡來？</strong>取材自 Split 藏本碳十四測年（Falk &amp; Karashima 2012）及 Paul Harrison / David Drewes 大乘交織河道研究。</p>
      <a class="button secondary" href="./history-research.html#mahayana-origins">看寫本測年範圍與學者論文 →</a>
    </div>

    <nav class="station-nav" aria-label="第 13 關導覽"><p class="small">目前第 13／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#south">← 上一關</a><a class="button" href="#texts">下一關：古經身分鑑定所 →</a></div></nav>
  </div></section>`,

  // S14: Four-Step Ancient Scripture Forensic Workbench (All 16 texts) + Heart Sutra Side-by-Side
  `<section id="texts" class="chapter theme-archive" data-station="14" tabindex="-1"><div class="container">
    <div class="kicker">第 14 關 · 照正規歷史偵探流程查證一部經！</div>
    <h2>古經身分證調查桌（16 部文獻四步驟鑑定）</h2>
    <p class="story-lead">挑好一部古書後，按照歷史學者真的做法依序走過四關：調出最早可考版本檔案 → 比較實際文字異文 → 並看正反兩方證據 → 最後蓋上附帶研究限制的暫時判斷！</p>

    <div class="play">
      <span class="kicker">偵探檔案調查台 · 先選經典，再照步驟 1 到 4 一一打開調查資料</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="stage-top-bar" style="border-radius:8px;margin-bottom:8px">
              <span class="badge ok" id="s14-step-badge">調查進度：步驟 1／4（調閱版本・年代・語言・經錄）</span>
              <span class="badge" id="s14-img-label">現代教學檔案表單（非實物古抄本影像）</span>
            </div>
            <div class="forensic-steps js-only" role="group" aria-label="古籍調查四步驟">
              <button type="button" class="forensic-step" data-fstep="0" aria-pressed="true">1. 最早版本與經錄</button>
              <button type="button" class="forensic-step" data-fstep="1" aria-pressed="false">2. 實際文字與異文</button>
              <button type="button" class="forensic-step" data-fstep="2" aria-pressed="false">3. 支持 vs 相異證據</button>
              <button type="button" class="forensic-step" data-fstep="3" aria-pressed="false">4. 具限制的暫時判斷</button>
            </div>
            <div id="s14-desk-out" class="result" role="status" aria-live="polite"></div>
          </div>
        </div>

        <div class="play-split-side">
          <label class="js-only" for="s14-text-select"><b>挑選要調查的經典或論書（共 16 部完整建立四步驟檔案）：</b></label>
          <select class="js-only" id="s14-text-select">
            <option value="nikaya">1. 巴利文四部早期大經集</option>
            <option value="agama">2. 中國保存的四阿含經</option>
            <option value="dhp">3. 法句經（古偈頌集）</option>
            <option value="snp">4. 經集（Suttanipāta）</option>
            <option value="diamond">5. 金剛經</option>
            <option value="lotus">6. 法華經</option>
            <option value="avatamsaka">7. 華嚴經</option>
            <option value="amitabha">8. 阿彌陀經</option>
            <option value="sukh">9. 無量壽經</option>
            <option value="heart">10. 心經（只有兩百六十字卻爭議超大！）</option>
            <option value="surangama">11. 楞嚴經（T945，區分同名 T642）</option>
            <option value="qixin">12. 大乘起信論</option>
            <option value="yulanpen">13. 盂蘭盆經</option>
            <option value="fumu">14. 父母恩重難報經</option>
            <option value="platform">15. 六祖壇經</option>
            <option value="tantras">16. 佛教密續</option>
          </select>
          <div class="controls js-only">
            <button type="button" class="button" id="s14-next-clue">進到下一步調查 →</button>
            <button type="button" id="s14-all-clues">一次攤開四步全卷</button>
            <button type="button" id="s14-reset-desk">回到步驟一</button>
          </div>
          <p class="small">提醒：無實物照片可供查證的未存原本（例如唐以前早逝漢語寫本、遺失古印度原本），本調查台一律清楚標註現存年代，絕不合成假寫本照片！</p>
        </div>
      </div>
    </div>

    <div class="play" id="s14-parallel-box">
      <span class="kicker">特別實證對比桌｜《心經》跟早兩百年《大品般若經》（404 年譯）的真實文字並讀</span>
      <h3>點四個段落直接並讀四份經文原字</h3>
      <div class="tab-row js-only" role="group" aria-label="切換心經四段對照">
        <button type="button" data-heartseg="seg1" aria-pressed="true">1. 開頭「度一切苦厄」去哪了？</button>
        <button type="button" data-heartseg="seg2" aria-pressed="false">2. 「色即是空」這幾句</button>
        <button type="button" data-heartseg="seg3" aria-pressed="false">3. 「以無所得故」的小卡關</button>
        <button type="button" data-heartseg="seg4" aria-pressed="false">4. 結尾的咒語段落</button>
      </div>
      <div class="parallel-grid" role="region" aria-live="polite" aria-label="四個古本直接比對">
        <article class="parallel-card"><h4>早年《大品般若經》（404年譯）</h4><p id="s14-p-t223" class="small">這一大段裡面<strong>找不到</strong>「觀自在菩薩行深…度一切苦厄」這幾句開頭。</p></article>
        <article class="parallel-card"><h4>《摩訶般若大明咒經》（舊本）</h4><p id="s14-p-t250" class="small">寫作「觀世音菩薩…照見五陰空，<strong>度一切苦厄</strong>」（有學者懷疑這版其實較晚才寫上舊翻譯家的名字）。</p></article>
        <article class="parallel-card"><h4>玄奘法師譯《心經》（通行版）</h4><p id="s14-p-t251" class="small">寫作「觀自在菩薩…照見五蘊皆空，<strong>度一切苦厄</strong>」。</p></article>
        <article class="parallel-card"><h4>通行梵文本怎麼寫？</h4><p id="s14-p-skt" class="small"><strong>通行梵文原本沒有「度一切苦厄」這一句！</strong>目前只有在另一部漢譯經典裡看得到類似話，表示《心經》開頭不像整段直接照現存梵文翻譯。</p></article>
      </div>

      <h4 style="margin-top:14px">目前學者之間有哪三種主要看法？（學界仍在辯論，沒有單一最後定案！）</h4>
      <div class="tab-row js-only" role="group" aria-label="心經來源的三種研究看法">
        <button type="button" data-heart="trad" aria-pressed="false">看法一：一直都是從印度梵本翻譯來</button>
        <button type="button" data-heart="nattier" aria-pressed="true">看法二：先在中國整理好，再翻成印度古文？</button>
        <button type="button" data-heart="alt" aria-pressed="false">看法三：日本學者的不同反對意見</button>
      </div>
      <p id="s14-heart-out" class="result" role="status" aria-live="polite">【先在中國整理再回譯的看法】有研究者對字句發現《心經》中段跟早兩百多年翻譯的《大品般若經》幾乎一樣，連古文裡一處特別的詞「以無所得故」轉成梵文時也留下一樣的小疙瘩（Attwood 2020 完整論文看得出這些文字證據；另兩篇 1992 與 2021 詳細論文因網站防抓取或付費牆還沒拿到全本核對）。另外要分開：有些學者覺得這只是當時常見的重點摘錄，另一位學者個人則推論部分舊本可能屬故意托名——這點學者間還在吵，沒有定論！</p>
    </div>

    <div class="story-takeaway">
      <h3>兩個提醒：別把「不是最早原本」跟「壞人故意騙錢」畫上等號！</h3>
      <p>就算是在中國文化環境寫出的著作，許多也是用心推廣佛理的本土作品（如學者 Buswell 提倡的本土創作視角）；同時，古代佛教目錄資料庫（如 CBETA／CBC@）也明確聲明：「收進經錄不等於替每部書保證它一定出於古代印度」。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>想看原始古書位置與各家論文詳細清單？</strong>這裡有完整的經典編碼、頁數對讀及我們已讀與還沒拿到的文獻說明。</p>
      <a class="button secondary" href="./history-research.html#heart-sutra-origin">看《心經》《楞嚴經》與十六部經典學術考證 →</a>
    </div>

    <nav class="station-nav" aria-label="第 14 關導覽"><p class="small">目前第 14／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#mahayana">← 上一關</a><a class="button" href="#china">下一關：印度僧人的中國之旅 →</a></div></nav>
  </div></section>`,

  // S15: Village Courtyard Interactive Adaptation Explorer (Hotspot Zones)
  `<section id="china" class="chapter theme-documentary" data-station="15" tabindex="-1"><div class="container">
    <div class="kicker">第 15 關 · 點進中國村莊現場，親自看文化適應怎麼發生</div>
    <h2>印度僧人的中國生活大適應</h2>
    <p class="story-lead">早年印度的出家人托缽化緣、不能自己種田。走進重視家族血脈的中國鄉村後，從飲食、務農、家庭倫理到朝廷互動，一切都在慢慢改變——點選院子裡四個生活場景看看前後對照！</p>

    <div class="play">
      <span class="kicker">中國寺院村落互動場景（已探索 <strong id="s15-visited-count">1／4</strong> 個生活角落）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s15-china-arrival.webp" width="1200" height="675" loading="lazy" alt="穿黃袍的印度行腳僧走進陽光中國木門院子，旁有菜園、素食餐桌和村民（現代繪本插畫）">
            <div class="village-hotspots js-only" role="group" aria-label="點擊中國村落裡的四個生活現場">
              <button type="button" class="hotspot-chip" data-cscene="filial" aria-pressed="true"><span>🏮 場景點 1</span><strong>家族祠堂與父母</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="work" aria-pressed="false"><span>🌾 場景點 2</span><strong>寺院菜園與耕種</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="food" aria-pressed="false"><span>🥢 場景點 3</span><strong>齋堂三餐與全素</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="state" aria-pressed="false"><span>🏛️ 場景點 4</span><strong>官府禮制與叢林</strong></button>
            </div>
          </div>
        </div>
        <div class="play-split-side">
          <span class="badge ok" id="s15-scene-badge">目前探索現場：1. 家族祠堂與父母</span>
          <div class="drawer-bank" style="margin:10px 0">
            <div class="drawer-box"><strong>🇮🇳 早年印度古律起點</strong><p class="small" id="s15-before-txt">早期《善生經》本就教人五事孝敬父母；出家人走「離家遊行」路線。</p></div>
            <div class="drawer-box is-active"><strong>🏮 走進中國後的變化</strong><p class="small" id="s15-after-txt">為回應儒家「無後為大」質疑，發展出「出家回向七世父母」與盂蘭盆追思法會。</p></div>
          </div>
          <p id="s15-out" class="result" role="status" aria-live="polite">【孝親與家族】其實最早的印度古經早就很重視照顧爸爸媽媽；面對中國家族文化壓力後，更加發展出「報恩」「追思祖先」的在地實踐。</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>吃素這件事：早年「三淨肉」 vs 漢地十世紀全面吃素</h3>
      <p>早年印度戒律禁止象、馬、狗、蛇等十種肉，並允許「沒看到為你殺、沒聽到為你殺、也不懷疑專門為你殺」的三淨肉；到中國後加上大乘不殺生經典與梁武帝大力推動，演變到約西元十世紀才定型成漢傳僧團全面吃素的常規——因此不能因南傳法師守三淨肉古制就批評對方破戒。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段生活史研究從哪裡來？</strong>對照《善生經》DN 31/DA 16、《耆婆經》MN 55、Kieschnick (2005) 與 2025 梁武帝素食研究。</p>
      <a class="button secondary" href="./history-research.html#food-vinaya">看古戒原文與素食演變研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 15 關導覽"><p class="small">目前第 15／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#texts">← 上一關</a><a class="button" href="#chan">下一關：一朵花的秘密書架 →</a></div></nav>
  </div></section>`,

  // S16: Interactive Wood Bookcase + Open Dual-Page Spread Comparator
  `<section id="chan" class="chapter theme-archive" data-station="16" tabindex="-1"><div class="container">
    <div class="kicker">第 16 關 · 走進木書架，一本一本翻開頁面對比「拈花微笑」</div>
    <h2>一朵花的秘密時光書架</h2>
    <p class="story-lead">「佛陀在靈山舉起一朵花、迦葉尊者微笑」是家喻戶曉的故事，卻在前面一千多年寫本裡翻不到。在這個藏書閣抽出不同朝代的木刻與抄本，同時攤開左右兩頁比對！</p>

    <div class="play">
      <span class="kicker">宋代藏書室雙頁翻閱架（已抽取對讀 <strong id="s16-opened-count">1／5</strong> 本典籍）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="bookcase-shelves">
            <img class="stage-art" src="assets/history/illustrations/s16-song-library.webp" width="1200" height="675" loading="lazy" style="border-radius:10px;max-height:200px;margin-bottom:10px" alt="木造宋代書院圖書館裡掛著暖光燈籠，整齊書架前木桌供著一朵蓮花（現代繪本插畫）">
            <div class="shelf-row js-only" style="margin:0" role="group" aria-label="從書架上抽取五本不同年代的古書">
              <button type="button" class="book-spine" data-chan="early" aria-pressed="true"><span class="actor-badge">8世紀前</span><strong>早年阿含・敦煌本</strong><small>點擊抽書翻頁</small></button>
              <button type="button" class="book-spine" data-chan="baolin" aria-pressed="false"><span class="actor-badge">801年</span><strong>寶林傳（殘卷）</strong><small>點擊抽書翻頁</small></button>
              <button type="button" class="book-spine" data-chan="jingde" aria-pressed="false"><span class="actor-badge">1004年</span><strong>景德傳燈錄</strong><small>點擊抽書翻頁</small></button>
              <button type="button" class="book-spine" data-chan="tiansheng" aria-pressed="false"><span class="actor-badge">1029/1036</span><strong>天聖廣燈錄</strong><small>點擊抽書翻頁</small></button>
              <button type="button" class="book-spine" data-chan="dafan" aria-pressed="false"><span class="actor-badge">宋代</span><strong>大梵天王問佛決疑經</strong><small>點擊抽書翻頁</small></button>
            </div>
            <div class="open-folio" role="region" aria-live="polite" aria-label="打開古書左右頁面內容比對">
              <div class="folio-page">
                <h4 id="s16-folio-left-title">左頁｜早年大藏經與唐代敦煌本</h4>
                <p id="s16-folio-left-body" class="small">寫於 8 世紀以前的阿含經與早年敦煌禪宗寫本（如《壇經》早本 Or.8210/S.5475），字數較簡潔，篇幅也還沒後來刻本膨脹一倍多。</p>
              </div>
              <div class="folio-page">
                <h4 id="s16-folio-right-title">右頁｜裡面找得到「舉花微笑」嗎？</h4>
                <p id="s16-folio-right-body" class="small">找不到這段情節。<strong>重要提醒：早期書裡沒寫，不等於絕對證明歷史上從沒發生過任何無言教誨</strong>，但證明定型文字故事並沒有寫進早年可考經典。</p>
              </div>
            </div>
          </div>
        </div>

        <div class="play-split-side">
          <p id="s16-out" class="result" role="status" aria-live="polite">【早年大藏經與唐代敦煌手抄本】沒有記「佛陀拿一朵花、迦葉微笑」的故事；請依序抽出 801、1004 到 1036 年的書卷，親眼看文字是在哪一年才完整登場！</p>
          <div class="note" style="margin-top:10px">
            <strong>考古與讀史的謹慎邊界：</strong>
            <p class="small" style="margin:4px 0 0">某本書「缺載（找不到）」本身，不能用來武斷宣告「絕對不曾存在類似無聲契會」；我們只如實記錄這個文字故事在書面文獻史上從缺到完整登場的時間順序。</p>
          </div>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">版本對照真跡照片</span>
        <h3>1310年高麗木刻版《壇經》（絕非敦煌原本）</h3>
        <img src="assets/history/evidence/img05-platform-sutra-1310.jpg" width="900" height="785" loading="lazy" alt="1310年高麗木刻板六祖壇經對開頁面" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">這是法國國家圖書館收藏的<strong>1310年木刻版</strong>（已經過多次加長改寫），<strong>不能當成唐代敦煌本替身</strong>！真正敦煌寫本藏於大英圖書館（受反機器人保護無法自動嵌圖，請見 <a href="https://idp.bl.uk/collection/C4D4682ACF944CAF9378F5C5701576A0/" target="_blank" rel="noopener noreferrer">IDP 官方古卷頁面 ↗</a>）。</p>
      </article>
      <article class="card-box">
        <span class="tag">一千年後的藝術畫像</span>
        <h3>雲谷等顏繪達摩水墨軸（16–17世紀）</h3>
        <img src="assets/history/evidence/img06-bodhidharma-met.jpg" width="800" height="1067" loading="lazy" alt="十六至十七世紀日本畫家繪製的達摩祖師水墨畫" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">紐約大都會博物館 CC0 影像。畫在達摩活動時期千年之後，屬於藝術敬意作品，並非寫實肖像。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段文獻追查從哪裡來？</strong>取材自近現代禪學史對敦煌寫本與宋代燈錄成書年代（SEP、釋惠敏 2013 等）的比對研究。</p>
      <a class="button secondary" href="./history-research.html#flower-sermon">看燈錄年表、學者研究與限度說明 →</a>
    </div>

    <nav class="station-nav" aria-label="第 16 關導覽"><p class="small">目前第 16／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#china">← 上一關</a><a class="button" href="#tibet">下一關：翻過高山的藏傳書卷 →</a></div></nav>
  </div></section>`,

  // S17: Dual-Facet Tibet Clue Splitter Game (Mixed Claims split cleanly into Archive Core + Unfalsifiable Faith Layer!)
  `<section id="tibet" class="chapter theme-atlas" data-station="17" tabindex="-1"><div class="container">
    <div class="kicker">第 17 關 · 一句宗教故事裡，往往同時裝著「檔案事實」跟「信仰信念」！</div>
    <h2>翻越喜馬拉雅山的雙層拆解桌</h2>
    <p class="story-lead">像「活佛轉世與 1792 年金瓶掣籤」，既有寫進史冊的制度、也有無法用儀器驗證的再生信念——不要逼它只能塞進單一個箱子！在這個拆解桌幫每條線索同時分開「歷史可查部分」跟「宗教／宗派自述部分」。</p>

    <div class="play">
      <span class="kicker">雪域雙層線索拆解桌 · 先選四個主題之一，再同時勾出「檔案可查部分」＋「信仰無法實測部分」</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage">
            <svg viewBox="0 0 800 300" role="img" aria-labelledby="s17-map-t s17-map-d">
              <title id="s17-map-t">印度至西藏喜馬拉雅傳播地理位置圖</title>
              <desc id="s17-map-d">以 Natural Earth 輪廓標示北印度那爛陀區域與西藏桑耶寺位置，虛線標示跨喜馬拉雅文化互動。</desc>
              <rect class="atlas-sea" width="800" height="300" rx="12"/>
              <g transform="translate(110,-75) scale(1.1)">
                <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
              </g>
              <path d="M346 176 Q380 148 412 128" fill="none" stroke="#7d4a82" stroke-width="3.5" stroke-dasharray="7 5"/>
              <circle cx="346" cy="176" r="7.5" fill="#d97706" stroke="#fffdf7" stroke-width="2"/>
              <circle cx="412" cy="128" r="9.5" fill="#7d4a82" stroke="#fffdf7" stroke-width="2.5"/>
              <g font-size="12" font-weight="750" fill="#243330">
                <text x="235" y="186">北印度（後期寺院＋密教翻譯源頭）</text>
                <text x="428" y="132">西藏桑耶寺（約779年王室建寺）</text>
              </g>
            </svg>
          </div>
          <p id="s17-item-text" class="speech-bubble">題目 1：「西元 779 年吐蕃國王支持建立了桑耶寺，現場留有同時期石碑記載建寺與法脈確立。」</p>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="選擇四件藏傳相關複合主題">
            <button type="button" data-tibet-item="tb1" aria-pressed="true">1. 桑耶寺與石碑</button>
            <button type="button" data-tibet-item="tb2" aria-pressed="false">2. 藏譯保留印度佚失經典</button>
            <button type="button" data-tibet-item="tb3" aria-pressed="false">3. 伏藏傳統與藏傳內辯</button>
            <button type="button" data-tibet-item="tb4" aria-pressed="false">4. 活佛轉世與金瓶掣籤</button>
          </div>

          <div class="split-facets js-only" role="group" aria-label="同時指定歷史檔案部分與宗教信念部分">
            <div class="facet-col">
              <strong>🏛️ 這題「歷史檔案可查」嗎？</strong>
              <div class="controls" style="margin-top:6px">
                <button type="button" data-tarch="has_arch" aria-pressed="false">有具體制度／文物檔案</button>
                <button type="button" data-tarch="late_record" aria-pressed="false">只有晚出記載、無早證</button>
              </div>
            </div>
            <div class="facet-col">
              <strong>🙏 這題含「信仰／難測部分」嗎？</strong>
              <div class="controls" style="margin-top:6px">
                <button type="button" data-tfaith="faith_present" aria-pressed="false">含靈識再生／神秘來源信仰</button>
                <button type="button" data-tfaith="no_faith" aria-pressed="false">純屬史地檔案，不靠信仰成立</button>
              </div>
            </div>
          </div>

          <p id="s17-result" class="result" role="status" aria-live="polite">先挑一個主題，然後同時點左邊「可查檔案狀態」和右邊「是否含信仰成分」來拆解它！</p>
        </div>
      </div>
    </div>

    <div class="card-box">
      <span class="tag">歷史現址實景照片</span>
      <h3>西藏桑耶寺（當代重修面貌，最初創於約 779 年）</h3>
      <img src="assets/history/evidence/extra-samye.jpg" width="900" height="600" loading="lazy" alt="西藏桑耶寺當代庭院與兩位行進中的藏傳僧侶照片" style="width:100%;max-width:680px;height:auto;border-radius:8px;margin:8px 0;display:block">
      <p class="small">現存建築經過歷代重修，見證印度論典與密續傳入西藏的關鍵歷史轉折；研究密宗的學者 Wedemeyer 也提醒不能把繁複的密教符號當作「迷信邪術」，必須放回中世紀大學院傳統理解。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段西藏歷史研究從哪裡來？</strong>取材自 Wedemeyer (2012)、劍橋／牛津藏傳法制史與薩迦班智達對伏藏的史料討論。</p>
      <a class="button secondary" href="./history-research.html#tibetan-lineages">看桑耶寺史料、薩迦班智達討論與金瓶掣籤考證 →</a>
    </div>

    <nav class="station-nav" aria-label="第 17 關導覽"><p class="small">目前第 17／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#chan">← 上一關</a><a class="button" href="#politics">下一關：消失的古代圖書館 →</a></div></nav>
  </div></section>`,

  // S18: Vanishing Ancient Libraries Interactive Survival Sandbox (desktop side-by-side + non-stretched archaeology images)
  `<section id="politics" class="chapter theme-workshop" data-station="18" tabindex="-1"><div class="container">
    <div class="kicker">第 18 關 · 為什麼有些經書留下了，有些卻完全失傳？</div>
    <h2>誰留下書，誰沒能留下？</h2>
    <p class="story-lead">樹皮與貝葉怕火、怕潮、怕戰火，大寺院需要土地與穩定政權供養。勾選不同歷史條件，親自操控四座藏書庫命運變化，理解什麼是文獻保存的「存活者偏差」！</p>

    <div class="play">
      <span class="kicker">藏書閣命運模擬（教學模型，非真實損失百分比）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="repo-grid">
              <div class="repo-card" id="s18-box-india"><strong>🏛️ 北印那爛陀等大寺</strong><p class="small">樹皮與棕櫚葉寫本</p><span class="badge warn" id="s18-st-india">戰火摧毀風險</span></div>
              <div class="repo-card" id="s18-box-sl"><strong>🏝️ 斯里蘭卡海島寺院</strong><p class="small">椰葉書寫與跨區救援</p><span class="badge" id="s18-st-sl">看條件變化</span></div>
              <div class="repo-card" id="s18-box-china"><strong>📜 中原木刻《開寶藏》</strong><p class="small">皇帝挑出來刻板印刷</p><span class="badge ok" id="s18-st-china">挑進書目的留存</span></div>
              <div class="repo-card" id="s18-box-dunhuang"><strong>🏜️ 敦煌洞窟・外地譯本</strong><p class="small">沙漠封存＋跨國翻譯</p><span class="badge" id="s18-st-dunhuang">看條件變化</span></div>
            </div>
          </div>
          <p id="s18-out" class="result" role="status" aria-live="polite"></p>
        </div>
        <div class="play-split-side">
          <div class="checks js-only">
            <label><input type="checkbox" data-pol="war" checked><span>發生戰火、外敵攻打或皇帝拆廟（滅佛／中亞戰亂）</span></label>
            <label><input type="checkbox" data-pol="elite"><span>大寺院仰賴王室土地供養、與鄰近民間疏離</span></label>
            <label><input type="checkbox" data-pol="canon" checked><span>朝廷編成《開寶藏》只挑特定書目刻版（未選入者易遺失）</span></label>
            <label><input type="checkbox" data-pol="copy"><span>多處手抄複本、石刻《房山石經》或出海跨區保存</span></label>
          </div>
          <div class="controls js-only" style="margin-top:8px"><button type="button" id="s18-reset">全部取消重看</button></div>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">印度真實考古現場</span>
        <h3>那爛陀大寺遺址</h3>
        <img src="assets/history/evidence/img07-nalanda.jpg" width="900" height="613" loading="lazy" alt="印度那爛陀大寺磚造階梯與僧舍考古遺址" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">考古學者 Lars Fogelin 指出，北印大寺衰退並非單一軍事入侵造成，還包括王室贊助轉向、精英寺院疏離一般平民生活等七股力量共同作用。</p>
      </article>
      <article class="card-box">
        <span class="tag">印度真實考古現場</span>
        <h3>超戒寺遺址與倒下石柱</h3>
        <img src="assets/history/evidence/img08-vikramashila.jpg" width="900" height="600" loading="lazy" alt="印度比哈爾邦超戒寺遺址與地面斷裂石柱" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">即使北印核心大寺倒下之後，東印度與邊陲地區仍有一些小群體持續存續，並非一夕間歸零。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段歷史研究從哪裡來？</strong>取材自 Fogelin (2015)、Tansen Sen 亞洲佛典網路研究與北宋《開寶藏》刊刻研究。</p>
      <a class="button secondary" href="./history-research.html#india-decline">看十一個關鍵大事件＋七項衰退原因清單 →</a>
    </div>

    <nav class="station-nav" aria-label="第 18 關導覽"><p class="small">目前第 18／22 關 · 第三區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#tibet">← 上一關</a><a class="button" href="#japan">進入第四區：走進近代與臺灣 →</a></div></nav>
  </div></section>`
];
