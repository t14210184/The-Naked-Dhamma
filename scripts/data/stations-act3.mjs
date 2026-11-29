// Act 3 (Stations 13–18): Interactive Thought Tree, 16-Text Forensics, Courtyard Hotspots, P0 Dual-Book S16, Peelable Tibet & Politics (R8)
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const ACT3_STATIONS = [
  // S13: Interactive Dark-Contrast SVG Thought Tree + Philosophy Accuracy + Historical vs Devotional Buddhavacana
  `<section id="mahayana" class="chapter theme-atlas" data-station="13" tabindex="-1"><div class="container">
    <div class="kicker">第 13 關｜大乘思想與早期種子 · 九組觀念定年與「空性 ≠ 無常」</div>
    <h2>思想如何長成新的枝葉？</h2>
    <p class="story-lead">大乘佛教既不是公元後中國人憑空編的，也不是「在家人造反推翻出家人」。碳十四測年西元 1 世紀的大犍陀羅般若手稿顯示，它是在多個古印度僧院傳統裡逐漸發展出來的多脈河流！</p>

    <div class="play">
      <span class="scene-label-tag">原創互動交織河流圖（虛線＝多派平行滲透，非單線演化或誰高級誰落後）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage tree-stage" style="padding:10px">
            <svg id="s13-tree-svg" viewBox="0 0 680 390" role="img" aria-labelledby="s13-tree-t s13-tree-d">
              <title id="s13-tree-t">大乘九組核心概念與早期佛法之多重關聯圖</title>
              <desc id="s13-tree-d">展示底部早期根基連向九個可點擊的思想花朵節點，並能查看發展年代與研究界線。</desc>
              <rect width="680" height="390" rx="12" fill="var(--bg)"/>
              <path d="M20 330 Q340 310 660 330 L660 385 L20 385 Z" fill="var(--map-land)" opacity="0.65"/>
              <rect x="90" y="326" width="500" height="48" rx="10" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
              <text x="340" y="347" text-anchor="middle" font-size="14" font-weight="800" fill="var(--accent)">🌱 早期多部派共同基礎與印度出家禪觀傳統</text>
              <text x="340" y="366" text-anchor="middle" font-size="12.5" fill="var(--ink)">慈悲・無常(變化)・無我(無固定靈魂)・緣起(相依生滅)</text>

              <g stroke="var(--map-route)" stroke-width="2.5" stroke-dasharray="6 5" fill="none" opacity="0.72">
                <path d="M260 326 Q160 260 110 215"/><path d="M300 326 Q240 245 220 145"/><path d="M340 326 Q340 220 340 120"/>
                <path d="M380 326 Q440 245 460 145"/><path d="M420 326 Q520 260 565 215"/><path d="M220 145 Q150 95 140 65"/>
                <path d="M340 120 Q340 75 340 52"/><path d="M460 145 Q510 95 535 65"/><path d="M565 215 Q600 150 610 125"/>
              </g>

              <g class="tree-node" data-mahac="compassion" tabindex="0"><rect x="34" y="190" width="150" height="42" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><text x="109" y="216" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">1. 慈悲（早期已有）</text></g>
              <g class="tree-node" data-mahac="bodhisattva" tabindex="0"><rect x="146" y="122" width="148" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="220" y="148" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">2. 菩薩普及道路</text></g>
              <g class="tree-node" data-mahac="sunyata" tabindex="0"><rect x="266" y="96" width="152" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="342" y="122" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">3. 般若空性(無自性)</text></g>
              <g class="tree-node" data-mahac="paramita" tabindex="0"><rect x="386" y="122" width="148" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="460" y="148" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">4. 六波羅蜜</text></g>
              <g class="tree-node" data-mahac="fields" tabindex="0"><rect x="490" y="190" width="154" height="42" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><text x="567" y="216" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">5. 無量諸佛國土</text></g>
              <g class="tree-node" data-mahac="amitabha" tabindex="0"><rect x="60" y="42" width="156" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="138" y="67" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">6. 阿彌陀淨土</text></g>
              <g class="tree-node" data-mahac="tathagata" tabindex="0"><rect x="262" y="28" width="156" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="340" y="53" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">7. 如來藏／佛性</text></g>
              <g class="tree-node" data-mahac="yogacara" tabindex="0"><rect x="458" y="42" width="158" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="537" y="67" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">8. 唯識學(4–5c)</text></g>
              <g class="tree-node" data-mahac="trikaya" tabindex="0"><rect x="526" y="102" width="140" height="40" rx="12" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/><text x="596" y="127" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">9. 完整三身論</text></g>
            </svg>
          </div>
          <div class="drawer-bank" style="margin:6px 0 0">
            <div class="drawer-box is-active" id="s13-seed-box"><strong>🌱 早期與出家背景</strong><p class="small" id="s13-seed-txt">慈悲在跨部派早期經典早就存在；早年大乘寫作者不少正是謹守苦行的印度僧侶，並非單純居士造反或為了收香油錢。</p></div>
            <div class="drawer-box" id="s13-bloom-box"><strong>🌿 可定年實物與寫本年代界線</strong><p class="small" id="s13-bloom-txt">Split 藏《八千頌般若》樺樹皮碳十四測年約西元 75 年（只代表該殘卷年代，不等於整部般若系統最初起源日）。</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="展開九組大乘概念">
            <button type="button" data-mahac="compassion" aria-pressed="true">1. 慈悲</button>
            <button type="button" data-mahac="bodhisattva" aria-pressed="false">2. 菩薩</button>
            <button type="button" data-mahac="sunyata" aria-pressed="false">3. 空性（嚴格區分無常／無我）</button>
            <button type="button" data-mahac="paramita" aria-pressed="false">4. 六波羅蜜</button>
            <button type="button" data-mahac="fields" aria-pressed="false">5. 無量佛與佛國</button>
            <button type="button" data-mahac="amitabha" aria-pressed="false">6. 阿彌陀極樂淨土</button>
            <button type="button" data-mahac="tathagata" aria-pressed="false">7. 如來藏／佛性</button>
            <button type="button" data-mahac="yogacara" aria-pressed="false">8. 唯識哲學</button>
            <button type="button" data-mahac="trikaya" aria-pressed="false">9. 三身佛理論</button>
          </div>
          <p id="s13-concept-out" class="speech-bubble">「慈悲」：早期佛教四無量心與不害倫理本就已存在；大乘進一步將其推廣成成佛導向的普世菩薩誓願。</p>
          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="區分兩種佛說定義">
            <button type="button" data-bvacana="hist" aria-pressed="true">定義一｜歷史學意義「佛說」</button>
            <button type="button" data-bvacana="trad" aria-pressed="false">定義二｜宗教傳統意義「佛說」</button>
          </div>
          <p id="s13-bvacana-out" class="result" role="status" aria-live="polite">【歷史學意義】問的是前 5 世紀喬達摩本人是否實際說過這句話——多數成熟大乘理論乏直接史料支持為生前逐字親宣；而史學不能替信徒決定誰在宗教上「算不算佛法」。</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>核心概念澄清：「無常」「無我」「緣起」不等同於同一個「空性」</h3>
      <p>早期經典講無常（變化）、無我（無獨立靈魂）與緣起（相依而生）；中觀派深入闡發的<strong>空性（śūnyatā）</strong>強調一切法無獨立實體自性，與後期如來藏「真常不空／佛性」、唯識「三性」乃至南傳常講「我與我所空」，各有不同哲學定義，絕不簡化為同一句話。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Falk &amp; Karashima (2012 Split Collection)、Paul Harrison / David Drewes 反在家起源單因研究；報告第 9 章。</p>
      <a class="button secondary" href="./history-research.html#mahayana-origins">看大乘起源假說與九項觀念研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 13 關導覽"><p class="small">位置：第 13／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#south">← 上一站</a><a class="button" href="#texts">下一站：十六部經典身分鑑識室 →</a></div></nav>
  </div></section>`,

  // S14: 16-Text Forensic Worktable + Complete 16-Text Assessment Table + Animated Heart Sutra Diagram & T0223 Parallel
  `<section id="texts" class="chapter theme-archive" data-station="14" tabindex="-1"><div class="container">
    <div class="kicker">第 14 關｜古經疑偽爭議與真實出處 · 心經・楞嚴・十六部經典全面盤點</div>
    <h2>16 部文獻的身分調查</h2>
    <p class="story-lead">「藏經裡收進去，就一定是釋迦牟尼當年親口講的嗎？」東晉道安、梁代僧祐早就寫過《疑經錄》篩選經典！把 16 部常見經論直接放上調查架，看「最早見證」「版本爭議」「是否屬論書或祖師著作」以及我們對學術論著的實際閱讀限制！</p>

    <div class="play">
      <span class="scene-label-tag">教學檔案展架 × 16 部文獻識別脊卡（表紙僅為現代分類識別，非實物古封面）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="stage-top-bar" style="border-radius:8px;margin-bottom:8px">
              <span class="badge ok" id="s14-step-badge">調查步驟 1／4（版本與經錄檔案）</span>
              <span class="badge" id="s14-img-label">現代研究檔案表單（未存早期原本者不偽造古照片）</span>
            </div>
            <div class="forensic-steps js-only" role="group" aria-label="四步驟檢驗經典檔案">
              <button type="button" class="forensic-step" data-fstep="0" aria-pressed="true">1. 最早實物與譯錄</button>
              <button type="button" class="forensic-step" data-fstep="1" aria-pressed="false">2. 文本與語文學證據</button>
              <button type="button" class="forensic-step" data-fstep="2" aria-pressed="false">3. 正反學說與存取範圍</button>
              <button type="button" class="forensic-step" data-fstep="3" aria-pressed="false">4. 歷史判斷與哲學區分</button>
            </div>
            <div id="s14-desk-out" class="result" role="status" aria-live="polite"></div>
          </div>
        </div>

        <div class="play-split-side">
          <label class="js-only" for="s14-text-select"><b>挑選要審查的經典、論書或祖師語錄（共 16 部完整檔案）：</b></label>
          <select class="js-only" id="s14-text-select">
            <option value="nikaya">1. 巴利四部尼柯耶（經典）</option>
            <option value="agama">2. 漢譯四阿含經（經典）</option>
            <option value="dhp">3. 法句經（古偈頌集）</option>
            <option value="snp">4. 經集 Suttanipāta</option>
            <option value="diamond">5. 金剛經（印度大乘般若）</option>
            <option value="lotus">6. 法華經（印度大乘經典）</option>
            <option value="avatamsaka">7. 華嚴經（複合匯集）</option>
            <option value="amitabha">8. 阿彌陀經（淨土）</option>
            <option value="sukh">9. 無量壽經（淨土多譯本）</option>
            <option value="heart">10. 心經（T0250/T0251 vs T0223）</option>
            <option value="surangama">11. 楞嚴經（唐 T945，嚴區分羅什 T642）</option>
            <option value="qixin">12. 大乘起信論（論書，T1666）</option>
            <option value="yulanpen">13. 盂蘭盆經（T685）</option>
            <option value="fumu">14. 父母恩重難報經</option>
            <option value="platform">15. 六祖壇經（祖師文獻）</option>
            <option value="tantras">16. 佛教密續（7c以後成熟）</option>
          </select>
          <div class="controls js-only">
            <button type="button" class="button" id="s14-next-clue">進到下一步調查 →</button>
            <button type="button" id="s14-all-clues">一次攤開四步報告</button>
            <button type="button" id="s14-reset-desk">回步驟一</button>
          </div>
        </div>
      </div>
    </div>

    <div class="play" id="s14-parallel-box">
      <span class="kicker">《心經》兩種來源假說流程圖解 ＋ CBETA 實文並讀</span>
      <div class="tab-row js-only" role="group" aria-label="切換動畫演示與文字段落">
        <button type="button" data-heart="trad" aria-pressed="false">路線一｜傳統假說：印度梵本直譯漢文</button>
        <button type="button" data-heart="nattier" aria-pressed="true">路線二｜文獻假說：漢譯般若經摘編再回譯梵文？</button>
        <button type="button" data-heart="alt" aria-pressed="false">路線三｜福井文雅等日本研究反論（陀羅尼脈絡）</button>
      </div>
      <div id="s14-flow-diagram" class="branchmap" role="status" aria-live="polite">
        <strong>目前展示路線二｜Nattier (1992) 與 Attwood (2020 全文) 核心語文學流程：</strong>
        <div class="three">
          <div class="node">1. 印度早期般若大經</div>
          <div class="node">2. 羅什譯《大品般若》T223 (404 CE)</div>
          <div class="node" style="border-color:var(--gold)">3. 漢地摘錄整理核心＋加「度一切苦厄」等</div>
        </div>
        <p class="small" style="margin:6px 0 0">→ 再轉譯為梵本，故通行梵本殘留「以無所得故 (aprāptitvāt)」與漢語式語序痕跡（Attwood 2020 公開全文頁碼 159–176；另其 2021《22對照點》與 Nattier 1992 受 403/付費牆限制，誠實僅只看過摘要而未逐點讀過全本）。</p>
      </div>

      <div class="tab-row js-only" role="group" aria-label="切換心經四段對讀">
        <button type="button" data-heartseg="seg1" aria-pressed="true">段落 1｜「度一切苦厄」有無</button>
        <button type="button" data-heartseg="seg2" aria-pressed="false">段落 2｜「色即是空」句群</button>
        <button type="button" data-heartseg="seg3" aria-pressed="false">段落 3｜「以無所得故」詞法</button>
        <button type="button" data-heartseg="seg4" aria-pressed="false">段落 4｜神咒／陀羅尼段落</button>
      </div>
      <div class="parallel-grid" role="region" aria-live="polite" aria-label="四份文獻段落平行對讀">
        <article class="parallel-card"><h4>《大品般若經》T0223 (卷1, 223a13–21)</h4><p id="s14-p-t223" class="small">本段不含「觀自在菩薩行深般若波羅蜜多時，照見五蘊皆空，度一切苦厄」。</p></article>
        <article class="parallel-card"><h4>《摩訶般若大明咒經》T0250</h4><p id="s14-p-t250" class="small">「觀世音菩薩…照見五陰空，度一切苦厄」（歸羅什譯本系）。</p></article>
        <article class="parallel-card"><h4>玄奘譯《心經》T0251</h4><p id="s14-p-t251" class="small">「觀自在菩薩…照見五蘊皆空，度一切苦厄」。</p></article>
        <article class="parallel-card"><h4>通行梵文本</h4><p id="s14-p-skt" class="small">無「度一切苦厄」對應句！其結構更像從漢譯回譯時對照產生。</p></article>
      </div>
      <p id="s14-heart-out" class="result" role="status" aria-live="polite">【目前謹慎歷史判斷】《心經》具備極強的漢地編集回譯語文學證據，但作者、過程與是否存心欺騙仍無法一概定論；日本福井文雅等亦提陀羅尼修持摘錄異說（僅從書目與研究轉述得知，目前尚未取得日文專書全本核對）。</p>
    </div>

    <div class="story-narrative">
      <h3>全 16 部文獻與道安／僧祐疑經錄・CBETA 收錄立場一覽（原始報告第10章完整保存）</h3>
      <div class="table-wrap"><table role="table"><caption>16 部重要佛教文獻的歷史評估與直接出自釋迦牟尼證據強度</caption><thead><tr><th>文獻</th><th>文獻性質與歷史研究評估</th><th>直接出自佛陀之歷史證據</th></tr></thead><tbody>
        <tr><th data-label="1">巴利四部尼柯耶 / 漢譯四阿含</th><td data-label="評估">分別保存上座部與不同印度部派之早期經典</td><td data-label="強度">相對較強（非逐字錄音）</td></tr>
        <tr><th data-label="3–4">《法句經》《經集》</th><td data-label="評估">多部派古老偈頌集；內部仍有早晚年代差</td><td data-label="強度">部分章節相對較強</td></tr>
        <tr><th data-label="5–9">《金剛》《法華》《華嚴》《阿彌陀》《無量壽》</th><td data-label="評估">古印度／中亞大乘經典，常見多時代材料匯合</td><td data-label="強度">缺乏直接史證</td></tr>
        <tr><th data-label="10–11">《心經》《楞嚴經》(T945)</th><td data-label="評估">《心經》具強漢編研究；《楞嚴》(T945, 嚴別於 T642) 譯者與漢地潤色持續爭論</td><td data-label="強度">極弱（均不宜說一人惡意造假）</td></tr>
        <tr><th data-label="12">《大乘起信論》(T1666)</th><td data-label="評估">本身明確屬於「論書」，多數學者判為六世紀漢地著作</td><td data-label="強度">非佛陀親授（屬哲學論著）</td></tr>
        <tr><th data-label="13–14">《盂蘭盆經》《父母恩重經》</th><td data-label="評估">明顯融攝漢地孝道與追薦儀式文化特徵</td><td data-label="強度">極弱（乏印度早期平行）</td></tr>
        <tr><th data-label="15–16">《六祖壇經》／佛教密續</th><td data-label="評估">《壇經》屬中國禪宗祖師語錄（敦煌簡本 vs 1310 擴編本）；密續7c以後成熟</td><td data-label="強度">非佛世文獻／極弱</td></tr>
      </tbody></table></div>
      <p class="small">提醒：中國佛教早在東晉道安、梁僧祐《出三藏記集》便有辨別「疑經／偽經」傳統；CBETA 也明示電子藏經收錄標準不一，<strong>「CBETA／大藏經有收」絕不代表「歷史學認證佛陀親口所說」</strong>。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>T0223/T0250/T0251、Attwood (2020 Pacific World 全文)、T945 vs T642、T2145、CBETA &amp; CBC@。</p>
      <a class="button secondary" href="./history-research.html#heart-sutra-origin">看十六部經典研究命題、22點受限揭露與書目 →</a>
    </div>

    <nav class="station-nav" aria-label="第 14 關導覽"><p class="small">位置：第 14／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#mahayana">← 上一站</a><a class="button" href="#china">下一站：印度僧人的中國生活大適應 →</a></div></nav>
  </div></section>`,

  // S15: China Courtyard Hotspots + Full 6-Row Cultural Adaptation Table + Three Pure Meats vs Vegetarianism
  `<section id="china" class="chapter theme-documentary" data-station="15" tabindex="-1"><div class="container">
    <div class="kicker">第 15 關｜佛教進入中國 · 孝道、寺院農業、三淨肉到十世紀全面素食</div>
    <h2>印度僧人來到中國，生活會遇到什麼？</h2>
    <p class="story-lead">古印度出家僧人「離家剃髮、托缽乞食、未生子嗣、依三淨肉古制」，進入重視宗族血脈、自耕糧食與儒家禮教的古代中國時，出現了一連串真實衝突與制度演變！點庭院裡的六個生活現場，對比「早期印度既有基礎」與「漢地文化改編」。</p>

    <div class="play">
      <span class="scene-label-tag">現代繪本示意 × 六個生活角落前後對照（不把漢人或僧團刻板化）</span>
      <span class="kicker">探索進展：<strong id="s15-visited-count">1／6</strong> 個現場</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s15-china-arrival.webp" width="1200" height="675" loading="lazy" alt="行腳僧走入中國木門庭院，包含菜園、素食木桌與村民家屋（現代繪本原創插畫）">
            <div class="village-hotspots js-only" role="group" aria-label="點擊中國寺院村落的六個現場物件">
              <button type="button" class="hotspot-chip" data-cscene="filial" aria-pressed="true"><span>🏮 1. 父母祠堂</span><strong>離家出家 vs 孝道衝突</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="heir" aria-pressed="false"><span>🕯️ 2. 香火與祖宗</span><strong>不婚無後 vs 追薦超度</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="work" aria-pressed="false"><span>🌾 3. 菜園農田</span><strong>托缽化緣 vs 寺院農作</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="blessing" aria-pressed="false"><span>🙏 4. 門前祈福</span><strong>解脫輪迴 vs 消災延壽</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="food" aria-pressed="false"><span>🥢 5. 齋堂飯桌</span><strong>三淨肉古律 vs 全面吃素</strong></button>
              <button type="button" class="hotspot-chip" data-cscene="state" aria-pressed="false"><span>🏛️ 6. 官府門匾</span><strong>化外方外 vs 護國佛教</strong></button>
            </div>
          </div>
        </div>
        <div class="play-split-side">
          <span class="badge ok" id="s15-scene-badge">目前探索現場：1. 離家出家與孝道</span>
          <div class="drawer-bank" style="margin:10px 0">
            <div class="drawer-box"><strong>🇮🇳 早年印度經律基礎（非純漢地憑空發明）</strong><p class="small" id="s15-before-txt">早期《善生經》(DN 31/DA 16) 本就教導奉養父母五事；印度也早有施食亡者迴向福業觀念，並不是到中國才第一次出現「孝順」或「亡者」。</p></div>
            <div class="drawer-box is-active"><strong>🏮 進入中國社會後的制度重組</strong><p class="small" id="s15-after-txt">為回應儒家「不孝有三」質疑，更加強調「出家是大孝報親恩」並結合《盂蘭盆經》與祖先祭祀習俗。</p></div>
          </div>
          <p id="s15-out" class="result" role="status" aria-live="polite">點齊六個生活現場即可完成第 15 關文化適應對讀；注意不要把當代吃全素當成原始印度唯一規定，也別誣指印度早年佛教全無孝道。</p>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      <h3>素食制度演變實據（MN 55 三淨肉 → 6c 梁武帝 → 10c 漢地定型）</h3>
      <p>早期《中部・耆婆經》MN 55 明確允許未親眼看見、未聽聞、也不懷疑專為自己殺害的「三淨肉」（另律藏禁象馬狗蛇等肉類）。後來在漢傳因大乘不殺生思潮（如《大般涅槃經》）加上六世紀南朝梁武帝大力推行，經歷數百年僧團內激烈爭辯，才約在公元十世紀定型成為漢傳僧團全面素食常規（Kieschnick 2005；2025《Religions》研究）。所以「佛陀自始要求全體佛教徒終生全素」與「南傳吃三淨肉僧侶違犯古戒」均與早年文獻史實不符。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>DN 31 / DA 16、MN 55、Kieschnick (2005)、2025 梁武帝素食開源論文；報告第 11 章。</p>
      <a class="button secondary" href="./history-research.html#food-vinaya">看六項社會適應與吃素史原典對讀 →</a>
    </div>

    <nav class="station-nav" aria-label="第 15 關導覽"><p class="small">位置：第 15／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#texts">← 上一站</a><a class="button" href="#chan">下一站：一朵花與五類典籍比較工作台 →</a></div></nav>
  </div></section>`,

  // S16: P0 COMPLETE REBUILD — 5-Book Archival Shelf + True Dual A/B Book Comparator (ZERO fake 左頁/右頁)
  `<section id="chan" class="chapter theme-archive" data-station="16" tabindex="-1"><div class="container">
    <div class="kicker">第 16 關｜P0 重建文獻比較架 · 不再混稱書目年代或假扮書頁</div>
    <h2>一朵花的故事，在哪一本書裡？</h2>
    <p class="story-lead">「佛陀在靈鷲山舉起一朵花、唯獨大迦葉破顏微笑」與「印度二十八祖傳法」是最有名的禪宗故事。但翻開各朝代留存至今的實物寫本與宋代官刻燈錄時，這段故事究竟從什麼時代才完整出現在紙面上？</p>

    <div class="story-narrative">
      <h3>先讀懂禪宗史料的時間落差與研究界線（對應原始報告第12章）</h3>
      <p>史丹佛哲學百科與 John McRae 等學者研究指出：禪宗祖師世系是在中國禪宗逐步建立宗派認同時整理出來的，具有「確認法脈傳承、寺院正統與授課資格」的制度功能，但<strong>「具有制度功能」不等於編撰者出於惡意詐欺</strong>。早期《阿含》與 8–10 世紀敦煌寫本簡約《壇經》中尚未載入完整的拈花定型公案（請謹慎對讀檢索範圍，別宣稱看過千年全部遺失寫本）；801 年《寶林傳》今僅存殘卷；1004 年《景德傳燈錄》尚無定型情節；直到 1029 年編成／1036 年刊行的《天聖廣燈錄》才在官刻大書裡完整登場！</p>
    </div>

    <div class="play">
      <span class="scene-label-tag">現代書籍比對展架｜點選或切換放入比較欄 A 與比較欄 B（無實物真頁圖者誠實標示研究摘要與存取界線）</span>
      <span class="kicker">藏經閣五類文獻展品（已檢查：<strong id="s16-opened-count">1／5</strong> 類）</span>
      <div class="bookcase-shelves">
        <img class="stage-art" src="assets/history/illustrations/s16-song-library.webp" width="1200" height="675" loading="lazy" style="border-radius:10px;max-height:200px;margin-bottom:10px" alt="宋代書院木書架與桌上供奉一朵蓮花的示意情境（現代繪本原創插畫）">

        <div class="tab-row js-only" role="group" aria-label="決定下一本抽出的書籍要放進比較文獻 A 還是 B">
          <button type="button" data-s16target="A" aria-pressed="true">下一步選書放入：比較文獻 A</button>
          <button type="button" data-s16target="B" aria-pressed="false">下一步選書放入：比較文獻 B</button>
          <button type="button" id="s16-swap">⇄ 交換 A / B 位置</button>
          <button type="button" id="s16-clear-b">清除文獻 B（只看單一文獻）</button>
          <button type="button" id="s16-reset">重選回預設對比</button>
        </div>

        <div class="shelf-row js-only" role="group" aria-label="從木書架抽取五類文獻放到比較桌">
          <button type="button" class="book-spine" data-chan="early_agama" aria-pressed="true"><span class="actor-badge">1｜約前幾c口傳・漢譯4–5c</span><strong>早期阿含與尼柯耶</strong><small>檢索早傳經藏範圍</small></button>
          <button type="button" class="book-spine" data-chan="dunhuang" aria-pressed="false"><span class="actor-badge">2｜8–10世紀寫本家族</span><strong>唐代敦煌《壇經》等寫本</strong><small>IDP S.5475 封存防爬</small></button>
          <button type="button" class="book-spine" data-chan="baolin" aria-pressed="false"><span class="actor-badge">3｜801年成書（殘卷）</span><strong>《寶林傳》現存殘卷</strong><small>佚失卷數誠實保留</small></button>
          <button type="button" class="book-spine" data-chan="jingde" aria-pressed="false"><span class="actor-badge">4｜1004年北宋官修</span><strong>《景德傳燈錄》</strong><small>完整載付法卻未定型拈花</small></button>
          <button type="button" class="book-spine" data-chan="tiansheng_dafan" aria-pressed="false"><span class="actor-badge">5｜1029/1036刊 &amp; 宋後爭議經</span><strong>《天聖廣燈錄》與《決疑經》</strong><small>宋代定型登場與托名爭議</small></button>
        </div>

        <div id="s16-desk-region" class="s16-ab-grid js-only" role="region" aria-live="polite" aria-label="比較文獻 A 與比較文獻 B 工作台">
          <article class="s16-slot-card is-ready" id="s16-slot-a">
            <span class="badge ok" id="s16-a-tag">比較文獻 A</span>
            <h4 id="s16-a-title">早期《阿含經》與巴利尼柯耶</h4>
            <p class="small" id="s16-a-dates"><strong>時代與現存本年代：</strong>形成約公元前數世紀至部派口傳整理；現存漢譯為4–5世紀譯本，巴利寫本主要較晚。</p>
            <p class="small" id="s16-a-loc"><strong>定位與檢索範圍：</strong>SuttaCentral / CBETA 已檢索之四部尼柯耶與四阿含對應文本（非聲稱讀遍古代失傳異本）。</p>
            <p class="small" id="s16-a-body"><strong>記載實況：</strong>可見佛陀教導禪定正念與大迦葉事蹟，未見「靈山舉花、唯迦葉微笑」定型故事。</p>
            <p class="small" id="s16-a-limit"><strong>推論界線：</strong>早期已存經文裡沒寫這故事，不能單獨證明歷史上從未出現任何無言相契的教學；只顯示定型文字情節尚未寫入這批文獻。</p>
          </article>

          <article class="s16-slot-card is-ready" id="s16-slot-b">
            <span class="badge ok" id="s16-b-tag">比較文獻 B</span>
            <h4 id="s16-b-title">《天聖廣燈錄》(1029/1036) 與《大梵天王問佛決疑經》</h4>
            <p class="small" id="s16-b-dates"><strong>編成與刊行區別：</strong>《天聖廣燈錄》由李遵勗於 1029 年編纂、約 1036 年刊行；《決疑經》成書年代於宋以後備受學界爭議。</p>
            <p class="small" id="s16-b-loc"><strong>定位與檢索狀態：</strong>釋惠敏 (2013)、SEP《Chan Buddhism》（目前摘要與研究綜述核對；McRae/Welter 專書目錄限度明標）。</p>
            <p class="small" id="s16-b-body"><strong>記載實況：</strong>《天聖廣燈錄》首度在大型印刷燈錄中清楚出現「世尊在靈山會上拈花示眾…金色頭陀破顏微笑」完整公案！</p>
            <p class="small" id="s16-b-limit"><strong>推論界線：</strong>顯示該文學情節在北宋定型流布，不可推稱西元前已文字寫定；同時「晚出」不減其作為宗教哲學隱喻的價值。</p>
          </article>
        </div>

        <p id="s16-out" class="result" role="status" aria-live="polite">目前並排比較：「早期阿含（A）」與「北宋 1029/1036 天聖廣燈錄（B）」。試著點選 801 年《寶林傳》殘卷、敦煌寫本，或切換交換 A/B 位置，觀察時間線如何拉開！</p>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">後來刻本真跡照（絕非敦煌原本替身）</span>
        <h3>BnF 1310 年高麗木刻板《六祖壇經》</h3>
        <img src="assets/history/evidence/img05-platform-sutra-1310.jpg" width="900" height="785" loading="lazy" alt="法國國家圖書館藏1310年高麗木刻版六祖壇經對開頁" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">這是後世已增擴改寫的 <strong>1310 年木刻版</strong>！真正唐代敦煌《壇經》寫本藏於大英圖書館（IDP 設反爬蟲挑戰無法自動嵌圖，請見 <a href="https://idp.bl.uk/collection/C4D4682ACF944CAF9378F5C5701576A0/" target="_blank" rel="noopener noreferrer">IDP S.5475 官方頁面 ↗</a>）。</p>
      </article>
      <article class="card-box">
        <span class="tag">後世藝術作品（非寫實肖像）</span>
        <h3>雲谷等顏繪《達摩》掛軸（16–17世紀）</h3>
        <img src="assets/history/evidence/img06-bodhidharma-met.jpg" width="800" height="1067" loading="lazy" alt="十六至十七世紀日本畫家所作達摩掛軸水墨畫" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">大都會藝術博物館 CC0 影像。創作於達摩千年之後，屬於藝術敬意作品；達摩具歷史人物基礎，但相關神異傳說歷史證據低。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>SEP *Chan Buddhism*、釋惠敏 (2013《正觀》65)、McRae (2003)、Welter、IDP S.5475 &amp; BnF 1310。</p>
      <a class="button secondary" href="./history-research.html#flower-sermon">看燈錄跨版本研究、檢索範圍與正反見解 →</a>
    </div>

    <nav class="station-nav" aria-label="第 16 關導覽"><p class="small">位置：第 16／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#china">← 上一站</a><a class="button" href="#tibet">下一站：西藏檔案與信仰雙層拆解桌 →</a></div></nav>
  </div></section>`,

  // S17: Dual-Facet Tibet Clue Inspector (Peelable Transparent Overlay + Dark Himalaya Map + 7 Periods + 8 Claims)
  `<section id="tibet" class="chapter theme-atlas" data-station="17" tabindex="-1"><div class="container">
    <div class="kicker">第 17 關｜印度密教、地方文化互動、政治與秘密傳承邊界</div>
    <h2>哪些是歷史檔案，哪些屬信仰？</h2>
    <p class="story-lead">面對「桑耶寺建寺石碑」「伏藏發現」「轉世認證」與「1792 年金瓶掣籤」這類複合記載，不應該逼讀者硬塞進「全真或全假」！利用雙層透明檔案視窗，同時檢視歷史可查部分與無法實驗證的宗教信念。</p>

    <div class="play">
      <span class="scene-label-tag">Natural Earth 喜馬拉雅底圖（深色高對比）× 雙層透明檔案撕除檢視（兩者同時成立，絕不毀掉原卡）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage">
            <svg viewBox="0 0 800 300" role="img" aria-labelledby="s17-map-t s17-map-d">
              <title id="s17-map-t">印度後期寺院至西藏桑耶寺文化交會地圖</title>
              <desc id="s17-map-d">展示北印度寺院與西藏桑耶寺位置及跨山文化交通虛線。</desc>
              <rect class="atlas-sea" width="800" height="300" rx="12"/>
              <g transform="translate(110,-75) scale(1.1)">
                <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
              </g>
              <path class="map-route-accent" d="M346 176 Q380 148 412 128" stroke-width="3.5" stroke-dasharray="7 5"/>
              <circle cx="346" cy="176" r="8" fill="#F0C779" stroke="#101820" stroke-width="2"/>
              <circle cx="412" cy="128" r="9.5" fill="#A5E0C7" stroke="#101820" stroke-width="2.5"/>
              <g>
                <text class="map-label" x="210" y="186">北印度（7c起成熟密續＋大學院源頭）</text>
                <text class="map-label" x="428" y="132">西藏桑耶寺（約 779 年王室建寺）</text>
              </g>
            </svg>
          </div>
          <p id="s17-item-text" class="speech-bubble">題目 1：「西元 779 年吐蕃赤松德贊支持興建桑耶寺，留有同期石碑記錄建寺與法脈確立。」</p>
          <div class="drawer-bank" style="margin-top:10px">
            <div class="drawer-box is-active" id="s17-layer-arch"><strong>🏛️ 歷史檔案可查層</strong><p class="small" id="s17-layer-arch-txt">有約 779 年實地寺院建築史蹟與同時代吐蕃碑銘佐證政治支持。</p></div>
            <div class="drawer-box is-active" id="s17-layer-faith"><strong>🙏 宗教信念／秘密來源層</strong><p class="small" id="s17-layer-faith-txt">本項主要屬史冊與金石問題；而若涉蓮花生伏法神通則屬超經驗信仰領域。</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換四件藏傳複合主題">
            <button type="button" data-tibet-item="tb1" aria-pressed="true">1. 桑耶寺與石碑</button>
            <button type="button" data-tibet-item="tb2" aria-pressed="false">2. 藏譯保留印度失傳論典</button>
            <button type="button" data-tibet-item="tb3" aria-pressed="false">3. 伏藏傳統與藏傳內部辯論</button>
            <button type="button" data-tibet-item="tb4" aria-pressed="false">4. 活佛轉世與 1792 金瓶掣籤</button>
          </div>

          <div class="split-facets js-only" role="group" aria-label="同時標定可查檔案層與信仰層狀態">
            <div class="facet-col">
              <strong>🏛️ 歷史檔案層判斷：</strong>
              <div class="controls" style="margin-top:6px">
                <button type="button" data-tarch="has_arch" aria-pressed="false">具同時期文物或制度史料</button>
                <button type="button" data-tarch="late_record" aria-pressed="false">發現年代顯著晚於宣稱古源</button>
              </div>
            </div>
            <div class="facet-col">
              <strong>🙏 宗教信仰／難測層判斷：</strong>
              <div class="controls" style="margin-top:6px">
                <button type="button" data-tfaith="faith_present" aria-pressed="false">含轉世／秘密感應信念</button>
                <button type="button" data-tfaith="no_faith" aria-pressed="false">主要靠檔案法制，非神學驗證</button>
              </div>
            </div>
          </div>
          <div class="controls js-only">
            <button type="button" id="s17-peel-toggle" aria-pressed="false">移開／顯示信仰覆蓋層（保留歷史證據卡）</button>
          </div>
          <p id="s17-result" class="result" role="status" aria-live="polite">先挑主題，再同時判斷左邊可查檔案層與右邊宗教信仰層！注意：藏傳吸收地方苯教與山神文化屬於複雜「雙向互動」，絕不能說全部護法與密教儀式都是從苯教搬來。</p>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      <h3>西藏佛教 7–20 世紀八段政治轉折與八項主張評估（完整保存原始報告第13章）</h3>
      <div class="grid">
        <div class="card-box">
          <h4>桑耶寺與吐蕃七＋二十世紀時段</h4>
          <ul class="small">
            <li><strong>7–9c：</strong>吐蕃王室引進佛教，約 779 年赤松德贊建桑耶寺（現存當代重修面貌）。</li>
            <li><strong>9–12c：</strong>動盪後迎來後弘期，翻譯大量印度後期已失傳之中觀／因明與成熟密續（7c起在印度成熟，異於早期護持咒語）。</li>
            <li><strong>11–17c：</strong>形成多派；15c 格魯崛起、17c 結合蒙藏政教秩序與 1792 金瓶掣籤制度。</li>
            <li><strong>20c：</strong>經歷巨大政治衝突、制度毀損與海外流亡重整；Wedemeyer (2012) 提醒不應憑刻板印象將密教符號貶作迷信邪術。</li>
          </ul>
        </div>
        <div class="card-box">
          <span class="tag">現址實景（非8世紀古照）</span>
          <img src="assets/history/evidence/extra-samye.jpg" width="900" height="600" loading="lazy" alt="西藏桑耶寺當代重修建築外觀" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">藏傳內部歷史上（如薩迦班智達）也曾嚴肅辯論某些伏藏是否具真實印度來源；晚出不證全部蓄意偽造，亦不證秘密親授之歷史性。</p>
        </div>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Wedemeyer (2012)、Cambridge/OUP 西藏政教史摘要、薩迦班智達討論；報告第 13 章。</p>
      <a class="button secondary" href="./history-research.html#tibetan-lineages">看藏傳八期年表、伏藏爭議與研究界線 →</a>
    </div>

    <nav class="station-nav" aria-label="第 17 關導覽"><p class="small">位置：第 17／22 站</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#chan">← 上一站</a><a class="button" href="#politics">下一站：政治滅佛與存活者偏差 →</a></div></nav>
  </div></section>`,

  // S18: Vanishing Libraries Sandbox + ALL 11 Political Events + 7 India Decline Factors Table
  `<section id="politics" class="chapter theme-workshop" data-station="18" tabindex="-1"><div class="container">
    <div class="kicker">第 18 關｜政治與戰爭改變歷史 · 十一項大事件 × 印度衰退七大因素 × 存活者偏差</div>
    <h2>如果一座藏書館消失，歷史會少掉什麼？</h2>
    <p class="story-lead">如果一個地方原本並存十種傳承，戰火與封殺過後只剩兩種，後人能翻到的史書自然全是以那兩家為中心——這叫「存活者偏差」。操縱模擬藏經燈滅燈亮看看，再對照下方真實的 11 次政治衝擊與印度衰退七原因！</p>

    <div class="play">
      <span class="scene-label-tag">教學模擬模型（亮燈／熄燈純為示意，不代表真實歷史損失百分比或單一成因！）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:12px">
            <div class="repo-grid">
              <div class="repo-card" id="s18-box-india"><strong>🏛️ 北印那爛陀等大寺</strong><p class="small">樹皮與棕櫚葉寫本</p><span class="badge warn" id="s18-st-india">戰火摧毀風險</span></div>
              <div class="repo-card" id="s18-box-sl"><strong>🏝️ 斯里蘭卡海島寺院</strong><p class="small">跨區援救與 12c 重整</p><span class="badge" id="s18-st-sl">看條件變化</span></div>
              <div class="repo-card" id="s18-box-china"><strong>📜 宋刻《開寶藏》</strong><p class="small">皇家入藏書目篩選</p><span class="badge ok" id="s18-st-china">入選刻板保留</span></div>
              <div class="repo-card" id="s18-box-dunhuang"><strong>🏜️ 敦煌・石經與外譯</strong><p class="small">異地封存與跨國複本</p><span class="badge" id="s18-st-dunhuang">看條件變化</span></div>
            </div>
          </div>
          <p id="s18-out" class="result" role="status" aria-live="polite"></p>
        </div>
        <div class="play-split-side">
          <div class="checks js-only">
            <label><input type="checkbox" data-pol="war" checked><span>戰火、外敵攻打或政權拆廟滅佛</span></label>
            <label><input type="checkbox" data-pol="elite"><span>大寺院仰賴王室土地與菁英支持、漸與民間疏離</span></label>
            <label><input type="checkbox" data-pol="canon" checked><span>朝廷編《開寶藏》依目錄挑選刊刻（未收者易失傳）</span></label>
            <label><input type="checkbox" data-pol="copy"><span>多地傳抄複本、石刻《房山石經》或出海跨區接力</span></label>
          </div>
          <div class="controls js-only" style="margin-top:8px"><button type="button" id="s18-reset">全部重設重看</button></div>
        </div>
      </div>
    </div>

    <div class="story-narrative">
      <h3>真實史料｜十一次政治歷史大事件 × 印度北傳衰退七因素（對應原始報告第14章）</h3>
      <div class="table-wrap"><table role="table"><caption>一、影響經典留存與傳承強度的 11 項代表性政治歷史事件</caption><thead><tr><th>地區事件與時間</th><th>實際造成的制度或文獻後果</th></tr></thead><tbody>
        <tr><th data-label="印度前3c">阿育王支持（前 3 世紀）</th><td data-label="後果">大幅提升傳播網絡與早期制度化程度</td></tr>
        <tr><th data-label="北魏北周唐">三武滅佛（北魏 446・北周 574・唐會昌 845）</th><td data-label="後果">寺院裁撤沒收、僧尼還俗、大量書卷失散</td></tr>
        <tr><th data-label="錫蘭12c">斯里蘭卡統合（12 世紀）</th><td data-label="後果">大寺派獲王權獨大地位，另兩派失去獨立機構</td></tr>
        <tr><th data-label="北印11-13c">印度北傳大寺衰退（11–13 世紀）</th><td data-label="後果">高等教育、寫經與僧伽師承核心網絡瓦解</td></tr>
        <tr><th data-label="太平文革">太平天國（1850–64）＆ 文化大革命（1966–76）</th><td data-label="後果">宗教建築文物遭重創，戰後與開放後歷經重建</td></tr>
        <tr><th data-label="明治殖民泰法">日本神佛分離（1868）・英殖民錫緬（19c）・泰國僧團法（1902）</th><td data-label="後果">徹底重塑寺院產權、民族認同與國家行政管制</td></tr>
      </tbody></table></div>

      <div class="grid">
        <div class="card-box">
          <h4>印度佛教衰微的七項結構因素（Fogelin 等）</h4>
          <p class="small">絕不可單因歸罪「穆斯林軍隊毀寺」或任單一族群宗教！必須綜合：① 軍事破壞；② 王室贊助資源轉向；③ 大寺過度集中土地資源；④ 與印度教融合及儀式競爭；⑤ 商業城市格局變遷；⑥ 菁英寺院疏離普通百姓；⑦ 師承抄經網絡瓦解（局部社群後仍續存）。</p>
          <img src="assets/history/evidence/img07-nalanda.jpg" width="900" height="613" loading="lazy" alt="印度比哈爾邦那爛陀大寺遺址磚造建築" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        </div>
        <div class="card-box">
          <h4>那爛陀與超戒寺遺址提醒</h4>
          <img src="assets/history/evidence/img08-vikramashila.jpg" width="900" height="600" loading="lazy" alt="印度超戒寺考古遺址與傾倒石柱" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
          <p class="small">兩處遺址證明大規模佛教教學基地確曾遭破壞與荒廢；但單憑「找不到資料」不是歸零證明，歷史學研究也時刻伴隨存世偏差。</p>
        </div>
      </div>
    </div>

    <div class="source-door">
      <p>📖 <strong>主張精確出處：</strong>Lars Fogelin (2015 OUP 摘要)、Tansen Sen (2015)、CHIBS《開寶藏》(971–983) 研究；報告第 14 章。</p>
      <a class="button secondary" href="./history-research.html#india-decline">看十一事件明細與印度衰退七因子研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 18 關導覽"><p class="small">位置：第 18／22 站 · 第三區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到四區地圖</a><a class="button secondary" href="#tibet">← 上一站</a><a class="button" href="#japan">進入第四區：近現代與臺灣 →</a></div></nav>
  </div></section>`
];
