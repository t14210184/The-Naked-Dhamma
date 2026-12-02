// R9 migration: archive integrity independent of publication; explicit public claim projection.
// Structural checks cannot prove historical or semantic truth. The real-source pilot is a regression fixture, not a second registry.
// Transition freeze and release block remain until integrated migration.
function need(ok,msg){if(!ok)throw Error(msg)}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

function nonblank(s){return typeof s==="string"&&s.trim().length>0}

function uniqueMap(items,label){const m=new Map();for(const x of items){need(nonblank(x.id)&&!m.has(x.id),"DUPLICATE_OR_EMPTY "+label+" "+x.id);m.set(x.id,x)}return m}

function parseArchiveLedger(text){
 const lines=text.trimEnd().split(/\r?\n/),headers=lines.shift().split("\t");
 const required=["input_id","input_file","locator","unit_type","source_summary","disposition","claim_ids","public_anchor","research_anchor","evidence_ids","reason","verification_state"];
 need(new Set(headers).size===headers.length&&required.every(x=>headers.includes(x)),"ARCHIVE_LEDGER_HEADER");
 return uniqueMap(lines.map(l=>{const a=l.split("\t");need(a.length===headers.length,"ARCHIVE_LEDGER_WIDTH");const r=Object.fromEntries(headers.map((h,i)=>[h,a[i]]));return {...r,id:r.input_id}}),"archive");
}

function validateSourceArchive(corpus,ledgerText,claims,evidence){
 const ledger=parseArchiveLedger(ledgerText),cm=uniqueMap(claims,"claims"),em=uniqueMap(evidence,"evidence");
 const expected={hist:[871,23,185,23],discern:[426,12,83,12],early:[551,13,98,13]};
 const types={prose:"PROSE_CLAIM",bullet:"PROSE_CLAIM",table:"PROSE_CLAIM",row:"TABLE_ROW",heading:"PROSE_CLAIM",quote:"PROSE_CLAIM",diagram:"DIAGRAM",image:"IMAGE_TOPIC"};
 const ids=new Set(),reports=new Set(),sections=new Set();let units=0,rows=0,verified=0;
 need(corpus.reports.length===3,"ARCHIVE_REPORT_COUNT");
 for(const d of corpus.reports){
  const e=expected[d.id];need(e&&!reports.has(d.id)&&[d.sourceLines,d.tables,d.tableRows,d.sections.length].every((v,i)=>v===e[i]),"ARCHIVE_REPORT_DENOMINATOR "+d.id);reports.add(d.id);
  let tc=0,rc=0;
  for(const ch of d.sections){
   need(nonblank(ch.id)&&!sections.has(ch.id),"ARCHIVE_CHAPTER_ID "+ch.id);sections.add(ch.id);
   for(const u of ch.units){
    need(/^src-[a-z]+-l\d+$/.test(u.id)&&!ids.has(u.id)&&Number.isInteger(u.line)&&Number.isInteger(u.through)&&u.line>=ch.start&&u.through<=ch.end&&u.through>=u.line,"ARCHIVE_UNIT_RANGE "+u.id);ids.add(u.id);units++;
    if(u.type==="row"){rc++;rows++}if(u.type==="table")tc++;
    const r=ledger.get(u.id.toUpperCase());need(r,"ARCHIVE_UNIT_NOT_MAPPED "+u.id);
    const loc="L"+u.line+(u.through===u.line?"":"-"+u.through),summary=(u.cells?u.cells.join("｜"):u.text).replace(/[\t\r\n]+/g," ").trim();
    need(r.input_file==="inputs/research-corpus.json ("+d.id+")"&&r.locator===loc&&r.unit_type===types[u.type]&&r.source_summary===summary&&r.public_anchor==="#"+ch.station&&r.research_anchor==="#"+u.id,"ARCHIVE_MAPPING_MISMATCH "+u.id);
    if(r.verification_state==="SEMANTIC_VERIFIED"){verified++;const refs=r.evidence_ids.split(",");need(refs.length>0&&new Set(refs).size===refs.length&&refs.every(id=>["PRIMARY_CHECKED","FULLTEXT_CHECKED"].includes(em.get(id)?.access)),"ARCHIVE_VERIFIED_EVIDENCE "+u.id)}
   }
  }need(tc===d.tables&&rc===d.tableRows,"ARCHIVE_TABLE_COUNT "+d.id);
 }
 for(const r of ledger.values()){
  if(r.id.startsWith("SRC-"))need(ids.has(r.id.toLowerCase()),"ARCHIVE_ORPHAN "+r.id);
  for(const c of r.claim_ids.split(",").filter(Boolean))need(cm.has(c.trim()),"ARCHIVE_UNKNOWN_CLAIM "+r.id+" "+c);
  for(const e of r.evidence_ids.split(",").filter(Boolean))need(em.has(e.trim()),"ARCHIVE_UNKNOWN_EVIDENCE "+r.id+" "+e);
 }
 need(units===885&&rows===366&&ledger.size-units===277,"ARCHIVE_BASELINE_TOTALS");
 return {units,rows,verified,legacyRecords:ledger.size-units,unitIds:ids,sectionIds:sections};
}

function projectQualifiedClaim(claim,allWitnesses){
 need(claim?.scopeStatus==="CORE","SCOPE_NOT_CORE");
 need(/^C\d{2}-\d+[A-Z]?(?:-R9-\d+)?$/.test(claim.id),"SCOPE_CLAIM_ID");
 for(const k of ["statement","story","differences","limitations"])need(nonblank(claim[k]),"SCOPE_CLAIM_FIELD "+k);
 need(Array.isArray(claim.witnessIds)&&claim.witnessIds.length>=2&&new Set(claim.witnessIds).size===claim.witnessIds.length,"SCOPE_WITNESS_IDS");
 const wm=uniqueMap(allWitnesses,"witness"),transmissions=new Set(),texts=new Set(),sources=[];
 for(const id of claim.witnessIds){
  const w=wm.get(id);need(w,"SCOPE_WITNESS_MISSING "+id);
  need(w.sourceQualification==="EARLY_TEXT"&&["SUTTA","VINAYA"].includes(w.sourceKind),"SCOPE_SOURCE_KIND "+id);
  need(w.access==="PRIMARY_CHECKED","SCOPE_PRIMARY_NOT_READ "+id);
  for(const k of ["textKey","transmissionKey","transmissionLabel","language","title","locator","version","url","rights","support","independence"])need(nonblank(w[k]),"SCOPE_WITNESS_FIELD "+id+" "+k);
  need(/^https:\/\/[^\s<>"']+$/.test(w.url),"SCOPE_SOURCE_URL "+id);
  need(Array.isArray(w.supportedClaimIds)&&w.supportedClaimIds.includes(claim.id),"SCOPE_WRONG_PROPOSITION "+id);
  need(!texts.has(w.textKey),"SCOPE_SAME_TEXT "+id);texts.add(w.textKey);transmissions.add(w.transmissionKey);
  sources.push({id:w.id,title:w.title,transmission:w.transmissionLabel,language:w.language,locator:w.locator,version:w.version,url:w.url,rights:w.rights,support:w.support,independence:w.independence});
 }
 need(transmissions.size>=2,"SCOPE_SAME_TRANSMISSION");
 return {id:claim.id,statement:claim.statement,story:claim.story,differences:claim.differences,limitations:claim.limitations,sources};
}

function renderQualifiedClaim(claim,witnesses){
 const x=projectQualifiedClaim(claim,witnesses);
 return '<article class="card-box" data-scope="CORE" id="'+esc(x.id.toLowerCase())+'"><h3>'+esc(x.statement)+'</h3><p>'+esc(x.story)+'</p><p><strong>版本差異：</strong>'+esc(x.differences)+'</p><p><strong>證據界線：</strong>'+esc(x.limitations)+'</p><ul>'+x.sources.map(w=>'<li><a href="'+esc(w.url)+'">'+esc(w.title)+'</a>｜'+esc(w.transmission)+'；'+esc(w.language)+'；'+esc(w.locator)+'<p>'+esc(w.support)+'</p><p class="small">'+esc(w.version)+'；'+esc(w.rights)+'；'+esc(w.independence)+'</p></li>').join("")+'</ul></article>';
}

function renderArchiveReference(id,archive){
 need(typeof id==="string"&&(archive.unitIds.has(id)||archive.sectionIds.has(id)),"ARCHIVE_UNKNOWN_ANCHOR "+id);
 need(/^src-[a-z]+-(?:l\d+|ch\d+)$/.test(id),"ARCHIVE_ANCHOR_SYNTAX "+id);
 return '<p id="'+esc(id)+'" data-archive-reference>舊研究定位：'+esc(id)+'。原始資料保留於版本紀錄；此定位不代表內容已符合共同早期經律的公開資格。</p>';
}

function assertNoLegacyRestoration(html){
 need(!/\b(?:data-input-unit|data-field-row|data-field-guide|data-reviewed-unit|data-unit-audit)\s*=/i.test(html)&&!/\bclass\s*=\s*["'][^"']*\bsource-chapter-body\b/i.test(html),"SCOPE_LEGACY_RAW_RENDER");
}

function expectReject(fn,code){let caught=false;try{fn()}catch(e){need(String(e.message).includes(code),"WRONG_REJECTION "+e.message+" expected "+code);caught=true}need(caught,"EXPECTED_REJECTION "+code)}

const pilot = {
  "id": "C02-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "兩個早期傳承都用古鼓損壞的故事提醒：不能因文辭華美而忽略深義教法。",
  "story": "古時有人有一面鼓。鼓用久了，破裂後一再修補，最後失去了原有的樣子或聲音。經文拿這件事提醒修行者：如果不願聽聞、理解及學習深義教法，卻一味重視別的華美說法，原來的教法就可能消失。因此應認真學習與空相應的深義教說。",
  "differences": "巴利《相應部》以木楔修補，最後只剩木楔的組合，故事在舍衛城說出。漢譯《雜阿含》以牛皮包鼓，原有美聲不再，後來皮剝落而只剩聚木；開場在鹿野苑，另強調緣起與修身、戒、心、慧。這些版本特有細節不能合併為共有。",
  "limitations": "共同母題與警告在不同早期傳承可實讀；不證明哪一版最早、不證明故事是可考的真實事件，也不表示任何當代宗派必然篡改。現有平行索引只確認這兩本；其他語系殘片仍可查。",
  "witnessIds": [
    "E05-SN20.7",
    "E05-SA1258"
  ]
};
const witnesses = [
  {
    "id": "E05-SN20.7",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SN20.7",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《相應部》SN 20.7 Āṇisutta（古鼓／木楔）",
    "locator": "SN 20.7:1.1–2.5；PTS SN II 266–267",
    "version": "SuttaCentral bilara-data published root-pli-ms；Git blob 313e23340244666cd1d5ebfc7d25053a9c60332a，2026-12-02 實讀",
    "url": "https://suttacentral.net/sn20.7/pli/ms",
    "rights": "古代正文定位及自撰中文摘要；不重製現代譯文",
    "support": "1.2–1.5 敘述鼓與木楔；1.6–2.5 敘述忽略甚深、與空相應的教法而重視華美辭句，並勸認真聽習。",
    "independence": "與漢譯《雜阿含》為不同早期傳承見證；共同祖源或交流路徑未確定，不是兩份獨立目擊。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ]
  },
  {
    "id": "E05-SA1258",
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "textKey": "SA1258",
    "transmissionKey": "sarvastivada-sa",
    "transmissionLabel": "《雜阿含》說一切有部系傳承（依現行通行文獻歸屬）",
    "language": "漢譯",
    "title": "《雜阿含經》第1258經〈鼓〉",
    "locator": "T02 no. 99, 345b01–23；故事 b01–08，教誡 b08–23",
    "version": "CBETA xml-p5 T/T02/T02n0099.xml；Git blob 15b4a320aa7090232440b3e9a0802e2b7c0ac8a2，2026-12-02 實讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01",
    "rights": "古代漢譯正文定位及自撰摘要；不重製現代譯文／校記",
    "support": "古鼓裂壞、牛皮修補、聚木；忽略與空相應隨順緣起的深義經說而頂受綺飾文辭，教法消失，勸修身戒心慧、受持崇習。",
    "independence": "不同部派系傳承的漢譯見證；不能以語言差異單獨證明獨立性，不能確定細節先後。",
    "supportedClaimIds": [
      "C02-001-R9-01"
    ]
  }
];

function runScopeMigrationChecks(corpus,ledger,claims,evidence){
 const a=validateSourceArchive(corpus,ledger,claims,evidence),h=renderQualifiedClaim(pilot,witnesses);
 need(h.includes("SN 20.7")&&h.includes("第1258經")&&h.includes("木楔")&&h.includes("牛皮"),"SCOPE_PILOT_MISSING");assertNoLegacyRestoration(h);
 const notice=renderArchiveReference("src-hist-l0426",a);need(notice.includes('id="src-hist-l0426"')&&!notice.includes("Nattier")&&!notice.includes("心經"),"ARCHIVE_NOTICE_LEAK");assertNoLegacyRestoration(notice);
 need(!renderQualifiedClaim({...pilot,rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_CLAIM_FIELD_LEAK");
 need(!renderQualifiedClaim(pilot,[{...witnesses[0],rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses[1]]).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_WITNESS_FIELD_LEAK");
 for(const status of ["PENDING","EXCLUDED",undefined])expectReject(()=>projectQualifiedClaim({...pilot,scopeStatus:status},witnesses),"SCOPE_NOT_CORE");
 expectReject(()=>projectQualifiedClaim({...pilot,witnessIds:[witnesses[0].id]},witnesses),"SCOPE_WITNESS_IDS");
 const withSecond=(fields)=>[witnesses[0],{...witnesses[1],...fields}];
 for(const [fields,code] of [[{transmissionKey:witnesses[0].transmissionKey},"SCOPE_SAME_TRANSMISSION"],[{textKey:witnesses[0].textKey},"SCOPE_SAME_TEXT"],[{sourceKind:"COMMENTARY"},"SCOPE_SOURCE_KIND"],[{sourceQualification:"LATE_TEXT"},"SCOPE_SOURCE_KIND"],[{access:"CATALOG_ONLY"},"SCOPE_PRIMARY_NOT_READ"],[{supportedClaimIds:["C14-007"]},"SCOPE_WRONG_PROPOSITION"],[{locator:""},"SCOPE_WITNESS_FIELD"]])expectReject(()=>projectQualifiedClaim(pilot,withSecond(fields)),code);
 expectReject(()=>projectQualifiedClaim(pilot,[witnesses[0]]),"SCOPE_WITNESS_MISSING");
 expectReject(()=>renderArchiveReference("src-hist-l9999",a),"ARCHIVE_UNKNOWN_ANCHOR");
 for(const k of ["data-input-unit","data-field-row","data-field-guide","data-reviewed-unit","data-unit-audit"])expectReject(()=>assertNoLegacyRestoration('<div '+k+'="src-hist-l0426">old text</div>'),"SCOPE_LEGACY_RAW_RENDER");
 expectReject(()=>assertNoLegacyRestoration('<div class="source-chapter-body">old text</div>'),"SCOPE_LEGACY_RAW_RENDER");
 const l=ledger.split(/\r?\n/),target=l.findIndex(x=>x.startsWith("SRC-HIST-L0426\t"));need(target>0,"ARCHIVE_TEST_FIXTURE_MISSING");
 expectReject(()=>validateSourceArchive(corpus,l.filter((_,i)=>i!==target).join("\n"),claims,evidence),"ARCHIVE_UNIT_NOT_MAPPED");
 const altered=[...l],cols=altered[target].split("\t");cols[4]+=" changed";altered[target]=cols.join("\t");
 expectReject(()=>validateSourceArchive(corpus,altered.join("\n"),claims,evidence),"ARCHIVE_MAPPING_MISMATCH");
 return {archive:{units:a.units,rows:a.rows,verified:a.verified,legacyRecords:a.legacyRecords},reviewedPilot:pilot.id,witnesses:witnesses.map(w=>w.id),publicFragmentCharacters:h.length,productionMigration:false};
}

function onceReplace(s,oldValue,newValue){need(s.split(oldValue).length===2,"S02_EXPECTED_UNIQUE "+oldValue.slice(0,120));return s.replace(oldValue,()=>newValue)}

function boundedSlice(s,start,end){
 const a=s.indexOf(start);need(a>=0&&s.indexOf(start,a+start.length)===-1,"S02_START "+start);
 const b=s.indexOf(end,a+start.length);need(b>a,"S02_END "+end);
 return s.slice(a,b);
}

function buildS02Migration({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parent=claims.filter(c=>c.id==="C02-001"),cards=evidence.filter(e=>e.id==="E05");
 need(parent.length===1&&parent[0].station===2&&parent[0].publicAnchor==="#drum"&&parent[0].researchAnchor==="#drum-parallels"&&parent[0].evidenceIds.includes("E05"),"S02_REAL_CLAIM_ROUTE");
 need(cards.length===1&&cards[0].access==="PRIMARY_CHECKED"&&cards[0].locator.includes("SN 20.7")&&cards[0].locator.includes("345b01–23"),"S02_REAL_EVIDENCE_ROUTE");
 // Only extract the audited S02 art and interaction, never the entire legacy page or JS bundle.
 const station=boundedSlice(historyHtml,'<section id="drum" class="chapter theme-workshop"','<section id="teacher"');
 let play=boundedSlice(station,'    <div class="play">','    <div class="story-takeaway">').trimEnd();
 need(play.includes('src="assets/history/illustrations/s02-workshop.webp"')&&play.includes('id="patch"')&&play.includes('id="reset-drum"'),"S02_EXISTING_ART_AND_CONTROLS");
 play=onceReplace(play,"故事 A（巴利 SN 20.7 木楔版）：每次裂縫就楔入一塊新木頭，鼓身原木漸被替代。","故事 A（巴利 SN 20.7 木楔版）：破損後補入木楔，原有鼓面板逐漸不見。");
 play=onceReplace(play,"還沒有動手修補，原木鼓身有一條裂痕。","現代示意：先看看尚未修補的鼓。");
 play=onceReplace(play,"每次補進一塊木楔（āṇi），原鼓面不見、僅剩木楔聚。","補入木楔（āṇi），原有鼓面板不見、僅剩木楔的組合。");
 let repair=boundedSlice(historyJs,'  function createEvidenceRepair(','  // S12: Independent Sri Lankan Monasteries');
 let interaction=boundedSlice(historyJs,'  // S02: Ancient Drum Workshop','  // S03: Teacher Diary');
 interaction=onceReplace(interaction,"function resetComparison() { repair?.reset(); compareDrums(); }","function resetComparison() { repair?.reset(); clearCompletion(); compareDrums(); }");
 interaction=onceReplace(interaction,"共同的警示是傳承內容可能逐步改變。","共同的警示是：忽略甚深、與空相應的教法，偏好華美文辭，可能使原有教法消失。");
 interaction=onceReplace(interaction,"故事 A（補新木片）：每裂開一次就塞進一塊新木頭，原木越來越少。","故事 A（木楔）：模擬每次破損補入木楔，原有鼓面板逐漸不見。");
 interaction=onceReplace(interaction,"故事 B（改繃牛皮）：裂開後改用牛皮繃緊纏補，聲音卻再也不像從前響亮。","故事 B（牛皮）：裂開後以牛皮纏補，經文說原來的好聲音消失了。");
 const script=`(() => {
 const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];
 document.documentElement.classList.add("enhanced");
 $("#r9-theme")?.addEventListener("click",()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";$("#r9-theme").setAttribute("aria-pressed",String(d.dataset.theme==="light"));});
 allNodes("[data-r9-font]").forEach(b=>b.addEventListener("click",()=>{document.documentElement.style.setProperty("--base",b.dataset.r9Font+"px");document.documentElement.dataset.fontScale=Number(b.dataset.r9Font)>=22?"large":"normal";}));
 function clearCompletion(){const x=$("#r9-completion");if(x){x.dataset.completed="false";x.textContent="還沒完成比較及展牌修復，可以重新操作。";}}
 function recordSkill(dim,key,clue){if(dim!=="text"||key!=="s02"||clue!=="s02-drum")throw Error("Unexpected S02 skill");const x=$("#r9-completion");x.dataset.completed="true";x.textContent="已完成兩種修鼓及三張展牌；可以重設再探索。";}
 ${repair}
 ${interaction}
})();\n`;
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">切換深淺色</button><button type="button" data-r9-font="20">20px</button><button type="button" data-r9-font="24">24px</button><button type="button" data-r9-font="28">28px</button></div>';
 const page=(title,body,js=false)=>'<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css">'+(js?'<script defer src="s02.js"></script>':'')+'</head><body><a class="skip" href="#main">直接跳到主要內容</a><main id="main"><div class="container"><p class="note">R9 內部遷移驗收樣本：僅第02站，未發布、非全館成品。</p>'+ (js?controls:'')+'</div>'+body+'</main></body></html>\n';
 const p=projectQualifiedClaim(pilot,witnesses);
 const story='<section id="drum" class="chapter theme-workshop" data-station="2" tabindex="-1"><div class="container"><div class="kicker">第02站｜兩種古鼓，一個共同警示</div><h1>修到最後，這還是原來那面鼓嗎？</h1><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h2>故事 A：木楔</h2><p>巴利經文從舍衛城開始。佛陀向比丘說起陀舍羅訶族的古鼓；每逢鼓破損便補入新的木楔，直到原有鼓面板不見，只剩木楔的組合。</p><p>他以此勸告比丘：不要只願意聽習華美文辭，卻不願傾聽、理解及學習如來所說甚深、與空相應的教法。</p><p class="small">白話改寫：<a href="https://suttacentral.net/sn20.7/pli/ms">SN 20.7:1.1–2.5</a>。</p></div><div class="story-subbox"><h2>故事 B：牛皮</h2><p>漢譯經文從鹿野苑開始。陀舍羅訶有一面名為阿能訶的鼓，經文形容它的好聲音可以傳四十里。鼓用久了、處處裂壞，鼓匠裁割牛皮纏縛；修補後好聲音沒有回來。後來牛皮剝落，只剩聚木。</p><p>此版也警告比丘忽略甚深、與空相應的教法，另提到隨順緣起、出離饒益與修身、修戒、修心、修慧。</p><p class="small">白話改寫：<a href="https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01">《雜阿含》1258，T02.345b01–23</a>。</p></div></div><p class="note"><strong>共同警示：</strong>'+esc(p.statement)+' 兩本的修補材料及部分教誡不同，不把它們拼成一篇古經。</p></div>'+play+'<p id="r9-completion" data-completed="false" role="status" class="small js-only">還沒完成比較及展牌修復，可以重新操作。</p><div class="story-takeaway"><h2>古經可以告訴我們什麼？</h2><p>'+esc(p.limitations)+'</p><p>動畫修補次數與模擬音色是現代教學設計，不是經典實際改動次數或古鼓聲學測量。</p></div><div class="source-door" id="s-drum"><p><strong>原典：</strong>SN 20.7:1.1–2.5；SA 1258，T02.345b01–23。</p><a class="button secondary" href="./history-research.html#drum-parallels">查看兩份正文、共同點與異文</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#drum");
 need(archiveRows.length===11,"S02_LEGACY_UNIT_COUNT");
 const references=renderArchiveReference("src-discern-ch02",archive)+archiveRows.map(a=>renderArchiveReference(a[0].toLowerCase(),archive)).join("");
 const research='<section id="drum-parallels" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第02站｜共同命題與各傳本異文</div><h1>古鼓原典對讀</h1><p><a class="button secondary" href="./history.html#drum">返回修鼓工作台</a></p><span id="c02-001"></span><span id="e05"></span>'+renderQualifiedClaim(pilot,witnesses)+'<div class="research-grid-2"><div class="card-box"><h2>巴利正文短引</h2><blockquote lang="pi">ānakassa mudiṅgassa porāṇaṁ pokkharaphalakaṁ antaradhāyi. Āṇisaṅghāṭova avasissi.</blockquote><p>SN 20.7:1.4–1.5；教誡另見1.6–2.5。</p></div><div class="card-box"><h2>漢譯正文短引</h2><blockquote>鼓士裁割牛皮，周匝纏縛</blockquote><p>SA 1258，T02.345b05–06；教誡另見b08–23。</p></div></div><p class="small">兩份古代正文短引；各自的現代中文說明為本專案白話，不是逐字合併譯文。</p><details class="story-more"><summary>歷史研究定位（只保留索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("古鼓｜R9共同經律遷移樣本",story,true),"history-research.html":page("古鼓原典對讀｜R9遷移樣本",research),"s02.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S02_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S02_BROKEN_LINK "+m[0]);}
 }
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S03:")&&!script.includes("心經"),"S02_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S05 fixture; not an independently published registry.
const rahulaClaim = {
  "id": "C05-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "不同早期經律傳本共同保存羅睺羅的水器、王象、明鏡教誡：不故意妄語，反覆省察身、口、意，停止不善行為並培養善行。",
  "story": "佛陀以洗腳後的水器，提醒羅睺羅故意妄語而不慚愧會使出家修行失去實質；再以王象是否護住長鼻，比喻失去誠實約束的危險；以照鏡子反覆省察身、語、意，事前避免不善、進行中停止、事後檢查及防止再犯，也繼續培養善行。",
  "differences": "MN 61、MA 14 水器次序為留少水、倒盡、倒覆、翻仰；T1442 則為留少水、倒盡、傾側、覆地，另有指錯佛陀住處的緣起。MA 14、T1442 在王象後及結尾有偈；MN 61 無這兩處偈。三本身語意的展開次序及事後處置並不逐字相同。",
  "limitations": "共同經律記載不是逐字歷史實錄，不證明業報已由科學證實或所有傳承完全一致。漢譯《中阿含》與根本說一切有部律的系譜關係複雜，保守不計作兩個完全獨立家族；藏譯及梵文殘片尚未校勘。出家規範的發露程序與現代人際道歉須分開。",
  "witnessIds": [
    "E08-MN61",
    "E08-MA14",
    "E08B-T1442"
  ]
};
const rahulaWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MN61",
    "sourceKind": "SUTTA",
    "textKey": "MN61",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 61〈羅睺羅教誡〉",
    "locator": "MN 61:2.1–18.5；水器3–6、王象7、明鏡8、身語意9–18",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn61_root-pli-ms.json；Git blob dcf6e856d884bfe5e6f1cc10eef423ed3e24a2f3；2026-12-02 直接讀回",
    "url": "https://suttacentral.net/mn61/pli/ms",
    "support": "留少水、瀉盡、倒覆、翻仰；王象護鼻／連鼻也用的比喻；即使戲笑也不故意妄語；照鏡、逐業省察三時。",
    "independence": "與漢譯兩本為不同早期傳承，非同部現代譯本；共同祖源未確定。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08-MA14",
    "sourceKind": "SUTTA",
    "textKey": "MA14",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第14經〈羅云經〉",
    "locator": "T01 no.26, 436a19–437b22；水器436a19–b12、王象b12–27、偈b27–c07、鏡喻及省察c07–437b10、結偈437b10–20",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19",
    "support": "水器、王象、戲笑妄言警告、鏡喻與三業省察；口業依身業類推，意業依過去、未來、現在排列；現生意業善樂果句仍作「不淨」，不自行改字。",
    "independence": "與巴利上座部為不同早期傳承；與根本說一切有部律可能有系譜關聯，保守同組。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文定位、必要短引及自撰白話；不重製現代譯文或註釋",
    "supportedClaimIds": [
      "C05-001-R9-01"
    ],
    "id": "E08B-T1442",
    "sourceKind": "VINAYA",
    "textKey": "T1442-v24",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "根本說一切有部律傳承（另一文本見證，保守不另計獨立家族）",
    "language": "漢譯",
    "title": "《根本說一切有部毘奈耶》卷24",
    "locator": "T23 no.1442, 760b16–761b17；前因b16–29、水器760c01–21、王象及偈760c21–761a05、鏡喻與三業761a06–b09、結偈b10–14",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T23/T23n1442.xml；Git blob 2cf07bd3d5cf78ac22c68ac719b747cd3d093818；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T23n1442_p0760b16",
    "support": "故意指錯路的個別緣起；留少水、瀉盡、傾側、覆地；王象、明鏡及三時三業；761b17 明言尚未制戒。",
    "independence": "另一部廣律文本見證，與《中阿含》可能有共同系譜，不以漢譯數量推定完全獨立。"
  }
];

function buildS05Migration({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parent=claims.filter(c=>c.id==="C05-001"),cards=evidence.filter(e=>["E08","E08B"].includes(e.id));
 need(parent.length===1&&parent[0].station===5&&parent[0].publicAnchor==="#rahula"&&parent[0].researchAnchor==="#rahula-reflection"&&["E08","E08B"].every(id=>parent[0].evidenceIds.includes(id)),"S05_REAL_CLAIM_ROUTE");
 need(cards.length===2&&cards.every(c=>c.access==="PRIMARY_CHECKED")&&cards.some(c=>c.id==="E08"&&c.locator.includes("MN 61")&&c.locator.includes("436a19"))&&cards.some(c=>c.id==="E08B"&&c.locator.includes("760b16")&&c.locator.includes("761b17")),"S05_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(rahulaClaim,rahulaWitnesses);
 function change(s,a,b){need(s.split(a).length===2,"S05_EXPECTED_UNIQUE "+a.slice(0,90));return s.replace(a,()=>b)}
 const station=boundedSlice(historyHtml,'<section id="rahula" class="chapter theme-storybook"','<section id="direction"');
 let play=boundedSlice(station,'    <div class="play" id="s05-scene-a">','    <aside class="source-restoration-door">').trimEnd();
 need(["s05-rahula-courtyard.webp","s05-elephant-king.webp","s05-mirror-triptych.webp"].every(n=>play.includes(n))&&play.includes('id="basin-bowl"')&&play.includes('id="s05-mirror-redo"'),"S05_EXISTING_ART_AND_CONTROLS");
 for(const [a,b] of [
 ['<div class="controls js-only" role="group" aria-label="操作羅睺羅的洗腳盆">','<div class="controls js-only" role="group" aria-label="選擇水器傳本"><button type="button" id="s05-basin-sutta" aria-pressed="true">巴利 MN 61／漢譯 MA 14</button><button type="button" id="s05-basin-vinaya" aria-pressed="false">漢譯廣律 T1442</button></div><p id="s05-basin-version" class="small" role="status">經藏兩本：留少水、倒盡、倒覆、翻仰。</p><div class="controls js-only" role="group" aria-label="操作羅睺羅的洗腳盆">'],
 ["故事場景一｜繪本示意＋立體銅盆（可倒水、全棄、覆盆、翻回）","故事場景一｜繪本示意：切換傳本，親自操作不同的水器動作"],
 ["伸手推一下銅盆：刻意說謊卻不知愧疚，就像盆裡的這點水……","先留一點水，再看看兩種傳本最後的水盆動作有什麼不同"],
 ["1. 倒掉一些水","1. 倒到只剩少量水"],
 ["銅盆裡原本留下一點洗腳水。點點看四步操作，觀察水位與翻覆動作！","現代操作從滿盆開始；古經開始於洗腳後留少水。"],
 ["2. 把長鼻捲進象牙後面","2. 看懂保護長鼻與投入長鼻的差別"],
 ["3. 對應講話時的不傷害","3. 對應故意說謊的警示"],
 ["【做之前想一想】如果這句話發出去會害自己跟別人受損，在心裡照一下鏡子就先收手。","【現代虛構例子】如果明知是假消息，先問轉傳會不會害人，再決定不傳。"]
 ])play=change(play,a,b);
 let interaction=boundedSlice(historyJs,"  // S05: Basin + Natural Elephant + Highlighted Mirror Triptych","  // S06:");
 for(const [a,b] of [
 ['txt: "銅盆剛洗完腳、裡面還裝滿水。請照故事順序點點看下面的按鈕！"','txt: "現代演示從滿盆開始；經文敘事在洗腳後留少水。依序操作，也可以復原。"'],
 ['txt: "1. 倒掉一些水：師父指著幾乎倒空的小盆問小羅睺羅：「故意說謊卻不知羞恥的人，修行就只剩這麼一點點水！」"','txt: "白話改寫：佛陀問羅睺羅是否看見剩下的少水，用來比喻故意妄語而無慚愧者的沙門之法所剩無幾。"'],
 ['txt: "2. 把水全部倒光：連剩下那一點也潑出去了——「故意說謊不認錯，等於把好意全都倒光。」"','txt: "白話改寫：連剩餘的水也倒掉。經文比喻故意妄語而無慚愧者，棄捨了出家修行的實質。"'],
 ['txt: "3. 把盆子倒過來：空盆倒扣在石地上，什麼都裝不進去。"','txt: "白話改寫：把空水器倒覆於地，譬喻故意妄語而無慚愧者的沙門之法被倒覆。"'],
 ['txt: "4. 把盆子翻回來：裡面依然空空如也！人若執意欺瞞，表面翻正也裝不進真修養。"','txt: "白話改寫：把水器翻仰，仍空無一物。巴利 MN 61:6、漢譯 MA 14 以此作教誡。"'],
 ['    allNodes("[data-basin]").forEach(b => b.addEventListener("click", () => {','    let basinVersion="sutta";\n    const vinayaStates={flipped:{...states.flipped,flip:false,tilt:true,lbl:"水器傾側在地",txt:"T23.760c：先將水器傾側至地；以傾側譬喻故意妄語而無慚悔者的沙門之法。"},upright:{...states.flipped,lbl:"水器倒覆在地",txt:"T23.760c：最後把水器覆在地上。這個傳本沒有最後翻仰的動作。"}};\n    function setBasin(b) {'],
 ['      const st = states[b.dataset.basin] || states.full;','      const st = (basinVersion==="vinaya"&&vinayaStates[b.dataset.basin]) || states[b.dataset.basin] || states.full;'],
 ['st.flip ? "rotate(180 150 108)" : ""','st.tilt ? "rotate(50 150 108)" : st.flip ? "rotate(180 150 108)" : ""'],
 ['      if (bOut) bOut.textContent = st.txt;\n    }));','      if (bOut) bOut.textContent = st.txt;\n    }\n    allNodes("[data-basin]").forEach(b=>b.addEventListener("click",()=>setBasin(b)));\n    function selectBasinVersion(k){basinVersion=k;const v=k==="vinaya";$("#s05-basin-sutta").setAttribute("aria-pressed",String(!v));$("#s05-basin-vinaya").setAttribute("aria-pressed",String(v));$(\'[data-basin="flipped"]\').textContent=v?"3. 把水器傾側":"3. 把盆子倒過來";$(\'[data-basin="upright"]\').textContent=v?"4. 把水器覆在地上":"4. 把盆子翻回來";$("#s05-basin-version").textContent=v?"廣律 T1442：留少水、倒盡、傾側、覆地；末步不翻仰。":"經藏兩本：留少水、倒盡、倒覆、翻仰。";setBasin($(\'[data-basin="full"]\'));}\n    $("#s05-basin-sutta").addEventListener("click",()=>selectBasinVersion("sutta"));\n    $("#s05-basin-vinaya").addEventListener("click",()=>selectBasinVersion("vinaya"));'],
 ["目前聚焦：看清楚這頭真實的亞洲大象","目前聚焦：現代繪本的亞洲象示意"],
 ["小安差點把同學的糗事發到班群","小安明知是假消息，差點發到班群"],
 ["如果群組裡正要轉傳同學的糗事","如果正要在群組轉傳明知不實的同學傳聞"],
 ["下面是現代虛構情境，不是經文原句，也不預測所有人的感受。你的選擇會決定故事走到哪一步。","下面是現代虛構情境：小安明知同學沒有做那件事，卻想轉傳假消息。不是經文原句，也不預測所有人的感受。你的選擇會改變故事後果。"],
 ['<button type="button" id="s05-story-rewind">重來，比較另一條路</button>','<button type="button" id="s05-story-rewind">重來，比較另一條路</button><button type="button" id="s05-story-reset">全部重置</button>'],
 ["三份文獻和碑銘能支持多強的結論？","三份經律能支持多強的結論？"],
 ["T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。拜拉特碑銘第5–6行只指涉羅睺羅妄語教誡題旨。","T23.761b01–09 明列三時觀察三業；MN 61／MA 14 保存相近教誡。漢譯兩本可能有共同系譜。"],
 ["四份材料證明現存故事逐字出自佛陀","三份材料證明現存故事逐字出自佛陀"],
 ["文本共同核心、文獻間依存及碑銘能證明的範圍必須分開。","文本共同核心、文獻間依存及歷史事實必須分開。"],
 ['scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();stage=0;path=[];story();});','scenario.querySelector("#s05-story-rewind").addEventListener("click",()=>{sourceRepair.reset();clearCompletion();stage=0;path=[];story();});\n    scenario.querySelector("#s05-story-reset").addEventListener("click",()=>{prevention=false;repair=false;sourceRepair.reset();clearCompletion();stage=0;path=[];story();});\n    document.addEventListener("change",event=>{if(event.target.closest("#s05-source-repair"))clearCompletion();});']
 ])interaction=change(interaction,a,b);
 const repair=boundedSlice(historyJs,'  function createEvidenceRepair(','  // S12: Independent Sri Lankan Monasteries');
 const script=`(() => {
 const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];
 document.documentElement.classList.add("enhanced");
 $("#r9-theme").addEventListener("click",()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";$("#r9-theme").setAttribute("aria-pressed",String(d.dataset.theme==="light"));});
 allNodes("[data-r9-font]").forEach(b=>b.addEventListener("click",()=>{document.documentElement.style.setProperty("--base",b.dataset.r9Font+"px");document.documentElement.dataset.fontScale=Number(b.dataset.r9Font)>=22?"large":"normal";}));
 function clearCompletion(){const x=$("#r9-completion");x.dataset.completed="false";x.textContent="尚未完成兩條生活路線與展牌修復。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s05"||clue!=="s05-mirror")throw Error("Unexpected S05 skill");const x=$("#r9-completion");x.dataset.completed="true";x.textContent="已探索事前預防與事後補救，完成四張巴利原典展牌；不代表證果或所有傳本一致。";}
 ${repair}
 ${interaction}
})();\n`;
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">切換深淺色</button><button type="button" data-r9-font="20">20px</button><button type="button" data-r9-font="24">24px</button><button type="button" data-r9-font="28">28px</button></div>';
 const page=(title,body,js=false)=>'<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css">'+(js?'<script defer src="s05.js"></script>':'')+'</head><body><a class="skip" href="#main">直接跳到主要內容</a><main id="main"><div class="container"><p class="note">R9 內部遷移驗收樣本：第05站，未發布、非全館成品。</p>'+(js?controls:'')+'</div>'+body+'</main></body></html>\n';
 const story='<section id="rahula" class="chapter theme-storybook" data-station="5" tabindex="-1"><div class="container"><div class="kicker">第05站｜羅睺羅的誠實課</div><h1>一盆水、一頭象、一面鏡子：誠實為什麼重要？</h1><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p class="note">以下是不同古代經律的共同骨架及各版差異的白話改寫；不是佛陀逐字錄音，也不是現代心理學實驗。</p><div class="story-subgrid"><div class="story-subbox"><h2>第一幕：佛陀洗腳後問羅睺羅</h2><p>在巴利《中部》，佛陀來到羅睺羅住處，羅睺羅準備座位和洗腳水。佛陀留下少量水，問他看見了嗎？羅睺羅回答看見了。佛陀說，故意說謊而不覺得羞愧的人，出家修行的實質也只剩這麼少。接著倒掉剩水，把水器倒覆，再翻仰，讓他看見它依然空空的。漢譯《中阿含》也保存四個動作與問答，反覆提醒即使戲笑也不得妄言。</p><p class="small">MN 61:2–6；MA 14 T01.436a19–b12。</p></div><div class="story-subbox"><h2>第二幕：一頭護著長鼻的王象</h2><p>佛陀舉例：王象作戰時，其他部位都投入，卻保護鼻子。馴象者因此認為牠仍愛惜性命；等到連長鼻也投入，便認為牠已不惜性命，無所不為。經文拿這個故事警示：故意說謊而不慚愧，會使人失去對其他惡行的約束。這是經文中的比喻，不是動物學定律，也不是說一次無心失言就必然犯盡惡行。</p><p class="small">MN 61:7.1–11；MA 14 T01.436b12–27；T1442 T23.760c21–761a05。</p></div><div class="story-subbox"><h2>第三幕：為什麼照鏡子？</h2><p>佛陀問羅睺羅鏡子有什麼用，羅睺羅回答是用來照看的。佛陀接著教他反覆觀察身、語、意：想做之前先想是否傷害自己或別人，正在做時發現有害就停止，做完後看結果並防止再犯。巴利本對已作不善的身行、語行要求向導師或有智慧的同修發露；對不善意行則要求辨識、厭離與防護。無害善行則應歡喜、繼續培育，而不是一切行為都不做。</p><p class="small">MN 61:8–18；MA 14 T01.436c07–437b22；T1442 T23.761a06–b17。</p></div></div><details class="story-more" id="s05-vinaya-witness"><summary>另一份廣律故事：為什麼來訪者找不到佛陀？</summary><p>T1442 個別敘事：有人來問佛陀住哪裡，羅怙羅故意指錯路，讓他們找不到人、十分疲倦。比丘將此事稟告佛陀，佛陀才來教誡。水器末兩步在這本是傾側、覆地，而非倒覆、翻仰。這本及 MA 14 另有王象後與結尾偈頌，不能補進巴利原文。</p><p class="small">T23.760b16–761b17。</p><details id="s05-vinaya-question"><summary>故事結束時，已制定妄語戒了嗎？</summary><p>這個傳本明說「此是緣起，尚未制戒。」（T23.761b17）其後另敘制戒事件；不把故事的教誡冒稱戒條已於此時制定。</p></details></details></div>'+play+'<p id="r9-completion" data-completed="false" role="status" class="small js-only">尚未完成兩條生活路線與展牌修復。</p><div class="story-takeaway"><h2>帶回日常生活的三面鏡子</h2><p>想做以前：避免傷害。正在做時：發現有害就停止。做完之後：承認並修正已造成的傷害，避免再犯；無害的善行繼續培育。互動的群組故事是現代虛構，不能保證對方立刻原諒或消除所有後果。</p><p>'+esc(p.limitations)+'</p></div><div class="source-door" id="s-rahula"><p><strong>原典：</strong>MN 61:2–18；MA 14 T01.436a19–437b22；T1442 T23.760b16–761b17。</p><a class="button secondary" href="./history-research.html#rahula-reflection">逐本核對原典、故事與不同水器動作</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#rahula");
 need(archiveRows.length===18,"S05_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch07","src-early-ch04",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="rahula-reflection" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第05站｜三份經律的共同教誡與異文</div><h1>羅睺羅原典對讀</h1><p><a class="button secondary" href="./history.html#rahula">返回羅睺羅故事及操作</a></p><span id="c05-001"></span><span id="e08"></span><span id="e08b"></span>'+renderQualifiedClaim(rahulaClaim,rahulaWitnesses)+'<div class="research-grid-2"><div class="card-box"><h2>巴利正文短引</h2><blockquote lang="pi">hassāpi na musā bhaṇissāmī</blockquote><p>MN 61:7.10，自撰白話：即使開玩笑，也不說假話。</p></div><div class="card-box"><h2>《中阿含》正文短引</h2><blockquote>不得戲笑妄言。</blockquote><p>MA 14 T01.436a–b 水器、王象教誡；436c–437b 省察。T01.437a29–b01 善樂果句仍作「不淨」，如實記錄而不擅改。</p></div><div class="card-box"><h2>廣律正文短引</h2><blockquote>此是緣起，尚未制戒。</blockquote><p>T1442 T23.761b17。羅怙羅故事與後續制戒不同，個別緣起不作共同歷史。</p></div></div><p class="small">三份古代正文的短引與白話分開；不把同系漢譯再算一份完全獨立的家族，也不把古經當成業報的實驗證明。</p><details class="story-more"><summary>舊研究定位（保存索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("羅睺羅｜R9共同經律遷移樣本",story,true),"history-research.html":page("羅睺羅原典對讀｜R9遷移樣本",research),"s05.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S05_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html")))for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S05_BROKEN_LINK "+m[0]);}
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S06:")&&!script.includes("碑銘")&&!script.includes("心經"),"S05_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S03 claim/witnesses and shared staged output of qualified stations.
const teacherClaim = {
  "id": "C03-001-R9-01",
  "scopeStatus": "CORE",
  "statement": "巴利《中部》與漢譯《中阿含》共同記載：不知道他人內心的比丘，應以眼耳可知的言行長期調查如來，再問其理由、聽聞教法並親身理解，而非僅因頭銜相信。",
  "story": "佛陀向比丘提出問題：如果不能直接知道他人的內心，要怎麼調查如來？比丘請他詳細說明。經文依次檢查眼耳可知的染污、混雜與清淨表現，考察善行是否持久，再進一步考察動機、提出疑問、聽聞教法並親身理解。兩本都以有根據的信心為宗教語境中的終點，而不是永遠懷疑或只憑表面印象。",
  "differences": "MN 47:8 問比丘獲得名聞聲望後是否出現過患；MA 186 T01.731b21–24 問是否為名譽、利義入禪，其答句仍作「非為災患故入此禪也」，不以巴利補正漢譯。MN 47:9–10 詳述非因恐懼而止息、離欲及對不同人的態度；MA 186 有相近問答但文字不同。MN 47 結尾稱 ākāravatī saddhā；MA 186 稱「信見本不壞智相應」。",
  "limitations": "共同宗教教誡不等於歷史對話逐字實錄或驗證覺悟、全知、神通的科學方法。外在觀察有取樣與情境限制，無法證明無過失或內在解脫；現代社區海報案例不是古經事件。兩部早期傳承不同，但不推定其共同祖源的細節或所有傳本均一致。",
  "witnessIds": [
    "E06-MN47",
    "E06-MA186"
  ]
};
const teacherWitnesses = [
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MN47",
    "textKey": "MN47",
    "transmissionKey": "theravada-pali",
    "transmissionLabel": "巴利上座部傳承",
    "language": "巴利文",
    "title": "《中部》MN 47〈思察經〉Vīmaṁsakasutta",
    "locator": "MN 47:2.1、4.1–13.4、14.1–16.7；PTS MN I 317–320",
    "version": "SuttaCentral bilara-data published root/pli/ms/sutta/mn/mn47_root-pli-ms.json；Git blob 59554b8bbb2d3f7ae4f34ff0573ef7031530b793；2026-12-02 直接核讀正文",
    "url": "https://suttacentral.net/mn47/pli/ms",
    "support": "不能知他心而查驗如來；眼耳所知染污、混雜、清淨、持久、名聲後的過患、非恐懼而離欲；親問、聞法與親身理解，建立有根據的信心。",
    "independence": "與漢譯《中阿含》屬不同早期傳承，非同一文本的兩個現代譯本；同源傳承史仍有待查。"
  },
  {
    "sourceQualification": "EARLY_TEXT",
    "sourceKind": "SUTTA",
    "access": "PRIMARY_CHECKED",
    "rights": "古代正文短引、精確定位與自撰白話；不複製現代譯文或註釋",
    "supportedClaimIds": [
      "C03-001-R9-01"
    ],
    "id": "E06-MA186",
    "textKey": "MA186",
    "transmissionKey": "sarvastivada-related",
    "transmissionLabel": "《中阿含》說一切有部系傳承",
    "language": "漢譯",
    "title": "《中阿含經》第186經〈求解經〉",
    "locator": "T01 no.26, 731b03–732a08；眼耳與持久 b09–20、名利禪修 b21–24、動機問答 b24–c06、問法 c06–16、聽法及信根 c16–732a08",
    "version": "CBETA xml-p5 commit 8ebac86d00719479db5777dc6cd77ba111c3067a T/T01/T01n0026.xml；Git blob b663ce5abbfe76d84586569652780369f59a85af；2026-12-02 直接核讀指定段",
    "url": "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0731b03",
    "support": "不知他心，眼知色耳聞聲；穢污、雜、白淨、長夜或暫行；問名譽利義入禪，保留答句異文；問理由、聞法與理解而生靖信。",
    "independence": "與巴利上座部是不同早期系統的見證；不由漢譯年代推定原句年代。"
  }
];

function buildTeacherSection({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parents=claims.filter(c=>c.id==="C03-001"),cards=evidence.filter(e=>e.id==="E06");
 need(parents.length===1&&parents[0].station===3&&parents[0].publicAnchor==="#teacher"&&parents[0].researchAnchor==="#teacher-investigation"&&parents[0].evidenceIds.includes("E06"),"S03_REAL_CLAIM_ROUTE");
 need(cards.length===1&&cards[0].access==="PRIMARY_CHECKED"&&cards[0].locator.includes("MN 47")&&cards[0].locator.includes("731a29"),"S03_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(teacherClaim,teacherWitnesses);
 const change=(s,a,b)=>{need(s.split(a).length===2,"S03_EXPECTED_UNIQUE "+a.slice(0,100));return s.replace(a,()=>b)};
 const station=boundedSlice(historyHtml,'<section id="teacher" class="chapter theme-storybook"','<section id="kalama"');
 let play=boundedSlice(station,'    <div class="play">','    <div class="story-takeaway">').trimEnd();
 need(play.includes('id="s03-diary-card"')&&play.includes('id="s03-reset"'),"S03_EXISTING_CONTROLS");
 play=change(play,"已檢視第 1 頁紀錄：前兩週樣本仍太短。","目前顯示第一頁；是否已歸檔，請看下方筆記簿。");
 play=change(play,"無法實證對方是否無我或神通；不該用推測內心取代觀察。","可見紀錄不能證明對方已解脫或有神通；不以內心推測取代觀察。");
 let interaction=boundedSlice(historyJs,"  // S03: Teacher Diary Across 3 Timepoints + Visible vs Hearsay vs Blackbox Separation","  // S04:");
 for(const [a,b] of [
 ["已累積 1／3 期日常觀察，目前樣本仍太短。","目前顯示第一期：樣本仍太短；歸檔數另見筆記簿。"],
 ["已累積 2／3 期：面對名利出現言行落差，必須列入記錄！","目前顯示第二期：面對名利出現言行落差，應列入記錄。"],
 ["已累積 3／3 期：可見言行出現悔改，但內心黑盒依然不打開猜測。","目前顯示第三期：看見一次認錯修正，不能推定今後永無過失。"],
 ['        recordTicket("s03-mind", "第 03 關・老師觀察筆記", "看過表面幾次表現，能直接打開黑盒斷言他人內心境界嗎？", "可以，看得出他的內心修證高度", "內在悟境不在外人能直接檢驗的可見事實範圍。", "我們只能觀察看得到的長期言行與倫理表現，不能隨便宣布誰已經開悟。");','        clearCompletion();'],
 ["紅起來之後出現貪心或發脾氣，正是這則故事最提醒我們留意的時刻。","成名後出現要求高額捐款與責罵的可見行為；其內心動機仍待澄清。"],
 ['cur = "early"; diary.clear(); choices.clear(); renderDiary();','cur = "early"; diary.clear(); choices.clear(); clearCompletion(); renderDiary();'],
 ['<p id="s03-diary-status" role="status"></p>','<p id="s03-diary-status" role="status"></p><div class="card-box" id="s03-poster"><h3>社區海報預覽</h3><p id="s03-poster-text" role="status">尚未送出任何背書。先完成三期筆記。</p></div>'],
 ['      followup.hidden=true;\n      sortCards.replaceChildren','      followup.hidden=true;\n      clearCompletion();\n      sortCards.replaceChildren'],
 ['if(diary.has(cur)){diary.delete(cur);renderDiary();}','if(diary.has(cur)){diary.delete(cur);renderDiary();sortCards.querySelector("#s03-sort-"+i)?.focus();}else clearCompletion();'],
 ['        dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;','        clearCompletion();$("#s03-poster-text").textContent="模擬未核准草稿：本社區保證老師已完全覺悟。警告：此保證超出資料，可能誤導其他人。請改寫。";dStatus.textContent="假設後果：海報上的保證超出所知範圍，其他人可能把你的觀察誤認成覺悟認證。仍可修正回覆。";return;'],
 ['      recordSkill("check","s03","s03-observe");','      $("#s03-poster-text").textContent="模擬修正版：曾觀察老師教課溫和，後見責罵與要求高額捐款，也見一次承認引文錯誤。請澄清矛盾並繼續觀察；我們不保證其覺悟程度。";recordSkill("check","s03","s03-observe");']
 ])interaction=change(interaction,a,b);
 const script=`(() => {
 const root=document.getElementById("teacher");
 const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s03");x.dataset.completed="false";x.textContent="尚未完成有效三期筆記與有限背書。";const poster=$("#s03-poster-text");if(poster)poster.textContent="尚未送出有效背書；請完成或重新比較三期筆記。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s03"||clue!=="s03-observe")throw Error("Unexpected S03 skill");const x=$("#r9-completion-s03");x.dataset.completed="true";x.textContent="已根據三期紀錄修正海報；不是對覺悟程度的認證。";}
 ${interaction}
})();\n`;
 const story='<section id="teacher" class="chapter theme-storybook" data-station="3" tabindex="-1"><div class="container"><div class="kicker">第03站｜沒有讀心術，如何調查導師？</div><h2>老師很有名，真的值得信任嗎？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid"><div class="story-subbox"><h3>第一幕：連佛陀也可以被調查？</h3><p>經文記載，佛陀向比丘提出問題：一個不能直接知道他人內心的人，要怎麼調查如來是不是正等覺者？比丘請佛陀說明。佛陀回答，先用眼睛與耳朵能知道的事來查，而不是假裝看得到別人的內心。</p><p class="small">白話改寫：MN 47:2.1–4.1；MA 186 T01.731b03–11。</p></div><div class="story-subbox"><h3>第二幕：不要只看一兩次表現</h3><p>先觀察有沒有染污的表現，再檢查混雜的表現、清淨的表現，並問這些良好行為是暫時的，還是長久如此。巴利本接著問成名後是否有過患、是否只因害怕而止息；漢譯本問是否為名譽、利益而入禪。兩本的句子不能硬拼成相同的清單。</p><p class="small">MN 47:4–10；MA 186 T01.731b09–c06。</p></div><div class="story-subbox"><h3>第三幕：別人問你，理由是什麼？</h3><p>經文要求能說明觀察及理由，並向如來詢問，再聽聞由淺入深的教法、親自理解其中的法。經文的結尾不是永遠不信任何人，而是對佛陀、教法與修行僧團建立有根據的信心。這是原典的宗教語境，不是現代科學對他人內心的檢測報告。</p><p class="small">MN 47:10–16；MA 186 T01.731b24–732a08。</p></div></div><p class="note"><strong>共同核心：</strong>'+esc(p.statement)+'</p></div><details class="story-more"><summary>現代虛構觀察日記：不操作也能閱讀完整故事</summary><p>社區請你協助挑老師。第一期：你見到上課語氣柔和、穿著簡樸，朋友卻只轉述老師不收紅包。第二期：你親眼看見老師責罵發問者並要求高額捐款，粉絲的解釋不等於事實。第三期：你親眼見到他承認引文錯誤及修正，另有人說他私下從不認錯，但你未在場。你可以如實列出觀察、請對方澄清矛盾、繼續了解，不因一次道歉而保證其已解脫。這三期日記及海報都是現代虛構，不是古經中的人物或事件。</p></details>'+play+'<p id="r9-completion-s03" data-completed="false" class="small js-only" role="status">尚未完成有效三期筆記與有限背書。</p><div class="story-takeaway"><h3>你能對別人負責任地說什麼？</h3><p>'+esc(p.limitations)+'</p><p>不必把所有疑問都解決才作一般生活決策；如實說明目前所知與不知道的事，允許補充證據或改變選擇。</p></div><div class="source-door" id="s-teacher"><p><strong>原典：</strong>MN 47:2–16；MA 186 T01.731b03–732a08。</p><a class="button secondary" href="./history-research.html#teacher-investigation">查看原典、共同程序與名利問題的異文</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#teacher");
 need(archiveRows.length===17,"S03_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch03",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="teacher-investigation" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第03站｜兩份正文與查驗程序</div><h2>調查導師：原典對讀</h2><p><a class="button secondary" href="./history.html#teacher">返回觀察筆記與海報</a></p><span id="c03-001"></span><span id="e06"></span>'+renderQualifiedClaim(teacherClaim,teacherWitnesses)+'<div class="research-grid-2"><div class="card-box"><h3>巴利正文短引</h3><blockquote lang="pi">parassa cetopariyāyaṁ ajānantena tathāgate samannesanā kātabbā</blockquote><p>MN 47:2.1；4.1 另明眼耳可知的法；8.3–7 為成名後過患；14–16 為聞法、親身理解及信心。這不是外人已實證他人內心。</p></div><div class="card-box"><h3>漢譯正文短引</h3><blockquote>不知他心如真者，當以二事求解如來，一者眼知色，二者耳聞聲。</blockquote><p>MA 186，T01.731b09–11。b21–24 問名譽、利義入禪，答句保留「非為災患故入此禪也」；不改成巴利本的名聲後過患句。T01.731c16–732a08 記聞法理解及信根。</p></div></div><details class="story-more"><summary>歷史資料定位（不重新公開原稿）</summary>'+references+'</details></div></section>';
 return {story,research,script};
}

function buildIntegratedMigration(args){
 const s02=buildS02Migration(args),s05=buildS05Migration(args),s03=buildTeacherSection(args);
 const body=(html,id)=>{const begin=html.indexOf('<section id="'+id+'"');const end=html.lastIndexOf("</main>");need(begin>=0&&end>begin,"INTEGRATED_SECTION "+id);return html.slice(begin,end)};
 // Reuse individually audited station fragments; do not load the legacy full-page bundle.
 const convert=(source,id,key)=>{
   const lines=source.split("\n"),kept=lines.filter(l=>!l.includes('$("#r9-theme")')&&!l.includes('allNodes("[data-r9-font]")')&&!l.includes('document.documentElement.classList.add("enhanced")'));
   need(lines.length-kept.length===3,"INTEGRATED_SHARED_CONTROLS "+key);
   const old='const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];';
   need(kept.join("\n").includes(old),"INTEGRATED_SELECTOR "+key);
   return kept.join("\n").replace(old,'const root=document.getElementById("'+id+'");const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];').replaceAll("r9-completion","r9-completion-"+key);
 };
 const scripts={s02:convert(s02["s02.js"],"drum","s02"),s03:s03.script,s05:convert(s05["s05.js"],"rahula","s05")};
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">切換深淺色</button><button type="button" data-r9-font="20">20px</button><button type="button" data-r9-font="24">24px</button><button type="button" data-r9-font="28">28px</button></div>';
 const shell=(title,main,js=false)=>'<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css">'+(js?'<script defer src="r9-history.js"></script>':'')+'</head><body><a class="skip" href="#main">直接跳到主要內容</a><main id="main"><div class="container"><p class="note">R9 內部整合驗收：已遷移三站，非完整產品，不發布。</p><h1>'+esc(title)+'</h1>'+(js?controls+'<nav class="controls" aria-label="已遷移故事"><a href="#drum">02 古鼓</a><a href="#teacher">03 調查導師</a><a href="#rahula">05 羅睺羅</a></nav>':'<nav class="controls" aria-label="原典對讀目錄"><a href="#drum-parallels">02 古鼓</a><a href="#teacher-investigation">03 調查導師</a><a href="#rahula-reflection">05 羅睺羅</a></nav>')+'</div>'+main+'</main></body></html>\n';
 const mergedScript=`(() => {
 const d=document.documentElement;d.classList.add("enhanced");
 const theme=document.getElementById("r9-theme");
 theme.addEventListener("click",()=>{d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";theme.setAttribute("aria-pressed",String(d.dataset.theme==="light"));});
 for(const b of document.querySelectorAll("[data-r9-font]"))b.addEventListener("click",()=>{d.style.setProperty("--base",b.dataset.r9Font+"px");d.dataset.fontScale=Number(b.dataset.r9Font)>=22?"large":"normal";});
})();\n`+Object.values(scripts).join("\n");
 const story=body(s02["history.html"],"drum").replaceAll("r9-completion","r9-completion-s02")+s03.story+body(s05["history.html"],"rahula").replaceAll("r9-completion","r9-completion-s05");
 const research=body(s02["history-research.html"],"drum-parallels")+s03.research+body(s05["history-research.html"],"rahula-reflection");
 const outputs={"history.html":shell("共同早期經律｜三站探索",story,true),"history-research.html":shell("共同早期經律｜三站原典對讀",research),"r9-history.js":mergedScript};
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"INTEGRATED_DUPLICATE_IDS "+name);
  for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"INTEGRATED_BROKEN_LINK "+m[0]);}
 }
 need(!mergedScript.includes("localStorage")&&!mergedScript.includes("recordTicket(")&&!mergedScript.includes("心經")&&!mergedScript.includes("碑銘"),"INTEGRATED_UNREVIEWED_JS");
 return outputs;
}

export { validateSourceArchive, projectQualifiedClaim, renderQualifiedClaim, renderArchiveReference, assertNoLegacyRestoration, runScopeMigrationChecks, buildS02Migration, buildS05Migration, buildIntegratedMigration };
