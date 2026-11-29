// Act 2 (Stations 08–12): Upgraded Archaeological Epigraphy, Step-by-Step Oral Lab, Dynamic Natural Earth Map, Jigsaw & Maritime Relay
import { ASIA_LAND_PATH, ASIA_LAKES_PATH, ASIA_PLACES } from "./asia-map-data.mjs";

const p = ASIA_PLACES;

export const ACT2_STATIONS = [
  // S08: Archaeological Epigraphy Magnifier (NO overlay covering script; verified Hultzsch/Salomon coordinates only)
  `<section id="evidence" class="chapter theme-archive" data-station="8" tabindex="-1"><div class="container">
    <div class="kicker">第 08 關 · 真實古物放大尋寶</div>
    <h2>不靠傳說，石柱和樹皮講什麼？</h2>
    <p class="story-lead">如果不要只靠後人說的故事，世界上到底找不找得到真的摸得著、能測年代的佛教古董？點選博物館真實照片上的已知行次與研究定位，自己放大仔細看！</p>

    <div class="play">
      <span class="kicker">博物館古物查驗台 · 上方先看清文物年代與拍照年代，下面直接點選行次放大檢視</span>
      <div class="tab-row js-only" role="group" aria-label="選擇五張博物館真跡照片">
        <button type="button" data-artifact="lumbini" aria-pressed="true">1. 誕生地石柱刻字</button>
        <button type="button" data-artifact="bhabra" aria-pressed="false">2. 點名推薦七部經石刻</button>
        <button type="button" data-artifact="nigali" aria-pressed="false">3. 紀念更早佛陀石柱</button>
        <button type="button" data-artifact="sarnath" aria-pressed="false">4. 不准分裂僧團告示</button>
        <button type="button" data-artifact="gandhara" aria-pressed="false">5. 寫在樺樹皮上的古經</button>
      </div>

      <div class="play-split">
        <div class="play-split-main">
          <!-- External metadata banner strictly OUTSIDE image frame (no text/badges on top of inscription photo) -->
          <div class="ep-top-meta" id="viewer-meta-banner">
            <span class="badge ok" id="viewer-obj-date">文物年代：約西元前 249 年（阿育王在位第 20 年）</span>
            <span class="badge" id="viewer-photo-date">影像來源：1896 年印度考古調查局檔案照（網頁縮放檢視，未塗改原字）</span>
          </div>

          <figure class="artifact-fig" style="margin-top:0">
            <div class="artifact-stage" id="viewer-stage" tabindex="0" aria-label="博物館照片放大區，可使用焦點按鈕或放大縮小按鈕觀察">
              <img id="viewer-img" data-fallback src="assets/history/evidence/img01-rummindei-inscription.jpg" width="1000" height="662" loading="lazy" alt="1896年印度考古調查局拍攝的藍毘尼阿育王石柱五行婆羅米文石刻近照">
              <div class="img-fallback" id="viewer-fallback" hidden>
                <p><strong>照片暫時載入不到。</strong></p>
                <p>您仍可直接點選右側官方館藏連結查閱原典資料。</p>
              </div>
            </div>
            <figcaption>
              <p id="viewer-obs"><strong>目前檢視範圍：</strong>五行完整石刻全圖（從上往下數共有五排婆羅米文字；文字區域未蓋任何遮罩）。</p>
              <p id="viewer-limit" class="small">證據範圍：證實西元前三世紀已認定藍毘尼是「釋迦牟尼佛」誕生地並獲減稅；沒寫確切出生年份或走七步神話。</p>
            </figcaption>
          </figure>
        </div>

        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="切換原圖或局部細節">
            <button type="button" id="viewer-fullview" aria-pressed="true">查看完整原圖（100%）</button>
            <button type="button" id="viewer-zoom-in">放大細節 ＋</button>
            <button type="button" id="viewer-zoom-out">縮小 −</button>
            <button type="button" id="viewer-pan-left">← 往左移</button>
            <button type="button" id="viewer-pan-right">往右移 →</button>
          </div>
          <p id="viewer-zoom-status" class="small" role="status" aria-live="polite">目前縮放：100%（完整原圖）</p>

          <p class="small" style="margin:10px 0 4px"><strong>依可靠轉寫點選局部位置直接放大（無法精確單字定位者只提供全版或明確行號）：</strong></p>
          <div id="viewer-hotspots" class="ep-hotspot-bar js-only" role="group" aria-label="點選已核對的碑文位置放大閱讀">
            <!-- Populated dynamically per artifact by history.js -->
          </div>

          <div class="note" id="viewer-spot-detail" role="status" aria-live="polite">
            <strong id="viewer-spot-title">藍毘尼石柱五整行轉寫導覽</strong>
            <p id="viewer-spot-translit" class="small" style="margin:4px 0">依 Hultzsch (1925) *Inscriptions of Asoka* 轉寫核對：點選上面按鈕直接把鏡頭推近該行刻字。</p>
            <p id="viewer-spot-plain" style="margin:4px 0">目前展示五行全景。第 2 行右側明確刻有「此處誕生了釋迦牟尼佛（hida budhe jāte sakyamunī ti）」。</p>
          </div>

          <p class="small" style="margin-top:8px">
            <a id="viewer-archive-link" class="button secondary" href="https://commons.wikimedia.org/wiki/File:Rummindei_Ashoka_inscription.jpg" target="_blank" rel="noopener noreferrer">前往原始公開館藏／圖版頁面 ↗</a>
          </p>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">真實歷史老照片</span>
        <h3>藍毘尼的石柱現場</h3>
        <img src="assets/history/evidence/img01-lumbini-pillar.jpg" width="800" height="961" loading="lazy" alt="1896年拍攝的藍毘尼石柱全景老照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">文物：約前 249 年石柱；照片：1896 年考古隊拍攝（公開版權圖檔縮放展示）。證實孔雀王朝官方立柱紀念出生地。</p>
      </article>
      <article class="card-box">
        <span class="tag">兩千歲樺樹皮真跡</span>
        <h3>大犍陀羅的樹皮古經</h3>
        <img src="assets/history/evidence/img02-gandhara-bl-or14915.jpg" width="1000" height="667" loading="lazy" alt="大英圖書館收藏的西元一世紀犍陀羅語樺樹皮古寫本殘片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">文物：約西元 1 世紀（BL Or. 14915 CC0 影像）。美國國會圖書館亦有類似藏品（因系統防自動化擷取未直接嵌圖，可點往 <a href="https://www.loc.gov/item/2018305008/" target="_blank" rel="noopener noreferrer">國會圖書館官方頁面 ↗</a>）。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>這些古物研究從哪裡來？</strong>來自孔雀王朝阿育王石刻實物報告（Hultzsch 1925）與大英圖書館／雪梨大學犍陀羅寫本測年計畫。</p>
      <a class="button secondary" href="./history-research.html#ashoka-inscriptions">看四座石刻＋古寫本完整考證 →</a>
    </div>

    <details class="story-more">
      <summary>想再多看一點：石柱和傳說寫經時間差在哪？</summary>
      <p class="small">斯里蘭卡流傳編年史主張前 1 世紀已開始書寫三藏，但該批前 1 世紀原本並未留存於世。目前學者能直接拿到手裡測年、還看得到墨跡的實物寫本，大約出自西元前 1 世紀到西元 1 世紀以降的大犍陀羅樺樹皮手稿。</p>
      <div class="table-wrap"><table role="table"><caption>阿育王四處石刻能證明什麼、又不能亂猜什麼</caption><thead><tr><th>石頭刻字</th><th>這塊石頭真的有講的事</th><th>不能多猜的範圍</th></tr></thead><tbody>
        <tr><th data-label="石刻">藍毘尼石柱</th><td data-label="能證">西元前三世紀國王認定這裡是佛陀誕生聖地。</td><td data-label="限制">沒寫誕生哪一年，也沒寫走七步神話。</td></tr>
        <tr><th data-label="石刻">拜拉特石刻</th><td data-label="能證">第 6 行等處推薦大家多讀七段經法（含羅睺羅教誡）。</td><td data-label="限制">不證明當時整套大藏經已一字不改定本。</td></tr>
        <tr><th data-label="石刻">禁止分裂石柱</th><td data-label="能證">當時國王親自以行政命令維護僧團秩序。</td><td data-label="限制">不獨立證明後代編年史第三次結集全部細節。</td></tr>
        <tr><th data-label="石刻">尼迦利石柱</th><td data-label="能證">當時人們已經擴建並參拜過去佛（拘那含佛）佛塔。</td><td data-label="限制">不證明過去諸佛神話傳記為歷史事實。</td></tr>
      </tbody></table></div>
    </details>

    <nav class="station-nav" aria-label="第 8 關導覽"><p class="small">目前第 8／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#truth">← 上一關</a><a class="button" href="#transmission">下一關：兩千年的傳話遊戲 →</a></div></nav>
  </div></section>`,

  // S09: Oral Transmission Step-by-Step Relay Lab (Same sentence across modes + layered characters + Allon 2022 PMC8789374)
  `<section id="transmission" class="chapter theme-storybook" data-station="9" tabindex="-1"><div class="container">
    <div class="kicker">第 09 關 · 口耳相傳的時代怎麼保持重點？</div>
    <h2>榕樹下的步驟式傳話實驗</h2>
    <p class="story-lead">早年在寫本尚未普遍流傳前（甚至在西元前1世紀左右陸續出現手寫卷軸前後的一段長時期），教導主要仰賴僧團口耳相傳。試著用<strong>同一句示範原話</strong>一位一位傳下去，親眼比較「一個人悄悄傳」跟「一大群人一起合誦對詞」差在哪！</p>

    <div class="play">
      <span class="kicker">教學機制模擬（下方句子與變化僅幫助想像機制，不代表古代文獻實際失真比例！）</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage">
            <img class="stage-art" src="assets/history/illustrations/s09-village-circle.webp" width="1200" height="675" loading="lazy" style="max-height:220px" alt="陽光透進大榕樹林，五位僧侶與村民圍坐草蓆上口耳相傳與核對經典（現代繪本插畫）">
            <div class="stage-top-bar">
              <span class="badge ok" id="s09-mode-pill">模式一｜一個人悄悄傳話（目前：第 1／5 人）</span>
              <span class="badge" id="s09-diff-badge">目前字詞對照：原句完整</span>
            </div>
            <div class="relay-chain js-only" role="group" aria-label="點擊五位傳話者查看當下記憶">
              <button type="button" class="relay-person is-current" data-ridx="0" aria-pressed="true"><span class="relay-avatar">1</span><strong>起點第1人</strong><span class="relay-link-badge" id="s09-st-0">剛講完原句</span></button>
              <button type="button" class="relay-person" data-ridx="1" aria-pressed="false"><span class="relay-avatar">2</span><strong>第2人</strong><span class="relay-link-badge" id="s09-st-1">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="2" aria-pressed="false"><span class="relay-avatar">3</span><strong>第3人</strong><span class="relay-link-badge" id="s09-st-2">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="3" aria-pressed="false"><span class="relay-avatar">4</span><strong>第4人</strong><span class="relay-link-badge" id="s09-st-3">還沒輪到</span></button>
              <button type="button" class="relay-person" data-ridx="4" aria-pressed="false"><span class="relay-avatar">5</span><strong>終點第5人</strong><span class="relay-link-badge" id="s09-st-4">還沒輪到</span></button>
            </div>
          </div>

          <div class="note" style="margin-top:8px">
            <p class="small" style="margin:0 0 4px"><strong>統一示範起始原句：</strong>「先想想，這件事會不會傷害別人。」</p>
            <p id="s09-heard-sentence" style="font-size:1.06em;font-weight:750;margin:4px 0" role="status" aria-live="polite">第 1 人目前記得：先想想，這件事會不會傷害別人。</p>
            <p id="s09-step-note" class="small" style="margin:4px 0 0">按下右方「傳給下一個人」，看句子經過每一位人物時發生了什麼變化！</p>
          </div>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="切換四種傳遞機制模式">
            <button type="button" data-txmode="whisper" aria-pressed="true">1. 一個人悄悄傳</button>
            <button type="button" data-txmode="chorus" aria-pressed="false">2. 一群人一起合誦對詞</button>
            <button type="button" data-txmode="translate" aria-pressed="false">3. 翻譯成別種語言</button>
            <button type="button" data-txmode="expand" aria-pressed="false">4. 教學整理慢慢增補</button>
          </div>

          <div class="controls js-only" style="margin-top:10px">
            <button type="button" class="button" id="s09-next-person">傳給下一個人 →</button>
            <button type="button" id="s09-compare-btn" aria-pressed="false">並排比較四種終點結果</button>
            <button type="button" id="s09-reset">重新開始</button>
          </div>

          <div id="s09-compare-box" class="drawer-bank" hidden style="margin-top:10px">
            <div class="drawer-box"><strong>耳語模式終點</strong><p class="small">「照自己開心就好，別故意找人麻煩。」（原來的反思標準不見了）</p></div>
            <div class="drawer-box is-active"><strong>集體合誦終點</strong><p class="small">「先想想，這件事會不會傷害別人。」（旁人互揪漏字救回 ✓）</p></div>
            <div class="drawer-box"><strong>跨語翻譯終點</strong><p class="small">同樣原意在中文／英文常借不同詞義切角來翻譯</p></div>
            <div class="drawer-box"><strong>增補套語終點</strong><p class="small">核心還在，但多了整齊排比與分類標籤</p></div>
          </div>

          <p id="s09-out" class="result" role="status" aria-live="polite">按「傳給下一個人」走完 5 個人，馬上比得出單人口傳跟集體對詞背誦的差距！</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>學者實際比對的結論：保住大骨幹跟後來慢慢改寫，兩件事同時發生！</h3>
      <p>口傳研究者 Alexander Wynne (2004) 指出，古代僧團像合唱團定期對唱互抓漏字，確實守住了核心結構；而 Mark Allon (2022, PMC8789374) 直接拿巴利本、犍陀羅語、漢譯與藏譯對照也證實，裡面照樣出現換字、整齊排比公式擴編與人物細節遷移——所以<strong>背得很整齊，不等於一句都沒多加過。</strong></p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段研究從哪裡來？</strong>整合 Mark Allon (2022) 全文開放論文（PMC8789374）與 Wynne (2004) 口傳記憶研究。</p>
      <a class="button secondary" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8789374/" target="_blank" rel="noopener noreferrer">看 Allon (2022) 開放全文 ↗</a>
      <a class="button secondary" href="./history-research.html#oral-transmission">進本站研究詳頁對讀 →</a>
    </div>

    <details class="story-more">
      <summary>想再多看一點：還有哪 11 種生活現實會悄悄改變流傳下來的書？</summary>
      <p class="small">記住一個視角盲點：如果十個派別中有八個失傳，剩下兩家彼此很像，不代表當年原本就只有這兩家（俗稱「存活者偏差」）。</p>
      <div class="table-wrap"><table role="table"><caption>讓古代文獻慢慢產生變化的十一種力量</caption><thead><tr><th>影響原因</th><th>可能讓後來的人看到什麼變化</th></tr></thead><tbody>
        <tr><th data-label="原因">口耳傳很久</th><td data-label="變化">容易掉字、記錯，或是用好背的固定模板越補越長</td></tr>
        <tr><th data-label="原因">換成別的語言文字</th><td data-label="變化">原本的意思被借用新語言的習慣來理解</td></tr>
        <tr><th data-label="原因">不同派別彼此競爭</th><td data-label="變化">各自加上支持自己的故事；消失的派別常只剩對手批評的紀錄</td></tr>
        <tr><th data-label="原因">國王跟官府介入</th><td data-label="變化">挑自己喜歡的保存或統合整理</td></tr>
        <tr><th data-label="原因">打仗與災禍</th><td data-label="變化">廟宇被燒，住那裡的人跟書一起消失</td></tr>
        <tr><th data-label="原因">寺廟經濟與當地習俗</th><td data-label="變化">祈福、孝親與喪禮儀軌結合在地需求增加</td></tr>
        <tr><th data-label="原因">近代碰上科學與殖民</th><td data-label="變化">常被重新表述為理性心理減壓哲學</td></tr>
      </tbody></table></div>
    </details>

    <nav class="station-nav" aria-label="第 9 關導覽"><p class="small">目前第 9／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#evidence">← 上一關</a><a class="button" href="#history">下一關：兩千五百年的地圖旅行 →</a></div></nav>
  </div></section>`,

  // S10: Event-Driven Natural Earth Asia Interactive Explorer (No static fixed fake shared corridors!)
  `<section id="history" class="chapter theme-atlas" data-station="10" tabindex="-1"><div class="container">
    <div class="kicker">第 10 關 · 由歷史事件驅動的亞洲地圖</div>
    <h2>兩千五百年的亞洲探索之旅</h2>
    <p class="story-lead">每一個時代只畫出「當時真的有文獻／考古根據的事件與傳遞方向」！如果兩件事只是剛好在同年代各自發生（像中世紀東南亞與日本），地圖不會畫條線把它們連在一起。點選城市地標也能直接打開事件檔案！</p>

    <div class="play">
      <span class="kicker">Natural Earth 1:50m 現代真實海岸底圖（非古代國界）× 事件驅動標點</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage">
            <svg id="s10-atlas-svg" viewBox="0 0 800 500" role="img" aria-labelledby="s10-map-t s10-map-d">
              <title id="s10-map-t">佛教兩千五百年事件驅動亞洲真實地圖</title>
              <desc id="s10-map-d">採用 Natural Earth 1:50m 陸地與湖泊輪廓，隨所選時代動態繪製當期實證地點與具有文獻依據的傳播方向。</desc>
              <rect class="atlas-sea" width="800" height="500" rx="12"/>
              <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
              <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>

              <!-- Dynamically populated ONLY for the active period's documented routes & places -->
              <g id="s10-dynamic-routes" pointer-events="none"></g>

              <!-- Interactive clickable location landmarks -->
              <g font-size="11.5" font-weight="750" fill="#243330">
                <g class="map-pin" id="pin-lumbini" data-pin="lumbini" tabindex="0"><circle cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.lumbini[0]-10}" y="${p.lumbini[1]-8}" text-anchor="end">藍毘尼</text></g>
                <g class="map-pin" id="pin-magadha" data-pin="magadha" tabindex="0"><circle cx="${p.magadha[0]}" cy="${p.magadha[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.magadha[0]+8}" y="${p.magadha[1]+14}">摩揭陀／那爛陀</text></g>
                <g class="map-pin" id="pin-gandhara" data-pin="gandhara" tabindex="0"><circle cx="${p.gandhara[0]}" cy="${p.gandhara[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.gandhara[0]+8}" y="${p.gandhara[1]+4}">大犍陀羅</text></g>
                <g class="map-pin" id="pin-anuradhapura" data-pin="anuradhapura" tabindex="0"><circle cx="${p.anuradhapura[0]}" cy="${p.anuradhapura[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.anuradhapura[0]+8}" y="${p.anuradhapura[1]+4}">斯里蘭卡</text></g>
                <g class="map-pin" id="pin-bhutan" data-pin="bhutan" tabindex="0"><circle cx="${p.bhutan[0]}" cy="${p.bhutan[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.bhutan[0]-8}" y="${p.bhutan[1]+14}" text-anchor="end">不丹</text></g>
                <g class="map-pin" id="pin-samye" data-pin="samye" tabindex="0"><circle cx="${p.samye[0]}" cy="${p.samye[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.samye[0]+8}" y="${p.samye[1]-4}">西藏桑耶寺</text></g>
                <g class="map-pin" id="pin-dunhuang" data-pin="dunhuang" tabindex="0"><circle cx="${p.dunhuang[0]}" cy="${p.dunhuang[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.dunhuang[0]+8}" y="${p.dunhuang[1]+4}">敦煌</text></g>
                <g class="map-pin" id="pin-mandalay" data-pin="mandalay" tabindex="0"><circle cx="${p.mandalay[0]}" cy="${p.mandalay[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.mandalay[0]+8}" y="${p.mandalay[1]+4}">緬甸曼德勒</text></g>
                <g class="map-pin" id="pin-ayutthaya" data-pin="ayutthaya" tabindex="0"><circle cx="${p.ayutthaya[0]}" cy="${p.ayutthaya[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.ayutthaya[0]+8}" y="${p.ayutthaya[1]+4}">泰國阿瑜陀耶</text></g>
                <g class="map-pin" id="pin-changan" data-pin="changan" tabindex="0"><circle cx="${p.changan[0]}" cy="${p.changan[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.changan[0]-8}" y="${p.changan[1]-8}" text-anchor="end">長安</text></g>
                <g class="map-pin" id="pin-nanjing" data-pin="nanjing" tabindex="0"><circle cx="${p.nanjing[0]}" cy="${p.nanjing[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.nanjing[0]+8}" y="${p.nanjing[1]-4}">建康(南京)</text></g>
                <g class="map-pin" id="pin-taipei" data-pin="taipei" tabindex="0"><circle cx="${p.taipei[0]}" cy="${p.taipei[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.taipei[0]+8}" y="${p.taipei[1]+4}">臺灣</text></g>
                <g class="map-pin" id="pin-kyoto" data-pin="kyoto" tabindex="0"><circle cx="${p.kyoto[0]}" cy="${p.kyoto[1]}" r="5" fill="#fffdf7" stroke="#243330" stroke-width="1.8"/><text x="${p.kyoto[0]+8}" y="${p.kyoto[1]+4}">京都・日本</text></g>
              </g>

              <circle id="s10-map-ring" pointer-events="none" cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="22" fill="#e6a23c" fill-opacity="0.22" stroke="#b36500" stroke-width="2.5" stroke-dasharray="4 3"/>
              <circle id="s10-map-dot" pointer-events="none" cx="${p.lumbini[0]}" cy="${p.lumbini[1]}" r="10.5" fill="#d97706" stroke="#fffdf7" stroke-width="2.5"/>
              <circle id="s10-map-dot2" pointer-events="none" cx="${p.magadha[0]}" cy="${p.magadha[1]}" r="8.5" fill="#15803d" stroke="#fffdf7" stroke-width="2" opacity="1"/>
              <rect x="14" y="454" width="772" height="32" rx="8" fill="#182b27" fill-opacity="0.9"/>
              <text id="s10-era-note-svg" x="400" y="475" text-anchor="middle" fill="#fffdf7" font-size="12" font-weight="700">僅顯示當期具歷史根據的地點；無實證直接連結者不畫連線</text>
            </svg>
            <div class="stage-overlay-row">
              <span class="badge ok" id="s10-time">西元前 600–400 年（第 1／12 站）</span>
              <button type="button" id="s10-autoplay" class="js-only" aria-pressed="false">▶ 沿時間軸播放</button>
              <button type="button" id="s10-labels-toggle" class="js-only" aria-pressed="false">顯示所有地名</button>
            </div>
          </div>
        </div>

        <div class="play-split-side">
          <label class="js-only" for="s10-slider"><b>拉動時光軸，或直接點地圖上任一地點圓點查看檔案：</b></label>
          <input class="js-only" id="s10-slider" type="range" min="0" max="11" value="0">
          <div class="controls js-only">
            <button type="button" id="s10-prev">← 上一個時代</button>
            <button type="button" id="s10-next">下一個時代 →</button>
          </div>
          <div class="tab-row js-only" role="group" aria-label="直接跳到關鍵時期">
            <button type="button" data-era="0" aria-pressed="true">前5世紀｜佛陀活動帶</button>
            <button type="button" data-era="2" aria-pressed="false">前3世紀｜阿育王石刻</button>
            <button type="button" data-era="4" aria-pressed="false">1世紀｜犍陀羅寫本</button>
            <button type="button" data-era="10" aria-pressed="false">1753–19世紀｜泰錫跨海・緬碑</button>
            <button type="button" data-era="11" aria-pressed="false">現代｜臺灣與不丹</button>
          </div>
          <div class="result" role="status" aria-live="polite">
            <strong id="s10-title"></strong>
            <p id="s10-info" style="margin:6px 0"></p>
            <p id="s10-meta-line" class="small" style="margin:6px 0 0"></p>
          </div>
          <div id="s10-pin-card" class="note" style="margin-top:10px" role="status" aria-live="polite">
            <strong>📍 地點卡片：點擊地圖上任意城市圓點即可切換地點真實檔案與對應研究！</strong>
            <p id="s10-pin-body" class="small" style="margin:4px 0 0">提醒：摩揭陀（前5世紀沙門活動帶）與同一省份的那爛陀大寺（西元5–12世紀大型磚造大學）相差將近一千年，不可混為同一時代現場。</p>
            <p style="margin:6px 0 0"><a id="s10-pin-link" href="./history-research.html#chronology">查看歷史佛陀年代與時期研究 →</a></p>
          </div>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>兩點地圖誠實提醒（別被漂亮底圖誤導！）</h3>
      <p>第一，這張底圖使用現代 Natural Earth 海岸線，<strong>不代表古代王國邊界</strong>；第二，只在同一地區確實留下交通或傳戒紀錄（如前 3 世紀往斯里蘭卡、429/433 年渡海到南京、1753 年從泰國阿瑜陀耶搭船赴斯里蘭卡）才畫出虛線走廊；同時發生的不同區域（如 12–16 世紀日本與東南亞）互不連成單線！</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這份年代與歷史評估從哪裡來？</strong>整合歷史佛陀研究（SEP、Bechert／Gombrich）與十二時期史料比對。</p>
      <a class="button secondary" href="./history-research.html#chronology">看歷史佛陀生平證據與結集考證 →</a>
    </div>

    <details class="story-more">
      <summary>想再多查詳細資料：佛陀生平九項說法的證據高低</summary>
      <div class="table-wrap"><table role="table"><caption>關於釋迦牟尼生平，哪些比較穩、哪些沒證據？</caption><thead><tr><th>常聽到的說法</th><th>現在找到的證據夠嗎</th></tr></thead><tbody>
        <tr><th data-label="說法">確實有位叫喬達摩的修行老師</th><td data-label="證據">高</td></tr>
        <tr><th data-label="說法">活動在北印度和今天尼泊爾南邊</th><td data-label="證據">高</td></tr>
        <tr><th data-label="說法">建立出家人團體教大家脫離痛苦</th><td data-label="證據">高</td></tr>
        <tr><th data-label="說法">29歲出家、35歲覺悟、80歲過世</th><td data-label="證據">傳統說法，沒辦法找到當年出生證明</td></tr>
        <tr><th data-label="說法">出生馬上走七步講話</th><td data-label="證據">找不到歷史證據</td></tr>
        <tr><th data-label="說法">後代佛傳寫的每句對白都是真錄音</th><td data-label="證據">不能當成一字不差的錄音紀錄</td></tr>
      </tbody></table></div>
    </details>

    <nav class="station-nav" aria-label="第 10 關導覽"><p class="small">目前第 10／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#transmission">← 上一關</a><a class="button" href="#branches">下一關：三條大河的真實拼圖 →</a></div></nav>
  </div></section>`,

  // S11: Genuine Interlocking Jigsaw + Parallel Clause Matcher (Preserving textual variants & missing witnesses)
  `<section id="branches" class="chapter theme-atlas" data-station="11" tabindex="-1"><div class="container">
    <div class="kicker">第 11 關 · 把各派古書真正的句子拼在一起！</div>
    <h2>三個古老傳承，拼得出共通的核心嗎？</h2>
    <p class="story-lead">大家常吵到底南傳、漢傳還是藏傳誰才是原版！拿真實平行的早年經典《無我相經》（SN 22.59 與漢譯《雜阿含》SA 34）和其他早期語系古本當場來拼圖：找得出相通的接縫，也要誠實保留文字差異與未取得原本的缺口！</p>

    <div class="play">
      <span class="kicker">真實經典互動拼圖盤 · 點三塊古本拼圖把線索放進來，同時看「吻合處」和「不能刪掉的差異」</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="story-stage" style="padding:10px">
            <svg id="s11-jigsaw-svg" class="jigsaw-svg" viewBox="0 0 660 230" role="img" aria-labelledby="s11-jig-t s11-jig-d">
              <title id="s11-jig-t">巴利文、古代漢譯與其他古本經典平行對應拼圖</title>
              <desc id="s11-jig-d">三片互鎖但各自獨立的拼圖代表巴利本 SN 22.59、漢譯 SA 34 與犍陀羅／梵藏其他古本，接縫處對應共通教義核心，同時各自保留文獻異文與斷簡缺口。</desc>
              <rect width="660" height="230" rx="10" fill="var(--bg)"/>
              <!-- Left Piece: Pali -->
              <g class="jigsaw-slot" id="s11-svg-pali" data-piece="pali" tabindex="0">
                <path d="M24 35 H200 V92 C226 92 226 138 200 138 V195 H24 Z" fill="#155b4c" fill-opacity="0.16" stroke="#155b4c" stroke-width="3"/>
                <text x="112" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">巴利文古本</text>
                <text id="s11-svg-pali-st" x="112" y="130" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">SN 22.59 · 已點擊線索 ✓</text>
              </g>
              <!-- Center Piece: Chinese -->
              <g class="jigsaw-slot" id="s11-svg-han" data-piece="han" tabindex="0">
                <path d="M214 35 H422 V92 C448 92 448 138 422 138 V195 H214 V138 C240 138 240 92 214 92 Z" fill="#d97706" fill-opacity="0.12" stroke="#79521e" stroke-width="3"/>
                <text x="318" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">古代漢譯經典</text>
                <text id="s11-svg-han-st" x="318" y="130" text-anchor="middle" font-size="13" font-weight="700" fill="var(--gold)">SA 34 · 等待拼入</text>
              </g>
              <!-- Right Piece: Other Ancient Texts -->
              <g class="jigsaw-slot" id="s11-svg-other" data-piece="other" tabindex="0">
                <path d="M436 35 H636 V195 H436 V138 C462 138 462 92 436 92 Z" fill="#3a6b8c" fill-opacity="0.12" stroke="#3a6b8c" stroke-width="3"/>
                <text x="536" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="var(--ink)">其他早期古本</text>
                <text id="s11-svg-other-st" x="536" y="130" text-anchor="middle" font-size="13" font-weight="700" fill="var(--muted)">犍陀羅／梵文／藏本（等待檢查）</text>
              </g>
            </svg>
            <div class="stage-overlay-row">
              <span class="badge ok" id="s11-match-progress">目前拼入比較盤：1／3 群早年文獻</span>
            </div>
          </div>

          <div class="drawer-bank" style="margin:8px 0 0">
            <div class="drawer-box is-active" id="s11-box-match"><strong>🔗 確實對應得上的核心</strong><p class="small" id="s11-match-txt">都在拆解五蘊（身體跟心理活動）無常、不能當成永恆真我。</p></div>
            <div class="drawer-box" id="s11-box-diff"><strong>⚖️ 不能硬刪掉的真實差異</strong><p class="small" id="s11-diff-txt">各本問答段落數與收尾字句不同；且藏本見於《根本有部律・破僧事》夾敘、大犍陀羅僅存殘片目錄——絕非只有單一版本！</p></div>
          </div>
        </div>

        <div class="play-split-side">
          <div class="controls js-only" role="group" aria-label="逐塊拼入三大群早期經典線索">
            <button type="button" data-jigsaw="pali" aria-pressed="true">1. 查看巴利文《無我相經》（SN 22.59）</button>
            <button type="button" data-jigsaw="han" aria-pressed="false">2. 拼入古代漢譯《雜阿含》34 經（SA 34）</button>
            <button type="button" data-jigsaw="other" aria-pressed="false">3. 拼入犍陀羅 RS 22・梵文《大事》・藏本律夾敘</button>
            <button type="button" id="s11-reset">全部重拼</button>
          </div>

          <div class="tab-row js-only" style="margin-top:10px" role="group" aria-label="深入比較不同傳統的演變">
            <button type="button" data-trad="south" aria-pressed="true">東南亞與斯里蘭卡（南傳）</button>
            <button type="button" data-trad="east" aria-pressed="false">漢字文化圈（漢傳）</button>
            <button type="button" data-trad="tibet" aria-pressed="false">西藏與雪域（藏傳）</button>
            <button type="button" data-trad="lost" aria-pressed="false">已失傳的十多支古部派</button>
          </div>
          <p id="s11-trad-out" class="result" role="status" aria-live="polite">南傳保存了一整套完整的巴利語早期經律，但也經歷過 12 世紀統合與 18 世紀跨海重整；漢傳則帶走法藏部《四分律》與不同翻譯的阿含。它們像彼此有親戚關係的河流，而不是全由同一本現存書抄出來的！</p>
        </div>
      </div>
    </div>

    <div class="story-takeaway">
      <h3>沒有哪一派能包辦「100% 佛陀原裝版」</h3>
      <p>今天活下來的三大佛教傳統都在護持核心教法的同時，各自融合當地文化並歷經整理。最老實的研究法是拿幾種平行經典對讀：看得出共同的骨架，同時尊重每一家獨特的詞彙與後來加上的理論。</p>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段跨派別比較從哪裡來？</strong>直接核對 SuttaCentral / CBETA 之 SN 22.59、SA 34、SN 56.11 / SA 379 與雪梨大學犍陀羅 Senior 22 目錄。</p>
      <a class="button secondary" href="./history-research.html#traditions-comparison">看七大古部派與十大交叉比較表 →</a>
    </div>

    <details class="story-more">
      <summary>展開完整比較：三大佛教傳統的七項歷史現況對照</summary>
      <div class="table-wrap"><table role="table"><caption>三大佛教傳承在歷史上的真實狀況</caption><thead><tr><th>比較項目</th><th>南傳上座部</th><th>漢傳佛教</th><th>藏傳佛教</th></tr></thead><tbody>
        <tr><th data-label="項目">早年經典保存</th><td data-label="南傳">完整巴利經藏</td><td data-label="漢傳">保存法藏部等系統漢譯阿含</td><td data-label="藏傳">保存部分律藏與印度後期論典</td></tr>
        <tr><th data-label="項目">出家戒規來源</th><td data-label="南傳">上座部律</td><td data-label="漢傳">法藏部《四分律》</td><td data-label="藏傳">根本說一切有部律</td></tr>
        <tr><th data-label="項目">傳承曾否中斷重建</th><td data-label="南傳">有（如 1753 跨海傳戒）</td><td data-label="漢傳">有（戰亂後重建、尼戒由錫入華）</td><td data-label="藏傳">有（前弘／後弘斷層再興）</td></tr>
        <tr><th data-label="項目">能單獨自稱一字未改？</th><td data-label="南傳">沒辦法</td><td data-label="漢傳">沒辦法</td><td data-label="藏傳">沒辦法</td></tr>
      </tbody></table></div>
    </details>

    <nav class="station-nav" aria-label="第 11 關導覽"><p class="small">目前第 11／22 關</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#history">← 上一關</a><a class="button" href="#south">下一關：三座古寺與海上接力 →</a></div></nav>
  </div></section>`,

  // S12: 3 Separate Sri Lankan Monastery Exhibits + 1753 Maritime Relay institutional story + Myanmar 729 Slabs
  `<section id="south" class="chapter theme-atlas" data-station="12" tabindex="-1"><div class="container">
    <div class="kicker">第 12 關 · 保存最完整經典的地方也換過接棒手</div>
    <h2>斯里蘭卡三座古寺與海上傳戒接力</h2>
    <p class="story-lead">今天大家談到南傳佛教，以為它兩千年來都一成不變。其實在古代斯里蘭卡，曾並存過三座大寺院中心；十八世紀戰亂後島上甚至一度請不到足夠比丘授戒，最後由泰國阿瑜陀耶派僧侶渡海來重新接棒——後來還因種姓限制，再延伸出新的傳承！</p>

    <div class="play">
      <span class="kicker">南亞海洋接力實景地圖 · 點選三座古寺或 1753 跨海接力，看見制度變化與真跡文物</span>
      <div class="play-split">
        <div class="play-split-main">
          <div class="atlas-stage">
            <svg viewBox="0 0 800 380" role="img" aria-labelledby="s12-map-t s12-map-d">
              <title id="s12-map-t">斯里蘭卡至泰國阿瑜陀耶 1753 海上求戒與緬甸曼德勒碑林圖</title>
              <desc id="s12-map-d">Natural Earth 地理輪廓上呈現泰國阿瑜陀耶至斯里蘭卡之 1753 海上傳戒方向（非寫實航海日誌）及緬甸 729 碑遺址。</desc>
              <rect class="atlas-sea" width="800" height="380" rx="12"/>
              <g transform="translate(80,-115) scale(1.02)">
                <path class="atlas-land" d="${ASIA_LAND_PATH}"/>
                <path class="atlas-lake" d="${ASIA_LAKES_PATH}"/>
              </g>
              <path id="s12-sea-arc" d="M446 244 Q360 322 254 312" fill="none" stroke="#18594b" stroke-opacity="0.35" stroke-width="3.5" stroke-dasharray="8 5"/>
              <circle id="s12-pin-sl" cx="254" cy="312" r="10" fill="#d97706" stroke="#fffdf7" stroke-width="2.5"/>
              <circle id="s12-pin-mm" cx="403" cy="157" r="7" fill="#fffdf7" stroke="#243330" stroke-width="2"/>
              <circle id="s12-pin-th" cx="446" cy="244" r="7" fill="#fffdf7" stroke="#243330" stroke-width="2"/>
              <g font-size="12" font-weight="750" fill="#243330">
                <text x="270" y="317">終點／斯里蘭卡古寺中心（12世紀統合・1753重立戒脈）</text>
                <text x="418" y="155">緬甸曼德勒（729經碑・1803亦有外援接力）</text>
                <text x="462" y="248">起點／泰國阿瑜陀耶（1753渡海赴斯國授戒）</text>
              </g>
            </svg>
          </div>
          <p id="s12-out" class="result" role="status" aria-live="polite">【大寺派（Mahāvihāra）】五世紀在此編定巴利註釋，十二世紀在國王帕拉克拉瑪巴胡一世主導下與另外兩大寺院統合整理，成為今日南傳主流系統的制度基礎。</p>
        </div>

        <div class="play-split-side">
          <div class="tab-row js-only" role="group" aria-label="探索南傳關鍵歷史轉折">
            <button type="button" data-south="maha" aria-pressed="true">展品 1｜大寺與 12 世紀統合</button>
            <button type="button" data-south="abhaya" aria-pressed="false">展品 2｜無畏山寺</button>
            <button type="button" data-south="jeta" aria-pressed="false">展品 3｜祇陀林寺</button>
            <button type="button" data-south="relay1753" aria-pressed="false">1753 泰國→斯里蘭卡海上接力</button>
            <button type="button" data-south="kuthodaw" aria-pressed="false">展品 4｜緬甸 729 塊石碑</button>
          </div>
          <div class="note" id="s12-inst-box" style="margin-top:10px">
            <strong id="s12-inst-title">為什麼傳承曾經需要跨海重建、後來還改制？</strong>
            <p id="s12-inst-body" class="small" style="margin:4px 0 0">照佛教戒律，新出家人受大戒必須由規定人數以上具資格的比丘共同完成；一旦戰亂導致島上合格比丘人數不足，只能向海外王室請求迎請別地高僧前來授戒，之後形成新派別又受當地種姓制度門檻牽動。</p>
          </div>
        </div>
      </div>
    </div>

    <div class="grid">
      <article class="card-box">
        <span class="tag">斯里蘭卡遺址｜實景照片</span>
        <h3>無畏山寺大塔（Abhayagiri Vihāra）</h3>
        <img src="assets/history/evidence/img03-abhayagiri.jpg" width="900" height="496" loading="lazy" alt="斯里蘭卡阿努拉德普勒無畏山寺磚造大塔照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">當年規模龐大並廣納各地大乘論著（法顯等漢地行記亦見證其興盛，參 Max Deeg 2024），十二世紀王權統合後不再維持獨立機構。</p>
      </article>
      <article class="card-box">
        <span class="tag">斯里蘭卡遺址｜實景照片</span>
        <h3>祇陀林寺大塔（Jetavanārāmaya）</h3>
        <img src="assets/history/evidence/img04-jetavanaramaya.jpg" width="900" height="600" loading="lazy" alt="斯里蘭卡祇陀林寺磚造大塔與前方石柱遺址照片" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">前四世紀立塔、規模宏偉的另一大寺院派別，同樣見證南傳歷史上長期並存多個競爭與互補中心的實況（現存外觀含近代修復）。</p>
      </article>
      <article class="card-box">
        <span class="tag">緬甸真實世界遺產照片</span>
        <h3>曼德勒固都陶 729 塊經文石碑</h3>
        <img src="assets/history/evidence/extra-kuthodaw-slab.jpg" width="800" height="1067" loading="lazy" alt="緬甸固都陶碑林白色小塔內刻滿巴利經文的大理石碑" style="width:100%;height:auto;border-radius:8px;margin:8px 0">
        <p class="small">1860–1868 年敏東王恐殖民戰亂失傳而刻成 <strong>729 塊</strong>大理石經碑（另有 1 塊建碑紀念碑），證明十九世紀國家級重校與保存努力。</p>
      </article>
    </div>

    <div class="source-door">
      <p>📖 <strong>這段歷史從哪裡來？</strong>取材自斯里蘭卡寺院考古（Max Deeg 2024 等）、1753 暹羅派與 1803 阿摩羅補羅派史料及 UNESCO 固都陶石碑目錄。</p>
      <a class="button secondary" href="./history-research.html#theravada-history">看南傳三寺與 729 碑完整研究 →</a>
    </div>

    <nav class="station-nav" aria-label="第 12 關導覽"><p class="small">目前第 12／22 關 · 第二區結束</p><div class="button-row"><a class="button secondary" href="#menu">↑ 回到全館地圖</a><a class="button secondary" href="#branches">← 上一關</a><a class="button" href="#mahayana">進入第三區：大乘、中國與雪山 →</a></div></nav>
  </div></section>`
];
