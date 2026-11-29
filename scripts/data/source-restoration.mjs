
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
   return one(section,'<div class="source-door">',block+'\n    <div class="source-door">');
 });
 return html.replace(/277 筆覆蓋清冊/g,coverageCount+" 筆覆蓋對應紀錄（含待核）");
}
export function enhanceResearch(html,corpus,coverageCount){
 const totals=corpus.reports.reduce((a,d)=>[a[0]+d.sourceLines,a[1]+d.tables,a[2]+d.tableRows],[0,0,0]);
 const section='<section class="research-sec wide" id="source-restoration" tabindex="-1"><div class="container"><div class="kicker">R8.4｜全來源原稿逐項對照</div><h2>三份研究底稿：完整閱讀、勘誤與追溯</h2><p>本館從三份專案研究底稿保留 '+totals[0]+' 行來源範圍、'+totals[1]+' 組表格與 '+totals[2]+' 筆獨立資料列。以下是可逐段追查的原研究底稿（非原典、非新核證結論）。以各章的勘誤提醒及展站正式研究命題為判斷依據。原稿的聊天引用識別無公開網址者不假造來源；原稿明示的公開連結保留，未逐個重新驗證。圖解改成文字等價物；未知影像授權不嵌入。</p><p><a href="./history.html#menu">回到全館地圖</a> · <a href="#overview-standards">研究材料與證據分級</a> · <a href="#bib">已有研究書目</a></p><nav aria-label="原稿章節目錄">'+corpus.reports.map(d=>'<details class="source-index"><summary>'+esc(d.name)+'｜'+d.tables+' 表 '+d.tableRows+' 列</summary><ol>'+d.sections.map(ch=>'<li><a href="#'+ch.id+'">'+esc(ch.title)+'</a></li>').join("")+'</ol></details>').join("")+'</nav>'+corpus.reports.map(d=>'<h3>'+esc(d.name)+'</h3>'+d.sections.map(ch=>'<details class="source-chapter" id="'+ch.id+'"><summary>'+esc(ch.title)+' <span class="small">原稿 L'+ch.start+'–'+ch.end+'</span></summary><div class="source-chapter-body"><p class="note"><strong>閱讀及勘誤提醒：</strong>'+esc(ch.note)+'</p><p><a href="./history.html#'+ch.station+'">返回對應展站及精確證據</a></p>'+renderUnits(ch)+'</div></details>').join("")).join("")+'</div></section>';
 html=one(html,'<section class="research-sec wide" id="image-rights"',section+'\n    <section class="research-sec wide" id="image-rights"');
 html=one(html,'<a class="button secondary" href="#chapter-recovery">原始 22 章對照矩陣</a>','<a class="button secondary" href="#chapter-recovery">原始 22 章對照矩陣</a><a class="button secondary" href="#source-restoration">三份底稿完整閱讀</a>');
 return html.replace(/277 列來源覆蓋清冊/g,coverageCount+" 列來源覆蓋對應紀錄").replace(/全清冊 277 列/g,"全清冊 "+coverageCount+" 列").replace(/全覆蓋清冊計 <strong>277 列/g,"全覆蓋清冊計 <strong>"+coverageCount+" 列");
}
export function validateSourceCorpus(corpus,history,research,coverageText){
 const expected={hist:[871,23,185,23],discern:[426,12,83,12],early:[551,13,98,13]};
 const ids=new Set();let units=0,rows=0;
 const ledger=new Set(coverageText.trim().split(/\r?\n/).slice(1).map(l=>l.split("\t")[0]));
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
    if(d.id!=="hist"&&!ledger.has(u.id.toUpperCase()))throw Error("SOURCE_UNIT_NOT_MAPPED "+u.id);
   }
  }
  if(tc!==d.tables||rc!==d.tableRows)throw Error("SOURCE_TABLE_COUNT "+d.id);
 }
 return {reports:3,units,rows,meaning:"normalized input preserved, not scholarly verification"};
}
