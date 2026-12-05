
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const inline=s=>{
 const parts=String(s).split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g);
 return parts.map(p=>{
   const m=p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
   if(m)return '<a href="'+esc(m[2])+'" target="_blank" rel="noopener noreferrer">'+esc(m[1])+'</a>';
   return esc(p).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>");
 }).join("");
};
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error("R8.4 missing/duplicate anchor: "+a.slice(0,120));return s.replace(a,()=>b)};
function renderUnits(ch){
 let out="",table=false,headers=[];
 const close=()=>{if(table){out+="</tbody></table></div>";table=false;}};
 for(const u of ch.units){
   const attrs=' id="'+u.id+'" data-input-unit="'+u.id+'" data-input-line="'+u.line+'-'+u.through+'"';
   if(u.type==="table"){
     close();table=true;headers=u.cells;
     out+='<div class="table-wrap"><table role="table"'+attrs+'><caption>原稿第 '+u.line+' 行｜表格 '+u.table+'</caption><thead><tr>'+u.cells.map(c=>'<th scope="col">'+inline(c)+'</th>').join("")+'</tr></thead><tbody>';
   }else if(u.type==="row"){
     if(!table)throw Error("Source row without table "+u.id);
     out+='<tr'+attrs+'>'+u.cells.map((c,i)=>i===0?'<th scope="row">'+inline(c)+'</th>':'<td data-label="'+esc(headers[i]||"內容")+'">'+inline(c)+'</td>').join("")+'</tr>';
   }else{
     close();
     const x=inline(u.text);
     if(u.type==="heading")out+='<h4'+attrs+'>'+x+'</h4>';
     else if(u.type==="diagram")out+='<div class="note"'+attrs+'><strong>原圖解語意復原</strong><p>'+x+'</p></div>';
     else if(u.type==="image")out+='<p class="small"'+attrs+'><strong>原圖像主題：</strong>'+x+'</p>';
     else if(u.type==="quote")out+='<blockquote'+attrs+'>'+x+'</blockquote>';
     else out+='<p'+attrs+'>'+(u.type==="bullet"?"• ":"")+x+'</p>';
   }
 }
 close();return out;
}
const sectionLabel=(d,ch)=>d.name+"｜"+ch.title;
const FIELD_GUIDES={
  "teacher": [
    [
      "src-discern-l0180",
      "七個觀察面向",
      "MN 47:7.3–10.8 談持久善行、名聞後的過患與非因恐懼而止息。以下是現代觀察提示，不是讀心或覺悟量表。"
    ]
  ],
  "kalama": [
    [
      "src-discern-l0204",
      "十種理由：遇到傳言時怎麼想",
      "巴利 AN 3.65 的十項列舉；漢譯 MA 16 的結構不同。"
    ],
    [
      "src-discern-l0225",
      "共同點與差異",
      "原研究判斷，不是定量可信度。"
    ]
  ],
  "direction": [
    [
      "src-discern-l0240",
      "八組方向：把每一項分清楚",
      "AN 8.53 八組方向與 AN 7.83 七項準則為不同問答；白話用途為例示。"
    ]
  ],
  "truth": [
    [
      "src-discern-l0265",
      "把六句過度確定的話改寫得誠實",
      "依 MN 95 保護真實的精神改寫；不是六句佛陀原話。"
    ],
    [
      "src-early-l0026",
      "研究材料的五類證據",
      "A–E 為原稿材料分類，不是宗派分數；材料與命題支持度須分開。"
    ]
  ],
  "evidence": [
    [
      "src-early-l0129",
      "拜拉特碑銘推薦的七個題名",
      "以下經號是原稿收錄的辨識候選；題名相近不等於現存全文逐字相同。保留不同辨識方案。"
    ],
    [
      "src-early-l0155",
      "犍陀羅寫本的五項意義",
      "古寫本年代不等於思想初次出現的年代。"
    ]
  ],
  "history": [
    [
      "src-early-l0097",
      "四種佛陀年代主張",
      "約前400年入滅是推估，傳統紀年不是直接史證。"
    ],
    [
      "src-early-l0201",
      "八個結集傳說的證據檢查",
      "不把僧團傳說、編年史和碑銘視為同一層級。"
    ]
  ],
  "branches": [
    [
      "src-early-l0169",
      "四部阿含與四部尼柯耶",
      "概略經藏對應，不是每篇一對一。"
    ],
    [
      "src-early-l0184",
      "六部律藏與部派傳承",
      "戒條與戒律起源故事分別查證。"
    ],
    [
      "src-early-l0226",
      "十八項教義及修行思想",
      "下表高／極高是原稿相對歷史評估，不是統計概率。本輪十八列主題均有逐列限定核對紀錄（包含原文異文、歷史推論及範圍限制），並非逐字校勘或確認歷史評級。原典版本、段落及勘誤見下方原稿入口。古老文本記載不等於超自然事件獲證。"
    ],
    [
      "src-early-l0255",
      "六對實際平行經：自行閱讀原典",
      "經號為查證起點；不是每句皆平行。"
    ],
    [
      "src-early-l0303",
      "十一種現存佛教取向與後期發展",
      "不替宗派評分；每項各自檢驗。"
    ]
  ],
  "lab": [
    [
      "src-discern-l0373",
      "十個常見宗教主張：證據怎麼問",
      "不因語句表面好壞推論真偽；歷史、教義、效果分開。"
    ],
    [
      "src-discern-l0390",
      "十三組直接查證原典入口",
      "經號與研究重點為閱讀路線，非均完成本輪校勘。"
    ],
    [
      "src-early-l0433",
      "七部中文研究著作",
      "原稿選書，非本館逐頁審閱。"
    ],
    [
      "src-early-l0455",
      "九個免費研究資料庫",
      "公開網址保留，外部服務可能變動。"
    ],
    [
      "src-early-l0538",
      "依八種研究目的挑選資料",
      "原稿推薦，不是全球統計排名。"
    ]
  ]
};
function renderFieldGuides(corpus,station){
 return (FIELD_GUIDES[station]||[]).map(([tableId,title,note])=>{
  const ch=corpus.reports.flatMap(d=>d.sections).find(s=>s.units.some(u=>u.id===tableId));
  const h=ch.units.find(u=>u.id===tableId),rows=ch.units.filter(u=>u.type==="row"&&u.table===h.table);
  if(!rows.length)throw Error("FIELD_GUIDE_EMPTY "+tableId);
  return '<details class="story-more field-guide" data-field-guide="'+tableId+'"><summary>'+esc(title)+'（'+rows.length+' 項）</summary><p class="small">'+esc(note)+'</p><div class="table-wrap"><table role="table"><caption>原研究逐列導讀 · '+esc(title)+'</caption><thead><tr>'+h.cells.map(c=>'<th scope="col">'+inline(c)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(u=>'<tr data-field-row="'+u.id+'">'+u.cells.map((v,i)=>i===0?'<th scope="row">'+inline(v)+'</th>':'<td data-label="'+esc(h.cells[i]||"內容")+'">'+inline(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div><p><a href="./history-research.html#'+tableId+'">回到原始資料的行號、上下文及勘誤 →</a></p></details>';
 }).join("\n    ");
}
export function enhanceHistory(html,corpus,coverageCount){
 const links=new Map();
 for(const d of corpus.reports)for(const ch of d.sections){
  const arr=links.get(ch.station)||[];arr.push({d,ch});links.set(ch.station,arr);
 }
 // Extra routes for the early methods and book resources; do not duplicate source text.
 for(const [target,di,ci] of [["branches",2,4],["transmission",2,5],["south",2,8],["rahula",2,4],["evidence",1,7],["four",1,8],["truth",1,8],["teacher",1,9],["direction",1,9],["china",1,9]]){
   const d=corpus.reports[di],ch=d.sections[ci],arr=links.get(target)||[];
   if(!arr.some(x=>x.ch.id===ch.id))arr.push({d,ch});links.set(target,arr);
 }
 html=html.replace(/<section id="([^"]+)"[^>]*data-station="(\d+)"[^>]*>[\s\S]*?<\/section>/g,(section,id)=>{
   const items=links.get(id)||[];
   if(!items.length)throw Error("No source reading for "+id);
   const block='<aside class="source-restoration-door"><h3>從故事走進完整資料</h3><p class="small">以下連結保留原研究底稿的完整段落及逐列表格，並標出未驗證與勘誤。不是所有底稿主張皆已證實。</p><ul>'+items.map(({d,ch})=>'<li><a href="./history-research.html#'+ch.id+'">'+esc(sectionLabel(d,ch))+'</a></li>').join("")+'</ul></aside>';
   const guide=renderFieldGuides(corpus,id);
   return one(section,'<div class="source-door">',(guide?guide+'\n    ':'')+block+'\n    <div class="source-door">');
 });
 return html.replace(/277 筆覆蓋清冊/g,coverageCount+" 筆覆蓋對應紀錄（含待核）");
}
function renderAudit(ch,ledger){
 const items=ch.units.map(u=>ledger.get(u.id.toUpperCase())).filter(Boolean);
 const reviewed=items.filter(r=>r.verification_state==="SEMANTIC_VERIFIED");
 const count=reviewed.length+"／"+items.length;
 return '<details class="source-index unit-audit" data-unit-audit="'+ch.id+'"><summary>逐單元核證紀錄 '+count+'（其餘不冒稱已核）</summary><p class="small">已核證只限所列來源與命題範圍，不是佛世原話或宗教效果認證。未列出的底稿單元仍依清冊狀態待核；歷史對應紀錄不重複計數。</p>'+ (reviewed.length?'<ol>'+reviewed.map(r=>'<li data-reviewed-unit="'+r.input_id+'"><p><a href="'+esc(r.research_anchor)+'">'+esc(r.locator)+' 原稿</a> · '+esc(r.disposition==="CORRECT"?"保留原稿／勘誤":"限定範圍核對")+' · '+r.claim_ids.split(",").map(c=>'<a href="#'+esc(c.toLowerCase())+'">'+esc(c)+'</a>').join("、")+'</p><p class="src-inline"><span class="small">逐項證據卡：</span>'+r.evidence_ids.split(",").map(id=>'<a class="claim-tag" data-unit-evidence="'+esc(id)+'" href="#'+esc(id.toLowerCase())+'" aria-label="查證 '+esc(id)+'">'+esc(id)+'</a>').join("")+'</p><p class="small">'+esc(r.reason)+'</p></li>').join("")+'</ol>':'<p class="small">尚無逐單元核證紀錄。</p>')+'</details>';
}
export function enhanceResearch(html,corpus,coverageCount,covRows){
 const auditLedger=new Map(covRows.map(r=>[r.input_id,r]));
 const totals=corpus.reports.reduce((a,d)=>[a[0]+d.sourceLines,a[1]+d.tables,a[2]+d.tableRows],[0,0,0]);
 const section='<section class="research-sec wide" id="source-restoration" tabindex="-1"><div class="container"><div class="kicker">R8.4｜全來源原稿逐項對照</div><h2>三份研究底稿：完整閱讀、勘誤與追溯</h2><p>本館從三份專案研究底稿保留 '+totals[0]+' 行來源範圍、'+totals[1]+' 組表格與 '+totals[2]+' 筆獨立資料列。以下是可逐段追查的原研究底稿（非原典、非新核證結論）。以各章的勘誤提醒及展站正式研究命題為判斷依據。原稿的聊天引用識別無公開網址者不假造來源；原稿明示的公開連結保留，未逐個重新驗證。圖解改成文字等價物；未知影像授權不嵌入。</p><p><a href="./history.html#menu">回到全館地圖</a> · <a href="#overview-standards">研究材料與證據分級</a> · <a href="#bib">已有研究書目</a></p><nav aria-label="原稿章節目錄">'+corpus.reports.map(d=>'<details class="source-index"><summary>'+esc(d.name)+'｜'+d.tables+' 表 '+d.tableRows+' 列</summary><ol>'+d.sections.map(ch=>'<li><a href="#'+ch.id+'">'+esc(ch.title)+'</a></li>').join("")+'</ol></details>').join("")+'</nav>'+corpus.reports.map(d=>'<h3>'+esc(d.name)+'</h3>'+d.sections.map(ch=>'<details class="source-chapter" id="'+ch.id+'"><summary>'+esc(ch.title)+' <span class="small">原稿 L'+ch.start+'–'+ch.end+'</span></summary><div class="source-chapter-body"><p class="note"><strong>閱讀及勘誤提醒：</strong>'+esc(ch.note+(ch.id==="src-discern-ch05"?" 2026-11-30 勘誤：原稿第251行漏列厭離（ekantanibbidāya），abhiññāya 宜明示為直接知／證知。AN 7.83:2.7 完整七項見本章對應第06站與研究原文。":""))+'</p><p><a href="./history.html#'+ch.station+'">返回對應展站及精確證據</a></p>'+renderUnits(ch)+renderAudit(ch,auditLedger)+'</div></details>').join("")).join("")+'</div></section>';
 html=one(html,'<section class="research-sec wide" id="image-rights"',section+'\n    <section class="research-sec wide" id="image-rights"');
 html=one(html,'<a class="button secondary" href="#chapter-recovery">原始 22 章對照矩陣</a>','<a class="button secondary" href="#chapter-recovery">原始 22 章對照矩陣</a><a class="button secondary" href="#source-restoration">三份底稿完整閱讀</a>');
 return html.replace(/277 列來源覆蓋清冊/g,coverageCount+" 列來源覆蓋對應紀錄").replace(/全清冊 277 列/g,"全清冊 "+coverageCount+" 列").replace(/全覆蓋清冊計 <strong>277 列/g,"全覆蓋清冊計 <strong>"+coverageCount+" 列");
}
export function validateSourceCorpus(corpus,history,research,coverageText){
 const expected={hist:[871,23,185,23],discern:[426,12,83,12],early:[551,13,98,13]};
 const ids=new Set();let units=0,rows=0;
 const lines=coverageText.trim().split(/\r?\n/).map(l=>l.split("\t"));
 const [header,...records]=lines;
 const ledger=new Map();
 for(const cols of records){const row=Object.fromEntries(header.map((h,i)=>[h,cols[i]||""]));if(ledger.has(row.input_id))throw Error("SOURCE_LEDGER_DUPLICATE "+row.input_id);ledger.set(row.input_id,row);}
 const types={prose:"PROSE_CLAIM",bullet:"PROSE_CLAIM",table:"PROSE_CLAIM",row:"TABLE_ROW",heading:"PROSE_CLAIM",quote:"PROSE_CLAIM",diagram:"DIAGRAM",image:"IMAGE_TOPIC"};
 if(corpus.reports.length!==3)throw Error("SOURCE_REPORT_COUNT");
 for(const d of corpus.reports){
  const e=expected[d.id];if(!e||[d.sourceLines,d.tables,d.tableRows,d.sections.length].some((v,i)=>v!==e[i]))throw Error("SOURCE_REPORT_DENOMINATOR "+d.id);
  let tc=0,rc=0;
  for(const ch of d.sections){
   if(!research.includes('id="'+ch.id+'"')||!history.includes('href="./history-research.html#'+ch.id+'"'))throw Error("SOURCE_CHAPTER_UNREACHABLE "+ch.id);
   const html=renderUnits(ch);
   if(!research.includes(html))throw Error("SOURCE_CONTENT_MISSING_OR_CHANGED "+ch.id);
   for(const u of ch.units){
    if(ids.has(u.id)||u.line<ch.start||u.through>ch.end||u.through<u.line)throw Error("SOURCE_UNIT_RANGE "+u.id);
    ids.add(u.id);units++;
    if(u.type==="row"){rc++;rows++;}
    if(u.type==="table")tc++;
    const mapped=ledger.get(u.id.toUpperCase());
    if(!mapped)throw Error("SOURCE_UNIT_NOT_MAPPED "+u.id);
    const loc="L"+u.line+(u.through===u.line?"":"-"+u.through);
    const summary=(u.cells?u.cells.join("｜"):u.text).replace(/[\t\r\n]+/g," ").trim();
    if(mapped.input_file!=="inputs/research-corpus.json ("+d.id+")"||mapped.locator!==loc||mapped.unit_type!==types[u.type]||mapped.source_summary!==summary||mapped.public_anchor!=="#"+ch.station||mapped.research_anchor!=="#"+u.id)throw Error("SOURCE_LEDGER_MAPPING_MISMATCH "+u.id);
    if(mapped.verification_state==="SEMANTIC_VERIFIED"){
      const refs=mapped.evidence_ids.split(",");
      if(refs.some(id=>!/^E\d+[A-Z]?$/.test(id))||new Set(refs).size!==refs.length)throw Error("SOURCE_UNIT_EVIDENCE_INVALID "+u.id);
      for(const id of refs)if(!research.includes('id="'+id.toLowerCase()+'" data-evidence-card'))throw Error("SOURCE_UNIT_EVIDENCE_TARGET_MISSING "+u.id+" "+id);
    }
   }
   if(!research.includes(renderAudit(ch,ledger)))throw Error("SOURCE_UNIT_AUDIT_MISSING_OR_CHANGED "+ch.id);
  }
  if(tc!==d.tables||rc!==d.tableRows)throw Error("SOURCE_TABLE_COUNT "+d.id);
 }
 for(const id of ledger.keys())if(id.startsWith("SRC-")&&!ids.has(id.toLowerCase()))throw Error("SOURCE_LEDGER_ORPHAN "+id);
 return {reports:3,units,rows,mappedUnits:units,legacyRecords:ledger.size-units,meaning:"normalized input and exact ledger location preserved, not scholarly verification"};
}
