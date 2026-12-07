import { R9_CORE_CLAIMS } from "./data/claims-registry.mjs";
import { R9_CORE_EVIDENCE } from "./data/evidence-registry.mjs";
// R9 migration: archive integrity independent of publication; explicit public claim projection.
// Structural checks cannot prove historical or semantic truth. The real-source pilot is a regression fixture, not a second registry.
// Transition freeze and release block remain until integrated migration.
function need(ok,msg){if(!ok)throw Error(msg)}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

function nonblank(s){return typeof s==="string"&&s.trim().length>0}

function uniqueMap(items,label){const m=new Map();for(const x of items){need(nonblank(x.id)&&!m.has(x.id),"DUPLICATE_OR_EMPTY "+label+" "+x.id);m.set(x.id,x)}return m}

// All story builders resolve the same admitted records from the existing registries.
// Keep administrative fields on the data side; client-facing projections preserve
// the exact reviewed content shape and do not serialize internal scope metadata.
const coreClaimMap=uniqueMap(R9_CORE_CLAIMS,"R9 CORE");
const coreEvidenceMap=uniqueMap(R9_CORE_EVIDENCE,"R9 evidence");
function checkCoreRecord(c){need(c?.scopeStatus==="CORE"&&c.scopeReview==="R9_ADMITTED"&&c.publicUse==="CORE_STORY_AND_RESEARCH"&&nonblank(c.scopeReason),"R9_CORE_PUBLIC_USE "+c?.id)}
function checkWitnessRecord(w){need(w?.scopeStatus==="CORE"&&w.scopeReview==="R9_ADMITTED"&&w.publicUse==="CORE_WITNESS_ONLY"&&nonblank(w.scopeReason),"R9_WITNESS_PUBLIC_USE "+w?.id)}
function r9Claim(id){const c=coreClaimMap.get(id);need(c,"R9_CORE_RECORD_MISSING "+id);checkCoreRecord(c);return {...c}}
function r9Evidence(id){const w=coreEvidenceMap.get(id);need(w,"R9_EVIDENCE_RECORD_MISSING "+id);checkWitnessRecord(w);return {...w}}

// Qualification stays attached until admission. Strip administrative fields only at client serialization.
// Client feedback must use the same claim-specific admission as the research cards.
// Copy only the reviewed public fields, never arbitrary registry extensions.
const clientWitnessFields=new Set(["id","sourceQualification","sourceKind","access","textKey","transmissionKey","transmissionLabel","language","title","locator","version","url","rights","support","independence","supportedClaimIds","ruleNotes","key","thresholds"]);
function publicWitnessRecords(claim,records){
 const projected=validateQualifiedClaim(claim,records);
 need(records.length===projected.sources.length,"R9_CLIENT_EXTRA_WITNESS "+claim.id);
 const publicRecords=records.map(w=>{
  const registered=r9Evidence(w.id);
  const fields=Object.keys(registered).filter(k=>clientWitnessFields.has(k));
  for(const k of fields)need(JSON.stringify(w[k])===JSON.stringify(registered[k]),"R9_CLIENT_WITNESS_MISMATCH "+w.id+" "+k);
  return Object.fromEntries(fields.map(k=>[k,registered[k]]));
 });
 projectQualifiedClaim(claim,records);
 return publicRecords;
}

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

// Identity is not language, collection, or genre. Keep the conservative related-family
// key for witnesses whose precise affiliation/relationship is unresolved; it overlaps
// both explicitly identified Sarvastivada and Mulasarvastivada for minimum admission.
// Explicitly identified distinct Vinaya traditions remain distinguishable.
const transmissionAliases=Object.freeze({
  "theravada-pali": "theravada-pali",
  "dharmaguptaka": "dharmaguptaka",
  "dharmaguptaka-da": "dharmaguptaka",
  "dharmaguptaka-dirgha": "dharmaguptaka",
  "dharmaguptaka-digha": "dharmaguptaka",
  "dharmaguptaka-vinaya": "dharmaguptaka",
  "mahisasaka": "mahisasaka",
  "mahisasaka-vinaya": "mahisasaka",
  "mahasamghika": "mahasamghika",
  "mahasamghika-vinaya": "mahasamghika",
  "sarvastivada": "sarvastivada",
  "sarvastivada-sa": "sarvastivada",
  "sarvastivada-samyukta": "sarvastivada",
  "sarvastivada-madhyama": "sarvastivada",
  "sarvastivada-udanavarga": "sarvastivada",
  "sarvastivada-vinaya": "sarvastivada",
  "mulasarvastivada": "mulasarvastivada",
  "mulasarvastivada-vinaya": "mulasarvastivada",
  "sarvastivada-related": "sarvastivada-related",
  "sarvastivada-early-agama": "sarvastivada-related"
});
function canonicalTransmissionKey(key){
 need(typeof key==="string"&&Object.hasOwn(transmissionAliases,key),"SCOPE_UNKNOWN_TRANSMISSION "+key);
 return transmissionAliases[key];
}
function hasDistinctTransmissionPair(keys){
 const ids=[...new Set([...keys].map(canonicalTransmissionKey))];
 const related=new Set(["sarvastivada","mulasarvastivada","sarvastivada-related"]);
 return ids.some((a,i)=>ids.slice(i+1).some(b=>!(related.has(a)&&related.has(b)&&(a==="sarvastivada-related"||b==="sarvastivada-related"))));
}

function validateQualifiedClaim(claim,allWitnesses){
 need(claim?.scopeStatus==="CORE","SCOPE_NOT_CORE");checkCoreRecord(claim);
 need(/^C\d{2}-\d+[A-Z]?(?:-R9-\d+)?$/.test(claim.id),"SCOPE_CLAIM_ID");
 for(const k of ["statement","story","differences","limitations"])need(nonblank(claim[k]),"SCOPE_CLAIM_FIELD "+k);
 need(Array.isArray(claim.witnessIds)&&claim.witnessIds.length>=2&&new Set(claim.witnessIds).size===claim.witnessIds.length,"SCOPE_WITNESS_IDS");
 const wm=uniqueMap(allWitnesses,"witness"),transmissions=new Set(),texts=new Set(),sources=[];
 for(const id of claim.witnessIds){
  const w=wm.get(id);need(w,"SCOPE_WITNESS_MISSING "+id);checkWitnessRecord(w);
  need(w.sourceQualification==="EARLY_TEXT"&&["SUTTA","VINAYA"].includes(w.sourceKind),"SCOPE_SOURCE_KIND "+id);
  need(w.access==="PRIMARY_CHECKED","SCOPE_PRIMARY_NOT_READ "+id);
  for(const k of ["textKey","transmissionKey","transmissionLabel","language","title","locator","version","url","rights","support","independence"])need(nonblank(w[k]),"SCOPE_WITNESS_FIELD "+id+" "+k);
  need(/^https:\/\/[^\s<>"']+$/.test(w.url),"SCOPE_SOURCE_URL "+id);
  need(Array.isArray(w.supportedClaimIds)&&w.supportedClaimIds.includes(claim.id),"SCOPE_WRONG_PROPOSITION "+id);
  need(!texts.has(w.textKey),"SCOPE_SAME_TEXT "+id);texts.add(w.textKey);transmissions.add(canonicalTransmissionKey(w.transmissionKey));
  sources.push({id:w.id,title:w.title,transmission:w.transmissionLabel,language:w.language,locator:w.locator,version:w.version,url:w.url,rights:w.rights,support:w.support,independence:w.independence});
 }
 need(hasDistinctTransmissionPair(transmissions),"SCOPE_SAME_TRANSMISSION");
 return {id:claim.id,statement:claim.statement,story:claim.story,differences:claim.differences,limitations:claim.limitations,sources};
}

// The structural validator above also supports synthetic admission fixtures.
// Public projection is limited to the records admitted in the existing registries.
// Interaction-specific extensions retain their existing specialized validation.
function projectQualifiedClaim(claim,allWitnesses){
 const projected=validateQualifiedClaim(claim,allWitnesses);
 const registered=r9Claim(claim.id), byId=uniqueMap(allWitnesses,"witness");
 for(const k of Object.keys(registered))need(JSON.stringify(claim[k])===JSON.stringify(registered[k]),"R9_PUBLIC_CLAIM_MISMATCH "+claim.id+" "+k);
 const fields=["id","scopeStatus","scopeReview","scopeReason","publicUse","sourceQualification","sourceKind","access","textKey","transmissionKey","transmissionLabel","language","title","locator","version","url","rights","support","independence","supportedClaimIds","sourceBlob"];
 for(const id of registered.witnessIds){
  const w=byId.get(id),source=r9Evidence(id);
  for(const k of fields)need(JSON.stringify(w[k])===JSON.stringify(source[k]),"R9_PUBLIC_WITNESS_MISMATCH "+id+" "+k);
 }
 return projected;
}

function projectResearchOnlyNote(claim,records,index){
 projectQualifiedClaim(claim,records);
 const n=index===undefined?claim.researchOnlyNote:claim.researchOnlyNotes?.[index];
 need(n&&n.scopeStatus==="PENDING"&&n.publicUse==="RESEARCH_ONLY"&&n.access==="PRIMARY_CHECKED"&&["SUTTA","VINAYA"].includes(n.sourceKind),"R9_RESEARCH_NOTE_SCOPE "+claim.id);
 need([n.title,n.locator,n.url,n.version,n.support,n.transmissionKey,n.scopeReason,n.rights,n.readback].every(nonblank),"R9_RESEARCH_NOTE_FIELDS "+claim.id);
 const path=/^T\/(T\d{2})\/(T\d{2}n\d{4})\.xml$/.exec(n.sourcePath);
 need(path&&path[2].startsWith(path[1])&&/^\d{4}[abc]\d{2}$/.test(n.start)&&n.locator.includes(n.start.replace(/^0/,""))&&n.url==="https://cbetaonline.dila.edu.tw/zh/"+path[2]+"_p"+n.start,"R9_RESEARCH_NOTE_LOCATOR "+claim.id);
 need(/^[a-f0-9]{40}$/.test(n.sourceBlob)&&n.version.includes("blob "+n.sourceBlob),"R9_RESEARCH_NOTE_BLOB "+claim.id);
 const fields=["title","locator","url","version","support"];
 for(const k of ["quotation","publicBoundary"])if(n[k]!==undefined){need(nonblank(n[k]),"R9_RESEARCH_NOTE_FIELDS "+claim.id);fields.push(k)}
 return Object.fromEntries(fields.map(k=>[k,n[k]]));
}
function projectResearchCatalogNote(claim,records,evidence){
 projectQualifiedClaim(claim,records);
 const n=claim.researchCatalogNote;
 need(n&&n.scopeStatus==="PENDING"&&n.publicUse==="RESEARCH_ONLY"&&n.access==="CATALOG_ONLY","R9_CATALOG_NOTE_SCOPE");
 need([n.title,n.locator,n.url,n.doi,n.version,n.support,n.scopeReason,n.rights,n.readback].every(nonblank),"R9_CATALOG_NOTE_FIELDS");
 const legacy=evidence.find(e=>e.id===n.legacyEvidenceId);
 need(legacy&&legacy.access==="CATALOG_ONLY"&&n.url.startsWith(legacy.url)&&Array.isArray(n.aliases)&&n.aliases.length>0&&n.aliases.every(x=>nonblank(x)&&x.startsWith(legacy.url)),"R9_CATALOG_LEGACY_LINK");
 need(/^https:\/\/[^\s<>"']+$/.test(n.url)&&/^10\.\d{4,9}\/\S+$/.test(n.doi),"R9_CATALOG_NOTE_LOCATOR");
 return Object.fromEntries(["title","locator","url","doi","version","support","scopeReason"].map(k=>[k,n[k]]));
}
function assertResearchOnlyNoteIsolation(text,name){
 for(const c of R9_CORE_CLAIMS)for(const r of c.researchSupplementLinks?.links||[]){if(nonblank(r.support))need(!text.includes(r.support)&&!text.includes(esc(r.support)),"R9_RESEARCH_ONLY_NOTE_IN_STORY "+name+" "+c.id);}

 for(const c of R9_CORE_CLAIMS)for(const n of [c.researchOnlyNote,c.researchCatalogNote,...(c.researchOnlyNotes||[])].filter(Boolean)){
  for(const value of [n.url,n.support,n.quotation,n.publicBoundary,...(n.aliases||[])].filter(nonblank))need(!text.includes(value)&&!text.includes(esc(value)),"R9_RESEARCH_ONLY_NOTE_IN_STORY "+name+" "+c.id);
 }
}
function checkResearchOnlyNotes(evidence){
 for(const claim of R9_CORE_CLAIMS.filter(c=>c.researchCatalogNote)){
  const records=claim.witnessIds.map(r9Evidence),n=claim.researchCatalogNote,p=projectResearchCatalogNote(claim,records,evidence);
  need(JSON.stringify(p)===JSON.stringify(projectResearchCatalogNote(claim,[...records].reverse(),evidence)),"R9_CATALOG_NOTE_ORDER");
  need(!renderQualifiedClaim(claim,records).includes(n.url)&&!JSON.stringify(publicWitnessRecords(claim,records)).includes(n.url),"R9_CATALOG_CORE_LEAK");
  for(const fields of [{scopeStatus:"CORE"},{publicUse:"CORE_STORY_AND_RESEARCH"},{access:"PRIMARY_CHECKED"},{support:"UNADMITTED_FIXTURE"},{url:"https://example.invalid/wrong"},{legacyEvidenceId:"E01"}])expectReject(()=>projectResearchCatalogNote({...claim,researchCatalogNote:{...n,...fields}},records,evidence),"R9_PUBLIC_CLAIM_MISMATCH");
  expectReject(()=>projectResearchCatalogNote(claim,records,evidence.filter(e=>e.id!==n.legacyEvidenceId)),"R9_CATALOG_LEGACY_LINK");
  for(const value of [n.url,n.support,...n.aliases])expectReject(()=>assertResearchOnlyNoteIsolation(value,"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
 }
 for(const claim of R9_CORE_CLAIMS.filter(c=>c.researchOnlyNote||c.researchOnlyNotes))for(const index of [...(claim.researchOnlyNote?[undefined]:[]),...(claim.researchOnlyNotes||[]).map((_,i)=>i)]){
  const records=claim.witnessIds.map(r9Evidence),n=index===undefined?claim.researchOnlyNote:claim.researchOnlyNotes[index],p=projectResearchOnlyNote(claim,records,index);
  const mutate=fields=>index===undefined?{...claim,researchOnlyNote:{...n,...fields}}:{...claim,researchOnlyNotes:claim.researchOnlyNotes.map((entry,i)=>i===index?{...entry,...fields}:entry)};
  need(JSON.stringify(p)===JSON.stringify(projectResearchOnlyNote(claim,[...records].reverse(),index)),"R9_RESEARCH_NOTE_ORDER");
  need(!renderQualifiedClaim(claim,records).includes(n.url)&&!JSON.stringify(publicWitnessRecords(claim,records)).includes(n.url),"R9_RESEARCH_NOTE_CORE_LEAK");
  for(const fields of [{scopeStatus:"CORE"},{publicUse:"CORE_STORY_AND_RESEARCH"},{support:"UNADMITTED_FIXTURE"},{url:"https://example.invalid/wrong"},{sourceBlob:"0".repeat(40)},{start:"0001a01"}])expectReject(()=>projectResearchOnlyNote(mutate(fields),records,index),"R9_PUBLIC_CLAIM_MISMATCH");
  expectReject(()=>assertResearchOnlyNoteIsolation(n.url,"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
  expectReject(()=>assertResearchOnlyNoteIsolation(n.support,"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
  if(n.aliases){expectReject(()=>projectResearchOnlyNote(mutate({aliases:[]}),records,index),"R9_PUBLIC_CLAIM_MISMATCH");for(const alias of n.aliases)expectReject(()=>assertResearchOnlyNoteIsolation(alias,"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");}
  for(const k of ["quotation","publicBoundary"])if(n[k]!==undefined){
   expectReject(()=>projectResearchOnlyNote(mutate({[k]:"UNADMITTED_FIXTURE"}),records,index),"R9_PUBLIC_CLAIM_MISMATCH");
   expectReject(()=>assertResearchOnlyNoteIsolation(n[k],"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
  }
 }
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

// Research-only evidence may be navigated to from a story, not rendered there.
// This is a structural guard for explicit scope tags, not semantic verification.
function assertStoryScopeIsolation(html,name){
 for(const tag of html.matchAll(/<[^<>]+>/g)){
  const m=tag[0].match(/\sdata-scope\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if(m)need(["CORE","EXTERNAL"].includes(m[1]??m[2]??m[3]),"R9_RESEARCH_ONLY_SCOPE_IN_STORY "+name+" "+(m[1]??m[2]??m[3]));
 }
 // The preserved bookmark is a route, never the former single-lineage text.
 need(!html.includes(quorumPartial.url)&&!html.includes(esc(quorumPartial.support)),"R9_QUORUM_PENDING_BODY_IN_STORY "+name);
 assertResearchOnlyNoteIsolation(html,name);
}

function expectReject(fn,code){let caught=false;try{fn()}catch(e){need(String(e.message).includes(code),"WRONG_REJECTION "+e.message+" expected "+code);caught=true}need(caught,"EXPECTED_REJECTION "+code)}

const pilot = r9Claim("C02-001-R9-01");
const witnesses = [r9Evidence("E05-SN20.7"),r9Evidence("E05-SA1258")];

function runScopeMigrationChecks(corpus,ledger,claims,evidence){
 checkWorshipReadings();
 checkFourAuthorityPresentation();
 checkRahulaPresentation();
 checkRegisteredShortReadings();
 checkComponentSourceAdmission();
 checkAngulimalaSupplement();
 checkTenSupplement();
 checkBoundPrimarySupplements();
 checkReviewedPathSuccessor();
 checkAdmittedOutputLinks(R9_CORE_EVIDENCE,R9_CORE_CLAIMS);
 checkVelamaReadings();
 checkVelamaScenes();
 checkKalamaAssurances();
 checkKalamaScenes();
 checkResearchOnlyNotes(evidence);
 checkBrahmaScenes();
 checkFourDeskCases();
 checkLabPresentation();
 checkMeritComparisons();
 checkQuestPresentation();
 checkTwoArrowsPresentation();
 checkFruitPresentation();
 checkSenseReadings();
 checkSixDirectionsReadings();
 checkTransmissionCases();
 checkFoodPresentation();
 checkTruthAnattaReadings();
 const aggregateBase=projectAggregateNames(anattaClaim,anattaWitnesses);
 need(JSON.stringify(aggregateBase)===JSON.stringify(projectAggregateNames(anattaClaim,[...anattaWitnesses].reverse())),"R9_ANATTA_NAME_ORDER");
 for(const bad of [undefined,["色","受","想","識","行"],["色","受","想","行","未核定義"],["色","受"]])expectReject(()=>projectAggregateNames({...anattaClaim,aggregateNames:bad},anattaWitnesses),"R9_ANATTA_NAMES");
 const frameworkBase=projectPathFramework(pathClaim,pathWitnesses);
 need(JSON.stringify(frameworkBase)===JSON.stringify(projectPathFramework(pathClaim,[...pathWitnesses].reverse())),"R9_PATH_FRAMEWORK_ORDER");
 const fw=pathWitnesses.find(w=>w.id==="E17-SA783");
 for(const bad of [undefined,{...fw.pathFramework,text:"未核教義"},{...fw.pathFramework,locator:"T02.203a01–18"},{...fw.pathFramework,sourceBlob:"0".repeat(40)}])expectReject(()=>projectPathFramework(pathClaim,pathWitnesses.map(w=>w.id===fw.id?{...w,pathFramework:bad}:w)),"R9_PATH_FRAMEWORK");
 expectReject(()=>projectPathFramework(pathClaim,pathWitnesses.map(w=>w.id===fw.id?{...w,url:"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0203a01"}:w)),"R9_PATH_FRAMEWORK");
 checkMindJhanaRows();
 checkLeaksReadings();
 checkEightThoughtsReadings();
 checkPatienceReadings();
 checkKammaPresentation();
 checkGiftPresentations();
 const a=validateSourceArchive(corpus,ledger,claims,evidence),h=renderQualifiedClaim(pilot,witnesses);
 const twoArrowsProjected=projectQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses);
 need(twoArrowsProjected.sources.length===2,"TWO_ARROWS_TWO_WITNESSES");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0]]),"SCOPE_WITNESS_MISSING");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0],{...twoArrowsWitnesses[1],transmissionKey:twoArrowsWitnesses[0].transmissionKey}]),"SCOPE_SAME_TRANSMISSION");
 expectReject(()=>projectQualifiedClaim(twoArrowsClaim,[twoArrowsWitnesses[0],{...twoArrowsWitnesses[1],access:"CATALOG_ONLY"}]),"SCOPE_PRIMARY_NOT_READ");

 need(h.includes("SN 20.7")&&h.includes("第1258經")&&h.includes("木楔")&&h.includes("牛皮"),"SCOPE_PILOT_MISSING");assertNoLegacyRestoration(h);
 const notice=renderArchiveReference("src-hist-l0426",a);need(notice.includes('id="src-hist-l0426"')&&!notice.includes("Nattier")&&!notice.includes("心經"),"ARCHIVE_NOTICE_LEAK");assertNoLegacyRestoration(notice);
 need(!renderQualifiedClaim({...pilot,rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_CLAIM_FIELD_LEAK");
 need(!renderQualifiedClaim(pilot,[{...witnesses[0],rawLegacyBody:"EXCLUDED_RAW_SENTINEL"},witnesses[1]]).includes("EXCLUDED_RAW_SENTINEL"),"SCOPE_RAW_WITNESS_FIELD_LEAK");
 for(const status of ["PENDING","EXCLUDED",undefined])expectReject(()=>projectQualifiedClaim({...pilot,scopeStatus:status},witnesses),"SCOPE_NOT_CORE");
 expectReject(()=>projectQualifiedClaim({...pilot,witnessIds:[witnesses[0].id]},witnesses),"SCOPE_WITNESS_IDS");
 const withSecond=(fields)=>[witnesses[0],{...witnesses[1],...fields}];
 for(const fields of [{scopeReview:"UNREVIEWED"},{publicUse:"ARCHIVE_BOOKMARK_ONLY"},{scopeReason:""},{scopeReview:undefined}])expectReject(()=>projectQualifiedClaim({...pilot,...fields},witnesses),"R9_CORE_PUBLIC_USE");
 for(const fields of [{scopeStatus:"PENDING"},{scopeStatus:"EXCLUDED"},{scopeStatus:undefined},{scopeReview:"UNREVIEWED"},{publicUse:"ARCHIVE_BOOKMARK_ONLY"},{scopeReason:""}])expectReject(()=>projectQualifiedClaim(pilot,withSecond(fields)),"R9_WITNESS_PUBLIC_USE");
 for(const [fields,code] of [[{transmissionKey:witnesses[0].transmissionKey},"SCOPE_SAME_TRANSMISSION"],[{textKey:witnesses[0].textKey},"SCOPE_SAME_TEXT"],[{sourceKind:"COMMENTARY"},"SCOPE_SOURCE_KIND"],[{sourceQualification:"LATE_TEXT"},"SCOPE_SOURCE_KIND"],[{access:"CATALOG_ONLY"},"SCOPE_PRIMARY_NOT_READ"],[{supportedClaimIds:["C14-007"]},"SCOPE_WRONG_PROPOSITION"],[{locator:""},"SCOPE_WITNESS_FIELD"]])expectReject(()=>projectQualifiedClaim(pilot,withSecond(fields)),code);

 // Each fixture starts with all required fields, a distinct text key and the same
 // exact proposition. Change only transmission identity (and genre for the cross-genre case).
 const identityPair=(a,b,second={})=>[ {...witnesses[0],transmissionKey:a},{...witnesses[1],transmissionKey:b,...second} ];
 for(const [a,b] of Object.entries(transmissionAliases)){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair(a,b)),"SCOPE_SAME_TRANSMISSION");
 }
 for(const [a,b] of [["dharmaguptaka-da","dharmaguptaka-vinaya"],["sarvastivada-samyukta","sarvastivada-vinaya"],["mahisasaka","mahisasaka-vinaya"],["mahasamghika","mahasamghika-vinaya"],["mulasarvastivada","mulasarvastivada-vinaya"],["sarvastivada-related","sarvastivada"],["sarvastivada-related","mulasarvastivada"],["sarvastivada-early-agama","mulasarvastivada-vinaya"]]){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair(a,b,{sourceKind:"VINAYA"})),"SCOPE_SAME_TRANSMISSION");
 }
 for(const key of ["invented-school","sarvastivada-new-translation","THERAVADA-PALI","__proto__"]){
   expectReject(()=>projectQualifiedClaim(pilot,identityPair("theravada-pali",key)),"SCOPE_UNKNOWN_TRANSMISSION");
 }
 for(const [a,b] of [["theravada-pali","sarvastivada-related"],["dharmaguptaka-da","mahisasaka-vinaya"],["sarvastivada-vinaya","mulasarvastivada-vinaya"]]){
   need(validateQualifiedClaim(pilot,identityPair(a,b)).sources.length===2,"SCOPE_DISTINCT_TRANSMISSION_PAIR");
 }
 // Regression: client serialization used to accept research-only, unrelated and arbitrary raw fields.
 // A structurally qualified ID cannot authorize changed public prose or a substituted locator.
 for(const fields of [{statement:"UNADMITTED_FIXTURE"},{story:"UNADMITTED_FIXTURE"},{differences:"UNADMITTED_FIXTURE"},{limitations:"UNADMITTED_FIXTURE"}]){
  expectReject(()=>projectQualifiedClaim({...pilot,...fields},witnesses),"R9_PUBLIC_CLAIM_MISMATCH");
  expectReject(()=>renderQualifiedClaim({...pilot,...fields},witnesses),"R9_PUBLIC_CLAIM_MISMATCH");
  expectReject(()=>publicWitnessRecords({...pilot,...fields},witnesses),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 for(const fields of [{url:"https://example.invalid/not-the-admitted-source"},{locator:"UNADMITTED_FIXTURE"},{support:"UNADMITTED_FIXTURE"},{version:"UNADMITTED_FIXTURE"},{independence:"UNADMITTED_FIXTURE"}]){
  expectReject(()=>renderQualifiedClaim(pilot,[{...witnesses[0],...fields},witnesses[1]]),"R9_PUBLIC_WITNESS_MISMATCH");
 }
 const clientBase=publicWitnessRecords(vinayaRules,vinayaRuleWitnesses);
 const clientChanged=fields=>[{...vinayaRuleWitnesses[0],...fields},...vinayaRuleWitnesses.slice(1)];
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({scopeStatus:"EXCLUDED"})),"R9_WITNESS_PUBLIC_USE");
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({access:"CATALOG_ONLY"})),"SCOPE_PRIMARY_NOT_READ");
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({supportedClaimIds:[pilot.id]})),"SCOPE_WRONG_PROPOSITION");
 expectReject(()=>publicWitnessRecords(vinayaRules,[...vinayaRuleWitnesses,witnesses[0]]),"R9_CLIENT_EXTRA_WITNESS");
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({support:"UNADMITTED_FIXTURE"})),"R9_CLIENT_WITNESS_MISMATCH");
 expectReject(()=>publicWitnessRecords(vinayaRules,clientChanged({ruleNotes:["UNADMITTED_FIXTURE"]})),"R9_CLIENT_WITNESS_MISMATCH");
 need(JSON.stringify(publicWitnessRecords(vinayaRules,clientChanged({rawLegacyBody:"UNADMITTED_FIXTURE"})))===JSON.stringify(clientBase),"R9_CLIENT_RAW_FIELD_LEAK");
 // Each six-group edition reading must come from its own admitted witness.
 const womenProjection=projectWomenDialogue(womenClaim,womenWitnesses,womenGroupHeaders);
 for(const field of ["label","question","key"]){const changed=womenGroupHeaders.map((h,i)=>i===0?{...h,[field]:"UNADMITTED_FIXTURE"}:h);expectReject(()=>projectWomenDialogue(womenClaim,womenWitnesses,changed),"R9_WOMEN_HEADER_MISMATCH");}
 expectReject(()=>projectWomenDialogue(womenClaim,womenWitnesses,[...womenGroupHeaders].reverse()),"R9_WOMEN_HEADER_MISMATCH");
 need(JSON.stringify(projectWomenDialogue(womenClaim,[...womenWitnesses].reverse(),womenGroupHeaders))===JSON.stringify(womenProjection),"R9_WOMEN_WITNESS_ORDER");
 const changedWomen=fields=>[{...womenWitnesses[0],...fields},womenWitnesses[1]];
 const movedWomenSegment=[{...womenWitnesses[0].segmentReadings[0],locator:"MN73:11.2–11.3"},...womenWitnesses[0].segmentReadings.slice(1)];
 expectReject(()=>projectWomenDialogue(womenClaim,changedWomen({segmentReadings:movedWomenSegment}),womenGroupHeaders),"R9_WOMEN_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectWomenDialogue(womenClaim,changedWomen({segmentReadings:womenWitnesses[1].segmentReadings}),womenGroupHeaders),"R9_WOMEN_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectWomenDialogue(womenClaim,changedWomen({segmentReadings:undefined}),womenGroupHeaders),"R9_WOMEN_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectWomenDialogue(womenClaim,changedWomen({scopeStatus:"PENDING"}),womenGroupHeaders),"R9_WITNESS_PUBLIC_USE");
 // Bind edition-specific definitions to their admitted records.
 const depProjection=projectDependentRows(dependentClaim,dependentWitnesses,dependentHeaders);
 need(JSON.stringify(projectDependentRows(dependentClaim,[...dependentWitnesses].reverse(),dependentHeaders))===JSON.stringify(depProjection),"R9_DEPENDENT_WITNESS_ORDER");
 const depMeta=dependentClaim.dependentPresentation;
 for(const changed of [undefined,{...depMeta,headers:depMeta.headers.slice(1)},{...depMeta,headers:[...depMeta.headers].reverse()},{...depMeta,headers:[["無明","UNADMITTED_FIXTURE"],...depMeta.headers.slice(1)]},{...depMeta,arise:"UNADMITTED_FIXTURE"},{...depMeta,cease:"UNADMITTED_FIXTURE"},{...depMeta,staticText:"UNADMITTED_FIXTURE"}]){
  expectReject(()=>projectDependentPresentation({...dependentClaim,dependentPresentation:changed},dependentWitnesses),"R9_DEPENDENT_PRESENTATION_MISMATCH");
 }
 expectReject(()=>projectDependentRows(dependentClaim,dependentWitnesses,[["無明","UNADMITTED_FIXTURE"],...dependentHeaders.slice(1)]),"R9_DEPENDENT_GROUP_KEYS");
 const depElements=new Map(),depNode=id=>{if(!depElements.has(id))depElements.set(id,{setAttribute(){},addEventListener(k,fn){this[k]=fn}});return depElements.get(id)};
 installDependent(depProjection,makeDependentModel,{arise:depMeta.arise,cease:depMeta.cease},{getElementById:()=>({querySelector:depNode})});
 need(depNode("#dep-formula").textContent===depMeta.arise,"R9_DEPENDENT_FORMULA_ARISE");
 depNode("#dep-cease").click();
 need(depNode("#dep-formula").textContent===depMeta.cease,"R9_DEPENDENT_FORMULA_CEASE");
 const changedDep=fields=>[{...dependentWitnesses[0],...fields},...dependentWitnesses.slice(1)];
 const depSegments=dependentWitnesses[0].segmentReadings;
 expectReject(()=>projectDependentRows(dependentClaim,changedDep({segmentReadings:[{...depSegments[0],locator:"SN12.2:11.1–7"},...depSegments.slice(1)]}),dependentHeaders),"R9_DEPENDENT_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectDependentRows(dependentClaim,changedDep({segmentReadings:[{...depSegments[0],answer:"UNADMITTED_FIXTURE"},...depSegments.slice(1)]}),dependentHeaders),"R9_DEPENDENT_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectDependentRows(dependentClaim,changedDep({segmentReadings:dependentWitnesses[1].segmentReadings}),dependentHeaders),"R9_DEPENDENT_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectDependentRows(dependentClaim,changedDep({segmentReadings:undefined}),dependentHeaders),"R9_DEPENDENT_SEGMENT_RECORD_MISMATCH");
 expectReject(()=>projectDependentRows(dependentClaim,changedDep({scopeStatus:"PENDING"}),dependentHeaders),"R9_WITNESS_PUBLIC_USE");
 // Council case summaries and each edition reading must be admitted; not merely correctly labeled.
 for(const [claim,records] of [[councilFirst,councilFirstW],[councilSecond,councilSecondW]]){
  const good=projectCouncilDesk(claim,records);
  need(JSON.stringify(projectCouncilDesk(claim,[...records].reverse()))===JSON.stringify(good),"R9_COUNCIL_WITNESS_ORDER");
  const changed=fields=>[{...records[0],...fields},...records.slice(1)];
  const reading=records[0].councilReading;
  expectReject(()=>projectCouncilDesk(claim,changed({councilReading:{...reading,short:"UNADMITTED_FIXTURE"}})),"R9_COUNCIL_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectCouncilDesk(claim,changed({councilReading:{...reading,links:records[1].councilReading.links}})),"R9_COUNCIL_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectCouncilDesk(claim,changed({councilReading:records[1].councilReading})),"R9_COUNCIL_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectCouncilDesk(claim,changed({councilReading:undefined})),"R9_COUNCIL_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectCouncilDesk(claim,changed({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
  expectReject(()=>projectCouncilDesk({...claim,councilDesk:{...claim.councilDesk,shared:"UNADMITTED_FIXTURE"}},records),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 checkMettaReadings();
 // First/second story pairs: bind row metadata and both edition passages.
 for(const claim of [everydayClaims[0],everydayClaims[3],...["C00-007-R9-01","C00-011-R9-01","C00-014-R9-01"].map(r9Claim)]){
  const records=everydayPairWitnesses(claim),p=records[0].pairedReading,good=projectEverydayPair(claim,records);
  need(JSON.stringify(projectEverydayPair(claim,[...records].reverse()))===JSON.stringify(good),"R9_PAIR_WITNESS_ORDER");
  const changed=fields=>[{...records[0],...fields},records[1]];
  expectReject(()=>projectEverydayPair(claim,changed({pairedReading:{...p,segments:[{...p.segments[0],url:p.segments[1].url},...p.segments.slice(1)]}})),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectEverydayPair(claim,changed({pairedReading:records[1].pairedReading})),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectEverydayPair(claim,changed({pairedReading:undefined})),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
  expectReject(()=>projectEverydayPair(claim,changed({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
  expectReject(()=>projectEverydayPair({...claim,pairedReadingRows:[{...claim.pairedReadingRows[0],body:"UNADMITTED_FIXTURE"},...claim.pairedReadingRows.slice(1)]},records),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 for(const [id,n,route] of [["C00-007-R9-01",4,true],["C00-011-R9-01",5,false]]){
  const c=r9Claim(id),w=c.witnessIds.map(r9Evidence),good=projectPairedEdition(c,w,n,route);
  need(JSON.stringify(good)===JSON.stringify(projectPairedEdition(c,[...w].reverse(),n,route)),"R9_PAIR_EDITION_ORDER");
  for(let i=0;i<2;i++){
   const mutate=fn=>w.map((x,j)=>{if(i!==j)return x;const p=JSON.parse(JSON.stringify(x.pairedReading));fn(p);return {...x,pairedReading:p}});
   expectReject(()=>projectPairedEdition(c,mutate(p=>{p.edition.pop()}),n,route),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
   expectReject(()=>projectPairedEdition(c,mutate(p=>{p.edition[0].body="UNADMITTED_FIXTURE"}),n,route),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
   expectReject(()=>projectPairedEdition(c,mutate(p=>{p.edition[0].url=p.edition[1].url}),n,route),"R9_PAIR_SEGMENT_RECORD_MISMATCH");
  }
 }
 // Eightfold-path definition readings are not interchangeable across editions.
 const pathProjection=projectPathDefinitions(pathClaim,pathWitnesses);
 need(JSON.stringify(projectPathDefinitions(pathClaim,[...pathWitnesses].reverse()))===JSON.stringify(pathProjection),"R9_PATH_WITNESS_ORDER");
 const pathMeta=pathClaim.pathHeaders;
 for(const changed of [undefined,pathMeta.slice(1),[...pathMeta].reverse(),[{...pathMeta[0],label:"UNADMITTED_FIXTURE"},...pathMeta.slice(1)],[{...pathMeta[0],gloss:"UNADMITTED_FIXTURE"},...pathMeta.slice(1)],[{...pathMeta[0],key:pathMeta[1].key},...pathMeta.slice(1)]]){
  expectReject(()=>projectPathDefinitions({...pathClaim,pathHeaders:changed},pathWitnesses),"R9_PATH_HEADER_MISMATCH");
 }
 for(const id of ["E17-SN458","E17-SA784","E17-MA189"]){
  const w=pathWitnesses.find(x=>x.id===id),reading=w.pathReading;
  const change=fields=>pathWitnesses.map(x=>x.id===id?{...x,...fields}:x);
  expectReject(()=>projectPathDefinitions(pathClaim,change({pathReading:{...reading,segments:[{...reading.segments[0],locator:reading.segments[1].locator},...reading.segments.slice(1)]}})),"R9_PATH_READING_MISMATCH");
  expectReject(()=>projectPathDefinitions(pathClaim,change({pathReading:{...reading,segments:[{...reading.segments[0],answer:"UNADMITTED_FIXTURE"},...reading.segments.slice(1)]}})),"R9_PATH_READING_MISMATCH");
  expectReject(()=>projectPathDefinitions(pathClaim,change({pathReading:undefined})),"R9_PATH_READING_MISMATCH");
  expectReject(()=>projectPathDefinitions(pathClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
 expectReject(()=>projectPathDefinitions(pathClaim,pathWitnesses.map(x=>x.id==="E17-SA784"?{...x,pathReading:pathWitnesses.find(y=>y.id==="E17-MA189").pathReading}:x)),"R9_PATH_READING_MISMATCH");
 // Previously the MA221 and MA180 pair blobs did not match their fixed original edition.
 for(const id of ["E00-MA221","E00-MA180"]){
  const w=r9Evidence(id);
  assertPairedSourceBlob(w,w.pairedReading);
  expectReject(()=>assertPairedSourceBlob(w,{...w.pairedReading,sourceBlob:"c61671843a4c839c6ee61869eee69341ced8cab9"}),"R9_PAIR_SOURCE_BLOB_MISMATCH");
 }
 need(JSON.stringify(projectArrowDoctrine(arrowDoctrineClaim,[...arrowDoctrineWitnesses].reverse()))===JSON.stringify(arrowDoctrine),"R9_ARROW_DOCTRINE_ORDER");
 for(const w of arrowDoctrineWitnesses){
  const change=fields=>arrowDoctrineWitnesses.map(x=>x.id===w.id?{...x,...fields}:x),r=w.arrowDoctrine;
  expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,change({arrowDoctrine:{...r,segments:[{...r.segments[0],text:"UNADMITTED_FIXTURE"},...r.segments.slice(1)]}})),"R9_ARROW_DOCTRINE_MISMATCH");
  expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,change({arrowDoctrine:{...r,segments:[{...r.segments[0],locator:r.segments[10].locator},...r.segments.slice(1)]}})),"R9_ARROW_DOCTRINE_MISMATCH");
  expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,change({arrowDoctrine:{...r,segments:r.segments.slice(1)}})),"R9_ARROW_DOCTRINE_MISMATCH");
  expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,change({arrowDoctrine:undefined})),"R9_ARROW_DOCTRINE_MISMATCH");
  expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
 expectReject(()=>projectArrowDoctrine(arrowDoctrineClaim,arrowDoctrineWitnesses.map(w=>({...w,arrowDoctrine:arrowDoctrineWitnesses.find(x=>x.id!==w.id).arrowDoctrine}))),"R9_ARROW_DOCTRINE_MISMATCH");
 const tenRead=projectTenCourseRows(tenClaim,tenWitnesses);
 need(tenRead.length===10&&tenRead.every(r=>r.readings.length===3),"R9_TEN_FULL_EDITION_ROWS");
 need(JSON.stringify(projectTenCourseRows(tenClaim,[...tenWitnesses].reverse()))===JSON.stringify(tenRead),"R9_TEN_ORDER");
 for(const w of tenWitnesses.filter(w=>w.tenCourseReading)){
  const r=w.tenCourseReading,change=fields=>tenWitnesses.map(x=>x.id===w.id?{...x,...fields}:x);
  expectReject(()=>projectTenCourseRows(tenClaim,change({tenCourseReading:{...r,segments:[{...r.segments[0],wholesome:r.segments[1].wholesome},...r.segments.slice(1)]}})),"R9_TEN_READING_MISMATCH");
  expectReject(()=>projectTenCourseRows(tenClaim,change({tenCourseReading:{...r,segments:r.segments.slice(1)}})),"R9_TEN_READING_MISMATCH");
  expectReject(()=>projectTenCourseRows(tenClaim,change({tenCourseReading:{...r,sourceBlob:"0000000000000000000000000000000000000000"}})),"R9_TEN_READING_MISMATCH");
 }
 expectReject(()=>projectTenCourseRows(tenClaim,tenWitnesses.map(w=>w.id==="E00-SA1042"?{...w,tenCourseReading:tenWitnesses[0].tenCourseReading}:w)),"R9_TEN_ABBREVIATED_WITNESS");
 const sivakaRead=projectSivakaReading(sufferingClaim,sufferingWitnesses);
 need(JSON.stringify(projectSivakaReading(sufferingClaim,[...sufferingWitnesses].reverse()))===JSON.stringify(sivakaRead),"R9_SIVAKA_ORDER");
 need(sivakaRead.scenes.length===4&&sivakaRead.lists[0].rows.length===8&&sivakaRead.lists[1].rows.length===7,"R9_SIVAKA_COUNTS");
 for(const w of sufferingWitnesses){
  const r=w.sivakaReading,change=fields=>sufferingWitnesses.map(x=>x.id===w.id?{...x,...fields}:x);
  expectReject(()=>projectSivakaReading(sufferingClaim,change({sivakaReading:{...r,segments:[{...r.segments[0],label:"UNADMITTED_FIXTURE"},...r.segments.slice(1)]}})),"R9_SIVAKA_READING_MISMATCH");
  expectReject(()=>projectSivakaReading(sufferingClaim,change({sivakaReading:{...r,segments:r.segments.slice(1)}})),"R9_SIVAKA_READING_MISMATCH");
  expectReject(()=>projectSivakaReading(sufferingClaim,change({sivakaReading:{...r,scenes:[{...r.scenes[0],locator:r.scenes[1].locator},...r.scenes.slice(1)]}})),"R9_SIVAKA_READING_MISMATCH");
  expectReject(()=>projectSivakaReading(sufferingClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
  expectReject(()=>assertSourceBlobBindings({...w,sivakaReading:{...r,sourceBlob:"0000000000000000000000000000000000000000"}}),"R9_SOURCE_BLOB_BINDING");
 }
 expectReject(()=>projectSivakaReading(sufferingClaim,sufferingWitnesses.map(w=>({...w,sivakaReading:sufferingWitnesses.find(v=>v.id!==w.id).sivakaReading}))),"R9_SIVAKA_READING_MISMATCH");
 expectReject(()=>assertSourceBlobBindings({...sufferingWitnesses[0],nested:{wrong:{sourceBlob:"not-a-blob"}}}),"R9_SOURCE_BLOB_BINDING");
 for(const w of R9_CORE_EVIDENCE)assertSourceBlobBindings(w);
 const elephantProjected=projectElephantRows(elephantClaim,[...elephantWitnesses].reverse());
 need(JSON.stringify(elephantProjected)===JSON.stringify(elephantRows),"R9_ELEPHANT_ORDER_INDEPENDENT");
 for(const w of elephantWitnesses){
  const change=fields=>elephantWitnesses.map(x=>x.id===w.id?{...x,...fields}:x);
  const reading=w.elephantReading;
  expectReject(()=>projectElephantRows(elephantClaim,change({elephantReading:{...reading,segments:[{...reading.segments[0],desc:"UNADMITTED_FIXTURE"},...reading.segments.slice(1)]}})),"R9_ELEPHANT_READING_MISMATCH");
  expectReject(()=>projectElephantRows(elephantClaim,change({elephantReading:{...reading,segments:[{...reading.segments[0],loc:reading.segments[1].loc},...reading.segments.slice(1)]}})),"R9_ELEPHANT_READING_MISMATCH");
  expectReject(()=>projectElephantRows(elephantClaim,change({elephantReading:{...reading,segments:reading.segments.slice(1)}})),"R9_ELEPHANT_READING_MISMATCH");
  expectReject(()=>projectElephantRows(elephantClaim,change({elephantReading:undefined})),"R9_ELEPHANT_READING_MISMATCH");
  expectReject(()=>projectElephantRows(elephantClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
 expectReject(()=>projectElephantRows(elephantClaim,elephantWitnesses.map(w=>({...w,elephantReading:elephantWitnesses.find(v=>v.id!==w.id).elephantReading}))),"R9_ELEPHANT_READING_MISMATCH");
 const third={...witnesses[0],id:"third",textKey:"third-early-text",transmissionKey:"theravada-pali"};
 need(validateQualifiedClaim({...pilot,witnessIds:[...pilot.witnessIds,"third"]},[...identityPair("sarvastivada-related","mulasarvastivada"),third]).sources.length===3,"SCOPE_THIRD_DISTINCT_TRANSMISSION");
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

// Use existing claim-specific admission and exact passages for both older panels.
function linkRegisteredPassage(claim,records,id,start,label){
 const w=records.find(x=>x.id===id);
 need(w&&claim.witnessIds.includes(id),"R9_SHORT_READING_WITNESS "+id);
 const url=w.language==="巴利文"?(need(/^\d+\.\d+$/.test(start),"R9_SHORT_READING_PALI"),w.url+"#"+start):(need(/^\d{4}[abc]\d{2}$/.test(start)&&/_p\d{4}[abc]\d{2}$/.test(w.url),"R9_SHORT_READING_HAN"),w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start));
 auditAdmittedOutputLinks({"short-reading-passage":url},[w],[claim]);
 return '<a href="'+esc(url)+'">'+esc(label)+'</a>';
}
function renderRegisteredShortReadings(claim,records,level){
 publicWitnessRecords(claim,records);
 need(level==="h2"||level==="h3","R9_SHORT_READING_LEVEL");
 const cards=claim.witnessIds.map(id=>{
  const w=records.find(x=>x.id===id),r=w.shortReading;
  need(r&&JSON.stringify(r)===JSON.stringify(r9Evidence(id).shortReading)&&[r.heading,r.quote,r.locator,r.start,r.note].every(nonblank),"R9_SHORT_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  return '<div class="card-box"><'+level+'>'+esc(r.heading)+'</'+level+'><blockquote'+(r.lang==="pi"?' lang="pi"':'')+'>'+esc(r.quote)+'</blockquote><p>'+linkRegisteredPassage(claim,records,id,r.start,r.locator)+'；'+esc(r.note)+'</p></div>';
 });
 return '<div class="research-grid-2">'+cards.join("")+'</div>';
}
function renderTeacherNarrative(claim,records){
 publicWitnessRecords(claim,records);
 const rows=claim.teacherNarrative;
 need(Array.isArray(rows)&&rows.length===3&&rows.every(r=>nonblank(r.heading)&&nonblank(r.body)&&Array.isArray(r.refs)&&r.refs.length===2),"R9_TEACHER_NARRATIVE");
 return '<div class="story-subgrid">'+rows.map(r=>'<div class="story-subbox"><h3>'+esc(r.heading)+'</h3><p>'+esc(r.body)+'</p><p class="small">'+r.refs.map(a=>linkRegisteredPassage(claim,records,a.id,a.start,a.label)).join("；")+'。</p></div>').join("")+'</div>';
}
function checkRegisteredShortReadings(){
 for(const [c,ws,level] of [[pilot,witnesses,"h2"],[teacherClaim,teacherWitnesses,"h3"]]){
  const good=renderRegisteredShortReadings(c,ws,level);
  need(ws.every(w=>good.includes(esc(w.shortReading.quote))),"R9_SHORT_READING_OUTPUT");
  expectReject(()=>renderRegisteredShortReadings(c,ws.map((w,i)=>i===0?{...w,shortReading:{...w.shortReading,quote:"未核原文"}}:w),level),"R9_SHORT_READING_MISMATCH");
 }
 const body=renderTeacherNarrative(teacherClaim,teacherWitnesses);
 need(body.includes("巴利本明列對佛、法、僧的信心；漢譯本著重對如來正盡覺的靖信與信根"),"R9_TEACHER_ENDING_VARIANT");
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
 // S02 re-opening the same case is read-only; edits invalidate stale completion and feedback.
 repair=onceReplace(repair,"function show(cases){\n      reset();active=cases.map((c,i)=>{","function show(cases){\n      if(ready&&!panel.hidden)return;\n      reset();active=cases.map((c,i)=>{");
 repair=onceReplace(repair,"select.addEventListener(\"change\",()=>{result.textContent=\"\";feedback.textContent=\"\";submit.disabled=active.some(a=>!a.select.value);});","select.addEventListener(\"change\",()=>{clearCompletion();for(const a of active)a.result.textContent=\"\";feedback.textContent=\"\";submit.disabled=active.some(a=>!a.select.value);});");
 repair=onceReplace(repair,"if(correct!==active.length){feedback.textContent=\"已修復 \"+correct+\"／\"+active.length+\" 塊展牌；請依證據界線重新配對。\";return;}","if(correct!==active.length){clearCompletion();feedback.textContent=\"已修復 \"+correct+\"／\"+active.length+\" 塊展牌；請依證據界線重新配對。\";return;}");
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
 const research='<section id="drum-parallels" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第02站｜共同命題與各傳本異文</div><h1>古鼓原典對讀</h1><p><a class="button secondary" href="./history.html#drum">返回修鼓工作台</a></p><span id="c02-001"></span><span id="e05"></span>'+renderQualifiedClaim(pilot,witnesses)+''+renderRegisteredShortReadings(pilot,witnesses,"h2")+'<p class="small">兩份古代正文短引；各自的現代中文說明為本專案白話，不是逐字合併譯文。</p><details class="story-more"><summary>歷史研究定位（只保留索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("古鼓｜R9共同經律遷移樣本",story,true),"history-research.html":page("古鼓原典對讀｜R9遷移樣本",research),"s02.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S02_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S02_BROKEN_LINK "+m[0]);}
 }
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S03:")&&!script.includes("心經"),"S02_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S05 fixture; not an independently published registry.
const rahulaClaim = r9Claim("C05-001-R9-01");
const rahulaWitnesses = [r9Evidence("E08-MN61"),r9Evidence("E08-MA14"),r9Evidence("E08B-T1442")];

// S05 story, repair exhibits and short quotations share the admitted proposition.
function projectRahulaPresentation(claim,records){
 publicWitnessRecords(claim,records);
 const byId=uniqueMap(records,"Rahula witnesses");
 const link=(id,start,label)=>{
  const w=byId.get(id);need(w&&claim.witnessIds.includes(id),"R9_RAHULA_WRONG_WITNESS "+id);
  const url=w.textKey==="MN61"?(need(/^\d+\.\d+$/.test(start),"R9_RAHULA_PALI_LOCATOR"),w.url+"#"+start):(need(/^\d{4}[abc]\d{2}$/.test(start)&&/_p\d{4}[abc]\d{2}$/.test(w.url),"R9_RAHULA_HAN_LOCATOR"),w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start));
  auditAdmittedOutputLinks({"rahula-passage":url},[w],[claim]);
  return '<a href="'+esc(url)+'">'+esc(label)+'</a>';
 };
 const narrative=claim.rahulaNarrative;
 need(Array.isArray(narrative)&&narrative.length===3&&narrative.every(r=>nonblank(r.heading)&&nonblank(r.body)&&Array.isArray(r.refs)&&r.refs.length>=2),"R9_RAHULA_NARRATIVE");
 const exhibits=claim.rahulaExhibits;
 need(Array.isArray(exhibits)&&exhibits.length===7&&new Set(exhibits.map(r=>r.prompt)).size===7&&exhibits.every(r=>[r.prompt,r.material,r.why].every(nonblank)),"R9_RAHULA_EXHIBITS");
 const reading=claim.witnessIds.map(id=>{
  const w=byId.get(id),r=w.rahulaReading,registered=r9Evidence(id).rahulaReading;
  need(r&&JSON.stringify(r)===JSON.stringify(registered)&&[r.heading,r.quote,r.locator,r.start,r.note].every(nonblank),"R9_RAHULA_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  return '<div class="card-box"><h2>'+esc(r.heading)+'</h2><blockquote'+(r.lang==='pi'?' lang="pi"':'')+'>'+esc(r.quote)+'</blockquote><p>'+link(id,r.start,r.locator)+'；'+esc(r.note)+'</p></div>';
 });
 return {narrative:'<div class="story-subgrid">'+narrative.map(r=>'<div class="story-subbox"><h2>'+esc(r.heading)+'</h2><p>'+esc(r.body)+'</p><p class="small">'+r.refs.map(a=>link(a.id,a.start,a.label)).join("；")+'。</p></div>').join("")+'</div>',quotations:'<div class="research-grid-2">'+reading.join("")+'</div>',exhibits,link};
}
function projectRahulaExhibits(script,rows){
 const byPrompt=new Map(rows.map(r=>[r.prompt,r])),seen=new Set();
 const pattern=/(\{prompt:)("(?:[^"\\]|\\.)*")(,material:)("(?:[^"\\]|\\.)*")(,options:\[\[[\s\S]*?\]\],answer:"(?:[^"\\]|\\.)*",why:)("(?:[^"\\]|\\.)*")(\})/g;
 const result=script.replace(pattern,(whole,pre,prompt,mat,old,rest,why,close)=>{
  const key=JSON.parse(prompt),r=byPrompt.get(key);
  need(r&&!seen.has(key),"R9_RAHULA_UNREVIEWED_EXHIBIT "+key);seen.add(key);
  return pre+prompt+mat+JSON.stringify(r.material)+rest+JSON.stringify(r.why)+close;
 });
 need(seen.size===rows.length,"R9_RAHULA_EXHIBIT_COVERAGE");
 return result;
}
function checkRahulaPresentation(){
 const good=projectRahulaPresentation(rahulaClaim,rahulaWitnesses);
 need(good.exhibits.every(r=>!r.material.includes("762b01")),"R9_RAHULA_OUT_OF_SCOPE_RULE");
 for(const field of ["quote","start","sourceBlob"]){
  const bad=rahulaWitnesses.map((w,i)=>i===0?{...w,rahulaReading:{...w.rahulaReading,[field]:"unreviewed"}}:w);
  expectReject(()=>projectRahulaPresentation(rahulaClaim,bad),"R9_RAHULA_READING_MISMATCH");
 }
 const altered={...rahulaClaim,rahulaNarrative:rahulaClaim.rahulaNarrative.map((r,i)=>i===0?{...r,body:"未核定義"}:r)};
 expectReject(()=>projectRahulaPresentation(altered,rahulaWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
}

function buildS05Migration({historyHtml,historyJs,claims,evidence,archive,ledger}){
 const parent=claims.filter(c=>c.id==="C05-001"),cards=evidence.filter(e=>["E08","E08B"].includes(e.id));
 need(parent.length===1&&parent[0].station===5&&parent[0].publicAnchor==="#rahula"&&parent[0].researchAnchor==="#rahula-reflection"&&["E08","E08B"].every(id=>parent[0].evidenceIds.includes(id)),"S05_REAL_CLAIM_ROUTE");
 need(cards.length===2&&cards.every(c=>c.access==="PRIMARY_CHECKED")&&cards.some(c=>c.id==="E08"&&c.locator.includes("MN 61")&&c.locator.includes("436a19"))&&cards.some(c=>c.id==="E08B"&&c.locator.includes("760b16")&&c.locator.includes("761b17")),"S05_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(rahulaClaim,rahulaWitnesses),reviewed=projectRahulaPresentation(rahulaClaim,rahulaWitnesses);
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
 interaction=projectRahulaExhibits(interaction,reviewed.exhibits);
 // Keep the two experienced routes visible and move keyboard focus to the new story state; never report an action the reader did not take.
 for(const [a,b] of [
  [
    "<div id=\"s05-story-log\" class=\"r83-order-list\"></div><div id=\"s05-story-actions\" class=\"r83-controls\"></div><button type=\"button\" id=\"s05-story-rewind\">重來，比較另一條路</button><button type=\"button\" id=\"s05-story-reset\">全部重置</button><p id=\"s05-story-status\" role=\"status\"></p>",
    "<p id=\"s05-story-progress\" class=\"small\"></p><div id=\"s05-story-log\" class=\"r83-order-list\"></div><p id=\"s05-story-status\" role=\"status\" tabindex=\"-1\"></p><div id=\"s05-story-actions\" class=\"r83-controls\"></div><button type=\"button\" id=\"s05-story-rewind\">重來，比較另一條路</button><button type=\"button\" id=\"s05-story-reset\">全部重置</button>"
  ],
  [
    "兩條路與四張原典展牌都已完成：事前預防、做中停止、事後修正，以及身口意的不同處置。",
    "兩條生活路線與四張原典展牌都已完成。回看這次的行為後果，並分辨原典對做前、做中、做後及身口意的教誡。"
  ],
  [
    "    function story(){\n      storyLog.replaceChildren",
    "    function story(){\n      $(\"#s05-story-progress\").textContent=\"兩條生活路線：事前預防\"+(prevention?\"已體驗\":\"尚未體驗\")+\"；事後補救\"+(repair?\"已體驗\":\"尚未體驗\")+\"。\";\n      storyLog.replaceChildren"
  ],
  [
    "b.addEventListener(\"click\",action);storyActions.append(b);",
    "b.addEventListener(\"click\",()=>{action();storyStatus.focus();});storyActions.append(b);"
  ],
  [
    "scenario.querySelector(\"#s05-story-rewind\").addEventListener(\"click\",()=>{sourceRepair.reset();clearCompletion();stage=0;path=[];story();});",
    "scenario.querySelector(\"#s05-story-rewind\").addEventListener(\"click\",()=>{sourceRepair.reset();clearCompletion();stage=0;path=[];story();storyStatus.focus();});"
  ],
  [
    "scenario.querySelector(\"#s05-story-reset\").addEventListener(\"click\",()=>{prevention=false;repair=false;sourceRepair.reset();clearCompletion();stage=0;path=[];story();});",
    "scenario.querySelector(\"#s05-story-reset\").addEventListener(\"click\",()=>{prevention=false;repair=false;sourceRepair.reset();clearCompletion();stage=0;path=[];story();storyStatus.focus();});"
  ],
  [
    "document.addEventListener(\"change\",event=>{if(event.target.closest(\"#s05-source-repair\"))clearCompletion();});",
    "document.addEventListener(\"change\",event=>{if(event.target.closest(\"#s05-source-repair\")){clearCompletion();for(const result of allNodes('#s05-source-repair [id$=\"-result\"]'))result.textContent=\"\";storyStatus.textContent=\"兩條生活路線仍保留；展牌答案已修改，請重新查驗四張展牌。\";}});"
  ]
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
 const story='<section id="rahula" class="chapter theme-storybook" data-station="5" tabindex="-1"><div class="container"><div class="kicker">第05站｜羅睺羅的誠實課</div><h1>一盆水、一頭象、一面鏡子：誠實為什麼重要？</h1><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p class="note">以下是不同古代經律的共同骨架及各版差異的白話改寫；不是佛陀逐字錄音，也不是現代心理學實驗。</p>'+reviewed.narrative+'<details class="story-more" id="s05-vinaya-witness"><summary>另一份廣律故事：為什麼來訪者找不到佛陀？</summary><p>T1442 個別敘事：有人來問佛陀住哪裡，羅怙羅故意指錯路，讓他們找不到人、十分疲倦。比丘將此事稟告佛陀，佛陀才來教誡。水器末兩步在這本是傾側、覆地，而非倒覆、翻仰。這本及 MA 14 另有王象後與結尾偈頌，不能補進巴利原文。</p><p class="small">'+reviewed.link("E08B-T1442","0760b16","T23.760b16–761b17")+'。</p><details id="s05-vinaya-question"><summary>故事結束時，已制定妄語戒了嗎？</summary><p>這個傳本明說「此是緣起，尚未制戒。」（'+reviewed.link("E08B-T1442","0761b17","T23.761b17")+'）其後另敘制戒事件；不把故事的教誡冒稱戒條已於此時制定。</p></details></details></div>'+play+'<p id="r9-completion" data-completed="false" role="status" class="small js-only">尚未完成兩條生活路線與展牌修復。</p><div class="story-takeaway"><h2>帶回日常生活的三面鏡子</h2><p>想做以前：避免傷害。正在做時：發現有害就停止。做完之後：承認並修正已造成的傷害，避免再犯；無害的善行繼續培育。互動的群組故事是現代虛構，不能保證對方立刻原諒或消除所有後果。</p><p>'+esc(p.limitations)+'</p></div><div class="source-door" id="s-rahula"><p><strong>原典：</strong>MN 61:2–18；MA 14 T01.436a19–437b22；T1442 T23.760b16–761b17。</p><a class="button secondary" href="./history-research.html#rahula-reflection">逐本核對原典、故事與不同水器動作</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#rahula");
 need(archiveRows.length===18,"S05_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch07","src-early-ch04",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="rahula-reflection" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第05站｜三份經律的共同教誡與異文</div><h1>羅睺羅原典對讀</h1><p><a class="button secondary" href="./history.html#rahula">返回羅睺羅故事及操作</a></p><span id="c05-001"></span><span id="e08"></span><span id="e08b"></span>'+renderQualifiedClaim(rahulaClaim,rahulaWitnesses)+''+reviewed.quotations+'<p class="small">三份古代正文的短引與白話分開；不把同系漢譯再算一份完全獨立的家族，也不把古經當成業報的實驗證明。</p><details class="story-more"><summary>舊研究定位（保存索引，不公開原稿）</summary>'+references+'</details></div></section>';
 const outputs={"history.html":page("羅睺羅｜R9共同經律遷移樣本",story,true),"history-research.html":page("羅睺羅原典對讀｜R9遷移樣本",research),"s05.js":script};
 for(const html of [outputs["history.html"],outputs["history-research.html"]]){assertNoLegacyRestoration(html);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"S05_DUPLICATE_IDS")}
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html")))for(const m of html.matchAll(/href="(?:\.\/)?(history(?:-research)?\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"S05_BROKEN_LINK "+m[0]);}
 need(!script.includes("localStorage")&&!script.includes("S12:")&&!script.includes("S06:")&&!script.includes("碑銘")&&!script.includes("心經"),"S05_UNREVIEWED_JS");
 return outputs;
}


// Reviewed S03 claim/witnesses and shared staged output of qualified stations.
const teacherClaim = r9Claim("C03-001-R9-01");
const teacherWitnesses = [r9Evidence("E06-MN47"),r9Evidence("E06-MA186")];

function refineTeacherPlay(play){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error("S03_READER_PLAY "+a.slice(0,100));return s.replace(a,()=>b)};
 const a=play.indexOf('          <div class="tab-row js-only" role="group" aria-label="切換觀察的時間點">'),z=play.indexOf('          <p id="s03-stage-text"',a);
 if(a<0||z<=a)throw Error("S03_READER_TABS");
 let tabs=play.slice(a,z);play=play.slice(0,a)+play.slice(z);
 tabs=one(tabs,'第 1 頁：剛認識兩週','第 1 期｜剛認識');tabs=one(tabs,'第 2 頁：成名與大筆捐款進來後（出現矛盾）','第 2 期｜成名後');tabs=one(tabs,'第 3 頁：被學生公開質疑錯誤時','第 3 期｜被質疑');
 play=one(play,'<div class="play">','<div class="play" id="s03-workbench">');
 play=one(play,'      <div class="play-split">',tabs+'      <div class="play-split">');
 play=one(play,'id="s03-time-badge"','id="s03-time-badge" tabindex="-1"');
 play=one(play,'            <div class="drawer-bank" style="margin:10px 0 0">','            <details id="s03-evidence-drawers" class="story-subbox"><summary>查證提示：三種資料有何不同？</summary><div class="drawer-bank" style="margin:10px 0 0">');
 play=one(play,'            </div>\n          </div>\n        </div>\n\n        <div class="play-split-side">','            </div></details>\n          </div>\n        </div>\n\n        <div class="play-split-side">');
 play=one(play,'          <div class="controls js-only" style="margin-top:10px" role="group" aria-label="整理這頁筆記與結論">','          <details id="s03-quick-check" class="story-subbox js-only"><summary>補充練習：試判斷這一期</summary><div class="controls js-only" style="margin-top:10px" role="group" aria-label="整理這頁筆記與結論">');
 play=one(play,'            <button type="button" id="s03-reset">重設筆記本</button>\n','');
 play=one(play,'再整理你的筆記判斷。</p>','再整理你的筆記判斷。</p></details><div class="controls js-only"><button type="button" id="s03-reset">重設筆記本</button></div>');
 return play;
}

// Merely browsing an archived page does not invalidate the verified poster.
function refineTeacherInteraction(s){
 const pairs=[
 ['const diary = new Map();','const diary = new Map();\n    let compared=false;'],
 ['    allNodes("[data-tstage]").forEach(b => b.addEventListener("click", () => {\n      cur = b.dataset.tstage;','    const selectStage = key => {\n      if(!Object.hasOwn(pages,key))return;\n      cur=key;'],
 ['      renderS();renderDiary();\n    }));\n    allNodes("[data-tjudge]")','      renderS();renderDiary();\n    };\n    allNodes("[data-tstage]").forEach(b=>b.addEventListener("click",()=>selectStage(b.dataset.tstage)));\n    allNodes("[data-tjudge]")'],
 ['cur = "early"; diary.clear(); choices.clear(); clearCompletion(); renderDiary();','cur = "early"; diary.clear(); choices.clear(); compared=false; clearCompletion(); renderDiary();'],
 ['<button type="button" id="s03-diary-save">歸檔這頁材料</button></div><div id="s03-diary-list" class="r83-order-list"></div>','<button type="button" id="s03-diary-save">歸檔這頁材料</button><button type="button" id="s03-diary-next" disabled>下一期未歸檔紀錄</button></div><details id="s03-archive-list" class="story-subbox"><summary id="s03-archive-count">已歸檔筆記（0／3）</summary><div id="s03-diary-list" class="r83-order-list"></div></details>'],
 ['jOut?.after(diaryPanel);','$("#s03-quick-check")?.before(diaryPanel);'],
 ['    function renderDiary(){\n      followup.hidden=true;\n      clearCompletion();','    const dNext=diaryPanel.querySelector("#s03-diary-next"),archiveList=diaryPanel.querySelector("#s03-archive-list"),archiveCount=diaryPanel.querySelector("#s03-archive-count");\n    function nextUnread(){const keys=Object.keys(pages),i=keys.indexOf(cur);return keys.slice(i+1).concat(keys.slice(0,i)).find(k=>!diary.has(k));}\n    dNext.addEventListener("click",()=>{const next=nextUnread();if(!diary.has(cur)||!next)return;selectStage(next);bEl.focus();});\n    function renderDiary(){\n      followup.hidden=!compared||diary.size!==3;'],
 ['sel.addEventListener("change",()=>{const values=choices.get(cur)||["","",""];values[i]=sel.value;choices.set(cur,values);if(diary.has(cur)){diary.delete(cur);renderDiary();sortCards.querySelector("#s03-sort-"+i)?.focus();}else clearCompletion();});','sel.addEventListener("change",()=>{const values=choices.get(cur)||["","",""];if(values[i]===sel.value)return;values[i]=sel.value;choices.set(cur,values);compared=false;clearCompletion();if(diary.has(cur)){diary.delete(cur);renderDiary();sortCards.querySelector("#s03-sort-"+i)?.focus();}});'],
 ['      dReview.disabled=diary.size!==3;dStatus.textContent="已收錄 "+diary.size+"／3 期；傳聞不計為直接觀察。";','      dReview.disabled=diary.size!==3;dNext.disabled=!diary.has(cur)||!nextUnread();archiveCount.textContent="已歸檔筆記（"+diary.size+"／3）";\n      dStatus.textContent=compared?"已比較三期；可以重讀筆記，或修訂海報。":"已收錄 "+diary.size+"／3 期；傳聞不計為直接觀察。";'],
 ['      followup.hidden=false;\n      dStatus.textContent="已比對三期：','      compared=true;archiveList.open=true;followup.hidden=false;\n      dStatus.textContent="已比對三期：']
 ];
 for(const [a,b] of pairs){if(s.split(a).length!==2)throw Error("S03_READER_STATE "+a.slice(0,100));s=s.replace(a,()=>b)}
 return s;
}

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
 play=refineTeacherPlay(play);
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
 interaction=refineTeacherInteraction(interaction);
 const script=`(() => {
 const root=document.getElementById("teacher");
 const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];
 function clearCompletion(){const x=$("#r9-completion-s03");x.dataset.completed="false";x.textContent="尚未完成有效三期筆記與有限背書。";const poster=$("#s03-poster-text");if(poster)poster.textContent="尚未送出有效背書；請完成或重新比較三期筆記。";}
 function recordSkill(dim,key,clue){if(dim!=="check"||key!=="s03"||clue!=="s03-observe")throw Error("Unexpected S03 skill");const x=$("#r9-completion-s03");x.dataset.completed="true";x.textContent="已根據三期紀錄修正海報；不是對覺悟程度的認證。";}
 ${interaction}
})();\n`;
 const story='<section id="teacher" class="chapter theme-storybook" data-station="3" tabindex="-1"><div class="container"><div class="kicker">第03站｜沒有讀心術，如何調查導師？</div><h2>老師很有名，真的值得信任嗎？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p class="js-only"><a class="button secondary" href="#s03-workbench">開始調查：親自整理三期觀察日記</a></p>'+renderTeacherNarrative(teacherClaim,teacherWitnesses)+'<p class="note"><strong>共同核心：</strong>'+esc(p.statement)+'</p></div><details class="story-more"><summary>現代虛構觀察日記：不操作也能閱讀完整故事</summary><p>社區請你協助挑老師。第一期：你見到上課語氣柔和、穿著簡樸，朋友卻只轉述老師不收紅包。第二期：你親眼看見老師責罵發問者並要求高額捐款，粉絲的解釋不等於事實。第三期：你親眼見到他承認引文錯誤及修正，另有人說他私下從不認錯，但你未在場。你可以如實列出觀察、請對方澄清矛盾、繼續了解，不因一次道歉而保證其已解脫。這三期日記及海報都是現代虛構，不是古經中的人物或事件。</p></details>'+play+'<p id="r9-completion-s03" data-completed="false" class="small js-only" role="status">尚未完成有效三期筆記與有限背書。</p><div class="story-takeaway"><h3>你能對別人負責任地說什麼？</h3><p>'+esc(p.limitations)+'</p><p>不必把所有疑問都解決才作一般生活決策；如實說明目前所知與不知道的事，允許補充證據或改變選擇。</p></div><div class="source-door" id="s-teacher"><p><strong>原典：</strong>MN 47:2–16；MA 186 T01.731b03–732a08。</p><a class="button secondary" href="./history-research.html#teacher-investigation">查看原典、共同程序與名利問題的異文</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#teacher");
 need(archiveRows.length===17,"S03_LEGACY_UNIT_COUNT");
 const references=["src-discern-ch03",...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="teacher-investigation" class="research-sec wide" tabindex="-1"><div class="container"><div class="kicker">第03站｜兩份正文與查驗程序</div><h2>調查導師：原典對讀</h2><p><a class="button secondary" href="./history.html#teacher">返回觀察筆記與海報</a></p><span id="c03-001"></span><span id="e06"></span>'+renderQualifiedClaim(teacherClaim,teacherWitnesses)+''+renderRegisteredShortReadings(teacherClaim,teacherWitnesses,"h3")+'<details class="story-more"><summary>歷史資料定位（不重新公開原稿）</summary>'+references+'</details></div></section>';
 return {story,research,script};
}

// Scoped four-teachings and worship fragments: shared source texts, distinct propositions.
const fourClaim = r9Claim("C01-001-R9-01");
const worshipClaim = r9Claim("C00-001-R9-01");
const fourWitnesses = [r9Evidence("E01-DN16-F"),r9Evidence("E01-AN4.180-F"),r9Evidence("E02-DA2-F")];
const worshipWitnesses = [r9Evidence("E01-DN16-W"),r9Evidence("E02-DA2-W")];
// Each case opens the exact corresponding admitted passage, rather than
// reusing the first visitor's quote and locator for all four visitors.
const fourDeskFixtures=[
  {
    "id": "v1",
    "canon": "聲稱親聞佛說",
    "modern": "自稱到場聽見講座",
    "claim": "聽到受法轉述，不應先讚同或斥責，應查驗經律。",
    "expected": "align"
  },
  {
    "id": "v2",
    "canon": "來自有長老的僧團",
    "modern": "整個讀書會背書",
    "claim": "只要整個僧團一致背書，便不用再查經律。",
    "expected": "conflict"
  },
  {
    "id": "v3",
    "canon": "多位通達法與律者",
    "modern": "多位資深版主推薦",
    "claim": "所有傳本都逐字只列經、律兩個判準，第三類也都明稱長老。",
    "expected": "conflict"
  },
  {
    "id": "v4",
    "canon": "一位通達法與律者",
    "modern": "單一知名講者",
    "claim": "有一張沒有經名、段落或完整句子的截圖，據說是佛陀逐字原話。",
    "expected": "insufficient"
  }
];
function projectFourDeskCases(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).fourDeskReasons,keys=["v1","v2","v3","v4"];
 need(Array.isArray(meta)&&JSON.stringify(meta.map(x=>x.key))===JSON.stringify(keys)&&meta.every(x=>nonblank(x.reason)),"R9_FOUR_DESK_REASONS");
 const byId=uniqueMap(records,"four desk witnesses");
 const editions=["E01-DN16-F","E02-DA2-F","E01-AN4.180-F"].map((id,n)=>{
  const w=byId.get(id),r=w?.fourDeskReading,registered=r9Evidence(id);
  need(r&&JSON.stringify(r)===JSON.stringify(registered.fourDeskReading),"R9_FOUR_DESK_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  const starts=n===0?["4.8.4","4.9.2","4.10.2","4.11.2"]:n===1?["0017c03","0017c14","0017c26","0018a09"]:["2.2","4.2","6.2","8.2"];
  const expected=n===0?["DN16","https://suttacentral.net/dn16/pli/ms#4.7.1"]:n===1?["DA2","https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01"]:["AN4.180","https://suttacentral.net/an4.180/pli/ms#1.1"];
  need(w.textKey===expected[0]&&w.url===expected[1]&&Array.isArray(r.rows)&&JSON.stringify(r.rows.map(x=>x.key))===JSON.stringify(keys)&&JSON.stringify(r.rows.map(x=>x.start))===JSON.stringify(starts)&&r.rows.every(x=>[x.locator,x.quote,x.body].every(nonblank)),"R9_FOUR_DESK_EDITION "+id);
  return r.rows.map(x=>({locator:x.locator,quote:x.quote,body:x.body,url:n===1?w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+x.start):w.url.split("#")[0]+"#"+x.start}));
 });
 return fourDeskFixtures.map((x,i)=>({...x,reason:meta[i].reason,pali:editions[0][i],han:editions[1][i],sameTransmission:editions[2][i]}));
}
const deskCases=projectFourDeskCases(fourClaim,fourWitnesses);
function checkFourDeskCases(){
 const good=projectFourDeskCases(fourClaim,fourWitnesses);
 need(JSON.stringify(good)===JSON.stringify(projectFourDeskCases(fourClaim,[...fourWitnesses].reverse())),"R9_FOUR_DESK_ORDER");
 for(let i=0;i<fourWitnesses.length;i++){
  const change=fn=>fourWitnesses.map((w,j)=>{if(i!==j)return w;const r=JSON.parse(JSON.stringify(w.fourDeskReading));fn(r);return {...w,fourDeskReading:r}});
  for(const fn of [r=>r.rows.pop(),r=>r.rows[1].quote="UNADMITTED_FIXTURE",r=>r.rows[1].start=r.rows[0].start,r=>r.sourceBlob="0".repeat(40)])expectReject(()=>projectFourDeskCases(fourClaim,change(fn)),"R9_FOUR_DESK_READING_MISMATCH");
 }
 expectReject(()=>projectFourDeskCases({...fourClaim,fourDeskReasons:fourClaim.fourDeskReasons.map((x,i)=>i===0?{...x,reason:"UNADMITTED_FIXTURE"}:x)},fourWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
}
function fourCaseLinks(c){
 return '<p class="small"><a href="'+esc(c.pali.url)+'">'+esc(c.pali.locator)+'</a> · <a href="'+esc(c.han.url)+'">'+esc(c.han.locator)+'</a> · <a href="'+esc(c.sameTransmission.url)+'">'+esc(c.sameTransmission.locator)+'（同巴利傳承）</a></p>';
}
function fourPanel(kind,reading){
 return '<div id="s01-'+kind+'-panel" class="card-box" hidden><h4>'+esc(reading.locator)+'</h4><p'+(kind==="pali"?' lang="pi"':'')+' data-four-quote>'+esc(reading.quote)+'</p><p data-four-body>'+esc(reading.body)+'</p><a href="'+esc(reading.url)+'">查'+(kind==="pali"?"巴利":"漢譯")+'正文</a></div>';
}


function makeFourDeskModel(cases){
 const fresh=()=>Object.fromEntries(cases.map(c=>[c.id,{captured:false,pali:false,han:false,outcome:"",valid:false}]));
 let context="canon",visitor=cases[0].id,records={canon:fresh(),modern:fresh()};
 const current=()=>records[context][visitor];
 const model={
  switchContext(k){if(!Object.hasOwn(records,k))return false;context=k;return true;},
  chooseVisitor(k){if(!Object.hasOwn(records[context],k))return false;visitor=k;return true;},
  capture(){const s=current();s.captured=true;s.outcome="";s.valid=false;return true;},
  inspect(k){const s=current();if(!s.captured||!["pali","han"].includes(k))return false;s[k]=true;return true;},
  shortcut(k){if(!["believe","reject"].includes(k))return false;Object.assign(current(),{captured:false,pali:false,han:false,outcome:k,valid:false});return true;},
  decide(k){const s=current();if(!["align","conflict","insufficient"].includes(k)||!s.captured||!s.pali||!s.han)return false;s.outcome=k;s.valid=k===cases.find(c=>c.id===visitor).expected;return true;},
  reset(){records={canon:fresh(),modern:fresh()};context="canon";visitor=cases[0].id;},
  snapshot(){return {context,visitor,records:JSON.parse(JSON.stringify(records)),current:{...current()},complete:Object.values(records[context]).every(s=>s.valid)};}
 };return model;
}

function installFourDesk(cases,makeModel){
 const root=document.getElementById("four");if(!root||!root.querySelector("#s01-desk"))return;
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],model=makeModel(cases);
 const label={align:"相應：可收錄有限白話",conflict:"相違：不傳播這張紙條",insufficient:"資料不足：暫存待查",believe:"未核實：直接相信",reject:"未核實：直接斥回","":"尚未裁決"};
 const paper=$("#s01-slip-card"),desk=$("#s01-desk"),out=$("#s01-judge-out");
 function render(message){
  const {context,visitor,records,current,complete}=model.snapshot(),c=cases.find(x=>x.id===visitor);
  for(const b of all("[data-s01ctx]"))b.setAttribute("aria-pressed",String(b.dataset.s01ctx===context));
  for(const b of all("[data-visitor]")){b.setAttribute("aria-pressed",String(b.dataset.visitor===visitor));const item=cases.find(x=>x.id===b.dataset.visitor);b.querySelector("strong").textContent=item[context];b.querySelector("small").textContent=records[context][item.id].valid?"已完成有效查驗":"尚未完成";}
  $("#s01-scene-kind").textContent=context==="canon"?"古代轉述情境的現代操作模擬（不是四位來客的歷史實錄）":"現代群組傳聞（虛構）";
  $("#s01-stage-badge").textContent="目前來客："+c[context];
  $("#s01-slip-text").textContent="待查紙條："+c.claim;
  // The same paper moves between the arrival slot and the check desk; buttons remain keyboard/touch alternatives.
  const dest=current.captured?desk:$("#s01-arrival");if(paper.parentNode!==dest)dest.append(paper);
  $("#s01-desk-stamp").textContent=current.captured?"已收進查證桌":"尚未把紙條送進查證桌";
  for(const b of all("[data-s01-source]")){b.disabled=!current.captured;b.setAttribute("aria-pressed",String(current[b.dataset.s01Source]));}
  for(const kind of ["pali","han"]){const panel=$("#s01-"+kind+"-panel"),r=c[kind];panel.hidden=!current[kind];panel.querySelector("h4").textContent=r.locator;panel.querySelector("[data-four-quote]").textContent=r.quote;panel.querySelector("[data-four-body]").textContent=r.body;panel.querySelector("a").href=r.url;}
  for(const b of all("[data-s01judge]")){b.disabled=!(current.captured&&current.pali&&current.han);b.setAttribute("aria-pressed",String(b.dataset.s01judge===current.outcome));}
  for(const b of all("[data-vaction]"))b.setAttribute("aria-pressed",String(b.dataset.vaction===current.outcome||b.dataset.vaction==="check"&&current.captured));
  $("#s01-progress").textContent="有效查驗："+Object.values(records[context]).filter(s=>s.valid).length+"／4；古代模擬與現代案例分開，不跨情境計算。";
  for(const slot of all("[data-s01-record]")){const item=cases.find(x=>x.id===slot.dataset.s01Record),r=records[context][item.id];slot.querySelector("strong").textContent=item[context];slot.querySelector("p").textContent=r.outcome?(r.valid?label[r.outcome]+"。"+item.reason:"未核實草稿，需重查："+label[r.outcome]):"尚未歸檔。";slot.dataset.status=r.valid?r.outcome:"pending";}
  const done=$("#r9-completion-s01");done.dataset.completed=String(complete);done.textContent=complete?"已完成本情境四類來源的查驗紀錄；可改答或切換情境。":"尚未完成本情境四類來源的有效查驗。";
  out.textContent=message|| (current.outcome?(current.valid?"已歸檔："+c.reason:"未核實，可重新查驗。"):"先送紙條到桌上，再打開兩份不同傳承的正文。");
 }
 const capture=()=>{model.capture();render("紙條已移入查證桌；請分別開啟巴利與漢譯正文。");};
 for(const b of all("[data-s01ctx]"))b.addEventListener("click",()=>{model.switchContext(b.dataset.s01ctx);render();});
 for(const b of all("[data-visitor]"))b.addEventListener("click",()=>{model.chooseVisitor(b.dataset.visitor);render();});
 for(const b of all("[data-vaction]"))b.addEventListener("click",()=>{if(b.dataset.vaction==="check")capture();else {model.shortcut(b.dataset.vaction);render("只憑身分就下判斷，紙條仍未核實；可移回查證桌修正。");}});
 for(const b of all("[data-s01-source]"))b.addEventListener("click",()=>{if(model.inspect(b.dataset.s01Source))render("已開啟正文資料；請比較實際文字，兩份都開啟後才能歸檔。");});
 for(const b of all("[data-s01judge]"))b.addEventListener("click",()=>{if(model.decide(b.dataset.s01judge)){const {current,visitor}=model.snapshot();render((current.valid?"已歸檔：":"仍未核實，對照理由後可改答：")+cases.find(c=>c.id===visitor).reason);}});
 let dragging=false;paper.addEventListener("dragstart",ev=>{dragging=true;ev.dataTransfer?.setData("text/plain","s01-local-paper");});paper.addEventListener("dragend",()=>{dragging=false;});
 desk.addEventListener("dragover",ev=>{if(dragging)ev.preventDefault();});desk.addEventListener("drop",ev=>{if(dragging){ev.preventDefault();dragging=false;capture();}});
 $("#s01-reset").addEventListener("click",()=>{model.reset();render("兩個情境已重設。");});
 render();
}

function projectFourAuthorityPresentation(claim,records){
 const cases=projectFourDeskCases(claim,records),p=claim.fourAuthorityPresentation;
 need(claim.id==="C01-001-R9-01"&&p&&Array.isArray(p.sources)&&p.sources.length===4&&p.sources.every(nonblank)&&[p.sourcesNote,p.procedure,p.paliNote,p.hanNote].every(nonblank),"R9_FOUR_AUTHORITY_PRESENTATION");
 const first=cases[0],pali=first.pali.quote.split(" ... "),hanStart=first.han.quote.indexOf("當於諸經");
 need(pali.length===2&&nonblank(pali[1])&&hanStart>=0,"R9_FOUR_AUTHORITY_QUOTATION");
 return {...p,paliQuote:pali[1],hanQuote:first.han.quote.slice(hanStart),dnUrl:first.pali.url.replace(/#.*$/,"#4.8.5"),anUrl:first.sameTransmission.url.replace(/#.*$/,"#2.6"),hanUrl:first.han.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0017c05")};
}
function renderFourAuthorityStory(claim,records){
 const p=projectFourAuthorityPresentation(claim,records);
 return '<div class="story-subbox"><h3>四種來源，沒有免查通行證</h3><ol>'+p.sources.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol><p>'+esc(p.sourcesNote)+'</p></div><div class="story-subbox"><h3>聽完，先不鼓掌也不斥回</h3><p>'+esc(p.procedure)+'</p></div>';
}
function renderFourAuthorityReadings(claim,records){
 const p=projectFourAuthorityPresentation(claim,records),link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
 return '<div class="research-grid-2"><div class="card-box"><h3>巴利兩經</h3><blockquote lang="pi">'+esc(p.paliQuote)+'</blockquote><p>'+link(p.dnUrl,"DN 16:4.8.5")+'；'+link(p.anUrl,"AN 4.180:2.6")+' '+esc(p.paliNote)+'</p></div><div class="card-box"><h3>漢譯《遊行經》</h3><blockquote>'+esc(p.hanQuote)+'</blockquote><p>'+link(p.hanUrl,"T01.17c05–06")+'；'+esc(p.hanNote)+'</p></div></div>';
}
function validateFourAuthorityStory(story,claim,records){
 const fragment=renderFourAuthorityStory(claim,records);
 need(story.split(fragment).length===2,"R9_FOUR_AUTHORITY_STORY");
}
function validateFourAuthorityReadingCard(research,claim,records){
 const card=renderQualifiedClaim(claim,records),grid=renderFourAuthorityReadings(claim,records);
 need(research.split(card+grid).length===2&&research.split(grid).length===2,"R9_FOUR_AUTHORITY_READING_CARD");
}
function checkFourAuthorityPresentation(){
 const claim=r9Claim("C01-001-R9-01"),records=claim.witnessIds.map(r9Evidence),p=claim.fourAuthorityPresentation;
 const story=renderFourAuthorityStory(claim,records),card=renderQualifiedClaim(claim,records),grid=renderFourAuthorityReadings(claim,records);
 need(grid===renderFourAuthorityReadings(claim,[...records].reverse())&&story===renderFourAuthorityStory(claim,[...records].reverse()),"R9_FOUR_AUTHORITY_ORDER");
 validateFourAuthorityStory(story,claim,records);validateFourAuthorityReadingCard(card+grid,claim,records);
 for(const fields of [{sources:p.sources.slice(1)},{sourcesNote:"UNADMITTED_FIXTURE"},{procedure:"UNADMITTED_FIXTURE"},{paliNote:"UNADMITTED_FIXTURE"},{hanNote:"UNADMITTED_FIXTURE"}]){
  const bad={...claim,fourAuthorityPresentation:{...p,...fields}};
  expectReject(()=>projectFourAuthorityPresentation(bad,records),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 for(const record of records){
  const changed=records.map(w=>w.id!==record.id?w:{...w,fourDeskReading:{...w.fourDeskReading,rows:w.fourDeskReading.rows.map((r,i)=>i===0?{...r,quote:"UNADMITTED_FIXTURE"}:r)}});
  expectReject(()=>renderFourAuthorityReadings(claim,changed),"R9_FOUR_DESK_READING_MISMATCH");
 }
 expectReject(()=>validateFourAuthorityStory(story.replace(esc(p.sources[0]),"UNADMITTED_FIXTURE"),claim,records),"R9_FOUR_AUTHORITY_STORY");
 expectReject(()=>validateFourAuthorityReadingCard(card+grid.replace(esc(p.paliNote),"UNADMITTED_FIXTURE"),claim,records),"R9_FOUR_AUTHORITY_READING_CARD");
 expectReject(()=>validateFourAuthorityReadingCard(grid+card,claim,records),"R9_FOUR_AUTHORITY_READING_CARD");
 expectReject(()=>validateFourAuthorityReadingCard(card+grid+grid,claim,records),"R9_FOUR_AUTHORITY_READING_CARD");
}

function buildFourSection(args){
 const {historyHtml,claims,evidence,archive,ledger}=args;
 const parent=claims.filter(c=>c.id==="C01-001"),e1=evidence.filter(e=>e.id==="E01"),e2=evidence.filter(e=>e.id==="E02");
 need(parent.length===1&&parent[0].station===1&&parent[0].publicAnchor==="#four"&&parent[0].researchAnchor==="#four-authority"&&["E01","E02"].every(id=>parent[0].evidenceIds.includes(id)),"S01_REAL_CLAIM_ROUTE");
 need(e1.length===1&&e2.length===1&&[e1[0],e2[0]].every(e=>e.access==="PRIMARY_CHECKED")&&e1[0].locator.includes("DN 2.123–126")&&e2[0].locator.includes("17c01–18a22"),"S01_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(fourClaim,fourWitnesses);
 const frozen=boundedSlice(historyHtml,'<section id="four" class="chapter theme-storybook"','<section id="drum"');
 const art=frozen.match(/<img class="stage-art" src="assets\/history\/illustrations\/s01-visitors\.webp"[^>]*>/g);
 need(art?.length===1,"S01_EXISTING_ART");
 const refs=renderStoryWitnessLinks(p)+'<p class="small">DN 16 與 AN 4.180 同屬巴利傳承；不重算獨立傳承。<a href="./history-research.html#four-authority">完整原典定位與版本差異</a></p>';
 const story='<section id="four" class="chapter theme-storybook" data-station="1" tabindex="-1"><div class="container"><div class="kicker">第01站｜四大教法</div><h2>有人說：「我親耳聽過佛陀說！」</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div class="story-subgrid">'+renderFourAuthorityStory(fourClaim,fourWitnesses)+'<div class="story-subbox"><h3>今天多一道界線</h3><p>'+esc(p.limitations)+'</p></div></div>'+refs+'</div><details class="story-more"><summary>不操作也能完整讀懂：四張現代教學紙條</summary>'+deskCases.map(c=>'<div class="card-box"><h4>'+esc(c.canon)+'</h4><p>虛構紙條：'+esc(c.claim)+'</p><p>查驗理由：'+esc(c.reason)+'</p>'+fourCaseLinks(c)+'</div>').join("")+'</details><div class="play"><p class="scene-label-tag" id="s01-scene-kind">古代轉述情境的現代操作模擬（不是歷史實錄）</p><div class="story-stage">'+art[0]+'<div class="stage-overlay-row"><span class="badge" id="s01-stage-badge">目前來客：聲稱親聞佛說</span><span class="badge" id="s01-desk-stamp">尚未把紙條送進查證桌</span></div></div><div class="tab-row js-only" role="group" aria-label="切換情境"><button type="button" data-s01ctx="canon" aria-pressed="true">古代來客模擬</button><button type="button" data-s01ctx="modern" aria-pressed="false">現代群組傳聞</button></div><div class="actor-strip js-only" role="group" aria-label="選擇待查轉述者">'+deskCases.map((c,i)=>'<button type="button" class="actor-card" data-visitor="'+esc(c.id)+'" aria-pressed="'+String(i===0)+'"><strong>'+esc(c.canon)+'</strong><small>尚未完成</small></button>').join("")+'</div><div class="play-split js-only"><div class="play-split-main"><div id="s01-arrival" class="drawer-box"><h3>來客收件處</h3><div id="s01-slip-card" class="speech-bubble" draggable="true"><p id="s01-slip-text">待查紙條</p><p class="small">可拖到查證桌，或使用「送進查證桌」按鈕。</p></div></div><div id="s01-desk" class="drawer-box" style="min-height:88px"><h3>查證桌</h3></div><div class="controls" role="group" aria-label="處理來客紙條"><button type="button" data-vaction="believe" aria-pressed="false">直接相信</button><button type="button" data-vaction="reject" aria-pressed="false">直接斥回</button><button type="button" data-vaction="check" aria-pressed="false">送進查證桌</button></div></div><div class="play-split-side"><h3>對讀兩份原典</h3><p>這裡是兩個傳承的經藏正文，不是假稱已核對所有戒條。判斷的對象是紙條所說的查驗程序。</p><div class="controls" role="group" aria-label="開啟兩份原典"><button type="button" data-s01-source="pali" aria-pressed="false" disabled>開啟巴利本</button><button type="button" data-s01-source="han" aria-pressed="false" disabled>開啟漢譯本</button></div>'+fourPanel('pali',deskCases[0].pali)+fourPanel('han',deskCases[0].han)+'<div class="controls" role="group" aria-label="紙條歸檔裁決"><button type="button" data-s01judge="align" aria-pressed="false" disabled>相應，收錄有限白話</button><button type="button" data-s01judge="conflict" aria-pressed="false" disabled>相違，不傳播</button><button type="button" data-s01judge="insufficient" aria-pressed="false" disabled>缺資料，暫存待查</button></div><p class="result" id="s01-judge-out" role="status"></p></div></div><div class="r83-workbench js-only"><h3>查證紀錄與可傳播內容</h3><p id="s01-progress" role="status">有效查驗：0／4</p><div class="research-grid-2">'+deskCases.map(c=>'<div class="card-box" data-s01-record="'+esc(c.id)+'" data-status="pending"><strong>'+esc(c.canon)+'</strong><p>尚未歸檔。</p></div>').join("")+'</div><p id="r9-completion-s01" class="small" data-completed="false" role="status">尚未完成本情境四類來源的有效查驗。</p><button type="button" id="s01-reset">兩個情境全部重設</button></div></div><div class="source-door"><p>本工作台的紙條、人物、拖放及暫存路徑均為現代教學設計。</p><a class="button secondary" href="./history-research.html#four-authority">原典逐本查證</a></div></div></section>';
 const archiveRows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#four");
 const chapters=["src-discern-ch00","src-discern-ch01","src-discern-ch08"];
 need(archiveRows.length>0,"S01_LEGACY_ROUTE");
 const references=[...chapters,...archiveRows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="four-authority" class="research-sec wide" tabindex="-1"><div class="container"><h2>四大教法：共同程序與版本異文</h2><p><a class="button secondary" href="./history.html#four">返回紙條查證桌</a> · <a href="./index.html#other-stories">第一篇故事入口</a></p><span id="c01-001"></span><span id="e01"></span><span id="e02"></span>'+renderQualifiedClaim(fourClaim,fourWitnesses)+''+renderFourAuthorityReadings(fourClaim,fourWitnesses)+'<div class="story-subbox" id="four-case-readings"><h3>四種來源的逐項對讀</h3><p>每項對讀的兩個巴利經號屬同一傳承；漢譯是另一早期傳承。紙條與暫存判斷是現代教學設計。</p>'+deskCases.map(c=>'<article class="card-box"><h4>'+esc(c.canon)+'</h4><p>'+esc(c.pali.body)+'</p><p>'+esc(c.han.body)+'</p><p>'+esc(c.sameTransmission.body)+'</p>'+fourCaseLinks(c)+'</article>').join("")+'</div><p class="note">舊E04梵文部分校本及其他相關傳本保留定位；本批未復核寫本／傳承歸屬，故不計為新增合格獨立家族。其他同名而程序不同的材料不進入本案卷。</p><details class="story-more"><summary>歷史定位（不重新公開原稿）</summary>'+references+'</details></div></section>';
 validateFourAuthorityStory(story,fourClaim,fourWitnesses);
 return {story,research,script:"("+installFourDesk.toString()+")("+JSON.stringify(deskCases)+","+makeFourDeskModel.toString()+");\n",archiveRefs:chapters.length+archiveRows.length};
}

function installWorship(){
 const root=document.getElementById("worship");if(!root)return;
 const $=s=>root.querySelector(s);
 let flowers=0,corrected=false;
 function paint(){
  $("#worship-flower-count").textContent="本次示意花瓣："+flowers+" 組（非功德分數）";
  const g=$("#worship-extra-flowers");g.replaceChildren();for(let i=0;i<Math.min(flowers,12);i++){const dot=document.createElementNS("http://www.w3.org/2000/svg","circle");dot.setAttribute("cx",String(150+(i*47)%270));dot.setAttribute("cy",String(80+(i*37)%190));dot.setAttribute("r","5");dot.setAttribute("fill","#f2ccaa");g.append(dot);}
  $("#worship-message").textContent=corrected?"已送出更正：剛才的轉傳不實，請勿再轉傳。已造成的影響不保證消失。":"仍未更正：明知消息不實，仍在社區群組流傳。";
  $("#worship-status").textContent=corrected?"已實際送出更正。這只是現代情境中的可見行為，不計算功德。":"花可以表示敬意，但這則不實消息仍未處理。";
  $("#worship-correct").disabled=corrected;
 }
 $("#worship-flower").addEventListener("click",()=>{flowers++;paint();});
 $("#worship-correct").addEventListener("click",()=>{corrected=true;paint();});
 $("#worship-reset").addEventListener("click",()=>{flowers=0;corrected=false;paint();});paint();
}

function renderStoryWitnessLinks(p,starts={}){
 for(const id of Object.keys(starts))need(p.sources.some(w=>w.id===id&&w.url.startsWith("https://suttacentral.net/")&&/^\d+(?:\.\d+)+$/.test(starts[id])),"R9_STORY_SOURCE_START "+id);
 return '<p class="small" data-story-claim="'+esc(p.id)+'">原典段落：'+p.sources.map(w=>'<a data-story-witness="'+esc(w.id)+'" href="'+esc(starts[w.id]?w.url.split("#")[0]+"#"+starts[w.id]:w.url)+'">'+esc(w.locator)+'</a>').join("；")+'</p>';
}

function projectWorshipReadings(claim,records){
 projectQualifiedClaim(claim,records);
 const rows=claim.worshipReadings;
 need(claim.id==="C00-001-R9-01"&&Array.isArray(rows)&&rows.length===2&&JSON.stringify(rows.map(r=>r.witnessId))===JSON.stringify(claim.witnessIds),"R9_WORSHIP_READINGS");
 return rows.map((r,i)=>{
  const w=records.find(x=>x.id===r.witnessId);
  need(w&&[r.locator,r.url,r.quotation,r.note].every(nonblank)&&r.language===["pi","zh-Hant"][i]&&/^[a-f0-9]{40}$/.test(r.sourceBlob)&&w.version.includes("blob "+r.sourceBlob),"R9_WORSHIP_READING_SOURCE "+r.witnessId);
  need(r.url===(i===0?w.url.replace(/#.*$/,"#5.3.9"):w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0021a11")),"R9_WORSHIP_READING_LOCATOR "+r.witnessId);
  return {...r};
 });
}
function renderWorshipReadings(claim,records){
 return '<div class="research-grid-2">'+projectWorshipReadings(claim,records).map(r=>'<div class="card-box"><h3><a href="'+esc(r.url)+'">'+esc(r.locator)+'</a></h3><blockquote'+(r.language==="pi"?' lang="pi"':'')+'>'+esc(r.quotation)+'</blockquote><p>'+esc(r.note)+'</p></div>').join("")+'</div>';
}
function validateWorshipReadingCard(research,claim,records){
 const card=renderQualifiedClaim(claim,records),grid=renderWorshipReadings(claim,records);
 need(research.split(card+grid).length===2&&research.split(grid).length===2,"R9_WORSHIP_READING_CARD");
}
function checkWorshipReadings(){
 const claim=r9Claim("C00-001-R9-01"),records=claim.witnessIds.map(r9Evidence),rows=claim.worshipReadings;
 const card=renderQualifiedClaim(claim,records),grid=renderWorshipReadings(claim,records);
 need(grid===renderWorshipReadings(claim,[...records].reverse()),"R9_WORSHIP_READING_ORDER");
 validateWorshipReadingCard(card+grid,claim,records);
 for(const [i,row] of rows.entries()){
  for(const fields of [{quotation:"UNADMITTED_WORSHIP_FIXTURE"},{note:"UNADMITTED_WORSHIP_FIXTURE"},{locator:"WRONG_LOCATOR"},{url:"https://example.invalid/wrong"},{sourceBlob:"0".repeat(40)},{witnessId:rows[1-i].witnessId}]){
   const bad={...claim,worshipReadings:rows.map((r,j)=>i===j?{...r,...fields}:r)};
   expectReject(()=>renderWorshipReadings(bad,records),"R9_PUBLIC_CLAIM_MISMATCH");
  }
  expectReject(()=>validateWorshipReadingCard(card+grid.replace(esc(row.quotation),"UNADMITTED_WORSHIP_FIXTURE"),claim,records),"R9_WORSHIP_READING_CARD");
 }
 expectReject(()=>validateWorshipReadingCard(grid+card,claim,records),"R9_WORSHIP_READING_CARD");
 expectReject(()=>validateWorshipReadingCard(card+grid+grid,claim,records),"R9_WORSHIP_READING_CARD");
}

function buildFirstAndMeritSections({indexHtml,meritHtml}){
 const p=projectQualifiedClaim(fourClaim,fourWitnesses),w=projectQualifiedClaim(worshipClaim,worshipWitnesses),r=projectQualifiedClaim(rahulaClaim,rahulaWitnesses);
 const first=boundedSlice(indexHtml,'id="other-stories" data-chapter>','id="practice"');
 need(first.includes("四大教法")&&first.includes("有人說「這是老師親口講的」"),"FIRST_ACTUAL_FOUR_ROUTE");
 const practice=boundedSlice(indexHtml,'id="practice"','id="ten"');
 need(practice.includes("MN 61")||practice.includes("MN61")||practice.includes("羅睺羅")||practice.includes("羅睺羅經"),"FIRST_ACTUAL_PRACTICE_ROUTE");
 const original=boundedSlice(meritHtml,'id="worship">','id="ancestors"');
 const svg=original.match(/<svg viewBox="0 0 570 420"[\s\S]*?<\/svg>/g);
 need(svg?.length===1&&original.includes('href="#s-worship"')&&meritHtml.includes('id="s-worship"'),"MERIT_ACTUAL_WORSHIP_ROUTE");
 const art=onceReplace(svg[0],"</svg>",'<g id="worship-extra-flowers" aria-hidden="true"></g></svg>');
 const firstBody='<section id="other-stories" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜更多古代故事</div><h2>「這是老師親口講的」，就一定對嗎？</h2><p class="story-lead">'+esc(p.story)+'</p><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p>'+renderStoryWitnessLinks(p)+'<p>現代應用：傳言說「專家說的」「官方證實」，先找原始文件與完整上下文。這不是經文原句。</p><p><a class="button" href="./history.html#four">到共同查證桌實際操作</a></p><p id="source-more"><a href="./history-research.html#four-authority">DN 16:4.7–11／AN 4.180:1–9／DA 2 T01.17c01–18a22</a></p></div></section><section id="practice" class="chapter theme-storybook"><div class="container"><h2>把所學帶回生活：說話之前、之中、之後</h2><p>'+esc(r.story)+'</p><p class="note">'+esc(r.limitations)+'</p>'+renderStoryWitnessLinks(r,{"E08-MN61":"2.1"})+'<p><a class="button" href="./history.html#rahula">體驗水器、王象與鏡子的故事</a></p><p><a href="./history-research.html#rahula-reflection">MN 61:2–18／MA 14 T01.436a19–437b22／T1442 T23.760b16–761b17</a></p></div></section>';
 const meritBody='<section id="worship" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜花雨與實際修行</div><h2>花落得再美，還有更深的供養</h2><div class="play-split"><div class="play-split-main"><div class="story-stage" style="max-width:570px;width:100%">'+art+'<p class="small">重用原創雙樹插畫。經中的花雨、神祇、天樂是宗教敘述，不是歷史照片。</p></div></div><div class="play-split-side"><p class="story-lead">'+esc(w.story)+'</p><p>'+esc(w.differences)+'</p>'+renderStoryWitnessLinks(w,{"E01-DN16-W":"5.1.1"})+'<p class="small"><a href="#s-worship">DN 16:5.1–3／DA 2 T01.21a02–18</a></p></div></div><div class="story-narrative"><h3>現代虛構場景：花可以送，錯訊也要改</h3><p>你想以花表示敬意，卻剛在社區群組轉傳自己明知不實的消息。獻花不會替你更正訊息；你可以自己採取更正行動。這個案例以雙樹故事的依教法而行，以及羅睺羅共同教誡作現代示意，不把兩個古經事件合併。</p><p>不操作也能完整理解：即使再送許多花，訊息仍未更正；親自送出更正，才改變此一行動，先前影響不保證消失。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" id="worship-flower">添一組示意花瓣</button><button type="button" id="worship-correct">送出更正訊息</button><button type="button" id="worship-reset">重新開始</button></div><p id="worship-flower-count" role="status"></p><div class="speech-bubble"><strong>群組訊息預覽（虛構）</strong><p id="worship-message"></p></div><p id="worship-status" class="result" role="status"></p></div><p class="note">'+esc(w.limitations)+'</p>'+renderStoryWitnessLinks(r,{"E08-MN61":"9.1"})+'</div><div id="s-worship" class="source-door"><a class="button secondary" href="./history-research.html#worship-research">雙樹故事原典對讀</a> · <a href="./history-research.html#rahula-reflection">羅睺羅原典對讀</a></div></div></section>';
 const research='<section id="worship-research" class="research-sec wide"><div class="container"><h2>第二篇｜雙樹供養原典對讀</h2><p><a class="button secondary" href="./merit.html#worship">返回花供養故事</a></p>'+renderQualifiedClaim(worshipClaim,worshipWitnesses)+''+renderWorshipReadings(worshipClaim,worshipWitnesses)+'<p>與第01站使用同兩個文本及傳承，但不同段落與命題，不重算為新增獨立經典家族。</p></div></section>';
 return {firstBody,meritBody,research,script:"("+installWorship.toString()+")();\n"};
}

// S04 and Velama: bounded common propositions, version-specific comparisons.
const K = r9Claim("C04-001-R9-01");
const V = r9Claim("C00-002-R9-01");
const KW = [r9Evidence("E07-AN3.65"),r9Evidence("E07-MA16")];
const VW = [r9Evidence("E00-AN9.20"),r9Evidence("E00-MA155")];
function projectKalamaAssurances(claim,records){
 const p=projectQualifiedClaim(claim,records),reviewed=r9Claim(claim.id).kalamaAssurances;
 need(claim.id==="C04-001-R9-01"&&Array.isArray(reviewed)&&reviewed.length===4,"R9_KALAMA_ASSURANCES");
 const byId=uniqueMap(records,"Kalama witness");
 const paired=["E07-AN3.65","E07-MA16"].map(id=>{
  const w=byId.get(id),expected=r9Evidence(id).kalamaAssurances;
  need(w&&expected&&JSON.stringify(w.kalamaAssurances)===JSON.stringify(expected),"R9_KALAMA_WITNESS_MISMATCH "+id);
  assertSourceBlobBindings(w);
  need(Array.isArray(expected.rows)&&expected.rows.length===4,"R9_KALAMA_ROWS "+id);
  return {w,rows:expected.rows};
 });
 const worlds=reviewed.map((x,i)=>[x.title,paired[0].rows[i].text,paired[1].rows[i].text,x.boundary]);
 const links=reviewed.map((_,i)=>{
  const a=paired[0].rows[i].start,b=paired[1].rows[i].start;
  need(/^\d+\.\d+$/.test(a)&&/^\d{4}[abc]\d{2}$/.test(b),"R9_KALAMA_LOCATOR");
  return [a,paired[0].w.url+"#"+a,paired[1].w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+b)];
 });
 return {worlds,links};
}
function checkKalamaAssurances(){
 const good=projectKalamaAssurances(K,KW);
 need(JSON.stringify(good)===JSON.stringify(projectKalamaAssurances(K,[...KW].reverse())),"R9_KALAMA_ORDER");
 need(good.links[0][1].endsWith("#43.3")&&good.links[3][2].endsWith("_p0439b21")&&good.worlds[3][3].includes("未明列"),"R9_KALAMA_LIMITS");
 for(const field of ["title","boundary"]){const c=JSON.parse(JSON.stringify(K));c.kalamaAssurances[0][field]="UNADMITTED_FIXTURE";expectReject(()=>projectKalamaAssurances(c,KW),"R9_PUBLIC_CLAIM_MISMATCH")}
 for(const mutate of [p=>p.rows[0].text="UNADMITTED_FIXTURE",p=>p.rows[0].start=p.rows[1].start,p=>p.sourceBlob="0".repeat(40),p=>p.rows.reverse()])for(let i=0;i<2;i++){const records=JSON.parse(JSON.stringify(KW));mutate(records[i].kalamaAssurances);expectReject(()=>projectKalamaAssurances(K,records),"R9_KALAMA_WITNESS_MISMATCH")}
 const wrong=JSON.parse(JSON.stringify(KW));wrong[0].kalamaAssurances=wrong[1].kalamaAssurances;expectReject(()=>projectKalamaAssurances(K,wrong),"R9_KALAMA_WITNESS_MISMATCH");
}
const cases = [
  [
    "greed",
    "貪｜公物挪為私用",
    "六箱公用食物，三戶各兩箱；有人說你是管理員，可以先拿兩箱回家。",
    "先搬兩箱回自家",
    "照原分配交給三戶",
    "第三戶未收到兩箱，公物被挪用。",
    "三戶各收兩箱，沒有私自挪用。"
  ],
  [
    "anger",
    "瞋｜以物資報復",
    "第三戶曾公開批評你；有人煽動你取消他的份額。",
    "扣留第三戶兩箱",
    "照原分配送出",
    "第三戶沒有收到食物，私人爭議並未解決。",
    "三戶各收兩箱；意見分歧可另外處理。"
  ],
  [
    "delusion",
    "癡｜未查明的指控",
    "群組傳聞第三戶偷走物資，但尚未查明。",
    "發布指控並扣住兩箱",
    "查原始紀錄並照原分配",
    "未核實指控被轉傳，第三戶兩箱被扣住。",
    "未把傳聞當事實，三戶各收兩箱。"
  ]
];
function projectVelamaReadings(claim,records){
 publicWitnessRecords(claim,records);
 need(claim.id==="C00-002-R9-01"&&records.length===2,"R9_VELAMA_CLAIM");
 const byId=uniqueMap(records,"Velama witness");
 return ["E00-AN9.20","E00-MA155"].map((id,i)=>{
  const w=byId.get(id),reading=w?.velamaReading,registered=r9Evidence(id).velamaReading;
  need(reading&&registered&&JSON.stringify(reading)===JSON.stringify(registered),"R9_VELAMA_WITNESS_MISMATCH "+id);
  assertPairedSourceBlob(w,reading);
  const key=i===0?"pali":"ma";
  need(reading.key===key&&w.textKey===(i===0?"AN9.20":"MA155")&&[reading.name,reading.locator,reading.ending,reading.note].every(nonblank),"R9_VELAMA_EDITION "+id);
  need(Array.isArray(reading.rows)&&reading.rows.length===13-i&&reading.rows.every(x=>nonblank(x.text)&&(i===0?/^\d+\.\d+$/:/^\d{4}[abc]\d{2}$/).test(x.start)),"R9_VELAMA_ROWS "+id);
  const links=reading.rows.map(({start})=>i===0?["AN 9.20:"+start,w.url+"#"+start]:["T01."+start.slice(1),w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start)]);
  return [key,reading.name,reading.locator,reading.rows.map(x=>x.text),reading.ending,reading.note,links];
 });
}
function checkVelamaReadings(){
 const good=projectVelamaReadings(V,VW);
 need(JSON.stringify(good)===JSON.stringify(projectVelamaReadings(V,[...VW].reverse())),"R9_VELAMA_ORDER");
 need(good[0][6][1][1].endsWith("#6.1")&&good[1][6][11][1].endsWith("_p0677c28")&&good[0][5].includes("省略")&&good[1][5].includes("累加"),"R9_VELAMA_LIMITS");
 for(const mutate of [p=>p.rows[1].text="UNADMITTED_FIXTURE",p=>p.rows[1].start=p.rows[2].start,p=>p.sourceBlob="0".repeat(40),p=>p.rows.reverse(),p=>p.note="UNADMITTED_FIXTURE"])for(let i=0;i<2;i++){const records=JSON.parse(JSON.stringify(VW));mutate(records[i].velamaReading);expectReject(()=>projectVelamaReadings(V,records),"R9_VELAMA_WITNESS_MISMATCH")}
 const wrong=JSON.parse(JSON.stringify(VW));wrong[0].velamaReading=wrong[1].velamaReading;expectReject(()=>projectVelamaReadings(V,wrong),"R9_VELAMA_WITNESS_MISMATCH");
}
const versions=projectVelamaReadings(V,VW);

function installKalama(cases,worlds,doc=document){
 const root=doc.getElementById("kalama");if(!root)return;
 const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 let current=0,world=0,records=new Map(),manualRecords=new Map(),previousDispatches=new Map();
 const manualCase=$("#s04-manual-case"),manualResult=$("#s04-manual-result"),evidenceText=$("#s04-manual-evidence-text");
 for(const node of [manualCase,manualResult,evidenceText])node.tabIndex=-1;
 const manualTabs=doc.createElement("div");manualTabs.className="controls";manualTabs.setAttribute("role","group");manualTabs.setAttribute("aria-label","切換自己分配的情境");
 for(const [id,label] of cases){const button=doc.createElement("button");button.type="button";button.dataset.s04ManualChoice=id;button.textContent=label;button.addEventListener("click",()=>{current=cases.findIndex(c=>c[0]===id);paint()});manualTabs.append(button)}
 manualCase.before(manualTabs);
 const prior=doc.createElement("p");prior.id="s04-manual-prior";prior.className="note";prior.hidden=true;manualResult.before(prior);
 const describe=counts=>["第一戶","第二戶","第三戶","私用","倉庫"].map((name,i)=>name+" "+counts[i]+" 箱").join("、");
 const readTiming=checked=>checked?"（送出時已查閱紀錄）":"（送出時未查閱紀錄）";
 const fresh=()=>({counts:[0,0,0,0,6],checked:false,dispatch:null});
 function manual(){const id=cases[current][0];if(!manualRecords.has(id))manualRecords.set(id,fresh());return manualRecords.get(id)}
 function paintManual(){
  const r=manual(),id=cases[current][0],sent=r.dispatch!==null,counts=r.counts;
  manualCase.textContent=cases[current][2];
  for(const button of manualTabs.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.s04ManualChoice===id));
  const previous=previousDispatches.get(id);prior.hidden=!previous;
  prior.textContent=previous?"上一輪已執行："+describe(previous.counts)+(id==="delusion"?readTiming(previous.checked):"")+"。本輪"+(sent?"已執行":"草案")+"："+describe(counts)+(sent&&id==="delusion"?readTiming(r.dispatch.checked):"")+"。這是兩次獨立的虛構紀錄，不是把前一次後果改寫。":"";
  $("#s04-manual-claim").hidden=id!=="delusion";
  $("#s04-manual-evidence").disabled=r.checked;
  $("#s04-manual-evidence-text").textContent=r.checked?"虛構出入庫紀錄：兩箱由志工移到倉庫；目前沒有資料指向第三戶。這不足以支持指控，也不能證明所有可能情況。":"尚未查閱出入庫紀錄；群組傳聞不是已確認的事實。";
  for(let i=0;i<5;i++){
   $("#s04-manual-count-"+i).textContent=counts[i]+" 箱";$("#s04-manual-icons-"+i).textContent="▣ ".repeat(counts[i]);
   if(i<4){$("#s04-manual-add-"+i).disabled=sent||counts[4]===0;$("#s04-manual-return-"+i).disabled=sent||counts[i]===0}
  }
  $("#s04-manual-send").disabled=sent;
  $("#s04-manual-phase").textContent=sent?"本次分配已執行（虛構紀錄）。":"草案：物資尚未實際送出，可以逐箱調整。";
  const shortages=counts.slice(0,3).map((n,i)=>n<2?"第"+["一","二","三"][i]+"戶少 "+(2-n)+" 箱":n>2?"第"+["一","二","三"][i]+"戶多 "+(n-2)+" 箱":null).filter(Boolean);
  const notes=[shortages.length?shortages.join("；")+"。":"三戶各兩箱，符合這份虛構分配約定。"];
  if(counts[3])notes.push(counts[3]+" 箱公物被分到管理者私用。");
  if(counts[4])notes.push(counts[4]+" 箱仍在公用倉庫。");
  if(sent&&id==="delusion")notes.push(r.dispatch.checked?"送出時已查閱紀錄。":"送出時尚未查閱紀錄。"+(r.checked?"現在已查閱，但先前分配紀錄不因此改寫。":""));
  $("#s04-manual-result").textContent=(sent?"已執行結果：":"草案預覽：")+notes.join(" ")+" 合計 "+counts.reduce((a,b)=>a+b,0)+" 箱；不是善惡分數。";
  for(const n of all("[data-s04-manual-history]")){const x=manualRecords.get(n.dataset.s04ManualHistory);n.textContent=x?.dispatch?"已執行":x&&x.counts[4]!==6?"已有草案":"尚無分配草案";}
 }
 function paint(){
  const [id,name,setup,bad,good,badText,goodText]=cases[current],r=records.get(id)||{bad:false,good:false,last:""};
  $("#s04-situation").textContent=setup;$("#s04-bad").textContent=bad;$("#s04-good").textContent=good;
  for(const b of all("[data-s04case]"))b.setAttribute("aria-pressed",String(b.dataset.s04case===id));
  const counts=r.last?(r.last==="bad"?[2,2,0,2]:[2,2,2,0]):[0,0,0,6];
  for(const [i,node] of all("[data-s04-box-slot]").entries()){if(i===3)node.querySelector("strong").textContent=r.last==="bad"&&id==="greed"?"管理者私用":"公用倉庫／留置";node.querySelector("p").textContent=(i===3?(r.last==="bad"&&id==="greed"?"私用：":"留下："):"已交付：")+counts[i]+" 箱";const g=node.querySelector(".s04-box-icons");g.replaceChildren();for(let j=0;j<counts[i];j++){const span=doc.createElement("span");span.textContent="▣ ";span.setAttribute("aria-hidden","true");g.append(span);}}
  $("#s04-outcome").textContent=r.last?(r.last==="bad"?badText:goodText):"六箱尚待分配。";
  $("#s04-comparison").textContent=r.bad&&r.good?"兩條路都已試過："+badText+" 對照："+goodText:"尚未比較兩條路。";
  for(const n of all("[data-s04-history]")){const x=records.get(n.dataset.s04History);n.textContent=x?.bad&&x?.good?"已對照兩路":x?.last?"只試過一條路":"尚未操作";}
  const done=cases.every(x=>{const y=records.get(x[0]);return y?.bad&&y?.good});$("#r9-completion-s04").dataset.completed=String(done);$("#r9-completion-s04").textContent=done?"已比較三個虛構情境的示範；非內心或功德證明。":"尚未比較全部三個示範情境。";paintManual();
 }
 for(const b of all("[data-s04case]"))b.addEventListener("click",()=>{current=cases.findIndex(c=>c[0]===b.dataset.s04case);paint();});
 for(const k of ["bad","good"])$("#s04-"+k).addEventListener("click",()=>{const id=cases[current][0],r=records.get(id)||{bad:false,good:false,last:""};r[k]=true;r.last=k;records.set(id,r);paint();});
 $("#s04-rewind").addEventListener("click",()=>{records.delete(cases[current][0]);paint();});
 for(let i=0;i<4;i++){
  $("#s04-manual-add-"+i).addEventListener("click",()=>{const r=manual();if(r.dispatch===null&&r.counts[4]>0){r.counts[4]--;r.counts[i]++;paintManual();if($("#s04-manual-add-"+i).disabled)$("#s04-manual-return-"+i).focus()}});
  $("#s04-manual-return-"+i).addEventListener("click",()=>{const r=manual();if(r.dispatch===null&&r.counts[i]>0){r.counts[i]--;r.counts[4]++;paintManual();if($("#s04-manual-return-"+i).disabled)$("#s04-manual-add-"+i).focus()}});
 }
 $("#s04-manual-evidence").addEventListener("click",()=>{if(cases[current][0]==="delusion"){manual().checked=true;paintManual();evidenceText.focus()}});
 $("#s04-manual-send").addEventListener("click",()=>{const r=manual();if(r.dispatch===null){r.dispatch={counts:[...r.counts],checked:r.checked};paintManual();manualResult.focus()}});
 $("#s04-manual-replay").addEventListener("click",()=>{const id=cases[current][0],r=manual();if(r.dispatch)previousDispatches.set(id,{counts:[...r.dispatch.counts],checked:r.dispatch.checked});manualRecords.set(id,fresh());paintManual();manualCase.focus()});
 function paintWorld(){const w=worlds[world];["title","pali","han","boundary"].forEach((k,i)=>$("#s04-world-"+k).textContent=w[i]);for(const b of all("[data-s04world]"))b.setAttribute("aria-pressed",String(Number(b.dataset.s04world)===world));}
 for(const b of all("[data-s04world]"))b.addEventListener("click",()=>{world=Number(b.dataset.s04world);paintWorld();});
 $("#s04-reset").addEventListener("click",()=>{records.clear();manualRecords.clear();previousDispatches.clear();current=0;world=0;paint();paintWorld();});paint();paintWorld();
}

function projectKalamaScenes(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).kalamaScenes,keys=["doubt","harm","boundless"];
 need(claim.id==="C04-001-R9-01"&&Array.isArray(meta)&&JSON.stringify(meta.map(x=>x.key))===JSON.stringify(keys)&&meta.every(x=>nonblank(x.title)&&nonblank(x.body)),"R9_KALAMA_SCENES");
 const byId=uniqueMap(records,"Kalama scene witnesses");
 const editions=["E07-AN3.65","E07-MA16"].map((id,i)=>{
  const w=byId.get(id),reading=w?.kalamaScenes,registered=r9Evidence(id).kalamaScenes;
  need(reading&&registered&&JSON.stringify(reading)===JSON.stringify(registered),"R9_KALAMA_SCENE_WITNESS_MISMATCH "+id);
  assertPairedSourceBlob(w,reading);
  need(Array.isArray(reading.rows)&&JSON.stringify(reading.rows.map(x=>x.key))===JSON.stringify(keys),"R9_KALAMA_SCENE_ROWS "+id);
  return reading.rows.map(x=>{
   const m=i===0?/^AN 3\.65:(\d+)(?:[–-]\d+)?$/.exec(x.label):/^MA 16 T01\.(\d{3}[abc]\d{2})/.exec(x.label);
   need(m&&(i===0?/^\d+\.\d+$/.test(x.start)&&x.start.split(".")[0]===m[1]:x.start==="0"+m[1]),"R9_KALAMA_SCENE_LOCATOR "+id);
   return {label:x.label,url:i===0?w.url+"#"+x.start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+x.start)};
  });
 });
 return meta.map((x,j)=>({...x,links:editions.map(y=>y[j])}));
}
function renderKalamaScenes(scenes){
 return '<div class="story-subgrid">'+scenes.map(x=>'<div class="story-subbox"><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p><p class="small">'+x.links.map(y=>'<a href="'+esc(y.url)+'">'+esc(y.label)+'</a>').join("；")+'。</p></div>').join("")+'</div>';
}
function projectKalamaResearchNote(claim,records){
 publicWitnessRecords(claim,records);
 need(claim.id==="C04-001-R9-01","R9_KALAMA_RESEARCH_CLAIM");
 const w=uniqueMap(records,"Kalama research witnesses").get("E07-AN3.65"),p=w?.kalamaResearchNote,registered=r9Evidence("E07-AN3.65").kalamaResearchNote;
 need(p&&registered&&JSON.stringify(p)===JSON.stringify(registered),"R9_KALAMA_RESEARCH_NOTE_MISMATCH");
 assertPairedSourceBlob(w,p);
 need(p.scopeStatus==="PENDING"&&p.publicUse==="RESEARCH_ONLY"&&[p.title,p.quote,p.body].every(nonblank)&&Array.isArray(p.paragraphs)&&p.paragraphs.length===4&&new Set(p.paragraphs).size===4&&p.paragraphs.every(x=>/^\d+\.\d+$/.test(x)),"R9_KALAMA_RESEARCH_ONLY");
 return {title:p.title,quote:p.quote,body:p.body,links:p.paragraphs.map((x,i)=>({label:(i===0?"AN 3.65:":"")+x,url:w.url+"#"+x}))};
}
function renderKalamaResearchNote(p){
 return '<div class="card-box" data-scope="PENDING"><h3>'+esc(p.title)+'</h3><p lang="pi">'+esc(p.quote)+'</p><p>'+p.links.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.label)+'</a>').join("、")+'。'+esc(p.body)+'</p></div>';
}
function checkKalamaScenes(){
 const good=projectKalamaScenes(K,KW);
 need(JSON.stringify(good)===JSON.stringify(projectKalamaScenes(K,[...KW].reverse())),"R9_KALAMA_SCENE_ORDER");
 need(good[1].links[0].url.endsWith("#5.2")&&good[2].links[1].url.endsWith("_p0439a28"),"R9_KALAMA_SCENE_LIMITS");
 for(const field of ["title","body"]){const claim=JSON.parse(JSON.stringify(K));claim.kalamaScenes[0][field]="UNADMITTED_FIXTURE";expectReject(()=>projectKalamaScenes(claim,KW),"R9_PUBLIC_CLAIM_MISMATCH")}
 for(const mutate of [p=>p.rows[0].start=p.rows[2].start,p=>p.rows[0].label=p.rows[2].label,p=>p.sourceBlob="0".repeat(40),p=>p.rows.reverse(),p=>p.rows.pop()])for(let i=0;i<2;i++){const records=JSON.parse(JSON.stringify(KW));mutate(records[i].kalamaScenes);expectReject(()=>projectKalamaScenes(K,records),"R9_KALAMA_SCENE_WITNESS_MISMATCH")}
 const wrong=JSON.parse(JSON.stringify(KW));wrong[0].kalamaScenes=wrong[1].kalamaScenes;expectReject(()=>projectKalamaScenes(K,wrong),"R9_KALAMA_SCENE_WITNESS_MISMATCH");
 const note=projectKalamaResearchNote(K,KW);
 need(JSON.stringify(note)===JSON.stringify(projectKalamaResearchNote(K,[...KW].reverse())),"R9_KALAMA_RESEARCH_ORDER");
 for(const mutate of [p=>p.quote="UNADMITTED_FIXTURE",p=>p.paragraphs[0]="42.1",p=>p.body="UNADMITTED_FIXTURE",p=>p.scopeStatus="CORE",p=>p.publicUse="CORE_STORY_AND_RESEARCH",p=>p.sourceBlob="0".repeat(40)]){const records=JSON.parse(JSON.stringify(KW));mutate(records.find(x=>x.id==="E07-AN3.65").kalamaResearchNote);expectReject(()=>projectKalamaResearchNote(K,records),"R9_KALAMA_RESEARCH_NOTE_MISMATCH")}
 expectReject(()=>assertStoryScopeIsolation(renderKalamaResearchNote(note),"Kalama fixture"),"R9_RESEARCH_ONLY_SCOPE_IN_STORY");
}
function buildKalamaSection({historyHtml,claims,evidence,archive,ledger}){
 const c=claims.find(x=>x.id==="C04-001"),e=evidence.find(x=>x.id==="E07");need(c?.station===4&&c.publicAnchor==="#kalama"&&c.researchAnchor==="#kalama-context"&&c.evidenceIds.includes("E07"),"S04_REAL_CLAIM_ROUTE");need(e?.access==="PRIMARY_CHECKED"&&e.locator.includes("AN 3.65")&&e.locator.includes("438b13"),"S04_REAL_EVIDENCE_ROUTE");
 const p=projectQualifiedClaim(K,KW);
 const old=boundedSlice(historyHtml,'<section id="kalama" class="chapter theme-storybook"','<section id="rahula"');const art=old.match(/<img class="stage-art" src="assets\/history\/illustrations\/s04-town-square\.webp"[^>]*>/g);need(art?.length===1,"S04_EXISTING_ART");
 const {worlds,links:worldLinks}=projectKalamaAssurances(K,KW);
 const worldText=worlds.map((w,i)=>'<div class="card-box"><h4>'+esc(w[0])+'</h4><p><strong>巴利：</strong>'+esc(w[1])+'</p><p><strong>漢譯：</strong>'+esc(w[2])+'</p><p class="small">'+esc(w[3])+'</p><p class="small"><a href="'+esc(worldLinks[i][1])+'">AN 3.65:'+esc(worldLinks[i][0])+'</a> · <a href="'+esc(worldLinks[i][2])+'">中阿含16 對應段</a></p></div>').join("");
 const caseText=cases.map(c=>'<div class="card-box"><h4>'+esc(c[1])+'</h4><p>'+esc(c[2])+'</p><p>'+esc(c[3])+'：'+esc(c[5])+'</p><p>'+esc(c[4])+'：'+esc(c[6])+'</p></div>').join("");
 const manualBoard='<div id="s04-manual" class="story-subbox"><h3>自己分配，不只看兩種示範</h3><p>約定三戶各兩箱公用食物。逐箱從公用倉庫搬到指定位置，執行前可以搬回。執行後保留這一輪結果；重開本案是另一輪虛構探索，不是撤銷已發生的事。這個模型只記錄可見分配，並不發送指控或評量內心。</p><div class="r83-workbench js-only"><p id="s04-manual-case"></p><p id="s04-manual-phase" role="status"></p><div id="s04-manual-claim" class="story-subbox" hidden><h4>傳聞查證（虛構）</h4><button id="s04-manual-evidence" type="button">查看出入庫紀錄</button><p id="s04-manual-evidence-text" role="status"></p></div><div class="research-grid-2">'+["第一戶","第二戶","第三戶","管理者私用","公用倉庫"].map((name,i)=>'<div class="card-box"><h4>'+name+'</h4><p id="s04-manual-count-'+i+'"></p><div id="s04-manual-icons-'+i+'" aria-hidden="true"></div>'+(i===4?'':'<div class="controls"><button type="button" id="s04-manual-add-'+i+'" aria-label="移入一箱到'+name+'（從公用倉庫）">移入一箱</button><button type="button" id="s04-manual-return-'+i+'" aria-label="搬回一箱到公用倉庫（從'+name+'）">搬回一箱</button></div>')+'</div>').join("")+'</div><p id="s04-manual-result" role="status" class="result"></p><div class="controls"><button type="button" id="s04-manual-send">確認本次分配（模擬執行）</button><button type="button" id="s04-manual-replay">重開本案</button></div><ul>'+cases.map(c=>'<li>'+esc(c[1])+'：<span data-s04-manual-history="'+c[0]+'"></span></li>').join("")+'</ul></div><details id="s04-manual-static" class="story-more"><summary>不需操作：物資與查證的三種結果</summary><ul><li>分配 2、2、2 箱：符合三戶各兩箱的約定。</li><li>分配 2、2、0 箱，另兩箱搬到私用區：第三戶未收到原份額，公物被挪用。若改留倉庫，第三戶仍未收到，但並未發生私用。</li><li>虛構出入庫紀錄只顯示志工將兩箱移至倉庫，並無資料指向第三戶；不足以支持偷竊指控。即使稍後查閱，已執行的分配紀錄也不會自動改寫。</li></ul><p>六箱總量固定；實際生活的需求、分配協議與證據可能不同，不把此模型當成一般道德或法律判決。</p></details></div>';
 const story='<section id="kalama" class="chapter theme-storybook" data-station="4" tabindex="-1"><div class="container"><div class="kicker">第04站｜人人都說自己對的小鎮</div><h2>大家都在吵，先看看做下去會怎樣</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p>'+renderKalamaScenes(projectKalamaScenes(K,KW))+'</div><div class="play"><span class="scene-label-tag">現代虛構｜社區六箱食物</span><div class="story-stage">'+art[0]+'</div><details class="story-more" id="s04-static"><summary>三個情境及兩條路（完整白話）</summary>'+caseText+'</details><h3>先看兩條示範路徑</h3><div class="r83-workbench js-only"><div class="controls">'+cases.map((c,i)=>'<button type="button" data-s04case="'+c[0]+'" aria-pressed="'+String(i===0)+'">'+esc(c[1])+'</button>').join("")+'</div><p id="s04-situation" class="speech-bubble"></p><div class="research-grid-2">'+["第一戶","第二戶","第三戶","管理處／留置"].map((s,i)=>'<div class="card-box" data-s04-box-slot="'+i+'"><strong>'+s+'</strong><p></p><div class="s04-box-icons"></div></div>').join("")+'</div><div class="controls"><button type="button" id="s04-bad">試第一條路</button><button type="button" id="s04-good">試另一條路</button><button type="button" id="s04-rewind">取回本案全部紀錄</button></div><p class="result" id="s04-outcome" role="status"></p><p id="s04-comparison" role="status"></p><ul>'+cases.map(c=>'<li>'+esc(c[1])+'：<span data-s04-history="'+c[0]+'">尚未操作</span></li>').join("")+'</ul><p id="r9-completion-s04" data-completed="false" role="status"></p><button type="button" id="s04-reset">全部重設</button></div>'+manualBoard+'<p class="note">箱數是虛構分配規則，不是善惡分數。誤信傳聞不等於故意妄語；不報復也不等於放棄正當申訴。</p></div><div class="play"><h3>四安穩：同一順序，兩種說法</h3><div class="controls js-only">'+worlds.map((w,i)=>'<button type="button" data-s04world="'+i+'" aria-pressed="'+String(i===0)+'">'+esc(w[0])+'</button>').join("")+'</div><div class="card-box js-only"><h4 id="s04-world-title"></h4><p id="s04-world-pali"></p><p id="s04-world-han"></p><p id="s04-world-boundary"></p></div><details class="story-more"><summary>四安穩完整對讀</summary>'+worldText+'</details></div><div class="source-door"><p>'+esc(p.limitations)+'</p><a href="./history-research.html#kalama-context">AN 3.65／MA 16 原典對讀及異文</a></div></div></section>';
 const rows=ledger.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split("\t")).filter(a=>a[0].startsWith("SRC-")&&a[7]==="#kalama");need(rows.length===25,"S04_ARCHIVE_ROUTE_COUNT "+rows.length);
 const refs=["src-discern-ch04",...rows.map(a=>a[0].toLowerCase())].map(id=>renderArchiveReference(id,archive)).join("");
 const research='<section id="kalama-context" class="research-sec wide"><div class="container"><h2>伽藍經原典對讀</h2><p><a class="button secondary" href="./history.html#kalama">返回物資分配工作台</a></p><span id="c04-001"></span><span id="e07"></span>'+renderQualifiedClaim(K,KW)+''+renderKalamaResearchNote(projectKalamaResearchNote(K,KW))+'<div class="research-grid-2">'+worldText+'</div><details class="story-more"><summary>舊研究定位（保存而不重新公開原稿）</summary>'+refs+'</details></div></section>';
 return {story,research,script:"("+installKalama.toString()+")("+JSON.stringify(cases)+","+JSON.stringify(worlds)+");\n"};
}

function installVelama(versions){
 const root=document.getElementById("story");if(!root)return;
 const $=s=>root.querySelector(s);let meal="rough",care="care",receipt="",outcome="",delivered=false;
 const situations={
  budget:{text:"鄰居在等午餐。你手邊有家常飯菜；若要送精緻餐點，還得繞去買一趟。",rough:"普通餐點",fine:"精緻餐點",care:"留一點時間交談",rush:"先把餐點送到"},
  time:{text:"你的午休快結束了。鄰居手不方便，今天的餐盒可能不好打開。",rough:"普通餐點",fine:"精緻餐點",care:"留下來一起打開餐盒",rush:"把餐盒放桌上先離開"},
  food:{text:"鄰居剛看完牙醫回家。手邊的普通餐點是軟粥，精緻餐點是炸物；你還不知道他現在能吃哪一份。",rough:"普通餐點：軟粥",fine:"精緻餐點：炸物",care:"先問他現在能吃什麼",rush:"直接把選好的餐點送去"}
 };
 const current=()=>situations[$("#velama-case").value];
 function clear(){receipt="";outcome="";delivered=false;}
 function paint(){
  const c=current();$("#velama-situation").textContent=c.text;
  for(const b of root.querySelectorAll("[data-vmeal]")){b.textContent=c[b.dataset.vmeal];b.setAttribute("aria-pressed",String(b.dataset.vmeal===meal))}
  for(const b of root.querySelectorAll("[data-vcare]")){b.textContent=c[b.dataset.vcare];b.setAttribute("aria-pressed",String(b.dataset.vcare===care))}
  $("#velama-tray").textContent=receipt||"餐盤尚未交付："+c[meal];
  $("#velama-receipt").textContent=outcome||"選餐點和交付方式，再試試這一輪會發生什麼。";
  $("#velama-plate").setAttribute("fill",meal==="rough"?"#d0c3a1":"#f0cd86");
  $("#velama-art").setAttribute("transform",delivered?"translate(130 0)":"translate(0 0)");
 }
 for(const b of root.querySelectorAll("[data-vmeal]"))b.addEventListener("click",()=>{meal=b.dataset.vmeal;clear();paint()});
 for(const b of root.querySelectorAll("[data-vcare]"))b.addEventListener("click",()=>{care=b.dataset.vcare;clear();paint()});
 $("#velama-case").addEventListener("change",()=>{meal="rough";care="care";clear();paint()});
 $("#velama-send").addEventListener("click",()=>{
  const k=$("#velama-case").value,c=current();delivered=true;
  receipt=c[meal]+(care==="care"?"｜先詢問需要、親自妥善交付。":"｜未詢問需要，匆忙送到。");
  if(k==="budget")outcome=(meal==="rough"?"家常飯菜現在就到了。":"精緻餐點送到了，但鄰居比原先多等了一會兒。")+(care==="care"?"鄰居說份量剛好，你也知道他是否還需要什麼。":"餐點留在桌上；你還不知道份量合不合適。");
  else if(k==="time")outcome=care==="care"?"餐盒打開了，鄰居可以開始吃飯；你得晚一點回去。":"你趕上下一件事，但鄰居的手打不開餐盒，需要再找人幫忙。";
  else if(meal==="fine"&&care==="care"){delivered=false;receipt="精緻餐點｜尚未交付，對方說現在咬不動炸物。";outcome="問過才知道餐點不適合。回到餐點選擇，換一份他吃得下的食物。";}
  else if(meal==="fine")outcome="炸物送到了，但鄰居說暫時咬不動。這份餐點沒能解決他的午餐問題；可以重試。";
  else outcome=care==="care"?"問過後確認軟粥合適，鄰居收下餐點。":"軟粥送到了，恰好適合；你還沒確認份量與其他需要。";
  paint();
 });
 $("#velama-reset").addEventListener("click",()=>{meal="rough";care="care";clear();paint()});paint();
 const compare=document.getElementById("compare");if(!compare)return;
 function paintVersion(v){const list=compare.querySelector("#velama-version-steps");list.replaceChildren();for(const [i,s] of v[3].entries()){const li=document.createElement("li"),a=document.createElement("a");li.textContent=s;a.textContent="原典 "+v[6][i][0];a.setAttribute("href",v[6][i][1]);li.append(" · ",a);list.append(li);}compare.querySelector("#velama-version-title").textContent=v[1]+"｜"+v[2];compare.querySelector("#velama-version-end").textContent=v[4];compare.querySelector("#velama-version-note").textContent=v[5];for(const b of compare.querySelectorAll("[data-vversion]"))b.setAttribute("aria-pressed",String(b.dataset.vversion===v[0]));}
 for(const b of compare.querySelectorAll("[data-vversion]"))b.addEventListener("click",()=>paintVersion(versions.find(v=>v[0]===b.dataset.vversion)));paintVersion(versions[0]);
}

function projectVelamaScenes(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).velamaScenes,keys=["meal","gift","identity","practice"];
 need(claim.id==="C00-002-R9-01"&&Array.isArray(meta)&&JSON.stringify(meta.map(x=>x.key))===JSON.stringify(keys)&&meta.every(x=>nonblank(x.title)&&nonblank(x.body)),"R9_VELAMA_SCENES");
 const byId=uniqueMap(records,"Velama scene witnesses");
 const editions=["E00-AN9.20","E00-MA155"].map((id,i)=>{
  const w=byId.get(id),reading=w?.velamaScenes,registered=r9Evidence(id).velamaScenes;
  need(reading&&registered&&JSON.stringify(reading)===JSON.stringify(registered),"R9_VELAMA_SCENE_WITNESS_MISMATCH "+id);
  assertPairedSourceBlob(w,reading);
  need(Array.isArray(reading.rows)&&JSON.stringify(reading.rows.map(x=>x.key))===JSON.stringify(keys),"R9_VELAMA_SCENE_ROWS "+id);
  return reading.rows.map(x=>{
   const m=i===0?/^AN 9\.20:(\d+)(?:\.(\d+))?(?:[–-]\d+(?:\.\d+)?)?$/.exec(x.label):/^MA 155 T01\.(\d{3}[abc]\d{2})/.exec(x.label);
   need(m&&(i===0?m[1]+"."+(m[2]||"1"):"0"+m[1])===x.start,"R9_VELAMA_SCENE_LOCATOR "+id);
   need(x.key==="gift"?nonblank(x.card?.number)&&nonblank(x.card?.body):x.card===undefined,"R9_VELAMA_SCENE_CARD "+id);
   return {label:x.label,url:i===0?w.url+"#"+x.start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+x.start),card:x.card};
  });
 });
 return meta.map((x,j)=>({...x,links:editions.map(y=>y[j])}));
}
function renderVelamaScenes(scenes){
 return '<div class="story-subgrid">'+scenes.map(x=>'<div class="story-subbox"><h3>'+esc(x.title)+'</h3>'+(x.key==="gift"?'<div class="research-grid-2">'+x.links.map(y=>'<div class="card-box"><strong>'+esc(y.card.number)+'</strong><p>'+esc(y.card.body)+'</p></div>').join("")+'</div>':"")+'<p>'+esc(x.body)+'</p><p class="small">'+x.links.map(y=>'<a href="'+esc(y.url)+'">'+esc(y.label)+'</a>').join("；")+'。</p></div>').join("")+'</div>';
}
function checkVelamaScenes(){
 const good=projectVelamaScenes(V,VW);
 need(JSON.stringify(good)===JSON.stringify(projectVelamaScenes(V,[...VW].reverse())),"R9_VELAMA_SCENE_ORDER");
 need(good[0].links[0].url.endsWith("#2.1")&&good[2].links[1].url.endsWith("_p0678a05")&&good[1].links[0].card.body.includes("銅盤盛金"),"R9_VELAMA_SCENE_LIMITS");
 for(const field of ["title","body"]){const claim=JSON.parse(JSON.stringify(V));claim.velamaScenes[0][field]="UNADMITTED_FIXTURE";expectReject(()=>projectVelamaScenes(claim,VW),"R9_PUBLIC_CLAIM_MISMATCH")}
 for(const mutate of [p=>p.rows[0].start=p.rows[2].start,p=>p.rows[0].label=p.rows[2].label,p=>p.rows[1].card.body="UNADMITTED_FIXTURE",p=>p.sourceBlob="0".repeat(40),p=>p.rows.reverse(),p=>p.rows.pop()])for(let i=0;i<2;i++){const records=JSON.parse(JSON.stringify(VW));mutate(records[i].velamaScenes);expectReject(()=>projectVelamaScenes(V,records),"R9_VELAMA_SCENE_WITNESS_MISMATCH")}
 const wrong=JSON.parse(JSON.stringify(VW));wrong[0].velamaScenes=wrong[1].velamaScenes;expectReject(()=>projectVelamaScenes(V,wrong),"R9_VELAMA_SCENE_WITNESS_MISMATCH");
}
function buildVelamaSection({meritHtml}){
 const pending=projectResearchOnlyNote(V,VW);
 const p=projectQualifiedClaim(V,VW),old=boundedSlice(meritHtml,'id="story">','id="metta"');need(old.includes("給孤獨長者")&&old.includes("隨藍")&&meritHtml.includes('id="s-velama"')&&meritHtml.includes('id="ladder"')&&meritHtml.includes('id="compare"'),"MERIT_ACTUAL_VELAMA_ROUTE");
 const full=versions.map(v=>'<article class="card-box"><h3>'+esc(v[1])+'</h3><p>'+esc(v[2])+'</p><ol>'+v[3].map((s,i)=>'<li>'+esc(s)+' · <a href="'+esc(v[6][i][1])+'">原典 '+esc(v[6][i][0])+'</a></li>').join("")+'</ol><p>結尾：'+esc(v[4])+'。'+esc(v[5])+'</p></article>').join("");
 const story='<section id="story" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜隨藍布施故事</div><h2>長者說：「我家還有布施，只是飯菜很粗糙。」</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p>'+renderVelamaScenes(projectVelamaScenes(V,VW))+'<p class="note">'+esc(p.limitations)+'</p></div><div class="play"><h3>現代虛構｜你有一份餐點，怎麼交給需要的人？</h3><p>普通或精緻餐點都能妥善交付，也可能被草率放下。不把粗食絕對排名在美食之上；可見交付並非業報。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" data-vmeal="rough" aria-pressed="true">普通餐點</button><button type="button" data-vmeal="fine" aria-pressed="false">精緻餐點</button><button type="button" data-vcare="care" aria-pressed="true">詢問需要、親自交付</button><button type="button" data-vcare="rush" aria-pressed="false">匆忙放下</button></div><svg viewBox="0 0 340 150" width="100%" role="img" aria-label="餐盤移動至收餐桌示意"><rect x="15" y="28" width="145" height="112" rx="12" fill="#46594d"/><rect x="180" y="28" width="145" height="112" rx="12" fill="#735e46"/><text x="84" y="20" text-anchor="middle" font-size="13" fill="currentColor">備餐處</text><text x="251" y="20" text-anchor="middle" font-size="13" fill="currentColor">收餐處</text><g id="velama-art"><ellipse cx="110" cy="85" rx="58" ry="38" fill="#f5edd8"/><ellipse id="velama-plate" cx="110" cy="85" rx="37" ry="24" fill="#d0c3a1"/></g></svg><p id="velama-tray" role="status"></p><div class="controls"><button type="button" id="velama-send">實際交付餐點（模擬）</button><button type="button" id="velama-reset">重設餐盤</button></div><p id="velama-receipt" class="result" role="status"></p></div></div><div id="s-velama" class="source-door"><a href="./history-research.html#velama-research">原典與布施次序</a></div></div></section><section id="ladder" class="chapter theme-storybook"><div class="container"><h2>從財物到自身行為，不是功德價格表</h2><p>'+esc(p.statement)+'</p><a href="#compare">逐本比較</a></div></section><section id="compare" class="chapter theme-storybook"><div class="container"><h2>兩本經如何比較布施與修行？</h2><p class="note">以下按兩本原典各自的段落呈現果益比較。巴利有省略語段，漢譯多次重列前項作累加比較；不要把兩張清單當成可以逐列換算的通用排行榜，也不據此判定現實中任何人的證悟或捐款價值。</p><div class="controls js-only">'+versions.map((v,i)=>'<button type="button" data-vversion="'+v[0]+'" aria-pressed="'+String(i===0)+'">'+esc(v[1])+'</button>').join("")+'</div><div class="card-box js-only"><h3 id="velama-version-title"></h3><ol id="velama-version-steps"></ol><p>結尾：<strong id="velama-version-end"></strong></p><p id="velama-version-note"></p></div><details class="story-more"><summary>兩本階序（不操作亦可讀）</summary>'+full+'</details><p>另有EA27.3平行文本，傳承歸屬及獨立性待查，僅在研究層對讀。<a href="./history-research.html#velama-ea27-3">第三文本</a></p></div></section>';
 const research='<section id="velama-research" class="research-sec wide"><div class="container"><h2>隨藍故事：用心、施物、前世與各本階序</h2><p><a class="button secondary" href="./merit.html#story">返回隨藍故事與送餐</a></p>'+renderQualifiedClaim(V,VW)+'<div class="research-grid-2">'+full+'</div><div class="card-box" id="velama-ea27-3" data-scope="PENDING"><h3>'+esc(pending.title)+'</h3><p><a href="'+esc(pending.url)+'">'+esc(pending.locator)+'</a>。'+esc(pending.version)+'</p><p>'+esc(pending.support)+'</p><blockquote>'+esc(pending.quotation)+'</blockquote><p>'+esc(pending.publicBoundary)+'</p></div></div></section>';
 return {story,research,script:"("+installVelama.toString()+")("+JSON.stringify(versions)+");\n"};
}


 // First and second page: four bounded common propositions with independent witness pairs.
 const everydayClaims = [r9Claim("C00-003-R9-01"),r9Claim("C00-004-R9-01"),r9Claim("C00-005-R9-01"),r9Claim("C00-006-R9-01")];
 const everydayWitnesses = [r9Evidence("E00-MN63"),r9Evidence("E00-MA221"),r9Evidence("E00-MN22"),r9Evidence("E00-MA200"),r9Evidence("E00-SN20.4"),r9Evidence("E00-SA1253"),r9Evidence("E00-MN142"),r9Evidence("E00-MA180")];

// The five interface groups summarize shared categories, not a canonical five-question list.
// The passage record must identify the actual fixed original registered for this witness.
function assertPairedSourceBlob(w,p){
 need(/^[a-f0-9]{40}$/.test(p?.sourceBlob||"")&&w.version.includes("blob "+p.sourceBlob),"R9_PAIR_SOURCE_BLOB_MISMATCH "+w.id);
}
function pairedPassageUrl(w,locator){
 const pali={"MN63":"MN 63","MN142":"MN 142","MN135":"MN 135","MN27":"MN 27","AN3.100":"AN 3.100"}[w.textKey];
 if(pali){
  const prefix=pali+":",m=locator.startsWith(prefix)&&/^(\d+)(?:\.(\d+))?/.exec(locator.slice(prefix.length));
  need(m&&w.url==="https://suttacentral.net/"+w.textKey.toLowerCase()+"/pli/ms","R9_PAIR_WRONG_EDITION "+w.id);
  return w.url+"#"+m[1]+"."+(m[2]||"1");
 }
 const m=locator.match(/^(?:MA (\d+) )?T01\.(\d{3})([abc])(\d{2})/);
 need(m&&["MA180","MA221","MA170","MA146","MA11"].includes(w.textKey)&&(!m[1]||w.textKey==="MA"+m[1])&&/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T01n0026_p\d{4}[abc]\d{2}$/.test(w.url),"R9_PAIR_WRONG_EDITION "+w.id);
 return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+m[2]+m[3]+m[4]);
}
function projectPairedEdition(claim,records,count,route=false){
 projectEverydayPair(claim,records);
 const byId=uniqueMap(records,"paired edition witnesses");
 return r9Claim(claim.id).witnessIds.map(id=>{
  const w=byId.get(id),rows=w.pairedReading.edition;
  need(Array.isArray(rows)&&rows.length===count&&rows.every((r,i)=>r.key===String(i)&&[r.label,r.body,r.locator,r.url].every(nonblank)&&(!route||["foot","rub","tusk","branch","deep"].includes(r.trace))),"R9_PAIR_EDITION_COVERAGE "+id);
  return rows.map(r=>{need(r.url===pairedPassageUrl(w,r.locator),"R9_PAIR_EDITION_URL "+id);return route?{label:r.label,alt:r.body,trace:r.trace,url:r.url,loc:r.locator}:{label:r.label,body:r.body,locator:r.locator,url:r.url};});
 });
}
function projectEverydayPair(claim,records){
 publicWitnessRecords(claim,records);
 const admitted=r9Claim(claim.id),meta=admitted.pairedReadingRows;
 need(Array.isArray(meta)&&meta.length>0&&new Set(meta.map(x=>x.key)).size===meta.length&&meta.every(x=>[x.key,x.label,x.body].every(nonblank)),"R9_PAIR_GROUP_COVERAGE "+claim.id);
 const byId=uniqueMap(records,"paired reading witnesses"),keys=meta.map(x=>x.key);
 const editions=admitted.witnessIds.map(id=>{
  const w=byId.get(id),p=w?.pairedReading,canonical=r9Evidence(id).pairedReading;
  need(p&&JSON.stringify(p)===JSON.stringify(canonical),"R9_PAIR_SEGMENT_RECORD_MISMATCH "+id);
  assertPairedSourceBlob(w,p);
  const segments=p.segments;
  need(Array.isArray(segments)&&segments.length===keys.length&&new Set(segments.map(x=>x.key)).size===keys.length&&segments.every(x=>keys.includes(x.key)&&nonblank(x.locator)&&nonblank(x.url)),"R9_PAIR_SEGMENT_COVERAGE "+id);
  for(const {locator,url} of segments){
   const expected=pairedPassageUrl(w,locator);
   need(url===expected,"R9_PAIR_PASSAGE_URL "+id+" "+locator);
  }
  return new Map(segments.map(x=>[x.key,x]));
 });
 need(editions.length===2,"R9_PAIR_TWO_EDITIONS");
 return meta.map(({key,label,body})=>({key,label,body,pali:editions[0].get(key).locator,purl:editions[0].get(key).url,han:editions[1].get(key).locator,hurl:editions[1].get(key).url}));
}
const everydayPairWitnesses=claim=>claim.witnessIds.map(r9Evidence);
const arrowQuestions=projectEverydayPair(everydayClaims[0],everydayPairWitnesses(everydayClaims[0])).map(x=>[x.label,x.pali,x.purl,x.han,x.hurl,x.body]);
// The two editions' distinct answers and original locators are stored with their admitted witnesses.
const arrowDoctrineClaim=everydayClaims[0],arrowDoctrineWitnesses=everydayPairWitnesses(arrowDoctrineClaim);
function projectArrowDoctrine(claim,records){
 publicWitnessRecords(claim,records);
 const byId=uniqueMap(records,"arrow doctrine witnesses");
 const keys=["eternal","noneternal","finite","infinite","same","different","after-exists","after-absent","after-both","after-neither","suffering","arising","cessation","path"];
 const editions=["E00-MN63","E00-MA221"].map(id=>{
  const w=byId.get(id),r=w?.arrowDoctrine,registered=r9Evidence(id);
  need(r&&JSON.stringify(r)===JSON.stringify(registered.arrowDoctrine),"R9_ARROW_DOCTRINE_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  need(Array.isArray(r.segments)&&JSON.stringify(r.segments.map(x=>x.key))===JSON.stringify(keys)&&r.segments.every((x,i)=>x.kind===(i<10?"view":"teaching")&&nonblank(x.text)&&nonblank(x.locator)),"R9_ARROW_DOCTRINE_COVERAGE "+id);
  return r.segments.map(x=>{
   let url;
   if(id==="E00-MN63"){
    const m=x.locator.match(/^MN 63:((?:2\.3|9\.[2357]))(?:–[468])?$/);
    need(m&&((x.kind==="view"&&m[1]==="2.3")||(x.kind==="teaching"&&m[1].startsWith("9."))),"R9_ARROW_DOCTRINE_PALI_LOCATOR "+x.locator);
    url=w.url+"#"+m[1];
   }else{
    const m=x.locator.match(/^T01\.(804a(?:26|27|28)|805c03)(?:–(?:27|28))?$/);
    need(m&&w.url.startsWith("https://cbetaonline.dila.edu.tw/zh/T01n0026_p")&&((x.kind==="view"&&m[1].startsWith("804a"))||(x.kind==="teaching"&&m[1]==="805c03")),"R9_ARROW_DOCTRINE_HAN_LOCATOR "+x.locator);
    url=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+m[1]);
   }
   return {key:x.key,kind:x.kind,text:x.text,locator:x.locator,url};
  });
 });
 return keys.map((key,i)=>({key,kind:editions[0][i].kind,pali:editions[0][i],han:editions[1][i]}));
}
const arrowDoctrine=projectArrowDoctrine(arrowDoctrineClaim,arrowDoctrineWitnesses);
const arrowViews=arrowDoctrine.filter(x=>x.kind==="view"),arrowTeaching=arrowDoctrine.filter(x=>x.kind==="teaching");
function arrowEditionRows(rows){
 return rows.map(x=>'<li><strong>'+esc(x.pali.text)+'</strong>｜漢譯：'+esc(x.han.text)+'<p class="small"><a href="'+esc(x.pali.url)+'">'+esc(x.pali.locator)+'</a> · <a href="'+esc(x.han.url)+'">'+esc(x.han.locator)+'</a></p></li>').join("");
}
// The two admitted editions are the sole source of the metta workbench counts,
// practice schedules, explanatory passages and source links.
function projectMettaReadings(claim,records){
 publicWitnessRecords(claim,records);
 const canonical=r9Claim(claim.id),meta=canonical.mettaScenes;
 need(Array.isArray(meta)&&JSON.stringify(meta.map(r=>r.key))===JSON.stringify(["meals","comparison","training"])&&meta.every(r=>nonblank(r.title)&&nonblank(r.body)),"R9_METTA_SCENES");
 const byId=uniqueMap(records,"metta witnesses");
 const editions=["E00-SN20.4","E00-SA1253"].map((id,i)=>{
  const w=byId.get(id),r=w?.mettaReading,registered=r9Evidence(id);
  need(r&&JSON.stringify(r)===JSON.stringify(registered.mettaReading),"R9_METTA_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  const expected=i===0?{key:"pali",count:100,practice:["早晨","中午","傍晚"],text:"SN20.4",url:"https://suttacentral.net/sn20.4/pli/ms",locs:["SN 20.4:1.2","SN 20.4:1.3–5"],urls:["#1.2","#1.4"]}:{key:"han",count:300,practice:["向一切眾生的短暫慈心"],text:"SA1253",url:"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0344b25",locs:["SA 1253 T02.344b27–c02","SA 1253 T02.344c02–05"],urls:["0344b27","0344c02"]};
  need(r.key===expected.key&&r.count===expected.count&&JSON.stringify(r.practice)===JSON.stringify(expected.practice)&&w.textKey===expected.text&&w.url===expected.url&&nonblank(r.name)&&nonblank(r.summary),"R9_METTA_EDITION "+id);
  need(Array.isArray(r.segments)&&JSON.stringify(r.segments.map(s=>s.key))===JSON.stringify(["comparison","training"])&&JSON.stringify(r.segments.map(s=>s.locator))===JSON.stringify(expected.locs)&&r.segments.every(s=>nonblank(s.body)),"R9_METTA_SEGMENT_COVERAGE "+id);
  return {key:r.key,name:r.name,count:r.count,practice:[...r.practice],summary:r.summary,links:r.segments.map((s,j)=>({...s,url:i===0?w.url+expected.urls[j]:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+expected.urls[j])}))};
 });
 return {editions,scenes:meta.map(s=>({...s,refs:editions.map(w=>w.links[s.key==="training"?1:0])}))};
}
const mettaClaim=everydayClaims[2],mettaWitnesses=mettaClaim.witnessIds.map(r9Evidence),mettaPresentation=projectMettaReadings(mettaClaim,mettaWitnesses);
function mettaLinks(refs){return refs.map(s=>'<a href="'+esc(s.url)+'">'+esc(s.locator)+'</a>').join(" · ");}
function renderMettaReadings(id,title){
 return '<div id="'+id+'" class="story-subbox"><h3>'+esc(title)+'</h3>'+mettaPresentation.editions.map(w=>'<article class="story-subbox"><h4>'+esc(w.name)+'</h4>'+w.links.map(s=>'<p>'+esc(s.body)+' <span class="small">'+mettaLinks([s])+'</span></p>').join("")+'</article>').join("")+'<p>兩本共同勸修慈心，但各本宗教果益的表述、施食數字及修習時段不可合成同一張功德量表；不能取代實際施食，也不是現代心理學或醫療成效，沒有規定擠牛乳必須花幾秒。</p></div>';
}
function checkMettaReadings(){
 const good=projectMettaReadings(mettaClaim,mettaWitnesses);
 need(good.editions[1].links[0].body.includes("不重列三時")&&good.editions[1].links[0].body.includes("沒有為第二位逐一指定早中晚")&&good.editions[1].practice.length===1,"R9_METTA_HAN_SCHEDULE_EXPLICIT");
 need(JSON.stringify(good)===JSON.stringify(projectMettaReadings(mettaClaim,[...mettaWitnesses].reverse())),"R9_METTA_ORDER");
 for(let i=0;i<2;i++){
  const change=fn=>mettaWitnesses.map((w,j)=>{if(i!==j)return w;const r=JSON.parse(JSON.stringify(w.mettaReading));fn(r);return {...w,mettaReading:r}});
  for(const fn of [r=>r.count=999,r=>r.sourceBlob="0".repeat(40),r=>r.practice=["混用"],r=>r.segments.pop(),r=>r.segments[0].locator="SN 20.7:1.2",r=>r.segments[0].body="UNADMITTED_FIXTURE"])expectReject(()=>projectMettaReadings(mettaClaim,change(fn)),"R9_METTA_READING_MISMATCH");
 }
}

const robeConditionRows=projectEverydayPair(everydayClaims[3],everydayPairWitnesses(everydayClaims[3]));
function installEverydayStories(questionsData,robeRows,mettaEditions){
 const arrow=document.getElementById("arrow-story");
 if(arrow){
  const q=s=>arrow.querySelector(s);let queued=[],route="waiting";
  const select=q("#arrow-question-select");
  function paintList(node,items){node.replaceChildren();for(const i of items){const li=node.ownerDocument.createElement("li");li.textContent=questionsData[i][0];node.append(li)}}
  function paint(){
   const i=Number(select.value),data=questionsData[i];
   q("#arrow-clock").setAttribute("transform","translate("+queued.length*31+" 0)");
   q("#arrow-question-count").textContent=queued.length+" 組曾排在求助之前（示意，不是醫療計時）";
   q("#arrow-doctor").setAttribute("transform",route==="care"?"translate(-116 0)":"translate(0 0)");
   q("#arrow-state").textContent=route==="care"?"已將求醫放在前面；所有未答問題仍可另行查證。這不預測病情。":queued.length?"仍把未答問題放在求助之前。古經的故事以未及處理便命終作警示；你可撤回最後一組，或改為先求助。":"親友已找到醫者。你要先安排哪件事？";
   const before=route==="care"?[]:queued,later=route==="care"?[...queued,...questionsData.map((_,i)=>i).filter(i=>!queued.includes(i))]:[];
   paintList(q("#arrow-queue"),before);paintList(q("#arrow-later"),later);
   q("#arrow-queue-empty").hidden=before.length>0;q("#arrow-later-box").hidden=route!=="care";
   q("#arrow-ask").disabled=route==="care"||queued.includes(i)||queued.length===questionsData.length;
   q("#arrow-undo").disabled=route==="care"||!queued.length;
   q("#arrow-care").disabled=route==="care";
   q("#arrow-pali-link").textContent=data[1];q("#arrow-pali-link").setAttribute("href",data[2]);
   q("#arrow-ma-link").textContent=data[3];q("#arrow-ma-link").setAttribute("href",data[4]);
  }
  select.addEventListener("change",paint);
  q("#arrow-ask").addEventListener("click",()=>{const i=Number(select.value);if(route!=="waiting"||queued.includes(i)||queued.length===questionsData.length)return;queued.push(i);const next=questionsData.findIndex((_,k)=>!queued.includes(k));if(next!==-1)select.value=String(next);paint()});
  q("#arrow-undo").addEventListener("click",()=>{if(route==="waiting"&&queued.length){select.value=String(queued.pop());paint()}});
  q("#arrow-care").addEventListener("click",()=>{route="care";paint()});
  q("#arrow-reset").addEventListener("click",()=>{queued=[];route="waiting";select.value="0";paint()});paint();
 }
 const raft=document.getElementById("raft-story");
 if(raft){
  const q=s=>raft.querySelector(s);let materials=0,crossings=0,after="shore",discardedMaterials=0;
  function paint(){
   q("#raft-logs").setAttribute("opacity",String(materials/3));
   const travel=crossings===3?222:crossings*66;
   q("#raft-moving").setAttribute("transform","translate("+travel+" 0)");
   q("#raft-walker").setAttribute("transform","translate("+(travel+(after==="carry"||after==="leave"?10:0))+" 0)");
   q("#raft-logs").setAttribute("transform",after==="carry"?"translate(6 -48)":"translate(0 0)");
   q("#raft-build").disabled=materials>=3||crossings>0||after==="early";
   q("#raft-cross").disabled=materials!==3||crossings>=3||after==="early";
   q("#raft-carry").disabled=crossings!==3;
   q("#raft-leave").disabled=after==="leave"||after==="early";
   q("#raft-revise").disabled=after!=="early";
   q("#raft-stage").textContent=crossings===3?"已到彼岸":crossings===0?"尚在此岸":"渡越中：已前進 "+crossings+"／3 段（現代示意）";
   q("#raft-leave").textContent=crossings===3?"留下筏，繼續走":"先丟掉筏";
   q("#raft-state").textContent=after==="early"?"尚未渡越就丟掉工具，仍不能到達彼岸。可撤回這次決定，或重新探索。":after==="carry"?"已渡越，卻仍扛著筏；可以把它留下。":after==="leave"?"已渡越並留下筏。這是譬喻裡工具與目的的區別。":crossings===3?"已到對岸。如何處置有幫助的筏？":crossings>0?"已依筏前進，還沒有到岸；可繼續，也可以試著放下工具。":materials===3?"筏已備妥；依靠它逐步渡越。":"草木已收集 "+materials+"／3 組（現代圖解，非原典數量）。";
  }
  q("#raft-build").addEventListener("click",()=>{if(materials<3&&crossings===0&&after!=="early"){materials++;paint()}});
  q("#raft-cross").addEventListener("click",()=>{if(materials===3&&crossings<3&&after!=="early"){crossings++;paint()}});
  q("#raft-carry").addEventListener("click",()=>{if(crossings===3){after="carry";paint()}});
  q("#raft-leave").addEventListener("click",()=>{if(crossings===3){after="leave"}else{discardedMaterials=materials;materials=0;after="early"}paint()});
  q("#raft-revise").addEventListener("click",()=>{if(after==="early"){materials=discardedMaterials;discardedMaterials=0;after="shore";paint()}});
  q("#raft-reset").addEventListener("click",()=>{materials=0;crossings=0;discardedMaterials=0;after="shore";paint()});paint();
 }
 const pot=document.getElementById("metta");
 if(pot){
  const q=s=>pot.querySelector(s);let variant="pali",showAll=false;
  const editions=Object.fromEntries(mettaEditions.map(w=>[w.key,w]));
  const day=Object.fromEntries(mettaEditions.map(w=>[w.key,{meals:0,practice:w.practice.map(()=>false)}]));
  function paint(){
   const d=day[variant],edition=editions[variant],n=edition.count;
   for(const b of pot.querySelectorAll("[data-pot-version]"))b.setAttribute("aria-pressed",String(b.dataset.potVersion===variant));
   for(const g of pot.querySelectorAll("[data-pot-meal]")){
    const i=Number(g.dataset.potMeal),sent=i<d.meals;
    g.querySelector("[data-pot-art]").setAttribute("opacity",sent?"1":".25");
    g.querySelector("[data-pot-count]").textContent=n;
    g.querySelector("[data-pot-status]").textContent=sent?"已送出":"待送出";
   }
   q("#pot-version-text").textContent=edition.summary;
   for(const [i,id] of ["#pot-source","#pot-training-source"].entries()){const a=q(id);a.href=edition.links[i].url;a.textContent=edition.links[i].locator;}
   q("#pot-meal-result").textContent="已送出 "+d.meals+"／3 個時段，依本版數字共 "+d.meals*n+" 鍋／釜（示意數量，不是功德）。";
   q("#pot-give").disabled=d.meals===3;
   q("#pot-undo-meal").disabled=d.meals===0;
   q("#pot-expand").disabled=showAll;
   q("#pot-shrink").disabled=!showAll;
   q("#pot-kindness").setAttribute("r",showAll?"50":"8");
   q("#pot-world").setAttribute("opacity",showAll?"1":".25");
   q("#pot-kind-result").textContent=showAll?"圖中的各方同時亮起：願一切眾生安好，不分親疏。這只是空間示意，不是測量慈心。":"尚未開啟祝願圖。開啟時會同時呈現所有方向，不必依序挑選對象。";
   q("#pot-practice-pali").hidden=variant!=="pali";
   q("#pot-practice-han").hidden=variant!=="han";
   for(const b of pot.querySelectorAll("[data-pot-practice]")){
    const [version,index]=b.dataset.potPractice.split(":");
    b.setAttribute("aria-pressed",String(day[version].practice[Number(index)]));
   }
   const arranged=edition.practice.filter((_,i)=>d.practice[i]).join("、");
   q("#pot-practice-result").textContent="本版示意安排："+(arranged||"尚未安排")+"。安排不等於實際修習，不會送出或撤回食物。";
  }
  for(const b of pot.querySelectorAll("[data-pot-version]"))b.addEventListener("click",()=>{variant=b.dataset.potVersion;paint()});
  for(const b of pot.querySelectorAll("[data-pot-practice]"))b.addEventListener("click",()=>{const [version,index]=b.dataset.potPractice.split(":");if(version===variant){const i=Number(index);day[version].practice[i]=!day[version].practice[i];paint()}});
  q("#pot-give").addEventListener("click",()=>{if(day[variant].meals<3){day[variant].meals++;paint()}});
  q("#pot-undo-meal").addEventListener("click",()=>{if(day[variant].meals>0){day[variant].meals--;paint()}});
  q("#pot-expand").addEventListener("click",()=>{showAll=true;paint()});
  q("#pot-shrink").addEventListener("click",()=>{showAll=false;paint()});
  q("#pot-reset").addEventListener("click",()=>{variant="pali";day.pali.meals=day.han.meals=0;day.pali.practice.fill(false);day.han.practice.fill(false);showAll=false;paint()});paint();
 }
 const robe=document.getElementById("robe");
 if(robe){
  const q=s=>robe.querySelector(s);let dest="personal",delivered=false,donor="",recipient="",assignment=false;
  function paint(){
   for(const b of robe.querySelectorAll("[data-robe-dest]"))b.setAttribute("aria-pressed",String(b.dataset.robeDest===dest));
   q("#robe-cloth").setAttribute("transform",delivered?(dest==="common"?"translate(82 65)":"translate(-82 65)"):"translate(0 0)");
   q("#robe-left-label").textContent=dest==="representative"?"甲（代收）":"甲（個人）";
   q("#robe-assignment").hidden=dest!=="representative";
   q("#robe-check-assignment").disabled=assignment||delivered;
   q("#robe-assignment-text").textContent=assignment?"虛構指派紀錄：團體指定甲代收這份衣物。":"尚未查閱團體指派紀錄；不能從甲的身分或外表推定他有代收授權。";
   q("#robe-send").disabled=delivered||(dest==="representative"&&!assignment);
   q("#robe-receipt").textContent=delivered?(dest==="personal"?"收衣者：甲；約定受贈對象：甲個人。":dest==="common"?"收衣位置：共同收件處；約定受贈對象：團體。":"收衣者：甲；約定受贈對象：團體（依本案指派紀錄代收）。"):"尚無交付紀錄。";
   q("#robe-donor-condition").value=donor;q("#robe-recipient-condition").value=recipient;
   const row=robeRows.find(r=>r.key===donor+recipient);
   for(const [id,value] of [["#robe-donor-dot",donor],["#robe-recipient-dot",recipient]]){q(id).setAttribute("opacity",value?".95":".25");q(id).setAttribute("fill",value==="y"?"#538775":value==="n"?"#ad8250":"#87959b")}
   q("#robe-condition-result").textContent=row?row.label+"。"+row.body:"兩方面尚未設定完整；保留判斷，不把未知當成不符合。";
   q("#robe-condition-links").hidden=!row;
   if(row){q("#robe-pali-condition").href=row.purl;q("#robe-pali-condition").textContent=row.pali;q("#robe-han-condition").href=row.hurl;q("#robe-han-condition").textContent=row.han}
   q("#robe-state").textContent=delivered?(dest==="personal"?"新衣已交給甲個人。這是私人贈禮路徑。":dest==="common"?"新衣已交至共同收件處。這是現代團體受贈示意。":"新衣同樣交到甲手中，但這一次他依虛構指派紀錄替團體收件；不是贈給甲個人。"):(dest==="representative"&&!assignment?"新衣還在手中；本案須先確認團體指派才能代收。":"新衣還在手中；選定對象後交付。");
  }
  for(const b of robe.querySelectorAll("[data-robe-dest]"))b.addEventListener("click",()=>{dest=b.dataset.robeDest;delivered=false;assignment=false;paint()});
  q("#robe-check-assignment").addEventListener("click",()=>{if(dest==="representative"&&!delivered){assignment=true;paint()}});
  q("#robe-send").addEventListener("click",()=>{if(!delivered&&(dest!=="representative"||assignment)){delivered=true;paint()}});
  q("#robe-donor-condition").addEventListener("change",e=>{donor=e.target.value;paint()});
  q("#robe-recipient-condition").addEventListener("change",e=>{recipient=e.target.value;paint()});
  q("#robe-condition-clear").addEventListener("click",()=>{donor="";recipient="";paint()});
  q("#robe-reset").addEventListener("click",()=>{dest="personal";delivered=false;donor="";recipient="";assignment=false;paint()});paint();
 }
}
function buildEverydaySections({indexHtml,meritHtml}){
 const oldFirst=boundedSlice(indexHtml,'id="other-stories" data-chapter>','id="practice"');
 need(oldFirst.includes("第63經")&&oldFirst.includes("第221經")&&oldFirst.includes("第22經")&&oldFirst.includes("第200經"),"FIRST_ACTUAL_ARROW_RAFT_ROUTE");
 const oldMetta=boundedSlice(meritHtml,'id="metta"','id="robe"');
 need(oldMetta.includes("1253")&&meritHtml.includes('id="s-metta"')&&meritHtml.includes("SN 20.4"),"MERIT_ACTUAL_METTA_ROUTE");
 const oldRobe=boundedSlice(meritHtml,'id="robe"','id="monopoly"');
 need(oldRobe.includes("MN 142")&&oldRobe.includes("中阿含180")&&meritHtml.includes('id="s-robe"'),"MERIT_ACTUAL_ROBE_ROUTE");
 const [a,r,m,w]=everydayClaims.map(c=>projectQualifiedClaim(c,everydayWitnesses));
 const frame=(id,kicker,claim,acts,game,sourceId,reference)=>'<section id="'+id+'" class="chapter theme-storybook"><div class="container"><div class="kicker">'+esc(kicker)+'</div><h2>'+esc(claim.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(claim.story)+'</p><div class="story-subgrid">'+acts.map(([h,p,s,refs])=>'<div class="story-subbox"><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><p class="small">'+(refs?mettaLinks(refs):esc(s))+'</p></div>').join("")+'</div><p class="note">'+esc(claim.limitations)+'</p></div><div class="play"><h3>動手探索｜現代示意</h3>'+game+'</div><div id="'+sourceId+'" class="source-door"><a class="button secondary" href="./history-research.html#'+reference+'">原典出處與版本差異</a></div></div></section>';
 const arrowGame='<p>先選一組古經提到的追問，把它排到求助之前；也能撤回上一組，或直接先安排專業求助。圖上的五格只代表問題的排列，不是時間、傷勢或危險程度。五組是本展館依共同內容整理的類別，不是古經另有一份五問清單。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 125" width="100%" role="img" aria-label="故事流程示意，親友尋找醫者"><rect x="12" y="15" width="296" height="52" rx="12" fill="#758990" opacity=".2"/><circle cx="65" cy="41" r="18" fill="#d1a868"/><text x="65" y="46" fill="#31271a" font-size="12" text-anchor="middle">求助</text><g id="arrow-doctor"><rect x="207" y="25" width="78" height="34" rx="8" fill="#538775"/><text x="246" y="46" fill="#fff" font-size="12" text-anchor="middle">醫者</text></g><path d="M60 96H215" stroke="currentColor" stroke-width="3"/><circle id="arrow-clock" cx="60" cy="96" r="9" fill="#b99142"/><text x="60" y="120" fill="currentColor" font-size="12" text-anchor="middle">先後順序</text></svg><p id="arrow-question-count"></p><label for="arrow-question-select">選擇要安排的問題</label><select id="arrow-question-select" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+arrowQuestions.map((x,i)=>'<option value="'+i+'">'+esc(x[0])+'</option>').join("")+'</select><p class="small">所選類別的兩本原典：<a id="arrow-pali-link"></a> · <a id="arrow-ma-link"></a></p><div class="controls"><button type="button" id="arrow-ask">先追問細節</button><button type="button" id="arrow-undo">撤回最後一組追問</button><button type="button" id="arrow-care">先安排專業求助</button><button type="button" id="arrow-reset">重新探索</button></div><p id="arrow-state" role="status" class="result"></p><div class="story-subbox"><h4>排在求助之前的問題</h4><p id="arrow-queue-empty">尚無問題排在求助之前。</p><ol id="arrow-queue"></ol></div><div id="arrow-later-box" class="story-subbox" hidden><h4>可另行查證的未答問題</h4><ol id="arrow-later"></ol><p>未答不代表無法研究，也不等於任何答案已被證實。</p></div></div><p>不操作也能理解：可以把問題放在求助之前，也可以先求助並保留問題，稍後再查。古經以第一種選擇說明延誤的警示；沒有說求助必然痊癒。經文不是否定調查，也不是醫療指南。</p>';
 const raftGame='<p>先收集草木，然後逐步渡越。可在不同階段試著放下筏，觀察是否真的到達對岸。若尚未渡越便放下工具，可以撤回這次選擇，保留原來的探索進度。撤回是現代模型功能，不是古經情節。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 160" width="100%" role="img" aria-label="河流、草木筏和旅人位置示意"><rect x="0" y="0" width="65" height="160" fill="#8b8053" opacity=".65"/><rect x="65" y="0" width="195" height="160" fill="#4382a1" opacity=".85"/><rect x="260" y="0" width="60" height="160" fill="#8b8053" opacity=".65"/><path d="M70 30q25 12 45 0t45 0t45 0t45 0M70 130q25 12 45 0t45 0t45 0t45 0" stroke="#d1e6e9" stroke-width="3" fill="none"/><g id="raft-moving"><g id="raft-logs"><rect x="17" y="93" width="70" height="18" rx="5" fill="#805a32"/><path d="M20 99H84M20 105H84" stroke="#e0ba7b" stroke-width="3"/></g></g><g id="raft-walker"><circle cx="48" cy="62" r="10" fill="#e8bc83"/><path d="M48 72v25m-10-14h20m-10 14l-8 12m8-12l8 12" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></g><text x="31" y="150" font-size="12" fill="currentColor" text-anchor="middle">此岸</text><text x="290" y="150" font-size="12" fill="currentColor" text-anchor="middle">彼岸</text></svg><div class="controls"><button type="button" id="raft-build">收集草木</button><button type="button" id="raft-cross">依筏前進</button><button type="button" id="raft-carry">把筏扛著走</button><button type="button" id="raft-leave">留下筏</button><button type="button" id="raft-revise">撤回過早放下的決定</button><button type="button" id="raft-reset">重新探索</button></div><p id="raft-stage"></p><p class="result" id="raft-state" role="status"></p></div><p>不操作也能理解：尚未渡越不能靠丟棄工具抵達彼岸；渡越後則無須執取工具。這不是在真實水域自行造筏的建議。</p>';
 const potBase="<p>想像你管理兩本古經的施食及慈心時間表。先選傳本，再送出食物、安排或撤回慈心時段；換傳本會保留各自的示意進度。沒有共同功德計分。這是現代操作，不代表真的送餐或修習。</p><div class=\"r83-workbench js-only\"><div class=\"controls\"><button type=\"button\" data-pot-version=\"pali\">巴利百鍋</button><button type=\"button\" data-pot-version=\"han\">漢譯三百釜</button></div><p id=\"pot-version-text\" role=\"status\"></p><!-- METTA_LINKS --><h3>一、送餐時間表</h3><svg viewBox=\"0 0 320 228\" width=\"100%\" role=\"img\" aria-label=\"三個送餐時段、各鍋釜數及是否送出的文字，另有下方祝願範圍示意\"><g data-pot-meal=\"0\" transform=\"translate(0 0)\"><g data-pot-art><rect x=\"12\" y=\"10\" width=\"90\" height=\"45\" rx=\"10\" fill=\"#a67d41\"/><path d=\"M27 20h60l-8 27H35Z\" fill=\"#e1c693\" stroke=\"#805a32\" stroke-width=\"1.5\"/></g><text x=\"57\" y=\"71\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\" data-pot-count>100</text><text x=\"57\" y=\"88\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">早晨</text><text x=\"57\" y=\"104\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\" data-pot-status>待送出</text><title>早晨施食時段</title></g><g data-pot-meal=\"1\" transform=\"translate(103 0)\"><g data-pot-art><rect x=\"12\" y=\"10\" width=\"90\" height=\"45\" rx=\"10\" fill=\"#a67d41\"/><path d=\"M27 20h60l-8 27H35Z\" fill=\"#e1c693\" stroke=\"#805a32\" stroke-width=\"1.5\"/></g><text x=\"57\" y=\"71\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\" data-pot-count>100</text><text x=\"57\" y=\"88\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">中午</text><text x=\"57\" y=\"104\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\" data-pot-status>待送出</text><title>中午施食時段</title></g><g data-pot-meal=\"2\" transform=\"translate(206 0)\"><g data-pot-art><rect x=\"12\" y=\"10\" width=\"90\" height=\"45\" rx=\"10\" fill=\"#a67d41\"/><path d=\"M27 20h60l-8 27H35Z\" fill=\"#e1c693\" stroke=\"#805a32\" stroke-width=\"1.5\"/></g><text x=\"57\" y=\"71\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\" data-pot-count>100</text><text x=\"57\" y=\"88\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">傍晚</text><text x=\"57\" y=\"104\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\" data-pot-status>待送出</text><title>傍晚施食時段</title></g><circle id=\"pot-kindness\" cx=\"160\" cy=\"164\" r=\"8\" fill=\"#538775\" opacity=\".55\"/><circle cx=\"160\" cy=\"164\" r=\"7\" fill=\"#e0bb78\"/><text x=\"160\" y=\"224\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">祝願範圍示意</text></svg><div class=\"controls\"><button type=\"button\" id=\"pot-give\">送出下一時段食物</button><button type=\"button\" id=\"pot-undo-meal\">撤回上一時段食物</button></div><p class=\"result\" id=\"pot-meal-result\" role=\"status\"></p><h3>二、慈心修習的時間安排</h3><p>巴利明列三時，漢譯只有短暫向一切眾生的修習，不能替它填入三個時段。按同一個按鈕可以撤回該安排；安排不等於實際修習。</p><div id=\"pot-practice-pali\"><div class=\"controls\"><button type=\"button\" data-pot-practice=\"pali:0\" aria-pressed=\"false\">安排早晨短暫慈心</button><button type=\"button\" data-pot-practice=\"pali:1\" aria-pressed=\"false\">安排中午短暫慈心</button><button type=\"button\" data-pot-practice=\"pali:2\" aria-pressed=\"false\">安排傍晚短暫慈心</button></div></div><div id=\"pot-practice-han\" hidden><div class=\"controls\"><button type=\"button\" data-pot-practice=\"han:0\" aria-pressed=\"false\">安排短暫向一切眾生修慈</button></div></div><p id=\"pot-practice-result\" class=\"result\" role=\"status\"></p><h3>三、想像祝願的對象</h3><p>範圍變化只是現代比喻，不是古經所列的修習階梯。</p><div class=\"controls\"><button type=\"button\" id=\"pot-expand\">擴大祝願對象</button><button type=\"button\" id=\"pot-shrink\">縮回祝願範圍</button><button type=\"button\" id=\"pot-reset\">重新探索兩個傳本</button></div><p class=\"result\" id=\"pot-kind-result\" role=\"status\"></p></div>";
 const potGame=potBase.replace("<!-- METTA_LINKS -->",'<p class="small">目前傳本：<a id="pot-source" href="'+esc(mettaPresentation.editions[0].links[0].url)+'">'+esc(mettaPresentation.editions[0].links[0].locator)+'</a> · <a id="pot-training-source" href="'+esc(mettaPresentation.editions[0].links[1].url)+'">'+esc(mettaPresentation.editions[0].links[1].locator)+'</a></p>')+renderMettaReadings("pot-static-comparison","同一個譬喻，兩本的時間表不完全一樣");
 const potCompare=renderMettaReadings("pot-parallel-details","兩個原典的對讀｜不同數量、不同時間敘述");
 const robeGame='<p>這幅圖是現代虛構的贈禮流向示意：直接送給甲、送到團體收件處，或由甲代團體收件。試試第一與第三條路，衣物可以到同一雙手，受贈對象卻不同。切換路徑是重開一輪模型，不是撤銷現實中已送出的衣物。團體代收的查閱紀錄是本模型設計，不是古經規定的現代行政程序。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 150" width="100%" role="img" aria-label="新衣由贈禮者移至個人或共同用途位置"><rect x="22" y="88" width="113" height="45" rx="9" fill="#98723d" opacity=".6"/><rect x="186" y="88" width="113" height="45" rx="9" fill="#538775" opacity=".7"/><text id="robe-left-label" x="78" y="119" text-anchor="middle" fill="currentColor" font-size="12">甲（個人）</text><text x="242" y="119" text-anchor="middle" fill="currentColor" font-size="12">共同收件處</text><g id="robe-cloth"><path d="M136 21h48l10 37h-68Z" fill="#d9a85a" stroke="#805a32" stroke-width="2"/><path d="M143 28l-6 25m19-25l-3 25m16-25l3 25" stroke="#b77b37" stroke-width="2"/></g></svg><div class="controls"><button type="button" data-robe-dest="personal">指定個人</button><button type="button" data-robe-dest="common">團體收件處</button><button type="button" data-robe-dest="representative">由甲代團體收件</button></div><div id="robe-assignment" class="story-subbox" hidden><button type="button" id="robe-check-assignment">查看團體指派紀錄</button><p id="robe-assignment-text" role="status"></p></div><div class="controls"><button type="button" id="robe-send">交付新衣</button><button type="button" id="robe-reset">重新探索</button></div><p class="result" id="robe-state" role="status"></p><p id="robe-receipt" role="status"></p></div><div id="robe-receipt-static" class="story-subbox"><h4>同一個人收衣，不一定是送給這個人</h4><p>直接贈甲：甲收衣、甲受贈。團體收件處：團體為受贈對象。團體指定甲代收：甲收衣，但本案指定受贈對象仍是團體。尚未確認指派，模型暫不交付。這是現代虛構比較，不保證現實物品去向，也不把任何一般團體直接視為經中的僧眾。</p><p class="small"><a href="https://suttacentral.net/mn142/pli/ms#7.11">MN 142:7.11–16</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722a26">MA 180 T01.722a26–29</a></p></div>';
 const arrowViewList='<div id="arrow-views" class="story-subbox"><h3>鬘童子提出的十種見解</h3><p>巴利為白話列述；漢譯保留對應措辭，尤其末四項用「終／不終」，不強行視為逐字同義。這些是鬘童子的問題，不是經中宣布的十個答案。</p><ol>'+arrowEditionRows(arrowViews)+'</ol><p class="small"><a href="https://suttacentral.net/mn63/pli/ms#2.3">MN 63:2.3</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804a26">MA 221 T01.804a26–28</a></p></div>';
 const arrowCommonList='<div id="arrow-common" class="story-subbox"><h3>譬喻中被安排在求助前的問題</h3><p>以下五組為兩本共有的類別摘要，可先保留問題，不必把求助排到後面。</p><ul>'+arrowQuestions.map(x=>'<li><strong>'+esc(x[0])+'</strong><p class="small"><a href="'+esc(x[2])+'">'+esc(x[1])+'</a> · <a href="'+esc(x[4])+'">'+esc(x[3])+'</a></p></li>').join("")+'</ul></div>';
 const arrowTaught='<div class="story-subbox"><h3>經中明確教導的四項</h3><p>巴利白話與漢譯原有名目分開；漢譯四項同列於一行，連結相同是原典位置所致。</p><ol>'+arrowEditionRows(arrowTeaching)+'</ol><p class="small"><a href="https://suttacentral.net/mn63/pli/ms#9.1">MN 63:9.1–10.5</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805c02">MA 221 T01.805c02–07</a></p><p>四項是經文的修道教導，不是醫療處置步驟，也不是否定科學研究。</p></div>';
 const arrowCompare='<div class="story-subbox"><h3>十種見解逐項對讀</h3><p>巴利末四項明說如來死後，漢譯用終／不終；下列對照不把不同語詞強行當作逐字同義。</p><ol>'+arrowEditionRows(arrowViews)+'</ol><p class="small"><a href="https://suttacentral.net/mn63/pli/ms#2.3">MN 63:2.3</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0804a26">MA 221 T01.804a26–28</a></p></div><div class="story-subbox"><h3>毒箭追問的共同類別與各本差異</h3><ul>'+arrowQuestions.map(x=>'<li><strong>'+esc(x[0])+'</strong><p>'+esc(x[5])+'</p><p class="small"><a href="'+esc(x[2])+'">'+esc(x[1])+'</a> · <a href="'+esc(x[4])+'">'+esc(x[3])+'</a></p></li>').join("")+'</ul><p>以上五組是便於對讀的現代分類；各本原文的重複句式、順序及具體材料仍保留其自身差異。</p></div><div class="story-subbox"><h3>對話如何收束？</h3><p>巴利經文末記鬘童子歡喜，漢譯末記諸比丘聞說歡喜奉行。巴利逐對說明未記說與已說的理由；漢譯另說有見或無見並非是否從佛學習的充分條件，並列病苦。不能把這些版本差異拼成一份逐字相同的結尾。</p><p class="small"><a href="https://suttacentral.net/mn63/pli/ms#6.1">MN 63:6.1–10.7</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0805a25">MA 221 T01.805a25–c09</a></p></div>';
 const raftReading="<div id=\"raft-reading\" class=\"story-subbox\"><h3>兩本古經逐段閱讀</h3><p>以上是共同敘事的白話重述。問題、譬喻與結論可分別核對，不必接受任何人的轉述作為唯一依據。</p><ul><li><strong>錯解與善解教法</strong><p class=\"small\"><a href=\"https://suttacentral.net/mn22/pli/ms#10.1\">MN 22:10.1–25、11.1–25</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0764a12\">MA 200 T01.764a12–b18</a></p></li><li><strong>理解與請教</strong><p class=\"small\"><a href=\"https://suttacentral.net/mn22/pli/ms#12.1\">MN 22:12.1–2</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0764a10\">MA 200 T01.764a10–12</a></p></li><li><strong>渡水的困難與筏的用途</strong><p class=\"small\"><a href=\"https://suttacentral.net/mn22/pli/ms#13.5\">MN 22:13.5–12</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0764b21\">MA 200 T01.764b21–29</a></p></li><li><strong>渡越後的兩種做法與結論</strong><p class=\"small\"><a href=\"https://suttacentral.net/mn22/pli/ms#13.13\">MN 22:13.13–14.1</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0764b29\">MA 200 T01.764b29–c14</a></p></li></ul></div>";
 const raftCompare="<div id=\"raft-compare\" class=\"story-subbox\"><h3>蛇與筏的異文：共同因果，不強行合併細節</h3><p>蛇譬：MN 22:10.10–16、11.10–16 與 MA 200 T01.764a18–23、764b06–12 皆以錯解與善解取蛇方法的不同後果作比方；巴利錯抓部位另列尾部，漢譯只述腰中；善解者所用器具的措辭亦不同。兩本列舉的教法類別各九與十二。不能把不同器具、部位及類別列項合稱逐字共有。</p><p>筏譬：巴利明列兩岸危險與安穩的對照、手腳努力；漢譯描述水深、廣、急流以及旅人有事欲到對岸。兩本皆有感念筏的益處、扛筏是否適當的反問及放在岸邊或水中的做法，並以法尚應捨、何況非法收束。前端撤回過早放下工具的操作是教學改編，而非另一段古經情節。</p></div>";
 const robeReading='<div id="robe-reading" class="story-subbox"><h3>故事沒有停在那件衣服：佛陀接著談兩種施予</h3><p>古經白話對讀。巴利先談十四私施再談七施眾；漢譯先施眾再私施。兩本沒有記載瞿曇彌最後把這件衣服實際交給誰，不替故事補寫結局。</p><details class="story-more" open><summary>十四種私施：指定受施者</summary><p>以下按兩本前十項相應的列序解釋。「向」指朝向該果位的修學者，並非本展館可測量的程度。</p><ol>'+["如來（佛陀）","獨覺／緣一覺","阿羅漢","向阿羅漢果者","不還者（阿那含）","向不還果者","一來者（斯陀含）","向一來果者","初果者（須陀洹）","向初果者","離欲的外道修行者","巴利：具戒的凡夫；漢譯：精進人","巴利：戒行不善的凡夫；漢譯：不精進人","畜生"].map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol><p>兩本都從畜生向前述不同受者的果益，前四類有數量用語、從向初果者起述無量；漢譯在此說百倍、千倍、百千倍、億百千倍，巴利則用本身的數詞。這是宗教文本的果報敘述，不能拿來換算金額、評估真人修行或預測投資回報。</p><p class="small"><a href="https://suttacentral.net/mn142/pli/ms#5.1">MN 142:5.1–6.1</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b14">MA 180 T01.722b14–27</a></p></details><details class="story-more" open><summary>七種施眾：兩本的列項不能硬湊成一張表</summary><div class="research-grid-2"><article><h4>巴利正文逐列七項</h4><ol>'+["佛為首的二部僧團（比丘與比丘尼）","佛入滅後的二部僧團","比丘僧團","比丘尼僧團","由僧團指定若干比丘與比丘尼","由僧團指定若干比丘","由僧團指定若干比丘尼"].map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol><p><a href="https://suttacentral.net/mn142/pli/ms#7.1">MN 142:7.1–16</a></p></article><article><h4>漢譯實際段落順序</h4><ul><li>佛在世時，佛為首施佛及比丘眾（文中標第一）。</li><li>佛入滅後施二部眾、施比丘眾、施比丘尼眾。</li><li>到比丘僧園或比丘尼僧房請眾中若干人受施（段末標第五）。</li><li>另談未來不精進者而依眾施及當時具行者（段末標第七）。</li></ul><p>漢譯正文標出第一、第五及第七；第二至第四及第六沒有逐項明標，不自行補寫。</p><p><a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722a19">MA 180 T01.722a19–b13</a></p></article></div><p>兩本都談到依僧眾施予、即使未來有人行為不佳也仍談施眾果益。巴利另明說，不說私施比施眾有更大果益（8.4）；漢譯此段著重依眾而施及當時具行者，沒有同一句普遍比較。不能用此教說保證任一團體的誠信、財務或捐款用途。</p><p class="small"><a href="https://suttacentral.net/mn142/pli/ms#8.1">MN 142:8.1–4</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b01">MA 180 T01.722b01–13</a></p></details></div>';
 const robeConditionGame="<div class=\"story-subbox js-only\" id=\"robe-condition-workbench\"><h3>同一份贈禮，兩方面的條件</h3><p>這裡只操作古經明列的四種假設，不判定現代個人的宗教信仰或道德。巴利以持戒及善行／惡行為條件；漢譯還明列精進、善惡行及對布施果報的見解。兩本各自的條件不可縮成一項可實測的分數。</p><svg viewBox=\"0 0 320 88\" width=\"100%\" role=\"img\" aria-label=\"施者及受者條件各自顯示，完整判斷另以文字呈現\"><path d=\"M75 30H245\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"4 4\"/><circle id=\"robe-donor-dot\" cx=\"75\" cy=\"30\" r=\"17\" fill=\"#87959b\" opacity=\".25\"/><circle id=\"robe-recipient-dot\" cx=\"245\" cy=\"30\" r=\"17\" fill=\"#87959b\" opacity=\".25\"/><text x=\"75\" y=\"70\" fill=\"currentColor\" text-anchor=\"middle\" font-size=\"13\">施者</text><text x=\"245\" y=\"70\" fill=\"currentColor\" text-anchor=\"middle\" font-size=\"13\">受者</text></svg><label for=\"robe-donor-condition\">施者（送出的人）</label><select id=\"robe-donor-condition\" style=\"display:block;width:100%;max-width:100%;min-height:48px;font:inherit\"><option value=\"\">尚未設定</option><option value=\"y\">符合本經所述條件</option><option value=\"n\">不符合本經所述條件</option></select><label for=\"robe-recipient-condition\">受者（收下的人）</label><select id=\"robe-recipient-condition\" style=\"display:block;width:100%;max-width:100%;min-height:48px;font:inherit\"><option value=\"\">尚未設定</option><option value=\"y\">符合本經所述條件</option><option value=\"n\">不符合本經所述條件</option></select><div class=\"controls\"><button type=\"button\" id=\"robe-condition-clear\">撤回兩方面的設定</button></div><p id=\"robe-condition-result\" role=\"status\" class=\"result\"></p><p id=\"robe-condition-links\" class=\"small\" hidden>本項原典：<a id=\"robe-pali-condition\" href=\"https://suttacentral.net/mn142/pli/ms#9.1\">MN 142</a> · <a id=\"robe-han-condition\" href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b28\">MA 180</a></p><p class=\"small\">變更其中一方不會改動另一方，也不會重新送出衣物。這是經文條件的教學模型，不是功德計算或捐贈建議。</p></div><div id=\"robe-condition-static\" class=\"story-subbox\"><h3>不必操作也能讀懂四種情形</h3><p>漢譯先稱「四種布施，三淨施」：第三種兩方都不清淨，並非四種都清淨。<a href=\"https://suttacentral.net/mn142/pli/ms#9.1\">MN 142:9.1–6</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b28\">MA 180 T01.722b28–c02</a></p><article><h4>只由施者方面清淨</h4><p>施者符合本經所述條件，受者不符合。不能從施者的行為反推受者也符合。</p><p class=\"small\"><a href=\"https://suttacentral.net/mn142/pli/ms#10.1\">MN 142:10.1–3</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c03\">MA 180 T01.722c03–07</a></p></article><article><h4>只由受者方面清淨</h4><p>受者符合本經所述條件，施者不符合。受者的行為不能代替施者自己的條件。</p><p class=\"small\"><a href=\"https://suttacentral.net/mn142/pli/ms#11.1\">MN 142:11.1–3</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c07\">MA 180 T01.722c07–12</a></p></article><article><h4>兩方面均未清淨</h4><p>依經文設定，施者與受者都不符合條件。不能因有交付行為就宣稱雙方都符合。</p><p class=\"small\"><a href=\"https://suttacentral.net/mn142/pli/ms#12.1\">MN 142:12.1–3</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c12\">MA 180 T01.722c12–17</a></p></article><article><h4>由施者與受者兩方面清淨</h4><p>兩方均符合本經所述條件。這是經文中的第四種情形，不是實測功德、收據真偽或證悟程度。</p><p class=\"small\"><a href=\"https://suttacentral.net/mn142/pli/ms#13.1\">MN 142:13.1–4</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722c17\">MA 180 T01.722c17–21</a></p></article><p>「清淨」是兩本古經中的宗教倫理用語；不能據此推定他人的真實品行、證悟、財務透明度或捐款成果。</p></div>";
 const robeCompare="<div id=\"robe-parallel-details\" class=\"story-subbox\"><h3>贈衣、施眾、私施與四種布施：傳本對讀</h3><p>開頭：巴利大生主帶來親自紡織的一對新衣，三次請求佛陀憐憫收下；阿難也開口請佛陀收衣。漢譯說是親製新金縷黃色衣，三求三答俱在，但阿難僅述乳養恩惠，未明說請佛陀收衣。兩本都記佛陀勸施眾，漢譯明稱比丘眾。<a href=\"https://suttacentral.net/mn142/pli/ms#2.1\">MN 142:2–4</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0721c23\">MA 180 T01.721c23–722a19</a></p><details><summary>十四種私施：兩本實際列項</summary><p>兩本前十項的次序相應：如來、獨覺、阿羅漢、趣向阿羅漢果者、不還者、趣向不還果者、一來者、趣向一來果者、初果者、趣向初果者；第十一項為離欲的外道修行者。第十二、十三項巴利說具戒的凡夫及無戒的凡夫，漢譯稱精進人及不精進人；第十四項皆為畜生。巴利按末項至首項說明不同果益，漢譯也由畜生向前列述，但稱謂、數字及宗教語境不能視為一份統一功德價格表。<a href=\"https://suttacentral.net/mn142/pli/ms#5.1\">MN 142:5–6</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b14\">MA 180 T01.722b14–27</a></p></details><details><summary>七種施眾：不可用一本文字補成另一本文字</summary><p>巴利逐項列出：佛為首的二部僧團、佛入滅後的二部僧團、比丘僧團、比丘尼僧團、由僧團指定若干比丘及比丘尼、指定若干比丘、指定若干比丘尼。漢譯第一項為佛在世時佛為首施佛及比丘眾，接著記佛入滅後施二部眾、分施比丘或比丘尼眾、入各僧房請眾中若干人來受施，該段文末標第五施眾；其後敘及未來不精進的僧人及今具行者，文末標第七。現存漢譯正文未逐項明標第二至第四及第六；不能斷定缺項成因，也不可按巴利的七項序號補寫。</p><p>兩本皆談到未來受施者行為不佳而布施仍以眾為對象的情形。MN 142:8.4另明說不說私施比施眾有更大果益；MA 180 T01.722b01–13著重依眾而施及當時具行者，沒有相同普遍比較句。兩本均未記瞿曇彌最後將新衣交給誰。這不是任何實際團體的財務認證或免除查核的理由。<a href=\"https://suttacentral.net/mn142/pli/ms#7.1\">MN 142:7–8</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722a19\">MA 180 T01.722a19–b13</a></p></details><details><summary>四種布施與偈頌的界線</summary><p>巴利正文第9–13段以施受者的戒行及善惡法區別四種情形，偈頌另列財物取得方式、心的狀態與信業果。漢譯正文也明列精進、善惡法及對施果的見解；偈頌另有貧窮者從自己的份額歡喜布施。兩本末偈皆談離欲者向離欲者施財，不能把全部偈頌說成逐字相同或科學證實果報。<a href=\"https://suttacentral.net/mn142/pli/ms#9.1\">MN 142:9–14</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T01n0026_p0722b28\">MA 180 T01.722b28–723a06</a></p></details></div>";
 const first=frame("arrow-story","第一篇｜毒箭與未答問題",a,[["第一幕｜鬘童子的條件","傍晚，他來見佛陀：若能回答這些見解，我就繼續修學；若不知道，請直說不知道。以下是兩本經共同對話骨架的白話重述。","MN 63:2–3；MA 221 T01.804a23–b24"],["第二幕｜佛陀的兩個反問","我當初承諾過回答這些嗎？——沒有。你當初說過一定要得到這些答案才修學嗎？——也沒有。佛陀因此指出：不能把未曾約定的事當成學習的前提。","MN 63:4；MA 221 T01.804b24–c12"],["第三幕｜一直等答案的人","有人中了毒箭，親友找來醫者。他卻說：先不要處理，我要知道射手是誰、從哪裡來、外貌如何，以及各種器物細節。古經說他還沒知道答案就命終。這是古經譬喻的結局，不是醫療模擬。","MN 63:5.6–35；MA 221 T01.804c24–805a25"],["第四幕｜未答的與已教的","不論持哪種見解，生老死和憂苦仍要面對。佛陀沒有宣布十問的答案，而是指出苦、苦如何生起、苦的止息及通往止息的道路，並說明與覺悟及涅槃的關係。","MN 63:6–10；MA 221 T01.805a25–c08"]],arrowGame+arrowViewList+arrowCommonList+arrowTaught,"s-arrow","arrow-research")+frame("raft-story","第一篇｜蛇與筏的譬喻",r,[["阿梨吒的堅持","眾人勸止仍不肯捨見，佛陀指出他曲解有障礙之事及欲樂過患。","MN 22:2–9；MA 200 T01.763b02–764a09"],["兩個求蛇的人","一個人錯誤理解取蛇的方法，蛇反過來傷了他；另一個懂得方法，沒有遭到相同傷害。佛陀用這一對比指出：若只是為了與人爭論而學法，不理解文義，就可能徒受苦惱；若善解文義，不以爭辯為目的，才可能得到學法所求的利益。明白的應依其義受持，不明白的就問佛陀或有能力的同行修學者。這不是捕捉蛇的教學。","MN 22:10–12；MA 200 T01.764a10–b18"],["先紮筏，努力渡越","旅人遇到廣大的水域，沒有船，也沒有橋。他思考怎樣才能安全到達對岸，便收集草木紮成筏，依靠它渡越。巴利另明說此岸危險、彼岸安全及手腳努力；漢譯另明說水深、急流和他在對岸有事。","MN 22:13.5–12；MA 200 T01.764b21–29"],["已渡越，才談不執取","旅人記得筏幫助自己安然過水，想從此把它戴在頭上或扛在肩上。佛陀問比丘：這樣對待筏合適嗎？眾人回答不合適。若把筏留在岸邊或水中，再繼續前行呢？經文肯定後者。教法為渡越而說，不為執取，連法尚須放下，何況非法。這不是鼓勵在渡越前丟掉工具。","MN 22:13.13–14.1；MA 200 T01.764b29–c14"]],raftGame+raftReading,"s-raft","raft-research");
 const merit=frame("metta","第二篇｜三餐大鍋與慈心",m,mettaPresentation.scenes.map(s=>[s.title,s.body,"",s.refs]),potGame,"s-metta","metta-research")+frame("robe","第二篇｜養母手上的新衣",w,[["三次請求","大生主瞿曇彌帶著親手製作的新衣來見佛陀，請他顧念自己而收下。佛陀回答：送給僧眾，也是供養我及僧眾。她再次請求，佛陀再次如此回答；第三次仍是這樣。巴利說一對親自紡織的新衣，漢譯說新金縷黃色衣，並明稱比丘眾。","MN 142:2；MA 180 T01.721c23–722a04"],["阿難想起乳養之恩","阿難提起佛陀的母親過世後，是瞿曇彌乳養佛陀。巴利本由阿難繼續說出佛陀對她的教法助益，佛陀答「如是，阿難」，再說明這種恩惠不易報答；漢譯本則由佛陀親自承認養育之恩，並說明自己對她的助益。兩本共同記載她因此歸依、守戒，對苦、苦的生起、止息與道路不再疑惑。","MN 142:3–4；MA 180 T01.722a04–19"],["對個人和對眾的施予","巴利先十四私施後七施眾；漢譯先施眾後私施。兩本都記由眾中指定若干人受施，並非只看實際拿到衣物的是誰。後來僧人行為不好不等於施眾的語義變成私人供養。","MN 142:5–8；MA 180 T01.722a19–b27"],["四種情形，不是四種都清淨","佛陀再說明：施者與受者兩方面的行為條件應分開看。兩本都列只因施者清淨、只因受者清淨、兩者皆非、兩者皆是；漢譯稱四種布施、三淨施。其後偈頌各有自己的表述。","MN 142:9–14；MA 180 T01.722b27–723a06"]],robeGame+robeReading+robeConditionGame,"s-robe","robe-research");
 const research=everydayClaims.map((c,i)=>{const ids=["arrow-research","raft-research","metta-research","robe-research"],pages=["index","index","merit","merit"],anchors=["arrow-story","raft-story","metta","robe"];return '<section id="'+ids[i]+'" class="research-sec wide"><div class="container"><h2>'+esc(c.statement)+'</h2><p><a class="button secondary" href="./'+pages[i]+'.html#'+anchors[i]+'">返回故事與操作</a></p>'+renderQualifiedClaim(c,everydayWitnesses)+(i===0?arrowCompare+arrowTaught:i===1?raftCompare:i===2?potCompare:i===3?robeCompare:'')+'</div></section>'}).join("");
 return {first,merit,research,script:"("+installEverydayStories.toString()+")("+JSON.stringify(arrowQuestions.map(x=>x.slice(0,5)))+","+JSON.stringify(robeConditionRows)+","+JSON.stringify(mettaPresentation.editions)+");\n"};
}


const continuationClaims=[r9Claim("C00-007-R9-01"),r9Claim("C00-008-R9-01"),r9Claim("C00-009-R9-01")];
const continuationWitnesses=[r9Evidence("E00-MN27"),r9Evidence("E00-MA146"),r9Evidence("E00-AN3.57"),r9Evidence("E00-SA95"),r9Evidence("E00-AN10.177"),r9Evidence("E00-SA1041")];
continuationClaims.push(...[r9Claim("C00-010-R9-01"),r9Claim("C00-011-R9-01"),r9Claim("C00-012-R9-01")]);
continuationWitnesses.push(...[r9Evidence("E00-UD6.4"),r9Evidence("E00-DA30"),r9Evidence("E00-AN3.100"),r9Evidence("E00-MA11"),r9Evidence("E00-SN3.24"),r9Evidence("E00-SA1145")]);

continuationClaims.push(...[r9Claim("C00-013-R9-01"),r9Claim("C00-014-R9-01")]);
continuationWitnesses.push(...[r9Evidence("E00-MN136"),r9Evidence("E00-MA171"),r9Evidence("E00-MN135"),r9Evidence("E00-MA170")]);

continuationClaims.push(r9Claim("C00-015-R9-01"));
continuationWitnesses.push(...[r9Evidence("E00-MN86"),r9Evidence("E00-SA1077")]);

const trackClaim=r9Claim("C00-007-R9-01"),trackWitnesses=trackClaim.witnessIds.map(r9Evidence);
const [trackPali,trackHan]=projectPairedEdition(trackClaim,trackWitnesses,4,true);
const trackRoutes={pali:trackPali,han:trackHan};
const trackNarrative=projectEverydayPair(trackClaim,trackWitnesses);
function installTrackComparison(routes,tracks){
 const q=s=>tracks.querySelector(s);let mode="pali";const state={pali:{step:0,note:null},han:{step:0,note:null}};
 function paint(){
  const current=state[mode],step=current.step,row=routes[mode][step-1],seen=routes[mode].slice(0,step);
  q("#track-mark").setAttribute("transform","translate("+(step*64)+" 0)");
  q("#track-sighting").setAttribute("opacity",step===4?"1":"0");
  q("#track-count").textContent=(mode==="pali"?"巴利本":"漢譯本")+"｜"+(step===0?"尚未觀察；沒有結論。":row.label+"。"+row.alt);
  q("#track-next").disabled=step===4;q("#track-back").disabled=step===0;
  q("#track-evidence-link").href=row?row.url:routes[mode][0].url;
  q("#track-evidence-link").textContent=row?row.loc:"從這一版本的第一個足跡讀起";
  q("#track-log").innerHTML=seen.map(x=>'<li>'+x.label+'。<a href="'+x.url+'">'+x.loc+'</a></li>').join("");
  q("#track-result").textContent=current.note===null?"尚未留下判斷。":current.note===4?(step===4?"故事中親見對象；不是現實證悟認證。":"先前到過最後一幕；目前已退回，應依當前線索重新判斷。"):(step===4?"先前尚未親見；現在才親見對象，可重新記下判斷。":"尚未親見；先保留判斷。");
  for(const el of tracks.querySelectorAll("[data-track-trace]"))el.setAttribute("opacity",row&&row.trace===el.dataset.trackTrace?"1":"0");
  for(const b of tracks.querySelectorAll("[data-track-version]"))b.setAttribute("aria-pressed",String(b.dataset.trackVersion===mode));
 }
 q("#track-next").addEventListener("click",()=>{if(state[mode].step<4)state[mode].step++;paint()});
 q("#track-back").addEventListener("click",()=>{if(state[mode].step>0)state[mode].step--;paint()});
 q("#track-declare").addEventListener("click",()=>{state[mode].note=state[mode].step;paint()});
 for(const b of tracks.querySelectorAll("[data-track-version]"))b.addEventListener("click",()=>{mode=b.dataset.trackVersion;paint()});
 q("#track-reset").addEventListener("click",()=>{state[mode]={step:0,note:null};paint()});
 paint();
}
// The original-text labels are admitted at the claim-specific source record, not a second client dataset.
const elephantClaim=r9Claim("C00-010-R9-01");
const elephantWitnesses=elephantClaim.witnessIds.map(r9Evidence);
function projectElephantRows(claim,records){
 publicWitnessRecords(claim,records);
 const byId=uniqueMap(records,"elephant witnesses");
 const editions=[["pali","E00-UD6.4",["head","ear","tusk","trunk","body","leg","thigh","tail","tailtip"]],["han","E00-DA30",["trunk","tusk","ear","head","back","belly","hanThigh","shoulder","track","tail"]]];
 return Object.fromEntries(editions.map(([edition,id,keys])=>{
  const w=byId.get(id),reading=w?.elephantReading,registered=r9Evidence(id);
  need(reading&&JSON.stringify(reading)===JSON.stringify(registered.elephantReading),"R9_ELEPHANT_READING_MISMATCH "+id);
  need(/^[0-9a-f]{40}$/.test(reading.sourceBlob)&&w.version.includes(reading.sourceBlob),"R9_ELEPHANT_READING_BLOB "+id);
  need(Array.isArray(reading.segments)&&JSON.stringify(reading.segments.map(r=>r.key))===JSON.stringify(keys)&&reading.segments.every(r=>nonblank(r.label)&&nonblank(r.desc)&&nonblank(r.loc)),"R9_ELEPHANT_READING_COVERAGE "+id);
  return [edition,reading.segments.map(r=>{
   let url;
   if(edition==="pali"){
    const m=r.loc.match(/^Ud 6\.4:((?:2[1-9])\.2)$/);need(m,"R9_ELEPHANT_PALI_LOCATOR "+r.loc);url=w.url+"#"+m[1];
   }else{
    const m=r.loc.match(/^T01\.128c(2[3-8])(?:–2[4-8])?$/);need(m&&w.url.startsWith("https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c"),"R9_ELEPHANT_HAN_LOCATOR "+r.loc);url=w.url.replace(/0128c\d{2}$/,"0128c"+m[1]);
   }
   return {key:r.key,label:r.label,desc:r.desc,loc:r.loc,url};
  })];
 }));
}
const elephantRows=projectElephantRows(elephantClaim,elephantWitnesses);
function elephantReadingLists(prefix){
 return '<div class="story-subgrid">'+Object.entries(elephantRows).map(([v,rows])=>'<div class="story-subbox"><h4>'+({pali:"巴利 Ud 6.4",han:"漢譯《長阿含》第30經"})[v]+'</h4><ol id="'+prefix+v+'">'+rows.map(r=>'<li>'+esc(r.label)+'：'+esc(r.desc)+' <a href="'+esc(r.url)+'">'+esc(r.loc)+'</a></li>').join("")+'</ol></div>').join("")+'</div>';
}
function elephantNarrativeLimits(){
 return '<div class="story-subbox"><h4>誰讓人摸象？誰作出整體判斷？</h4><p>巴利本中，國王命使者逐一展示象的不同部位；漢譯鏡面王命侍者牽象來，對眾人說這是象。兩本都是各人根據所摸的局部回答整體模樣，最後爭鬥，國王歡喜。漢譯另記國王作偈，以象本為一體、不同局部引起爭論收束；巴利由佛陀以只見一端的偈收束。這些細節不是一份合併原文。</p><p class="small"><a href="https://suttacentral.net/ud6.4/pli/ms#17.1">Ud 6.4:17–20</a> · <a href="https://suttacentral.net/ud6.4/pli/ms#30.1">Ud 6.4:30–33</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c11">DA 30 T01.128c11–22</a> · <a href="https://cbetaonline.dila.edu.tw/zh/T01n0001_p0128c29">DA 30 T01.128c29–129a04</a></p></div>';
}
const elephantViews={"head":"125 28 330 217","ear":"255 43 360 236","trunk":"25 280 465 305","tusk":"15 218 345 230","body":"425 95 400 263","leg":"220 385 335 220","thigh":"590 260 285 245","tail":"570 193 390 256","tailtip":"810 345 150 130","back":"420 30 450 220","belly":"475 245 345 230","hanThigh":"590 260 285 245","shoulder":"275 220 320 260","track":null};
function installContinuation(routes,installTracks,eleRows,eleViews){
 const tracks=document.getElementById("footprints");if(tracks)installTracks(routes,tracks);
 const give=document.getElementById("monopoly");
 if(give){
  const q=s=>give.querySelector(s);let blocked=false,target="a",sent="",notice="";const receipts=new Map();
  const label=k=>k==="a"?"甲":"乙",key=(k,b)=>k+"-"+(b?"closed":"open");
  function paint(){
   q("#give-gate").setAttribute("opacity",blocked?"1":"0");
   q("#give-parcel").setAttribute("transform",sent==="a"?"translate(-96 65)":sent==="b"?"translate(96 65)":"translate(0 0)");
   q("#give-send").disabled=Boolean(sent);
   q("#give-result").textContent=(notice?notice+" ":"")+(sent?"一份物資已交付給"+label(sent)+"。":blocked&&target==="b"?"乙的通道被阻擋，物資仍在手上。":"物資尚未交付。");
   q("#give-block").setAttribute("aria-pressed",String(blocked));
   for(const b of give.querySelectorAll("[data-give-target]"))b.setAttribute("aria-pressed",String(b.dataset.giveTarget===target));
   for(const k of ["a","b"])for(const closed of [false,true])q("#give-record-"+key(k,closed)).textContent=receipts.get(key(k,closed))||"尚未嘗試";
  }
  for(const b of give.querySelectorAll("[data-give-target]"))b.addEventListener("click",()=>{if(target!==b.dataset.giveTarget){notice=sent?"切換對象，開始新的比較情境；先前紀錄仍保留。":"";target=b.dataset.giveTarget;sent=""}paint()});
  q("#give-block").addEventListener("click",()=>{notice=sent?"切換障礙，開始新的比較情境；先前紀錄仍保留。":"";blocked=!blocked;sent="";paint()});
  q("#give-send").addEventListener("click",()=>{if(sent)return;notice="";if(blocked&&target==="b"){receipts.set(key(target,blocked),"嘗試交付，未送達")}else{sent=target;receipts.set(key(target,blocked),"已模擬送達")}paint()});
  q("#give-reset").addEventListener("click",()=>{blocked=false;target="a";sent="";notice="";receipts.clear();paint()});paint();
 }
 const dead=document.getElementById("ancestors");
 if(dead){
  const q=s=>dead.querySelector(s);let mode="pali",choice="unknown",target="a",received="",available={a:true,b:true},deliveryMessage="物資仍在桌上，尚未取得任何收件紀錄。";
  const labels={a:"社區共餐站",b:"食物分享站"};
  function paint(){
   const result={unknown:"現實中去處與受益未知，不作保證。",match:mode==="pali"?"巴利：假設在所述餓鬼境界，經文說可受益。":"漢譯：假設在入處餓鬼，經文說可受益。",other:mode==="pali"?"巴利：其他符合親族可能受益。":"漢譯：其他符合親族知識可能受益。",none:mode==="pali"?"巴利稱長時間無符合親族不可能；仍說施者不無果。":"漢譯明作無其他符合者的假設，施者自得福。",heaven:mode==="pali"?"巴利6.4：固定MS校本前半稱不適合，後半缺否定詞；BJT轉錄有否定詞。保留異文，不作確定判斷。":"漢譯：相應段未明列天界；不能用巴利異文補出漢譯結論。"};
   for(const b of dead.querySelectorAll("[data-dead-version]"))b.setAttribute("aria-pressed",String(b.dataset.deadVersion===mode));
   for(const b of dead.querySelectorAll("[data-dead-case]"))b.setAttribute("aria-pressed",String(b.dataset.deadCase===choice));
   for(const g of dead.querySelectorAll("[data-dead-branch]"))g.setAttribute("opacity",g.dataset.deadBranch===choice?"1":".18");
   q("#dead-result").textContent=result[choice];
  }
  function delivery(){
   for(const b of dead.querySelectorAll("[data-dead-dest]")){b.setAttribute("aria-pressed",String(b.dataset.deadDest===target));b.disabled=Boolean(received)}
   for(const k of ["a","b"]){q("#dead-site-"+k).textContent=labels[k]+"："+(available[k]?"可收件":"暫停收件");q("#dead-svg-"+k).textContent=available[k]?"可收件":"暫停";}
   q("#dead-crate").setAttribute("transform",received==="a"?"translate(-86 62)":received==="b"?"translate(86 62)":"translate(0 0)");
   q("#dead-dispatch").disabled=Boolean(received);q("#dead-availability").disabled=Boolean(received);
   q("#dead-delivery-result").textContent=deliveryMessage;
   q("#dead-receipt").textContent=received?"模擬收件紀錄：一箱食物已由"+labels[received]+"接收。這只表示虛構場景中的實物交付，並不證明亡者受益。":"模擬收件紀錄：無。";
  }
  for(const b of dead.querySelectorAll("[data-dead-version]"))b.addEventListener("click",()=>{mode=b.dataset.deadVersion;paint()});
  for(const b of dead.querySelectorAll("[data-dead-case]"))b.addEventListener("click",()=>{choice=b.dataset.deadCase;paint()});
  q("#dead-reset").addEventListener("click",()=>{choice="unknown";mode="pali";paint()});
  for(const b of dead.querySelectorAll("[data-dead-dest]"))b.addEventListener("click",()=>{if(received)return;target=b.dataset.deadDest;deliveryMessage="準備送往"+labels[target]+"，尚未送達。";delivery()});
  q("#dead-availability").addEventListener("click",()=>{if(received)return;available[target]=!available[target];deliveryMessage=labels[target]+(available[target]?"已恢復收件。":"目前暫停收件，物資未移動。");delivery()});
  q("#dead-dispatch").addEventListener("click",()=>{if(received)return;if(!available[target]){deliveryMessage="該據點目前不收件，交付未完成。可以改選另一據點或待其恢復。";delivery();return}received=target;deliveryMessage="模擬交付完成。只能確認這個虛構據點收到食物，不能確認亡者的去處或受益。";delivery()});
  q("#dead-delivery-reset").addEventListener("click",()=>{target="a";received="";available={a:true,b:true};deliveryMessage="物資仍在桌上，尚未取得任何收件紀錄。";delivery()});
  paint();delivery();
 }
 const elephant=document.getElementById("elephant");
 if(elephant){
  const q=s=>elephant.querySelector(s), names={pali:"巴利本",han:"漢譯本"};
  const seen={pali:new Set(),han:new Set()};
  let mode="pali",part="",full=false;
  const other=()=>mode==="pali"?"han":"pali";
  const find=(version,key)=>eleRows[version].find(r=>r.key===key);
  function notes(version,list){list.replaceChildren();for(const key of seen[version]){const r=find(version,key),li=document.createElement("li");li.textContent=r.label+"："+r.desc+"（"+r.loc+"）";list.append(li)}}
  function paint(){
   const current=find(mode,part),view=current&&!full?eleViews[part]:null;
   q("#r9-ele-art").setAttribute("viewBox",view||"0 0 960 630");
   q("#r9-ele-art").setAttribute("aria-label",view?"大象插畫局部示意："+current.label:current&&!full?"完整大象插畫；原文的跡未單獨繪製":"完整的大象插畫");
   for(const b of elephant.querySelectorAll("[data-ele-part]")){const key=b.dataset.elePart,r=find(mode,key);b.hidden=!r;b.style.display=r?"":"none";b.disabled=!r;if(r){b.setAttribute("aria-pressed",String(!full&&key===part));b.textContent=r.label+(seen[mode].has(key)?"（已記錄）":"")}else b.setAttribute("aria-pressed","false")}
   for(const b of elephant.querySelectorAll("[data-ele-version]"))b.setAttribute("aria-pressed",String(mode===b.dataset.eleVersion));
   q("#ele-window").textContent=full?"目前回到全貌。":current?"目前記錄："+current.label+"；"+current.desc+"（"+current.loc+"）"+(!view?"。原文的跡未在此插畫單獨畫出，不以足代跡。":"。取景只是現代示意，不是古經的解剖圖。"):"選擇部位，將視窗縮到局部。";
   q("#ele-active-heading").textContent=names[mode]+"局部記錄（"+seen[mode].size+"／"+eleRows[mode].length+"）";
   q("#ele-other-heading").textContent=names[other()]+"已保留的記錄（"+seen[other()].size+"／"+eleRows[other()].length+"）";
   notes(mode,q("#ele-notes"));notes(other(),q("#ele-other-notes"));
   q("#ele-other-empty").hidden=seen[other()].size>0;
   q("#ele-compare").disabled=seen[mode].size<2;
  }
  function clear(){part="";seen.pali.clear();seen.han.clear();full=false;q("#ele-result").textContent="尚未提出整體判斷。";paint()}
  for(const b of elephant.querySelectorAll("[data-ele-part]"))b.addEventListener("click",()=>{const key=b.dataset.elePart;if(!find(mode,key))return;part=key;seen[mode].add(part);full=false;const paired=find(other(),key);q("#ele-result").textContent=paired&&seen[other()].has(key)?"兩個傳本的這項記錄都已保留，請比較各自的比喻與來源，不把它們合成同一清單。":"局部記錄已更新，尚不能當全體。";paint()});
  for(const b of elephant.querySelectorAll("[data-ele-version]"))b.addEventListener("click",()=>{mode=b.dataset.eleVersion;part="";full=false;q("#ele-result").textContent="已切換傳本；兩本觀察記錄各自保留，不把其他版本的部位算入本版。";paint()});
  q("#ele-declare").addEventListener("click",()=>{q("#ele-result").textContent=full?"已看回全貌，但圖解不證明所有其他主張。":"目前沒有完整的整體確認；請保留判斷。"});
  q("#ele-compare").addEventListener("click",()=>{if(seen[mode].size>=2){full=true;paint();q("#ele-result").textContent="兩份以上描述各有局部依據；回到全貌才能比較它們的範圍。版本異文仍各自保留。"}});
  q("#ele-full").addEventListener("click",()=>{full=true;paint();q("#ele-result").textContent="已回到全貌，可再查看任一局部。"});
  q("#ele-reset").addEventListener("click",clear);clear();
 }
 const salt=document.getElementById("salt");
 if(salt){
  const q=s=>salt.querySelector(s);let water=1000,added=false;
  function paint(){
   const h=water*13/100;
   q("#salt-large-water").setAttribute("height",String(h));q("#salt-large-water").setAttribute("y",String(165-h));
   q("#salt-small-water").setAttribute("fill",added?"#6d9caf":"#bedde2");
   q("#salt-large-water").setAttribute("fill",added?"#6d9caf":"#bedde2");
   q("#salt-large-water").setAttribute("fill-opacity",added?String(.22+.78*(100/water)):"1");
   q("#salt-grains").setAttribute("opacity",added?"0":"1");
   q("#salt-volume").textContent=water+" mL";
   q("#salt-volume-input").value=String(water);
   q("#salt-add").disabled=added;
   q("#salt-result").textContent=added?"相同的 1 g 鹽：100 mL 約 10 g/L；"+water+" mL 約 "+Number((1000/water).toFixed(2))+" g/L。這是理想化濃度，不是業力。":"兩邊各準備 1 g 鹽，尚未投入。";
  }
  q("#salt-volume-input").addEventListener("input",()=>{water=Number(q("#salt-volume-input").value);paint()});
  q("#salt-add").addEventListener("click",()=>{added=true;paint()});
  q("#salt-reset").addEventListener("click",()=>{water=1000;added=false;paint()});paint();
 }
 const king=document.getElementById("king");
 if(king){
  const q=s=>king.querySelector(s);let role="a",trained={a:false,b:true},gift="clinic",sent=false,delivery=false;
  const names={a:"甲志工",b:"乙志工"};
  function paint(){
   for(const b of king.querySelectorAll("[data-king-role]"))b.setAttribute("aria-pressed",String(b.dataset.kingRole===role));
   for(const b of king.querySelectorAll("[data-king-gift]"))b.setAttribute("aria-pressed",String(b.dataset.kingGift===gift));
   q("#king-crate").setAttribute("transform",sent?(gift==="clinic"?"translate(-89 66)":"translate(89 66)"):"translate(0 0)");
   q("#king-training-a").textContent=trained.a?"已學搬運流程":"尚未學流程";
   q("#king-training-b").textContent=trained.b?"已學搬運流程":"尚未學流程";
   q("#king-delivery-crate").setAttribute("transform",delivery?"translate(112 0)":"translate(0 0)");
   q("#king-give").disabled=sent;q("#king-deliver").disabled=delivery;q("#king-train").disabled=trained[role];
   q("#king-gift-result").textContent=sent?"物資已交到"+(gift==="clinic"?"診所":"讀書會")+"。這是用途選擇，不是功德排名。":"先選擇自己想支持的用途，再交付。";
  }
  for(const b of king.querySelectorAll("[data-king-role]"))b.addEventListener("click",()=>{if(role===b.dataset.kingRole)return;role=b.dataset.kingRole;delivery=false;q("#king-delivery-result").textContent="已改派"+names[role]+"，等待操作。";paint()});
  for(const b of king.querySelectorAll("[data-king-gift]"))b.addEventListener("click",()=>{if(gift===b.dataset.kingGift)return;gift=b.dataset.kingGift;sent=false;paint()});
  q("#king-give").addEventListener("click",()=>{sent=true;paint()});
  q("#king-train").addEventListener("click",()=>{trained[role]=true;delivery=false;q("#king-delivery-result").textContent=names[role]+"已學會虛構的搬運流程；可再次交付。";paint()});
  q("#king-deliver").addEventListener("click",()=>{delivery=trained[role];q("#king-delivery-result").textContent=delivery?names[role]+"完成此處的流程，物資移至另一端。":names[role]+"尚未學會此流程，物資留在原處。可先學習或改派。";paint()});
  q("#king-reset").addEventListener("click",()=>{role="a";trained={a:false,b:true};gift="clinic";sent=false;delivery=false;q("#king-delivery-result").textContent="尚未搬運物資。";paint()});paint();
 }

 const kamma=document.getElementById("four");
 if(kamma&&kamma.querySelector("#kamma-record")){
  const q=s=>kamma.querySelector(s),cases={a:["甲","依流程送餐、準時","路線順暢"],b:["乙","依流程送餐、遲到","道路臨時封閉"],c:["丙","未依流程送餐、準時","距離很短"],d:["丁","未依流程送餐、遲到","地址資訊不完整"]};let chosen="",draft="",recorded=new Set();
  function paint(){
   for(const b of kamma.querySelectorAll("[data-kamma-case]")){b.setAttribute("aria-pressed",String(chosen===b.dataset.kammaCase));b.textContent=cases[b.dataset.kammaCase][0]+(recorded.has(b.dataset.kammaCase)?"（已記錄）":"")}
   for(const b of kamma.querySelectorAll("[data-kamma-draft]"))b.setAttribute("aria-pressed",String(draft===b.dataset.kammaDraft));
   q("#kamma-observation").textContent=chosen?cases[chosen][0]+"："+cases[chosen][1]+"；背景："+cases[chosen][2]:"選一份虛構送餐紀錄，查看行動、結果與背景。";
   q("#kamma-record").disabled=!chosen||recorded.has(chosen);q("#kamma-remove").disabled=!recorded.has(chosen);
   q("#kamma-notes").replaceChildren();
   const against=draft==="all-on"?"b":draft==="all-late"?"c":"",compatible=draft==="all-on"?"a":draft==="all-late"?"d":"";
   let counts={fits:0,counters:0,other:0};
   for(const id of recorded){const li=document.createElement("li");let kind=!draft?"尚未比對":id===against?"反例":id===compatible?"符合一例":"不屬於此假設對象";li.textContent=cases[id].join("｜")+"｜"+kind;q("#kamma-notes").append(li);if(draft)counts[id===against?"counters":id===compatible?"fits":"other"]++}
   q("#kamma-result").textContent=!draft?"尚未提出假設。":(recorded.has(against)?"發現反例："+cases[against][1]+"。撤回全稱斷言，調查條件。":"目前記錄尚未呈現這個假設的反例，不代表已證明。")+" 目前板上：符合 "+counts.fits+" 筆、反例 "+counts.counters+" 筆、不屬於此假設對象 "+counts.other+" 筆。移除紀錄不會讓已發生的事件消失。";
  }
  for(const b of kamma.querySelectorAll("[data-kamma-case]"))b.addEventListener("click",()=>{chosen=b.dataset.kammaCase;paint()});
  for(const b of kamma.querySelectorAll("[data-kamma-draft]"))b.addEventListener("click",()=>{draft=b.dataset.kammaDraft;paint()});
  q("#kamma-record").addEventListener("click",()=>{if(chosen)recorded.add(chosen);paint()});
  q("#kamma-remove").addEventListener("click",()=>{recorded.delete(chosen);paint()});
  q("#kamma-reset").addEventListener("click",()=>{chosen="";draft="";recorded.clear();paint()});paint();
 }
 const life=document.getElementById("seven");
 if(life){
  const q=s=>life.querySelector(s),advice={visitor:"使用助行器的來客：入口和室內通道都要暢通；只把箱子挪到門口，我仍進不來。",manager:"場地管理員：右側是指定收納區，門口是通行路線，不是臨時置物處。"};let asked=new Set(),position="path",stage=0,trial="尚未試走；標記在入口外。";
  function paint(){
   q("#life-box").setAttribute("transform",position==="storage"?"translate(114 0)":position==="door"?"translate(-14 45)":"translate(0 0)");
   q("#life-marker").setAttribute("transform",stage===2?"translate(0 -124)":stage===1?"translate(0 -50)":"translate(0 0)");
   q("#life-door-status").textContent=position==="door"?"入口有障礙":"入口無障礙";
   q("#life-path-status").textContent=position==="path"?"室內有障礙":"室內無障礙";
   for(const b of life.querySelectorAll("[data-life-ask]"))b.setAttribute("aria-pressed",String(asked.has(b.dataset.lifeAsk)));
   q("#life-advice").replaceChildren();for(const k of asked){const li=document.createElement("li");li.textContent=advice[k];q("#life-advice").append(li)}
   q("#life-move").disabled=position==="storage";q("#life-door").disabled=position==="door";q("#life-return").disabled=position==="path";q("#life-test").disabled=stage===2;
   q("#life-result").textContent=position==="storage"?"箱子移至收納區，示意入口及室內通道恢復暢通。可試走確認。":position==="door"?"室內通道看起來清空，但箱子擋在入口。問題只是換了位置。":"箱子仍占據示意室內通道。";
   q("#life-trial-result").textContent=trial;
  }
  function move(next){if(position===next)return;position=next;stage=0;trial="位置改變，試走標記回到入口外；請依新條件重新試走。";paint()}
  for(const b of life.querySelectorAll("[data-life-ask]"))b.addEventListener("click",()=>{asked.add(b.dataset.lifeAsk);paint()});
  q("#life-move").addEventListener("click",()=>move("storage"));
  q("#life-door").addEventListener("click",()=>move("door"));
  q("#life-return").addEventListener("click",()=>move("path"));
  q("#life-test").addEventListener("click",()=>{if(stage===2)return;if(stage===0){if(position==="door")trial="試走停在入口外：箱子擋住門口。";else{stage=1;trial="已通過入口，抵達室內通道起點；尚未確認整條路線。"}}else if(position==="path")trial="試走停在室內：箱子仍擋住通道。";else{stage=2;trial="已通過入口與室內通道，標記到達目的地。這是虛構幾何場景的結果。"}paint()});
  q("#life-trial-reset").addEventListener("click",()=>{stage=0;trial="試走標記回到入口外；保留箱子位置及已取得意見。";paint()});
  q("#life-reset").addEventListener("click",()=>{asked.clear();position="path";stage=0;trial="尚未試走；標記在入口外。";paint()});paint();
 }

 const ang=document.getElementById("angulimala");
 if(ang&&ang.querySelector("#ang-forward")){
  const q=s=>ang.querySelector(s),all=s=>[...ang.querySelectorAll(s)],names={a:"甲",b:"乙",c:"丙"};
  let target="a",stopped=false,sent=new Set(["a"]),corrected=new Set();
  function paint(){
   for(const b of all("[data-ang-target]"))b.setAttribute("aria-pressed",String(b.dataset.angTarget===target));
   for(const b of all("[data-ang-line]"))b.setAttribute("opacity",sent.has(b.dataset.angLine)?"1":".16");
   for(const b of all("[data-ang-label]"))b.textContent=corrected.has(b.dataset.angLabel)?"收到更正":sent.has(b.dataset.angLabel)?"已收到":"未收到";
   for(const b of all("[data-ang-fix]"))b.setAttribute("opacity",corrected.has(b.dataset.angFix)?"1":"0");
   q("#ang-gate").setAttribute("opacity",stopped?"1":"0");
   q("#ang-forward").disabled=stopped||sent.has(target);
   q("#ang-stop").disabled=stopped;
   q("#ang-correct").disabled=!stopped||!sent.has(target)||corrected.has(target);
   q("#ang-result").textContent=(stopped?"已停止新增轉送。":"尚未停止轉送。")+" 已收到原訊息："+sent.size+" 人；已收到更正："+corrected.size+" 人。更正不會刪除舊紀錄。";
   q("#ang-log").innerHTML=[...sent].map(k=>"<li>"+names[k]+"：已收到原訊息"+(corrected.has(k)?"；也已收到更正":"；尚未收到更正")+"</li>").join("");
  }
  for(const b of all("[data-ang-target]"))b.addEventListener("click",()=>{target=b.dataset.angTarget;paint()});
  q("#ang-forward").addEventListener("click",()=>{if(!stopped&&!sent.has(target))sent.add(target);paint()});
  q("#ang-stop").addEventListener("click",()=>{stopped=true;paint()});
  q("#ang-correct").addEventListener("click",()=>{if(stopped&&sent.has(target))corrected.add(target);paint()});
  q("#ang-reset").addEventListener("click",()=>{target="a";stopped=false;sent=new Set(["a"]);corrected=new Set();paint()});
  paint();
 }

}
const deadSourceDetail="<h3>逐段核對：兩本說了什麼？</h3><ul><li>地獄、畜生、人：兩本在這些例子中不把信施食說成由指定亡者受用。巴利另列天界，漢譯相應段另提一般餓鬼及入處餓鬼。 <a href=\"https://suttacentral.net/an10.177/pli/ms#3.1\">AN 10.177:3–7</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b13\">T02.272b13–18</a></li><li>天界段須保留異文：<a href=\"https://suttacentral.net/an10.177/pli/ms#6.4\">固定 MS 校本 AN 10.177:6.4</a>後半無 na；<a href=\"https://buddhadust.net/dhamma-vinaya/pali/an/10_tens/an10.177.pali.bd.htm\">Buddhadust 的數位 BJT 改編轉錄</a>相應段有 na。原刊、手稿尚未逐一核查；兩個轉錄屬同一巴利傳承。不能把此處當作已確定的巴漢共同結論。</li><li>其他符合者及施者果：巴利稱長時無其他符合親族不可能；漢譯明作沒有其他符合者的假設。 <a href=\"https://suttacentral.net/an10.177/pli/ms#8.1\">AN 10.177:8–9</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b18\">T02.272b18–28</a></li><li>後半談行為與布施各自的宗教性果報；巴利列象、馬、牛、狗，漢譯列象、牛、馬、驢、騾等。巴利列沙門及婆羅門，漢譯另及貧窮與乞士。結尾巴利有讚歎、歸依，漢譯記隨喜離去。 <a href=\"https://suttacentral.net/an10.177/pli/ms#10.1\">AN 10.177:10–19</a> · <a href=\"https://cbetaonline.dila.edu.tw/zh/T02n0099_p0272b29\">T02.272b29–c17</a></li></ul>";
function pairedLinks(r){return '<a href="'+esc(r.purl)+'">'+esc(r.pali)+'</a> · <a href="'+esc(r.hurl)+'">'+esc(r.han)+'</a>'}
function pairedStoryArticle(r,heading){return '<article class="story-subbox"><'+heading+'>'+esc(r.label)+'</'+heading+'><p>'+esc(r.body)+'</p><p class="small">'+pairedLinks(r)+'</p></article>'}
const lifeClaim=r9Claim("C00-014-R9-01"),lifeRows=projectEverydayPair(lifeClaim,lifeClaim.witnessIds.map(r9Evidence));
const lifeSourceDetail="<h3>兩本原典的七組具體說法</h3><p>這些是經文的宗教性來世果報敘事，不是現代健康、財富或人格的預測表。以下依巴利次序排列；漢譯第五、第六組互換。</p>"+'<p>'+esc(lifeRows[0].body)+pairedLinks(lifeRows[0])+'。</p>'+"<p>巴利逐組說若沒有生在所述善惡處而再生人間（no ce…sace）；漢譯各組說必至善惡處、來生人間。兩者不能合成一個精確時間表。</p>"+'<div class="story-subgrid">'+lifeRows.slice(1,-1).map(r=>pairedStoryArticle(r,"h4")).join("")+'</div><p>'+esc(lifeRows.at(-1).body)+pairedLinks(lifeRows.at(-1))+'。</p>';
const giftSpecs=Object.freeze({
 giving:{id:"C00-008-R9-01",ids:["E00-AN3.57","E00-SA95"],prefix:["AN 3.57:","SA 95 T02."],dialogueCount:4},
 king:{id:"C00-012-R9-01",ids:["E00-SN3.24","E00-SA1145"],prefix:["SN 3.24:","SA 1145 T02."],dialogueCount:5}
});
function projectGiftPresentation(name,claim,records){
 const spec=giftSpecs[name];
 need(spec&&claim.id===spec.id,"R9_GIFT_WRONG_CLAIM");
 publicWitnessRecords(claim,records);
 const m=r9Claim(claim.id).giftPresentation;
 const rows=(xs,n)=>Array.isArray(xs)&&xs.length===n&&xs.every(r=>Array.isArray(r)&&r.length===2&&r.every(nonblank));
 need(m&&rows(m.dialogue,spec.dialogueCount)&&m.readings.length===2&&m.readings.every((r,i)=>r.witnessId===spec.ids[i]&&nonblank(r.title)&&rows(r.items,5)),"R9_GIFT_PRESENTATION "+name);
 const editions=spec.ids.map((id,i)=>{
  const w=records.find(x=>x.id===id),p=w?.giftReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).giftReading),"R9_GIFT_WITNESS_READING "+id);
  assertPairedSourceBlob(w,p);
  const project=(items,n)=>{
   need(rows(items,n),"R9_GIFT_SEGMENTS "+id);
   return items.map(([loc,start])=>{
    const m=i===0?/^(\d+)(?:\.(\d+))?–\d+(?:\.\d+)?$/.exec(loc):/^(\d{2,3}[abc]\d{2})–(?:\d{2,3})?(?:[abc])?\d{2}$/.exec(loc);
    need(m&&start===(i===0?m[1]+"."+(m[2]||"1"):m[1].padStart(7,"0")),"R9_GIFT_LOCATOR "+id+" "+loc);
    const url=i===0?w.url+"#"+start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
    need(url.endsWith(i===0?"#"+start:"_p"+start),"R9_GIFT_URL "+id);
    return {label:spec.prefix[i]+loc,url};
   });
  };
  return {dialogue:project(p.dialogue,spec.dialogueCount),readings:project(p.readings,5)};
 });
 return {dialogue:m.dialogue.map(([title,body],i)=>({title,body,refs:editions.map(e=>e.dialogue[i])})),readings:m.readings.map((v,i)=>({title:v.title,items:v.items.map(([title,body],j)=>({title,body,ref:editions[i].readings[j]}))}))};
}
function giftPresentation(name){const c=r9Claim(giftSpecs[name].id);return projectGiftPresentation(name,c,c.witnessIds.map(r9Evidence))}
function checkGiftPresentations(){
 for(const name of Object.keys(giftSpecs)){
  const spec=giftSpecs[name],c=r9Claim(spec.id),w=c.witnessIds.map(r9Evidence);
  need(JSON.stringify(projectGiftPresentation(name,c,w))===JSON.stringify(projectGiftPresentation(name,c,[...w].reverse())),"R9_GIFT_WITNESS_ORDER "+name);
  for(const field of ["dialogue","readings"]){
   const bad=JSON.parse(JSON.stringify(c.giftPresentation));bad[field].pop();
   expectReject(()=>projectGiftPresentation(name,{...c,giftPresentation:bad},w),"R9_PUBLIC_CLAIM_MISMATCH");
  }
  expectReject(()=>projectGiftPresentation(name,c,[w[0]]),"SCOPE_WITNESS_MISSING");
  expectReject(()=>projectGiftPresentation(name,c,w.map((x,i)=>i?{...x,access:"CATALOG_ONLY"}:x)),"SCOPE_PRIMARY_NOT_READ");
  for(const i of [0,1]){
   const mutate=fn=>w.map((x,j)=>{if(j!==i)return x;const p=JSON.parse(JSON.stringify(x.giftReading));fn(p);return {...x,giftReading:p}});
   expectReject(()=>projectGiftPresentation(name,c,mutate(p=>{p.dialogue[0][1]=p.dialogue[1][1]})),"R9_GIFT_WITNESS_READING");
   expectReject(()=>projectGiftPresentation(name,c,mutate(p=>{p.readings.pop()})),"R9_GIFT_WITNESS_READING");
   expectReject(()=>projectGiftPresentation(name,c,mutate(p=>{p.sourceBlob="0".repeat(40)})),"R9_GIFT_WITNESS_READING");
  }
 }
}
function giftLink(r){return '<a href="'+esc(r.url)+'">'+esc(r.label)+'</a>'}
function renderGiftDialogue(name){return '<div id="'+name+'-story-detail" class="story-subgrid">'+giftPresentation(name).dialogue.map(({title,body,refs})=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small">'+refs.map(giftLink).join(" · ")+'</p></article>').join("")+'</div>'}
function renderGiftReadings(name,title,note){return '<div id="'+name+'-research-detail"><h3>'+title+'</h3><p class="note">'+note+'</p><div class="story-subgrid">'+giftPresentation(name).readings.map(v=>'<article class="story-subbox"><h4>'+esc(v.title)+'</h4><ol>'+v.items.map(({title,body,ref})=>'<li><strong>'+esc(title)+'</strong><p>'+esc(body)+' '+giftLink(ref)+'</p></li>').join("")+'</ol></article>').join("")+'</div></div>'}
function renderGivingDialogue(){return renderGiftDialogue("giving")}
function renderGivingReadings(){return renderGiftReadings("giving","兩本各自的白話段落導讀","以下分列兩本，不把巴利特有清單或漢譯的回應、結尾當成共有；不是現代功德報酬或受者資格測量。")}
function renderKingDialogue(){return renderGiftDialogue("king")}
function renderKingReadings(){return renderGiftReadings("king","兩本原典各自的故事次序","以下是各本白話導讀。省略段、地點、出身次序、物品及宗教結果不強行合併；不作軍事指南或功德數值。")}
function projectKammaPresentation(claim,records){
 publicWitnessRecords(claim,records);
 const ids=["E00-MN136","E00-MA171"],m=r9Claim(claim.id).kammaPresentation;
 const texts=(xs,n,len)=>Array.isArray(xs)&&xs.length===n&&xs.every(x=>Array.isArray(x)&&x.length===len&&x.every(nonblank));
 need(claim.id==="C00-013-R9-01"&&m&&texts(m.dialogue,5,2)&&texts(m.judgments,4,3)&&m.readings.length===2&&m.readings.every((r,i)=>r.id===ids[i]&&nonblank(r.title)&&texts(r.items,6,2)),"R9_KAMMA_PRESENTATION");
 const editions=ids.map((id,i)=>{
  const w=records.find(x=>x.id===id),p=w?.kammaReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).kammaReading),"R9_KAMMA_WITNESS_READING "+id);
  assertPairedSourceBlob(w,p);
  const project=(rows,n)=>{
   need(texts(rows,n,2),"R9_KAMMA_SEGMENTS "+id);
   return rows.map(([loc,start])=>{
    const starts=i===0?[...loc.matchAll(/(?:^|；)(\d+)(?:\.(\d+))?/g)].map(m=>m[1]+"."+(m[2]||"1")):[...loc.matchAll(/(?:^|；)(\d{3}[abc]\d{2})/g)].map(m=>"0"+m[1]);
    need(starts.includes(start),"R9_KAMMA_LOCATOR "+id+" "+loc);
    const url=i===0?w.url+"#"+start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
    need(url.endsWith(i===0?"#"+start:"_p"+start),"R9_KAMMA_URL "+id);
    return {label:(i===0?"MN 136:":"MA 171 T01.")+loc,url};
   });
  };
  return {dialogue:project(p.dialogue,5),judgments:project(p.judgments,4),readings:project(p.readings,6)};
 });
 return {dialogue:m.dialogue.map(([title,body],i)=>({title,body,refs:editions.map(e=>e.dialogue[i])})),judgments:m.judgments.map(([title,accepted,rejected],i)=>({title,accepted,rejected,refs:editions.map(e=>e.judgments[i])})),readings:m.readings.map((r,i)=>({title:r.title,items:r.items.map(([title,body],j)=>({title,body,ref:editions[i].readings[j]}))}))};
}
function kammaPresentation(){const c=r9Claim("C00-013-R9-01");return projectKammaPresentation(c,c.witnessIds.map(r9Evidence))}
function checkKammaPresentation(){
 const c=r9Claim("C00-013-R9-01"),w=c.witnessIds.map(r9Evidence),good=projectKammaPresentation(c,w);
 need(JSON.stringify(good)===JSON.stringify(projectKammaPresentation(c,[...w].reverse())),"R9_KAMMA_WITNESS_ORDER");
 for(const key of ["dialogue","judgments","readings"]){
  const p=JSON.parse(JSON.stringify(c.kammaPresentation));p[key].pop();
  expectReject(()=>projectKammaPresentation({...c,kammaPresentation:p},w),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 for(const i of [0,1]){
  const mutate=fn=>w.map((x,j)=>{if(j!==i)return x;const p=JSON.parse(JSON.stringify(x.kammaReading));fn(p);return {...x,kammaReading:p}});
  expectReject(()=>projectKammaPresentation(c,mutate(p=>{p.dialogue[0][1]=p.dialogue[1][1]})),"R9_KAMMA_WITNESS_READING");
  expectReject(()=>projectKammaPresentation(c,mutate(p=>{p.judgments[0][0]=p.judgments[1][0]})),"R9_KAMMA_WITNESS_READING");
  expectReject(()=>projectKammaPresentation(c,mutate(p=>{p.readings.pop()})),"R9_KAMMA_WITNESS_READING");
  expectReject(()=>projectKammaPresentation(c,mutate(p=>{p.sourceBlob="0".repeat(40)})),"R9_KAMMA_WITNESS_READING");
 }
}
function kammaLink(ref){return '<a href="'+esc(ref.url)+'">'+esc(ref.label)+'</a>'}
function renderKammaDialogue(){return '<div id="kamma-story-detail" class="story-subgrid">'+kammaPresentation().dialogue.map(({title,body,refs})=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small">'+refs.map(kammaLink).join(" · ")+'</p></article>').join("")+'</div>'}
function renderKammaJudgments(){return '<div id="kamma-judgments"><h3>四個例子，佛陀在經中分別怎麼回答？</h3><p class="note">以下為共同裁決的白話整理，並非現代已證實的再生觀測。四案均不認可只有自己所見為真、其他皆錯的說法。</p><div class="story-subgrid">'+kammaPresentation().judgments.map(({title,accepted,rejected,refs})=>'<article class="story-subbox"><h4>'+esc(title)+'</h4><p><strong>經中認可：</strong>'+esc(accepted)+'</p><p><strong>經中不認可：</strong>'+esc(rejected)+'</p><p class="small">'+refs.map(kammaLink).join(" · ")+'</p></article>').join("")+'</div></div>'}
function renderKammaReadings(){return '<div id="kamma-research-detail"><h3>兩本原典各自的次序及用詞</h3><div class="story-subgrid">'+kammaPresentation().readings.map(v=>'<article class="story-subbox"><h4>'+esc(v.title)+'</h4><ol>'+v.items.map(({title,body,ref})=>'<li><strong>'+esc(title)+'</strong><p>'+esc(body)+' '+kammaLink(ref)+'</p></li>').join("")+'</ol></article>').join("")+'</div></div>'}
function buildContinuation({indexHtml,meritHtml}){
 const oldTracks=boundedSlice(indexHtml,'id="footprints" data-chapter>','id="other-stories" data-chapter>');
 need(oldTracks.includes("第27經")&&oldTracks.includes("第146經")&&indexHtml.includes('id="source-footprints"'),"FIRST_ACTUAL_TRACK_ROUTE");
 const oldGive=boundedSlice(meritHtml,'id="monopoly"','id="worship"');
 need(oldGive.includes("AN 3.57")&&oldGive.includes("雜阿含95")&&meritHtml.includes('id="s-vaccha"'),"MERIT_ACTUAL_GIVE_ROUTE");
 need(meritHtml.includes('id="ancestors"')&&meritHtml.includes("AN 10.177")&&meritHtml.includes("1041")&&meritHtml.includes('id="s-dead"'),"MERIT_ACTUAL_DEAD_ROUTE");

 const oldEle=boundedSlice(indexHtml,'id="elephant" data-chapter>','id="footprints" data-chapter>');
 need(oldEle.includes("鏡面王")&&oldEle.includes("第六品第4經")&&indexHtml.includes('id="source-elephant"'),"FIRST_ACTUAL_ELEPHANT_ROUTE");
 const illustrations=oldEle.match(/<svg\b[\s\S]*?<\/svg>/g);
 need(illustrations?.length===1&&!/<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=/i.test(illustrations[0]),"FIRST_ACTUAL_ELEPHANT_ART");
 const eleArt=onceReplace(illustrations[0],'<svg class="elephant-svg"','<svg id="r9-ele-art" style="display:block;width:100%;height:auto;aspect-ratio:960 / 630" class="elephant-svg"');
 const oldSalt=boundedSlice(indexHtml,'id="salt" data-chapter>','id="other-stories" data-chapter>');
 need(oldSalt.includes("第100經")&&oldSalt.includes("第11經")&&indexHtml.includes('id="source-4"'),"FIRST_ACTUAL_SALT_ROUTE");
 const oldKing=boundedSlice(meritHtml,'id="king"','id="free-gifts"');
 need(oldKing.includes("SN 3.24")&&meritHtml.includes('id="s-gift"'),"MERIT_ACTUAL_KING_ROUTE");
 const oldFour=boundedSlice(indexHtml,'id="four" data-chapter>','id="detective" data-chapter>');
 need(oldFour.includes("第136經")&&oldFour.includes("第171經")&&indexHtml.includes('id="source-1"')&&[1,2,3,4].every(n=>oldFour.includes('id="case'+n+'"')),"FIRST_ACTUAL_KAMMA_ROUTE");
 const oldSeven=boundedSlice(indexHtml,'id="seven" data-chapter>','id="angulimala" data-chapter>');
 need(oldSeven.includes("第135經")&&oldSeven.includes("第170經")&&indexHtml.includes('id="source-2"'),"FIRST_ACTUAL_LIFE_ROUTE");
 const oldAng=boundedSlice(indexHtml,'id="angulimala" data-chapter>',"</section>");
 need(oldAng.includes("第86經")&&oldAng.includes("第1077經")&&indexHtml.includes('id="source-3"'),"FIRST_ACTUAL_ANG_ROUTE");
 const route=[["footprints","source-footprints","tracks-research","index"],["monopoly","s-vaccha","giving-research","merit"],["ancestors","s-dead","dead-research","merit"],["elephant","source-elephant","elephant-research","index"],["salt","source-4","salt-research","index"],["king","s-gift","king-research","merit"],["four","source-1","kamma-research","index"],["seven","source-2","life-research","index"],["angulimala","source-3","angulimala-research","index"]];
 const trackArticle=r=>pairedStoryArticle(r,"h3");
 const trackTables=Object.entries(trackRoutes).map(([key,rows])=>'<article class="story-subbox"><h3>'+ (key==="pali"?"巴利本 MN 27":"漢譯本《中阿含》146")+'</h3><ol>'+rows.map(row=>'<li><strong>'+esc(row.label)+'</strong><p>'+esc(row.alt)+' <a href="'+esc(row.url)+'">'+esc(row.loc)+'</a></p></li>').join("")+'</ol></article>').join("");
 const trackStory='<div class="story-subgrid">'+trackNarrative.slice(0,2).map(trackArticle).join("")+'</div><h3>兩條不同的追象路線</h3><div class="story-subgrid">'+trackTables+'</div><h3>足跡譬喻如何接回修行？</h3><div class="story-subgrid">'+trackNarrative.slice(2).map(trackArticle).join("")+'</div>';
 const saltClaim=r9Claim("C00-011-R9-01"),saltWitnesses=saltClaim.witnessIds.map(r9Evidence);
 const saltStoryDetail='<div id="salt-story-detail" class="story-subgrid">'+projectEverydayPair(saltClaim,saltWitnesses).map(r=>pairedStoryArticle(r,"h3")).join("")+'</div>';
 const saltReadings=projectPairedEdition(saltClaim,saltWitnesses,5).map((rows,i)=>({title:["巴利本｜AN 3.100","漢譯本｜《中阿含》第11經"][i],items:rows.map(r=>[r.label,r.body,r.locator,r.url])}));
 const saltResearchDetail='<h3>兩本的譬喻次序與受報對應</h3><p class="note">以下是各本白話分段，不是兩本共有的逐字故事，也不是現代法律、財富或業報預測。取羊的例子恰好提醒我們：不能把兩個版本合成同一種因果對照。</p><div class="story-subgrid">'+saltReadings.map(v=>'<article class="story-subbox"><h4>'+esc(v.title)+'</h4><ol>'+v.items.map(([t,b,l,u])=>'<li><strong>'+esc(t)+'</strong><p>'+esc(b)+' <a href="'+esc(u)+'">'+esc(l)+'</a></p></li>').join("")+'</ol></article>').join("")+'</div>';
 const games=[
 '<p>選擇傳本後逐步沿線索前進。兩條路線各自保存進度與暫時判斷；可以倒回比較、修訂判斷，或只重置目前版本。圖示是經中譬喻的現代改編，不是真實追蹤指南。</p><div class="r83-workbench js-only"><div class="controls"><button type="button" data-track-version="pali">巴利本</button><button type="button" data-track-version="han">漢譯本</button></div><svg viewBox="0 0 320 160" width="100%" role="img" aria-label="虛構路線與最後的大象圖解"><rect x="4" y="4" width="312" height="152" rx="10" fill="#507765" opacity=".26"/><path d="M28 33H284" stroke="currentColor" stroke-dasharray="6 4"/>'+[0,1,2,3,4].map(i=>'<circle cx="'+(28+i*64)+'" cy="33" r="7" fill="#9c8456" opacity=".5"/>').join("")+'<circle id="track-mark" cx="28" cy="33" r="11" fill="#d9aa57"/><g data-track-trace="foot" opacity="0"><ellipse cx="77" cy="108" rx="24" ry="17" fill="#9c8456" stroke="currentColor"/><path d="M57 96q20-12 40 0" fill="none" stroke="currentColor" stroke-width="2"/></g><g data-track-trace="rub" opacity="0"><path d="M68 68v75m29-75v75" stroke="#9c8456" stroke-width="12"/><path d="M63 84l40-10m-40 21 40-10m-40 21 40-10" stroke="currentColor" stroke-width="3"/></g><g data-track-trace="tusk" opacity="0"><path d="M68 68v75m29-75v75" stroke="#9c8456" stroke-width="12"/><path d="M63 86q25 13 40 0m-40 23q25 13 40 0" fill="none" stroke="currentColor" stroke-width="3"/></g><g data-track-trace="branch" opacity="0"><path d="M40 100l46-10m5 3 40 15m-63-13-7-24m42 30 12-22" stroke="#9c8456" stroke-width="7" fill="none" stroke-linecap="round"/></g><g data-track-trace="deep" opacity="0"><ellipse cx="77" cy="108" rx="29" ry="20" fill="#9c8456" fill-opacity=".4" stroke="currentColor"/><ellipse cx="77" cy="108" rx="21" ry="13" fill="#9c8456" stroke="currentColor"/></g><g id="track-sighting" opacity="0"><ellipse cx="226" cy="99" rx="44" ry="28" fill="#80969b"/><path d="M198 111v32m16-29v29m22-29v29m16-32v32" stroke="#80969b" stroke-width="11" stroke-linecap="round"/><ellipse cx="265" cy="96" rx="23" ry="24" fill="#80969b"/><ellipse cx="250" cy="95" rx="15" ry="21" fill="#657a80"/><path d="M282 96q14 20 7 39q-5 10-15 5" stroke="#80969b" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M280 110q16 7 20-7" stroke="#e7dcca" stroke-width="3" fill="none"/><circle cx="274" cy="89" r="2.8" fill="#263e43"/><path d="M183 95q-14 9-13 30" stroke="#657a80" stroke-width="3" fill="none"/></g></svg><p id="track-count" role="status"></p><p class="small"><a id="track-evidence-link" href="https://suttacentral.net/mn27/pli/ms#10.2">目前線索的原典</a></p><div class="controls"><button type="button" id="track-next">繼續觀察</button><button type="button" id="track-back">退回上一個線索</button><button type="button" id="track-declare">記下判斷</button><button type="button" id="track-reset">重置目前版本</button></div><p id="track-result" class="result" role="status"></p><h4>目前路線的查證紀錄</h4><ol id="track-log" aria-label="目前路線已觀察的線索"></ol></div><p>無須操作也能理解：大足跡可能由其他母象留下，直到親見才確認。兩本的痕跡細節不同，修道譬喻以漏盡為終點。</p>',
 '<p>虛構社區兩位受助者皆需要物資。試著在相同條件下送給甲、乙，再比較開放與受阻的情況。切換對象或障礙會開始新的模擬，已觀察的紀錄仍保留；重按同一對象不撤回物資。這不是實際配送或功德測量。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 150" width="100%" role="img" aria-label="物資的兩條流向與乙方通道障礙"><path d="M160 62L64 111M160 62L256 111" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/><rect x="14" y="92" width="100" height="48" rx="8" fill="#538775" opacity=".6"/><rect x="206" y="92" width="100" height="48" rx="8" fill="#538775" opacity=".6"/><text x="64" y="133" text-anchor="middle" fill="currentColor">甲</text><text x="256" y="133" text-anchor="middle" fill="currentColor">乙</text><g id="give-gate"><path d="M199 72l28 28m0-28-28 28" stroke="#d17751" stroke-width="7"/></g><g id="give-parcel"><rect x="138" y="25" width="44" height="35" rx="4" fill="#bd9451"/><path d="M160 25v35" stroke="#f5e0a8" stroke-width="5"/></g></svg><div class="controls"><button data-give-target="a" type="button">選甲</button><button data-give-target="b" type="button">選乙</button><button id="give-block" type="button">切換排他障礙</button><button id="give-send" type="button">交付物資</button><button id="give-reset" type="button">重新探索</button></div><p id="give-result" class="result" role="status"></p><h4>已嘗試的比較</h4><ul aria-label="四種交付條件的紀錄"><li>甲・通道開放：<span id="give-record-a-open">尚未嘗試</span></li><li>乙・通道開放：<span id="give-record-b-open">尚未嘗試</span></li><li>甲・乙方通道受阻：<span id="give-record-a-closed">尚未嘗試</span></li><li>乙・乙方通道受阻：<span id="give-record-b-closed">尚未嘗試</span></li></ul><p class="small">只記錄實際按下交付的結果，切換條件本身不算嘗試。「重新探索」才清除全部紀錄。</p></div><p>無須操作也能理解：假設物資足夠且甲、乙都能收件，通道開放時兩者都可送達；若只阻斷乙方通道，甲仍可收件，乙則無法收到。解除阻礙後，乙可重新收件。這是虛構情境的可觀察後果，不是經文所說宗教果益的測量。阻礙布施妨害施者與受者，不用宗教招牌決定誰可接受物資。</p>',
 '<p>選擇傳本與假設條件。圖只標記文本比較路徑，不是亡者去處或功德的物流圖。</p><div class="r83-workbench js-only"><div class="controls"><button data-dead-version="pali" type="button">巴利本</button><button data-dead-version="han" type="button">漢譯本</button></div><svg viewBox="0 0 320 125" width="100%" role="img" aria-label="文本四種比較條件"><rect x="8" y="8" width="304" height="32" rx="8" fill="#876e47"/><text x="160" y="29" text-anchor="middle" fill="#fff">為亡者布施的問題</text>'+[["unknown","未知"],["match","符合"],["other","他人"],["none","皆不符"]].map(([k,s],i)=>'<g data-dead-branch="'+k+'"><path d="M160 40L'+(42+i*79)+' 82" stroke="currentColor" stroke-width="3"/><rect x="'+(5+i*79)+'" y="82" width="74" height="35" rx="6" fill="#538775"/><text x="'+(42+i*79)+'" y="105" text-anchor="middle" font-size="13" fill="#fff">'+s+'</text></g>').join("")+'</svg><div class="controls"><button data-dead-case="unknown" type="button">現實未知</button><button data-dead-case="match" type="button">假設指定親人符合</button><button data-dead-case="other" type="button">假設其他人符合</button><button data-dead-case="none" type="button">假設都不符合</button><button data-dead-case="heaven" type="button">天界段異文待查</button><button id="dead-reset" type="button">回到未知</button></div><p id="dead-result" class="result" role="status"></p><h4>另一張桌子：實際能觀察什麼？</h4><p>現代虛構社區有一箱食物，想捐給兩個據點之一。先選地點、檢查能否收件，再嘗試送出。這不是往亡者世界送貨，也不是古經規定的儀式。</p><svg viewBox="0 0 320 170" width="100%" role="img" aria-label="一箱食物在桌上，兩個現代虛構據點及收件狀態"><path d="M160 55L74 117M160 55L246 117" fill="none" stroke="currentColor" stroke-dasharray="5 4" stroke-width="2"/><rect x="14" y="89" width="120" height="70" rx="8" fill="#58776b" fill-opacity=".20" stroke="currentColor"/><rect x="186" y="89" width="120" height="70" rx="8" fill="#58776b" fill-opacity=".20" stroke="currentColor"/><text x="74" y="108" text-anchor="middle" font-size="13" fill="currentColor">共餐站</text><text x="246" y="108" text-anchor="middle" font-size="13" fill="currentColor">分享站</text><text id="dead-svg-a" x="74" y="153" text-anchor="middle" font-size="13" fill="currentColor">可收件</text><text id="dead-svg-b" x="246" y="153" text-anchor="middle" font-size="13" fill="currentColor">可收件</text><g id="dead-crate"><rect x="140" y="53" width="40" height="28" rx="4" fill="#d4a257" stroke="currentColor"/><path d="M160 53v28" stroke="#f9e3ab" stroke-width="4"/></g></svg><div class="story-subgrid"><div class="story-subbox"><p id="dead-site-a">社區共餐站：可收件</p></div><div class="story-subbox"><p id="dead-site-b">食物分享站：可收件</p></div></div><div class="controls"><button data-dead-dest="a" type="button">選共餐站</button><button data-dead-dest="b" type="button">選分享站</button><button id="dead-availability" type="button">切換所選據點收件狀態</button><button id="dead-dispatch" type="button">嘗試交付食物</button><button id="dead-delivery-reset" type="button">重置交付桌</button></div><p id="dead-delivery-result" class="result" role="status">尚未交付。</p><p id="dead-receipt" role="status">模擬收件紀錄：無。</p></div><p>不操作也能理解：巴利稱長時無符合親族不可能；漢譯明作這個假設。兩本均不保證指定亡者受益，皆說施者施果不失。現代交付桌中，據點暫停收件時食物不會送達，改送可收件據點才產生虛構收件紀錄；這個可觀察結果與經文中的宗教性果益是兩個不同問題。實際亡者去處未知。</p>'
 ];

 games.push(
 "<p>這是現代觀察窗，不是模擬視障者。選擇巴利或漢譯，放大局部並留下原典記錄；切換時保留兩本各自的筆記，還可以回看全貌。</p><div class=\"story-stage\" style=\"width:100%;max-width:720px\">"+eleArt+"</div><div class=\"r83-workbench js-only\"><div class=\"controls\"><button type=\"button\" data-ele-version=\"pali\">巴利本</button><button type=\"button\" data-ele-version=\"han\">漢譯本</button></div><div class=\"controls\">"+[...new Map([...elephantRows.pali,...elephantRows.han].map(r=>[r.key,r])).values()].map(r=>'<button type="button" data-ele-part="'+esc(r.key)+'">'+esc(r.label)+'</button>').join("")+"</div><p id=\"ele-window\" role=\"status\"></p><div class=\"story-subgrid\"><div class=\"story-subbox\"><h4 id=\"ele-active-heading\">本次局部記錄</h4><ul id=\"ele-notes\" aria-live=\"polite\"></ul></div><div class=\"story-subbox\"><h4 id=\"ele-other-heading\">另一版本的記錄</h4><p id=\"ele-other-empty\">尚無另一版本的記錄。</p><ul id=\"ele-other-notes\"></ul></div></div><div class=\"controls\"><button id=\"ele-declare\" type=\"button\">記下整體判斷</button><button id=\"ele-compare\" type=\"button\">比較已記錄的局部</button><button id=\"ele-full\" type=\"button\">回看全貌</button><button id=\"ele-reset\" type=\"button\">清除兩本記錄重新探索</button></div><p class=\"result\" id=\"ele-result\" role=\"status\"></p></div>"+'<details id="ele-source-lists" class="story-subbox"><summary style="min-height:48px;display:flex;align-items:center;cursor:pointer">展開兩本完整部位清單與原典段落（9／10項）</summary><p>以下為各傳本依經文順序的白話；不是合併版。䏶、膊與跡保留漢譯用字，取景不是古代解剖學判定。巴利象牙採本校本 khīlo（樁）。</p>'+elephantReadingLists("ele-list-")+'</details>'+"<p>無須操作也能理解：王安排各人接觸不同局部，眾人各以所摸的局部回答整頭象的模樣，執著見解而爭吵。巴利以不知利益與教法而爭，漢譯另明列四諦與和合。不能因此認為視障者較欠智慧或所有觀點都正確。</p>",
 '<p>現代理想化濃度示意：兩邊各 1 g 鹽，左邊固定 100 mL，右邊可增加水量。投入後再調水量，觀察濃度如何變化；不把數值換成業果。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 200" width="100%" role="img" aria-label="同量鹽的兩容器與右側水量調整"><rect x="22" y="32" width="115" height="140" rx="8" stroke="currentColor" stroke-width="2" fill="none"/><rect x="182" y="32" width="115" height="140" rx="8" stroke="currentColor" stroke-width="2" fill="none"/><rect id="salt-small-water" x="27" y="152" width="105" height="13" rx="5" fill="#bedde2"/><rect id="salt-large-water" x="187" y="35" width="105" height="130" rx="5" fill="#bedde2"/><g id="salt-grains" fill="#debe74"><circle cx="65" cy="18" r="6"/><circle cx="82" cy="18" r="6"/><circle cx="99" cy="18" r="6"/><circle cx="225" cy="18" r="6"/><circle cx="242" cy="18" r="6"/><circle cx="259" cy="18" r="6"/></g><text x="79" y="190" fill="currentColor" font-size="13" text-anchor="middle">固定水量</text><text x="239" y="190" fill="currentColor" font-size="13" text-anchor="middle">可調水量</text></svg><label for="salt-volume-input">右側水量：<output id="salt-volume">1000 mL</output></label><input id="salt-volume-input" type="range" min="100" max="1000" step="100" value="1000" style="display:block;width:100%;min-height:48px;accent-color:#b98b44"><div class="controls"><button id="salt-add" type="button">同時投入各 1 g 鹽</button><button id="salt-reset" type="button">重新探索</button></div><p class="result" id="salt-result" role="status"></p></div><p>無須操作也能理解：相同鹽量在少水與多水中的濃度不同。這個數學示意與經文以恆河比喻修習條件不是同一種證據；濃度沒有對應業果的公式。</p>',
 '<p>現代虛構社區：先把物資送到想支持的地方，再在另一個獨立場景試著派人搬運。改選另一個對象會開始新的示意試驗；重按原本已選的對象不會清除結果。甲有醒目的名牌但尚未學流程；乙名牌普通但已學流程。兩位都可以學習；不以外貌或名牌定能力。</p><div class="r83-workbench js-only"><h4>第一個問題：想支持哪個用途？</h4><svg viewBox="0 0 320 155" width="100%" role="img" aria-label="物資送往診所或讀書會"><path d="M160 58L71 113M160 58L249 113" stroke="currentColor" stroke-dasharray="5 4" stroke-width="2"/><rect x="16" y="88" width="110" height="53" rx="9" fill="#538775" opacity=".65"/><rect x="194" y="88" width="110" height="53" rx="9" fill="#9a8254" opacity=".65"/><text x="71" y="134" fill="currentColor" text-anchor="middle" font-size="13">診所</text><text x="249" y="134" fill="currentColor" text-anchor="middle" font-size="13">讀書會</text><g id="king-crate"><rect x="140" y="22" width="40" height="30" rx="4" fill="#d4a257"/><path d="M160 22v30" stroke="#f9e3ab" stroke-width="4"/></g></svg><div class="controls"><button data-king-gift="clinic" type="button">支持診所</button><button data-king-gift="reading" type="button">支持讀書會</button><button id="king-give" type="button">交付物資</button></div><p id="king-gift-result" class="result" role="status"></p><h4>第二個場景：誰能完成搬運流程？</h4><p>醒目名牌的甲：<span id="king-training-a"></span>。普通名牌的乙：<span id="king-training-b"></span>。</p><svg viewBox="0 0 320 105" width="100%" role="img" aria-label="搬運物資是否到達目的地"><rect x="20" y="45" width="280" height="22" rx="8" fill="#7b8c8b" opacity=".35"/><path d="M55 56h224" stroke="currentColor" stroke-dasharray="6 5"/><g id="king-delivery-crate"><rect x="81" y="30" width="46" height="32" rx="5" fill="#d4a257"/><path d="M104 30v32" stroke="#f9e3ab" stroke-width="4"/></g><text x="104" y="91" text-anchor="middle" font-size="13" fill="currentColor">原處</text><text x="216" y="91" text-anchor="middle" font-size="13" fill="currentColor">目的地</text></svg><div class="controls"><button data-king-role="a" type="button">派甲</button><button data-king-role="b" type="button">派乙</button><button id="king-train" type="button">讓所選志工學流程</button><button id="king-deliver" type="button">嘗試搬運</button><button id="king-reset" type="button">兩場景重新探索</button></div><p id="king-delivery-result" class="result" role="status">尚未搬運物資。</p></div><p>無須操作也能理解：布施對象的選擇與經文中的戒德及宗教果益是不同問題。搬運類比只呈現虛構流程能否完成，不證明任何現實人士的戒德或證悟。</p>'
 );
 games.push(...["<div class=\"story-subgrid\" aria-label=\"共同四類宗教性敘事\"><div class=\"story-subbox\" id=\"case1\"><h4>不善行 → 惡趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case2\"><h4>不善行 → 善趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case3\"><h4>善行 → 善趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div><div class=\"story-subbox\" id=\"case4\"><h4>善行 → 惡趣</h4><p>經文記述的一類人；不可由一例概括所有人。</p></div></div><p class=\"small\">依MN136:8次序；MA171 T01.707a26–b05次序不同。並非實證死後觀測。</p><h4>社區送餐紀錄（現代虛構）</h4><p>甲依流程且準時，乙依流程但因道路封閉遲到，丙未依流程卻因距離短而準時，丁未依流程又因地址資訊不完整遲到。只看其中一筆，很容易把結果誤認為單一原因。</p><div class=\"r83-workbench js-only\"><div class=\"controls\"><button type=\"button\" data-kamma-case=\"a\">甲</button><button type=\"button\" data-kamma-case=\"b\">乙</button><button type=\"button\" data-kamma-case=\"c\">丙</button><button type=\"button\" data-kamma-case=\"d\">丁</button></div><p id=\"kamma-observation\" role=\"status\"></p><div class=\"controls\"><button type=\"button\" id=\"kamma-record\">放入紀錄板</button><button type=\"button\" id=\"kamma-remove\">移除這筆紀錄</button></div><ul id=\"kamma-notes\" aria-label=\"已記錄的案例\"></ul><h4>檢驗暫時假設</h4><div class=\"controls\"><button type=\"button\" data-kamma-draft=\"all-on\">依流程者都準時</button><button type=\"button\" data-kamma-draft=\"all-late\">未依流程者都遲到</button><button type=\"button\" id=\"kamma-reset\">重新探索</button></div><p class=\"result\" id=\"kamma-result\" role=\"status\"></p></div><p>虛構紀錄可否定上述全稱假設，不能推算真實送餐準時率或宗教果報。假設「依流程者都準時」時，甲是符合的一例，乙是反例，丙、丁不在假設所說的對象內；切換為「未依流程者都遲到」時，丁是符合的一例，丙是反例，甲、乙則不在對象內。移除板上的反例只改變眼前紀錄，不會讓那件事消失。</p>","<h4>社區活動室（現代虛構）</h4><p>箱子擋住室內通道。你可以詢問來客、管理員，或直接試走檢驗問題。把箱子挪到門口看似清空室內，卻可能讓人連入口都過不去。這是圖上標記的幾何示意，不要求真實來客測試危險動線。</p><div class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 185\" width=\"100%\" role=\"img\" aria-label=\"活動室入口、室內通道、收納區與試走位置\"><rect x=\"25\" y=\"16\" width=\"145\" height=\"129\" rx=\"8\" fill=\"#507e89\" opacity=\".35\" stroke=\"currentColor\"/><rect x=\"191\" y=\"16\" width=\"104\" height=\"115\" rx=\"8\" fill=\"#b69560\" opacity=\".35\" stroke=\"currentColor\"/><path d=\"M97 160V22\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><path d=\"M72 140H122\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"97\" cy=\"28\" r=\"11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><g id=\"life-box\"><rect x=\"82\" y=\"53\" width=\"58\" height=\"40\" rx=\"5\" fill=\"#b98746\" stroke=\"currentColor\"/><path d=\"M111 53V93\" stroke=\"#ffecb4\" stroke-width=\"3\"/></g><g id=\"life-marker\"><circle cx=\"97\" cy=\"152\" r=\"9\" fill=\"#538775\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M93 152l3 3 5-6\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/></g><text x=\"148\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">終點</text><text x=\"243\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">收納區</text><text x=\"97\" y=\"177\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">入口</text></svg><div class=\"story-subgrid\"><div class=\"story-subbox\"><p id=\"life-door-status\">入口無障礙</p></div><div class=\"story-subbox\"><p id=\"life-path-status\">室內有障礙</p></div></div><div class=\"controls\"><button type=\"button\" data-life-ask=\"visitor\">詢問來客</button><button type=\"button\" data-life-ask=\"manager\">詢問管理員</button></div><ul id=\"life-advice\" aria-label=\"已取得的意見\"></ul><div class=\"controls\"><button id=\"life-move\" type=\"button\">移箱至收納區</button><button id=\"life-door\" type=\"button\">移箱到門口暫放</button><button id=\"life-return\" type=\"button\">放回原處比較</button></div><p id=\"life-result\" class=\"result\" role=\"status\"></p><div class=\"controls\"><button id=\"life-test\" type=\"button\">試走下一段</button><button id=\"life-trial-reset\" type=\"button\">從入口重試</button><button id=\"life-reset\" type=\"button\">重新探索</button></div><p id=\"life-trial-result\" class=\"result\" role=\"status\"></p></div><p>不需操作即可理解：箱子在室內時，標記可以過入口但不能抵達終點；移到門口時，連入口也不能通過；移到指定收納區後，兩段才可通過。詢問當事人、了解場地、改善可及性，不從障礙或處境推測過去行為。此圖不是實際建築無障礙規範或來世果報模型。</p><p><a href=\"#four\">回看大業分別經：為何不從結果倒推唯一原因？</a></p>"]);
 games.push("<p>現代虛構：一張未查證的指責訊息已送給甲。你可以再送給乙、丙，也可以停住，向已收到的人送出更正。傳送紀錄不會因更正而消失。這不是經中人物或犯罪的模擬。</p><div class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 190\" width=\"100%\" role=\"img\" aria-label=\"訊息轉送路線及更正狀態\"><rect x=\"97\" y=\"8\" width=\"126\" height=\"32\" rx=\"6\" fill=\"#a77b45\"/><text x=\"160\" y=\"29\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\">原始指責訊息</text><g id=\"ang-gate\" opacity=\"0\"><rect x=\"120\" y=\"45\" width=\"80\" height=\"28\" rx=\"5\" fill=\"#445e50\"/><text x=\"160\" y=\"64\" text-anchor=\"middle\" fill=\"#fff\" font-size=\"13\">停止轉送</text></g><path data-ang-line=\"a\" d=\"M160 40L55 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"12\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"55\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">甲</text><text data-ang-label=\"a\" x=\"55\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"a\" cx=\"55\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/><path data-ang-line=\"b\" d=\"M160 40L160 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"117\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"160\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">乙</text><text data-ang-label=\"b\" x=\"160\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"b\" cx=\"160\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/><path data-ang-line=\"c\" d=\"M160 40L265 106\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-dasharray=\"6 4\"/><rect x=\"222\" y=\"105\" width=\"86\" height=\"56\" rx=\"8\" fill=\"#58776b\" opacity=\".35\" stroke=\"currentColor\"/><text x=\"265\" y=\"122\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\">丙</text><text data-ang-label=\"c\" x=\"265\" y=\"145\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">未收到</text><circle data-ang-fix=\"c\" cx=\"265\" cy=\"174\" r=\"7\" fill=\"#538775\" stroke=\"currentColor\" opacity=\"0\"/></svg><div class=\"controls\" role=\"group\" aria-label=\"選擇訊息收件人\"><button type=\"button\" data-ang-target=\"a\" aria-pressed=\"true\">甲</button><button type=\"button\" data-ang-target=\"b\" aria-pressed=\"false\">乙</button><button type=\"button\" data-ang-target=\"c\" aria-pressed=\"false\">丙</button></div><div class=\"controls\"><button type=\"button\" id=\"ang-forward\">轉送所選收件人</button><button type=\"button\" id=\"ang-stop\">停止繼續轉送</button><button type=\"button\" id=\"ang-correct\">向所選收件人更正</button><button type=\"button\" id=\"ang-reset\">重新探索</button></div><p id=\"ang-result\" class=\"result\" role=\"status\"></p><ul id=\"ang-log\" aria-label=\"本次轉送及更正紀錄\"></ul></div><p>不操作也能理解：甲已收到訊息，停止後乙丙不再收到新訊息；如果先轉送乙再停止，乙的舊紀錄仍存在。更正可送給已收到的人，但不能保證他們改變想法，也不能消除已經造成的傷害。</p>");
 const pages={index:"",merit:"",research:""};
 for(let i=0;i<continuationClaims.length;i++){
  const c=continuationClaims[i],p=projectQualifiedClaim(c,continuationWitnesses),[id,source,link,page]=route[i],w=continuationWitnesses.filter(x=>c.witnessIds.includes(x.id));
  pages[page]+='<section id="'+id+'" class="chapter theme-storybook"><div class="container"><h2>'+esc(p.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p>'+(id==="four"?renderKammaDialogue()+renderKammaJudgments():id==="king"?renderKingDialogue():id==="monopoly"?renderGivingDialogue():id==="salt"?saltStoryDetail:id==="elephant"?'<div id="ele-story-detail">'+elephantNarrativeLimits()+'</div>':id==="footprints"?'<div id="track-story-detail">'+trackStory+'</div>':id==="ancestors"?'<div id="dead-story-detail">'+deadSourceDetail+'</div>':id==="seven"?'<div id="life-story-detail">'+lifeSourceDetail+'</div>':"")+'<h3>兩本原典有哪些差別？</h3><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p>'+(id==="angulimala"?renderStoryWitnessLinks(p,{"E00-MN86":"2.1"}):'<p class="small">'+w.map(x=>esc(x.locator)).join("；")+'</p>')+'</div><div class="play"><h3>動手探索｜現代示意</h3>'+games[i]+'</div><div id="'+source+'" class="source-door"><a class="button secondary" href="./history-research.html#'+link+'">原典、異文與證據界線</a></div></div></section>';
  pages.research+='<section id="'+link+'" class="research-sec wide"><div class="container"><h2>'+esc(c.statement)+'</h2><p><a class="button secondary" href="./'+page+'.html#'+id+'">返回故事與操作</a></p>'+renderQualifiedClaim(c,continuationWitnesses)+(id==="four"?renderKammaReadings():id==="king"?renderKingReadings():id==="monopoly"?renderGivingReadings():id==="salt"?'<div id="salt-research-detail">'+saltResearchDetail+'</div>':id==="elephant"?'<div id="ele-research-detail">'+elephantNarrativeLimits()+elephantReadingLists("ele-research-list-")+'</div>':id==="footprints"?'<div id="track-research-detail">'+trackStory+'</div>':id==="ancestors"?'<div id="dead-research-detail">'+deadSourceDetail+'</div>':id==="seven"?'<div id="life-research-detail">'+lifeSourceDetail+'</div>':"")+(c.id==="C00-015-R9-01"?renderAngulimalaSupplement(c,w):"")+'</div></section>';
 }
 return {...pages,script:"("+installContinuation.toString()+")("+JSON.stringify(trackRoutes)+",("+installTrackComparison.toString()+"),"+JSON.stringify(elephantRows)+","+JSON.stringify(elephantViews)+");\n"};
}

const vinayaRules=r9Claim("C11-006-R9-01");
const vinayaRuleWitnesses=[r9Evidence("E11-PM-pali"),r9Evidence("E11-PM-dharm"),r9Evidence("E11-PM-mahi-a"),r9Evidence("E11-PM-mahi-b"),r9Evidence("E11-PM-sarva"),r9Evidence("E11-PM-maha"),r9Evidence("E11-PM-mula")];
const vinayaUposatha=r9Claim("C11-009-R9-01");
const vinayaUpWitnesses=[r9Evidence("E11-UP-pali"),r9Evidence("E11-UP-dharm"),r9Evidence("E11-UP-mahi-a"),r9Evidence("E11-UP-sarva"),r9Evidence("E11-UP-maha"),r9Evidence("E11-UP-mula")];

function installVinaya(ruleWitnesses,upWitnesses){
 const root=document.getElementById("branches");if(!root||!root.querySelector("#vinaya-left"))return;
 const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const labels=["未捨戒而行性交","達重戒條件的盜取","故意奪人命或致死","虛稱殊勝證悟"];
 const texts=new Map(ruleWitnesses.map(w=>[w.key,w]));
 let aligned=new Set();
 const selected=()=>[texts.get(q("#vinaya-left").value),texts.get(q("#vinaya-right").value)];
 function drawRules(){
  const [a,b]=selected(),distinct=a.transmissionKey!==b.transmissionKey;
  q("#vinaya-left-title").textContent=a.title;q("#vinaya-right-title").textContent=b.title;
  q("#vinaya-left-link").href=a.url;q("#vinaya-right-link").href=b.url;
  for(const x of all("[data-vin-rule]")){
   const i=Number(x.dataset.vinRule);
   x.disabled=aligned.has(i);
   x.textContent=(aligned.has(i)?"已放上桌：":"放上桌：")+labels[i];
  }
  for(const row of all("[data-vin-row]")){
   const i=Number(row.dataset.vinRow);row.hidden=!aligned.has(i);
   q("#vinaya-l-"+i).textContent=a.ruleNotes[i];q("#vinaya-r-"+i).textContent=b.ruleNotes[i];
  }
  q("#vinaya-undo").disabled=aligned.size===0;
  q("#vinaya-rule-result").textContent=(distinct?"目前選的是兩個不同古代傳承。":"目前是同一古代傳承，不能算兩份不同部派的見證。")+" 已放上桌 "+aligned.size+"／4 條；"+(aligned.size===4&&distinct?"可對照四類共同骨架及異文，不是個案裁決。":"繼續查看或更換傳本。");
 }
 for(const b of all("[data-vin-rule]"))b.addEventListener("click",()=>{aligned.add(Number(b.dataset.vinRule));drawRules()});
 for(const k of ["#vinaya-left","#vinaya-right"])q(k).addEventListener("change",()=>{aligned.clear();drawRules()});
 q("#vinaya-undo").addEventListener("click",()=>{const last=[...aligned].pop();aligned.delete(last);drawRules()});
 q("#vinaya-reset").addEventListener("click",()=>{q("#vinaya-left").value="pali";q("#vinaya-right").value="dharm";aligned.clear();drawRules()});
 drawRules();
 const ups=new Map(upWitnesses.map(w=>[w.key,w]));
 let total=1,absent=false,notice=false;
 function drawUp(){
  const present=total-Number(absent),w=ups.get(q("#uposatha-version").value);
  for(const el of all("[data-up-seat]")){
   const i=Number(el.dataset.upSeat);
   el.setAttribute("opacity",i<=present?"1":".2");
   q("#up-seat-text-"+i).textContent=i<=present?"到場":absent&&i===4?"缺席":"空席";
  }
  q("#up-note-icon").setAttribute("opacity",notice?"1":"0");
  q("#up-add").disabled=total>=4||absent;
  q("#up-remove").disabled=total<=1||absent;
  q("#up-away").disabled=total!==4||absent;
  q("#up-return").disabled=!absent;
  q("#up-notice").disabled=!absent||notice;
  q("#up-source").href=w.url;q("#up-locator").textContent=w.locator;
  q("#up-actual").textContent="本情境共有 "+total+" 人，實際到場 "+present+" 人。"+(notice?"收到缺席者清淨訊息，實到仍為三人。":"");
  q("#up-text").textContent=absent
   ?"四人中一人缺席：不得將通知算成到場。巴利Kd2:26.10及四分律821b22–25明文排除以傳達清淨補成四人誦戒；這不是自動批准另一種作法。所選傳本的四人條件："+w.ruleNotes[3]
   :w.ruleNotes[present-1]+" 此處僅比對文本所列人數條件，尚未檢驗其他要件。";
 }
 q("#uposatha-version").addEventListener("change",drawUp);
 q("#up-add").addEventListener("click",()=>{if(total<4&&!absent)total++;drawUp()});
 q("#up-remove").addEventListener("click",()=>{if(total>1&&!absent)total--;drawUp()});
 q("#up-away").addEventListener("click",()=>{if(total===4){absent=true;notice=false}drawUp()});
 q("#up-notice").addEventListener("click",()=>{if(absent)notice=true;drawUp()});
 q("#up-return").addEventListener("click",()=>{absent=false;notice=false;drawUp()});
 q("#up-reset").addEventListener("click",()=>{total=1;absent=false;notice=false;q("#uposatha-version").value="pali";drawUp()});
 drawUp();
}

function buildVinayaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="branches"')&&historyHtml.includes('id="vinaya-four-defeats"')&&historyHtml.includes('id="vinaya-uposatha-comparison"')&&["C11-006","C11-009"].every(id=>claims.some(c=>c.id===id))&&["E34","E40"].every(id=>evidence.some(e=>e.id===id)),"S11_REAL_VINAYA_ROUTE");
 const p=projectQualifiedClaim(vinayaRules,vinayaRuleWitnesses),u=projectQualifiedClaim(vinayaUposatha,vinayaUpWitnesses);
 const labels=["未捨戒而行性交","達重戒條件的盜取","故意奪人命或致死","虛稱殊勝證悟"];
 const opts=(ws,chosen)=>ws.map(w=>'<option value="'+esc(w.key)+'"'+(w.key===chosen?' selected':'')+'>'+esc(w.transmissionLabel+"｜"+(w.key==="mahi-a"?"戒本甲":w.key==="mahi-b"?"戒本乙":w.language))+'</option>').join("");
 const select=(id,label,ws,chosen)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts(ws,chosen)+'</select>';
 const summary=p=>'<div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><h4>版本不同的地方</h4><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p class="small">'+p.sources.map(w=>esc(w.locator)).join("；")+'</p></div>';
 const comparison='<div class="r83-workbench js-only"><p>選兩本戒本，將四條規則逐條搬上對讀桌。更換戒本會收起舊卡，避免把甲本的內容留在乙本名下。可取回最後一條。</p><div class="story-subgrid">'+select("vinaya-left","左邊的戒本",vinayaRuleWitnesses,"pali")+select("vinaya-right","右邊的戒本",vinayaRuleWitnesses,"dharm")+'</div><div class="controls">'+labels.map((x,i)=>'<button type="button" data-vin-rule="'+i+'">放上桌：'+esc(x)+'</button>').join("")+'</div><div class="story-subgrid"><p><strong id="vinaya-left-title"></strong> <a id="vinaya-left-link" href="'+vinayaRuleWitnesses[0].url+'">左本原典</a></p><p><strong id="vinaya-right-title"></strong> <a id="vinaya-right-link" href="'+vinayaRuleWitnesses[1].url+'">右本原典</a></p></div>'+labels.map((x,i)=>'<article data-vin-row="'+i+'" class="story-subbox" hidden><h4>'+esc(x)+'</h4><div class="story-subgrid"><p id="vinaya-l-'+i+'"></p><p id="vinaya-r-'+i+'"></p></div></article>').join("")+'<div class="controls"><button id="vinaya-undo" type="button">取回最後一條</button><button id="vinaya-reset" type="button">重新對讀</button></div><p class="result" id="vinaya-rule-result" role="status"></p></div><p>即使不操作也可直接理解：七戒本、六傳承共同四類重戒，化地部兩本不是兩個部派；條件細節要回到各本，不能將所有殺生、任何價值的取物、任何錯誤陳述一律當作同一重戒。</p>';
 const upSvg='<svg viewBox="0 0 320 185" width="100%" role="img" aria-label="四個座位及缺席通知的示意圖"><rect x="10" y="8" width="300" height="130" rx="12" stroke="currentColor" fill="none" stroke-dasharray="5 4"/><text x="160" y="29" text-anchor="middle" font-size="13" fill="currentColor">同一住處的到場座位</text>'+[1,2,3,4].map((i)=>{const x=45+(i-1)*76;return '<g data-up-seat="'+i+'" opacity=".2"><rect x="'+(x-28)+'" y="78" width="56" height="42" rx="9" fill="#b99a61"/><circle cx="'+x+'" cy="54" r="13" fill="#d2b587"/><path d="M'+(x-18)+' 91 Q'+(x-15)+' 66 '+x+' 68 Q'+(x+16)+' 66 '+(x+18)+' 91 Z" fill="#8b673e"/></g><text id="up-seat-text-'+i+'" x="'+x+'" y="132" font-size="12" fill="currentColor" text-anchor="middle">空席</text>'}).join("")+'<g id="up-note-icon" opacity="0"><rect x="86" y="149" width="148" height="28" rx="5" fill="#a77b45"/><text x="160" y="168" fill="#fff" font-size="12" text-anchor="middle">收到清淨訊息 ≠ 到場</text></g></svg>';
 const sim='<p>現代示意桌：從一人開始，增加同一住處的人數，觀察文本所列作法。當有四人時，讓第四人暫離並帶來一張清淨訊息；訊息不能變成一個到場者。這不是實際宗教儀式。</p><div class="r83-workbench js-only">'+select("uposatha-version","查看哪部律的規範？",vinayaUpWitnesses,"pali")+upSvg+'<div class="controls"><button type="button" id="up-add">增加一人到場</button><button type="button" id="up-remove">減少一人（另設情境）</button><button type="button" id="up-away">第四人暫離</button><button type="button" id="up-notice">收到缺席者的訊息</button><button type="button" id="up-return">第四人返回</button><button type="button" id="up-reset">重新探索</button></div><p class="result" id="up-actual" role="status"></p><p id="up-text" role="status"></p><p><a id="up-source" href="'+vinayaUpWitnesses[0].url+'">所選律文</a>：<span id="up-locator"></span></p></div><p>無需操作即可閱讀：一人自行作法；二三人相向；四人集體誦戒或長淨。四人之中一人缺席，不能把清淨傳達當作到場補人頭（巴利與四分明文）。其餘條件、罪責及不同律制須另核。</p>';
 const story='<section id="branches" class="chapter theme-storybook" data-station="11" tabindex="-1"><div class="container"><div class="kicker">第11站｜共同律制</div><h2>古代僧團怎麼約束自己？</h2><p>比較不同傳承的規則，不是比宗派誰優誰劣。先看嚴重違規的共同界線，再看看定期誦戒如何安排。</p><div id="vinaya-four-defeats"><h3>'+esc(p.statement)+'</h3>'+summary(p)+comparison+'<div class="source-door" id="s-six-vinaya"><a class="button secondary" href="./history-research.html#c11-006">七戒本正文、定位與異文</a></div></div><div id="vinaya-uposatha-comparison"><h3>'+esc(u.statement)+'</h3>'+summary(u)+sim+'<div class="source-door" id="s-vinaya-uposatha-comparison"><a class="button secondary" href="./history-research.html#c11-009">六傳承布薩原典與異文</a></div></div></div></section>';
 const read=(id,eid,anchor,claim,ws)=>'<section id="'+id+'" class="research-sec wide"><div class="container"><h2>'+esc(claim.statement)+'</h2><p><a class="button secondary" href="./history.html#'+anchor+'">返回故事與操作</a></p><div id="'+eid+'">'+renderQualifiedClaim(claim,ws)+'</div></div></section>';
 return {story,research:read("c11-006","e34","vinaya-four-defeats",vinayaRules,vinayaRuleWitnesses)+read("c11-009","e40","vinaya-uposatha-comparison",vinayaUposatha,vinayaUpWitnesses),script:"("+installVinaya.toString()+")("+JSON.stringify(publicWitnessRecords(vinayaRules,vinayaRuleWitnesses))+","+JSON.stringify(publicWitnessRecords(vinayaUposatha,vinayaUpWitnesses))+");\n"};
}

const tenClaim=r9Claim("C00-016-R9-01");
const tenWitnesses=[r9Evidence("E00-AN10.176"),r9Evidence("E00-SA1039"),r9Evidence("E00-MN41"),r9Evidence("E00-SA1042")];
function projectTenCourseRows(claim,records){
 publicWitnessRecords(claim,records);
 const rows=r9Claim(claim.id).tenCourseRows,keys=["kill","steal","sexual","lie","divide","harsh","idle","covet","illwill","view"],groups=["身","身","身","語","語","語","語","意","意","意"];
 need(Array.isArray(rows)&&JSON.stringify(rows.map(r=>r.key))===JSON.stringify(keys)&&JSON.stringify(rows.map(r=>r.group))===JSON.stringify(groups)&&rows.every(r=>[r.label,r.unwholesome,r.wholesome].every(nonblank)),"R9_TEN_ROWS");
 const wm=uniqueMap(records,"ten course witnesses");
 const editions=["E00-AN10.176","E00-SA1039","E00-MN41"].map(id=>{
  const w=wm.get(id),reading=w?.tenCourseReading;
  need(reading&&JSON.stringify(reading)===JSON.stringify(r9Evidence(id).tenCourseReading),"R9_TEN_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,reading);
  need(nonblank(reading.label)&&Array.isArray(reading.segments)&&JSON.stringify(reading.segments.map(r=>r.key))===JSON.stringify(keys),"R9_TEN_READING_COVERAGE "+id);
  const locate=loc=>{
   if(id==="E00-SA1039"){
    const m=loc.match(/^(271[bc]\d{2}|272a0[1-7])(?:–(?:271[bc]\d{2}|272a0[1-7]|\d{2}))?$/);
    need(m&&w.textKey==="SA1039"&&w.url==="https://cbetaonline.dila.edu.tw/zh/T02n0099_p0271b01","R9_TEN_HAN_LOCATOR "+loc);
    return {label:"T02."+loc,url:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+m[1])};
   }
   const key=id==="E00-AN10.176"?"AN10.176":"MN41",m=loc.match(/^(\d+\.\d+)(?:–\d+)?$/);
   need(m&&w.textKey===key&&w.url==="https://suttacentral.net/"+key.toLowerCase()+"/pli/ms","R9_TEN_PALI_LOCATOR "+loc);
   return {label:loc,url:w.url+"#"+m[1]};
  };
  return {label:reading.label,segments:reading.segments.map(r=>({unwholesome:locate(r.unwholesome),wholesome:locate(r.wholesome)}))};
 });
 need(!wm.get("E00-SA1042")?.tenCourseReading,"R9_TEN_ABBREVIATED_WITNESS");
 return rows.map((r,i)=>({...r,readings:editions.map(e=>({label:e.label,...e.segments[i]}))}));
}
const tenRows=projectTenCourseRows(tenClaim,tenWitnesses);
function tenCourseLink(p){return '<a href="'+esc(p.url)+'">'+esc(p.label)+'</a>';}
function renderTenCourseRows(){
 return ["身","語","意"].map(group=>'<div class="story-subbox"><h3>'+group+'｜'+({"身":"身體的三個方向","語":"說話的四個方向","意":"心念的三個方向"}[group])+'</h3><ol>'+tenRows.filter(r=>r.group===group).map(r=>'<li data-ten-course="'+esc(r.key)+'"><strong>'+esc(r.label)+'</strong><p><strong>不善：</strong>'+esc(r.unwholesome)+'</p><p><strong>善：</strong>'+esc(r.wholesome)+'</p>'+r.readings.map(e=>'<p class="small">'+esc(e.label)+'｜不善 '+tenCourseLink(e.unwholesome)+'；善 '+tenCourseLink(e.wholesome)+'</p>').join("")+'</li>').join("")+'</ol></div>').join("");
}

function installTenDeeds(){
 const root=document.getElementById("ten");if(!root||!root.querySelector("#ten-return"))return;
 const q=s=>root.querySelector(s);
 let receipt=false,returned=false,account=null,previous=null,moveVersion=0;
 function describe(entry){
  if(!entry)return "尚未填寫物品紀錄。";
  return entry.said!==entry.observed?"錯誤紀錄：填寫當時包包仍在活動室，卻寫成已歸還。":entry.said?"如實紀錄：填寫當時包包已交回服務台。":"如實紀錄：填寫當時包包尚未交回服務台。";
 }
 function paint(){
  q("#ten-receipt").setAttribute("opacity",receipt?"1":"0");
  q("#ten-bag").setAttribute("transform",returned?"translate(160 0)":"translate(0 0)");
  q("#ten-stamp").setAttribute("aria-pressed",String(receipt));
  q("#ten-return").disabled=returned;q("#ten-retrieve").disabled=!returned;
  q("#ten-record").textContent=describe(account);
  q("#ten-record-current").textContent=!account?"尚無紀錄可供比對。":account.moveVersion===moveVersion?"物品自填寫後未移動。":account.said!==account.observed?"位置曾變動；後來碰巧吻合也不能把先前錯誤改成如實。":account.observed!==returned?"現在位置已變，舊紀錄是當時所見；請另行更新。":"物品曾移動，現在回到原位置；舊紀錄仍是當時所見。";
  q("#ten-prior-record").textContent=previous?"前一筆（保留原判斷）："+describe(previous):"尚無前一筆紀錄。";
  q("#ten-result").textContent=(receipt?"有流程貼紙；":"無流程貼紙；")+(returned?"包包已在服務台。":"包包仍在原處。")+" "+(!account?"尚未留下紀錄。":account.said!==account.observed?"記錄與當時行為沒有可靠對應。":"記錄保留填寫時所見。")+" 貼紙不移動包包。";
 }
 function write(said){previous=account;account={said,observed:returned,moveVersion};paint()}
 function move(next){if(returned===next)return;returned=next;moveVersion++;paint()}
 q("#ten-stamp").addEventListener("click",()=>{receipt=!receipt;paint()});
 q("#ten-return").addEventListener("click",()=>move(true));
 q("#ten-retrieve").addEventListener("click",()=>move(false));
 q("#ten-claim").addEventListener("click",()=>write(true));
 q("#ten-truth").addEventListener("click",()=>write(returned));
 q("#ten-reset").addEventListener("click",()=>{receipt=false;returned=false;account=null;previous=null;moveVersion=0;paint()});
 paint();
}

function buildTenDeeds({indexHtml}){
 need(indexHtml.includes('id="ten"')&&indexHtml.includes('id="source-6"')&&indexHtml.includes("第41經"),"FIRST_ACTUAL_TEN_ROUTE");
 const p=projectQualifiedClaim(tenClaim,tenWitnesses);
 const cards=renderTenCourseRows();
 const game='<p>現代虛構：活動室找到一個別人的包包。完成例行流程、取得貼紙、歸還物品、填寫紀錄，分別會發生什麼？貼紙只是一個現代流程標記，不代表古代儀式或人的德行。</p><div class="r83-workbench js-only"><svg viewBox="0 0 320 165" width="100%" role="img" aria-label="包包的實際所在及例行流程貼紙"><rect x="16" y="35" width="128" height="100" rx="12" fill="#a78753" opacity=".35" stroke="currentColor"/><rect x="176" y="35" width="128" height="100" rx="12" fill="#5b8879" opacity=".35" stroke="currentColor"/><text x="80" y="26" text-anchor="middle" fill="currentColor" font-size="14">活動室</text><text x="240" y="26" text-anchor="middle" fill="currentColor" font-size="14">失物服務台</text><path d="M144 91h32" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><g id="ten-bag"><rect x="49" y="71" width="62" height="47" rx="7" stroke="currentColor" fill="#b88848"/><path d="M64 72V61Q80 43 96 61V72" stroke="#7d5532" stroke-width="5" fill="none"/><rect x="73" y="86" width="14" height="10" rx="2" fill="#f4dcad"/></g><g id="ten-receipt" opacity="0"><rect x="23" y="142" width="114" height="21" rx="4" fill="#987b50"/><text x="80" y="157" font-size="11" fill="#fff" text-anchor="middle">流程貼紙已取得</text></g></svg><div class="controls"><button type="button" id="ten-stamp" aria-pressed="false">切換流程貼紙</button><button type="button" id="ten-return">把包包交回服務台</button><button type="button" id="ten-retrieve">撤回歸還（重看情境）</button></div><h4>填寫物品紀錄</h4><div class="controls"><button type="button" id="ten-claim">寫「已歸還」</button><button type="button" id="ten-truth">按現在所見如實寫</button><button type="button" id="ten-reset">重新探索</button></div><div class="story-subbox"><h4>最新寫入紀錄</h4><p id="ten-record" role="status"></p><p id="ten-record-current" role="status"></p><h4>前一次寫入紀錄</h4><p id="ten-prior-record" role="status"></p></div><p id="ten-result" class="result" role="status"></p></div><p>不操作也能理解：取得貼紙並不會移動包包。若包包還在活動室，卻明知如此而寫成已歸還，後來真的歸還也不會使先前的話變成如實。若當時確實如實寫了尚未交回，後來位置改變，舊紀錄並非因此變成故意說謊；應另外更新。這個虛構示意只比較物品與紀錄，不判定人的全部德行、清淨或功德。</p><p class="small">原典依據：不取未給之物與不故意妄語，AN 10.176 '+tenCourseLink(tenRows.find(r=>r.key==="steal").readings[0].wholesome)+'、'+tenCourseLink(tenRows.find(r=>r.key==="lie").readings[0].wholesome)+'；《雜阿含》1039 '+tenCourseLink(tenRows.find(r=>r.key==="steal").readings[1].wholesome)+'、'+tenCourseLink(tenRows.find(r=>r.key==="lie").readings[1].wholesome)+'。紀錄保留與更新流程是現代情境設計，不是古經的行政規定。</p>';
 const first='<section id="ten" class="chapter theme-storybook"><div class="container"><h2>只把手洗乾淨，就代表行為清淨了嗎？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><h3>不同傳本的細節</h3><p>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><div class="story-subgrid">'+cards+'</div><div class="play"><h3>動手探索｜包包與紀錄</h3>'+game+'</div><div id="source-6" class="source-door"><a class="button secondary" href="./history-research.html#ten-deeds-research">共同早期原典、十項定位與異文</a></div></div></section>';
 const research='<section id="ten-deeds-research" class="research-sec wide"><div class="container"><h2>十善與不善業｜巴利、漢譯原典對讀</h2><p><a class="button secondary" href="./index.html#ten">返回第一篇故事與操作</a></p>'+renderQualifiedClaim(tenClaim,tenWitnesses)+'<h3>十項行為的正反對讀定位</h3><p>下列是研究者自撰白話，不是逐字原文。每個條目分列三份完整正文的善與不善段落；《雜阿含》1042 採首末省略，故不將未明列的中間項目硬配成逐條原文。</p><div class="story-subgrid">'+cards+'</div>'+renderTenSupplement(tenClaim,tenWitnesses)+'</div></section>';
 return {first,research,script:"("+installTenDeeds.toString()+")();\n"};
}


// R9 batch 131: bounded shared money rule; no modern case adjudication.
const moneyClaim=r9Claim("C11-008-R9-01");
const moneyWitnesses=[r9Evidence("E11-MONEY-pali"),r9Evidence("E11-MONEY-dharm"),r9Evidence("E11-MONEY-mahi"),r9Evidence("E11-MONEY-sarva"),r9Evidence("E11-MONEY-maha"),r9Evidence("E11-MONEY-mula")];

function installMoney(witnesses){
 const root=document.getElementById("vinaya-money-comparison");
 if(!root||!root.querySelector("#money-version"))return;
 const q=s=>root.querySelector(s);
 let place="donor";
 const notes=new Map(witnesses.map(w=>[w.key,w]));
 function paint(){
  const w=notes.get(q("#money-version").value);
  q("#money-coin").setAttribute("transform",place==="direct"?"translate(100 0)":place==="proxy"?"translate(200 0)":"translate(0 0)");
  q("#money-place").textContent=place==="direct"?"錢已交到比丘手中。":place==="proxy"?"錢已由他人代比丘收取。":"錢仍由施主保管，尚未交付。";
  q("#money-interpretation").textContent=place==="donor"?"尚未發生收受或代收。這不是對其他行為的戒律裁決。":place==="direct"?"本情境已發生直接收取；請比對所選律本的條件。":"改由他人代取，並沒有把所選律本中的代收條款消除。請比對適用條件。";
  q("#money-note").textContent=w.support;q("#money-locator").textContent=w.locator;q("#money-link").href=w.url;
  q("#money-direct").disabled=place!=="donor";q("#money-proxy").disabled=place!=="donor";q("#money-undo").disabled=place==="donor";
 }
 q("#money-version").addEventListener("change",paint);
 q("#money-direct").addEventListener("click",()=>{if(place==="donor")place="direct";paint()});
 q("#money-proxy").addEventListener("click",()=>{if(place==="donor")place="proxy";paint()});
 q("#money-undo").addEventListener("click",()=>{place="donor";paint()});
 q("#money-reset").addEventListener("click",()=>{place="donor";q("#money-version").value="pali";paint()});
 paint();
}
function buildMoneySection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-money-comparison"')&&historyHtml.includes('id="s-vinaya-money-comparison"')&&claims.some(c=>c.id==="C11-008")&&evidence.some(e=>e.id==="E39"),"S11_REAL_MONEY_ROUTE");
 const p=projectQualifiedClaim(moneyClaim,moneyWitnesses);
 const opts=moneyWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const art='<svg viewBox="0 0 320 132" width="100%" role="img" aria-label="施主、比丘與代收人三處的錢幣位置示意"><g fill="none" stroke="currentColor">'+[10,110,210].map(x=>'<rect x="'+x+'" y="10" width="100" height="112" rx="8"/>').join("")+'</g><g fill="currentColor" font-size="13" text-anchor="middle"><text x="60" y="32">施主</text><text x="160" y="32">比丘</text><text x="260" y="32">代收人</text></g><g id="money-coin" transform="translate(0 0)"><circle cx="60" cy="78" r="20" fill="#caa260" stroke="currentColor"/><circle cx="60" cy="78" r="11" fill="none" stroke="#614b29" stroke-width="2"/></g></svg>';
 const notes='<details class="story-more"><summary>六個傳承的條文、差異及原典</summary><div class="story-subgrid">'+moneyWitnesses.map(w=>'<article class="story-subbox" id="money-source-'+esc(w.key)+'"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div></details>';
 const story='<div id="vinaya-money-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的財物路徑桌：把同一枚錢交給本人或請人代收，觀察物品到了哪裡，再切換律本核對。取回只代表撤回本桌的模擬，不代表現實中的違犯已消除。</p><div class="r83-workbench js-only"><label for="money-version">查看哪部律？</label><select id="money-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select>'+art+'<div class="controls"><button type="button" id="money-direct">交給比丘</button><button type="button" id="money-proxy">請他人代比丘收取</button><button type="button" id="money-undo">撤回本次示意</button><button type="button" id="money-reset">重新探索</button></div><p id="money-place" class="result" role="status"></p><p id="money-interpretation" role="status"></p><p id="money-note"></p><p><a id="money-link" href="'+esc(moneyWitnesses[0].url)+'">所選律文</a>：<span id="money-locator"></span></p></div>'+notes+'<div class="source-door" id="s-vinaya-money-comparison"><a class="button secondary" href="./history-research.html#c11-008">六傳承金銀戒原典與異文</a></div></div>';
 const research='<section id="c11-008" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-money-comparison">返回故事與操作</a></p><div id="e39">'+renderQualifiedClaim(moneyClaim,moneyWitnesses)+'</div></div></section>';
 return {story,research,script:"("+installMoney.toString()+")("+JSON.stringify(publicWitnessRecords(moneyClaim,moneyWitnesses))+");\n"};
}


// R9 batch 132: shared jurisdiction of communal acts, separate version-specific rules.
const simaClaim=r9Claim("C11-011-R9-01");
const simaWitnesses=[r9Evidence("E11-SIMA-pali"),r9Evidence("E11-SIMA-dharm"),r9Evidence("E11-SIMA-mahi"),r9Evidence("E11-SIMA-sarva"),r9Evidence("E11-SIMA-maha"),r9Evidence("E11-SIMA-mula")];

function installSima(witnesses){
 const root=document.getElementById("vinaya-sima-comparison");if(!root||!root.querySelector("#sima-version"))return;
 const q=s=>root.querySelector(s),wm=new Map(witnesses.map(w=>[w.key,w]));
 let old=true,overlap=false;
 function paint(){
  const w=wm.get(q("#sima-version").value);
  q("#sima-old").setAttribute("opacity",old?"1":"0");
  q("#sima-new").setAttribute("transform",overlap?"translate(-88 0)":"translate(0 0)");
  q("#sima-overlap").setAttribute("opacity",old&&overlap?"1":"0");
  q("#sima-result").textContent=!old?"舊界圖層已收起；畫面不是實際解界或結界作法。":overlap?"兩個圖層現在相涉。請核對所選律文；不同傳承的具體規則與適用情境不可混同。":"兩個圖層現在分離；這不表示作法的其他條件都已符合。";
  q("#sima-note").textContent=w.support;q("#sima-locator").textContent=w.locator;q("#sima-link").href=w.url;
  q("#sima-shift").disabled=overlap;q("#sima-separate").disabled=!overlap;
  q("#sima-remove").disabled=!old;q("#sima-restore").disabled=old;
 }
 q("#sima-version").addEventListener("change",paint);
 q("#sima-shift").addEventListener("click",()=>{overlap=true;paint()});
 q("#sima-separate").addEventListener("click",()=>{overlap=false;paint()});
 q("#sima-remove").addEventListener("click",()=>{old=false;paint()});
 q("#sima-restore").addEventListener("click",()=>{old=true;paint()});
 q("#sima-reset").addEventListener("click",()=>{old=true;overlap=false;q("#sima-version").value="pali";paint()});
 paint();
}
function buildSimaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-sima-comparison"')&&historyHtml.includes('id="s-vinaya-sima"')&&claims.some(c=>c.id==="C11-011")&&evidence.some(e=>e.id==="E45"),"S11_REAL_SIMA_ROUTE");
 const p=projectQualifiedClaim(simaClaim,simaWitnesses);
 const opts=simaWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const art='<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="舊界與候選新界的平面相涉示意"><g id="sima-old" opacity="1"><rect x="12" y="24" width="130" height="125" rx="9" fill="#688c6d" fill-opacity=".25" stroke="currentColor" stroke-width="2"/><text x="22" y="45" font-size="13" fill="currentColor">舊界圖層</text><path d="M34 94 L58 75 L82 94 M40 94 H76 V121 H40Z" fill="#b99a61" stroke="currentColor"/></g><g id="sima-new" transform="translate(0 0)"><rect x="174" y="24" width="130" height="125" rx="9" fill="#c69b59" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-dasharray="7 4"/><text x="210" y="45" font-size="13" fill="currentColor">候選新界</text><path d="M220 94 L244 75 L268 94 M226 94 H262 V121 H226Z" fill="#b99a61" stroke="currentColor"/></g><g id="sima-overlap" opacity="0"><rect x="86" y="24" width="56" height="125" fill="#c35d42" fill-opacity=".45" stroke="#ac462e" stroke-width="2"/><text x="114" y="163" font-size="12" text-anchor="middle" fill="currentColor">相涉區</text></g></svg>';
 const notes='<details class="story-more"><summary>六傳承原典與不同的界域條件</summary><div class="story-subgrid">'+simaWitnesses.map(w=>'<article class="story-subbox" id="sima-source-'+esc(w.key)+'"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div></details>';
 const story='<div id="vinaya-sima-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的界域工作桌：把候選圖層移近或移遠，暫收舊圖層或恢復，觀察相涉區與各傳本規定。收起圖層不是施行古代解界。</p><div class="r83-workbench js-only"><label for="sima-version">查看哪部律？</label><select id="sima-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select>'+art+'<div class="controls"><button id="sima-shift" type="button">將候選新界移近</button><button id="sima-separate" type="button">移回分離位置</button><button id="sima-remove" type="button">暫收舊界圖層</button><button id="sima-restore" type="button">恢復舊界圖層</button><button id="sima-reset" type="button">重新探索</button></div><p id="sima-result" class="result" role="status"></p><p id="sima-note"></p><p><a id="sima-link" href="'+esc(simaWitnesses[0].url)+'">所選律文</a>：<span id="sima-locator"></span></p></div>'+notes+'<div class="source-door" id="s-vinaya-sima"><a class="button secondary" href="./history-research.html#c11-011">六傳承結界原典與異文</a></div></div>';
 const research='<section id="c11-011" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-sima-comparison">返回故事與操作</a></p><div id="e45">'+renderQualifiedClaim(simaClaim,simaWitnesses)+'</div></div></section>';
 return {story,research,script:"("+installSima.toString()+")("+JSON.stringify(publicWitnessRecords(simaClaim,simaWitnesses))+");\n"};
}



// R9 batch 134: five quorum tables and a separately bounded partial sixth witness.
const quorumClaim=r9Claim("C11-010-R9-01");
const quorumWitnesses=[r9Evidence("E11-QUORUM-pali"),r9Evidence("E11-QUORUM-dharm"),r9Evidence("E11-QUORUM-mahi"),r9Evidence("E11-QUORUM-maha"),r9Evidence("E11-QUORUM-mula")];
const quorumActions=[
  {
    "key": "center",
    "label": "中地受具足戒"
  },
  {
    "key": "border",
    "label": "邊地受具足戒"
  },
  {
    "key": "invite",
    "label": "僧眾自恣作法"
  },
  {
    "key": "restore",
    "label": "出罪（特定僧殘處分）"
  },
  {
    "key": "forfeit",
    "label": "尼薩耆（捨墮）"
  }
];
const quorumPartial=projectResearchOnlyNote(quorumClaim,quorumWitnesses);
function installQuorum(witnesses,actions){
 const root=document.getElementById("vinaya-quorum-comparison");if(!root||!root.querySelector("#quorum-version"))return;
 const q=s=>root.querySelector(s),wm=new Map(witnesses.map(w=>[w.key,w])),am=new Map(actions.map(a=>[a.key,a]));
 let count=4,excluded=0;
 function paint(){
  const w=wm.get(q("#quorum-version").value),a=am.get(q("#quorum-act").value),required=w.thresholds[a.key],eligible=count-(excluded?1:0);
  for(const g of root.querySelectorAll("[data-quorum-seat]")){
   const n=Number(g.dataset.quorumSeat),state=n>count?"empty":n===excluded?"excluded":"qualified";
   g.setAttribute("data-state",state);g.setAttribute("opacity",state==="empty"?".35":"1");
   const dot=g.querySelector("circle");dot.setAttribute("fill",state==="excluded"?"#b77b41":state==="qualified"?"#669c83":"none");dot.setAttribute("fill-opacity",state==="empty"?"0":".42");dot.setAttribute("stroke-dasharray",state==="excluded"?"3 2":"none");
  }
  q("#quorum-count").textContent="在場示意 "+count+" 人；其中 "+(excluded?1:0)+" 席假設不計入；可計入定數 "+eligible+" 人。";
  q("#quorum-exclude").textContent=excluded?"恢復該席計入":"假設最後一席不計入";q("#quorum-exclude").setAttribute("aria-pressed",String(Boolean(excluded)));
  q("#quorum-add").disabled=count===20;q("#quorum-remove").disabled=count===1;
  for(const b of root.querySelectorAll("[data-quorum-count]"))b.setAttribute("aria-pressed",String(Number(b.dataset.quorumCount)===count));
  q("#quorum-result").textContent=a.label+"｜"+(required===null?"此指定總表未單獨列明此項定數；保留待查，不從省略推定作法。":eligible<required?"所列 "+required+" 人定數未達：尚差 "+(required-eligible)+" 人。":"達到該總表所列 "+required+" 人門檻；仍須另查資格、界域、作法與其他條件。不是效力認證。");
  q("#quorum-note").textContent=w.support;q("#quorum-locator").textContent=w.locator;q("#quorum-link").href=w.url;
 }
 function setCount(n){count=n;if(excluded>count)excluded=0;paint()}
 q("#quorum-version").addEventListener("change",paint);q("#quorum-act").addEventListener("change",paint);
 for(const b of root.querySelectorAll("[data-quorum-count]"))b.addEventListener("click",()=>setCount(Number(b.dataset.quorumCount)));
 q("#quorum-add").addEventListener("click",()=>{if(count<20)setCount(count+1)});
 q("#quorum-remove").addEventListener("click",()=>{if(count>1)setCount(count-1)});
 q("#quorum-exclude").addEventListener("click",()=>{excluded=excluded?0:count;paint()});
 q("#quorum-reset").addEventListener("click",()=>{count=4;excluded=0;q("#quorum-version").value="pali";q("#quorum-act").value="center";paint()});paint();
}
function buildQuorumSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-quorum-comparison"')&&historyHtml.includes('id="s-vinaya-quorum"')&&claims.some(c=>c.id==="C11-010")&&evidence.some(e=>e.id==="E41"),"S11_REAL_QUORUM_ROUTE");
 const p=projectQualifiedClaim(quorumClaim,quorumWitnesses);
 const opts=quorumWitnesses.map(w=>'<option value="'+esc(w.key)+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const acts=quorumActions.map(a=>'<option value="'+esc(a.key)+'">'+esc(a.label)+'</option>').join("");
 const art='<svg viewBox="0 0 320 160" width="100%" role="img" aria-label="二十個假設會議席位；綠色表示可計入，橙色虛線為假設不計入，淡色為空位">'+Array.from({length:20},(_,i)=>{const x=32+(i%5)*64,y=20+Math.floor(i/5)*40;return '<g data-quorum-seat="'+(i+1)+'" data-state="empty" opacity=".35"><circle cx="'+x+'" cy="'+y+'" r="17" stroke="currentColor" stroke-width="1.5" fill="none"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" fill="currentColor">'+(i+1)+'</text></g>'}).join("")+'</svg>';
 const presets=[4,5,10,20].map(n=>'<button type="button" data-quorum-count="'+n+'">'+n+' 人</button>').join("");
 const partial='<aside id="quorum-sarva-partial" data-scope="PENDING" class="story-subbox"><h4>第六傳承：局部已核，總表待查</h4><p>'+esc(quorumPartial.support)+'</p><p><a href="'+esc(quorumPartial.url)+'">'+esc(quorumPartial.title)+'｜'+esc(quorumPartial.locator)+'</a></p><p class="small">'+esc(quorumPartial.version)+'；古代律文定位與自撰摘要。</p></aside>';
 const summary='<details class="story-more"><summary>五個總表的各本原典、定數與差異</summary><div class="story-subgrid">'+quorumWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.transmissionLabel)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("")+'</div></details><aside id="quorum-sarva-partial" class="story-subbox" data-r9-research-route="PENDING"><h4>第六傳承：總表仍待查</h4><p>尚未取得可比較的完整定數總表，不列入這裡的五本共同判準或操作選項。<a href="./history-research.html#quorum-sarva-partial">到研究頁查看局部原典與待查界線</a>。</p></aside>';
 const story='<div id="vinaya-quorum-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>現代虛構的會議席位桌：加入或移除席位，假設其中一席不能計入定數，切換傳本及作法，觀察門檻如何改變。這不是古代法式。</p><div class="r83-workbench js-only"><label for="quorum-version">哪一部律？</label><select id="quorum-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><label for="quorum-act">哪一項作法？</label><select id="quorum-act" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+acts+'</select>'+art+'<div class="controls" role="group" aria-label="設定在場人數">'+presets+'<button type="button" id="quorum-add">加入一席</button><button type="button" id="quorum-remove">移除最後一席</button><button type="button" id="quorum-exclude" aria-pressed="false">假設最後一席不計入</button><button type="button" id="quorum-reset">重新探索</button></div><p id="quorum-count" role="status"></p><p id="quorum-result" class="result" role="status"></p><p id="quorum-note"></p><p><a id="quorum-link" href="'+esc(quorumWitnesses[0].url)+'">所選律文</a>：<span id="quorum-locator"></span></p></div>'+summary+'<div id="s-vinaya-quorum" class="source-door"><a class="button secondary" href="./history-research.html#c11-010">羯磨五個總表、原典及局部見證</a></div></div>';
 const research='<section id="c11-010" class="research-sec wide"><div class="container"><h2>'+esc(p.statement)+'</h2><p><a class="button secondary" href="./history.html#vinaya-quorum-comparison">返回故事與操作</a></p><div id="e41">'+renderQualifiedClaim(quorumClaim,quorumWitnesses)+'</div>'+partial+'</div></section>';
 return {story,research,script:"("+installQuorum.toString()+")("+JSON.stringify(publicWitnessRecords(quorumClaim,quorumWitnesses))+","+JSON.stringify(quorumActions)+");\n"};
}


// R9 batch 136: bounded DN1 / DA21 early parallel; T0021 checked but family unresolved.
const brahmaClaim=r9Claim("C00-017-R9-01");
const brahmaWitnesses=[r9Evidence("E00-BRAHMA-DN1"),r9Evidence("E00-BRAHMA-DA21")];
function projectBrahmaScenes(claim,records){
 publicWitnessRecords(claim,records);
 const meta=claim.brahmaScenes,byId=uniqueMap(records,"Brahma witnesses");
 need(Array.isArray(meta)&&meta.length===7&&new Set(meta.map(x=>x.key)).size===7&&meta.every(x=>[x.key,x.title,x.body].every(nonblank)),"R9_BRAHMA_SCENE_COVERAGE");
 const editions=["E00-BRAHMA-DN1","E00-BRAHMA-DA21"].map((id,i)=>{
  const w=byId.get(id),p=w?.brahmaReading,registered=r9Evidence(id).brahmaReading;
  need(p&&JSON.stringify(p)===JSON.stringify(registered),"R9_BRAHMA_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,p);
  need(p.rows.length===meta.length&&p.rows.every((x,j)=>x.key===meta[j].key&&[x.locator,x.start].every(nonblank)),"R9_BRAHMA_READING_COVERAGE "+id);
  return p.rows.map(x=>{
   const prefix=i===0?"DN 1:"+x.start:"T01."+x.start.replace(/^0+/,"");
   need(x.locator.startsWith(prefix)&&["","–","、"].includes(x.locator.slice(prefix.length,prefix.length+1)),"R9_BRAHMA_LOCATOR "+id);
   if(i===0){
    need(w.textKey==="DN1"&&w.url==="https://suttacentral.net/dn1/pli/ms"&&/^\d+\.\d+\.\d+$/.test(x.start),"R9_BRAHMA_EDITION "+id);
    return [x.locator,w.url+"#"+x.start];
   }
   need(w.textKey==="DA21"&&/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T01n0001_p\d{4}[abc]\d{2}$/.test(w.url)&&/^\d{4}[abc]\d{2}$/.test(x.start),"R9_BRAHMA_EDITION "+id);
   return [x.locator,w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+x.start)];
  });
 });
 return meta.map((x,i)=>[x.title,x.body,...editions[0][i],...editions[1][i]]);
}
function checkBrahmaScenes(){
 const c=brahmaClaim,w=brahmaWitnesses,out=projectBrahmaScenes(c,w);
 need(out.length===7&&JSON.stringify(out)===JSON.stringify(projectBrahmaScenes(c,[...w].reverse())),"R9_BRAHMA_ORDER");
 need(out[0][3].endsWith("#2.3.1")&&out[0][5].endsWith("_p0090b21")&&out[6][3].endsWith("#3.71.12"),"R9_BRAHMA_LINKS");
 for(const k of ["title","body","key"])expectReject(()=>projectBrahmaScenes({...c,brahmaScenes:c.brahmaScenes.map((x,i)=>i===0?{...x,[k]:"UNADMITTED_FIXTURE"}:x)},w),"R9_PUBLIC_CLAIM_MISMATCH");
 for(const [id,other] of [[0,1],[1,0]]){
  for(const k of ["start","locator","key"])expectReject(()=>projectBrahmaScenes(c,w.map((x,i)=>i===id?{...x,brahmaReading:{...x.brahmaReading,rows:x.brahmaReading.rows.map((y,j)=>j===0?{...y,[k]:"UNADMITTED_FIXTURE"}:y)}}:x)),"R9_BRAHMA_READING_MISMATCH");
  expectReject(()=>projectBrahmaScenes(c,w.map((x,i)=>i===id?{...x,brahmaReading:{...x.brahmaReading,sourceBlob:"0".repeat(40)}}:x)),"R9_BRAHMA_READING_MISMATCH");
  expectReject(()=>projectBrahmaScenes(c,w.map((x,i)=>i===id?{...x,brahmaReading:w[other].brahmaReading}:x)),"R9_BRAHMA_READING_MISMATCH");
 }
 need(!JSON.stringify(out).includes(c.researchOnlyNote.url),"R9_BRAHMA_RESEARCH_LEAK");
}
const brahmaPartial=projectResearchOnlyNote(brahmaClaim,brahmaWitnesses);
function installBrahma(){
 const root=document.getElementById("brahma-net");if(!root||!root.querySelector("#brahma-next"))return;
 const q=s=>root.querySelector(s);let step=0,record=false,assumed=false;
 function paint(){
  q("#brahma-first").setAttribute("opacity","1");
  q("#brahma-wish").setAttribute("opacity",step>=1?"1":"0");
  q("#brahma-later").setAttribute("opacity",step>=2?"1":"0");
  q("#brahma-claim-arrow").setAttribute("opacity",assumed?"1":"0");
  q("#brahma-log").setAttribute("opacity",record?"1":"0");
  q("#brahma-prev").disabled=step===0;q("#brahma-next").disabled=step===2;
  q("#brahma-inspect").disabled=step!==2||record;q("#brahma-assume").disabled=step!==2||assumed;
  q("#brahma-retract").disabled=!assumed;
  q("#brahma-state").textContent=["第一幕：第一位社團成員先到活動室。","第二幕：他心想，希望其他人來。","第三幕：另外兩位成員到達。這是先後次序，並未證明原因。"][step];
  q("#brahma-record").textContent=record?"你查到更早的紀錄：另兩人早已收到主辦人的行程通知，依通知到場。這是現代虛構案卷中原先沒看見的條件。":"較早的到場通知尚未查閱。";
  q("#brahma-result").textContent=assumed?(record?"紅色虛線仍只是待撤回的因果假設；新紀錄提供其他原因，不能用先後證成創造或控制。":"紅色虛線是你提出的因果假設，尚無證據支持；可查閱更早紀錄。"):(record?"已把先後觀察與因果推論分開；保留通知的證據，不把願望冒充原因。":"先記錄實際可見的事件，保留原因的判斷。");
 }
 q("#brahma-next").addEventListener("click",()=>{if(step<2){step++;paint()}});
 q("#brahma-prev").addEventListener("click",()=>{if(step>0){step--;record=false;assumed=false;paint()}});
 q("#brahma-inspect").addEventListener("click",()=>{if(step===2){record=true;paint()}});
 q("#brahma-assume").addEventListener("click",()=>{if(step===2){assumed=true;paint()}});
 q("#brahma-retract").addEventListener("click",()=>{assumed=false;paint()});
 q("#brahma-reset").addEventListener("click",()=>{step=0;record=false;assumed=false;paint()});paint();
}
function installBrahmaWindow(root,rows){
 if(!root||!root.querySelector("#brahma-window"))return;
 const q=s=>root.querySelector(s);let start=3,saved=null;
 function paint(){
  for(const el of root.querySelectorAll("[data-brahma-window-record]"))el.setAttribute("opacity",Number(el.dataset.brahmaWindowRecord)>=start?"1":"0");
  for(const el of root.querySelectorAll("[data-brahma-window-hidden]"))el.setAttribute("opacity",Number(el.dataset.brahmaWindowHidden)<start?"1":"0");
  q("#brahma-window-start").textContent="目前可查閱的紀錄："+(4-start)+"／4 段。未查閱的區間不能用想像補上。";
  q("#brahma-window-earlier").disabled=start===0;q("#brahma-window-later").disabled=start===3;
  q("#brahma-window-list").innerHTML=rows.slice(start).map(x=>"<li>"+x[0]+"</li>").join("");
  q("#brahma-window-conclusion").textContent=rows[start][1];
  q("#brahma-window-saved").textContent=saved===null?"尚未記下原先的觀察範圍。":"原先記下："+(4-saved)+" 段；目前："+(4-start)+" 段。"+(start<saved?"你取得了更早的紀錄，原先的推論需要重新檢視。":start>saved?"目前視窗縮小；曾讀到的較早紀錄不在本次視窗內。":"觀察範圍相同，不代表已知道所有事情。");
 }
 q("#brahma-window-earlier").addEventListener("click",()=>{if(start>0)start--;paint()});
 q("#brahma-window-later").addEventListener("click",()=>{if(start<3)start++;paint()});
 q("#brahma-window-save").addEventListener("click",()=>{saved=start;paint()});
 q("#brahma-window-reset").addEventListener("click",()=>{start=3;saved=null;paint()});
 paint();
}
function buildBrahmaSection({indexHtml}){
 need(indexHtml.includes('id="brahma-net"')&&indexHtml.includes('id="source-brahma"'),"FIRST_ACTUAL_BRAHMA_ROUTE");
 const p=projectQualifiedClaim(brahmaClaim,brahmaWitnesses);
 const brahmaScenes=projectBrahmaScenes(brahmaClaim,brahmaWitnesses);
 const detail=brahmaScenes.map(([title,body,pLoc,pId,hLoc,hId])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="'+esc(pId)+'">'+esc(pLoc)+'</a> · <a href="'+esc(hId)+'">'+esc(hLoc)+'</a></p></article>').join("");
 const windowHtml="<h3>再開一個時間窗：晚到者能知道多少？</h3><p>現代虛構紀錄。晚到者原先只能查看自己到場時的紀錄。往前逐段翻查主辦人的較早紀錄，或縮小時間窗；不是模擬回想前世。</p><div id=\"brahma-window\" class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 100\" width=\"100%\" role=\"img\" aria-label=\"現代虛構的四段時間紀錄；未查閱的區間顯示問號\"><path d=\"M20 50H300\" stroke=\"currentColor\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><g data-brahma-window-record=\"0\" opacity=\"0\"><rect x=\"8\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"#738e7e\" fill-opacity=\".18\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"43\" y=\"55\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">通知</text></g><g data-brahma-window-hidden=\"0\" opacity=\"1\"><rect x=\"8\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"currentColor\" fill-opacity=\".06\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><text x=\"43\" y=\"55\" text-anchor=\"middle\" font-size=\"18\" fill=\"currentColor\">?</text></g><g data-brahma-window-record=\"1\" opacity=\"0\"><rect x=\"86\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"#738e7e\" fill-opacity=\".18\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"121\" y=\"55\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">先到</text></g><g data-brahma-window-hidden=\"1\" opacity=\"1\"><rect x=\"86\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"currentColor\" fill-opacity=\".06\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><text x=\"121\" y=\"55\" text-anchor=\"middle\" font-size=\"18\" fill=\"currentColor\">?</text></g><g data-brahma-window-record=\"2\" opacity=\"0\"><rect x=\"164\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"#738e7e\" fill-opacity=\".18\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"199\" y=\"55\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">願望</text></g><g data-brahma-window-hidden=\"2\" opacity=\"1\"><rect x=\"164\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"currentColor\" fill-opacity=\".06\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><text x=\"199\" y=\"55\" text-anchor=\"middle\" font-size=\"18\" fill=\"currentColor\">?</text></g><g data-brahma-window-record=\"3\" opacity=\"1\"><rect x=\"242\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"#738e7e\" fill-opacity=\".18\" stroke=\"currentColor\" stroke-width=\"2\"/><text x=\"277\" y=\"55\" text-anchor=\"middle\" font-size=\"14\" fill=\"currentColor\">後到</text></g><g data-brahma-window-hidden=\"3\" opacity=\"0\"><rect x=\"242\" y=\"22\" width=\"70\" height=\"56\" rx=\"7\" fill=\"currentColor\" fill-opacity=\".06\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><text x=\"277\" y=\"55\" text-anchor=\"middle\" font-size=\"18\" fill=\"currentColor\">?</text></g></svg><p id=\"brahma-window-start\" role=\"status\"></p><div class=\"controls\"><button type=\"button\" id=\"brahma-window-earlier\">往前查一段</button><button type=\"button\" id=\"brahma-window-later\">縮回一段</button><button type=\"button\" id=\"brahma-window-save\">記下目前範圍</button><button type=\"button\" id=\"brahma-window-reset\">重置時間窗</button></div><h4>目前看到的紀錄</h4><ol id=\"brahma-window-list\"></ol><p id=\"brahma-window-conclusion\" class=\"result\" role=\"status\"></p><p id=\"brahma-window-saved\" class=\"result\" role=\"status\"></p></div><div class=\"story-subbox\"><h4>不操作也能理解：完整的虛構紀錄</h4><ol><li>主辦人發出行程通知。</li><li>甲依行程先到。</li><li>甲希望其他人來。</li><li>乙、丙到場，甲已在場。</li></ol><p>只看到最後一段，不能認定甲一直存在於此；查到願望，仍不足以確定他造成乙、丙到場；查看全部假設紀錄，才知道另有更早的通知。這只示範資訊範圍對判斷的影響，不驗證前生記憶或宗教宇宙觀。</p></div>";
 const versionNote='<p class="note">原典版本補充：巴利 <a href="https://suttacentral.net/dn1/pli/ms#2.6.1">DN 1:2.6.1–2</a> 另述先來者壽命、容色與勢力較勝，漢譯 <a href="https://cbetaonline.dila.edu.tw/zh/T01n0001_p0090c05">T01.90c05–08</a> 直接進到後來眾生轉生人間，沒有相同的比較句。本頁不把巴利這個細節當成共同敘事。</p>';

 const partial='<aside id="brahma-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：正文已讀、傳承獨立性待確認</h3><p>'+esc(brahmaPartial.support)+'</p><p><a href="'+esc(brahmaPartial.url)+'">'+esc(brahmaPartial.title)+'｜'+esc(brahmaPartial.locator)+'</a></p><p class="small">'+esc(brahmaPartial.version)+'</p></aside>';
 const art='<svg viewBox="0 0 320 170" width="100%" role="img" aria-label="虛構活動室，依操作顯示第一位到場者、願望、後來者、因果假設虛線及先前通知"><rect x="8" y="10" width="304" height="150" rx="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M242 13v144" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="4 4"/><g id="brahma-first" opacity="1"><circle cx="61" cy="60" r="13" fill="#c58d52"/><rect x="46" y="77" width="30" height="39" rx="8" fill="#c58d52"/><path d="M53 116v19m16-19v19" stroke="#c58d52" stroke-width="7" stroke-linecap="round"/></g><g id="brahma-wish" opacity="0"><rect x="80" y="20" width="64" height="28" rx="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M83 43l-9 11 16-7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="96" cy="34" r="3" fill="currentColor"/><circle cx="112" cy="34" r="3" fill="currentColor"/><circle cx="128" cy="34" r="3" fill="currentColor"/></g><g id="brahma-later" opacity="0"><circle cx="172" cy="66" r="11" fill="#4f9a91"/><rect x="159" y="81" width="26" height="36" rx="7" fill="#4f9a91"/><path d="M164 116v18m15-18v18" stroke="#4f9a91" stroke-width="6"/><circle cx="211" cy="66" r="11" fill="#4f9a91"/><rect x="198" y="81" width="26" height="36" rx="7" fill="#4f9a91"/><path d="M203 116v18m15-18v18" stroke="#4f9a91" stroke-width="6"/></g><g id="brahma-claim-arrow" opacity="0"><path d="M80 96h72m-9-6 9 6-9 6" fill="none" stroke="#d06562" stroke-width="3" stroke-dasharray="5 4"/></g><g id="brahma-log" opacity="0"><rect x="257" y="53" width="42" height="57" rx="4" fill="#e4d3a4" stroke="#8e713c"/><path d="M266 67h24m-24 9h24m-24 9h18m-18 9h20" stroke="#53421f" stroke-width="3"/><path d="M254 107l-25-5 8-7m-8 7 9 7" stroke="#4f9a91" fill="none" stroke-width="2"/></g></svg>';
 const first='<section id="brahma-net" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜先後與因果</div><h2>先到活動室，就能說後來的人都是你召來的？</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><div id="brahma-story-detail" class="story-subgrid">'+detail+'</div><p><strong>不同版本：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>現代虛構案卷：活動室的巧合</h3><p>第一位社團成員先到，心想希望有人來，其他兩人隨後到場。若只看這三件事，就畫出「想了所以他們來了」的因果箭頭，可能遺漏了更早的通知。完整案卷中，他們早已收到主辦人的行程通知，依通知而到；因此不能把願望當成已證實的原因。這個示意不是經文中的梵天場景，也不是科學實驗。</p><div class="r83-workbench js-only">'+art+'<p id="brahma-state" role="status"></p><div class="controls" role="group" aria-label="探索到場先後"><button type="button" id="brahma-prev">退回前一幕</button><button type="button" id="brahma-next">前進一幕</button><button type="button" id="brahma-assume">畫出因果假設</button><button type="button" id="brahma-inspect">查較早的通知</button><button type="button" id="brahma-retract">撤回因果假設</button><button type="button" id="brahma-reset">重新探索</button></div><p id="brahma-record"></p><p id="brahma-result" role="status"></p></div>'+windowHtml+'<div id="source-brahma" class="source-door"><a class="button secondary" href="./history-research.html#brahma-research">DN 1／長阿含21：梵天故事、網喻與各本限制</a></div></div></section>';
 const research='<section id="brahma-research" class="research-sec wide"><div class="container"><h2>梵網故事的實質共同內容及異文</h2><p><a class="button secondary" href="./index.html#brahma-net">返回故事與操作</a></p>'+renderQualifiedClaim(brahmaClaim,brahmaWitnesses)+'<div id="brahma-research-detail" class="story-subgrid">'+detail+'</div>'+versionNote+partial+'</div></section>';
 return {first,research,script:"("+installBrahma.toString()+")();\n("+installBrahmaWindow.toString()+")(document.getElementById(\"brahma-net\"),"+JSON.stringify([["主辦人發出行程通知","時間窗打開到通知：在這份虛構案卷，乙、丙早已收到通知並依通知到場。願望不再是唯一可考慮的解釋。"],["甲依行程先到","你看見甲到場的時間。先到不等於一直存在於此，更不是創造他人的證據。"],["甲希望其他人來","你也看見甲的願望，但願望與後來有人到達的先後仍不足以確認因果。"],["乙、丙到場，甲已在場","晚到者只看到甲已經在場，不能由沒看到甲到達就斷定甲永遠在此。"]])+");\n"};
}


const fruitClaim=r9Claim("C00-018-R9-01");
const fruitWitnesses=[r9Evidence("E00-FRUIT-DN2"),r9Evidence("E00-FRUIT-DA27")];
const fruitPending=projectResearchOnlyNote(fruitClaim,fruitWitnesses);
function installFruit(replay){const root=document.getElementById("path");if(!root)return;const q=s=>root.querySelector(s);let role=0,stage=0;const roles=replay.roles;function draw(){q("#fruit-role").textContent=roles[role];q("#fruit-role-note").textContent=replay.notes[role];q("#fruit-person").setAttribute("transform",stage?"translate(88 0)":"translate(0 0)");q("#fruit-work").setAttribute("opacity",stage?"0":"1");q("#fruit-robe").setAttribute("opacity",stage?"1":"0");q("#fruit-seat").setAttribute("opacity",stage===2?"1":"0");q("#fruit-king").setAttribute("transform",stage===2?"translate(0 -18)":"translate(0 0)");q("#fruit-outcome").textContent=replay.outcomes[stage];q("#fruit-next").disabled=stage===2;q("#fruit-prev").disabled=stage===0;q("#fruit-next").textContent=stage===0?"看他出家修道":"看國王如何回應";q("#fruit-servant").setAttribute("aria-pressed",String(role===0));q("#fruit-dependent").setAttribute("aria-pressed",String(role===1));}q("#fruit-servant").addEventListener("click",()=>{role=0;stage=0;draw()});q("#fruit-dependent").addEventListener("click",()=>{role=1;stage=0;draw()});q("#fruit-next").addEventListener("click",()=>{if(stage<2)stage++;draw()});q("#fruit-prev").addEventListener("click",()=>{if(stage>0)stage--;draw()});q("#fruit-reset").addEventListener("click",()=>{role=0;stage=0;draw()});draw();}
function fruitPassageUrl(w,locator,start){
 if(w.textKey==="DN2"){
  need(w.url==="https://suttacentral.net/dn2/pli/ms"&&/^DN 2:/.test(locator)&&/^\d+\.\d+$/.test(start),"R9_FRUIT_PALI_LOCATOR "+locator);
  const num=x=>{const [p,n]=x.split(".").map(Number);return p*10000+n;};
  const bounds=locator.slice(5).split("；").map(x=>x.split("–"));
  need(bounds.every(x=>x.length<=2&&x.every(y=>/^\d+\.\d+$/.test(y)))&&bounds.some(([a,b=a])=>num(a)<=num(start)&&num(start)<=num(b)),"R9_FRUIT_PALI_RANGE "+locator);
  return w.url+"#"+start;
 }
 need(w.textKey==="DA27"&&w.url==="https://cbetaonline.dila.edu.tw/zh/T01n0001_p0107a20"&&/^T01\./.test(locator)&&/^\d{4}[abc]\d{2}$/.test(start),"R9_FRUIT_HAN_LOCATOR "+locator);
 const num=(p,c,n)=>Number(p)*1000+("abc".indexOf(c)+1)*100+Number(n);
 const x=start.match(/^(\d{4})([abc])(\d{2})$/),v=num(...x.slice(1));
 const bounds=locator.slice(4).split("；").map(r=>r.match(/^(\d{3})([abc])(\d{2})(?:–(?:(\d{3})?([abc]))?(\d{2}))?$/));
 need(bounds.every(Boolean)&&bounds.some(m=>{const [,p,c,n,ep,ec,en]=m;return num(p,c,n)<=v&&v<=num(ep||p,ec||c,en||n)}),"R9_FRUIT_HAN_RANGE "+locator);
 return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
}
function projectFruitPresentation(claim,records){
 publicWitnessRecords(claim,records);
 const m=r9Claim(claim.id).fruitPresentation,keys=["moon","fear","question","servant","dependent","deeper","confession","departure"];
 need(m&&JSON.stringify(m.scenes.map(x=>x.key))===JSON.stringify(keys)&&m.scenes.every(x=>nonblank(x.title)&&nonblank(x.body)),"R9_FRUIT_SCENE_COVERAGE");
 need(m.replay&&m.replay.roles.length===2&&m.replay.notes.length===2&&m.replay.outcomes.length===3&&[...m.replay.roles,...m.replay.notes,...m.replay.outcomes].every(nonblank),"R9_FRUIT_REPLAY_COVERAGE");
 const byId=uniqueMap(records,"fruit witnesses");
 const versions=r9Claim(claim.id).witnessIds.map(id=>{
  const w=byId.get(id),r=w.fruitReading;
  need(r&&JSON.stringify(r)===JSON.stringify(r9Evidence(id).fruitReading),"R9_FRUIT_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  need(Array.isArray(r.segments)&&JSON.stringify(r.segments.map(x=>x.key))===JSON.stringify(keys),"R9_FRUIT_READING_COVERAGE "+id);
  const links=r.segments.map(x=>({loc:x.locator,url:fruitPassageUrl(w,x.locator,x.start)}));
  const q=r.ending;
  need(q&&[q.label,q.ack,q.after,q.note].every(nonblank),"R9_FRUIT_ENDING_COVERAGE "+id);
  return {links,ending:{label:q.label,ack:q.ack,after:q.after,ackUrl:fruitPassageUrl(w,q.ackLocator,q.ackStart),afterUrl:fruitPassageUrl(w,q.afterLocator,q.afterStart),note:q.note}};
 });
 need(versions.length===2,"R9_FRUIT_TWO_EDITIONS");
 return {dialogue:m.scenes.map((r,i)=>[r.title,r.body,versions[0].links[i].loc,versions[0].links[i].url,versions[1].links[i].loc,versions[1].links[i].url]),endings:versions.map(x=>x.ending),replay:m.replay};
}
function checkFruitPresentation(){
 const expected=projectFruitPresentation(fruitClaim,fruitWitnesses);
 need(JSON.stringify(projectFruitPresentation(fruitClaim,[...fruitWitnesses].reverse()))===JSON.stringify(expected),"R9_FRUIT_WITNESS_ORDER");
 for(const w of fruitWitnesses){
  const change=fields=>fruitWitnesses.map(x=>x.id===w.id?{...x,...fields}:x),r=w.fruitReading;
  for(const k of ["locator","start"]){
   const segments=[{...r.segments[0],[k]:"UNADMITTED_FIXTURE"},...r.segments.slice(1)];
   expectReject(()=>projectFruitPresentation(fruitClaim,change({fruitReading:{...r,segments}})),"R9_FRUIT_READING_MISMATCH");
  }
  for(const k of ["ack","after","ackStart","afterStart","note"])expectReject(()=>projectFruitPresentation(fruitClaim,change({fruitReading:{...r,ending:{...r.ending,[k]:"UNADMITTED_FIXTURE"}}})),"R9_FRUIT_READING_MISMATCH");
  expectReject(()=>projectFruitPresentation(fruitClaim,change({fruitReading:{...r,segments:r.segments.slice(1)}})),"R9_FRUIT_READING_MISMATCH");
  expectReject(()=>projectFruitPresentation(fruitClaim,change({fruitReading:fruitWitnesses.find(x=>x.id!==w.id).fruitReading})),"R9_FRUIT_READING_MISMATCH");
  expectReject(()=>projectFruitPresentation(fruitClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
 const p=fruitClaim.fruitPresentation;
 expectReject(()=>projectFruitPresentation({...fruitClaim,fruitPresentation:{...p,scenes:[{...p.scenes[0],body:"UNADMITTED_FIXTURE"},...p.scenes.slice(1)]}},fruitWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
 expectReject(()=>projectFruitPresentation({...fruitClaim,fruitPresentation:{...p,replay:{...p.replay,outcomes:["UNADMITTED_FIXTURE",...p.replay.outcomes.slice(1)]}}},fruitWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
}
const {dialogue:fruitDialogue,endings:fruitEndings,replay:fruitReplay}=projectFruitPresentation(fruitClaim,fruitWitnesses);
function installFruitEnding(versions,doc=document){
 const root=doc.getElementById("fruit-ending");if(!root)return;const q=s=>root.querySelector(s);let mode=0;const stages=[0,0];
 function draw(){const stage=stages[mode],v=versions[mode];q("#fruit-end-pali").setAttribute("aria-pressed",String(mode===0));q("#fruit-end-han").setAttribute("aria-pressed",String(mode===1));q("#fruit-ack-sheet").setAttribute("transform",stage>=1?"translate(0 0)":"translate(-70 0)");q("#fruit-ack-sheet").setAttribute("opacity",stage>=1?"1":".25");q("#fruit-impact-sheet").setAttribute("opacity",stage===2?"1":".25");q("#fruit-ack-text").textContent=stage>=1?v.ack:"尚未翻到王承認過失的一幕。";q("#fruit-impact-text").textContent=stage===2?v.after:"尚未翻到王離開後的一幕。";q("#fruit-ending-note").textContent=v.note;q("#fruit-ack-link").href=v.ackUrl;q("#fruit-impact-link").href=v.afterUrl;q("#fruit-ack").disabled=stage>=1;q("#fruit-impact").disabled=stage!==1;q("#fruit-end-back").disabled=stage===0;q("#fruit-end-result").textContent=stage===2?"兩段記錄同時保留：接受悔過，不等於已發生的障礙不存在。":stage===1?"已翻到悔過；還沒有讀到王離開後的結尾。":"選擇版本後，可依次重播兩幕。";}
 q("#fruit-end-pali").addEventListener("click",()=>{mode=0;draw()});q("#fruit-end-han").addEventListener("click",()=>{mode=1;draw()});q("#fruit-ack").addEventListener("click",()=>{if(stages[mode]===0)stages[mode]=1;draw()});q("#fruit-impact").addEventListener("click",()=>{if(stages[mode]===1)stages[mode]=2;draw()});q("#fruit-end-back").addEventListener("click",()=>{stages[mode]=Math.max(0,stages[mode]-1);draw()});q("#fruit-end-reset").addEventListener("click",()=>{mode=0;stages.fill(0);draw()});draw();
}
function buildFruitSection({indexHtml}){
 need(indexHtml.includes('id="path"')&&indexHtml.includes('id="source-path"'),"FIRST_ACTUAL_FRUIT_ROUTE");
 const p=projectQualifiedClaim(fruitClaim,fruitWitnesses);
 const dialogue=fruitDialogue.map(([title,body,pLoc,pUrl,hLoc,hUrl])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="'+esc(pUrl)+'">'+esc(pLoc)+'</a> · <a href="'+esc(hUrl)+'">'+esc(hLoc)+'</a></p></article>').join("");
 const ending="<div id=\"fruit-ending\" class=\"r83-workbench js-only\"><h3>結尾的兩張記錄：悔過與尚存的障礙</h3><p>依序重播經中結尾，將悔過記錄移入桌面，再翻開王離開後的記錄。切換版本時保留各自的進度；可以倒回重讀，不會評分或判定你的業報。</p><div class=\"controls\" role=\"group\" aria-label=\"選擇結尾傳本\"><button id=\"fruit-end-pali\" type=\"button\" aria-pressed=\"true\">巴利 DN 2</button><button id=\"fruit-end-han\" type=\"button\" aria-pressed=\"false\">漢譯長阿含27</button></div><svg viewBox=\"0 0 320 100\" width=\"100%\" role=\"img\" aria-label=\"兩張經文記錄分別呈現承認過失與王離開後的結尾\"><rect x=\"14\" y=\"8\" width=\"136\" height=\"75\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><rect x=\"170\" y=\"8\" width=\"136\" height=\"75\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><g id=\"fruit-ack-sheet\" opacity=\".25\"><rect x=\"23\" y=\"17\" width=\"118\" height=\"57\" rx=\"5\" fill=\"#d6bb82\" stroke=\"#70582c\"/><path d=\"M37 32h89M37 43h89M37 54h67\" stroke=\"#4e3e21\" stroke-width=\"3\"/></g><g id=\"fruit-impact-sheet\" opacity=\".25\"><rect x=\"179\" y=\"17\" width=\"118\" height=\"57\" rx=\"5\" fill=\"#b5cfc3\" stroke=\"#47695d\"/><path d=\"M193 32h89M193 43h89M193 54h67\" stroke=\"#365348\" stroke-width=\"3\"/></g><text x=\"82\" y=\"96\" font-size=\"12\" text-anchor=\"middle\" fill=\"currentColor\">悔過記錄</text><text x=\"238\" y=\"96\" font-size=\"12\" text-anchor=\"middle\" fill=\"currentColor\">離開後的記錄</text></svg><div class=\"story-subgrid\"><div class=\"story-subbox\"><h4>承認過錯</h4><p id=\"fruit-ack-text\"></p><a id=\"fruit-ack-link\" href=\""+esc(fruitEndings[0].ackUrl)+"\">這段原典</a></div><div class=\"story-subbox\"><h4>王離開以後</h4><p id=\"fruit-impact-text\"></p><a id=\"fruit-impact-link\" href=\""+esc(fruitEndings[0].afterUrl)+"\">這段原典</a></div></div><p id=\"fruit-ending-note\" class=\"small\"></p><div class=\"controls\"><button id=\"fruit-ack\" type=\"button\">翻到悔過</button><button id=\"fruit-impact\" type=\"button\">翻到王離開後</button><button id=\"fruit-end-back\" type=\"button\">倒回一幕</button><button id=\"fruit-end-reset\" type=\"button\">重置兩本</button></div><p id=\"fruit-end-result\" role=\"status\" class=\"result\"></p></div>";
 const art='<svg viewBox="0 0 320 155" width="100%" role="img" aria-label="經文假設問答示意：受王權支配者出家後，國王起身迎接並請坐"><path d="M10 139h300" stroke="currentColor" stroke-opacity=".5"/><rect x="230" y="40" width="66" height="91" rx="6" fill="#c58d52" fill-opacity=".3" stroke="#c58d52"/><g id="fruit-king"><circle cx="265" cy="56" r="13" fill="#c58d52"/><path d="M251 44l2-12 12 8 12-8 2 12" fill="#c58d52"/><rect x="249" y="72" width="32" height="43" rx="7" fill="#c58d52"/></g><g id="fruit-person" transform="translate(0 0)"><circle cx="62" cy="64" r="13" fill="#4f9a91"/><rect x="48" y="79" width="28" height="39" rx="7" fill="#4f9a91"/><path d="M54 115v22m16-22v22" stroke="#4f9a91" stroke-width="6"/><g id="fruit-work" opacity="1"><path d="M25 93h20v26H25z" fill="#998467"/><path d="M30 93v-8h10v8" stroke="#998467" fill="none" stroke-width="3"/></g><path id="fruit-robe" d="M48 82l28 28v13H48z" fill="#ba8050" opacity="0"/></g><g id="fruit-seat" opacity="0"><rect x="180" y="121" width="40" height="12" rx="4" fill="#d7b57c"/><path d="M187 132v8m26-8v8" stroke="#d7b57c" stroke-width="3"/></g></svg>';
 const first='<section id="path" class="chapter theme-storybook"><div class="container"><div class="kicker">第一篇｜現世修行成果與悔過</div><h2>國王的難題：修行今天能帶來什麼？</h2><div class="story-narrative"><p class="story-lead">一個掌握王權的人，向佛陀詢問修行的成果，最後卻說出自己的過失。以下是兩本古經的限定白話改編；各段附原典定位。</p><div id="fruit-dialogue" class="story-subgrid">'+dialogue+'</div><p><strong>不同版本：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>走進經中的兩個假設問答</h3><p>比較兩個人物原先的處境、出家修道與國王在問答中的回應。可反向重播，不以選項或分數認證修行。</p><div class="r83-workbench js-only">'+art+'<div class="controls" role="group" aria-label="選擇經中的人物"><button id="fruit-servant" type="button" aria-pressed="true">王家僕役</button><button id="fruit-dependent" type="button" aria-pressed="false">另一從屬者</button></div><p id="fruit-role"></p><p id="fruit-role-note"></p><p id="fruit-outcome" role="status"></p><div class="controls"><button id="fruit-prev" type="button">回前一幕</button><button id="fruit-next" type="button">看他出家修道</button><button id="fruit-reset" type="button">重新比較</button></div></div>'+ending+'<div id="source-path" class="source-door"><a class="button secondary" href="./history-research.html#fruit-research">DN 2／長阿含27：原典、版本異文與界限</a></div></div></section>';
 const research='<section id="fruit-research" class="research-sec wide"><div class="container"><h2>沙門果經：現世可見成果及悔過結局</h2><p><a class="button secondary" href="./index.html#path">返回故事與操作</a></p>'+renderQualifiedClaim(fruitClaim,fruitWitnesses)+'<h3>故事逐段對讀與精確原典入口</h3><div class="story-subgrid">'+dialogue+'</div><aside id="fruit-third-witness" data-scope="PENDING" class="story-subbox"><h3>單行古譯正文已讀，獨立性及細目待查</h3><p>'+esc(fruitPending.support)+'</p><p><a href="'+esc(fruitPending.url)+'">'+esc(fruitPending.title)+'｜'+esc(fruitPending.locator)+'</a></p><p class="small">'+esc(fruitPending.version)+'</p></aside></div></section>';
 return {first,research,script:"("+installFruit.toString()+")("+JSON.stringify(fruitReplay)+");\n("+installFruitEnding.toString()+")("+JSON.stringify(fruitEndings)+");\n"};
}


const sufferingClaim=r9Claim("C00-019-R9-01");
const sufferingWitnesses=[r9Evidence("E00-SIVAKA-SN3621"),r9Evidence("E00-SIVAKA-SA977")];
function projectSivakaReading(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).sivakaScenes,sceneKeys=["question","known-conditions","other-causes","ending"];
 need(Array.isArray(meta)&&JSON.stringify(meta.map(r=>r.key))===JSON.stringify(sceneKeys)&&meta.every(r=>nonblank(r.title)&&nonblank(r.body)),"R9_SIVAKA_SCENE_META");
 const byId=uniqueMap(records,"sivaka reading witnesses");
 const editions=["E00-SIVAKA-SN3621","E00-SIVAKA-SA977"].map((id,n)=>{
  const w=byId.get(id),r=w?.sivakaReading,registered=r9Evidence(id);
  need(r&&JSON.stringify(r)===JSON.stringify(registered.sivakaReading),"R9_SIVAKA_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,r);
  const expected=n===0?["bile","phlegm","wind","combined","season","care","external","kamma"]:["wind","phlegm","saliva","equal","self","other","season"];
  need(nonblank(r.title)&&nonblank(r.intro)&&Array.isArray(r.segments)&&JSON.stringify(r.segments.map(x=>x.key))===JSON.stringify(expected)&&r.segments.every(x=>nonblank(x.label))&&Array.isArray(r.scenes)&&JSON.stringify(r.scenes.map(x=>x.key))===JSON.stringify(sceneKeys),"R9_SIVAKA_READING_COVERAGE "+id);
  function locate(locator){
   if(n===0){
    const m=locator.match(/^SN 36\.21:((?:[1-5])\.\d+)(?:–\d+)?(?:、3\.1–15)?$/);
    need(m&&w.textKey==="SN36.21"&&w.url==="https://suttacentral.net/sn36.21/pli/ms","R9_SIVAKA_PALI_LOCATOR "+locator);
    return w.url+"#"+m[1];
   }
   const m=locator.match(/^T02\.(252c(?:1[2-9]|2[0-9])|253a(?:0[1-9]|1[0-9]|2[0-5]))(?:–(?:253a(?:0[1-9]|1[0-9]|2[0-5])|\d{2}))?$/);
   need(m&&w.textKey==="SA977"&&w.url==="https://cbetaonline.dila.edu.tw/zh/T02n0099_p0252c12","R9_SIVAKA_HAN_LOCATOR "+locator);
   return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+m[1]);
  }
  return {title:r.title,intro:r.intro,rows:r.segments.map(x=>({label:x.label,loc:x.locator,url:locate(x.locator)})),scenes:r.scenes.map(x=>({loc:x.locator,url:locate(x.locator)})),researchNote:r.researchNote?{body:r.researchNote.body,loc:r.researchNote.locator,url:locate(r.researchNote.locator)}:null};
 });
 need(!editions[0].researchNote&&nonblank(editions[1].researchNote?.body),"R9_SIVAKA_NOTE_EDITION");
 return {scenes:meta.map((r,i)=>({...r,pali:editions[0].scenes[i],han:editions[1].scenes[i]})),lists:editions.map(({title,intro,rows})=>({title,intro,rows})),hanNote:editions[1].researchNote};
}
const intentionClaim=r9Claim("C00-020-R9-01");
const intentionWitnesses=[r9Evidence("E00-INTENT-AN663"),r9Evidence("E00-INTENT-MA111")];
const sivakaPending=projectResearchOnlyNote(sufferingClaim,sufferingWitnesses);
function installMeritCases(caseData){
 const root=document.getElementById("myths");if(!root||!root.querySelector("#myth-inspect"))return;
 const q=s=>root.querySelector(s),fresh=()=>({stage:0,unsupported:false,supported:false});let active="box",states={box:fresh(),weather:fresh(),unknown:fresh()},donated=false;
 let message="draft";
 function paint(){
 const cur=states[active],info=caseData[active],inspected=cur.stage>0;
 for(const el of root.querySelectorAll("[data-myth-case-art]"))el.setAttribute("opacity",el.dataset.mythCaseArt===active?"1":"0");
 q("#myth-incident").setAttribute("opacity",active==="box"&&inspected?"1":"0");
 q("#myth-weather-incident").setAttribute("opacity",active==="weather"&&inspected?"1":"0");
 q("#myth-unknown-incident").setAttribute("opacity",active==="unknown"&&inspected?"1":"0");
 q("#myth-arrow").setAttribute("opacity",cur.unsupported?"1":"0");
 q("#myth-help-mark").setAttribute("opacity",cur.supported?"1":"0");
 for(const b of root.querySelectorAll("[data-myth-case]"))b.setAttribute("aria-pressed",String(b.dataset.mythCase===active));
 q("#myth-inspect").disabled=inspected;q("#myth-inspect-more").disabled=cur.stage!==1;q("#myth-attribute").disabled=cur.unsupported;q("#myth-withdraw").disabled=!cur.unsupported;q("#myth-help").disabled=cur.supported;
 q("#myth-case-report").textContent=info.report;
 q("#myth-observation").textContent=inspected?"案卷："+info.clue+(cur.stage===2?" "+info.more:" 仍可查閱紀錄的缺口。"):"尚未查閱事件紀錄；原因未知。";
 q("#myth-verdict").textContent=cur.unsupported?"虛線是「必然因宿業」的推論；現有紀錄不足以證明，不能用它責怪當事人。":inspected?info.boundary+" 未知部分仍未知；不以宗教說法替代醫療。":"暫不判定原因，可先查事件紀錄。";
 q("#myth-help-result").textContent=cur.supported?info.help+" 這是協助紀錄，不是療效。":"即使原因未知，也可以先詢問當事人的需要。";
 q("#myth-case-log").textContent="本案：已讀 "+cur.stage+"／2 段紀錄；"+(cur.unsupported?"尚未撤回武斷推論":"未保留武斷推論")+"；"+(cur.supported?"已詢問協助需要":"尚未詢問協助需要")+"。";
 const sent=message==="sent"||message==="corrected";
 const corrected=message==="corrected";
 const messageLabel={draft:"待處理草稿",discarded:"草稿已放棄",sent:"已送出",corrected:"已送出"}[message];
 const outcome={
   draft:"你看到隔壁據點的簽收紀錄，知道草稿內容不實。現在可以放棄草稿，或模擬照樣送出。",
   discarded:"草稿已放棄。群組沒有收到這則訊息，物資的交付狀態照舊。",
   sent:"原訊息已出現在群組，現在還可以另外送出更正。",
   corrected:"群組已收到更正，也保留原訊息。有人是否已轉傳，這份紀錄沒有資料。"
 };
 q("#myth-box").setAttribute("transform",donated?"translate(94 0)":"translate(0 0)");
 q("#myth-message").setAttribute("opacity",sent?"1":"0");
 q("#myth-correction").setAttribute("opacity",corrected?"1":"0");
 q("#myth-donate").disabled=donated;
 q("#myth-send").disabled=message!=="draft";
 q("#myth-discard").disabled=message!=="draft";
 q("#myth-repair").disabled=message!=="sent";
 q("#myth-ledger").textContent="物資："+(donated?"已交付":"尚未交付")+"；虛假訊息："+messageLabel+"；更正："+(corrected?"已另行送出":"尚未送出")+"。";
 q("#myth-action-result").textContent=outcome[message];
 }
 for(const b of root.querySelectorAll("[data-myth-case]"))b.addEventListener("click",()=>{active=b.dataset.mythCase;paint()});
 q("#myth-inspect").addEventListener("click",()=>{if(states[active].stage===0)states[active].stage=1;paint()});
 q("#myth-inspect-more").addEventListener("click",()=>{if(states[active].stage===1)states[active].stage=2;paint()});
 q("#myth-attribute").addEventListener("click",()=>{states[active].unsupported=true;paint()});
 q("#myth-withdraw").addEventListener("click",()=>{states[active].unsupported=false;paint()});
 q("#myth-help").addEventListener("click",()=>{states[active].supported=true;paint()});
 q("#myth-case-reset").addEventListener("click",()=>{states[active]=fresh();paint()});
 q("#myth-donate").addEventListener("click",()=>{donated=true;paint()});
 q("#myth-send").addEventListener("click",()=>{if(message==="draft")message="sent";paint()});
 q("#myth-discard").addEventListener("click",()=>{if(message==="draft")message="discarded";paint()});
 q("#myth-repair").addEventListener("click",()=>{if(message==="sent")message="corrected";paint()});
 q("#myth-reset").addEventListener("click",()=>{
   active="box";states={box:fresh(),weather:fresh(),unknown:fresh()};
   donated=false;message="draft";paint();
 });
 paint();
}

// The second chapter's three comparison tables share the admitted claim and witness records.
function meritPassageUrl(w,start){
 if(w.textKey==="AN6.63"){need(/^\d+\.\d+$/.test(start),"R9_MERIT_INTENTION_PALI");return w.url+"#"+start;}
 if(w.textKey==="MA111"){need(/^0(?:599|600)[abc]\d{2}$/.test(start),"R9_MERIT_INTENTION_HAN");return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);}
 if(w.textKey==="AN8.36"){need(start==="1.3","R9_MERIT_THREE_PALI");return w.url+"#"+start;}
 if(w.textKey==="DHP354"){need(/^354:[1-4]$/.test(start),"R9_MERIT_DHP_START");return w.url+"#dhp"+start;}
 need(["DA9","UV26.31"].includes(w.textKey)&&start===null,"R9_MERIT_FIXED_SOURCE");
 return w.url;
}
function projectMeritComparison(claim,records){
 projectQualifiedClaim(claim,records);
 need(records.length===2,"R9_MERIT_EDITION_COUNT");
 const meta=claim.meritComparison;
 need(meta&&["intention","three","dhamma"].includes(meta.kind)&&meta.rows.length==={intention:7,three:3,dhamma:5}[meta.kind]&&new Set(meta.rows.map(r=>r.key)).size===meta.rows.length,"R9_MERIT_META");
 const byId=uniqueMap(records,"merit comparison witnesses");
 const editions=claim.witnessIds.map(id=>{
  const w=byId.get(id),r=w?.meritReading;
  need(r&&JSON.stringify(r)===JSON.stringify(r9Evidence(id).meritReading),"R9_MERIT_READING_MISMATCH "+id);
  if(w.textKey==="UV26.31")need(r.editionVersion===w.version&&nonblank(r.note)&&!r.sourceBlob,"R9_MERIT_SANSKRIT_EDITION");
  else {need(nonblank(r.sourceBlob),"R9_MERIT_SOURCE_BLOB");assertSourceBlobBindings(w);}
  need(r.rows.length===meta.rows.length,"R9_MERIT_ROW_COUNT "+id);
  const link=x=>({label:(w.textKey==="AN6.63"?"AN 6.63:":w.textKey==="MA111"?"中阿含111 T01.":"")+x.locator,url:meritPassageUrl(w,x.start)});
  const rows=r.rows.map((x,i)=>{need(x.key===meta.rows[i].key&&nonblank(x.locator)&&(meta.kind==="intention"||nonblank(x.body)),"R9_MERIT_ROW "+id);
   return {body:x.body,links:[link(x),...(x.additional??[]).map(link)]};
  });
  if(r.sameTransmission)need(w.textKey==="AN8.36"&&w.independence.includes(r.sameTransmission.blob)&&r.sameTransmission.url==="https://suttacentral.net/dn33/pli/ms#1.10.83","R9_MERIT_SAME_TRANSMISSION");
  return {rows,sameTransmission:r.sameTransmission,note:r.note};
 });
 return {kind:meta.kind,rows:meta.rows.map((m,i)=>({...m,editions:editions.map(e=>e.rows[i])})),sameTransmission:editions[0].sameTransmission,note:editions[1].note};
}
function checkMeritComparisons(){
 for(const [claim,records] of [[intentionClaim,intentionWitnesses],[threeMeritClaim,threeMeritWitnesses],[dhammaGiftClaim,dhammaGiftWitnesses]]){
  const expected=projectMeritComparison(claim,records),m=claim.meritComparison;
  need(JSON.stringify(expected)===JSON.stringify(projectMeritComparison(claim,[...records].reverse())),"R9_MERIT_WITNESS_ORDER");
  expectReject(()=>projectMeritComparison({...claim,meritComparison:{...m,rows:[{...m.rows[0],title:"UNADMITTED_FIXTURE"},...m.rows.slice(1)]}},records),"R9_PUBLIC_CLAIM_MISMATCH");
  for(const w of records){
   const r=w.meritReading,change=fields=>records.map(x=>x.id===w.id?{...x,...fields}:x);
   for(const update of [{rows:r.rows.slice(1)},{rows:[{...r.rows[0],locator:"UNADMITTED_FIXTURE"},...r.rows.slice(1)]},{rows:[{...r.rows[0],start:"0.0"},...r.rows.slice(1)]},{rows:[{...r.rows[0],body:"UNADMITTED_FIXTURE"},...r.rows.slice(1)]},w.textKey==="UV26.31"?{editionVersion:"unverified"}:{sourceBlob:"0".repeat(40)},records.find(x=>x.id!==w.id).meritReading])
    expectReject(()=>projectMeritComparison(claim,change({meritReading:{...r,...update}})),"R9_MERIT_READING_MISMATCH");
   expectReject(()=>projectMeritComparison(claim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
  }
 }
}
function meritReadingLinks(links){return links.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.label)+'</a>').join(" · ");}
function renderIntentionPassages(){
 const p=projectMeritComparison(intentionClaim,intentionWitnesses);
 return '<div class="story-subgrid">'+p.rows.map(r=>
   '<article class="story-subbox"><h4>'+esc(r.title)+'</h4><p>'+esc(r.body)+'</p><p class="small">'+meritReadingLinks(r.editions.flatMap(e=>e.links))+'</p></article>').join("")+'</div>';
}
function buildMeritCases({meritHtml}){
 need(meritHtml.includes('id="myths"')&&meritHtml.includes('id="checks"')&&meritHtml.includes("SN 36.21")&&meritHtml.includes("AN 6.63"),"MERIT_ACTUAL_CAUSAL_ROUTE");
 const a=projectQualifiedClaim(sufferingClaim,sufferingWitnesses),b=projectQualifiedClaim(intentionClaim,intentionWitnesses);
 const sivakaReading=projectSivakaReading(sufferingClaim,sufferingWitnesses),sivakaScenes=sivakaReading.scenes,sivakaLists=sivakaReading.lists;
 const sivakaCases={"box":{"label":"搬箱後膝部疼痛","report":"當事人說搬箱後膝部疼痛；目前不知道完整原因。","clue":"搬箱時碰到桌角，之後說膝部疼痛。","more":"紀錄沒有醫療評估，也沒有完整身體狀況資料。","boundary":"可以保留碰撞這項線索，不能由它診斷所有疼痛來源。","help":"已詢問當事人需要什麼協助，並表示可協助尋求適當專業評估。"},"weather":{"label":"戶外活動時感到不舒服","report":"當事人說戶外活動時覺得不舒服；原因仍未知。","clue":"活動紀錄顯示當時有冷風，當事人說感覺很冷。","more":"只記到環境與當事人描述，未取得完整身體狀況或其他可能條件。","boundary":"冷風是這份案卷的可知環境線索，不是確定的病因。","help":"已詢問是否需要休息、移到較舒適處或其他協助，不保證症狀消失。"},"unknown":{"label":"沒有完整事件紀錄的不適","report":"當事人說今天感到不舒服；還沒有可用的事件線索。","clue":"現有紀錄只有當事人的描述，未記錄原因。","more":"再次查閱仍找不到足夠資料；不把缺漏當作某種原因的證據。","boundary":"不知道原因就是不知道；不能用一個宗教假設填補缺少的資料。","help":"已詢問是否需要協助，並尊重當事人的說法；沒有自稱找到原因。"}};
 const sivakaDetail='<div class="story-subgrid">'+sivakaScenes.map(({title,body,pali,han})=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="'+esc(pali.url)+'">'+esc(pali.loc)+'</a> · <a href="'+esc(han.url)+'">'+esc(han.loc)+'</a></p></article>').join("")+'</div><h3>兩本原典的條件清單不能硬湊成一張</h3><p class="note">以下是古代醫學與宗教語彙的文獻比較，不是現代病因、醫學診斷或治療建議；清單沒有一對一對應關係。</p><div class="story-subgrid">'+sivakaLists.map(group=>'<article class="story-subbox"><h3>'+esc(group.title)+'</h3><p>'+esc(group.intro)+'</p><ol>'+group.rows.map(row=>'<li>'+esc(row.label)+'｜<a href="'+esc(row.url)+'">'+esc(row.loc)+'</a></li>').join("")+'</ol></article>').join("")+'</div>';
 const sivakaResearchNote='<aside class="story-subbox"><h3>漢譯另段：心法憂苦的條件與修行道路</h3><p>'+esc(sivakaReading.hanNote.body)+' <a href="'+esc(sivakaReading.hanNote.url)+'">'+esc(sivakaReading.hanNote.loc)+'</a>。</p></aside>';
 const sivakaStatic='<div id="myth-static-cases" class="story-subgrid">'+Object.values(sivakaCases).map(info=>'<article class="story-subbox"><h4>'+esc(info.label)+'</h4><p>'+esc(info.report)+'</p><p><strong>可讀紀錄：</strong>'+esc(info.clue)+' '+esc(info.more)+'</p><p><strong>判斷界線：</strong>'+esc(info.boundary)+'</p><p><strong>可以做的事：</strong>'+esc(info.help)+'</p></article>').join("")+'</div>';

 const scene='<svg viewBox="0 0 320 142" width="100%" role="img" aria-label="三種虛構案卷；查看事件或環境紀錄後顯示線索，虛線代表未證實的宿業推論；協助記錄不是療效"><rect x="9" y="10" width="302" height="121" rx="9" fill="none" stroke="currentColor" stroke-opacity=".45"/><circle cx="70" cy="43" r="12" fill="#558c82"/><path d="M70 58v33m0-21 23 14m-23 7-15 27m15-27 22 26" stroke="#558c82" stroke-width="8" stroke-linecap="round" fill="none"/><g data-myth-case-art="box"><rect x="104" y="80" width="70" height="9" rx="3" fill="#b19061"/><path d="M113 89v32m53-32v32" stroke="#b19061" stroke-width="7"/></g><g data-myth-case-art="weather" opacity="0"><path d="M112 119h63M143 119V58m0 5-19 15m19-15 18 15" stroke="#83978a" stroke-width="5" stroke-linecap="round" fill="none"/></g><g data-myth-case-art="unknown" opacity="0"><rect x="108" y="49" width="62" height="70" rx="7" stroke="currentColor" stroke-dasharray="5 4" fill="none"/><text x="139" y="93" text-anchor="middle" font-size="28" fill="currentColor">?</text></g><g id="myth-incident" opacity="0"><circle cx="96" cy="90" r="11" fill="none" stroke="#c56b55" stroke-width="3"/><path d="M187 61h90v57h-90z" fill="#d2bb83"/><path d="M198 72h63m-63 12h51m-51 12h60" stroke="#59462d" stroke-width="3"/></g><g id="myth-weather-incident" opacity="0"><path d="M180 65h65q15 0 15-9m-86 23h92m-85 15h63q15 0 15 9" fill="none" stroke="#5b9f9e" stroke-width="4" stroke-linecap="round"/></g><g id="myth-unknown-incident" opacity="0"><rect x="187" y="61" width="90" height="57" rx="5" stroke="currentColor" stroke-dasharray="5 4" fill="none"/><text x="232" y="96" text-anchor="middle" fill="currentColor" font-size="24">?</text></g><g id="myth-help-mark" opacity="0"><circle cx="288" cy="27" r="13" fill="#397e72"/><path d="M281 27l5 5 9-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g><g id="myth-arrow" opacity="0"><path d="M270 23Q172 12 89 82" fill="none" stroke="#c56b55" stroke-width="3" stroke-dasharray="5 4"/><text x="240" y="36" font-size="12" fill="currentColor">假設？</text></g></svg>';
 const board='<svg viewBox="0 0 320 156" width="100%" role="img" aria-label="物資與訊息分開的紀錄板：箱子可送到另一端，原訊息與更正可同時存在"><path d="M10 79h300" stroke="currentColor" stroke-opacity=".4"/><rect x="139" y="12" width="165" height="58" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><g id="myth-box" transform="translate(0 0)"><rect x="48" y="27" width="46" height="37" rx="4" fill="#b99057"/><path d="M48 42h46m-23-15v15" stroke="#f2e4c9" stroke-width="3"/></g><rect x="13" y="87" width="141" height="59" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="166" y="87" width="141" height="59" rx="7" fill="none" stroke="currentColor" stroke-opacity=".5"/><g id="myth-message" opacity="0"><rect x="25" y="99" width="117" height="35" rx="6" fill="#b96259"/><text x="83" y="121" font-size="13" text-anchor="middle" fill="#fff">原訊息已送出</text></g><g id="myth-correction" opacity="0"><rect x="178" y="99" width="117" height="35" rx="6" fill="#397e72"/><text x="236" y="121" font-size="13" text-anchor="middle" fill="#fff">更正另行送出</text></g></svg>';
 const merit='<section id="myths" class="chapter theme-storybook"><div class="container"><div class="kicker">第二篇｜功德不是抵銷帳戶</div><h2>別把別人的痛苦，變成一張付款通知</h2><div class="story-narrative"><h3>尸婆的疑問：都是以前做的事造成的嗎？</h3><p class="story-lead">'+esc(a.story)+'</p><div id="sivaka-story-detail">'+sivakaDetail+'</div><p><strong>版本差異：</strong>'+esc(a.differences)+'</p><p class="note">'+esc(a.limitations)+'</p><h3>業與意向：不只看送了什麼</h3><p>'+esc(b.story)+'</p><div id="intention-story-detail">'+renderIntentionPassages()+'</div><p class="note">'+esc(b.limitations)+'</p></div><div id="checks"><h3>虛構案卷一：查得到的線索與查不到的原因</h3><p>三個獨立情境：查閱已知紀錄及缺口、檢視自己的推論、詢問當事人需要的協助。切換個案不會替其他人查到資料；原因不明仍可以提供適當協助。</p><div class="r83-workbench js-only"><div class="controls" role="group" aria-label="選擇虛構案卷">'+Object.entries(sivakaCases).map(([key,info])=>'<button type="button" data-myth-case="'+esc(key)+'">'+esc(info.label)+'</button>').join("")+'</div><p id="myth-case-report"></p>'+scene+'<div class="controls"><button id="myth-attribute" type="button">畫出宿業假設</button><button id="myth-inspect" type="button">調出事件紀錄</button><button id="myth-inspect-more" type="button">查看紀錄缺口</button><button id="myth-withdraw" type="button">撤回武斷推論</button><button id="myth-help" type="button">詢問協助需要</button><button id="myth-case-reset" type="button">重置目前個案</button></div><p id="myth-observation"></p><p id="myth-verdict" role="status"></p><p id="myth-help-result" role="status"></p><p id="myth-case-log" class="small"></p></div><h3>不操作也能理解：三份完整的虛構紀錄</h3>'+sivakaStatic+'<h3>虛構案卷二：這箱物資送到了，這則訊息呢？</h3><p>你正準備把一箱物資送到社區據點。群組裡另有一則待送的草稿：「隔壁據點昨天沒有發物資。」你親眼看過隔壁昨天的簽收紀錄，知道這句話不實。</p><p id="myth-message-static">如果送出前放棄草稿，群組收不到這句話。如果明知不實仍送出，群組會留下原訊息；事後可以另送更正，收件人會看到兩則訊息。箱子在任何一條路都能送到。案卷只記眼前做了什麼，以及群組收到什麼。</p><div class="r83-workbench js-only">'+board+'<div class="controls"><button id="myth-donate" type="button">交付物資</button><button id="myth-discard" type="button">放棄這則草稿</button><button id="myth-send" type="button">模擬送出不實訊息</button><button id="myth-repair" type="button">另行送出更正</button><button id="myth-reset" type="button">重置兩個案卷</button></div><p id="myth-ledger" class="small"></p><p id="myth-action-result" role="status"></p></div><div class="source-door"><a id="sivaka-door" class="button secondary" href="./history-research.html#sivaka-research">SN 36.21／雜阿含977 原典對讀</a> <a id="intention-door" class="button secondary" href="./history-research.html#intention-research">AN 6.63／中阿含111 原典對讀</a></div></div></div></section>';
 const intentionPending=renderBoundPrimarySupplement(intentionClaim,intentionWitnesses,"intention-t57-pending","另一漢譯的不同說法｜傳承待查");
 const research='<section id="sivaka-research" class="research-sec wide"><div class="container"><h2>尸婆問答｜非一切由宿因</h2><p><a class="button secondary" href="./merit.html#myths">返回第二篇案卷</a></p>'+renderQualifiedClaim(sufferingClaim,sufferingWitnesses)+'<div id="sivaka-research-detail">'+sivakaDetail+'</div>'+sivakaResearchNote+'<aside id="sivaka-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：傳承獨立性待確認</h3><p>'+esc(sivakaPending.support)+'</p><p><a href="'+esc(sivakaPending.url)+'">'+esc(sivakaPending.title)+'｜'+esc(sivakaPending.locator)+'</a></p><p class="small">'+esc(sivakaPending.version)+'</p></aside></div></section><section id="intention-research" class="research-sec wide"><div class="container"><h2>達梵行｜業的意向、條件與止息</h2><p><a class="button secondary" href="./merit.html#myths">返回第二篇案卷</a></p>'+renderQualifiedClaim(intentionClaim,intentionWitnesses)+'<h3>兩本經文的業論段落</h3><div id="intention-research-detail">'+renderIntentionPassages()+'</div>'+intentionPending+'</div></section>';
 return {merit,research,script:"("+installMeritCases.toString()+")("+JSON.stringify(sivakaCases)+");\n"};
}


const threeMeritClaim=r9Claim("C00-021-R9-01");
const threeMeritWitnesses=[r9Evidence("E00-THREE-AN836"),r9Evidence("E00-THREE-DA9")];
const dhammaGiftClaim=r9Claim("C00-022-R9-01");
const dhammaGiftWitnesses=[r9Evidence("E00-DHAMMA-DHP354"),r9Evidence("E00-DHAMMA-UV2631")];

function renderMeritPassages(id,kind){
 const p=kind==="three"?projectMeritComparison(threeMeritClaim,threeMeritWitnesses):projectMeritComparison(dhammaGiftClaim,dhammaGiftWitnesses);
 need(p.kind===kind,"R9_MERIT_WRONG_TABLE");
 const same=p.sameTransmission;
 return '<div id="'+esc(id)+'" class="story-subbox"><h4>'+ (kind==="three"?"三項並列｜不是功德排行榜":"五個對照項｜不是五句共同偈")+'</h4><p class="small">以下是指定正文的自撰白話及異文定位，不是逐字譯本；缺項僅指這兩份指定正文。</p>'+p.rows.map(r=>'<article class="story-narrative"><h4>'+esc(r.title)+'</h4><p>巴利本：'+esc(r.editions[0].body)+' '+meritReadingLinks(r.editions[0].links)+'</p><p>'+(kind==="three"?"漢譯本：":"梵文校本：")+esc(r.editions[1].body)+' '+meritReadingLinks(r.editions[1].links)+'</p></article>').join("")+(kind==="three"?'<p class="small">同傳承巴利 <a href="'+esc(same.url)+'">'+esc(same.title)+'</a> '+esc(same.note)+'</p>':'<p class="small">'+esc(p.note)+'</p>')+'</div>';
}
function buildMeritPractice({meritHtml}){
 need(meritHtml.includes('id="practice"')&&meritHtml.includes('id="takeaway"')&&meritHtml.includes('AN 8.36')&&meritHtml.includes('Dhp 354'),"MERIT_ACTUAL_PRACTICE_ROUTE");
 const three=projectQualifiedClaim(threeMeritClaim,threeMeritWitnesses),dhamma=projectQualifiedClaim(dhammaGiftClaim,dhammaGiftWitnesses);
 const pending=projectResearchOnlyNote(dhammaGiftClaim,dhammaGiftWitnesses);
 const merit="<section id=\"practice\" class=\"chapter theme-storybook\"><div class=\"container\"><div class=\"kicker\">第二篇｜日常修行與法施</div><h2>除了送出東西，還能做什麼？</h2><div class=\"story-narrative\"><h3>三種修福之事</h3><p class=\"story-lead\">"+esc(three.story)+"</p><p><strong>版本差異：</strong>"+esc(three.differences)+"</p><p class=\"note\">"+esc(three.limitations)+"</p>"+renderMeritPassages("three-main-detail","three")+"<h3>分享教法的意義</h3><p>"+esc(dhamma.story)+"</p><p><strong>版本差異：</strong>"+esc(dhamma.differences)+"</p><p class=\"note\">"+esc(dhamma.limitations)+"</p>"+renderMeritPassages("dhamma-main-detail","dhamma")+"</div><h3>虛構情境：社區活動結束了</h3><p>你有一箱物資、借來的工具，也遇到讓自己生氣的言論。你可以送出物資、歸還工具、練習先停一下觀察怒意，再分享前一章的教法要點。四件事可各自進行，並不相互抵銷。這是日常練習示意，不是原典故事、功德計分或心理測驗。</p><p>即使不操作，也能理解後續：鄰居收到教法卡後追問「那你就不用還工具了嗎？」你可以另行解釋三種福業事是並列的，並非交換條件；解釋與實際還工具仍是兩件事，也不知道鄰居是否已理解。</p><div id=\"practice-kit\" class=\"r83-workbench js-only\"><svg viewBox=\"0 0 320 214\" width=\"100%\" role=\"img\" aria-label=\"虛構社區活動桌：物資與工具可移交，停下觀察與教法分享分別顯示\"><rect x=\"8\" y=\"8\" width=\"304\" height=\"198\" rx=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".45\"/><path d=\"M160 18v94M18 117h284\" stroke=\"currentColor\" stroke-opacity=\".35\"/><text x=\"84\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">自己</text><text x=\"236\" y=\"30\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">鄰居</text><g id=\"practice-parcel\" transform=\"translate(0 0)\"><rect x=\"54\" y=\"43\" width=\"53\" height=\"31\" rx=\"4\" fill=\"#b99057\"/><path d=\"M54 53h53M80 43v31\" stroke=\"#f2e4c9\" stroke-width=\"3\"/></g><g id=\"practice-tool\" transform=\"translate(0 0)\"><path d=\"M58 93h39l12-11m-12 11 12 9\" stroke=\"#558c82\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"/></g><rect x=\"18\" y=\"127\" width=\"136\" height=\"67\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".4\"/><rect x=\"166\" y=\"127\" width=\"136\" height=\"67\" rx=\"6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".4\"/><g id=\"practice-space\" opacity=\"0\"><circle cx=\"43\" cy=\"160\" r=\"15\" fill=\"#397e72\"/><path d=\"M39 152v16m8-16v16\" stroke=\"#fff\" stroke-width=\"3\"/><text x=\"100\" y=\"164\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">先停一下</text></g><g id=\"practice-card\" opacity=\"0\"><rect x=\"180\" y=\"140\" width=\"109\" height=\"40\" rx=\"4\" fill=\"#b99057\"/><text x=\"234\" y=\"157\" text-anchor=\"middle\" font-size=\"11\" fill=\"#221b12\">三種修福</text><text x=\"234\" y=\"171\" text-anchor=\"middle\" font-size=\"11\" fill=\"#221b12\">不是交換條件</text></g></svg><div class=\"controls\"><button id=\"practice-gift\" type=\"button\">送出物資</button><button id=\"practice-return\" type=\"button\">歸還工具</button><button id=\"practice-pause\" type=\"button\">先停一下再回應</button><button id=\"practice-share\" type=\"button\">交給鄰居教法卡</button><button id=\"practice-clarify\" type=\"button\">回應鄰居的疑問</button><button id=\"practice-reset\" type=\"button\">重置情境</button></div><div role=\"status\"><p id=\"practice-gift-state\"></p><p id=\"practice-conduct-state\"></p><p id=\"practice-cultivate-state\"></p><p id=\"practice-share-state\"></p><p id=\"practice-dialogue\"></p></div></div><div id=\"takeaway\"><p>送出物資不會自動歸還工具；歸還工具也不表示怒意已止息；教法卡交到別人手中，不等於他已理解或修成。這些是現代教學情境的可見差別，不是經文所稱功德的數值。</p><div class=\"controls\"><a id=\"three-door\" href=\"./history-research.html#three-research\">三福業原典對讀</a><a id=\"dhamma-door\" href=\"./history-research.html#dhamma-research\">法施偈頌原典對讀</a></div></div></div></section>";
 const research='<section id="three-research"><h2>三種福業事｜限定清單</h2>'+renderQualifiedClaim(threeMeritClaim,threeMeritWitnesses)+renderMeritPassages("three-research-detail","three")+'<p><a href="./merit.html#practice">返回練習桌</a></p></section><section id="dhamma-research"><h2>法施｜早期平行偈頌</h2>'+renderQualifiedClaim(dhammaGiftClaim,dhammaGiftWitnesses)+renderMeritPassages("dhamma-research-detail","dhamma")+'<p id="dhamma-t210-pending" data-scope="PENDING">另讀'+esc(pending.title)+' <a href="'+esc(pending.url)+'">'+esc(pending.locator)+'</a>（'+esc(pending.version)+'）。古偈：'+esc(pending.quotation)+' '+esc(pending.support)+'</p><p><a href="./merit.html#practice">返回練習桌</a></p></section>';
 return {merit,research,script:"(function(){const root=document.getElementById(\"practice\");if(!root||!root.querySelector(\"#practice-kit\"))return;const q=s=>root.querySelector(s);let gift=false,conduct=false,cultivate=false,share=false,clarified=false;function paint(){q(\"#practice-parcel\").setAttribute(\"transform\",gift?\"translate(112 0)\":\"translate(0 0)\");q(\"#practice-tool\").setAttribute(\"transform\",conduct?\"translate(112 0)\":\"translate(0 0)\");q(\"#practice-space\").setAttribute(\"opacity\",cultivate?\"1\":\"0\");q(\"#practice-card\").setAttribute(\"opacity\",share?\"1\":\"0\");q(\"#practice-gift-state\").textContent=gift?\"物資已交到鄰居手中\":\"物資仍在自己手上\";q(\"#practice-conduct-state\").textContent=conduct?\"借來的工具已還給主人\":\"工具仍未歸還\";q(\"#practice-cultivate-state\").textContent=cultivate?\"已模擬停一下，觀察怒意再回應\":\"尚未模擬停下觀察\";q(\"#practice-share-state\").textContent=share?\"已把經文要點交給鄰居；理解與實踐仍是另一件事\":\"尚未分享教法卡\";q(\"#practice-gift\").disabled=gift;q(\"#practice-return\").disabled=conduct;q(\"#practice-pause\").disabled=cultivate;q(\"#practice-share\").disabled=share;q(\"#practice-clarify\").disabled=!share||clarified;q(\"#practice-dialogue\").textContent=clarified?\"你的回應：三種福業事並列，不是互相抵銷；工具要另行歸還。鄰居是否理解仍未知。\":share?\"鄰居追問：收到教法卡，那你就不用還借來的工具了嗎？\":\"教法卡還未交付，沒有鄰居的回覆。\";}q(\"#practice-gift\").addEventListener(\"click\",()=>{gift=true;paint()});q(\"#practice-return\").addEventListener(\"click\",()=>{conduct=true;paint()});q(\"#practice-pause\").addEventListener(\"click\",()=>{cultivate=true;paint()});q(\"#practice-share\").addEventListener(\"click\",()=>{share=true;paint()});q(\"#practice-clarify\").addEventListener(\"click\",()=>{if(share){clarified=true;paint()}});q(\"#practice-reset\").addEventListener(\"click\",()=>{gift=conduct=cultivate=share=clarified=false;paint()});paint()})();"};
}


// R9 batch 140: four truths and three rounds.
const truthClaim=r9Claim("C11-002-R9-01");
const truthWitnesses=[r9Evidence("E17-SN5611"),r9Evidence("E17-SA379")];
function truthAnattaLink(w,start){
 if(w.url.startsWith("https://suttacentral.net/")){need(/^\d+\.\d+$/.test(start),"R9_TRUTH_ANATTA_PALI "+w.id);return w.url+"#"+start}
 need(/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T\d{2}n\d{4}_p\d{4}[abc]\d{2}$/.test(w.url)&&/^\d{4}[abc]\d{2}$/.test(start),"R9_TRUTH_ANATTA_HAN "+w.id);return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
}
function boundTruthAnatta(records,id,field){
 const w=records.find(x=>x.id===id),canonical=r9Evidence(id);
 need(w&&w[field]&&JSON.stringify(w[field])===JSON.stringify(canonical[field]),"R9_TRUTH_ANATTA_READING "+id);
 assertPairedSourceBlob(w,w[field]);return {w,reading:w[field]};
}
function projectTruthReadings(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).truthStageMeta,keys=["recognize","task","completed"];
 need(meta.length===3&&JSON.stringify(meta.map(x=>x.key))===JSON.stringify(keys)&&meta.every((x,i)=>x.angle===i*120&&nonblank(x.label)&&nonblank(x.explain)),"R9_TRUTH_META");
 const editions=["E17-SN5611","E17-SA379"].map(id=>boundTruthAnatta(records,id,"truthReading"));
 for(const {reading:r} of editions)need(r.stages.length===3&&r.stages.every((p,i)=>p.key===keys[i]&&p.texts.length===4&&p.starts.length===4&&p.texts.every(nonblank)&&nonblank(p.locator)),"R9_TRUTH_STAGES");
 return meta.map((x,i)=>{
  const out={...x};
  for(const {w,reading:r} of editions){const p=r.stages[i],k=r.key;out[k]=p.texts;out[k+"Loc"]=p.locator;out[k+"Links"]=p.starts.map((start,n)=>({url:truthAnattaLink(w,start),label:k==="pali"?"SN 56.11:"+start:"T02."+start.slice(1),title:["苦","集","滅","道"][n]+"｜"+w.title}))}
  return out;
 });
}
const truthStages=projectTruthReadings(truthClaim,truthWitnesses);
function renderTruthRows(){
 return truthStages.map(row=>'<article class="story-subbox" data-truth-reading="'+esc(row.key)+'"><h5>'+esc(row.label)+'</h5><p>'+esc(row.explain)+'</p><ol>'+["苦","集","滅","道"].map((name,i)=>'<li><strong>'+name+'</strong><p>巴利白話：'+esc(row.pali[i])+' <a href="'+esc(row.paliLinks[i].url)+'">'+esc(row.paliLinks[i].label)+'</a></p><p>漢譯短句：'+esc(row.han[i])+' <a href="'+esc(row.hanLinks[i].url)+'">'+esc(row.hanLinks[i].label)+'</a></p></li>').join("")+'</ol><p class="small">'+esc(row.paliLoc)+'；'+esc(row.hanLoc)+'</p></article>').join("");
}

function installTruth(stages,doc=document){
 const root=doc.getElementById("four-truths");if(!root)return;
 const q=s=>root.querySelector(s);let stage=0,version="pali";
 function paint(){
  const row=stages[stage];
  q("#truth-wheel").setAttribute("transform","rotate("+row.angle+" 160 76)");
  q("#truth-stage").textContent=row.label;
  for(let i=0;i<4;i++){q("#truth-task-"+i).textContent=row[version][i];const a=q("#truth-passage-"+i),link=row[version+"Links"][i];a.href=link.url;a.textContent=link.label;a.setAttribute("aria-label",link.title+" "+link.label)}
  q("#truth-locator").textContent=row[version==="pali"?"paliLoc":"hanLoc"];
  q("#truth-pali").setAttribute("aria-pressed",String(version==="pali"));
  q("#truth-han").setAttribute("aria-pressed",String(version==="han"));
  q("#truth-status").textContent=(version==="pali"?"巴利傳本（白話意譯）":"漢譯傳本（古經短句）")+"；目前只是閱讀第"+(stage+1)+"轉，不代表已完成任何修證。";
 }
 q("#truth-next").addEventListener("click",()=>{stage=(stage+1)%stages.length;paint()});
 q("#truth-prev").addEventListener("click",()=>{stage=(stage+stages.length-1)%stages.length;paint()});
 q("#truth-pali").addEventListener("click",()=>{version="pali";paint()});
 q("#truth-han").addEventListener("click",()=>{version="han";paint()});
 q("#truth-reset").addEventListener("click",()=>{stage=0;version="pali";paint()});
 paint();
}
function buildTruthSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="s-core"')&&historyHtml.includes("SN 56.11 / SA 379")&&claims.some(c=>c.id==="C11-002")&&evidence.some(e=>e.id==="E17"),"S11_REAL_TRUTH_ROUTE");
 const p=projectQualifiedClaim(truthClaim,truthWitnesses);
 const wheel='<svg viewBox="0 0 320 152" width="100%" role="img" aria-label="三轉查讀輪，旋轉指標表示正在讀哪一轉，不表示修行成就"><circle cx="160" cy="76" r="52" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="160" cy="76" r="9" fill="#b99057"/><g id="truth-wheel" transform="rotate(0 160 76)"><path d="M160 67L160 29" stroke="#b99057" stroke-width="7" stroke-linecap="round"/><path d="M149 40L160 23L171 40" fill="#b99057"/></g><text x="160" y="15" text-anchor="middle" font-size="13" fill="currentColor">認識</text><text x="230" y="128" text-anchor="middle" font-size="13" fill="currentColor">應做</text><text x="90" y="128" text-anchor="middle" font-size="13" fill="currentColor">經文完成</text></svg>';
 const table='<div id="truth-static" class="story-narrative"><h4>不操作也能讀懂三轉十二行</h4><p>每項可直達兩本經文；漢譯第一轉合列集、滅、道，三個連結指向同一行，並非三段獨立原文。</p>'+renderTruthRows()+'</div>';
 const story='<div id="four-truths"><div class="kicker">第11站｜共同早期教法</div><h3>鹿野苑的四個問題：光知道，還不等於做到</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>轉動查讀輪，一次展開四項在該轉的文字，可在同一轉切換傳本、回看或重置。</p><div class="r83-workbench js-only">'+wheel+'<h4 id="truth-stage"></h4><ol>'+["苦","集","滅","道"].map((x,i)=>'<li><strong>'+x+'：</strong><span id="truth-task-'+i+'"></span> <a class="small" id="truth-passage-'+i+'" href="'+esc(truthStages[0].paliLinks[i].url)+'">'+esc(truthStages[0].paliLinks[i].label)+'</a></li>').join("")+'</ol><p id="truth-locator" class="small"></p><div class="controls"><button type="button" id="truth-prev">往回轉</button><button type="button" id="truth-next">轉到下一層</button><button type="button" id="truth-pali" aria-pressed="true">巴利傳本</button><button type="button" id="truth-han" aria-pressed="false">漢譯傳本</button><button type="button" id="truth-reset">重置查讀輪</button></div><p id="truth-status" role="status"></p></div>'+table+'<div id="s-core" class="source-door"><a class="button secondary" href="./history-research.html#early-core">兩傳承轉法輪原典與段落</a></div></div>';
 const research='<section id="early-core" class="research-sec wide"><div class="container"><h2>轉法輪｜四諦三轉十二行</h2><p id="c11-002">舊命題 C11-002 和 E17 涵蓋多組教法，本節僅准入重新核對的轉法輪共同段落；其餘不因舊索引而自動合格。</p><div id="e17">'+renderQualifiedClaim(truthClaim,truthWitnesses)+'</div><h3>四項各自的三轉</h3><p>漢譯第一轉保留合列形式；巴利白話不是逐字引文。</p>'+renderTruthRows()+'<p><a href="./history.html#four-truths">返回查讀輪</a></p></div></section>';
 return {story,research,script:"("+installTruth.toString()+")("+JSON.stringify(truthStages)+");\n"};
}


// R9 batch 142: qualified five aggregates across sutra and Vinaya; keep conflicting wording.
const anattaClaim=r9Claim("C11-002-R9-02");
const anattaWitnesses=[r9Evidence("E17-SN2259"),r9Evidence("E17-SA34"),r9Evidence("E17-DG-VIN"),r9Evidence("E17-MAHI-VIN"),r9Evidence("E17-MSV-VIN")];
function projectAggregateNames(claim,records){
 const names=r9Claim("C11-002-R9-02").aggregateNames;
 need(claim.id==="C11-002-R9-02"&&JSON.stringify(claim.aggregateNames)===JSON.stringify(names)&&Array.isArray(names)&&names.join("、")==="色、受、想、行、識","R9_ANATTA_NAMES");
 publicWitnessRecords(claim,records);
 return names.slice();
}
const anattaLabels=projectAggregateNames(anattaClaim,anattaWitnesses);
function projectAnattaVersions(claim,records){
 publicWitnessRecords(claim,records);
 return ["E17-SN2259","E17-SA34","E17-DG-VIN","E17-MAHI-VIN","E17-MSV-VIN"].map((id,i)=>{
  const {w,reading:r}=boundTruthAnatta(records,id,"anattaReading"),keys=id==="E17-MAHI-VIN"?["question","ending"]:["control","question","ending"];
  need(r.key===["pali","sa","dg","mahi","msv"][i]&&nonblank(r.loc)&&nonblank(r.description)&&JSON.stringify(r.passages.map(p=>p.key))===JSON.stringify(keys)&&r.passages.every(p=>nonblank(p.label)&&nonblank(p.locator)),"R9_ANATTA_PASSAGES "+id);
  return {key:r.key,label:r.label,loc:r.loc,description:r.description,passages:r.passages.map(p=>({key:p.key,label:p.label,locator:p.locator,url:truthAnattaLink(w,p.start)}))};
 });
}
const anattaVersions=projectAnattaVersions(anattaClaim,anattaWitnesses);
function renderAnattaVersions(){
 return anattaVersions.map(v=>'<article class="story-subbox" data-anatta-edition="'+esc(v.key)+'"><h4>'+esc(v.label)+'</h4><p>'+esc(v.description)+'</p>'+v.passages.map(p=>'<p class="small"><strong>'+esc(p.label)+'：</strong><a href="'+esc(p.url)+'">'+esc(p.locator)+'</a></p>').join("")+'</article>').join("");
}
function checkTruthAnattaReadings(){
 let passed=0;
 for(const [claim,records,field,project] of [[truthClaim,truthWitnesses,"truthReading",projectTruthReadings],[anattaClaim,anattaWitnesses,"anattaReading",projectAnattaVersions]]){
  const base=project(claim,records);
  need(JSON.stringify(project(claim,[...records].reverse()))===JSON.stringify(base),"R9_TRUTH_ANATTA_ORDER");
  for(const edit of [r=>{r.sourceBlob="0".repeat(40)},r=>{r.key="mutated"},r=>{(r.stages||r.passages).pop()},r=>{if(r.stages)r.stages[0].starts[0]="99.9";else r.passages[0].start="9999a99"}]){
   const changed=JSON.parse(JSON.stringify(records));edit(changed[0][field]);expectReject(()=>project(claim,changed),"R9_TRUTH_ANATTA_READING");passed++;
  }
 }
 return passed;
}

function makeAnattaModel(){
 let cool=false,held=false,light=false,earlier=null;
 function snapshot(){
  return {cool,held,light,lines:[held?(cool?"手握已冷卻的杯子":"手握仍燙的杯子"):"手離開杯子，身體未接觸杯面",held?(cool?"虛構人物報告：接觸時舒適":"虛構人物報告：觸熱而不舒服"):"虛構人物報告：沒有剛才的觸熱感",light?"虛構人物辨識：藍色杯身":"虛構人物在暗處辨成灰色",held?(cool?"虛構人物打算繼續拿著":"虛構人物打算先放下"):"虛構人物打算等一會",held?"虛構人物報告：當下注意到手與杯的接觸":"虛構人物報告：當下看見眼前杯子"]};
 }
 function act(key){
  if(key==="touch")held=true;
  if(key==="release")held=false;
  if(key==="cool")cool=true;
  if(key==="light")light=!light;
  if(key==="record")earlier=snapshot();
  if(key==="reset"){cool=held=light=false;earlier=null}
  return state();
 }
 function state(){return {current:snapshot(),earlier:earlier?{...earlier,lines:[...earlier.lines]}:null}}
 return {act,state};
}
function installAnatta(versions,createModel,doc=document){
 const root=doc.getElementById("five-aggregates");if(!root)return;
 const q=x=>root.querySelector(x),model=createModel();let version=0;
 function paint(){
  const {current,earlier}=model.state();
  q("#anatta-cup").setAttribute("transform",current.held?"translate(78 -28)":"translate(0 0)");
  q("#anatta-cup-body").setAttribute("fill",current.light?"#4e80b1":"#858b92");
  q("#anatta-steam").setAttribute("opacity",current.cool?"0":"1");
  q("#anatta-hand").setAttribute("opacity",current.held?"1":"0");
  for(let i=0;i<5;i++){q("#anatta-now-"+i).textContent=current.lines[i];q("#anatta-before-"+i).textContent=earlier?earlier.lines[i]:"尚未留存先前記錄"}
  q("#anatta-touch").disabled=current.held;q("#anatta-release").disabled=!current.held;q("#anatta-cool").disabled=current.cool;
  q("#anatta-light").setAttribute("aria-pressed",String(current.light));
  q("#anatta-status").textContent=(earlier?"先前記錄保持不變，可與當下比較。":"尚未留存先前記錄；可以先存再改變情境。")+" 內心部分是虛構人物自述，不是儀器量測。";
  const v=versions[version];q("#anatta-version").value=v.key;q("#anatta-version-text").textContent=v.description;const loc=q("#anatta-version-loc");loc.replaceChildren();v.passages.forEach((p,i)=>{if(i)loc.append(doc.createTextNode("；"));const a=doc.createElement("a");a.href=p.url;a.textContent=p.label+"（"+p.locator+"）";loc.append(a)});
 }
 for(const k of ["touch","release","cool","light","record","reset"])q("#anatta-"+k).addEventListener("click",()=>{model.act(k);if(k==="reset")version=0;paint()});
 q("#anatta-version").addEventListener("change",()=>{const index=versions.findIndex(v=>v.key===q("#anatta-version").value);if(index>=0)version=index;paint()});paint();
}
function buildAnattaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="s-core-variants"')&&historyHtml.includes('id="s-core-senior22"')&&claims.some(x=>x.id==="C11-002")&&["E17","E17B"].every(id=>evidence.some(x=>x.id===id)),"S11_REAL_ANATTA_ROUTE");
 const t102=projectResearchOnlyNote(anattaClaim,anattaWitnesses);
 const catalog=projectResearchCatalogNote(anattaClaim,anattaWitnesses,evidence);
 const p=projectQualifiedClaim(anattaClaim,anattaWitnesses);
 const drawing='<svg viewBox="0 0 320 186" width="100%" role="img" aria-label="虛構茶杯案：杯子在桌上或手中，光線改變杯色示意，熱氣可消失"><rect x="10" y="10" width="300" height="166" rx="10" fill="none" stroke="currentColor" stroke-opacity=".45"/><path d="M26 148h268" stroke="#b19061" stroke-width="7" stroke-linecap="round"/><circle cx="255" cy="44" r="19" fill="#c4aa75"/><path d="M255 65v51" stroke="#c4aa75" stroke-width="18" stroke-linecap="round"/><path id="anatta-hand" d="M247 93l-52 21" stroke="#c4aa75" stroke-width="13" stroke-linecap="round" opacity="0"/><g id="anatta-cup" transform="translate(0 0)"><g id="anatta-steam"><path d="M105 81q-11-12 0-24t0-22m19 46q-11-12 0-24t0-22" stroke="currentColor" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g><rect id="anatta-cup-body" x="82" y="92" width="65" height="48" rx="8" fill="#858b92"/><path d="M148 102q28-6 26 12t-26 12" fill="none" stroke="#858b92" stroke-width="5"/></g><text x="112" y="165" text-anchor="middle" fill="currentColor" font-size="13">茶杯</text><text x="250" y="165" text-anchor="middle" fill="currentColor" font-size="13">虛構人物</text></svg>';
 const opts=anattaVersions.map(v=>'<option value="'+esc(v.key)+'">'+esc(v.label)+'</option>').join("");
 const versionsStatic=renderAnattaVersions();
 const story='<div id="five-aggregates"><h3>五面觀察窗：同一杯茶，情境改變了什麼？</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構茶杯案</h4><p>一位人物看著熱茶。你可以先留存他的自述，再改變光線、拿起或放下杯子、讓茶冷卻。畫面顯示杯子位置與熱氣；五類記錄中，內心部分只是這位虛構人物的自述，不表示所有人都會有同樣的感受或意向。</p><div id="anatta-desk" class="r83-workbench js-only">'+drawing+'<div class="controls"><button type="button" id="anatta-record">留存當下記錄</button><button type="button" id="anatta-touch">模擬拿起杯子</button><button type="button" id="anatta-release">放回桌上</button><button type="button" id="anatta-cool">等待茶冷卻</button><button type="button" id="anatta-light" aria-pressed="false">切換光線</button><button type="button" id="anatta-reset">重置情境</button></div><p id="anatta-status" role="status"></p>'+anattaLabels.map((x,i)=>'<article class="story-subbox"><h4>'+esc(x)+'｜虛構記錄</h4><p>先前：<span id="anatta-before-'+i+'"></span></p><p>當下：<span id="anatta-now-'+i+'"></span></p></article>').join("")+'<label for="anatta-version">切換古代傳本（不改變茶杯記錄）</label><select id="anatta-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="anatta-version-text" role="status"></p><p class="small" id="anatta-version-loc"></p></div><div id="anatta-static"><h4>不用操作也可以理解</h4><p>茶杯、接觸、辨識、意向與注意情境可能改變；這個虛構示例只說明如何區分先前和當下的觀察，不用來證明經文中的宗教結論。五類術語不是五個固定器官，亦非這五項示例的全部定義。</p>'+versionsStatic+'</div><div id="s-core-variants" class="source-door"><a href="./history-research.html#anatta-research">五個經律傳本正文及異文</a></div><p id="s-core-senior22"><a href="./history-research.html#e17b">犍陀羅寫本平行線索（研究待查）</a></p></div>';
 const research='<section id="anatta-research" class="research-sec wide"><div class="container"><h2>無我相經｜五類身心與傳本異文</h2>'+renderQualifiedClaim(anattaClaim,anattaWitnesses)+'<h3>五個傳本：控制論證、問答及結語分開讀</h3>'+renderAnattaVersions()+'<aside id="e17b" data-scope="PENDING" class="story-subbox"><h3>更多平行見證：本批不增計獨立來源</h3><p>'+esc(catalog.version)+'；<a href="'+esc(catalog.url)+'">'+esc(catalog.title)+'</a>（'+esc(catalog.locator)+'；DOI '+esc(catalog.doi)+'）。'+esc(catalog.support)+' '+esc(catalog.scopeReason)+' 舊E17B保留歷史。</p><p>另實讀 <a href="'+esc(t102.url)+'">'+esc(t102.title)+' '+esc(t102.locator)+'</a>；'+esc(t102.version)+'。'+esc(t102.support)+'</p></aside><p><a href="./history.html#five-aggregates">返回五面觀察窗</a></p></div></section>';
 return {story,research,script:"("+installAnatta.toString()+")("+JSON.stringify(anattaVersions)+","+makeAnattaModel.toString()+");\n"};
}

const dependentClaim=r9Claim("C11-004-R9-01");
const dependentWitnesses=[r9Evidence("E17-SN122"),r9Evidence("E17-SA298"),r9Evidence("E33-SA296"),r9Evidence("E33-SA299")];
const dependentKeys=["無明","行","識","名色","六入","觸","受","愛","取","有","生","老死"];
function projectDependentPresentation(claim,records){
 const canonical=r9Claim("C11-004-R9-01"),p=canonical.dependentPresentation;
 need(claim.id===canonical.id&&p&&JSON.stringify(claim.dependentPresentation)===JSON.stringify(p)&&Array.isArray(p.headers)&&p.headers.length===dependentKeys.length&&p.headers.every((h,i)=>Array.isArray(h)&&h.length===2&&h[0]===dependentKeys[i]&&nonblank(h[1]))&&[p.arise,p.cease,p.staticText].every(nonblank),"R9_DEPENDENT_PRESENTATION_MISMATCH "+claim.id);
 publicWitnessRecords(claim,records);
 return p;
}
const dependentPresentation=projectDependentPresentation(dependentClaim,dependentWitnesses);
const dependentHeaders=dependentPresentation.headers;
// SA296/299 support the formula, not the SN12.2 or SA298 definition rows.
function dependentReadingUrl(w,locator){
 if(w.id==="E17-SN122"){
  const m=locator.match(/^SN12\.2:(\d+\.\d+)–\d+$/);
  need(m,"R9_DEPENDENT_PALI_LOCATOR "+locator);return w.url+"#"+m[1];
 }
 need(w.id==="E17-SA298","R9_DEPENDENT_WRONG_EDITION "+w.id);
 const m=locator.match(/^T02\.85([ab])(\d{2})–(?:85[ab])?\d{2}$/);
 need(m,"R9_DEPENDENT_HAN_LOCATOR "+locator);
 return w.url.replace(/_p0085a11$/,"_p0085"+m[1]+m[2]);
}
function projectDependentRows(claim,records,headers){
 const admitted=projectDependentPresentation(claim,records);
 need(Array.isArray(headers)&&JSON.stringify(headers)===JSON.stringify(admitted.headers),"R9_DEPENDENT_GROUP_KEYS");
 const byId=uniqueMap(records,"dependent witnesses"),keys=headers.map(h=>h[0]);
 const editions=["E17-SN122","E17-SA298"].map(id=>{
  const w=byId.get(id),registered=r9Evidence(id),rows=w?.segmentReadings;
  need(Array.isArray(rows)&&JSON.stringify(rows)===JSON.stringify(registered.segmentReadings),"R9_DEPENDENT_SEGMENT_RECORD_MISMATCH "+id);
  need(rows.length===keys.length&&new Set(rows.map(r=>r.group)).size===keys.length&&rows.every(r=>keys.includes(r.group)&&nonblank(r.locator)&&nonblank(r.answer)),"R9_DEPENDENT_SEGMENT_COVERAGE "+id);
  return new Map(rows.map(r=>[r.group,{reading:r.locator+"："+r.answer,url:dependentReadingUrl(w,r.locator)}]));
 });
 return headers.map(([key,gloss])=>[key,gloss,...editions.map(v=>v.get(key).reading),...editions.map(v=>v.get(key).url)]);
}
const dependentRows=projectDependentRows(dependentClaim,dependentWitnesses,dependentHeaders);

function makeDependentModel(){
 let mode="arise",cursor=0,counts={arise:0,cease:0};
 function state(){return {mode,cursor,count:counts[mode],arise:counts.arise,cease:counts.cease}}
 function act(k,v){
  if(k==="arise"||k==="cease"){mode=k;cursor=Math.max(0,counts[mode]-1)}
  else if(k==="next"){counts[mode]=Math.min(12,counts[mode]+1);cursor=Math.max(0,counts[mode]-1)}
  else if(k==="back"){counts[mode]=Math.max(0,counts[mode]-1);cursor=Math.max(0,counts[mode]-1)}
  else if(k==="inspect"&&Number.isInteger(v)&&v>=0&&v<12)cursor=v;
  else if(k==="reset"){mode="arise";counts={arise:0,cease:0};cursor=0}
  return state();
 }
 return {state,act}
}
function installDependent(rows,createModel,formula,doc=document){
 const root=doc.getElementById("dependent-origination");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
  const s=model.state(),r=rows[s.cursor],a=s.mode==="arise";
  for(let i=0;i<rows.length;i++){
   const t=q("#dep-tile-"+i);t.setAttribute("data-shown",String(i<s.count));t.setAttribute("fill",a?"#bb8a42":"#328369");t.setAttribute("fill-opacity",i<s.count?".32":"0");t.setAttribute("stroke-width",i===s.cursor?"3":"1");
  }
  q("#dep-arise").setAttribute("aria-pressed",String(a));q("#dep-cease").setAttribute("aria-pressed",String(!a));
  q("#dep-next").disabled=s.count===12;q("#dep-back").disabled=s.count===0;
  q("#dep-inspect").value=String(s.cursor);q("#dep-label").textContent=r[0]+"｜"+r[1];q("#dep-pali").textContent=r[2];q("#dep-han").textContent=r[3];q("#dep-pali-source").setAttribute("href",r[4]);q("#dep-han-source").setAttribute("href",r[5]);
  q("#dep-count").textContent=(a?"集起":"止息")+"：已展開 "+s.count+" / 12 個環節。"+(s.count===12?" 已讀完示意鏈，不表示現實的苦已止息。":"")+" 另一方向的查讀位置獨立保留。";
  q("#dep-formula").textContent=a?formula.arise:formula.cease;
 }
 for(const k of ["arise","cease","next","back","reset"])q("#dep-"+k).addEventListener("click",()=>{model.act(k);paint()});
 q("#dep-inspect").addEventListener("change",()=>{model.act("inspect",Number(q("#dep-inspect").value));paint()});paint();
}
function buildDependentSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0259"')&&historyHtml.includes('href="./history-research.html#c11-004"')&&claims.some(c=>c.id==="C11-004")&&["E17","E33"].every(id=>evidence.some(e=>e.id===id)),"S11_REAL_DEPENDENT_ROUTE");
 const p=projectQualifiedClaim(dependentClaim,dependentWitnesses);
 const pos=i=>{const r=Math.floor(i/4),c=i%4;return [12+(r%2===0?c:3-c)*83,12+r*61]};
 const edges=dependentRows.slice(0,-1).map((_,i)=>{const a=pos(i),b=pos(i+1);return '<path d="M'+(a[0]+34)+' '+(a[1]+20)+' L'+(b[0]+34)+' '+(b[1]+20)+'" stroke="currentColor" opacity=".25" stroke-width="2" fill="none"/>'}).join("");
 const tiles=dependentRows.map((r,i)=>{const [x,y]=pos(i);return '<g><rect id="dep-tile-'+i+'" x="'+x+'" y="'+y+'" width="68" height="40" rx="8" fill="#bb8a42" fill-opacity="0" stroke="currentColor"/><text x="'+(x+34)+'" y="'+(y+16)+'" text-anchor="middle" font-size="11" fill="currentColor">'+(i+1)+'</text><text x="'+(x+34)+'" y="'+(y+32)+'" text-anchor="middle" font-size="14" fill="currentColor">'+esc(r[0])+'</text></g>'}).join("");
 const svg='<svg viewBox="0 0 342 190" width="100%" role="img" aria-label="十二個緣起支分依序排列，逐步顯示集起或止息的文本關係">'+edges+tiles+'</svg>';
 const options=dependentRows.map((r,i)=>'<option value="'+i+'">'+(i+1)+'．'+esc(r[0])+'</option>').join("");
 const staticRows=dependentRows.map((r,i)=>'<article class="story-subbox"><h4>'+(i+1)+'．'+esc(r[0])+'｜'+esc(r[1])+'</h4><p><strong>巴利：</strong>'+esc(r[2])+' <a href="'+esc(r[4])+'">讀本段巴利原文</a></p><p><strong>漢譯：</strong>'+esc(r[3])+' <a href="'+esc(r[5])+'">讀本段漢譯原文</a></p></article>').join("");
 const story='<div id="dependent-origination"><h3>十二扇窗：讀出苦如何集起與止息</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>兩傳承的差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>每前進一步，圖上多亮起一個環節；可倒退、改讀另一方向，也可直接查閱某一環節。燈亮不表示一個人必然經歷十二個連續時刻。</p><div class="r83-workbench js-only">'+svg+'<div class="controls" role="group" aria-label="閱讀方向"><button id="dep-arise" type="button" aria-pressed="true">集起方向</button><button id="dep-cease" type="button" aria-pressed="false">止息方向</button></div><p id="dep-formula"></p><p id="dep-count" role="status"></p><div class="controls"><button id="dep-next" type="button">展開下一環節</button><button id="dep-back" type="button">退回一環節</button><button id="dep-reset" type="button">重新查讀</button></div><label for="dep-inspect">直接比較各本支分定義</label><select id="dep-inspect" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><div class="story-subbox"><h4 id="dep-label"></h4><p id="dep-pali"></p><p><a id="dep-pali-source" href="'+esc(dependentRows[0][4])+'">讀本段巴利原文</a></p><p id="dep-han"></p><p><a id="dep-han-source" href="'+esc(dependentRows[0][5])+'">讀本段漢譯原文</a></p></div></div><div id="dep-static"><h4>完整文字對讀（不需操作）</h4><p>'+esc(dependentPresentation.staticText)+'</p>'+staticRows+'</div><p class="source-door"><a id="dep-source" href="./history-research.html#dependent-research">SN 12.2、SA 296／298／299 正文與異文</a></p></div>';
 const research='<section id="dependent-research" class="research-sec wide"><div class="container"><h2>緣起｜十二支及各本定義</h2><p id="c11-004">舊C11-004、E33與E17為混合命題；本節只准入本次核證的緣起共同骨架及止息方向，其他材料不自動准入。</p>'+renderQualifiedClaim(dependentClaim,dependentWitnesses)+'<h3>逐支摘要對讀</h3>'+staticRows+'<aside data-scope="PENDING" class="story-subbox"><h3>更多平行見證待確認</h3><p>梵文電子校本（<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_pratItyasamutpAdAdivibhaGganirdezasUtra.htm">GRETIL，Vaidya 1961，第117頁起</a>）、增壹阿含49.5、藏譯 Toh 211 為後續對讀線索；本輪未完成全文與傳承獨立性審查，不計CORE。最早形式與其他支序亦待核。</p></aside><p><a href="./history.html#dependent-origination">返回十二扇窗</a></p></div></section>';
 return {story,research,script:"("+installDependent.toString()+")("+JSON.stringify(dependentRows)+","+makeDependentModel.toString()+","+JSON.stringify({arise:dependentPresentation.arise,cease:dependentPresentation.cease})+");\n"};
}

const pathClaim=r9Claim("C11-002-R9-03");
const pathWitnesses=[r9Evidence("E17-SN458"),r9Evidence("E17-SA783"),r9Evidence("E17-SA784"),r9Evidence("E17-MA189")];
const pathKeys=["view","intention","speech","action","livelihood","effort","mindfulness","concentration"];
// SA783 attests the framework and purpose only, not individual definitions.
function pathReadingUrl(w,loc){
 if(w.id==="E17-SN458"){
  const m=loc.match(/^SN45\.8:(\d+\.\d+)–\d+\.\d+$/);need(m,"R9_PATH_PALI_LOCATOR "+loc);return w.url+"#"+m[1];
 }
 const parts=w.id==="E17-SA784"?["T02","0099","0203a"]:w.id==="E17-MA189"?["T01","0026","0735c"]:null;
 need(parts,"R9_PATH_WRONG_EDITION "+w.id);
 const m=loc.match(/^(T0[12])\.(\d{3})([abc])(\d{2})–(?:\d{3}[abc])?\d{2}$/);
 need(m&&m[1]===parts[0],"R9_PATH_HAN_LOCATOR "+loc);
 const stem="https://cbetaonline.dila.edu.tw/zh/"+parts[0]+"n"+parts[1]+"_p";
 need(w.url.startsWith(stem+parts[2]),"R9_PATH_WITNESS_URL "+w.id);
 return stem+"0"+m[2]+m[3]+m[4];
}
function projectPathDefinitions(claim,records){
 const registered=r9Claim("C11-002-R9-03"),pathHeaders=registered.pathHeaders,keys=pathKeys;
 need(claim.id===registered.id&&Array.isArray(pathHeaders)&&JSON.stringify(claim.pathHeaders)===JSON.stringify(pathHeaders)&&pathHeaders.length===keys.length&&pathHeaders.every((h,i)=>h.key===keys[i]&&nonblank(h.label)&&nonblank(h.gloss)),"R9_PATH_HEADER_MISMATCH "+claim.id);
 publicWitnessRecords(claim,records);
 const byId=uniqueMap(records,"path witnesses");
 const editions=[["E17-SN458","巴利《相應部》SN 45.8"],["E17-SA784","《雜阿含》784"],["E17-MA189","《中阿含》189"]].map(([id,label])=>{
  const w=byId.get(id),registered=r9Evidence(id),reading=w?.pathReading;
  need(reading&&JSON.stringify(reading)===JSON.stringify(registered.pathReading),"R9_PATH_READING_MISMATCH "+id);
  need(/^[0-9a-f]{40}$/.test(reading.sourceBlob)&&w.version.includes(reading.sourceBlob),"R9_PATH_READING_BLOB "+id);
  const rows=reading.segments;
  need(Array.isArray(rows)&&rows.length===keys.length&&new Set(rows.map(r=>r.key)).size===keys.length&&rows.every(r=>keys.includes(r.key)&&nonblank(r.answer)&&nonblank(r.locator)),"R9_PATH_READING_COVERAGE "+id);
  return new Map(rows.map(r=>[r.key,{label,locator:r.locator,answer:r.answer,url:pathReadingUrl(w,r.locator)}]));
 });
 return pathHeaders.map(h=>({...h,readings:editions.map(v=>v.get(h.key))}));
}
const pathRows=projectPathDefinitions(pathClaim,pathWitnesses);

function makePathModel(){
 let checked=false,draft="未經查證：店員偷了零錢，大家別再去！",sent="",correction="";
 const state=()=>({checked,draft,sent,correction});
 return {state,act(action){
  if(action==="inspect")checked=true;
  if(action==="revise")draft=checked?"收據顯示找零有誤，不能據此說有人偷竊。先請店員核對。":"目前不知道發生什麼事，先不要傳未證實的指控。";
  if(action==="send"&&!sent)sent=draft;
  if(action==="correct"&&sent&&draft!==sent)correction=draft;
  if(action==="reset"){checked=false;draft="未經查證：店員偷了零錢，大家別再去！";sent="";correction="";}
  return state();
 }};
}
function installPath(makeModel,doc=document){
 const root=doc.getElementById("eightfold-path");if(!root)return;
 const q=s=>root.querySelector(s),model=makeModel();
 const paint=()=>{const s=model.state();
 q("#path-draft").textContent=s.draft;
 q("#path-receipt").textContent=s.checked?"虛構收據：應找回 20 元，實際 10 元；可查明差額，但不能證明故意偷竊。":"尚未檢視收據。";
 q("#path-inbox").textContent=s.sent||"群組目前未收到訊息。";
 q("#path-correction").textContent=s.correction||"尚無補充更正。";
 q("#path-send").disabled=Boolean(s.sent);
 q("#path-correct").disabled=!s.sent||s.draft===s.sent;
 q("#path-status").textContent=s.correction?"原訊息與更正都保留；更正不等於原本的傳播已消失。":s.sent?"原訊息已送出。你仍可以查證並修改草稿，再補充更正。":"訊息仍是草稿。可以先查證、修改或選擇不傳。";
 };
 for(const key of ["inspect","revise","send","correct","reset"])q("#path-"+key).addEventListener("click",()=>{model.act(key);paint();});
 paint();
}
function projectPathFramework(claim,records){
 const w=records.find(r=>r.id==="E17-SA783"),canonical=r9Evidence("E17-SA783"),f=w?.pathFramework;
 need(claim.id==="C11-002-R9-03"&&f&&JSON.stringify(f)===JSON.stringify(canonical.pathFramework)&&w.textKey==="SA783"&&w.url===canonical.url&&w.locator===canonical.locator&&f.locator==="T02.202c12–29"&&nonblank(f.text),"R9_PATH_FRAMEWORK");
 assertPairedSourceBlob(w,f);
 publicWitnessRecords(claim,records);
 return {text:f.text,locator:f.locator,url:w.url};
}
// A reviewed extension uses the same admitted claim/witness projection and existing workbench.
// It does not accept arbitrary markup or invent a second registry.
function renderReviewedPathSuccessor(claim,records){
 const p=projectQualifiedClaim(claim,records),x=claim.reviewedExtension;
 need(x?.component==="eightfold"&&nonblank(x.heading)&&nonblank(x.bridge),"R9_PATH_SUCCESSOR_META "+claim.id);
 need(p.sources.every(w=>{const raw=records.find(r=>r.id===w.id);assertSourceBlobBindings(raw);return /^[a-f0-9]{40}$/.test(raw.sourceBlob||"")}),"R9_PATH_SUCCESSOR_SOURCE_BLOB "+claim.id);
 const route="successor-"+p.id.toLowerCase();
 const readings='<ul>'+p.sources.map(w=>'<li><a href="'+esc(w.url)+'">'+esc(w.title)+'</a>｜'+esc(w.locator)+'</li>').join("")+'</ul>';
 const story='<div id="'+route+'" data-scope="CORE" class="story-subbox"><h3>'+esc(x.heading)+'</h3><p>'+esc(p.story)+'</p><p><strong>各本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p>'+readings+'<p>'+esc(x.bridge)+'</p><p><a class="button secondary" href="#eightfold-path">回到群組訊息工作台</a> · <a class="button secondary" href="./history-research.html#'+route+'-research">讀三本原典與差異</a></p></div>';
 const research='<section id="'+route+'-research" class="research-sec wide"><div class="container"><h2>'+esc(x.heading)+'｜原典對讀</h2>'+renderQualifiedClaim(claim,records)+'<p><a href="./history.html#'+route+'">返回故事與工作台</a></p></div></section>';
 return {story,research};
}
function checkReviewedPathSuccessor(){
 const claim=r9Claim("C00-025-R9-01"),records=claim.witnessIds.map(r9Evidence);
 const built=renderReviewedPathSuccessor(claim,records);
 need(JSON.stringify(built)===JSON.stringify(renderReviewedPathSuccessor(claim,[...records].reverse())),"R9_SUCCESSOR_ORDER");
 need(built.story.includes(esc(claim.story))&&built.research.includes(renderQualifiedClaim(claim,records)),"R9_SUCCESSOR_BODY");
 const [p,h,h2]=records;
 // Two different Chinese discourses are not two independent transmission families.
 expectReject(()=>renderReviewedPathSuccessor({...claim,witnessIds:[h.id,h2.id]},[h,h2]),"SCOPE_SAME_TRANSMISSION");
 expectReject(()=>renderReviewedPathSuccessor({...claim,witnessIds:[p.id]},[p]),"SCOPE_WITNESS_IDS");
 expectReject(()=>renderReviewedPathSuccessor({...claim,scopeStatus:"PENDING"},records),"SCOPE_NOT_CORE");
 for(const [patch,error] of [[{access:"CATALOG_ONLY"},"SCOPE_PRIMARY_NOT_READ"],[{sourceKind:"COMMENTARY"},"SCOPE_SOURCE_KIND"],[{supportedClaimIds:["C01-001-R9-01"]},"SCOPE_WRONG_PROPOSITION"],[{sourceBlob:"0".repeat(40)},"R9_PUBLIC_WITNESS_MISMATCH"]]){
  expectReject(()=>renderReviewedPathSuccessor(claim,records.map(w=>w.id===p.id?{...w,...patch}:w)),error);
 }
 expectReject(()=>renderReviewedPathSuccessor({...claim,story:"UNADMITTED_FIXTURE"},records),"R9_PUBLIC_CLAIM_MISMATCH");
 const registry={claims:R9_CORE_CLAIMS,evidence:R9_CORE_EVIDENCE};
 auditClaimBoundComponent("real-reviewed-successor",{story:built.story,research:built.research,script:""},registry);
 expectReject(()=>auditClaimBoundComponent("real-reviewed-successor",{story:built.story+"https://suttacentral.net/mn2/pli/ms",research:built.research,script:""},registry),"R9_COMPONENT_SOURCE");
 assertStoryScopeIsolation(built.story,"real-reviewed-successor");
 assertNoLegacyRestoration(built.story);
 expectReject(()=>assertStoryScopeIsolation(built.story+'<p data-scope="PENDING">fixture</p>',"real-reviewed-successor"),"R9_RESEARCH_ONLY_SCOPE_IN_STORY");
}

function buildPathSection({historyHtml,claims,evidence}){
 const pending=projectResearchOnlyNote(pathClaim,pathWitnesses);
 need(historyHtml.includes('data-field-row="src-early-l0260"')&&claims.some(c=>c.id==="C11-002")&&evidence.some(e=>e.id==="E17"),"S11_REAL_EIGHTFOLD_ROUTE");
 const p=projectQualifiedClaim(pathClaim,pathWitnesses);
 const framework=projectPathFramework(pathClaim,pathWitnesses);
 const cards='<p class="note">'+esc(framework.text)+'<a href="'+esc(framework.url)+'">讀原典（'+esc(framework.locator)+'）</a>。以下三本各自列出實讀段落的白話摘要，不拼成統一經文。</p>'+pathRows.map((r,i)=>'<article class="story-subbox" id="path-reading-'+(i+1)+'"><h4>'+(i+1)+'．'+esc(r.label)+'｜'+esc(r.gloss)+'</h4>'+r.readings.map(x=>'<p><strong>'+esc(x.label)+'：</strong>'+esc(x.answer)+' <a href="'+esc(x.url)+'">'+esc(x.locator)+'</a></p>').join("")+'</article>').join("");
 const story='<div id="eightfold-path"><h3>八正道：一則還沒有送出的訊息</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>版本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構情境｜早餐店找零爭議</h4><p>群組草稿指控店員偷錢。你可以檢查虛構收據、改寫草稿、送出或不傳；如果已送出，可以再補充更正，原訊息仍留在對話紀錄。此示例只示範局部行動與可見後果。</p><div class="r83-workbench js-only"><div class="story-subbox"><h4>查證桌</h4><p id="path-receipt"></p><h4>待送草稿</h4><p id="path-draft"></p><div class="controls"><button id="path-inspect" type="button">檢視收據</button><button id="path-revise" type="button">修改草稿</button><button id="path-send" type="button">送到群組</button><button id="path-correct" type="button">補充更正</button><button id="path-reset" type="button">重來</button></div></div><div class="story-subbox" aria-live="polite"><h4>群組已收到的原訊息</h4><p id="path-inbox"></p><h4>後續更正</h4><p id="path-correction"></p></div><p id="path-status" role="status"></p></div><div id="path-static"><h4>完整文字對讀（不需操作）</h4><p>先查證收據只見差額而不見故意偷竊，便可修改未送出的指控；若已傳，補充更正並不抹去原訊息。現代情境不等同古代經文、心理學實驗或修證結果。</p>'+cards+'</div><p class="source-door"><a id="path-source" href="./history-research.html#eightfold-research">SN45.8、SA783／784、MA189 原典與異文</a></p></div>';
 const research='<section id="eightfold-research" class="research-sec wide"><div class="container"><h2>八正道｜共同框架與異文</h2><p>舊 C11-002 與 E17 之混合材料不自動准入；本節僅核證八支共同框架及列明的交集。</p>'+renderQualifiedClaim(pathClaim,pathWitnesses)+'<h3>逐支自撰摘要</h3>'+cards+'<aside data-scope="PENDING" class="story-subbox"><h3>待核線索</h3><p id="path-t112-pending"><a href="'+esc(pending.url)+'">'+esc(pending.title)+'｜'+esc(pending.locator)+'</a>（'+esc(pending.version)+'）</p><p>'+esc(pending.support)+'其餘梵、藏等平行本尚待正文校勘。</p></aside><p><a href="./history.html#eightfold-path">返回群組訊息情境</a></p></div></section>';
 const successors=R9_CORE_CLAIMS.filter(c=>c.reviewedExtension?.component==="eightfold").map(c=>renderReviewedPathSuccessor(c,c.witnessIds.map(r9Evidence)));
 return {story:story+successors.map(x=>x.story).join(""),research:research+successors.map(x=>x.research).join(""),script:"("+installPath.toString()+")("+makePathModel.toString()+");\n"};
}

const mindfulnessClaim=r9Claim("C11-003-R9-01");
const mindfulnessWitnesses=[r9Evidence("E17-MN10"),r9Evidence("E17-MA98")];
function projectMindJhanaRows(claim,records,metaField,readingField,keys,editionIds){
 publicWitnessRecords(claim,records);
 const registered=r9Claim(claim.id),meta=registered[metaField];
 need(JSON.stringify(claim[metaField])===JSON.stringify(meta)&&meta.length===keys.length&&meta.every((r,i)=>r.key===keys[i]&&r.label&&r.common),"R9_MIND_JHANA_META "+claim.id);
 const editions=editionIds.map(id=>{
  const w=records.find(x=>x.id===id),canonical=r9Evidence(id);
  need(w&&w[readingField]&&JSON.stringify(w[readingField])===JSON.stringify(canonical[readingField]),"R9_MIND_JHANA_READING "+id);
  const p=w[readingField];assertPairedSourceBlob(w,p);
  need(p.segments.length===keys.length&&p.segments.every((r,i)=>r.key===keys[i]&&r.body&&r.locator&&r.start),"R9_MIND_JHANA_SEGMENTS "+id);
  return {w,p};
 });
 return meta.map((r,i)=>({...r,readings:editions.map(({w,p})=>{
  const s=p.segments[i],pali=w.url.startsWith("https://suttacentral.net/");
  need(pali?/^\d+\.\d+$/.test(s.start):/^\d{3}[abc]\d{2}$/.test(s.start),"R9_MIND_JHANA_LOCATOR "+w.id);
  const url=pali?w.url+"#"+s.start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+s.start);
  need(pali||url.endsWith("_p0"+s.start),"R9_MIND_JHANA_URL "+w.id);
  return {label:p.label,locator:s.locator,url,body:s.body};
 })}));
}
function projectMindfulnessRows(claim,records){return projectMindJhanaRows(claim,records,"mindfulnessRows","mindfulnessReading",["body","feeling","mind","dhamma"],["E17-MN10","E17-MA98"])}
function projectJhanaRows(claim,records){return projectMindJhanaRows(claim,records,"jhanaRows","jhanaReading",["bath","spring","lotus","cloth"],["E17-MN39-JHANA","E17-MA98-JHANA"])}
function renderMindJhanaReadings(rows){return rows.map(x=>'<p class="small"><strong>'+esc(x.label)+'：</strong>'+esc(x.body)+' <a href="'+esc(x.url)+'">'+esc(x.locator)+'</a></p>').join("")}
function checkMindJhanaRows(){
 let passed=0;
 for(const [claim,records,project,field] of [[mindfulnessClaim,mindfulnessWitnesses,projectMindfulnessRows,"mindfulnessReading"],[jhanaClaim,jhanaWitnesses,projectJhanaRows,"jhanaReading"]]){
  const base=project(claim,records);
  need(base.length===4&&base.every(x=>x.readings.length===2)&&JSON.stringify(project(claim,[...records].reverse()))===JSON.stringify(base),"R9_MIND_JHANA_ORDER");
  for(const edit of [p=>{p.sourceBlob="0".repeat(40)},p=>{p.segments[0].body="mutated"},p=>{p.segments[0].locator="mutated"},p=>{p.segments.pop()}]){
   const altered=JSON.parse(JSON.stringify(records));edit(altered.find(x=>x[field])[field]);
   expectReject(()=>project(claim,altered),"R9_MIND_JHANA_READING");passed++;
  }
 }
 return passed;
}

const mindfulnessRows=projectMindfulnessRows(mindfulnessClaim,mindfulnessWitnesses).map(r=>[r.label,r.readings.map(x=>x.locator).join("；"),r.common,r.readings]);
const jhanaClaim=r9Claim("C11-003-R9-02");
const jhanaWitnesses=[r9Evidence("E17-MN39-JHANA"),r9Evidence("E17-MA98-JHANA"),r9Evidence("E17-DN33-JHANA"),r9Evidence("E17-DA9-JHANA"),r9Evidence("E17-SN458-JHANA")];
const jhanaRows=projectJhanaRows(jhanaClaim,jhanaWitnesses).map(r=>[r.label,r.formula,r.common,r.readings.map(x=>x.locator).join("；"),r.readings]);

function makeMindfulnessModel(){
 let posture="坐著",phone=false,greed=false,feeling="不苦不樂",saved=null;
 const current=()=>({posture,phone,greed,feeling,lines:[posture+"，"+(phone?"桌上手機亮著":"手機已收起"),"虛構人物自述："+feeling,"虛構人物自述："+(greed?"心有欲貪":"此刻未察覺欲貪"),"虛構人物自述："+(greed?"察覺有欲貪蓋":"此刻未察覺欲貪蓋；不等於永久斷除")]});
 const state=()=>({now:current(),saved:saved?{...saved,lines:[...saved.lines]}:null});
 return {state,act(k){
 if(k==="posture")posture=posture==="坐著"?"行走":"坐著";
 if(k==="notice"){phone=true;greed=true;feeling="樂受（看到想買的物品）"}
 if(k==="putaway"){phone=false;greed=false;feeling="不苦不樂"}
 if(k==="record")saved=current();
 if(k==="reset"){posture="坐著";phone=greed=false;feeling="不苦不樂";saved=null}
 return state();
 }};
}
function installMindfulness(createModel,doc=document){
 const root=doc.getElementById("mindfulness-four");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
 const {now,saved}=model.state();
 q("#mind-person").setAttribute("transform",now.posture==="行走"?"translate(62 -8)":"translate(0 0)");
 q("#mind-legs").setAttribute("d",now.posture==="行走"?"M100 108l-23 34m23-34 23 34":"M100 108l26 0 0 32");
 q("#mind-phone").setAttribute("opacity",now.phone?"1":".2");
 q("#mind-notice").disabled=now.phone;q("#mind-putaway").disabled=!now.phone;
 for(let i=0;i<4;i++){q("#mind-now-"+i).textContent=now.lines[i];q("#mind-before-"+i).textContent=saved?saved.lines[i]:"尚未留存";}
 q("#mind-status").textContent=(saved?"先前記錄已保留，可與目前比較。":"可留存一份先前記錄。")+" 內心是虛構人物自述；此例不表示移開手機必能消除欲貪。";
 }
 for(const k of ["posture","notice","putaway","record","reset"])q("#mind-"+k).addEventListener("click",()=>{model.act(k);paint()});paint();
}
function buildMindfulnessSection({historyHtml,claims,evidence}){
 const pending=projectResearchOnlyNote(mindfulnessClaim,mindfulnessWitnesses);
 need(historyHtml.includes('data-field-row="src-early-l0261"')&&claims.some(c=>c.id==="C11-003")&&evidence.some(e=>e.id==="E17"),"S11_REAL_MINDFULNESS_ROUTE");
 const p=projectQualifiedClaim(mindfulnessClaim,mindfulnessWitnesses);
 const cards=mindfulnessRows.map(r=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>'+esc(r[2])+'</p>'+renderMindJhanaReadings(r[3])+'</article>').join("");
 const svg='<svg viewBox="0 0 320 180" width="100%" role="img" aria-label="虛構自修室：人物可坐下或行走，手機可亮起或收起"><rect x="12" y="10" width="296" height="155" rx="10" fill="none" stroke="currentColor" opacity=".4"/><path d="M28 146h264" stroke="#b19061" stroke-width="5"/><path d="M72 107h53v34" fill="none" stroke="currentColor" stroke-width="4"/><g id="mind-person" stroke="#bd9b70" stroke-width="9" stroke-linecap="round" fill="none"><circle cx="100" cy="59" r="13" fill="#bd9b70" stroke="none"/><path d="M100 78v30m0-18 29 8"/><path id="mind-legs" d="M100 108l26 0 0 32"/></g><path d="M198 98h78m-68 0v44m58-44v44" stroke="#b19061" stroke-width="5"/><g id="mind-phone" opacity=".2"><rect x="220" y="58" width="29" height="38" rx="5" fill="#6c96c8" stroke="currentColor"/><path d="M224 66h21m-21 7h15" stroke="#fff" stroke-width="2"/></g><text x="236" y="124" fill="currentColor" text-anchor="middle" font-size="13">手機</text></svg>';
 const story='<div id="mindfulness-four"><h3>四面觀察窗：同一個人，四種記錄</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構自修室</h4><p>先留存當下記錄，再讓人物坐下或行走、看到商品通知、收起手機。身體動作是畫面，感受與心境是這位虛構人物的自述；欲貪蓋只是示例，不作讀者診斷。</p><div class="r83-workbench js-only">'+svg+'<div class="controls"><button id="mind-record" type="button">留存四面記錄</button><button id="mind-posture" type="button">切換坐／行</button><button id="mind-notice" type="button">手機顯示商品通知</button><button id="mind-putaway" type="button">收起手機</button><button id="mind-reset" type="button">重來</button></div><p id="mind-status" role="status"></p>'+mindfulnessRows.map((r,i)=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>先前：<span id="mind-before-'+i+'"></span></p><p>目前：<span id="mind-now-'+i+'"></span></p></article>').join("")+'</div><div id="mind-static"><h4>四念住原典對讀（不用操作）</h4><p>虛構人物可能在看到商品後自述欲貪與樂受，收起手機後自述當下未察覺欲貪；這不是所有人的因果定律，更不是已斷欲貪。</p>'+cards+'</div><p class="source-door"><a id="mind-source" href="./history-research.html#mindfulness-research">MN10／MA98 原典、異文及待查平行本</a></p></div>';
 const research='<section id="mindfulness-research" class="research-sec wide"><div class="container"><h2>四念住｜共同內容及差異</h2><p>原 C11-003／E17 混合材料按具體命題限定遷移。</p>'+renderQualifiedClaim(mindfulnessClaim,mindfulnessWitnesses)+cards+'<aside data-scope="PENDING" class="story-subbox"><h3>額外平行本（不增加家族數）</h3><p><a href="'+esc(pending.url)+'">'+esc(pending.title)+'</a> '+esc(pending.locator)+'，'+esc(pending.version)+esc(pending.support)+'平行索引：<a href="https://suttacentral.net/mn10">SuttaCentral MN10</a>。</p></aside><p><a href="./history.html#mindfulness-four">返回四面觀察窗</a></p></div></section>';
 return {story,research,script:"("+installMindfulness.toString()+")("+makeMindfulnessModel.toString()+");\n"};
}
function makeJhanaModel(){
 let scene=0,steps=[0,0,0,0];
 return {state:()=>({scene,steps:[...steps]}),act(k,n){
 if(k==="scene"&&Number.isInteger(n)&&n>=0&&n<4)scene=n;
 if(k==="add")steps[scene]=Math.min(3,steps[scene]+1);
 if(k==="undo")steps[scene]=Math.max(0,steps[scene]-1);
 if(k==="reset")steps=[0,0,0,0];
 return {scene,steps:[...steps]};
 }};
}
function installJhana(rows,createModel,doc=document){
 const root=doc.getElementById("jhana-similes");if(!root)return;
 const q=s=>root.querySelector(s),model=createModel();
 function paint(){
 const s=model.state(),n=s.scene,k=s.steps[n];
 for(let i=0;i<4;i++){
 q("#jh-choice-"+i).setAttribute("aria-pressed",String(i===n));
 q("#jh-scene-"+i).hidden=i!==n;
 for(let z=0;z<3;z++)q("#jh-fill-"+i+"-"+z).setAttribute("opacity",z<s.steps[i]?"1":"0");
 }
 q("#jh-caption").textContent=rows[n][1]+" "+rows[n][2];q("#jh-loc").replaceChildren();rows[n][4].forEach((r,i)=>{if(i)q("#jh-loc").append(doc.createTextNode("；"));const a=doc.createElement("a");a.href=r.url;a.textContent=r.locator;q("#jh-loc").append(a)});
 q("#jh-add").textContent=["拌入一部分水","讓泉水再湧出","展開浸水範圍","展開一部分布"][n];
 q("#jh-add").disabled=k===3;q("#jh-undo").disabled=k===0;
 q("#jh-status").textContent="圖中覆蓋 "+k+"／3 部分。"+(k===3?" 物件示意已完整，不表示達到任何禪定。":" 可退回或切換譬喻。")+" 各圖保留各自狀態。";
 }
 for(let i=0;i<4;i++)q("#jh-choice-"+i).addEventListener("click",()=>{model.act("scene",i);paint()});
 for(const k of ["add","undo","reset"])q("#jh-"+k).addEventListener("click",()=>{model.act(k);paint()});paint();
}
function buildJhanaSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('data-field-row="src-early-l0238"')&&claims.some(c=>c.id==="C11-003")&&evidence.some(e=>e.id==="E17"),"S11_REAL_JHANA_ROUTE");
 const p=projectQualifiedClaim(jhanaClaim,jhanaWitnesses);
 const cards=jhanaRows.map(r=>'<article class="story-subbox"><h4>'+esc(r[0])+'</h4><p>'+esc(r[1])+'</p><p>'+esc(r[2])+'</p>'+renderMindJhanaReadings(r[4])+'</article>').join("");
 const fill=(i,z,body)=>'<g id="jh-fill-'+i+'-'+z+'" opacity="0">'+body+'</g>';
 const scenes=[
 '<path d="M38 79q10 70 122 70t122-70" fill="#b49b70" stroke="currentColor" stroke-width="3"/><ellipse cx="160" cy="79" rx="122" ry="27" fill="#d9bd82" stroke="currentColor" stroke-width="2"/>'+[0,1,2].map(z=>fill(0,z,'<ellipse cx="'+(90+z*70)+'" cy="79" rx="33" ry="18" fill="#8a7353"/><path d="M'+(90+z*70)+' 30v20" stroke="#4389c5" stroke-width="5" stroke-linecap="round"/>')).join(""),
 '<rect x="36" y="39" width="248" height="112" rx="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M160 150v-28" stroke="#4389c5" stroke-width="5"/>'+[0,1,2].map(z=>fill(1,z,'<rect x="'+(36+z*82)+'" y="54" width="82" height="90" rx="6" fill="#75b4d6" opacity=".75"/><path d="M'+(48+z*82)+' 65q17 -6 34 0t34 0" fill="none" stroke="#376e9c" stroke-width="2"/>')).join(""),
 '<rect x="34" y="28" width="252" height="127" rx="12" fill="none" stroke="currentColor"/><path d="M160 140V60m0 48q-40-25-65-12m65-9q40-25 65-12" fill="none" stroke="#438f65" stroke-width="5"/><path d="M160 65q-38-22-25-39 17 0 25 21 8-21 25-21 13 17-25 39" fill="#d78c9d" stroke="#8b5262"/>'+[0,1,2].map(z=>fill(2,z,'<rect x="35" y="'+(113-z*40)+'" width="250" height="40" fill="#71b5d6" opacity=".35"/>')).join(""),
 '<circle cx="160" cy="37" r="17" fill="#b49b70"/><path d="M160 59v54m-34-38 34-13 34 13m-34 38-25 33m25-33 25 33" stroke="#b49b70" stroke-width="14" stroke-linecap="round" fill="none"/>'+[0,1,2].map(z=>fill(3,z,'<rect x="116" y="'+(16+z*44)+'" width="88" height="45" rx="4" fill="#f5f0df" stroke="#8d8777" stroke-width="1"/>')).join("")
 ];
 const drawings=scenes.map((svg,i)=>'<div id="jh-scene-'+i+'"'+(i?' hidden':'')+'><svg viewBox="0 0 320 170" width="100%" role="img" aria-label="'+esc(jhanaRows[i][0])+'的原創譬喻示意">'+svg+'</svg></div>').join("");
 const story='<div id="jhana-similes"><h3>四個古代譬喻：水與布怎麼遍滿？</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><p>任選一個譬喻，可分段展開水或布的覆蓋、退回並重試。每幅圖獨立記錄；不模擬人的禪定層級。</p><div class="r83-workbench js-only"><div class="controls" role="group" aria-label="選擇譬喻">'+jhanaRows.map((r,i)=>'<button id="jh-choice-'+i+'" type="button" aria-pressed="'+(i===0)+'">'+esc(r[0])+'</button>').join("")+'</div>'+drawings+'<p id="jh-caption"></p><p class="small" id="jh-loc"></p><div class="controls"><button id="jh-add" type="button">展開</button><button id="jh-undo" type="button">退回一部分</button><button id="jh-reset" type="button">清除四幅圖的操作</button></div><p role="status" id="jh-status"></p></div><div id="jh-static"><h4>四禪及譬喻完整白話（不用操作）</h4>'+cards+'</div><p class="source-door"><a id="jh-source" href="./history-research.html#jhana-research">四禪與四譬喻原典及異文</a></p></div>';
 const research='<section id="jhana-research" class="research-sec wide"><div class="container"><h2>四禪｜共同公式及譬喻</h2>'+renderQualifiedClaim(jhanaClaim,jhanaWitnesses)+cards+'<p><a href="./history.html#jhana-similes">返回四幅圖</a></p></div></section>';
 return {story,research,script:"("+installJhana.toString()+")("+JSON.stringify(jhanaRows)+","+makeJhanaModel.toString()+");\n"};
}


// R9 batch 146: six directly checked early Vinaya invitation passages; bounded shared rule.
const invitationClaim=r9Claim("C11-015-R9-01");
const invitationWitnesses=[r9Evidence("E50-PALI"),r9Evidence("E50-DHARM"),r9Evidence("E50-MAHI"),r9Evidence("E50-SARVA"),r9Evidence("E50-MAHA"),r9Evidence("E50-MULA")];
const invitationRecords=[
  {
    "key": "seen",
    "label": "所見",
    "summary": "甲親眼看到圖書室關門後，窗戶仍然開著；沒有看到誰開窗。",
    "question": "窗戶最後由誰檢查？當時是否有人仍在室內？",
    "reply": "管理員找到值班表：甲看到的時間仍在通風時段，之後才應關窗。所見是真實觀察，但不支持指認特定人。"
  },
  {
    "key": "heard",
    "label": "所聞",
    "summary": "乙聽鄰居說有人借走一本書；未親眼看見借閱情況。",
    "question": "這位鄰居親眼所見，還是另外聽來的？有借閱紀錄嗎？",
    "reply": "鄰居只是轉述同學的話；借閱冊另記合法借出。轉述和書籍缺席不能直接證成違規。"
  },
  {
    "key": "suspect",
    "label": "所疑",
    "summary": "丙看到鑰匙在桌上，猜有人未歸還；不知道那把鑰匙是否屬於圖書室。",
    "question": "先比對鑰匙標籤及保管紀錄，還有哪些合理可能？",
    "reply": "標籤顯示是另一個櫃子的備用鑰匙。疑問可以提出查清，但不能當作已有過失。"
  }
];
function installInvitation(versions,records,doc=document){
 const root=doc.getElementById("vinaya-invitation-comparison");if(!root)return;
 const q=s=>root.querySelector(s), states=Object.fromEntries(records.map(r=>[r.key,0]));
 let version=0;
 function paint(){
  const selected=versions[version];q("#inv-version").value=String(version);q("#inv-current").textContent=selected.support;q("#inv-source-link").setAttribute("href",selected.url);q("#inv-locator").textContent=selected.locator;
  for(const r of records){
   const n=states[r.key],card=q("#inv-card-"+r.key),dest=q(n===0?"#inv-shelf":"#inv-desk");if(card.parentNode!==dest)dest.appendChild(card);
   card.setAttribute("data-state",String(n));q("#inv-state-"+r.key).textContent=["待釐清","已提出詢問・尚未確認","取得回應・保留原始資訊"][n];
   q("#inv-question-"+r.key).hidden=n===0;q("#inv-reply-"+r.key).hidden=n!==2;
   const advance=q("#inv-next-"+r.key);advance.disabled=n===2;advance.textContent=n===0?"送上討論桌":"查看回應";q("#inv-return-"+r.key).disabled=n===0;
  }
  const n=Object.values(states).filter(s=>s===2).length;q("#inv-status").textContent="已查看 "+n+"／3 筆回應。回應不等於儀式完成、認定有罪或修證。";
 }
 for(const r of records){
  q("#inv-next-"+r.key).addEventListener("click",()=>{if(states[r.key]<2){const focused=doc.activeElement===q("#inv-next-"+r.key);states[r.key]++;paint();if(focused)(states[r.key]===2?q("#inv-return-"+r.key):q("#inv-next-"+r.key)).focus()}});
  q("#inv-return-"+r.key).addEventListener("click",()=>{if(states[r.key]>0){const focused=doc.activeElement===q("#inv-return-"+r.key);states[r.key]--;paint();if(focused)(states[r.key]===0?q("#inv-next-"+r.key):q("#inv-return-"+r.key)).focus()}});
 }
 q("#inv-version").addEventListener("change",()=>{const n=Number(q("#inv-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#inv-reset").addEventListener("click",()=>{for(const r of records)states[r.key]=0;version=0;paint()});paint();
}
function buildInvitationSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-invitation-comparison"')&&historyHtml.includes('id="s-vinaya-invitation"')&&claims.some(c=>c.id==="C11-015")&&evidence.some(e=>e.id==="E50"),"S11_REAL_INVITATION_ROUTE");
 const p=projectQualifiedClaim(invitationClaim,invitationWitnesses);
 const opts=invitationWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.transmissionLabel)+'</option>').join("");
 const cards=invitationRecords.map(r=>'<article class="story-subbox" id="inv-card-'+r.key+'" data-state="0"><h5>'+esc(r.label)+'</h5><p>'+esc(r.summary)+'</p><p class="small" id="inv-state-'+r.key+'">待釐清</p><p hidden id="inv-question-'+r.key+'"><strong>提出詢問：</strong>'+esc(r.question)+'</p><p hidden id="inv-reply-'+r.key+'"><strong>現代虛構回應：</strong>'+esc(r.reply)+'</p><div class="controls"><button type="button" id="inv-next-'+r.key+'">送上討論桌</button><button type="button" id="inv-return-'+r.key+'" disabled>退回一步</button></div></article>').join("");
 const staticExamples=invitationRecords.map(r=>'<article class="story-subbox"><h5>'+esc(r.label)+'</h5><p>'+esc(r.summary)+'</p><p>詢問：'+esc(r.question)+'</p><p>虛構回應：'+esc(r.reply)+'</p></article>').join("");
 const versions=invitationWitnesses.map(w=>'<article class="story-subbox"><h5>'+esc(w.transmissionLabel)+'</h5><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<div id="vinaya-invitation-comparison"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>現代虛構情境：圖書室的三張紀錄</h4><p>將三張不同來源的紀錄搬上討論桌，提出問題、查看新資訊，也可退回或重玩。切換律本只改變原典說明，不會改變虛構案卷的事實。不要把疑問當作已認定的過失。</p><div class="r83-workbench js-only"><label for="inv-version">查看哪一部律的規範？</label><select id="inv-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="inv-current"></p><p><a id="inv-source-link" href="'+esc(invitationWitnesses[0].url)+'">所選原典</a>：<span id="inv-locator"></span></p><h4>待釐清的紀錄</h4><div class="story-subgrid" id="inv-shelf">'+cards+'</div><h4>討論桌：已提出的詢問</h4><div class="story-subgrid" id="inv-desk" style="min-height:3rem;border:1px dashed currentColor;padding:.5rem;border-radius:.5rem"></div><p id="inv-status" role="status"></p><div class="controls"><button id="inv-reset" type="button">重新探索三張紀錄</button></div></div><details id="inv-static" class="story-more"><summary>完整虛構案卷與回應（不用操作也能閱讀）</summary><div class="story-subgrid">'+staticExamples+'</div></details><details class="story-more"><summary>六部律的指定段落與差異</summary><div class="story-subgrid">'+versions+'</div></details><div class="source-door" id="s-vinaya-invitation"><a id="inv-source" class="button secondary" href="./history-research.html#c11-015">比丘尼自恣：六傳承原典及界線</a></div></div>';
 const research='<section id="c11-015" class="research-sec wide"><div class="container"><h2>比丘尼自恣｜共同三事與分本制度</h2><div id="e50">'+renderQualifiedClaim(invitationClaim,invitationWitnesses)+'</div><p><a href="./history.html#vinaya-invitation-comparison">返回圖書室的三張紀錄</a></p></div></section>';
 return {story,research,script:"("+installInvitation.toString()+")("+JSON.stringify(publicWitnessRecords(invitationClaim,invitationWitnesses))+","+JSON.stringify(invitationRecords)+");\n"};
}


// R9 batch 147: complete bounded Vacchagotta dialogue, two early families and one pending text.
const womenClaim=r9Claim("C20-003-R9-01");
const womenWitnesses=womenClaim.witnessIds.map(r9Evidence);
const womenPending=projectResearchOnlyNote(womenClaim,womenWitnesses);
// Six edition-specific readings belong to their admitted evidence record, not
// to the position of a second array in the story generator.
const womenGroupHeaders=womenClaim.dialogueHeaders;
function womenReadingUrl(w,loc){
 if(w.textKey==="MN73"){
  const m=loc.match(/^MN73:([7-9]|1[0-2])\.2–\1\.3$/);
  need(m,"R9_WOMEN_SEGMENT_RANGE "+w.id+" "+loc);
  return w.url+"#"+m[1]+".2";
 }
 const m=loc.match(/^SA964 T02\.(246c(?:0[8-9]|[12]\d)|247a0[0-8])–(\d{2}|247a0[0-8])$/);
 need(w.textKey==="SA964"&&m&&/_p\d{4}[abc]\d{2}$/.test(w.url),"R9_WOMEN_SEGMENT_RANGE "+w.id+" "+loc);
 return w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p0"+m[1]);
}
function projectWomenDialogue(claim,records,headers){
 // Reuse the claim-specific source gate and canonical metadata check.
 publicWitnessRecords(claim,records);
 const canonical=r9Claim("C20-003-R9-01").dialogueHeaders;
 need(claim.id==="C20-003-R9-01"&&Array.isArray(headers)&&JSON.stringify(headers)===JSON.stringify(canonical)&&headers.every(h=>nonblank(h.label)&&nonblank(h.question)),"R9_WOMEN_HEADER_MISMATCH");
 const byId=uniqueMap(records,"women witnesses"),keys=headers.map(h=>h.key);
 need(keys.length===6&&new Set(keys).size===keys.length,"R9_WOMEN_GROUP_KEYS");
 const versions=claim.witnessIds.map(id=>{
  const w=byId.get(id),registered=r9Evidence(id),rows=w.segmentReadings;
  need(Array.isArray(rows)&&JSON.stringify(rows)===JSON.stringify(registered.segmentReadings),"R9_WOMEN_SEGMENT_RECORD_MISMATCH "+id);
  need(rows.length===keys.length&&new Set(rows.map(r=>r.group)).size===keys.length&&rows.every(r=>keys.includes(r.group)&&nonblank(r.answer)&&nonblank(r.locator)),"R9_WOMEN_SEGMENT_COVERAGE "+id);
  return {rows,byGroup:new Map(rows.map(r=>[r.group,{answer:r.answer,loc:r.locator,url:womenReadingUrl(w,r.locator)}]))};
 });
 return {groups:headers.map(h=>({...h,answers:versions.map(v=>v.byGroup.get(h.key).answer),loc:versions.map(v=>v.byGroup.get(h.key).loc),urls:versions.map(v=>v.byGroup.get(h.key).url)})),orders:versions.map(v=>v.rows.map(r=>r.group))};
}
const {groups:womenGroups,orders:womenOrders}=projectWomenDialogue(womenClaim,womenWitnesses,womenGroupHeaders);
function installWomenDialogue(versions,groups,orders,doc=document){
 const root=doc.getElementById("women");if(!root)return;
 const q=s=>root.querySelector(s),byKey=Object.fromEntries(groups.map(g=>[g.key,g]));
 const states=versions.map(()=>({step:0,revealed:false}));let version=0;
 function paint(){
  const state=states[version],order=orders[version],g=byKey[order[state.step]];
  q("#women-version").value=String(version);q("#women-question").textContent="第 "+(state.step+1)+" 問｜"+g.label+"："+g.question;
  q("#women-answer").textContent=state.revealed?g.answers[version]:"尚未揭開此問的原典白話回答。";
  q("#women-loc").textContent=g.loc[version];q("#women-text").setAttribute("href",g.urls[version]);
  const revealed=new Set(order.slice(0,state.step+(state.revealed?1:0)));
  for(const item of groups){const open=revealed.has(item.key);q("#women-stream-"+item.key).setAttribute("opacity",open?"1":".12");q("#women-name-"+item.key).setAttribute("font-weight",item.key===g.key?"bold":"normal")}
  q("#women-reveal").disabled=state.revealed;q("#women-next").disabled=!state.revealed||state.step===order.length-1;q("#women-back").disabled=!state.revealed&&state.step===0;
  q("#women-river").setAttribute("opacity",revealed.size===groups.length?"1":".25");
  q("#women-status").textContent=revealed.size===groups.length?"六類問答已展開：經典以水流同向譬喻各群體朝向涅槃，並非人人已達同一果位。":"已展開 "+revealed.size+" 段問答；可退回、切換傳本，並非測驗或修證。";
 }
 q("#women-version").addEventListener("change",()=>{const n=Number(q("#women-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#women-reveal").addEventListener("click",()=>{const focused=doc.activeElement===q("#women-reveal");states[version].revealed=true;paint();if(focused)(q("#women-next").disabled?q("#women-back"):q("#women-next")).focus()});
 q("#women-next").addEventListener("click",()=>{const s=states[version],focused=doc.activeElement===q("#women-next");if(s.revealed&&s.step<orders[version].length-1){s.step++;s.revealed=false;paint();if(focused)q("#women-reveal").focus()}});
 q("#women-back").addEventListener("click",()=>{const s=states[version],focused=doc.activeElement===q("#women-back");if(s.revealed)s.revealed=false;else if(s.step>0){s.step--;s.revealed=true}paint();if(focused&&q("#women-back").disabled)q("#women-reveal").focus()});
 q("#women-reset").addEventListener("click",()=>{for(const s of states){s.step=0;s.revealed=false}version=0;paint()});paint();
}
function buildWomenSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="women"')&&historyHtml.includes('id="early-nuns-witness"')&&claims.some(c=>c.id==="C20-003")&&evidence.some(e=>e.id==="E64"),"S20_REAL_WOMEN_ROUTE");
 const p=projectQualifiedClaim(womenClaim,womenWitnesses),byKey=Object.fromEntries(womenGroups.map(g=>[g.key,g]));
 const option=womenWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 220" width="100%" role="img" aria-label="原典水流譬喻示意，六條不同支流逐次匯入同一河道，不表示同一果位">'+womenGroups.map((g,i)=>{const y=22+i*32;return '<text id="women-name-'+g.key+'" x="5" y="'+(y+4)+'" font-size="10" fill="currentColor">'+esc(["比丘","比丘尼","男・梵行","女・梵行","男・居家","女・居家"][i])+'</text><path id="women-stream-'+g.key+'" d="M72 '+y+' C122 '+y+' 161 112 201 112" fill="none" stroke="#4d9cbd" stroke-width="5" stroke-linecap="round" opacity=".12"/>'}).join("")+'<g id="women-river" opacity=".25"><path d="M201 112 Q244 108 288 112" stroke="#4d9cbd" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M278 102l14 10-14 10" fill="none" stroke="#4d9cbd" stroke-width="4"/><text x="216" y="139" font-size="12" fill="currentColor">趣向涅槃</text></g></svg>';
 const staticGroups=womenWitnesses.map((w,i)=>'<section class="story-subbox"><h4>'+esc(w.title)+'｜依本經次序</h4>'+womenOrders[i].map(key=>{const g=byKey[key];return '<article class="story-subbox"><h5>'+esc(g.label)+'</h5><p>'+esc(g.question)+'</p><p>'+esc(g.answers[i])+'</p><p class="small"><a href="'+esc(g.urls[i])+'">'+esc(g.loc[i])+'</a></p></article>'}).join("")+'</section>').join("");
 const story='<section id="women" class="chapter theme-storybook"><div class="container"><div class="kicker">第三篇｜出家及在家</div><h2>'+esc(p.statement)+'</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>跟著婆蹉逐次發問，看六條支流匯合</h3><p>兩本保留不同問答次序。揭開一段原典白話時，對應支流會顯示；退回即可收起。兩本各自保留閱讀位置。畫面只是經中水流譬喻的示意，不是修行等級、功德分數或現代實驗。</p><div class="r83-workbench js-only"><label for="women-version">選擇傳本</label><select id="women-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+option+'</select>'+art+'<p id="women-question"></p><p id="women-answer" class="result"></p><p><a id="women-text" href="'+esc(womenGroups[0].urls[0])+'">原典</a>：<span id="women-loc"></span></p><div class="controls"><button id="women-back" type="button">退回一步</button><button id="women-reveal" type="button">揭開回答</button><button id="women-next" type="button">問下一位</button><button id="women-reset" type="button">重新查讀兩本</button></div><p id="women-status" role="status"></p></div><details id="women-static" class="story-more"><summary>兩本完整六組問答（不用操作也能閱讀）</summary>'+staticGroups+'</details><p class="source-door" id="early-nuns-witness"><a class="button secondary" id="women-source" href="./history-research.html#c20-003">婆蹉問答：巴漢原典及其他見證</a></p></div></section>';
 const extra='<aside id="women-third-witness" data-scope="PENDING" class="story-subbox"><h3>另一本古譯：已讀正文，獨立性待確認</h3><p>'+esc(womenPending.support)+'</p><p><a href="'+esc(womenPending.url)+'">'+esc(womenPending.title)+'｜'+esc(womenPending.locator)+'</a></p><p class="small">'+esc(womenPending.version)+'</p></aside>';
 const research='<section id="bhikkhuni-history" class="research-sec wide"><div class="container" id="c20-003"><h2>婆蹉問答｜早期共同見證與版本異文</h2><div id="e64">'+renderQualifiedClaim(womenClaim,womenWitnesses)+'</div>'+staticGroups+extra+'<p><a href="./history.html#women">返回婆蹉的逐次問答</a></p></div></section>';
 return {story,research,script:"("+installWomenDialogue.toString()+")("+JSON.stringify(publicWitnessRecords(womenClaim,womenWitnesses))+","+JSON.stringify(womenGroups)+","+JSON.stringify(womenOrders)+");\n"};
}

const retreatClaim=r9Claim("C11-014-R9-01");
const retreatWitnesses=[r9Evidence("E49-PALI"),r9Evidence("E49-DHARM"),r9Evidence("E49-MAHI"),r9Evidence("E49-SARVA"),r9Evidence("E49-MAHA"),r9Evidence("E49-MULA")];
function installRetreat(versions,doc=document){
 const root=doc.getElementById("vinaya-retreat-comparison");if(!root)return;
 const q=s=>root.querySelector(s);
 let version=0,near=false,blocked=false,present=true;
 function paint(){
  const w=versions[version],accessible=present&&(near||!blocked);
  q("#rt-version").value=String(version);q("#rt-current").textContent=w.support;q("#rt-locator").textContent=w.locator;q("#rt-text").setAttribute("href",w.url);
  q("#rt-group").setAttribute("transform",near?"translate(65 54)":"translate(252 54)");
  q("#rt-bridge").setAttribute("stroke-dasharray",blocked?"4 7":"none");
  q("#rt-barrier").setAttribute("opacity",blocked?"1":"0");
  q("#rt-mentor").setAttribute("opacity",present?"1":".15");
  q("#rt-contact").setAttribute("opacity",accessible?"1":".15");
  q("#rt-contact").setAttribute("d",near?"M65 82 V111":"M252 82 Q160 125 65 111");
  q("#rt-move").textContent=near?"搬回河對岸":"搬到近端共學點";
  q("#rt-road").textContent=blocked?"修復道路":"模擬道路中斷";q("#rt-road").setAttribute("aria-pressed",String(blocked));
  q("#rt-person").textContent=present?"聯絡人離開":"聯絡人返回";q("#rt-person").setAttribute("aria-pressed",String(!present));
  q("#rt-status").textContent=!present?"聯絡人不在：不論住處或道路是否暢通，仍需另行安排聯繫。":accessible?near?"已搬到近端，可以當面諮詢；遠端原有道路狀態仍保留。":"道路暢通，可以前往諮詢。": "道路中斷，河對岸無法前往諮詢。可移動共學點或修復道路；不據此判定任何律制罪責。";
 }
 q("#rt-move").addEventListener("click",()=>{near=!near;paint()});
 q("#rt-road").addEventListener("click",()=>{blocked=!blocked;paint()});
 q("#rt-person").addEventListener("click",()=>{present=!present;paint()});
 q("#rt-version").addEventListener("change",()=>{const n=Number(q("#rt-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#rt-reset").addEventListener("click",()=>{version=0;near=false;blocked=false;present=true;paint()});
 paint();
}
function buildRetreatSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-retreat-comparison"')&&historyHtml.includes('id="s-vinaya-retreat"')&&claims.some(c=>c.id==="C11-014")&&evidence.some(e=>e.id==="E49"),"S11_REAL_RETREAT_ROUTE");
 const p=projectQualifiedClaim(retreatClaim,retreatWitnesses);
 const options=retreatWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 145" width="100%" role="img" aria-label="現代虛構共學點及跨河道路。圓形小組可在河兩側移動，聯絡人可離開；虛線道路與叉號表示中斷。"><path d="M161 0 Q139 39 165 75 T158 145" stroke="#4d9cbd" stroke-width="34" fill="none" opacity=".65"/><path id="rt-bridge" d="M65 68 H252" stroke="currentColor" stroke-width="3" fill="none"/><g id="rt-barrier" opacity="0" stroke="#dc6363" stroke-width="5"><path d="M148 55l24 26 M172 55l-24 26"/></g><path id="rt-contact" d="M252 82 Q160 125 65 111" stroke="#469b7c" stroke-width="4" fill="none"/><g id="rt-group" transform="translate(252 54)"><circle r="17" fill="#c49b50" stroke="currentColor" stroke-width="1"/><text y="4" text-anchor="middle" font-size="11" fill="#1b1b1b">共學</text></g><g id="rt-mentor"><rect x="46" y="98" width="38" height="26" rx="6" fill="#8db6aa" stroke="currentColor"/><text x="65" y="114" text-anchor="middle" font-size="10" fill="#172b26">聯絡人</text></g><g fill="currentColor" font-size="12" text-anchor="middle"><text x="65" y="20">近端</text><text x="252" y="20">河對岸</text></g></svg>';
 const staticVersions=retreatWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<section id="vinaya-retreat-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>河的另一邊：把聯繫困難變成看得見的路線</h4><p>現代虛構社區共學情境：小組在河對岸，聯絡人在近端。改變住處、道路及聯絡人是否在場，看哪個條件使諮詢變得困難。切換古律傳本不改動情境，不能將模型當成古代戒律判決。</p><div class="r83-workbench js-only">'+art+'<div class="controls"><button id="rt-move" type="button">搬到近端共學點</button><button id="rt-road" type="button" aria-pressed="false">模擬道路中斷</button><button id="rt-person" type="button" aria-pressed="false">聯絡人離開</button><button id="rt-reset" type="button">重置情境</button></div><p id="rt-status" role="status"></p><label for="rt-version">分本原典</label><select id="rt-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="rt-current" class="result"></p><p><a id="rt-text" href="'+esc(retreatWitnesses[0].url)+'">原典</a>：<span id="rt-locator"></span></p></div><details id="rt-static" class="story-more"><summary>六律完整分本白話及不操作的情境說明</summary><p>道路中斷時，河對岸小組不能前往聯絡人；移到近端或修復道路可以恢復聯繫，但若聯絡人離開，仍需要其他安排。這是現代虛構模型，不是安居羯磨或罪責判定。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-retreat"><a class="button secondary" id="rt-source" href="./history-research.html#c11-014">安居六律：原典、故事及例外</a></p></section>';
 const research='<section id="retreat-research" class="research-sec wide"><div class="container" id="c11-014"><h2>比丘尼安居｜六律共同規範、異文與適用界線</h2><div id="e49">'+renderQualifiedClaim(retreatClaim,retreatWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-retreat-comparison">返回共學路線操作</a></p></div></section>';
 return {story,research,script:"("+installRetreat.toString()+")("+JSON.stringify(publicWitnessRecords(retreatClaim,retreatWitnesses))+");\n"};
}

const admonitionClaim=r9Claim("C11-016-R9-01");
const admonitionWitnesses=[r9Evidence("E51-PALI"),r9Evidence("E51-DHARM"),r9Evidence("E51-MAHI"),r9Evidence("E51-SARVA"),r9Evidence("E51-MAHA"),r9Evidence("E51-MULA")];
function installAdmonition(versions,doc=document){
 const root=doc.getElementById("vinaya-admonition-comparison");if(!root)return;const q=s=>root.querySelector(s);
 let version=0,phase=0,available=true;
 function paint(){
  const w=versions[version];
  q("#ad-version").value=String(version);q("#ad-current").textContent=w.support;q("#ad-locator").textContent=w.locator;q("#ad-text").setAttribute("href",w.url);
  q("#ad-envelope").setAttribute("transform",phase===0?"translate(58 75)":phase===1?"translate(160 75)":"translate(262 75)");
  q("#ad-reply").setAttribute("opacity",phase===3?"1":"0");
  q("#ad-mentor").setAttribute("opacity",available?"1":".2");
  q("#ad-available").textContent=available?"聯絡人暫時不在":"聯絡人返回";q("#ad-available").setAttribute("aria-pressed",String(!available));
  q("#ad-send").disabled=phase!==0;q("#ad-deliver").disabled=phase!==1;q("#ad-answer").disabled=phase!==2;q("#ad-retract").disabled=phase===0||phase===3;
  q("#ad-status").textContent=phase===0?"請求尚未送出。":phase===1?available?"已送出請求，但仍在路上，尚未受教。":"聯絡人不在，請求仍在路上；不是已接受教誡。":phase===2?available?"對方已收件，仍未回覆。":"已收件，但聯絡人暫時不在；等待回覆。":"已取得回覆，與提出請求是兩個不同的事件。這是虛構共學情境，不是律制完成紀錄。";
 }
 q("#ad-send").addEventListener("click",()=>{if(phase===0){phase=1;paint()}});
 q("#ad-deliver").addEventListener("click",()=>{if(phase===1&&available){phase=2;paint()}});
 q("#ad-answer").addEventListener("click",()=>{if(phase===2&&available){phase=3;paint()}});
 q("#ad-retract").addEventListener("click",()=>{if(phase===1||phase===2){phase=0;paint()}});
 q("#ad-available").addEventListener("click",()=>{available=!available;paint()});
 q("#ad-version").addEventListener("change",()=>{const n=Number(q("#ad-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#ad-reset").addEventListener("click",()=>{version=0;phase=0;available=true;paint()});paint();
}
function buildAdmonitionSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-admonition-comparison"')&&historyHtml.includes('id="s-vinaya-admonition"')&&claims.some(c=>c.id==="C11-016")&&evidence.some(e=>e.id==="E51"),"S11_REAL_ADMONITION_ROUTE");
 const p=projectQualifiedClaim(admonitionClaim,admonitionWitnesses);
 const options=admonitionWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 147" width="100%" role="img" aria-label="虛構共學聯絡：請求信封從讀書小組經途中到聯絡人；回信顯示為另一個事件。"><rect x="22" y="14" width="72" height="35" rx="8" fill="#8db6aa" stroke="currentColor"/><text x="58" y="35" fill="#17312b" text-anchor="middle" font-size="12">讀書小組</text><g id="ad-mentor"><rect x="226" y="14" width="72" height="35" rx="8" fill="#8db6aa" stroke="currentColor"/><text x="262" y="35" fill="#17312b" text-anchor="middle" font-size="12">聯絡人</text></g><path d="M58 75 H262" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><g id="ad-envelope" transform="translate(58 75)"><rect x="-15" y="-11" width="30" height="22" rx="3" fill="#e0b95c" stroke="currentColor"/><path d="M-15 -10 L0 2 L15 -10" fill="none" stroke="#41361b" stroke-width="2"/></g><g id="ad-reply" opacity="0"><path d="M262 100 Q160 143 58 100" fill="none" stroke="#79bfa5" stroke-width="4"/><path d="M58 100l15 -2 -7 13" fill="#79bfa5"/><text x="160" y="134" fill="currentColor" text-anchor="middle" font-size="12">已收到回覆</text></g></svg>';
 const staticVersions=admonitionWitnesses.map(w=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p></article>').join("");
 const story='<section id="vinaya-admonition-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>共學小組的請求與回信</h4><p>現代虛構情境：讀書小組遇到疑問，準備請教聯絡人。把請求送出、確認對方收件，再取得回覆；也可以撤回未獲回覆的請求或模擬聯絡人不在。切換古律傳本不會替你取得回覆。</p><div class="r83-workbench js-only">'+art+'<div class="controls"><button id="ad-send" type="button">送出請求</button><button id="ad-deliver" type="button">確認收件</button><button id="ad-answer" type="button">取得回覆</button><button id="ad-retract" type="button">撤回請求</button><button id="ad-available" type="button" aria-pressed="false">聯絡人暫時不在</button><button id="ad-reset" type="button">重置情境</button></div><p id="ad-status" role="status"></p><label for="ad-version">分本原典</label><select id="ad-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="ad-current" class="result"></p><p><a id="ad-text" href="'+esc(admonitionWitnesses[0].url)+'">原典</a>：<span id="ad-locator"></span></p></div><details id="ad-static" class="story-more"><summary>六律分本白話及不操作的情境說明</summary><p>送出請求、確認收件和實際取得回覆是不同事件；聯絡人暫時不在時，不因送出請求即視為已受教。這只是現代虛構共學情境，不是古代律制完成紀錄。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-admonition"><a class="button secondary" id="ad-source" href="./history-research.html#c11-016">半月教誡：六律原典及異文</a></p></section>';
 const research='<section id="admonition-research" class="research-sec wide"><div class="container" id="c11-016"><h2>半月教誡｜求、受、布薩與各律界線</h2><div id="e51">'+renderQualifiedClaim(admonitionClaim,admonitionWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-admonition-comparison">返回共學請求及回信</a></p></div></section>';
 return {story,research,script:"("+installAdmonition.toString()+")("+JSON.stringify(publicWitnessRecords(admonitionClaim,admonitionWitnesses))+");\n"};
}

const trainingClaim=r9Claim("C11-017-R9-01");
const trainingWitnesses=[r9Evidence("E52-PALI"),r9Evidence("E52-DHARM"),r9Evidence("E52-MAHI"),r9Evidence("E52-SARVA"),r9Evidence("E52-MAHA"),r9Evidence("E52-MULA")];
function installTraining(versions,doc=document){
 const root=doc.getElementById("vinaya-training-comparison");if(!root)return;const q=s=>root.querySelector(s);
 let version=0,time=0,practice=0,review=false;
 function paint(){
  const w=versions[version],ready=time===2&&practice===2;if(!ready)review=false;
  q("#tr-version").value=String(version);q("#tr-current").textContent=w.support;q("#tr-locator").textContent=w.locator;q("#tr-text").setAttribute("href",w.url);
  q("#tr-time-bar").setAttribute("width",String(time*91));q("#tr-practice-bar").setAttribute("width",String(practice*91));q("#tr-seal").setAttribute("opacity",review?"1":"0");
  q("#tr-time").textContent=time+"／2 年（模擬）";q("#tr-practice").textContent=practice+"／2 份實作紀錄";
  q("#tr-year").disabled=time===2;q("#tr-year-back").disabled=time===0;q("#tr-learn").disabled=practice===2;q("#tr-learn-back").disabled=practice===0;q("#tr-review").disabled=!ready;
  q("#tr-review").textContent=review?"撤回複核紀錄":"登錄複核紀錄";q("#tr-review").setAttribute("aria-pressed",String(review));
  q("#tr-status").textContent=time<2?"時間尚未走完；實作紀錄可以獨立累積。":practice<2?"年數已滿，實作紀錄不足；不能將時間當成學習。":!review?"年數及實作紀錄都齊了，但尚未複核。":"三類紀錄已分別登錄；這不是受戒證明或羯磨效力判定。";
 }
 q("#tr-year").addEventListener("click",()=>{if(time<2){time++;paint()}});
 q("#tr-year-back").addEventListener("click",()=>{if(time>0){time--;paint()}});
 q("#tr-learn").addEventListener("click",()=>{if(practice<2){practice++;paint()}});
 q("#tr-learn-back").addEventListener("click",()=>{if(practice>0){practice--;paint()}});
 q("#tr-review").addEventListener("click",()=>{if(time===2&&practice===2){review=!review;paint()}});
 q("#tr-version").addEventListener("change",()=>{const n=Number(q("#tr-version").value);if(Number.isInteger(n)&&n>=0&&n<versions.length){version=n;paint()}});
 q("#tr-reset").addEventListener("click",()=>{version=0;time=0;practice=0;review=false;paint()});paint();
}
function buildTrainingSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="vinaya-training-comparison"')&&historyHtml.includes('id="s-vinaya-training"')&&claims.some(c=>c.id==="C11-017")&&evidence.some(e=>e.id==="E52"),"S11_REAL_TRAINING_ROUTE");
 const p=projectQualifiedClaim(trainingClaim,trainingWitnesses);
 const options=trainingWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const art='<svg viewBox="0 0 320 156" width="100%" role="img" aria-label="志工培訓檔案：時間軸、實作紀錄及複核章為三個獨立項目。"><text x="12" y="30" fill="currentColor" font-size="14">時間</text><rect x="82" y="14" width="182" height="24" rx="5" fill="none" stroke="currentColor"/><rect id="tr-time-bar" x="82" y="14" width="0" height="24" rx="5" fill="#8db6aa"/><path d="M173 14V38" stroke="currentColor"/><text x="12" y="75" fill="currentColor" font-size="14">實作</text><rect x="82" y="59" width="182" height="24" rx="5" fill="none" stroke="currentColor"/><rect id="tr-practice-bar" x="82" y="59" width="0" height="24" rx="5" fill="#e0b95c"/><path d="M173 59V83" stroke="currentColor"/><rect x="82" y="102" width="182" height="42" rx="6" fill="none" stroke="currentColor" stroke-dasharray="4 4"/><text x="12" y="126" fill="currentColor" font-size="14">複核</text><g id="tr-seal" opacity="0"><rect x="110" y="110" width="126" height="26" rx="5" fill="#8db6aa" stroke="currentColor"/><text x="173" y="128" text-anchor="middle" font-size="14" fill="#17312b">已登錄</text></g></svg>';
 const pc64='<p><a href="https://suttacentral.net/pli-tv-bi-vb-pc64/pli/ms">巴利律 Pc64 原文（另一條戒）</a></p>';
 const staticVersions=trainingWitnesses.map((w,i)=>'<article class="story-subbox"><h4>'+esc(w.title)+'</h4><p>'+esc(w.support)+'</p><p><a href="'+esc(w.url)+'">'+esc(w.locator)+'</a></p>'+(i===0?pc64:'')+'</article>').join("");
 const story='<section id="vinaya-training-comparison" class="story-subbox"><h3>'+esc(p.statement)+'</h3><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h4>把培訓檔案分清楚</h4><p>現代虛構情境：圖書室志工小安等待培訓完成。試著只讓時間經過，再分別補上實作紀錄及複核紀錄。抽走紀錄時，複核也會撤回；切換律本只改變參考資料。這不是古代戒律的模擬授具程序。</p><div class="r83-workbench js-only">'+art+'<p id="tr-time"></p><p id="tr-practice"></p><div class="controls"><button id="tr-year" type="button">時間向前一年</button><button id="tr-year-back" type="button">時間退回一年</button><button id="tr-learn" type="button">加入實作紀錄</button><button id="tr-learn-back" type="button">抽走實作紀錄</button><button id="tr-review" type="button" aria-pressed="false">登錄複核紀錄</button><button id="tr-reset" type="button">重置檔案</button></div><p id="tr-status" role="status"></p><label for="tr-version">分本原典</label><select id="tr-version" style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit">'+options+'</select><p id="tr-current" class="result"></p><p><a id="tr-text" href="'+esc(trainingWitnesses[0].url)+'">原典</a>：<span id="tr-locator"></span></p></div><details id="tr-static" class="story-more"><summary>六律分本白話與不操作的情境說明</summary><p>時間走完、實作紀錄齊全、複核紀錄各自成立；抽走實作或退回時間就撤回複核。此為現代志工虛構模型，不是受戒證明或羯磨效力判定。</p>'+staticVersions+'</details><p class="source-door" id="s-vinaya-training"><a class="button secondary" id="tr-source" href="./history-research.html#c11-017">學戒與授具：六律原典及異文</a></p></section>';
 const research='<section id="training-research" class="research-sec wide"><div class="container" id="c11-017"><h2>學戒與授具｜先學、實學與不同程序</h2><div id="e52">'+renderQualifiedClaim(trainingClaim,trainingWitnesses)+'</div>'+staticVersions+'<p><a href="./history.html#vinaya-training-comparison">返回培訓檔案</a></p></div></section>';
 return {story,research,script:"("+installTraining.toString()+")("+JSON.stringify(publicWitnessRecords(trainingClaim,trainingWitnesses))+");\n"};
}


/* S22: external teaching exercise reuses two admitted propositions, not a new CORE. */
const labAxes=[["history","文本與歷史"],["doctrine","教法一致性"],["effect","實際效果"],["context","查證背景（不單獨證成）"]];
function projectLabPresentation(claim,records){
 const p=projectQualifiedClaim(claim,records),reviewed=r9Claim(claim.id).labPresentation;
 need(reviewed&&["boundaries","historical","doctrinal","revisions"].every(k=>nonblank(reviewed[k])),"R9_LAB_PRESENTATION "+claim.id);
 return {...p,labPresentation:reviewed};
}
function checkLabPresentation(){
 const good=makeLabCases();
 for(const [claim,records] of [[pilot,witnesses],[K,KW]]){
  const p=projectLabPresentation(claim,records);
  need(JSON.stringify(p)===JSON.stringify(projectLabPresentation(claim,[...records].reverse())),"R9_LAB_WITNESS_ORDER");
  for(const k of ["boundaries","historical","doctrinal","revisions"])expectReject(()=>projectLabPresentation({...claim,labPresentation:{...claim.labPresentation,[k]:"UNADMITTED_FIXTURE"}},records),"R9_PUBLIC_CLAIM_MISMATCH");
  expectReject(()=>projectLabPresentation(claim,records.map((w,i)=>i?{...w,url:records[0].url}:w)),"R9_PUBLIC_WITNESS_MISMATCH");
 }
 need(good[0].verdicts[0].includes("不是古鼓事件")&&good[1].verdicts[0].includes("不能說所有本")&&good[0].revision.includes("尚待實證")&&good[1].revision.includes("不能保證"),"R9_LAB_BOUNDARIES");
}
function makeLabCases(){
 const sources=[projectLabPresentation(pilot,witnesses),projectLabPresentation(K,KW)];
 const titles=["古鼓海報","伽藍課程廣告"];
 const rumors=["兩本古經都講修鼓，所以所有現代改編必定破壞佛法；聽這面鼓就一定減壓。","每一部早期傳本都列同樣十條理由；只要上完這堂課，從此不會遇到疾病或災害。"];
 const effects=["未取得此鼓減壓的對照研究，效果尚不能判定。","未取得此課程能免除疾病或災害的可靠研究，不能承諾效果。"];
 return sources.map((p,i)=>{
  const cards=[
   {label:"1｜追溯來源",axis:"history",body:p.sources[0].title+"；"+p.sources[0].locator+"。"+p.sources[0].support,url:p.sources[0].url,why:"是第一份早期正文，不足以單獨證成所有傳承。"},
   {label:"2｜跨傳承比對",axis:"history",body:p.sources[1].title+"；"+p.sources[1].locator+"。"+p.sources[1].support,url:p.sources[1].url,why:"另一傳承的正文可比較共有內容與異文，不是古代事件的獨立目擊。"},
   {label:"3｜實物與年代",axis:"history",body:"本虛構案未提供可獨立定年的古代實物，不能用海報的仿古圖案補上證據缺口。",why:"紀錄歷史證據缺口，不將缺證據當作反證。"},
   {label:"4｜教義及異文",axis:"doctrine",body:p.labPresentation.boundaries,url:"./history-research.html#"+p.id.toLowerCase(),why:"只支持經文內容相容與否，不能證明宣傳效果。"},
   {label:"5｜利益與動機",axis:"context",body:"現代虛構案：販售者希望提高報名或購買意願；即使存在利益，也不能直接推出原典或說法必假。",why:"提醒追查利益，不是三軸任一項的充分證據。"},
   {label:"6｜實際效果",axis:"effect",body:effects[i]+" 若研究效果，須界定對象、比較條件、結果與限制。",why:"缺少實證不等於已證無效，古經也不能替代研究。"},
   {label:"7｜保留修正",axis:"context",body:"保留原海報、比對異文與尚待資料；如果日後找到新見證或可靠研究，重新審查相應的一軸。",why:"保留修正程序，不以一次結論封閉後續查證。"}
  ];
  return {title:titles[i],rumor:rumors[i],cards,verdicts:[p.labPresentation.historical,p.labPresentation.doctrinal,effects[i]],revision:p.labPresentation.revisions,source:"./history-research.html#"+p.id.toLowerCase()};
 });
}
function makeLabModel(cases){
 let active=0,card=0,states=cases.map(()=>({placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false}));
 const s=()=>states[active],valid=()=>s().placements.every((x,i)=>x===cases[active].cards[i].axis);
 return {
  selectCase(i){if(!Number.isInteger(i)||!cases[i])return false;active=i;card=0;return true},
  selectCard(i){if(!Number.isInteger(i)||!cases[active].cards[i])return false;card=i;return true},
  initial(i,v){if(![0,1,2].includes(i)||!["","支持","不支持","尚未確定"].includes(v))return false;if(s().initial[i]!==v){s().initial[i]=v;s().revised=false}return true},
  move(axis){if(!["","history","doctrine","effect","context"].includes(axis))return false;if(s().placements[card]!==axis){s().placements[card]=axis;s().revised=false}return true},
  revise(){if(!valid()||!s().initial.every(Boolean))return false;s().revised=true;return true},
  reset(){states[active]={placements:Array(7).fill(""),initial:Array(3).fill(""),revised:false};card=0},
  snapshot(){return {active,card,placements:[...s().placements],initial:[...s().initial],revised:s().revised,ready:valid()&&s().initial.every(Boolean)}}
 };
}
function installLab(cases,axes,makeModel,doc=document){
 const root=doc.getElementById("lab");if(!root)return;
 const q=id=>root.querySelector("#"+id),m=makeModel(cases);
 function nextUnresolved(s){const cards=cases[s.active].cards,keys=cards.map((_,i)=>i);return keys.slice(s.card+1).concat(keys.slice(0,s.card)).find(i=>s.placements[i]!==cards[i].axis);}
 function draw(){
  const s=m.snapshot(),c=cases[s.active],card=c.cards[s.card],placed=s.placements[s.card];
  q("lab-case").value=String(s.active);q("lab-card").value=String(s.card);q("lab-original").textContent=c.rumor;
  q("lab-card-title").textContent=card.label;q("lab-card-body").textContent=card.body;
  q("lab-card-source").hidden=!card.url;if(card.url)q("lab-card-source").setAttribute("href",card.url);else q("lab-card-source").removeAttribute("href");
  q("lab-card-placement").textContent=!placed?"尚未歸檔":placed===card.axis?"歸檔適切："+card.why:"需重查：這張卡不能直接支撐所選欄位。"+card.why;
  axes.forEach(([id,label])=>{
   const list=c.cards.filter((_,i)=>s.placements[i]===id).map(x=>x.label);
   q("lab-tray-"+id).textContent=list.length?list.join("、"):"尚無卡片";
   q("lab-move-"+id).setAttribute("aria-pressed",String(placed===id));
  });
  q("lab-remove").disabled=!placed;q("lab-next").disabled=nextUnresolved(s)===undefined;
  for(let i=0;i<3;i++){q("lab-initial-"+i).value=s.initial[i];q("lab-verdict-"+i).textContent=s.revised?"初判："+s.initial[i]+"；修訂："+c.verdicts[i]:"尚未整理修訂結論。"}
  const n=s.placements.filter(Boolean).length,correct=s.placements.filter((x,i)=>x===c.cards[i].axis).length;
  q("lab-status").textContent="已歸檔 "+n+"／7 張，其中 "+correct+" 張用途適切。"+(s.ready?"可整理修訂海報。":"先保留三軸初判，再檢查每張卡的用途。");
  q("lab-revise").disabled=!s.ready;q("lab-revision").textContent=s.revised?c.revision:"修訂版尚未產生；原海報會保留。";
  q("lab-source").setAttribute("href",c.source);
 }
 q("lab-case").addEventListener("change",e=>{m.selectCase(Number(e.target.value));draw()});
 q("lab-card").addEventListener("change",e=>{m.selectCard(Number(e.target.value));draw()});
 for(let i=0;i<3;i++)q("lab-initial-"+i).addEventListener("change",e=>{m.initial(i,e.target.value);draw()});
 axes.forEach(([id])=>q("lab-move-"+id).addEventListener("click",()=>{m.move(id);draw()}));
 q("lab-remove").addEventListener("click",()=>{m.move("");draw()});
 q("lab-next").addEventListener("click",()=>{const next=nextUnresolved(m.snapshot());if(next===undefined)return;m.selectCard(next);draw();q("lab-card-title").focus();});
 q("lab-revise").addEventListener("click",()=>{m.revise();draw()});
 q("lab-reset").addEventListener("click",()=>{m.reset();draw()});
 draw();q("lab-static").open=false;
}
function buildLabSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="lab"')&&historyHtml.includes('id="s22-dossier"')&&claims.some(c=>c.id==="C22-001")&&evidence.some(e=>e.id==="E31"),"S22_REAL_LAB_ROUTE");
 const cases=makeLabCases();
 const caseOptions=cases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("");
 const cardOptions=cases[0].cards.map((c,i)=>'<option value="'+i+'">'+esc(c.label)+'</option>').join("");
 const selectStyle=' style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit"';
 const initial=labAxes.slice(0,3).map(([id,label],i)=>'<label for="lab-initial-'+i+'">'+esc(label)+'初判</label><select id="lab-initial-'+i+'"'+selectStyle+'><option value="">先保留判斷</option><option>支持</option><option>不支持</option><option>尚未確定</option></select>').join("");
 const trays=labAxes.map(([id,label])=>'<article class="story-subbox"><h4>'+esc(label)+'</h4><p id="lab-tray-'+id+'">尚無卡片</p><button type="button" id="lab-move-'+id+'" aria-pressed="false">移入'+esc(label)+'</button></article>').join("");
 const verdicts=labAxes.slice(0,3).map(([id,label],i)=>'<h4>'+esc(label)+'</h4><p id="lab-verdict-'+i+'"></p>').join("");
 const staticCases=cases.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p><strong>虛構原海報：</strong>'+esc(c.rumor)+'</p><ol>'+c.cards.map(x=>'<li><strong>'+esc(x.label)+'</strong>：'+esc(x.body)+' <em>'+esc(labAxes.find(a=>a[0]===x.axis)[1])+'</em>。'+esc(x.why)+(x.url?' <a href="'+esc(x.url)+'">查閱來源</a>':'')+'</li>').join("")+'</ol>'+c.verdicts.map((v,i)=>'<p><strong>'+esc(labAxes[i][1])+'：</strong>'+esc(v)+'</p>').join("")+'<p><strong>修訂海報：</strong>'+esc(c.revision)+'</p><p><a href="'+esc(c.source)+'">回到已核原典及異文</a></p></article>').join("");
 const story='<section id="lab" class="chapter theme-archive"><div class="container"><h2>把查證方法帶回生活</h2><div class="story-narrative"><p class="story-lead">你收到兩張宣稱有古經依據的現代海報。不要急著相信或否定；先拆成文本與歷史、教法一致性、實際效果三個不同的問題。</p><p>這是現代虛構的編輯室練習（外部教學改編），只重用本館已遷移的古鼓和伽藍原典。七步整理是現代研究方法，不是古經逐字所列，也不是療效實驗。</p><figure class="story-subbox"><img id="lab-illustration" src="assets/history/illustrations/act4-diorama.webp" width="640" height="640" loading="lazy" style="display:block;width:100%;max-width:200px;height:auto;margin:0 auto" alt="一本打開的大書上有書桌、綠色檯燈與放大鏡的微縮模型"><figcaption class="small">現代生成插圖：想像的查證桌，不是考古實物。</figcaption></figure></div><div id="s22-dossier" class="r83-workbench js-only"><label for="lab-case">選擇海報</label><select id="lab-case"'+selectStyle+'>'+caseOptions+'</select><h3>收到的原海報（虛構）</h3><p id="lab-original"></p>'+initial+'<h3>把七張材料移入適當的查證欄位</h3><p id="lab-status" role="status"></p><label for="lab-card">選擇材料</label><select id="lab-card"'+selectStyle+'>'+cardOptions+'</select><h4 id="lab-card-title" tabindex="-1"></h4><p id="lab-card-body"></p><p><a id="lab-card-source" href="'+esc(cases[0].cards[0].url)+'">閱讀原典或對讀</a></p><p id="lab-card-placement" role="status"></p>'+trays+'<div class="controls"><button id="lab-remove" type="button">退回選中材料</button><button id="lab-next" type="button">下一張待查材料</button><button id="lab-reset" type="button">重置本案</button></div><button id="lab-revise" type="button">整理修訂海報</button><h3>三個問題的修訂結果</h3>'+verdicts+'<h3>修訂海報（原海報仍保留）</h3><p id="lab-revision" role="status"></p><p><a id="lab-source" href="'+esc(cases[0].source)+'">查閱本案共同原典及異文</a></p></div><details id="lab-static" class="story-more" open><summary>不用操作也能完整閱讀兩個案卷</summary>'+staticCases+'</details><p><a id="lab-method" href="./history-research.html#method">三軸證據與七步方法的限制</a></p></div></section>';
 const research='<section id="method" class="research-sec wide"><div class="container"><h2>查證工作台｜現代方法，不是佛說清單</h2><p>外部教學改編。文本共同性、教義一致性、實際效果是三個不同問題；可定年實物只能支持其具體命題，利益也不直接證明真偽。本練習不新增古代命題，也不提供科學實驗結果。</p><p>兩案均重用已核的早期共同命題，未重印任何未合格歷史底稿；版本異文與證據界線依原登錄。</p><div id="lab-library">'+cases.map(c=>'<p><a href="'+esc(c.source)+'">'+esc(c.title)+'：對讀原典、版本與限制</a></p>').join("")+'</div><p><a href="./history.html#lab">返回查證工作台</a></p></div></section>';
 return {story,research,script:"("+installLab.toString()+")("+JSON.stringify(cases)+","+JSON.stringify(labAxes)+","+makeLabModel.toString()+");\n"};
}


function buildScopedNavigation(entries){
 const quickHrefs=["./index.html#other-stories","./merit.html#story","./history.html#four"];
 const groups=[["./index.html#","第一篇・生活故事"],["./merit.html#","第二篇・布施與修行"],["./history.html#","第三篇・共同經律"],["./history-research.html#","原典研究"]];
 const link=e=>'<a href="'+esc(e.href)+'">'+esc(e.label)+'</a>';
 const quick=quickHrefs.map(h=>entries.find(e=>e.href===h));need(quick.every(Boolean),"NAV_PRIMARY_ROUTE");
 // Quick chapter entrances must also be discoverable in the full topic index.
 const rest=[...quick,{href:"./history-research.html#library",label:"共同原典索引"},...entries.filter(e=>!quickHrefs.includes(e.href))];
 need(new Set(rest.map(e=>e.href)).size===rest.length,"NAV_DUPLICATE_ROUTE");
 need(rest.every(e=>groups.filter(g=>e.href.startsWith(g[0])).length===1),"NAV_UNGROUPED_ROUTE");
 return '<nav id="r9-quick-nav" class="controls" aria-label="篇章入口">'+quick.map(link).join("")+'<a href="./history-research.html#library">原典索引</a></nav><details id="r9-topics" class="story-more"><summary>瀏覽全部主題</summary><nav aria-label="全部閱讀主題">'+groups.map(([prefix,title])=>'<div><h3>'+esc(title)+'</h3><div class="controls">'+rest.filter(e=>e.href.startsWith(prefix)).map(link).join("")+'</div></div>').join("")+'</nav></details>';
}
function installScopedLibrarySearch(doc=document){
 const root=doc.getElementById("library");if(!root)return;
 const input=root.querySelector("#core-search"),clear=root.querySelector("#core-search-clear"),status=root.querySelector("#core-search-status");
 if(!input||!clear||!status)throw Error("R9 library search controls missing");
 const normalize=s=>String(s).normalize("NFKC").toLowerCase();
 const compact=s=>normalize(s).replace(/[^\p{L}\p{N}\p{M}]/gu,"");
 const canonical=s=>normalize(s).replace(/\b(dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\s+(?=\d)/g,"$1").replace(/(\d)\s*\.\s*(?=\d)/g,"$1.");
 const number=/^(?:dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\d+(?:\.\d+)*$/;
 const taisho=/^t\d{1,2}\.\d+[abc]\d{0,2}$/;
 const aliases={"c11-002-r9-01":"苦集滅道 四聖諦","c11-004-r9-01":"十二因緣 十二支","c11-002-r9-02":"無我 非我 五蘊","c13-005-r9-01":"生氣 瞋怒 忍耐 鋸喻","c00-007-r9-01":"大象 象跡","c00-010-r9-01":"大象 盲人摸象","c00-024-r9-01":"一切漏 煩惱","c13-003-r9-01":"聖求 求道","c06-002-r9-01":"八念 大人八念"};
 const groups=[...root.querySelectorAll("details[data-core-index-group]")].map(node=>({node,summary:node.querySelector("summary"),label:node.dataset.coreIndexGroup,entries:[...node.querySelectorAll("a[data-core-index]")].map(link=>{
  const id=link.dataset.coreIndex,article=doc.getElementById(id);
  if(!article||article.dataset.scope!=="CORE")throw Error("R9 library search requires admitted article "+id);
  const codes=new Set();
  const sources=[...article.querySelectorAll(":scope > ul > li")].map(li=>{
   const a=li.querySelector(":scope > a"),href=a?.getAttribute("href")||"";
   const text=(a?.textContent||"")+" "+[...li.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ");
   for(const m of canonical(text+" "+href).matchAll(/\b(?:dn|mn|sn|an|ma|sa|da|ea|ud|dhp|iti|snp|uv)\d+(?:\.\d+)*\b/g))codes.add(m[0]);
   for(const m of normalize(href).matchAll(/\bt(\d{1,2})n[\da-z]+_p0*(\d+)([abc])(\d{2})/g)){
    const vol=String(Number(m[1])).padStart(2,"0"),page=String(Number(m[2]))+m[3];
    for(const prefix of new Set(["t"+vol+".","t"+Number(vol)+"."])){codes.add(prefix+page);codes.add(prefix+page+m[4])}
   }
   return text;
  });
  return {node:link.closest("li"),key:compact([id,link.textContent,aliases[id]||"",...sources].join(" ")),codes};
 })}));
 const total=groups.reduce((n,g)=>n+g.entries.length,0);let saved=null;
 function draw(){
  const raw=canonical(input.value.trim()),terms=raw.split(/[\s、,;]+/).filter(t=>compact(t)),active=terms.length>0;
  if(active&&!saved)saved=groups.map(g=>g.node.open);
  let found=0;
  for(let i=0;i<groups.length;i++){
   const g=groups[i];let count=0;
   for(const e of g.entries){const show=!active||terms.every(t=>number.test(t)||taisho.test(t)?e.codes.has(t):e.key.includes(compact(t)));e.node.hidden=!show;if(show)count++}
   found+=count;g.node.hidden=active&&count===0;
   g.summary.textContent=g.label+"（"+(active?count+" / ":"")+g.entries.length+"項）";
   if(active)g.node.open=count>0;else if(saved)g.node.open=saved[i];
  }
  if(!active)saved=null;
  clear.disabled=input.value.length===0;
  status.textContent=active?(found?"找到 "+found+" 項共同命題（共 "+total+" 項）。":"找不到相符的共同命題。請試較短的經名、經號或主題。這不代表該經文不存在。"):"目前顯示全部 "+total+" 項共同命題。";
 }
 function reset(){input.value="";draw();input.focus()}
 input.addEventListener("input",draw);input.addEventListener("keydown",e=>{if(e.key==="Escape"&&input.value){e.preventDefault();reset()}});
 clear.addEventListener("click",reset);draw();
}

function buildScopedLibrary(research,registry){
 const canonical=new Map(registry.claims.map(c=>[c.id.toLowerCase(),c]));
 const entries=validateCoreResearchCards(research,registry).map(id=>({id,title:esc(canonical.get(id).statement)}));
 const all=[...research.matchAll(/<article\b[^>]*\bdata-scope="CORE"[^>]*\bid="([^"]+)"[^>]*>/g)].map(m=>m[1]);
 need(entries.length>0&&entries.length===all.length&&new Set(entries.map(x=>x.id)).size===all.length&&all.every(id=>entries.some(e=>e.id===id)),"LIBRARY_CORE_INDEX_INCOMPLETE");
 const groups=[["生活、因果與布施",/^c(?:00|15)-/],["辨別教法與查證",/^c0[1-6]-/],["共同經律、修行及僧團",/^c(?:10|11|13|20)-/]];
 need(entries.every(e=>groups.filter(g=>g[1].test(e.id)).length===1),"LIBRARY_CORE_INDEX_UNGROUPED");
 return '<section id="library" class="research-sec wide"><div class="container"><h2>共同早期經律原典索引</h2><p>目前已遷移的'+entries.length+'項限定共同命題，並非完整經律總數或產品完成率。每個入口直達原典傳承、段落、版本及異文，不含未合格原稿全文。</p><div class="story-subbox js-only"><label for="core-search"><strong>搜尋共同原典</strong></label><input id="core-search" type="search" autocomplete="off" placeholder="例如：八念、AN 8.30、T01.540c" aria-describedby="core-search-help"><p id="core-search-help" class="small">只查已入選的命題名稱、編號及其原典經名／定位。輸入即篩選，Esc 或清除可還原原本展開狀態。</p><button id="core-search-clear" type="button" disabled>清除搜尋</button><p id="core-search-status" role="status" aria-live="polite"></p></div>'+groups.map(([name,pattern],i)=>{const items=entries.filter(e=>pattern.test(e.id));return '<details id="library-group-'+i+'" data-core-index-group="'+esc(name)+'" class="story-more"><summary>'+esc(name)+'（'+items.length+'項）</summary><ul>'+items.map(e=>'<li><a data-core-index="'+esc(e.id)+'" href="#'+esc(e.id)+'">'+e.title+'</a></li>').join("")+'</ul></details>'}).join("")+'<p><a href="./history.html#library">返回探索館的原典入口</a></p></div></section>';
}

const sixClaim=r9Claim("C15-001-R9-01");
const sixWitnesses=[r9Evidence("E22-DN31"),r9Evidence("E22-DA16"),r9Evidence("E22-MA135")];
// Reviewed ancient material is projected from the admitted claim and three edition records.
// The following rows contain only the explicitly fictional modern interaction.
const sixModernPairs=[
  {
    "key": "parent",
    "moves": [
      "安排生活照護",
      "與孩子討論需要"
    ],
    "results": [
      "你安排了送餐與就醫交通。生活照護有了具體計畫，不等於子女須順從不當要求。",
      "父母聆聽孩子並討論能給的支持；孩子不必以服從交換照護。"
    ]
  },
  {
    "key": "teacher",
    "moves": [
      "帶著問題準時到課",
      "示範並解答"
    ],
    "results": [
      "學生帶著實際問題來學習。",
      "老師示範做法並回答疑問，知識不再只停在口號。"
    ]
  },
  {
    "key": "spouse",
    "moves": [
      "共同決定家用預算",
      "討論家務與生活安排"
    ],
    "results": [
      "家用預算放到兩人都能看見的位置。",
      "伴侶提出自己的需要並參與協調；任何一方都不應被強迫。"
    ]
  },
  {
    "key": "friend",
    "moves": [
      "提供實際援助",
      "在困難時回應"
    ],
    "results": [
      "你把能提供的物資與時間說清楚。",
      "朋友在困難時協助尋找資源；互助不表示必須等價回報。"
    ]
  },
  {
    "key": "worker",
    "moves": [
      "調整工作量並安排休息",
      "回報工作與安全問題"
    ],
    "results": [
      "工作安排依能力調整，休息時間有了明確位置。",
      "工作者提出真實進度及安全疑慮。這不是對不當工時的服從。"
    ]
  },
  {
    "key": "practitioner",
    "moves": [
      "提供自願且可負擔的物資",
      "分享教導並回答疑問"
    ],
    "results": [
      "物資放入自願供給區，沒有附加求神通或保證果報的契約。",
      "修行者提供教導；本模型不評定身分、證悟或功德。"
    ]
  }
];
function sixPassageUrl(w,loc){
 if(w.textKey==="DN31"){
  const m=loc.match(/^DN31:(\d+\.\d+)–\d+$/);
  need(m&&w.url==="https://suttacentral.net/dn31/pli/ms","R9_SIX_EDITION_LOCATOR "+w.id);
  return w.url+"#"+m[1];
 }
 const m=loc.match(/^T01\.(\d{2,3})([abc])(\d{2})[–-](?:\d{2,3}[abc])?\d{2}$/),edition={DA16:"0001",MA135:"0026"}[w.textKey];
 need(m&&edition,"R9_SIX_EDITION_LOCATOR "+w.id);
 return "https://cbetaonline.dila.edu.tw/zh/T01n"+edition+"_p"+m[1].padStart(4,"0")+m[2]+m[3];
}
function projectSixDirections(claim,records){
 publicWitnessRecords(claim,records);
 const admitted=r9Claim(claim.id),meta=admitted.sixDirectionRows,keys=sixModernPairs.map(x=>x.key);
 need(Array.isArray(meta)&&JSON.stringify(meta.map(x=>x.key))===JSON.stringify(keys)&&meta.every(x=>nonblank(x.label)&&nonblank(x.common)&&Array.isArray(x.roles)&&x.roles.length===2&&x.roles.every(nonblank)),"R9_SIX_CLAIM_ROWS");
 const byId=uniqueMap(records,"six directions witnesses");
 const editions=admitted.witnessIds.map(id=>{
  const w=byId.get(id),p=w.sixDirections;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).sixDirections),"R9_SIX_RECORD_MISMATCH "+id);
  assertPairedSourceBlob(w,p);
  need(Array.isArray(p.rows)&&p.rows.length===keys.length&&JSON.stringify(p.rows.map(x=>x.key))===JSON.stringify(keys)&&new Set(p.rows.map(x=>x.direction)).size===keys.length,"R9_SIX_COVERAGE "+id);
  for(const row of p.rows){
   need(["東方","南方","西方","北方","下方","上方"].includes(row.direction)&&Array.isArray(row.texts)&&row.texts.length===2&&row.texts.every(nonblank),"R9_SIX_ROW "+id);
   need(row.url===sixPassageUrl(w,row.locator),"R9_SIX_PASSAGE_URL "+id);
  }
  return p.rows;
 });
 need(editions.length===3,"R9_SIX_THREE_EDITIONS");
 return {
  pairs:meta.map(({key,label,roles},i)=>({key,label,roles,moves:sixModernPairs[i].moves,results:sixModernPairs[i].results,loc:editions.map(rows=>rows[i].locator),texts:editions.map(rows=>rows[i].texts)})),
  dirs:editions.map(rows=>rows.map(x=>x.direction)),
  passages:meta.map((_,i)=>editions.map(rows=>rows[i].url)),
  common:meta.map(x=>x.common)
 };
}
const {pairs:sixPairs,dirs:sixDirs,passages:sixPassages,common:sixCommon}=projectSixDirections(sixClaim,sixWitnesses);
function checkSixDirectionsReadings(){
 const good=projectSixDirections(sixClaim,sixWitnesses);
 need(JSON.stringify(good)===JSON.stringify(projectSixDirections(sixClaim,[...sixWitnesses].reverse())),"R9_SIX_WITNESS_ORDER");
 need(good.dirs[0][3]==="北方"&&good.dirs[2][3]==="下方"&&good.dirs[2][4]==="北方","R9_SIX_VERSION_DIRECTION");
 for(let j=0;j<sixWitnesses.length;j++){
  const mutate=fn=>sixWitnesses.map((w,i)=>{if(i!==j)return w;const p=JSON.parse(JSON.stringify(w.sixDirections));fn(p);return {...w,sixDirections:p}});
  for(const fn of [p=>p.rows[0].texts[0]="UNADMITTED_FIXTURE",p=>p.rows[0].url=p.rows[1].url,p=>p.rows[3].direction=p.rows[4].direction,p=>p.rows.pop(),p=>p.sourceBlob="0".repeat(40)])expectReject(()=>projectSixDirections(sixClaim,mutate(fn)),"R9_SIX_RECORD_MISMATCH");
  expectReject(()=>projectSixDirections(sixClaim,sixWitnesses.map((w,i)=>i===j?{...w,sixDirections:sixWitnesses[(j+1)%3].sixDirections}:w)),"R9_SIX_RECORD_MISMATCH");
 }
 expectReject(()=>projectSixDirections({...sixClaim,sixDirectionRows:sixClaim.sixDirectionRows.map((x,i)=>i===0?{...x,common:"UNADMITTED_FIXTURE"}:x)},sixWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
}
const sixModern=[
 [
  [
   "接送交通",
   "交通已備妥",
   "接送車故障，需另找交通",
   "已確認送餐及就醫交通；照護不是要求順從的交換。"
  ],
  [
   "需求便條",
   "方便討論",
   "目前不方便通話，需另約時間",
   "父母把可提供的支持和孩子的需要記下，不以服從交換照護。"
  ]
 ],
 [
  [
   "提問卡",
   "已準備問題",
   "問題尚未整理，需補充",
   "學生帶著具體問題到課。"
  ],
  [
   "示範筆記",
   "示範材料可用",
   "示範材料尚未備妥",
   "老師示範並解答疑問，留下可複習的筆記。"
  ]
 ],
 [
  [
   "家用預算",
   "雙方可安全查閱",
   "暫無安全共用方式，需另行安排",
   "兩人都有機會查看預算；並未要求交出私人財物。"
  ],
  [
   "家務協調表",
   "方便表達需求",
   "目前不宜討論，需另約時間",
   "伴侶提出自己的需要，家務安排可以再協調；不強迫同意。"
  ]
 ],
 [
  [
   "物資清單",
   "物資與時間可負擔",
   "原先承諾的物資不足，需另行安排",
   "你提供可負擔的物資及時間，不要求等價交換。"
  ],
  [
   "求助資源",
   "已找到可提供的資源",
   "尚未找到可用資源",
   "親友協助尋找資源，不代表困難必然解除。"
  ]
 ],
 [
  [
   "工作休息表",
   "已有可執行的休息安排",
   "無人接班，需先修正排班",
   "工作量與休息時間有了具體安排；不以古經取代現代勞動規範。"
  ],
  [
   "安全回報",
   "可安全回報",
   "原通報管道不安全，需另找適當管道",
   "工作者回報真實進度與安全疑慮；不保證雇主一定接受。"
  ]
 ],
 [
  [
   "供給物資",
   "物資可負擔且出於自願",
   "物資不足或非自願，暫不供給",
   "將自願物資放入供給區；沒有求神通或保證果報的契約。"
  ],
  [
   "教導筆記",
   "有時間且了解所問",
   "對問題尚未了解，不能假裝知道",
   "修行者分享所知並回答疑問；不據此評定證悟。"
  ]
 ]
];
function installSixDirections(pairs,dirs,passages,common,modern,doc=document){
 const root=doc.getElementById("china");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let version=0,selected=0;
 const fresh=()=>({planned:[false,false],done:[false,false],ready:[true,true]});
 const states=pairs.map(fresh);
 function draw(){
  const p=pairs[selected],state=states[selected],items=modern[selected];q("six-version").value=String(version);q("six-pair").value=String(selected);
  pairs.forEach((v,i)=>{q("six-opt-"+i).textContent=dirs[version][i]+"｜"+v.label;});
  q("six-direction").textContent=dirs[version][selected]+"｜"+p.label;
  q("six-out-role").textContent=p.roles[0];q("six-in-role").textContent=p.roles[1];
  q("six-ancient-out").textContent=p.texts[version][0];q("six-ancient-in").textContent=p.texts[version][1];q("six-common").textContent=common[selected];q("six-passage-link").textContent=p.loc[version];q("six-passage-link").setAttribute("href",passages[selected][version]);
  for(let i=0;i<2;i++){
   const planned=state.planned[i],done=state.done[i],ready=state.ready[i],item=items[i];
   q("six-action-"+i).textContent=done?"已執行："+p.moves[i]:(planned?"撤回：":"")+p.moves[i];q("six-action-"+i).setAttribute("aria-pressed",String(planned));q("six-action-"+i).disabled=done;
   q("six-arrow-"+i).setAttribute("opacity",planned||done?"1":".18");
   q("six-condition-"+i).textContent=ready?"模擬條件不足":"恢復可行條件";q("six-condition-"+i).setAttribute("aria-pressed",String(!ready));q("six-condition-"+i).disabled=done;
   q("six-condition-state-"+i).textContent="目前條件："+(ready?item[1]:item[2]);
   q("six-do-"+i).textContent=done?"已執行":"執行："+p.moves[i];q("six-do-"+i).disabled=!planned||!ready||done;
   q("six-artifact-"+i).setAttribute("opacity",done?"1":".28");q("six-artifact-"+i).setAttribute("transform","translate("+(done?(i===0?146:-146):0)+" 0)");
   q("six-artifact-label-"+i).textContent=item[0]+"："+(done?"已交付":planned?"已安排，尚未交付":"未安排");
   q("six-result-"+i).textContent=done?"已執行（現代模型）："+item[3]:planned?(ready?"已安排："+p.moves[i]+(selected===4&&i===0?"，休息時間已列入草案":"")+"；尚未執行。":"已有安排，但條件不足，尚未執行。"):"尚未安排這一方的行動。";
  }
  q("six-status").textContent=state.done.every(Boolean)?"兩方各自執行了行動；這不代表保證回報。":state.done.some(Boolean)?"一方已執行；另一方仍可獨立決定，不必等價交換。":state.planned.every(Boolean)?"兩方的行動都已安排，尚未執行。":state.planned.some(Boolean)?"一方的行動已安排；另一方仍可獨立決定。":"兩方的行動尚未安排。";
 }
 q("six-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("six-pair").addEventListener("change",e=>{selected=Number(e.target.value);draw()});
 for(let i=0;i<2;i++){
  q("six-action-"+i).addEventListener("click",()=>{const s=states[selected];if(!s.done[i]){s.planned[i]=!s.planned[i];draw()}});
  q("six-condition-"+i).addEventListener("click",()=>{const s=states[selected];if(!s.done[i]){s.ready[i]=!s.ready[i];draw()}});
  q("six-do-"+i).addEventListener("click",()=>{const s=states[selected];if(s.planned[i]&&s.ready[i]&&!s.done[i]){s.done[i]=true;draw()}});
 }
 q("six-replay").addEventListener("click",()=>{states[selected]=fresh();draw()});
 q("six-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=fresh();selected=0;version=0;draw()});
 draw();
}
function buildSixDirections({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="china"')&&claims.some(c=>c.id==="C15-001")&&evidence.some(e=>e.id==="E22"),"S15_REAL_SIX_DIRECTIONS_ROUTE");
 const p=projectQualifiedClaim(sixClaim,sixWitnesses);
 const list=sixPairs.map((v,i)=>'<option id="six-opt-'+i+'" value="'+i+'">'+esc(sixDirs[0][i]+"｜"+v.label)+'</option>').join("");
 const options=sixWitnesses.map((w,i)=>'<option value="'+i+'">'+esc(w.title)+'</option>').join("");
 const select=' style="display:block;width:100%;max-width:100%;min-height:48px;font:inherit"';
 const commonList='<h4>三本共有的六組關係（限定白話）</h4><ul>'+sixPairs.map((p,i)=>'<li><strong>'+esc(p.label)+'：</strong>'+esc(sixCommon[i])+'</li>').join("")+'</ul>';
 const staticCases=sixWitnesses.map((w,j)=>'<section class="story-subbox"><h4>'+esc(w.title)+'</h4>'+sixPairs.map((v,i)=>'<article class="story-subbox"><h5>'+esc(sixDirs[j][i]+"｜"+v.label)+'</h5><p><strong>'+esc(v.roles[0])+'：</strong>'+esc(v.texts[j][0])+'</p><p><strong>'+esc(v.roles[1])+'：</strong>'+esc(v.texts[j][1])+'</p><p><a href="'+esc(sixPassages[i][j])+'">'+esc(v.loc[j])+'</a></p></article>').join("")+'</section>').join("");
 const modernStatic='<details id="six-modern-static" class="story-more"><summary>六組現代情境：條件、安排與實際執行（不需操作）</summary><p>這些是現代虛構模型，不是經文事件、現代法律、保證回報或修證評量。兩方的行動互不作為交換條件。</p><ol>'+sixPairs.map((p,i)=>'<li><strong>'+esc(p.label)+'</strong><ul>'+sixModern[i].map((item,j)=>'<li>'+esc(p.roles[j])+'：安排'+esc(p.moves[j])+'；條件不足：'+esc(item[2])+'。條件可行才執行：'+esc(item[3])+'</li>').join("")+'</ul></li>').join("")+'</ol></details>';
 const art='<svg viewBox="0 0 320 126" width="100%" role="img" aria-label="兩端之間的雙向行動示意；箭頭表示安排，交付標記只有執行後才移動"><rect x="8" y="18" width="78" height="90" rx="12" fill="#8db6aa" fill-opacity=".22" stroke="currentColor"/><rect x="234" y="18" width="78" height="90" rx="12" fill="#e0b95c" fill-opacity=".22" stroke="currentColor"/><circle cx="47" cy="44" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 86Q47 52 70 86" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="273" cy="44" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M250 86Q273 52 296 86" fill="none" stroke="currentColor" stroke-width="3"/><g id="six-arrow-0" opacity=".18"><path d="M91 45H224m-14 -9 14 9-14 9" fill="none" stroke="#79b9a5" stroke-width="6" stroke-linejoin="round"/></g><g id="six-arrow-1" opacity=".18"><path d="M229 82H96m14 -9-14 9 14 9" fill="none" stroke="#e0b95c" stroke-width="6" stroke-linejoin="round"/></g><g id="six-artifact-0" opacity=".28"><rect x="76" y="31" width="22" height="23" rx="3" fill="#79b9a5" stroke="currentColor"/><path d="M81 38h12m-12 6h12" stroke="#173b34" stroke-width="2"/></g><g id="six-artifact-1" opacity=".28"><rect x="222" y="69" width="22" height="23" rx="3" fill="#e0b95c" stroke="currentColor"/><path d="M227 76h12m-12 6h12" stroke="#493a1d" stroke-width="2"/></g><text x="160" y="19" font-size="13" text-anchor="middle" fill="currentColor">兩方各自能採取行動</text></svg>';
 const story='<section id="china" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜在家生活</div><h2>善生的六方禮：不是只向天空合掌</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>分本異文：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>把雙方的行動放進生活</h3><p>現代虛構情境。選一組關係，兩方各自安排、確認條件，再執行；也可以在執行前撤回。箭頭表示安排，交付標記移動才是模型中的實際行動。條件不足時不能執行；另一方仍可獨立行動。重開本案是新的探索，不是抹除已發生的行為。沒有分數，不要求先付出才配得到幫助。切換傳本不改變現代情境。</p><div class="r83-workbench js-only"><label for="six-version">參照傳本</label><select id="six-version"'+select+'>'+options+'</select><label for="six-pair">人際關係</label><select id="six-pair"'+select+'>'+list+'</select><h4 id="six-direction"></h4><p class="story-subbox"><strong>三本共同內容：</strong><span id="six-common"></span></p>'+art+'<div class="story-subbox"><h4 id="six-out-role"></h4><button id="six-action-0" type="button" aria-pressed="false">安排第一方行動</button><p id="six-condition-state-0"></p><div class="controls"><button id="six-condition-0" type="button" aria-pressed="false">模擬條件不足</button><button id="six-do-0" type="button" disabled>執行所選行動</button></div><p id="six-artifact-label-0" class="small" role="status"></p><p id="six-result-0" role="status"></p><p><strong>所選傳本白話（非逐字引文）：</strong><span id="six-ancient-out"></span></p></div><div class="story-subbox"><h4 id="six-in-role"></h4><button id="six-action-1" type="button" aria-pressed="false">安排第二方行動</button><p id="six-condition-state-1"></p><div class="controls"><button id="six-condition-1" type="button" aria-pressed="false">模擬條件不足</button><button id="six-do-1" type="button" disabled>執行所選行動</button></div><p id="six-artifact-label-1" class="small" role="status"></p><p id="six-result-1" role="status"></p><p><strong>所選傳本白話（非逐字引文）：</strong><span id="six-ancient-in"></span></p></div><p id="six-status" role="status"></p><p id="six-locator" class="small"><a id="six-passage-link"></a></p><div class="controls"><button id="six-replay" type="button">重開本案</button><button id="six-reset" type="button">重置六組情境</button></div></div>'+modernStatic+'<details id="six-static" class="story-more"><summary>三本共同內容與各傳本六方條目（不用操作也能閱讀）</summary>'+commonList+staticCases+'</details><p class="source-door"><a id="six-source" class="button secondary" href="./history-research.html#china-adaptation">查閱善生經三傳本與異文</a></p></div></section>';
 const research='<section id="china-adaptation" class="research-sec wide"><div class="container" id="c15-001"><h2>善生經｜三傳承六方倫理與版本差異</h2><div id="e22">'+renderQualifiedClaim(sixClaim,sixWitnesses)+'</div>'+commonList+staticCases.replaceAll('id="six-static"','')+'<div class="story-subbox" id="six-pending" data-scope="PENDING"><h3>其他見證：已核指定段，不計獨立傳承</h3>'+[0,1].map(i=>{const n=projectResearchOnlyNote(sixClaim,sixWitnesses,i);return '<p><strong>'+esc(n.title)+'</strong>｜<a href="'+esc(n.url)+'">'+esc(n.locator)+'</a>（'+esc(n.version)+'）</p><p>'+esc(n.support)+'</p>'}).join("")+'<p>兩別譯傳承歸屬及依存關係未確認，不納本次CORE見證。</p><p><a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/dn31.html">平行經索引</a>另列 SF100、SHT Sutta 43；本次未取得梵文殘片正文，待查。</p></div><p><a href="./history.html#china">返回六方互動場景</a></p></div></section>';
 return {story,research,script:"("+installSixDirections.toString()+")("+JSON.stringify(sixPairs)+","+JSON.stringify(sixDirs)+","+JSON.stringify(sixPassages)+","+JSON.stringify(sixCommon)+","+JSON.stringify(sixModern)+");\n"};
}


function exactIds(html){return new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))}
function buildLegacyDoors(outputs,oldPages,routes){
 for(const name of Object.keys(oldPages)){
  let html=outputs[name];need(typeof oldPages[name]==="string","LEGACY_ORIGINAL_PAGE "+name);
  if(!exactIds(html).has("top"))html=onceReplace(html,'<main id="main"><div class="container">','<main id="main"><div class="container" id="top">');
  if(name==="history.html"){
   html=onceReplace(html,'<nav id="r9-quick-nav"','<p id="quick" class="small">先讀故事，再分辨原典、異文與實際效果。</p><nav id="r9-quick-nav"');
   html=onceReplace(html,'<details id="r9-topics"','<div id="menu"><div id="all"><details id="r9-topics"');
   html=onceReplace(html,'</nav></details>','</nav></details></div></div>');
  }
  const old=[...oldPages[name].matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]),have=exactIds(html),missing=old.filter(id=>!have.has(id)),rows=routes[name];
  need(new Set(old).size===old.length&&new Set(rows.map(r=>r[0])).size===rows.length&&missing.length===rows.length&&missing.every(id=>rows.some(r=>r[0]===id)),"LEGACY_UNREVIEWED_SECTION "+name+" "+missing.filter(id=>!rows.some(r=>r[0]===id)).join(","));
  const section='<section id="r9-legacy-doors" class="chapter theme-archive"><div class="container"><h2>舊書籤與新版閱讀入口</h2><p>以下為原網址的範圍說明，不是恢復原正文；推薦閱讀不代表原題材的等價替代或真偽裁決。</p><ul>'+rows.map(([id,reason,href,label])=>{need(/^\.\/(?:index|merit|history|history-research)\.html#[\w-]+$/.test(href)&&nonblank(reason)&&nonblank(label),"LEGACY_ROUTE_TARGET");return '<li id="'+esc(id)+'" tabindex="-1" class="story-subbox" data-r9-legacy-door="true"><strong>舊入口處置</strong><p>'+esc(reason)+'</p><p><a href="'+esc(href)+'">'+esc(label)+'</a></p></li>'}).join("")+'</ul></div></section>';
  outputs[name]=onceReplace(html,"</main>",section+"</main>");need(old.every(id=>exactIds(outputs[name]).has(id)),"LEGACY_SECTION_LOST "+name);
 }
}
const legacyDoorRoutes={
  "index.html": [
    [
      "first",
      "原生活傳聞案例尚未完整遷移。",
      "./history.html#kalama",
      "伽藍人的疑問"
    ],
    [
      "well",
      "井蛙為現代教學比喻，不冒稱共有佛說。",
      "./index.html#elephant",
      "摸象故事"
    ],
    [
      "detective",
      "原偵探案例暫由早期經律查證承接。",
      "./history.html#lab",
      "三軸查證"
    ],
    [
      "closing",
      "原結語暫以已遷移生活練習承接。",
      "./index.html#practice",
      "生活練習"
    ],
    [
      "sources",
      "舊混合書目不直接重刊。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ],
  "merit.html": [
    [
      "free-gifts",
      "未確認共同傳承的舊細節不列共有教法。",
      "./merit.html#metta",
      "慈心譬喻"
    ],
    [
      "library",
      "舊混合書目不直接重刊。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ],
  "history.html": [
    [
      "direction",
      "原AN8.53等方向清單尚未確認另一早期傳承；另有已核對的大人八念，不冒稱同一清單。",
      "./history.html#eight-thoughts",
      "大人八念（另一組早期經文）"
    ],
    [
      "truth",
      "原說法卡尚未完成跨傳承資格核對。",
      "./history.html#lab",
      "三軸查證"
    ],
    [
      "evidence",
      "原古物及寫本展牌尚未完整遷移；實物不等於共同經律。",
      "./history.html#lab",
      "證據界線"
    ],
    [
      "history",
      "原全球歷史年表封存；已核對的早期律藏結集記載另行遷移。",
      "./history.html#council-desk",
      "五百與七百結集"
    ],
    [
      "south",
      "原後期宗派制度史封存。",
      "./history.html#branches",
      "共同律制"
    ],
    [
      "mahayana",
      "原混合後期思想史封存；其中合格早期經文另行拆出。",
      "./history.html#sense-middle",
      "世間空與正見"
    ],
    [
      "texts",
      "原後期典籍案卷封存。",
      "./history.html#transmission",
      "早期異文保存"
    ],
    [
      "chan",
      "原後期祖師案卷封存。",
      "./history.html#transmission",
      "早期異文保存"
    ],
    [
      "tibet",
      "原後期宗派史封存。",
      "./history.html#library",
      "共同原典"
    ],
    [
      "politics",
      "原後期政治史封存。",
      "./history.html#transmission",
      "異文保存"
    ],
    [
      "japan",
      "原近代制度史封存。",
      "./history.html#china",
      "在家倫理"
    ],
    [
      "modern",
      "原近現代宗派史封存；身心效果須獨立核證。",
      "./history.html#lab",
      "三軸查證"
    ]
  ],
  "history-research.html": [
    [
      "overview-standards",
      "共同傳承、歷史與效果須分開查證。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "chapter-recovery",
      "原稿保存不等於公開資格。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "bairat-rahula",
      "原碑銘展牌待資格遷移，不代替經律共同性。",
      "./history-research.html#rahula-reflection",
      "羅睺羅原典"
    ],
    [
      "direction-tests",
      "原特定方向清單仍待跨傳承見證；另一組大人八念已實讀。",
      "./history-research.html#eight-thoughts-research",
      "大人八念原典對讀（不同經文）"
    ],
    [
      "truth-epistemology",
      "原特定單傳承經文尚待核對。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "ashoka-inscriptions",
      "考古輔證待核；不代替共同經律。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "gandhara-manuscripts",
      "原混合寫本書目待資格拆分。",
      "./history-research.html#anatta-research",
      "五蘊原典"
    ],
    [
      "historical-buddha",
      "歷史事件、年代與共同原典須分開。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "chronology",
      "原全球年表封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "councils",
      "原多次結集的混合記載未直接重刊；共同早期律藏部分已另行整理。",
      "./history-research.html#council-research",
      "三部早期律藏結集記載"
    ],
    [
      "school-schism",
      "原混合宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "traditions-comparison",
      "原混合宗派比較封存，不作宗派總體排名。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "theravada-history",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "mahayana-origins",
      "原後期思想史封存；可讀已核對的早期平行經。",
      "./history-research.html#sense-middle-research",
      "世間空與正見原典"
    ],
    [
      "text-attribution",
      "原後期典籍案卷封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "heart-sutra-origin",
      "原後期典籍研究封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "surangama-origin",
      "原後期典籍研究封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "flower-sermon",
      "原後期祖師敘事封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "chan-lineages",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "tantric-history",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "tibetan-lineages",
      "原後期宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "politics-preservation",
      "原後期歷史案卷封存。",
      "./history-research.html#oral-transmission",
      "早期異文對讀"
    ],
    [
      "india-decline",
      "原後期寺院衰退史封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "japan-institutions",
      "原近代制度史封存。",
      "./history-research.html#china-adaptation",
      "善生六方原典"
    ],
    [
      "buddhist-modernism",
      "外部身心效果尚待獨立研究。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "taiwan-history",
      "原近現代宗派史封存。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "evidence-risk",
      "查證練習不宣稱機率或宗派真偽。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "five-layers",
      "原混合歷史層級封存。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "source-restoration",
      "完整原稿封存，不恢復未合格正文。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "image-rights",
      "舊圖像權利清冊留存，未自動重刊。",
      "./history-research.html#method",
      "三軸查證方法"
    ],
    [
      "legacy-urls",
      "舊連結清冊保存，不自動准入舊文獻。",
      "./history-research.html#library",
      "共同原典索引"
    ],
    [
      "bib",
      "新版索引僅列已准入命題。",
      "./history-research.html#library",
      "共同原典索引"
    ]
  ]
};

/* Preserve registered research bookmarks without restoring legacy source text or implying admission. */
function parseLegacyScopeDecisions(plan,claims,evidence){
 const read=(start,end,records,pattern,groups)=>{
  need(typeof plan==="string"&&plan.split(start).length===2&&plan.split(end).length===2,"LEGACY_SCOPE_PLAN_MISSING");
  const from=plan.indexOf(start),to=plan.indexOf(end);need(from>=0&&to>from,"LEGACY_SCOPE_PLAN_ORDER");
  const expected=uniqueMap(records,"legacy scope records"),result=new Map(),seenGroups=new Set();
  for(const line of plan.slice(from,to).split("\n")){
   if(!line.startsWith("|"))continue;
   const cells=line.split("|").map(s=>s.trim()),group=cells[1];
   if(!/^(?:PENDING|EXTERNAL|EXCLUDED|CORE)／/.test(group||""))continue;
   need(cells.length===6&&Object.hasOwn(groups,group)&&!seenGroups.has(group),"LEGACY_SCOPE_GROUP "+group);
   seenGroups.add(group);
   const ids=[...cells[3].matchAll(/`([^`]+)`/g)].map(m=>m[1]);
   need(/^\d+$/.test(cells[2])&&ids.length===Number(cells[2])&&cells[3]===ids.map(id=>"`"+id+"`").join("、"),"LEGACY_SCOPE_ROW "+group);
   for(const id of ids){need(pattern.test(id)&&expected.has(id)&&!result.has(id),"LEGACY_SCOPE_ID "+id);result.set(id,{scopeStatus:group.split("／")[0],group,reason:groups[group]});}
  }
  need(seenGroups.size===Object.keys(groups).length&&result.size===expected.size&&[...expected.keys()].every(id=>result.has(id)),"LEGACY_SCOPE_INCOMPLETE");
  return result;
 };
 const claimMap=read("### A3.","### A4.",claims,/^C\d{2}-\d+[A-Z]?$/,{
  "PENDING／共同候選優先":"原命題含早期共同內容候選；只准已另行核對的限定子命題，不自動核准整個舊記錄。",
  "PENDING／單派或傳承待定":"原命題的獨立早期傳承尚未充分確認，不能作為共同教法。",
  "PENDING／混合命題拆分":"原命題含不同資格材料，須拆開核對；不恢復混合原文。",
  "EXTERNAL／考古／方法候選":"原命題僅屬考古、文獻或研究方法輔證候選，未核定者不公開原內容，不作共同教法。",
  "EXCLUDED／歷史封存":"原命題不符合本專案核心範圍，保留於歷史紀錄，不恢復原正文或教學。"
 });
 const evidenceMap=read("### A4.","### A5.",evidence,/^E\d+[A-Z]?$/,{
  "PENDING／早期正文候選":"原證據卡仍須分離具體傳本、實讀段落與共同命題；不能把舊證據視為已入選。",
  "PENDING／混合／須分離":"原證據卡含不同資格材料，須分離且逐項核對；不能把舊證據視為已入選。",
  "EXTERNAL／相關輔證候選":"原證據卡僅為外部研究、考古或方法的候選輔證；不能把舊證據視為已入選或共同經律。",
  "EXCLUDED／封存原記錄":"原證據卡已從新版教學排除，僅保留歷史紀錄；不能把舊證據視為已入選。"
 });
 return {claims:claimMap,evidence:evidenceMap};
}

function buildLegacyResearchDoors(outputs,original,registry){
 const readIds=html=>new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
 const name="history-research.html",old=readIds(original);let html=outputs[name];const current=readIds(html);
 const core=[...html.matchAll(/<article\b[^>]*\bdata-scope="CORE"[^>]*\sid="([^"]+)"/g)].map(m=>m[1]);
 const row=(r,kind)=>({id:r.id.toLowerCase(),kind,scopeStatus:r.scopeStatus,reason:r.scopeReason,related:core.filter(id=>r.relatedCoreIds.some(c=>c.toLowerCase()===id))});
 const registered=[...registry.legacyClaims.map(r=>row(r,"claim")),...registry.legacyEvidence.map(r=>row(r,"evidence"))];
 need(new Set(registered.map(r=>r.id)).size===registered.length&&registered.every(r=>/^(?:c\d{2}-\d+[a-z]?|e\d+[a-z]?)$/.test(r.id)),"LEGACY_RESEARCH_REGISTRY");
 need(registered.every(r=>old.has(r.id)),"LEGACY_RESEARCH_ORIGINAL_ID_MISSING");
 for(const r of registered){
  need(r.scopeStatus!=="EXCLUDED"||!current.has(r.id),"LEGACY_EXCLUDED_DIRECT_ROUTE "+r.id);
  need(r.scopeStatus==="PENDING"||r.related.length===0,"LEGACY_NONPENDING_CLAIM_CORE_LINK "+r.id);
  if(!current.has(r.id))continue;
  // Archived record eligibility is independent of qualified sub-articles within the new anchor.
  html=onceReplace(html,'id="'+r.id+'"','id="'+r.id+'" data-legacy-scope="'+r.scopeStatus+'" data-legacy-route="reviewed-extract"');
 }
 const missing=registered.filter(r=>!current.has(r.id));
 const paragraphs=missing.map(r=>{
  const label={PENDING:"待核對",EXTERNAL:"外部輔證候選",EXCLUDED:"已排除"}[r.scopeStatus];
  const relation=r.scopeStatus==="PENDING"&&r.related.length?(r.kind==="claim"?"以下僅是同一舊命題已重新核對的限定部分，不代表原命題全部成立。":"以下是舊登錄曾連結的命題中已另行核對的部分，不代表這份舊證據已通過資格檢查；新版命題依其自身實讀的原典見證，這裡只是相關閱讀入口。"):"目前不提供與此舊登錄等價的新版正文；可從共同原典索引獨立查閱。";
  return '<div id="'+esc(r.id)+'" class="story-subbox r9-deep-door" data-r9-deep-door="'+r.kind+'" data-legacy-scope="'+r.scopeStatus+'" data-legacy-route="archive-notice" tabindex="-1"><h3>舊研究書籤 '+esc(r.id.toUpperCase())+'｜'+label+'</h3><p>'+esc(r.reason)+' '+esc(relation)+'</p>'+ (r.scopeStatus==="PENDING"&&r.related.length?'<ul>'+r.related.map(id=>'<li><a href="#'+esc(id)+'">'+(r.kind==="evidence"?"相關閱讀（非此卡證據）：":"閱讀已遷移命題 ")+esc(id.toUpperCase())+'</a></li>').join("")+'</ul>':"")+'<p><a href="#library">共同原典索引</a></p></div>';
 }).join("");
 const section='<aside id="r9-research-bookmarks" class="container" aria-label="舊研究書籤"><p class="note">舊命題或證據網址可能指向範圍說明或重新核對的限定片段。舊記錄的資格與新版子命題不同；歷史保存不等於公開資格，也不以舊證據卡的連結判定新命題的證據。</p>'+paragraphs+'</aside>';
 const style='<style id="r9-research-bookmark-style">.r9-deep-door:not(:target){display:none}.r9-deep-door:target{display:block;scroll-margin-top:1rem}#library [hidden]{display:none!important}</style>';
 outputs[name]=onceReplace(onceReplace(html,"</head>",style+"</head>"),"</main>",section+"</main>");
 const after=readIds(outputs[name]);
 need(registered.every(r=>after.has(r.id)),"LEGACY_RESEARCH_ID_LOST");
}


/* Archive bookmarks preserve addresses, not the archived text or its old endorsement.
 * The only adjudicated unit set here is the existing A5 receipt; every other
 * unit and whole chapter remains unpublished and unadjudicated at this level. */
function parseArchiveScopeDecisions(scopePlan,ledgerText,archive){
 const start="### A5.",end="### A6.";
 need(typeof scopePlan==="string"&&scopePlan.split(start).length===2&&scopePlan.split(end).length===2&&scopePlan.indexOf(start)<scopePlan.indexOf(end),"ARCHIVE_SCOPE_PLAN_MISSING");
 const section=scopePlan.slice(scopePlan.indexOf(start),scopePlan.indexOf(end));
 const ledger=parseArchiveLedger(ledgerText);
 const expected=[...ledger.values()].filter(r=>r.id.startsWith("SRC-")&&r.public_anchor==="#texts");
 const decisions=new Map();
 const add=(id,status,verification)=>{
  const row=ledger.get(id);
  need(row&&archive.unitIds.has(id.toLowerCase())&&row.public_anchor==="#texts"&&!decisions.has(id.toLowerCase()),"ARCHIVE_SCOPE_UNIT "+id);
  if(verification!==undefined)need(row.verification_state===verification,"ARCHIVE_SCOPE_HISTORICAL_STATE "+id);
  decisions.set(id.toLowerCase(),{scopeStatus:status,review:"R9_A5"});
 };
 const pending=section.match(/7個通用方法／早期文獻分類項暫列PENDING（([^）]+)）/);
 need(pending&&/^SRC-HIST-L\d+(?:、SRC-HIST-L\d+)*$/.test(pending[1]),"ARCHIVE_SCOPE_PENDING_ROW");
 const pendingIds=pending[1].split("、");need(pendingIds.length===7,"ARCHIVE_SCOPE_PENDING_COUNT");
 pendingIds.forEach(id=>add(id,"PENDING"));
 let excluded=0;
 for(const line of section.split("\n")){
  if(!/^\|\s*SRC-/.test(line))continue;
  const m=line.match(/^\|\s*(SRC-HIST-L\d+)\s*\|\s*(INVENTORY_ONLY|SEMANTIC_VERIFIED)\s*\|\s*$/);
  need(m,"ARCHIVE_SCOPE_EXCLUDED_ROW");add(m[1],"EXCLUDED",m[2]);excluded++;
 }
 need(excluded===31&&expected.length===38&&decisions.size===expected.length&&expected.every(r=>decisions.has(r.id.toLowerCase())),"ARCHIVE_SCOPE_INCOMPLETE");
 return decisions;
}
function buildArchiveBookmarkDoors(outputs,original,archive,registry){
 const name="history-research.html";
 let html=outputs[name];
 const decisions=new Map(registry.coverage.filter(r=>archive.unitIds.has(r.id.toLowerCase())).map(r=>[r.id.toLowerCase(),{scopeStatus:r.scopeStatus,review:r.scopeReview}]));
 const known=new Set([...archive.unitIds,...archive.sectionIds]),oldIds=exactIds(original),present=exactIds(html);
 const isArchiveId=id=>/^src-(?:hist|discern|early)-(?:l\d+|ch\d+)$/.test(id);
 need([...known].every(id=>oldIds.has(id))&&[...oldIds].filter(isArchiveId).every(id=>known.has(id)),"ARCHIVE_ORIGINAL_ANCHORS");
 need([...present].filter(isArchiveId).every(id=>known.has(id)),"ARCHIVE_UNKNOWN_PUBLIC_ANCHOR");
 const status=id=>decisions.get(id)||{scopeStatus:"PENDING",review:"UNREVIEWED"};
 const attrs=id=>{const d=status(id);return ' data-archive-scope="'+d.scopeStatus+'" data-archive-review="'+d.review+'" data-archive-kind="'+(archive.unitIds.has(id)?"unit":"chapter")+'"';};
 const missing=[];
 for(const id of known){
  if(!present.has(id)){missing.push(id);continue;}
  // Existing localized archive references are only neutral notices. An old ID
  // may not silently identify a CORE article or become an excluded text route.
  need(status(id).scopeStatus!=="EXCLUDED","ARCHIVE_EXCLUDED_DIRECT_ROUTE "+id);
  const notice=renderArchiveReference(id,archive);
  html=onceReplace(html,notice,notice.replace(" data-archive-reference>",' data-archive-reference'+attrs(id)+'>'));
 }
 const message=id=>{
  const d=status(id);
  if(d.scopeStatus==="EXCLUDED")return "已排除；不公開原文。";
  if(d.review==="R9_A5")return "待核對；尚非合格共同命題。";
  if(archive.sectionIds.has(id))return "章節定位；全章未取得共同經律資格。";
  return "未逐項裁決，預設不公開。";
 };
 const doors=missing.map(id=>'<p id="'+esc(id)+'" tabindex="-1" data-r9-source-door'+attrs(id)+'>'+esc(id)+'｜'+esc(message(id))+' <a href="#library">共同原典索引</a></p>').join("");
 const panel='<aside id="r9-source-bookmarks" class="container" aria-label="原底稿定位"><p class="note">舊底稿定位：原文及核證歷史只保留於版本紀錄。已排除者不恢復原文；待核對者尚非合格共同命題；未逐項裁決者預設不公開。舊核證或相關閱讀不等於入選，不是新的研究待辦或完成率。</p>'+doors+'</aside>';
 const style='<style id="r9-source-bookmark-style">[data-r9-source-door]:not(:target){display:none}[data-r9-source-door]:target{display:block;scroll-margin-top:1rem;overflow-wrap:anywhere}</style>';
 outputs[name]=onceReplace(onceReplace(html,"</head>",style+"</head>"),"</main>",panel+"</main>");
 const after=exactIds(outputs[name]);
 need([...known].every(id=>after.has(id)),"ARCHIVE_BOOKMARK_LOST");
}


/* Historical URL table is archival. Related reading does not endorse the old
 * edition, translation, mirror, index or evidence card. */
const legacyPreciseReadingRoutes={
 "https://agama.buddhason.org/DA/DA02.htm": [
  "c01-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0001_p0017c01"
 ],
 "https://suttacentral.net/dn16": [
  "c01-001-r9-01",
  "https://suttacentral.net/dn16/pli/ms#4.7.1"
 ],
 "https://suttacentral.net/an4.180": [
  "c01-001-r9-01",
  "https://suttacentral.net/an4.180/pli/ms#1.1"
 ],
 "https://suttacentral.net/pli-tv-kd6": [
  "c15-002-r9-01",
  "https://suttacentral.net/pli-tv-kd6/pli/ms"
 ],
 "https://suttacentral.net/sn20.7": [
  "c02-001-r9-01",
  "https://suttacentral.net/sn20.7/pli/ms"
 ],
 "https://buddhaspace.org/agama/sub/1258.html": [
  "c02-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0345b01"
 ],
 "https://suttacentral.net/mn47": [
  "c03-001-r9-01",
  "https://suttacentral.net/mn47/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA186.htm": [
  "c03-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0731b03"
 ],
 "https://suttacentral.net/MN47/en/bodhi": [
  "c03-001-r9-01",
  "https://suttacentral.net/mn47/pli/ms"
 ],
 "https://suttacentral.net/an3.65": [
  "c04-001-r9-01",
  "https://suttacentral.net/an3.65/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA016.htm": [
  "c04-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0438b14"
 ],
 "https://accesstoinsight.org/tipitaka/an/an03/an03.065.than.html": [
  "c04-001-r9-01",
  "https://suttacentral.net/an3.65/pli/ms"
 ],
 "https://suttacentral.net/mn61": [
  "c05-001-r9-01",
  "https://suttacentral.net/mn61/pli/ms"
 ],
 "https://agama.buddhason.org/MA/MA014.htm": [
  "c05-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T01n0026_p0436a19"
 ],
 "https://suttacentral.net/sn56.11": [
  "c11-002-r9-01",
  "https://suttacentral.net/sn56.11/pli/ms"
 ],
 "https://suttacentral.net/sa379": [
  "c11-002-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0103c13"
 ],
 "https://suttacentral.net/sn22.59": [
  "c11-002-r9-02",
  "https://suttacentral.net/sn22.59/pli/ms"
 ],
 "https://suttacentral.net/sa34": [
  "c11-002-r9-02",
  "https://cbetaonline.dila.edu.tw/zh/T02n0099_p0007c13"
 ],
 "https://suttacentral.net/dn31": [
  "c15-001-r9-01",
  "https://suttacentral.net/dn31/pli/ms"
 ],
 "https://suttacentral.net/da16": [
  "c15-001-r9-01",
  "https://cbetaonline.dila.edu.tw/zh/T0001_011"
 ]
};
function auditLegacyUrlIsolation(legacyText,outputs,scopePlan,claims,evidence){
 need(typeof legacyText==="string","LEGACY_URL_ARCHIVE_MISSING");
 const lines=legacyText.trim().split(/\r?\n/);
 need(lines.shift()==="legacy_url\tdisposition\tevidence_id\tv2_target_url\thttp_check_20261128\trationale"&&lines.length===95,"LEGACY_URL_ARCHIVE_SHAPE");
 const decisions=parseLegacyScopeDecisions(scopePlan,claims,evidence).evidence;
 const seen=new Set(),relocated=new Set(),out=[];
 const current=outputs["history-research.html"];
 need(typeof current==="string","LEGACY_URL_PUBLIC_PAGE");
 const core=new Map([...current.matchAll(/<article class="card-box" data-scope="CORE" id="([^"]+)">([\s\S]*?)<\/article>/g)].map(m=>[m[1],new Set([...m[2].matchAll(/<li><a href="([^"]+)">/g)].map(x=>x[1].replace(/&amp;/g,"&")))]));
 // Exact literal public URI tokens across four HTML files and shared JS.
 // Not a general semantic or obfuscated-URI audit.
 const publicUris=new Set(Object.values(outputs).flatMap(s=>[...s.replace(/&amp;/g,"&").matchAll(/https?:\/\/[^\s"'<>\\\x60]+/g)].map(m=>m[0].replace(/[),;]+$/,""))));
 for(const line of lines){
  const cells=line.split("\t"),[url,oldDisposition,id,target,check,reason]=cells;
  need(cells.length===6&&/^https:\/\/[^\s<>"']+$/.test(url)&&/^https:\/\/[^\s<>"']+$/.test(target)&&nonblank(check)&&nonblank(reason)&&!seen.has(url),"LEGACY_URL_ARCHIVE_ROW "+url);
  need(["KEPT","RESTORED","REPLACED_EQUIVALENT","EXCLUDED_MIRROR_OR_REDUNDANT"].includes(oldDisposition),"LEGACY_URL_ARCHIVE_DISPOSITION "+url);
  seen.add(url);
  if(id==="SITE"){
   const sitePage="https://t14210184.github.io/The-Naked-Dhamma/history.html",social="https://t14210184.github.io/The-Naked-Dhamma/social-history.png";
   need(url===target&&(url===sitePage||url===social),"LEGACY_URL_SITE_ID "+url);
   if(url===sitePage)need(typeof outputs["history.html"]==="string"&&outputs["history.html"].includes('id="main"'),"LEGACY_URL_SITE_ROUTE");
   out.push({url,oldDisposition,id,route:url===sitePage?"SITE_PAGE":"ASSET_PENDING"});
   continue;
  }
  const d=decisions.get(id);need(d,"LEGACY_URL_EVIDENCE_ID "+id);
  const mapped=legacyPreciseReadingRoutes[url];
  // Old R8 KEPT status never grants new publication authority.
  need(!publicUris.has(url)&&!publicUris.has(target),"LEGACY_URL_UNREVIEWED_PUBLIC "+url);
  if(mapped){
   const [claim,source]=mapped;
   need(d.scopeStatus==="PENDING"&&core.get(claim)?.has(source)&&publicUris.has(source),"LEGACY_URL_PRECISE_ROUTE "+url);
   relocated.add(url);out.push({url,oldDisposition,id,oldRecordScope:d.scopeStatus,route:"RELATED_CORE_READING",claim,source});
  }else out.push({url,oldDisposition,id,oldRecordScope:d.scopeStatus,route:"ARCHIVE_ONLY"});
 }
 need(relocated.size===Object.keys(legacyPreciseReadingRoutes).length&&out.filter(r=>r.id==="SITE").length===2,"LEGACY_URL_REVIEW_COVERAGE");
 return out;
}

function projectTransmissionCases(sc,sr,ac,ar){
 const s=projectQualifiedClaim(sc,sr),a=projectQualifiedClaim(ac,ar);
 const six=projectSixDirections(sc,sr),versions=projectAnattaVersions(ac,ar);
 const sixExcerpt=(id,workerLabel)=>{
  const i=sc.witnessIds.indexOf(id),w=sr.find(x=>x.id===id);
  need(i>=0&&w,"R9_TRANSMISSION_SIX_ID");
  const ordered=[{direction:six.dirs[i][3],label:"親友",loc:six.pairs[3].loc[i],url:six.passages[3][i]},{direction:six.dirs[i][4],label:workerLabel,loc:six.pairs[4].loc[i],url:six.passages[4][i]}].sort((x,y)=>["北方","下方"].indexOf(x.direction)-["北方","下方"].indexOf(y.direction));
  need(ordered[0].direction==="北方"&&ordered[1].direction==="下方","R9_TRANSMISSION_DIRECTIONS");
  return {label:w.title,loc:ordered.map(x=>x.loc).join("、"),url:ordered[0].url,text:ordered.map(x=>x.direction+"是"+x.label).join("，")+"。"};
 };
 const anattaExcerpt=(id,key)=>{
  const w=ar.find(x=>x.id===id),v=versions.find(x=>x.key===key),control=v?.passages.find(x=>x.key==="control");
  need(w&&control,"R9_TRANSMISSION_ANATTA_ID");
  return {label:w.title,loc:v.loc,url:control.url,text:v.description};
 };
 return [
 {title:"善生經：北方與下方",a:sixExcerpt("E22-DN31","奴僕及工作者"),b:sixExcerpt("E22-MA135","奴婢使人"),result:"兩本北、下位置不同；不能用甲本位置取代乙本。"+s.differences,href:"./history-research.html#"+s.id.toLowerCase()},
 {title:"無我相經：可否控制身體",a:anattaExcerpt("E17-SN2259","pali"),b:anattaExcerpt("E17-SA34","sa"),result:a.differences.replace("表面相反","表面反向")+"保留讀文，不擅改原文，不推定何人何時改動。",href:"./history-research.html#"+a.id.toLowerCase()}
 ];
}
function transmissionCases(){return projectTransmissionCases(sixClaim,sixWitnesses,anattaClaim,anattaWitnesses)}
function checkTransmissionCases(){
 const good=transmissionCases();
 need(JSON.stringify(good)===JSON.stringify(projectTransmissionCases(sixClaim,[...sixWitnesses].reverse(),anattaClaim,[...anattaWitnesses].reverse())),"R9_TRANSMISSION_ORDER");
 need(good[0].a.text.includes("北方是親友")&&good[0].b.text.includes("北方是奴婢")&&good[0].a.url.endsWith("#31.1")&&good[0].b.url.endsWith("_p0641b06")&&good[1].a.url.endsWith("#2.1")&&good[1].b.url.endsWith("_p0007c15"),"R9_TRANSMISSION_EXACT_PASSAGES");
 for(const mutate of [p=>p.rows[3].direction="上方",p=>p.rows[3].url=p.rows[4].url,p=>p.rows[3].texts[0]="UNADMITTED_FIXTURE"]){
  const records=JSON.parse(JSON.stringify(sixWitnesses));mutate(records[0].sixDirections);
  expectReject(()=>projectTransmissionCases(sixClaim,records,anattaClaim,anattaWitnesses),"R9_SIX_RECORD_MISMATCH");
 }
 for(const mutate of [p=>p.description="UNADMITTED_FIXTURE",p=>p.passages[0].start="99.9"]){
  const records=JSON.parse(JSON.stringify(anattaWitnesses));mutate(records[0].anattaReading);
  expectReject(()=>projectTransmissionCases(sixClaim,sixWitnesses,anattaClaim,records),"R9_TRUTH_ANATTA_READING");
 }
 expectReject(()=>projectTransmissionCases({...sixClaim,differences:"UNADMITTED_FIXTURE"},sixWitnesses,anattaClaim,anattaWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
}
function installTransmission(cases,doc=document){
 const root=doc.getElementById("transmission");if(!root)return;const q=id=>root.querySelector("#"+id);
 let n=0;const states=cases.map(()=>({a:false,b:false,overwrite:false,compare:false}));
 function draw(){const c=cases[n],s=states[n];q("copy-case").value=String(n);
  for(const k of ["a","b"]){q("copy-source-"+k).textContent=c[k].label+"｜"+c[k].loc;q("copy-text-"+k).textContent=c[k].text;q("copy-link-"+k).setAttribute("href",c[k].url);q("copy-save-"+k).setAttribute("aria-pressed",String(s[k]));q("copy-save-"+k).textContent=(s[k]?"撤回":"保存")+(k==="a"?"甲":"乙")+"本摘記";}
  q("copy-file-a").textContent=s.a?c.a.text:"尚空白";
  q("copy-file-b").textContent=s.b?(s.overwrite?"錯置：乙本被甲本覆寫。"+c.a.text:c.b.text):"尚空白";
  q("copy-overwrite").disabled=!s.a||!s.b||s.overwrite;q("copy-undo").disabled=!s.overwrite;q("copy-compare").disabled=!s.a||!s.b||s.overwrite;
  q("copy-result").textContent=s.compare?c.result:s.overwrite?"相同的摘記來自模擬覆寫，不是歷史上兩本相同。先撤回。":"分別保存兩本後才可對讀。";
  q("copy-research").setAttribute("href",c.href);
 }
 q("copy-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["a","b"])q("copy-save-"+k).addEventListener("click",()=>{const s=states[n];s[k]=!s[k];s.overwrite=false;s.compare=false;draw()});
 q("copy-overwrite").addEventListener("click",()=>{const s=states[n];if(s.a&&s.b){s.overwrite=true;s.compare=false}draw()});
 q("copy-undo").addEventListener("click",()=>{states[n].overwrite=false;states[n].compare=false;draw()});
 q("copy-compare").addEventListener("click",()=>{const s=states[n];if(s.a&&s.b&&!s.overwrite)s.compare=true;draw()});
 q("copy-reset").addEventListener("click",()=>{states[n]={a:false,b:false,overwrite:false,compare:false};draw()});draw();
}
function buildTransmissionSection({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="transmission"')&&claims.some(c=>c.id==="C09-001")&&evidence.some(e=>e.id==="E14"),"S09_REAL_TRANSMISSION_ROUTE");
 const cases=transmissionCases();
 const cards=cases.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4>'+["a","b"].map(k=>'<p><strong>'+esc(c[k].label)+'</strong>：'+esc(c[k].text)+' <a href="'+esc(c[k].url)+'">'+esc(c[k].loc)+'</a></p>').join("")+'<p>'+esc(c.result)+'</p><p><a href="'+esc(c.href)+'">查閱完整見證</a></p></article>').join("");
 const story='<section id="transmission" class="chapter theme-archive"><div class="container"><h2>同一則教導，兩個版本</h2><div class="story-narrative"><p class="story-lead">你是現代虛構圖書室的整理者。試著保存兩份經文摘記，再故意用甲本覆寫乙本，看看失去了什麼。</p><p>這是資料整理的示範，不是實際抄傳歷史，不指認有人篡改；摘記為自撰白話。</p></div><div class="r83-workbench js-only"><label for="copy-case">選擇對讀案</label><select id="copy-case" style="display:block;width:100%;min-height:48px;font:inherit">'+cases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("")+'</select>'+["a","b"].map(k=>'<div class="story-subbox"><h4 id="copy-source-'+k+'"></h4><p id="copy-text-'+k+'"></p><p><a id="copy-link-'+k+'" href="'+esc(cases[0][k].url)+'">閱讀原典</a></p><button id="copy-save-'+k+'" type="button" aria-pressed="false">保存摘記</button><p><strong>檔案：</strong><span id="copy-file-'+k+'"></span></p></div>').join("")+'<div class="controls"><button id="copy-overwrite" type="button">模擬錯誤覆寫</button><button id="copy-undo" type="button">撤回覆寫</button><button id="copy-compare" type="button">產生對讀記錄</button><button id="copy-reset" type="button">重置本案</button></div><p id="copy-result" class="result" role="status"></p><p><a id="copy-research" href="'+esc(cases[0].href)+'">本案原典與異文</a></p></div><details id="copy-static" class="story-more"><summary>兩案完整白話與差異</summary>'+cards+'</details><p><a id="copy-method" class="button secondary" href="./history-research.html#oral-transmission">早期異文分存方法</a></p></div></section>';
 const research='<section id="oral-transmission" class="research-sec wide"><div class="container"><h2>異文保存：先留兩本，不擅自統一</h2><p>EXTERNAL：現代查證練習。重用已准入的善生及五蘊共同命題。不推定傳抄先後、改動原因或作者動機。</p>'+cards+'<p><a href="./history.html#transmission">返回異文保存工作台</a></p></div></section>';
 return {story,research,script:"("+installTransmission.toString()+")("+JSON.stringify(cases)+");\n"};
}

const foodClaim=r9Claim("C15-002-R9-01");
const foodWitnesses=[r9Evidence("E23-KD6"),r9Evidence("E23-T1428"),r9Evidence("E23-T1435")];
const foodScenarioFacts=[{"title":"熱心廚房：臨時加菜","initial":"原本只有米飯與蔬菜，贊助人提議為來賓另外訂一份肉菜。","receipt":"訂單寫明：為這次來訪的受食者另行宰殺。","cook":"廚房確認是特別訂單，尚未執行。","risk":1},{"title":"家中請客：現有菜餚","initial":"主人準備現成菜餚，來賓不知道來源。","receipt":"供餐記錄顯示：菜餚已備妥，沒有為來賓額外下訂。","cook":"可信的廚房工作者說：沒有為來賓另行殺生，現場亦無其他疑因。","risk":0},{"title":"宴席傳聞：來源仍待查","initial":"有人傳言宴席另有特別準備的肉，但沒有直接證據。","receipt":"沒有可查的來源或訂單；不能據此判定沒有為客殺生。","cook":"廚房無法確認來源，另有令人合理懷疑的線索未釐清。","risk":2}];
function projectFoodPresentation(claim,records){
 publicWitnessRecords(claim,records);
 const c=r9Claim(claim.id).foodCriteria;
 need(c&&Object.keys(c).length===3&&Object.values(c).every(nonblank),"R9_FOOD_CRITERIA");
 const links=claim.witnessIds.map(id=>{
  const w=records.find(x=>x.id===id),p=w?.foodRule;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).foodRule),"R9_FOOD_RULE_MISMATCH "+id);
  assertPairedSourceBlob(w,p);
  need(nonblank(p.locator),"R9_FOOD_RULE_LOCATOR");
  let url;
  if(w.textKey==="PLI-TV-KD6"){
   need(/^\d+\.\d+\.\d+$/.test(p.start)&&p.locator.startsWith("Kd6:"+p.start),"R9_FOOD_PALI_PASSAGE");
   url=w.url+"#"+p.start;
  }else{
   need(["T1428","T1435"].includes(w.textKey)&&/^\d{4}[abc]\d{2}$/.test(p.start)&&p.locator.startsWith((w.textKey==="T1428"?"T22.":"T23.")+p.start.slice(1)),"R9_FOOD_HAN_PASSAGE");
   url=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+p.start);
  }
  return {title:w.title,locator:p.locator,url};
 });
 need(links.length===3,"R9_FOOD_THREE_EDITIONS");
 const summaries={
  1:"本案特別殺生訂單已明確。"+c.negative+"撤回尚未執行的訂單，才取消這筆特別要求；改供植物餐不會自動取消原訂單。",
  0:"依本虛構案所取得的資料，"+c.positive+"，"+c.limit,
  2:"有具體疑因。"+c.negative+"這不等於指控任何人已殺生。可以先停下供餐安排，改供已備妥的植物餐。"
 };
 return {criteria:c,links,cases:foodScenarioFacts.map(x=>({...x,summary:summaries[x.risk]}))};
}
const foodPresentation=projectFoodPresentation(foodClaim,foodWitnesses),foodScenarios=foodPresentation.cases;
function checkFoodPresentation(){
 const good=projectFoodPresentation(foodClaim,foodWitnesses);
 need(JSON.stringify(good)===JSON.stringify(projectFoodPresentation(foodClaim,[...foodWitnesses].reverse())),"R9_FOOD_WITNESS_ORDER");
 need(good.links[0].url.endsWith("#31.14.4")&&good.links[1].url.endsWith("_p0872b05")&&good.links[2].url.endsWith("_p0190b09"),"R9_FOOD_DIRECT_RULES");
 for(const edit of [p=>p.start="31.12.8",p=>p.sourceBlob="0".repeat(40),p=>p.locator="UNADMITTED_FIXTURE"]){
  const records=JSON.parse(JSON.stringify(foodWitnesses));edit(records[0].foodRule);
  expectReject(()=>projectFoodPresentation(foodClaim,records),"R9_FOOD_RULE_MISMATCH");
 }
 const wrong=JSON.parse(JSON.stringify(foodWitnesses));wrong[1].foodRule=wrong[2].foodRule;
 expectReject(()=>projectFoodPresentation(foodClaim,wrong),"R9_FOOD_RULE_MISMATCH");
 expectReject(()=>projectFoodPresentation({...foodClaim,foodCriteria:{...foodClaim.foodCriteria,positive:"UNADMITTED_FIXTURE"}},foodWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
 need(good.cases.every(x=>nonblank(x.summary))&&good.cases[1].summary.includes(good.criteria.limit),"R9_FOOD_CASE_PROJECTION");
}
function installFood(cases,criteria,doc=document){
 const root=doc.getElementById("food-table");if(!root)return;const q=id=>root.querySelector("#"+id);let n=0;
 const empty=()=>({receipt:false,cook:false,receiptSeen:false,cookSeen:false,withdraw:false,plant:false});
 const state=cases.map(empty);
 function draw(){const c=cases[n],s=state[n],checked=s.receiptSeen&&s.cookSeen,specialKnown=c.risk===1&&(s.receiptSeen||s.cookSeen),canWithdraw=c.risk===1&&s.cookSeen;
 q("food-case").value=String(n);q("food-scene").textContent=c.initial;
 q("food-receipt-text").textContent=s.receipt?c.receipt:s.receiptSeen?"訂單已查閱，資料已收起。":"訂單尚未查閱。";
 q("food-cook-text").textContent=s.cook?c.cook:s.cookSeen?"廚房回覆已取得，資料已收起。":"尚未向廚房詢問。";
 q("food-receipt").setAttribute("aria-pressed",String(s.receipt));q("food-cook").setAttribute("aria-pressed",String(s.cook));q("food-withdraw").disabled=!canWithdraw;q("food-withdraw").setAttribute("aria-pressed",String(s.withdraw));q("food-plant").setAttribute("aria-pressed",String(s.plant));
 q("food-order").textContent=specialKnown?(s.withdraw?"特別訂單已撤回":canWithdraw?"特別訂單尚未撤回（廚房確認尚未執行）":"已發現特別訂單；執行狀態尚未查明"):checked&&c.risk===0?"兩項資料均未指出特別訂單":"尚未確認有無特別訂單";
 q("food-tray").setAttribute("transform",s.plant?"translate(114 0)":"translate(0 0)");q("food-ticket").setAttribute("opacity",specialKnown&&!s.withdraw?".8":"0");q("food-plant-label").textContent=s.plant?"已安排植物餐":"尚未改供植物餐";
 let result=checked?c.summary:"還沒有查完兩項來源資訊。不能把未知當成沒有為己殺生。";
 if(specialKnown)result="已發現特別殺生的訂單："+(s.withdraw?"尚未執行的訂單已撤回；不是對其他供應鏈的證明。":criteria.negative+(canWithdraw?"廚房確認尚未執行，尚可撤回。":"執行狀態尚未查明，請先詢問廚房，再決定能否撤回。"))+(checked?(s.withdraw?" "+criteria.limit:" "+c.summary):"");
 if(s.cookSeen&&c.risk===2&&!checked)result="廚房回覆已有具體疑因。"+criteria.negative+"先暫停這項安排，未取得的來源資訊仍保留待查。";
 if(s.plant){result+=" 已改供本案現成植物餐；原來的肉品疑問仍按所取得資料保留。";if(specialKnown&&!s.withdraw)result+=" 原特別訂單仍未撤回；改供不等於取消訂單。";}
 q("food-result").textContent=result;}
 q("food-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["receipt","cook"])q("food-"+k).addEventListener("click",()=>{const s=state[n];s[k]=!s[k];if(s[k])s[k+"Seen"]=true;draw()});
 q("food-plant").addEventListener("click",()=>{state[n].plant=!state[n].plant;draw()});
 q("food-withdraw").addEventListener("click",()=>{const s=state[n];if(cases[n].risk===1&&s.cookSeen){s.withdraw=!s.withdraw;draw()}});
 q("food-reset").addEventListener("click",()=>{for(let i=0;i<state.length;i++)state[i]=empty();n=0;draw()});draw();
}
function buildFoodSection({historyResearchHtml,claims,evidence}){
 need(historyResearchHtml.includes('id="food-vinaya"')&&claims.some(c=>c.id==="C15-002")&&evidence.some(e=>e.id==="E23"),"S15_REAL_FOOD_ROUTE");
 const p=projectQualifiedClaim(foodClaim,foodWitnesses);
 const ruleLinks=foodPresentation.links.map(w=>'<a href="'+esc(w.url)+'">'+esc(w.title+"｜"+w.locator)+'</a>').join(" · ");
 const options=foodScenarios.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("");
 const cases=foodScenarios.map(c=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p>'+esc(c.initial)+'</p><p><strong>查訂單：</strong>'+esc(c.receipt)+'</p><p><strong>問廚房：</strong>'+esc(c.cook)+'</p><p>'+esc(c.summary)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 118" width="100%" role="img" aria-label="廚房與供餐桌，撤回特別訂單或移動植物餐盤會改變畫面"><rect x="8" y="12" width="105" height="92" rx="9" fill="#8db6aa" fill-opacity=".17" stroke="currentColor"/><rect x="207" y="12" width="105" height="92" rx="9" fill="#e0b95c" fill-opacity=".18" stroke="currentColor"/><text x="60" y="29" fill="currentColor" text-anchor="middle" font-size="13">廚房</text><text x="259" y="29" fill="currentColor" text-anchor="middle" font-size="13">供餐桌</text><path d="M117 80H201m-10 -7 10 7-10 7" stroke="currentColor" fill="none" stroke-width="2"/><g id="food-ticket" opacity="0"><rect x="24" y="38" width="28" height="33" rx="3" stroke="currentColor" fill="none"/><path d="M29 45h18m-18 6h18m-18 6h18" stroke="currentColor"/></g><g id="food-tray" transform="translate(0 0)"><ellipse cx="145" cy="80" rx="23" ry="10" fill="#8db6aa" stroke="currentColor"/><circle cx="137" cy="77" r="5" fill="#77a77b"/><circle cx="149" cy="76" r="5" fill="#e0b95c"/></g></svg>';
 const story='<section id="food-table" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜供餐</div><h2>將軍請客，傳聞卻先上桌</h2><div class="story-narrative"><p class="story-lead">'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><h3>廚房的訂單調查</h3><p>現代虛構供餐情境：可依任意順序查訂單、問廚房；收起已讀資料不會忘掉已取得的線索。廚房確認特別訂單尚未執行後，才可模擬撤回；也可另行改供已備妥植物餐；改供不等於取消訂單。切換案件不會覆蓋其他案卷。這不是實際戒律裁判。</p><div class="r83-workbench js-only"><label for="food-case">選擇供餐情境</label><select id="food-case" style="display:block;width:100%;min-height:48px;font:inherit">'+options+'</select><p id="food-scene"></p>'+art+'<div class="controls"><button id="food-receipt" type="button" aria-pressed="false">查閱／收起訂單</button><button id="food-cook" type="button" aria-pressed="false">詢問／收起廚房回覆</button></div><p id="food-receipt-text"></p><p id="food-cook-text"></p><div class="controls"><button id="food-withdraw" type="button" aria-pressed="false">撤回／恢復特別訂單</button><button id="food-plant" type="button" aria-pressed="false">改供／撤回植物餐</button><button id="food-reset" type="button">重置所有案件</button></div><p id="food-order"></p><p id="food-plant-label"></p><p id="food-result" role="status" class="result"></p></div><details id="food-static" class="story-more"><summary>三案完整白話及查證結果（無需操作）</summary>'+cases+'</details><p class="small" id="food-rule-links">三傳承原典判準：'+ruleLinks+'</p><p><a id="food-source" class="button secondary" href="./history-research.html#food-vinaya">三傳承受食原典與限制</a></p></div></section>';
 const research='<section id="food-vinaya" class="research-sec wide"><div class="container" id="c15-002"><h2>受食規則：三條早期傳承的共同條件</h2><div id="e23">'+renderQualifiedClaim(foodClaim,foodWitnesses)+'</div><p class="small" id="food-research-rule-links">三傳承原典判準：'+ruleLinks+'</p>'+renderBoundPrimarySupplement(foodClaim,foodWitnesses,"food-mn55-pending","同傳承經藏的補充見證（不另計部派）")+'<p><a href="./history.html#food-table">返回供餐情境</a></p></div></section>';
 return {story,research,script:"("+installFood.toString()+")("+JSON.stringify(foodScenarios)+","+JSON.stringify(foodPresentation.criteria)+");\n"};
}


const emptyClaim=r9Claim("C13-004-R9-01");
const middleClaim=r9Claim("C13-004-R9-02");
const emptyWitnesses=[r9Evidence("E77-SN35.85"),r9Evidence("E77-SA232")];
const middleWitnesses=[r9Evidence("E78-SN12.15"),r9Evidence("E78-SA301")];
const senseMiddleCases=[{"sense":"眼","object":"窗外的紅花","condition":"窗戶打開且視線可及","active":"畫面中的紅花可見","inactive":"這一刻模型未顯示所見紅花"},{"sense":"耳","object":"門鈴聲","condition":"聲音可傳到耳邊","active":"模型中的鈴聲可聞","inactive":"這一刻模型未顯示鈴聲經驗"},{"sense":"鼻","object":"柑橘香氣","condition":"香氣可到鼻端","active":"模型中的香氣可聞","inactive":"這一刻模型未顯示香氣經驗"},{"sense":"舌","object":"一口茶","condition":"茶可接觸舌頭","active":"模型中的茶味可感","inactive":"這一刻模型未顯示茶味經驗"},{"sense":"身","object":"柔軟布料","condition":"布料可接觸手指","active":"模型中的布料觸感出現","inactive":"這一刻模型未顯示布料觸感"},{"sense":"意","object":"一段記憶","condition":"假設當下具備注意該記憶的條件","active":"模型中的記憶被注意到","inactive":"這一刻模型未顯示該記憶；不代表它永遠不存在"}];
function installSenseMiddle(cases,doc=document){
 const root=doc.getElementById("sense-middle");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({object:false,contact:false,label:false,seenOn:false,seenOff:false,observed:[false,false,false,false]});const states=cases.map(empty);let n=0;
 function draw(){const c=cases[n],s=states[n],active=s.object&&s.contact;q("sm-case").value=String(n);q("sm-scene").textContent=c.sense+"｜"+c.object+"；條件："+c.condition;
 for(const k of ["object","contact","label"]){q("sm-"+k).setAttribute("aria-pressed",String(s[k]));}
 q("sm-art-object").setAttribute("opacity",s.object?"1":".15");q("sm-art-gate").setAttribute("transform",s.contact?"translate(0 -28)":"translate(0 0)");q("sm-art-signal").setAttribute("opacity",active?"1":".12");q("sm-art-label").setAttribute("opacity",s.label?"1":"0");
 q("sm-observation").textContent=active?c.active:c.inactive;
 q("sm-tag").textContent=s.label?"已貼上「我的」標籤；模型的接觸條件並未因此改變。":"未貼「我的」標籤；不表示現實中的所有權、責任或個人經驗消失。";
 q("sm-log").textContent="本案模型紀錄："+(s.seenOn?"出現 ✓":"出現未記錄")+"；"+(s.seenOff?"未出現 ✓":"未出現未記錄");
 for(let i=0;i<4;i++){q("sm-combo-"+i).textContent=s.observed[i]?(i===3?"已記錄：出現":"已記錄：未出現"):"尚未記錄";}
 q("sm-comparison").textContent=s.observed.every(Boolean)?"四種組合都已記錄。保持對象不變，只改接觸條件；保持接觸條件不變，只改對象。兩種對照皆可在本模型觀察。這只是模型預先設定的規則，不是現實中的因果實驗。":"已記錄 "+s.observed.filter(Boolean).length+"／4 種組合；先固定一個條件，再改變另一個。貼標籤不增加新的條件組合。";
 q("sm-result").textContent=s.seenOn&&s.seenOff?"你已比較同一情境的出現和未出現：不能因一次出現就斷言永遠存在，也不能因暫未出現就斷言從來沒有。經文進一步談苦的條件生滅；模型不證明無我或全部緣起。":"改變條件後按記錄，保留兩種狀態再比較。貼標籤不是取得另一條感官證據。";
 }
 q("sm-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(const k of ["object","contact","label"])q("sm-"+k).addEventListener("click",()=>{states[n][k]=!states[n][k];draw()});
 q("sm-record").addEventListener("click",()=>{const s=states[n];if(s.object&&s.contact)s.seenOn=true;else s.seenOff=true;s.observed[(s.object?2:0)+(s.contact?1:0)]=true;draw()});
 q("sm-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function senseReadingUrl(w,locator){
 if(w.textKey==="SN35.85"||w.textKey==="SN12.15"){
  const m=locator.match(/^(SN(?:35\.85|12\.15)):(\d+\.\d+)–\d+\.\d+$/);
  need(m&&m[1]===w.textKey&&w.url==="https://suttacentral.net/"+w.textKey.toLowerCase()+"/pli/ms","R9_SENSE_WRONG_EDITION "+w.id);
  return w.url+"#"+m[2];
 }
 const m=locator.match(/^(SA(?:232|301)) T02\.(\d{2})([abc])(\d{2})–(?:\d{2}[abc])?\d{2}$/);
 need(m&&m[1]===w.textKey&&/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T02n0099_p\d{4}[abc]\d{2}$/.test(w.url),"R9_SENSE_WRONG_EDITION "+w.id);
 return "https://cbetaonline.dila.edu.tw/zh/T02n0099_p"+m[2].padStart(4,"0")+m[3]+m[4];
}
function projectSenseReadings(claim,records){
 publicWitnessRecords(claim,records);
 const registered=r9Claim(claim.id),groups=registered.senseReadingGroups;
 need(Array.isArray(groups)&&groups.length===3&&new Set(groups.map(g=>g.key)).size===3&&groups.every(g=>nonblank(g.key)&&nonblank(g.label)),"R9_SENSE_GROUP_COVERAGE "+claim.id);
 const byId=uniqueMap(records,"sense reading witnesses");
 const versions=registered.witnessIds.map(id=>{
  const w=byId.get(id),p=w.senseReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).senseReading),"R9_SENSE_READING_MISMATCH "+id);
  assertPairedSourceBlob(w,p);
  need(Array.isArray(p.segments)&&p.segments.length===3&&p.segments.every((x,i)=>x.key===groups[i].key&&[x.body,x.locator,x.url].every(nonblank)),"R9_SENSE_SEGMENT_COVERAGE "+id);
  for(const x of p.segments)need(x.url===senseReadingUrl(w,x.locator),"R9_SENSE_PASSAGE_URL "+id+" "+x.key);
  return p.segments;
 });
 need(versions.length===2,"R9_SENSE_TWO_EDITIONS");
 return groups.map((g,i)=>[g.label,versions[0][i].body,versions[1][i].body,versions[0][i].locator,versions[0][i].url,versions[1][i].locator,versions[1][i].url]);
}
function checkSenseReadings(){
 for(const [claim,records] of [[emptyClaim,emptyWitnesses],[middleClaim,middleWitnesses]]){
  const expected=projectSenseReadings(claim,records);
  need(JSON.stringify(projectSenseReadings(claim,[...records].reverse()))===JSON.stringify(expected),"R9_SENSE_WITNESS_ORDER");
  for(const w of records){
   const change=fields=>records.map(x=>x.id===w.id?{...x,...fields}:x),p=w.senseReading;
   for(const key of ["body","locator","url"]){
    const segments=[{...p.segments[0],[key]:"UNADMITTED_FIXTURE"},...p.segments.slice(1)];
    expectReject(()=>projectSenseReadings(claim,change({senseReading:{...p,segments}})),"R9_SENSE_READING_MISMATCH");
   }
   expectReject(()=>projectSenseReadings(claim,change({senseReading:{...p,segments:p.segments.slice(1)}})),"R9_SENSE_READING_MISMATCH");
   expectReject(()=>projectSenseReadings(claim,change({senseReading:records.find(x=>x.id!==w.id).senseReading})),"R9_SENSE_READING_MISMATCH");
   expectReject(()=>projectSenseReadings(claim,change({senseReading:undefined})),"R9_SENSE_READING_MISMATCH");
   expectReject(()=>projectSenseReadings(claim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
  }
  expectReject(()=>projectSenseReadings({...claim,senseReadingGroups:[{...claim.senseReadingGroups[0],label:"UNADMITTED_FIXTURE"},...claim.senseReadingGroups.slice(1)]},records),"R9_PUBLIC_CLAIM_MISMATCH");
 }
}
function buildSenseMiddleSection({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&historyResearchHtml.includes('id="mahayana-origins"')&&claims.some(c=>c.id==="C13-004")&&["E77","E78"].every(id=>evidence.some(e=>e.id===id)),"S13_REAL_EMPTY_MIDDLE_ROUTE");
 const a=projectQualifiedClaim(emptyClaim,emptyWitnesses),b=projectQualifiedClaim(middleClaim,middleWitnesses);
 const art='<svg viewBox="0 0 320 154" width="100%" role="img" aria-label="對象、接觸閘門與經驗訊號的簡化模型；開啟條件才使訊號顯示"><rect x="8" y="20" width="304" height="112" rx="12" fill="#8db6aa" fill-opacity=".10" stroke="currentColor"/><g id="sm-art-object" opacity=".15"><circle cx="48" cy="77" r="22" fill="#e0b95c" stroke="currentColor"/><text x="48" y="82" text-anchor="middle" font-size="14" fill="#292117">對象</text></g><path d="M76 77H133m-10 -7 10 7-10 7" fill="none" stroke="currentColor" stroke-width="2"/><rect id="sm-art-gate" x="144" y="49" width="15" height="55" rx="4" fill="#a38b56" stroke="currentColor"/><path d="M168 77H207m-10 -7 10 7-10 7" fill="none" stroke="currentColor" stroke-width="2"/><g id="sm-art-signal" opacity=".12"><circle cx="253" cy="77" r="30" fill="#8db6aa" stroke="currentColor"/><path d="M235 77h10l5-12 7 24 5-12h9" fill="none" stroke="#203e35" stroke-width="3"/></g><g id="sm-art-label" opacity="0"><rect x="218" y="104" width="75" height="23" rx="5" fill="#e0b95c"/><text x="255" y="120" text-anchor="middle" font-size="13" fill="#292117">我的</text></g><g fill="currentColor" font-size="13" text-anchor="middle"><text x="151" y="145">接觸條件</text><text x="253" y="39">經驗訊號</text></g></svg>';
 const passages=[...projectSenseReadings(emptyClaim,emptyWitnesses),...projectSenseReadings(middleClaim,middleWitnesses)];
 const passageCards='<div data-sm-passages="true"><h3>原典對讀：六個問題，兩組早期平行經</h3><p>以下均為自撰白話；各本的省略、順序與不同敘事分開保留。</p>'+passages.map(([title,pali,han,pl,pu,hl,hu])=>'<article class="story-subbox"><h4>'+esc(title)+'</h4><p>巴利：'+esc(pali)+' <a href="'+esc(pu)+'">'+esc(pl)+'</a></p><p>漢譯：'+esc(han)+' <a href="'+esc(hu)+'">'+esc(hl)+'</a></p></article>').join("")+'</div>';
 const combos='<div class="story-subbox"><h4>四種條件紀錄</h4>'+["對象無／接觸條件無","對象無／接觸條件有","對象有／接觸條件無","對象有／接觸條件有"].map((label,i)=>'<p>'+esc(label)+'：<span id="sm-combo-'+i+'">尚未記錄</span></p>').join("")+'<p id="sm-comparison" role="status"></p></div>';
 const opts=senseMiddleCases.map((c,i)=>'<option value="'+i+'">'+esc(c.sense+'：'+c.object)+'</option>').join("");
 const staticRows=senseMiddleCases.map(c=>'<article class="story-subbox"><h4>'+esc(c.sense+'：'+c.object)+'</h4><p>本案假設條件：'+esc(c.condition)+'。條件具足時：'+esc(c.active)+'；未具足：'+esc(c.inactive)+'。貼上「我的」標籤不改變模型條件。</p></article>').join("");
 const narrative=p=>'<article class="story-subbox"><h3>'+esc(p.statement)+'</h3><p>'+esc(p.story)+'</p><p><strong>異文：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></article>';
 const story='<section id="sense-middle" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜感官與正見</div><h2>眼前的世界，真的只有「永遠有」或「完全沒有」嗎？</h2><div class="story-narrative">'+narrative(a)+narrative(b)+'</div>'+passageCards+'<h3>六扇窗：讓條件改變，再觀察</h3><p>以下為現代虛構的簡化模型。選擇一種經驗，分別開關對象及接觸條件；觀察訊號，記下出現和未出現兩種狀態。貼上或移除「我的」標籤，看看條件是否因此改變。這不是能任意控制感官或記憶的實驗。</p><div class="r83-workbench js-only"><label for="sm-case">選擇觀察窗</label><select id="sm-case" style="display:block;width:100%;min-height:48px;font:inherit">'+opts+'</select><p id="sm-scene"></p>'+art+'<div class="controls"><button id="sm-object" type="button" aria-pressed="false">對象出現／移除</button><button id="sm-contact" type="button" aria-pressed="false">開啟／關閉接觸條件</button><button id="sm-label" type="button" aria-pressed="false">貼上／移除「我的」</button></div><p id="sm-observation"></p><p id="sm-tag"></p><div class="controls"><button id="sm-record" type="button">記錄現在的模型狀態</button><button id="sm-reset" type="button">重置全部觀察窗</button></div><p id="sm-log"></p>'+combos+'<p class="result" id="sm-result" role="status"></p></div><details id="sm-static" class="story-more"><summary>六種情境的完整白話（無需操作）</summary>'+staticRows+'<p id="sm-static-comparison">四種條件組合：只有對象及接觸條件同時具足，這個簡化模型才顯示訊號；其餘三種不顯示。固定其中一個條件而改變另一個，能分開比較兩個條件；標籤不改變訊號。這是程式預先設定的規則，不是現實因果實驗。</p><p>任何一個模型狀態都不能獨立證明世間永遠有、永遠無或個人已證悟；經文的修道語境仍須回到原典。</p></details><p><a id="sm-source" class="button secondary" href="./history-research.html#sense-middle-research">閱讀兩組早期平行經、梵本及異文</a></p></div></section>';
 const research='<section id="sense-middle-research" class="research-sec wide"><div class="container" id="c13-004"><h2>世間空與離有無二邊：兩組共同早期經典</h2><p>此處僅遷移舊混合命題中已核對的早期經文，不恢復原後期思想史材料。</p><div id="e77">'+renderQualifiedClaim(emptyClaim,emptyWitnesses)+'</div><div id="e78">'+renderQualifiedClaim(middleClaim,middleWitnesses)+'</div>'+passageCards+''+renderBoundPrimarySupplement(middleClaim,middleWitnesses,"sense-sf168-pending","梵文平行校本：Nidānasaṃyukta 第19經")+'<p><a href="./history.html#sense-middle">返回六扇窗模型</a></p></div></section>';
 return {story,research,script:"("+installSenseMiddle.toString()+")("+JSON.stringify(senseMiddleCases)+");\n"};
}


const councilFirst=r9Claim("C10-003-R9-01");
const councilSecond=r9Claim("C10-003-R9-02");
const councilFirstW=[r9Evidence("E56-KD21"),r9Evidence("E56-T1428-FIRST"),r9Evidence("E56-T1421-FIRST")];
const councilSecondW=[r9Evidence("E56-KD22"),r9Evidence("E56-T1428-SECOND"),r9Evidence("E56-T1421-SECOND")];
function projectCouncilDesk(claim,records){
 publicWitnessRecords(claim,records);
 const registered=r9Claim(claim.id),meta=registered.councilDesk;
 need(meta&&["title","question","shared","different","limit"].every(k=>nonblank(meta[k])),"R9_COUNCIL_CASE_MISSING "+claim.id);
 const byId=uniqueMap(records,"council witnesses");
 const editions=registered.witnessIds.map(id=>{
  const w=byId.get(id),reading=w?.councilReading,canonical=r9Evidence(id).councilReading;
  need(reading&&JSON.stringify(reading)===JSON.stringify(canonical),"R9_COUNCIL_SEGMENT_RECORD_MISMATCH "+id);
  const {label,locator,detail,short,links}=reading;
  need([label,locator,detail,short].every(nonblank)&&Array.isArray(links)&&links.length>=2&&links.length<=3,"R9_COUNCIL_SEGMENT_COVERAGE "+id);
  for(const [passage,url] of links){
   let expected;
   if(w.textKey==="PLI-TV-KD21"||w.textKey==="PLI-TV-KD22"){
    const m=passage.match(/^Kd(21|22):(\d+\.\d+\.\d+)/);
    need(m&&w.textKey==="PLI-TV-KD"+m[1],"R9_COUNCIL_WRONG_EDITION "+id);
    expected=w.url+"#"+m[2];
   }else{
    const prefix=w.textKey==="T1428"?"四分律":w.textKey==="T1421"?"五分律":null;
    const m=passage.match(/^(四分律|五分律) T22\.(\d{3})([abc])(\d{2})/);
    need(m&&prefix===m[1],"R9_COUNCIL_WRONG_EDITION "+id);
    expected="https://cbetaonline.dila.edu.tw/zh/T22n"+w.textKey.slice(1)+"_p0"+m[2]+m[3]+m[4];
   }
   need(url===expected,"R9_COUNCIL_PASSAGE_URL "+id+" "+passage);
  }
  return {source:{label,locator,detail,short},links};
 });
 return {caseData:{title:meta.title,question:meta.question,shared:meta.shared,different:meta.different,limit:meta.limit,sources:editions.map(x=>x.source)},links:editions.map(x=>x.links)};
}
const councilDeskProjected=[projectCouncilDesk(councilFirst,councilFirstW),projectCouncilDesk(councilSecond,councilSecondW)];
const councilDeskCases=councilDeskProjected.map(x=>x.caseData);
const councilDeskLinks=councilDeskProjected.map(x=>x.links);
function installCouncilDesk(cases,links,doc=document){
 const root=doc.getElementById("council-desk");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({selected:[false,false,false],mode:"parallel",report:null});const states=cases.map(empty);let n=0;
 function selectedDetails(c,s){return c.sources.filter((v,i)=>s.selected[i]);}
 function draw(){const c=cases[n],s=states[n],selected=selectedDetails(c,s),count=selected.length;
 q("cd-case").value=String(n);q("cd-question").textContent=c.question;
 q("cd-count").textContent="案卷桌上："+count+"／3 份傳本（不是獨立目擊證詞數）";
 for(let i=0;i<3;i++){const v=c.sources[i],on=s.selected[i];
 q("cd-pick-"+i).setAttribute("aria-pressed",String(on));q("cd-pick-"+i).textContent=(on?"放回":"取出")+v.label;
 q("cd-scroll-"+i).setAttribute("transform",on?"translate(0 46)":"translate(0 0)");
 q("cd-mark-"+i).textContent=on?v.short:"未取閱";
 q("cd-record-"+i).textContent=on?v.label+"｜"+v.locator+"："+v.detail:v.label+"：尚未取閱。";
 for(let k=0;k<3;k++){const a=q("cd-link-"+i+"-"+k),entry=links[n][i][k];a.hidden=!on||!entry;a.textContent=on&&entry?entry[0]:"";if(on&&entry)a.setAttribute("href",entry[1]);else a.removeAttribute("href");}}
 q("cd-parallel").setAttribute("aria-pressed",String(s.mode==="parallel"));q("cd-summary").setAttribute("aria-pressed",String(s.mode==="summary"));q("cd-variants").hidden=s.mode!=="parallel";
 q("cd-shared").textContent=count<2?(count===0?"先取出案卷。":"只有一個傳本，尚不能形成跨傳承共同摘要。"):c.shared+(count===2?" 此處僅比較已取閱的兩本。":" 三個指定傳本皆已取閱。");
 q("cd-variance").textContent=count<2?"尚不能從取閱的案卷比較異文。":s.mode==="summary"?"共同摘要不顯示版本細節，但不會刪除已取閱案卷；切換並排校讀即可復原。":count===3?c.different:"只比較已取閱的兩本："+selected.map(v=>v.label+"："+v.short).join("；")+"。尚未取閱的版本不列入比較。";
 q("cd-limit").textContent=c.limit;
 q("cd-save").disabled=count<2;q("cd-clear-report").disabled=!s.report;
 q("cd-report").textContent=s.report?s.report.text:"尚無整理紀錄；至少取閱兩個傳本才能保存本次限定摘要。";
 q("cd-report-status").textContent=!s.report?"尚未保存":s.report.key===s.selected.join(",")?"紀錄與目前桌上傳本一致。":"桌上傳本已改變；下面仍是先前保存的紀錄，不是目前比較。請重新整理或清除。";
 }
 q("cd-case").addEventListener("change",e=>{n=Number(e.target.value);draw()});
 for(let i=0;i<3;i++)q("cd-pick-"+i).addEventListener("click",()=>{const s=states[n];s.selected[i]=!s.selected[i];draw()});
 for(const mode of ["parallel","summary"])q("cd-"+mode).addEventListener("click",()=>{states[n].mode=mode;draw()});
 q("cd-save").addEventListener("click",()=>{const s=states[n],c=cases[n],selected=selectedDetails(c,s);if(selected.length<2)return;s.report={key:s.selected.join(","),text:"保存範圍："+selected.map(v=>v.label+"（"+v.locator+"）").join("；")+"。"+c.shared+" 版本紀錄："+selected.map(v=>v.label+"："+v.short).join("；")+"。"+c.limit};draw()});
 q("cd-clear-report").addEventListener("click",()=>{states[n].report=null;draw()});
 q("cd-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function buildCouncilDesk({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="history"')&&historyResearchHtml.includes('id="councils"')&&claims.some(c=>c.id==="C10-003")&&evidence.some(e=>e.id==="E56"),"S10_REAL_COUNCIL_ROUTE");
 const ps=[projectQualifiedClaim(councilFirst,councilFirstW),projectQualifiedClaim(councilSecond,councilSecondW)];
 const storyNarrative=ps.map(p=>'<article class="story-subbox"><h3>'+esc(p.statement)+'</h3><p>'+esc(p.story)+'</p><p><strong>傳本差異：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p><p><a href="./history-research.html#'+esc(p.id.toLowerCase())+'">閱讀這組原典與段落</a></p></article>').join("");
 const staticText=councilDeskCases.map((c,ci)=>'<article class="story-subbox"><h4>'+esc(c.title)+'</h4><p>'+esc(c.question)+'</p><p><strong>共有：</strong>'+esc(c.shared)+'</p>'+c.sources.map((v,i)=>'<p><strong>'+esc(v.label)+'：</strong>'+esc(v.detail)+'（'+esc(v.locator)+'）<br>'+councilDeskLinks[ci][i].map(([label,url])=>'<a href="'+esc(url)+'">'+esc(label)+'</a>').join(" · ")+'</p>').join("")+'<p>'+esc(c.different)+' '+esc(c.limit)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 164" width="100%" role="img" aria-label="三個傳本的卷軸；取閱時從書架移到桌面，放回則移回書架"><rect x="8" y="8" width="304" height="64" rx="6" fill="#9c8858" fill-opacity=".14" stroke="currentColor"/><rect x="8" y="74" width="304" height="82" rx="8" fill="#8db6aa" fill-opacity=".13" stroke="currentColor"/><g font-size="11" fill="currentColor"><text x="14" y="23">書架</text><text x="14" y="87">比對桌</text></g>'+[0,1,2].map((i)=>{const x=26+i*96;return '<g id="cd-scroll-'+i+'"><rect x="'+x+'" y="29" width="76" height="37" rx="5" fill="'+["#d8b56b","#99b9aa","#bca7cb"][i]+'" stroke="#5b5544"/><path d="M'+(x+9)+' 40h58m-58 8h58m-58 8h41" stroke="#433f36" stroke-width="1.2"/><text x="'+(x+38)+'" y="25" text-anchor="middle" font-size="12" fill="currentColor">'+["巴利","四分","五分"][i]+'</text></g><text id="cd-mark-'+i+'" x="'+(x+38)+'" y="145" fill="currentColor" font-size="12" text-anchor="middle">未取閱</text>'}).join("")+'</svg>';
 const controls=[0,1,2].map(i=>'<button id="cd-pick-'+i+'" type="button" aria-pressed="false">取出'+["巴利律","四分律","五分律"][i]+'</button>').join("");
 const records=[0,1,2].map(i=>'<div class="story-subbox"><p id="cd-record-'+i+'">'+["巴利律","四分律","五分律"][i]+'：尚未取閱。</p><p>'+[0,1,2].map(k=>'<a id="cd-link-'+i+'-'+k+'" hidden></a>').join(" ")+'</p></div>').join("");
 const story='<section id="council-desk" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期律藏｜結集的傳承記載</div><h2>老師不在了，誰來保管共同的教法？</h2><div class="story-narrative">'+storyNarrative+'</div><h3>三卷案卷：把共同部分和不同記載都留下</h3><p>你是今天的文獻整理者（現代虛構情境），不是古代結集的參與者。把古代律藏的案卷取到桌上，查看共同記載及差別。切換共同摘要、並排校讀，或放回案卷；缺少來源時不能冒稱已共同查證。可以保存目前限定範圍的比較紀錄。放回或新增卷軸不會偷偷改寫先前的紀錄，需明確重新整理。</p><div class="r83-workbench js-only"><label for="cd-case">選擇案卷</label><select id="cd-case" style="display:block;width:100%;min-height:48px;font:inherit">'+councilDeskCases.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join("")+'</select><p id="cd-question"></p>'+art+'<div class="controls">'+controls+'</div><p id="cd-count"></p><div class="controls"><button id="cd-parallel" type="button" aria-pressed="true">並排校讀</button><button id="cd-summary" type="button" aria-pressed="false">共同摘要</button></div><div id="cd-variants">'+records+'</div><p id="cd-shared" class="result" role="status"></p><p id="cd-variance"></p><p id="cd-limit" class="note"></p><div class="story-subbox"><h4>本案整理紀錄（只在本頁模擬）</h4><div class="controls"><button id="cd-save" type="button" disabled>保存目前限定比較</button><button id="cd-clear-report" type="button" disabled>清除整理紀錄</button></div><p id="cd-report-status" role="status"></p><p id="cd-report"></p></div><button id="cd-reset" type="button">重置兩個案卷</button></div><details id="cd-static" class="story-more"><summary>兩個案卷的完整比較（無須操作）</summary>'+staticText+'<p id="cd-static-report">若只取閱巴利律和四分律，不能把五分律的七條異議寫成已查閱資料。保存的摘要應列出使用的傳本及段落；後續取閱範圍改變時，原記錄仍是舊版本，必須另行修訂。這不是古代會議紀錄或實際出版。</p></details><p><a id="cd-source" class="button secondary" href="./history-research.html#council-research">三部律藏六個指定段與異文</a></p></div></section>';
 const research='<section id="council-research" class="research-sec wide"><div class="container" id="c10-003"><h2>五百與七百結集：三個早期律藏傳承的指定記載</h2><p>只遷移舊混合研究命題中具共同早期律藏正文證據的部分，非完整編年史或後期結集故事。各見證的共同母材與傳承依存不等於事件史獨立證據。</p><div id="e56">'+renderQualifiedClaim(councilFirst,councilFirstW)+renderQualifiedClaim(councilSecond,councilSecondW)+'</div><div data-cd-passages="true"><h3>案卷逐段閱讀</h3>'+staticText+'</div><p class="note">另檢索 SuttaCentral 平行律索引：<a href="https://mail.dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd21.html">Kd21</a>、<a href="https://dhammatalks.net/suttacentral/sc2016/sc/pi-tv-kd.html">Kd22及犍度總索引</a>。說一切有部十誦律 T1435 T23.445c08–450a26、根本說一切有部雜事 T1451 T24.382b09–408b25、大眾部僧祇律 T1425 T22.489c26–493a19 等為其餘待核線索，索引不是正文、此次尚未納入共同命題。不同電子版本及譯本不另計獨立傳承。第三、四次的後期編年史未重新刊載。</p><p><a href="./history.html#council-desk">返回結集案卷桌</a> · <a href="./history.html#branches">共同律制</a></p></div></section>';
 return {story,research,script:"("+installCouncilDesk.toString()+")("+JSON.stringify(councilDeskCases)+","+JSON.stringify(councilDeskLinks)+");\n"};
}


const patienceClaim=r9Claim("C13-005-R9-01");
const patienceWitnesses=[r9Evidence("E81-MN21"),r9Evidence("E81-MA193")];
const patienceCases=[
  {
    "name": "物資失蹤的傳言",
    "message": "群組有人說：一定是你把兩箱物資藏起來！",
    "evidence": "本案設定：清點單顯示兩箱移到隔壁倉庫；尚無證據顯示有人偷竊。",
    "retaliate": "你才是小偷，根本不懂就閉嘴！",
    "correction": "清點單顯示兩箱已移到隔壁倉庫，可以一起核對。請不要在沒有證據時指控任何人。",
    "effect": "模擬紀錄留下可核對的位置和停止指控的界線；並未設定對方一定接受。"
  },
  {
    "name": "報表真的晚交",
    "message": "同事說：你報表又晚交，拖累整組人！",
    "evidence": "本案設定：報表確實比約定晚一天，沒有資料能證明同事的內心動機。",
    "retaliate": "你自己也好不到哪裡去，少管我！",
    "correction": "這次報表晚了一天，我會補上並重訂交件時間。也請我們針對工作本身討論。",
    "effect": "模擬紀錄承認已知事實、提出補救和討論界線；不保證責備或矛盾消失。"
  }
];
function projectPatienceReadings(claim,records){
 publicWitnessRecords(claim,records);
 const meta=r9Claim(claim.id).patienceSimiles,keys=["earth","space","river","bag","saw"];
 need(meta?.length===keys.length&&meta.every((x,i)=>x.key===keys[i]&&[x.label,x.body].every(nonblank)),"R9_PATIENCE_CLAIM_SEGMENTS");
 const editions=["E81-MN21","E81-MA193"].map((id,v)=>{
  const w=records.find(x=>x.id===id),p=w?.patienceReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).patienceReading),"R9_PATIENCE_READING "+id);
  assertPairedSourceBlob(w,p);
  need(p.segments?.length===keys.length&&p.segments.every((x,i)=>x.key===keys[i]&&nonblank(x.locator)&&nonblank(x.start)),"R9_PATIENCE_WITNESS_SEGMENTS "+id);
  return p.segments.map(x=>{
   const valid=v===0?/^MN21:(\d+)–\d+$/.exec(x.locator):/^MA193 T01\.(\d{3}[abc]\d{2})–/.exec(x.locator);
   need(valid&&x.start===(v===0?valid[1]+".1":"0"+valid[1]),"R9_PATIENCE_LOCATOR "+id);
   const url=v===0?w.url+"#"+x.start:w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+x.start);
   need(url.endsWith(v===0?"#"+x.start:"_p"+x.start),"R9_PATIENCE_URL "+id);
   return {...x,url};
  });
 });
 return meta.map((x,i)=>({...x,refs:editions.map(v=>v[i])}));
}
function checkPatienceReadings(){
 const c=patienceClaim,w=patienceWitnesses,good=projectPatienceReadings(c,w);
 need(JSON.stringify(good)===JSON.stringify(projectPatienceReadings(c,[...w].reverse())),"R9_PATIENCE_WITNESS_ORDER");
 expectReject(()=>projectPatienceReadings({...c,patienceSimiles:c.patienceSimiles.map((x,i)=>i?x:{...x,body:"未准入敘述"})},w),"R9_PUBLIC_CLAIM_MISMATCH");
 expectReject(()=>projectPatienceReadings({...c,patienceSimiles:undefined},w),"R9_PUBLIC_CLAIM_MISMATCH");
 for(const v of [0,1]){
  const mutate=fn=>w.map((x,i)=>{if(i!==v)return x;const p=JSON.parse(JSON.stringify(x.patienceReading));fn(p);return {...x,patienceReading:p}});
  expectReject(()=>projectPatienceReadings(c,mutate(p=>{p.segments[0].start=p.segments[1].start})),"R9_PATIENCE_READING");
  expectReject(()=>projectPatienceReadings(c,mutate(p=>{p.segments[0].locator=p.segments[1].locator})),"R9_PATIENCE_READING");
  expectReject(()=>projectPatienceReadings(c,mutate(p=>{p.segments.pop()})),"R9_PATIENCE_READING");
  expectReject(()=>projectPatienceReadings(c,mutate(p=>{p.sourceBlob="0".repeat(40)})),"R9_PATIENCE_READING");
 }
}
function installPatienceWorkshop(cases,doc=document){
 const root=doc.getElementById("patience-workshop");if(!root)return;const q=id=>root.querySelector("#"+id);
 const empty=()=>({reviewed:false,draft:"",sent:false,attempts:{retort:false,correct:false}});const states=cases.map(empty);let n=0;
 const retortEffect="模擬紀錄加入另一項人身指控，原本事實仍未獲澄清；不預測對方反應。";
 function draw(){const c=cases[n],s=states[n];q("pw-case").value=String(n);q("pw-message").textContent=c.message;q("pw-facts").textContent=s.reviewed?c.evidence:"尚未查閱本案資料。";q("pw-review").setAttribute("aria-pressed",String(s.reviewed));q("pw-correct").disabled=!s.reviewed||s.sent;q("pw-retort").disabled=s.sent;q("pw-send").disabled=!s.draft||s.sent;q("pw-undo").disabled=!s.draft;q("pw-review").disabled=s.sent;
 q("pw-undo").textContent=s.sent?"另試一輪（保留比較）":"撤回未送出的草稿";
 for(const [key,id,reply,effect] of [["retort","pw-compare-retort",c.retaliate,retortEffect],["correct","pw-compare-correct",c.correction,c.effect]])q(id).textContent=s.attempts[key]?reply+" — "+effect:"尚未模擬送出。";
 q("pw-compare-status").textContent=s.attempts.retort&&s.attempts.correct?"同一情境的兩種回覆已可並列比較。看的是已設定的訊息內容與事實，不是預測對方反應。":s.attempts.retort||s.attempts.correct?"已保留一種回覆。另試一輪，再比較另一種；不必真的回覆任何人。":"先試一種回覆；只有模擬送出才留下比較紀錄。";
 q("pw-card").setAttribute("transform",s.sent?"translate(200 0)":s.draft?"translate(100 0)":"translate(0 0)");q("pw-stage").textContent=s.sent?"已模擬送出":s.draft?"草稿尚未送出":"收到訊息，尚未回覆";
 q("pw-draft").textContent=s.draft?c[s.draft==="correct"?"correction":"retaliate"]:"尚未草擬。";q("pw-result").textContent=s.sent?(s.draft==="correct"?c.effect:retortEffect):s.draft?"現在仍可撤回草稿、改查資料或更換回覆。":"你也可以不回覆；先查證與確保安全，不必與敵意對抗。";}
 q("pw-case").addEventListener("change",e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<states.length){n=i;draw()}});
 q("pw-review").addEventListener("click",()=>{if(!states[n].sent){states[n].reviewed=true;draw()}});
 q("pw-retort").addEventListener("click",()=>{if(!states[n].sent){states[n].draft="retort";draw()}});
 q("pw-correct").addEventListener("click",()=>{const s=states[n];if(s.reviewed&&!s.sent){s.draft="correct";draw()}});
 q("pw-send").addEventListener("click",()=>{const s=states[n];if(s.draft&&!s.sent&&(s.draft!=="correct"||s.reviewed)){s.sent=true;s.attempts[s.draft]=true;draw();q("pw-undo").focus()}});
 q("pw-undo").addEventListener("click",()=>{const s=states[n];if(!s.draft)return;const sent=s.sent;s.draft="";s.sent=false;draw();q(sent?"pw-review":"pw-retort").focus()});
 q("pw-reset").addEventListener("click",()=>{for(let i=0;i<states.length;i++)states[i]=empty();n=0;draw()});draw();
}
function buildPatienceWorkshop({historyHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&claims.some(c=>c.id==="C13-005")&&evidence.some(e=>e.id==="E81"),"S13_REAL_PATIENCE_ROUTE");
 const p=projectQualifiedClaim(patienceClaim,patienceWitnesses);
 const art='<svg viewBox="0 0 320 108" width="100%" role="img" aria-label="訊息卡從收到區移到草稿區，再移到模擬送出區"><rect x="5" y="5" width="310" height="98" rx="10" fill="#8db6aa" fill-opacity=".1" stroke="currentColor"/><g fill="none" stroke="currentColor" opacity=".5"><rect x="12" y="34" width="96" height="60" rx="6"/><rect x="112" y="34" width="96" height="60" rx="6"/><rect x="212" y="34" width="96" height="60" rx="6"/></g><g fill="currentColor" font-size="14" text-anchor="middle"><text x="60" y="25">收到</text><text x="160" y="25">草稿</text><text x="260" y="25">模擬送出</text></g><g id="pw-card"><rect x="22" y="43" width="76" height="41" rx="5" fill="#e0b95c" stroke="#68532c"/><path d="M29 51l31 17 31-17" stroke="#493a1d" stroke-width="2" fill="none"/></g></svg>';
 const simileRows=projectPatienceReadings(patienceClaim,patienceWitnesses).map(({label,body,refs})=>'<article class="story-subbox"><h4>'+esc(label)+'</h4><p>'+esc(body)+'</p><p class="small">'+refs.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.locator)+'</a>').join("；")+'</p></article>').join("");
 const staticRows=patienceCases.map(c=>'<article class="story-subbox"><h4>'+esc(c.name)+'</h4><p>'+esc(c.message)+'</p><p>'+esc(c.evidence)+'</p><p>回擊：'+esc(c.retaliate)+'（加入人身指控，原事實未澄清）</p><p>查證後回覆：'+esc(c.correction)+'</p><p>'+esc(c.effect)+'</p></article>').join("");
 const story='<section id="patience-workshop" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜不瞋與言語</div><h2>大家都說她脾氣好，為什麼一件小事就變了？</h2><div class="story-narrative"><p>'+esc(p.story)+'</p><p><strong>兩本不同之處：</strong>'+esc(p.differences)+'</p><p class="note">'+esc(p.limitations)+'</p></div><details class="story-more"><summary>五個經中譬喻與原典位置</summary>'+simileRows+'</details><h3>回信工作室：訊息不必立刻送出</h3><p>現代虛構情境，並非經中故事。先查資料，試寫回擊或查證後的回覆，觀察草稿與模擬送出的差別。模擬送出後可另試一輪，保留兩種結果並列比較；未送出的草稿不列入紀錄。也可不回覆。若面臨實際威脅或暴力，優先離開危險、求援及依法處理，不需要以身犯險來證明不瞋。</p><div class="r83-workbench js-only"><label for="pw-case">選擇訊息</label><select id="pw-case" style="display:block;width:100%;min-height:48px;font:inherit">'+patienceCases.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+'</option>').join("")+'</select><p id="pw-message" class="story-subbox"></p>'+art+'<p id="pw-stage" role="status"></p><div class="controls"><button id="pw-review" type="button" aria-pressed="false">查閱本案資料</button><button id="pw-retort" type="button">草擬回擊</button><button id="pw-correct" type="button">草擬查證後回覆</button></div><p id="pw-facts" class="story-subbox"></p><p id="pw-draft" class="story-subbox"></p><div class="controls"><button id="pw-send" type="button">模擬送出</button><button id="pw-undo" type="button">撤回未送出的草稿</button><button id="pw-reset" type="button">重置所有情境</button></div><p id="pw-result" class="result" role="status"></p><h3>同一情境的回覆比較</h3><p id="pw-compare-status" role="status"></p><div class="story-subbox"><h4>回擊紀錄</h4><p id="pw-compare-retort">尚未模擬送出。</p></div><div class="story-subbox"><h4>查證後回覆紀錄</h4><p id="pw-compare-correct">尚未模擬送出。</p></div><p class="note">所有操作只在本頁演練，不發送任何真實訊息；另試一輪保留本案比較；重置所有情境才清除全部紀錄。這不表示現實中已送出的話可以收回。</p></div><details id="pw-static" class="story-more"><summary>兩個情境的全部資料與可能回覆（不需操作）</summary>'+staticRows+'</details><p><a id="pw-source" class="button secondary" href="./history-research.html#patience-research">閱讀兩個早期傳本及版本差異</a></p></div></section>';
 const research='<section id="patience-research" class="research-sec wide"><div class="container" id="c13-005"><h2>鞞陀提與鋸喻：兩部早期經藏的共同敘事</h2><p>限定原舊命題中早期經藏已取得並可實質互證的部分；不將後期忍辱體系回投早期經文。</p><div id="e81">'+renderQualifiedClaim(patienceClaim,patienceWitnesses)+'</div><h3>譬喻對照（自撰摘要，非逐字翻譯）</h3>'+simileRows+'<p class="note">另有 SuttaCentral <a href="https://suttacentral.net/mn21">MN21 平行索引</a>指向增壹阿含50.8部分相應；本批未取得並核對該正文，不升格。也未做古寫本全文校勘或現代心理效果驗證。</p><p><a href="./history.html#patience-workshop">返回回信工作室</a></p></div></section>';
 return {story,research,script:"("+installPatienceWorkshop.toString()+")("+JSON.stringify(patienceCases)+");\n"};
}


// R9 batch 163: directly checked two early texts; related EA excerpts are not counted as a third school.
const questClaim=r9Claim("C13-003-R9-01");
const questWitnesses=[r9Evidence("E74-MN26"),r9Evidence("E74-MA204")];
// Both public story routes derive from the same admitted readings, not a second source list.
function questPassageUrl(w,start){
 if(w.textKey==="MN26"){need(/^\d+\.\d+$/.test(start),"R9_QUEST_PALI_START");return w.url+"#"+start;}
 need(w.textKey==="MA204"&&/^077[5-8][abc]\d{2}$/.test(start),"R9_QUEST_HAN_START");
 const url=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
 need(url.endsWith("_p"+start),"R9_QUEST_HAN_URL");return url;
}
function projectQuestPresentation(claim,records){
 projectQualifiedClaim(claim,records);
 need(claim.id==="C13-003-R9-01"&&records.length===2,"R9_QUEST_EDITION_COUNT");
 const m=claim.questPresentation,byId=uniqueMap(records,"quest reading");
 need(m&&m.scenes.length===6&&m.stops.length===2&&m.scenes.map(v=>v.body).join(" ")===claim.story,"R9_QUEST_PRESENTATION_SHAPE");
 const editions=["E74-MN26","E74-MA204"].map(id=>{
  const w=byId.get(id),r=w?.questReading;
  need(r&&JSON.stringify(r)===JSON.stringify(r9Evidence(id).questReading),"R9_QUEST_READING_MISMATCH "+id);
  assertSourceBlobBindings(w);
  for(const kind of ["scenes","stops"]){
   need(r[kind].length===m[kind].length,"R9_QUEST_READING_SHAPE "+id);
   r[kind].forEach((x,i)=>{need(x.key===m[kind][i].key&&nonblank(x.locator),"R9_QUEST_READING_KEY "+id);questPassageUrl(w,x.start)});
  }
  return {w,r};
 });
 const refs=(kind,i)=>editions.map(({w,r},n)=>({label:(n===0?"MN26:":"MA204 T01.")+r[kind][i].locator,url:questPassageUrl(w,r[kind][i].start)}));
 return {scenes:m.scenes.map((v,i)=>({...v,refs:refs("scenes",i)})),stops:m.stops.map((v,i)=>{const links=refs("stops",i);return {name:v.name,learn:v.learn,offer:v.offer,limit:v.limit,loc:links.map(x=>x.label).join("；"),links}})};
}
function checkQuestPresentation(){
 const expected=projectQuestPresentation(questClaim,questWitnesses),m=questClaim.questPresentation;
 need(JSON.stringify(expected)===JSON.stringify(projectQuestPresentation(questClaim,[...questWitnesses].reverse())),"R9_QUEST_WITNESS_ORDER");
 for(const change of [{scenes:[{...m.scenes[0],body:"UNADMITTED_FIXTURE"},...m.scenes.slice(1)]},{stops:[{...m.stops[0],offer:"UNADMITTED_FIXTURE"},...m.stops.slice(1)]},{stops:[{...m.stops[0],limit:"UNADMITTED_FIXTURE"},...m.stops.slice(1)]}])
  expectReject(()=>projectQuestPresentation({...questClaim,questPresentation:{...m,...change}},questWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
 for(const w of questWitnesses){
  const r=w.questReading,change=fields=>questWitnesses.map(x=>x.id===w.id?{...x,...fields}:x);
  for(const update of [{sourceBlob:"0".repeat(40)},{scenes:r.scenes.slice(1)},{scenes:[{...r.scenes[0],locator:"UNADMITTED_FIXTURE"},...r.scenes.slice(1)]},{scenes:[{...r.scenes[0],start:r.scenes[1].start},...r.scenes.slice(1)]},{stops:[{...r.stops[0],start:r.stops[1].start},...r.stops.slice(1)]},{stops:[...r.stops].reverse()},questWitnesses.find(x=>x.id!==w.id).questReading])
   expectReject(()=>projectQuestPresentation(questClaim,change({questReading:{...r,...update}})),"R9_QUEST_READING_MISMATCH");
  expectReject(()=>projectQuestPresentation(questClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
}
const questProjected=projectQuestPresentation(questClaim,questWitnesses);
const questParagraphs=questProjected.scenes,questStops=questProjected.stops;
function questLinks(refs){return refs.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.label)+'</a>').join(" · ")}


function installQuestTrail(stops,doc=document){
 const root=doc.getElementById("quest-trail");if(!root)return;const q=id=>root.querySelector("#"+id);
 let place=0,read=[false,false],stay=false;
 const has=()=>place<stops.length;
 function draw(){
  const active=has(),v=stops[place],seen=active&&read[place];
  q("qt-marker").setAttribute("transform","translate("+place*104+" 0)");
  q("qt-position").textContent=active?v.name:"林地：繼續尋求";
  q("qt-learn").disabled=!active||seen||stay;
  q("qt-stay").disabled=!active||!seen||stay;
  q("qt-go").disabled=!active||!seen||stay;
  q("qt-back").disabled=place===0&&!stay;
  q("qt-notes").textContent=active?(seen?v.learn+" "+v.offer+" "+v.limit+"（"+v.loc+"）":"先取閱本站的經文記錄，分開學習成果、邀請和原來的求道目的。"):"兩本記述他到林地繼續努力，後來自述覺悟；走完這個模型不等於證悟。";
  q("qt-reading-links").hidden=!seen;
  for(let i=0;i<2;i++){const link=q("qt-reading-"+i);if(seen){link.href=v.links[i].url;link.textContent=v.links[i].label;}else{link.removeAttribute("href");link.textContent="";}}
  for(let i=0;i<stops.length;i++){
   const record=stops[i];q("qt-record-"+i).textContent=read[i]?record.name+"："+record.learn+" "+record.offer+" "+record.limit:record.name+"：尚未取閱。";
   q("qt-record-links-"+i).hidden=!read[i];
   for(const [k,suffix] of ["pali","han"].entries()){const link=q("qt-record-"+i+"-"+suffix);if(read[i]){link.href=record.links[k].url;link.textContent=record.links[k].label;}else{link.removeAttribute("href");link.textContent="";}}
   q("qt-seal-"+i).setAttribute("opacity",read[i]?"1":".15");
  }
  q("qt-result").textContent=stay?"反事實分支（現代教學假設）：接受領眾，路線暫停；已取得的學習記錄還在，是否達到原先的解脫目的尚不能據此認定。按回退可重新決定。":active?(seen?"已取得經中成果與邀請的記錄。現在可試走反事實的留任分支，或沿原典繼續求道。":"尚未取閱此站資料；不能跳過就判斷已達目的。"):"走到兩部經所記繼續求道的路線。這只顯示文本中的兩次決定，沒有替讀者測量修行成果。";
 }
 // Move focus only when the focused control becomes disabled; preserve normal pointer and tab behavior otherwise.
 function transition(id,update,next){const control=q(id),focused=doc.activeElement===control;update();draw();if(focused&&control.disabled){const target=q(next());if(target&&!target.disabled)target.focus();}}
 const firstChoice=()=>read[place]?"qt-stay":"qt-learn";
 q("qt-learn").addEventListener("click",()=>{if(has()&&!stay&&!read[place])transition("qt-learn",()=>{read[place]=true},firstChoice)});
 q("qt-stay").addEventListener("click",()=>{if(has()&&read[place]&&!stay)transition("qt-stay",()=>{stay=true},()=>"qt-back")});
 q("qt-go").addEventListener("click",()=>{if(has()&&read[place]&&!stay)transition("qt-go",()=>{place++},()=>has()?firstChoice():"qt-back")});
 q("qt-back").addEventListener("click",()=>{if(stay||place>0)transition("qt-back",()=>{if(stay)stay=false;else place--},firstChoice)});
 q("qt-reset").addEventListener("click",()=>{place=0;read=[false,false];stay=false;draw()});draw();
}
function buildQuestTrail({historyHtml,historyResearchHtml,claims,evidence}){
 need(historyHtml.includes('id="mahayana"')&&historyResearchHtml.includes('id="mahayana-origins"')&&claims.some(c=>c.id==="C13-003")&&evidence.some(e=>e.id==="E74"),"S13_REAL_QUEST_ROUTE");
 const p=projectQualifiedClaim(questClaim,questWitnesses);
 const art='<svg viewBox="0 0 320 140" width="100%" role="img" aria-label="三個位置：第一位老師、第二位老師、林地；標記隨抉擇前進或回退，兩個取閱記錄獨立保存"><rect x="4" y="4" width="312" height="132" rx="10" fill="#8db6aa" fill-opacity=".13" stroke="currentColor"/><path d="M56 81H264" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5" opacity=".5"/>'+[0,1,2].map((i)=>{const x=56+i*104;return '<circle cx="'+x+'" cy="81" r="13" fill="#9c8858" stroke="currentColor"/><text x="'+x+'" y="119" text-anchor="middle" fill="currentColor" font-size="13">'+["第一師","第二師","林地"][i]+'</text>'}).join("")+'<g id="qt-marker"><path d="M56 52l-9 15h18z" fill="#e0b95c" stroke="#68532c"/><circle cx="56" cy="81" r="7" fill="#e0b95c" stroke="#493a1d"/></g>'+[0,1].map(i=>'<g id="qt-seal-'+i+'" opacity=".15"><rect x="'+(34+i*104)+'" y="16" width="44" height="24" rx="4" fill="#e0b95c" stroke="#68532c"/><path d="M'+(41+i*104)+' 24h30m-30 7h22" stroke="#493a1d"/></g>').join("")+'</svg>';
 const narrative=questParagraphs.map(({title,body,refs})=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small">'+questLinks(refs)+' · <a href="./history-research.html#quest-research">版本異文與限制</a></p></article>').join("");
 const staticRows=questStops.map(v=>'<article class="story-subbox"><h4>'+esc(v.name)+'</h4><p>'+esc(v.learn)+' '+esc(v.offer)+'</p><p><strong>原典路線：</strong>'+esc(v.limit)+'</p><p><strong>現代假設：</strong>若選擇留任，模型停在這裡；這不是經文的歷史結局，也不能從領眾機會判定解脫。</p><p class="small">'+questLinks(v.links)+'</p></article>').join("");
 const story='<section id="quest-trail" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜聖求與鹿喻</div><h2>老師要請你一起帶領弟子，你卻還想往前走？</h2><div class="story-narrative">'+narrative+'<p class="note">'+esc(p.limitations)+'</p></div><details class="story-more"><summary>兩本經記得不一樣的地方</summary><p>'+esc(p.differences)+'</p></details><h3>求道路線簿：學到的成果與原來的目的分開記</h3><p>下列操作只是一個現代教學模型。取出兩位老師的經文記錄；比較學到的成果與邀請，試著留在老師那裡或沿經文的路線繼續。可以回退，已讀的記錄會留下；不以領眾、進度或按鈕判定真的證悟。</p><div class="r83-workbench js-only">'+art+'<p id="qt-position" role="status"></p><div class="controls"><button id="qt-learn" type="button">取閱此站記錄</button><button id="qt-stay" type="button">試走留任分支</button><button id="qt-go" type="button">沿原典繼續求道</button></div><p id="qt-notes" class="story-subbox"></p><p id="qt-reading-links" class="small" hidden><a id="qt-reading-0"></a> · <a id="qt-reading-1"></a></p><p id="qt-result" class="result" role="status"></p><div class="controls"><button id="qt-back" type="button">回退一步</button><button id="qt-reset" type="button">重新探索</button></div><h4>已取閱的兩張記錄</h4><p class="small">前進或回退仍保留已取閱的學習成果、邀請、限制及兩本原典入口；重新探索才清除。</p><div class="story-subbox"><p id="qt-record-0"></p><p id="qt-record-links-0" class="small" hidden><a id="qt-record-0-pali"></a> · <a id="qt-record-0-han"></a></p></div><div class="story-subbox"><p id="qt-record-1"></p><p id="qt-record-links-1" class="small" hidden><a id="qt-record-1-pali"></a> · <a id="qt-record-1-han"></a></p></div></div><details id="qt-static" class="story-more"><summary>兩站與兩種路線的完整文字（不需要操作）</summary>'+staticRows+'<p>離開兩站後，經文記述求道者繼續在林地修行、後來覺悟並教導五比丘。模型沒有提供禪定修習或果位判定。</p></details><p><a id="qt-source" class="button secondary" href="./history-research.html#quest-research">兩部早期經的原典、異文及部分相應</a></p></div></section>';
 const research='<section id="quest-research" class="research-sec wide"><div class="container" id="c13-003"><h2>聖求與羅摩經：共同故事及版本差異</h2><p>原舊混合命題中只遷移本次實讀的共同早期經藏敘事；舊命題其他早期候選及後期材料不因本命題入選而取得資格。</p><div id="e74">'+renderQualifiedClaim(questClaim,questWitnesses)+'</div><details class="story-more"><summary>六幕故事各自的原典段落</summary><ul>'+questParagraphs.map(v=>'<li><strong>'+esc(v.title)+'：</strong>'+questLinks(v.refs)+'</li>').join("")+'</ul></details>'+renderBoundPrimarySupplement(questClaim,questWitnesses,"quest-ea-partial","部分相應：已讀原文，但不另算獨立部派")+'<p><a href="./history.html#quest-trail">返回求道路線簿</a> · <a href="./history.html#jhana-similes">四禪譬喻的既有對讀</a></p></div></section>';
 return {story,research,script:"("+installQuestTrail.toString()+")("+JSON.stringify(questStops)+");\n"};
}

const twoArrowsClaim=r9Claim("C00-023-R9-01");
const twoArrowsWitnesses=[r9Evidence("E00-ARROWS-SN366"),r9Evidence("E00-ARROWS-SA470")];

const twoArrowsScenes=[
  {
    "title": "走路時踢到桌腳",
    "body": "腳趾痛（第一箭：身體苦受）",
    "reaction": "一直想著怎麼又是我、對桌腳發火（假設中的額外心苦）。",
    "alternate": "先辨識身體不適，與此刻心的反應分開記；是否受傷、如何照護仍要處理。"
  },
  {
    "title": "久坐後肩頸不舒服",
    "body": "肩頸有不適（第一箭：身體苦受）",
    "reaction": "陷入怨歎，又急著靠舒服的刺激逃開（假設中的額外心苦）。",
    "alternate": "把身體不適、心的反應以及可能需要的休息或求助分開記，不宣稱不適會消失。"
  }
];

// Route and observation references share the admitted editions; each link starts at the specific reading.


// The canonical narrative and comparison readings are projected from the same admitted claim and witnesses.
// Contemporary scenes remain explicitly fictional and are not evidence.
function arrowPassageUrl(w,start){
 if(w.textKey==="SN36.6"){need(/^\d+\.\d+$/.test(start),"R9_ARROWS_PALI_START");return w.url+"#"+start;}
 need(w.textKey==="SA470"&&/^01(?:19|20)[abc]\d{2}$/.test(start),"R9_ARROWS_HAN_START");
 const url=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
 need(url.endsWith("_p"+start),"R9_ARROWS_HAN_URL");return url;
}
function projectTwoArrowsPresentation(claim,records){
 projectQualifiedClaim(claim,records);
 need(claim.id==="C00-023-R9-01"&&records.length===2,"R9_ARROWS_EDITION_COUNT");
 const m=claim.arrowsPresentation,byId=uniqueMap(records,"arrows reading");
 const ordered=["E00-ARROWS-SN366","E00-ARROWS-SA470"].map(id=>{
  const w=byId.get(id),r=w?.arrowsReading;
  need(r&&JSON.stringify(r)===JSON.stringify(r9Evidence(id).arrowsReading),"R9_ARROWS_READING_MISMATCH "+id);
  assertSourceBlobBindings(w);
  need(r.paragraphLocs.length===4&&r.paired.length===8&&r.routes.length===2&&r.observations.length===3&&r.observations.every(x=>x.length===2),"R9_ARROWS_READING_SHAPE "+id);
  for(const x of [...r.paired,...r.routes,...r.observations.flat()]){need(nonblank(x.locator),"R9_ARROWS_LOCATOR");arrowPassageUrl(w,x.start);}
  return {w,r};
 });
 const [p,h]=ordered.map(x=>x.r),ref=(label,a,b)=>[label,a.locator,a.start,b.locator,b.start];
 need(m.paragraphs.length===4&&m.paired.length===8&&m.observations.length===3&&m.routeLabels.length===2&&m.observationLabels.length===3,"R9_ARROWS_PRESENTATION_SHAPE");
 return {paragraphs:m.paragraphs.map((x,i)=>[x.title,x.body,"SN36.6:"+p.paragraphLocs[i]+"；T02."+h.paragraphLocs[i]]),
 pairedRows:m.paired.map((x,i)=>[x.title,p.paired[i].body,p.paired[i].locator,p.paired[i].start,h.paired[i].body,h.paired[i].locator,h.paired[i].start,x.limit]),
 routes:m.routeLabels.map((label,i)=>ref(label,p.routes[i],h.routes[i])),
 observationRefs:m.observationLabels.map((labels,i)=>labels.map((label,j)=>ref(label,p.observations[i][j],h.observations[i][j]))),
 observations:m.observations};
}
function checkTwoArrowsPresentation(){
 const expected=projectTwoArrowsPresentation(twoArrowsClaim,twoArrowsWitnesses);
 need(JSON.stringify(expected)===JSON.stringify(projectTwoArrowsPresentation(twoArrowsClaim,[...twoArrowsWitnesses].reverse())),"R9_ARROWS_WITNESS_ORDER");
 const m=twoArrowsClaim.arrowsPresentation;
 for(const [field,value] of [
  ["paragraphs",[{...m.paragraphs[0],body:"UNADMITTED_FIXTURE"},...m.paragraphs.slice(1)]],
  ["paired",[{...m.paired[0],limit:"UNADMITTED_FIXTURE"},...m.paired.slice(1)]],
  ["observations",[["苦受","UNADMITTED_FIXTURE"],...m.observations.slice(1)]],
  ["routeLabels",["UNADMITTED_FIXTURE",m.routeLabels[1]]]
 ])expectReject(()=>projectTwoArrowsPresentation({...twoArrowsClaim,arrowsPresentation:{...m,[field]:value}},twoArrowsWitnesses),"R9_PUBLIC_CLAIM_MISMATCH");
 for(const w of twoArrowsWitnesses){
  const r=w.arrowsReading,change=fields=>twoArrowsWitnesses.map(x=>x.id===w.id?{...x,...fields}:x);
  for(const update of [
   {sourceBlob:"0".repeat(40)},
   {paragraphLocs:["UNADMITTED_FIXTURE",...r.paragraphLocs.slice(1)]},
   {paired:[{...r.paired[0],body:"UNADMITTED_FIXTURE"},...r.paired.slice(1)]},
   {paired:[{...r.paired[0],start:r.paired[1].start},...r.paired.slice(1)]},
   {routes:[{...r.routes[0],locator:r.routes[1].locator},...r.routes.slice(1)]},
   {observations:[[r.observations[0][1],r.observations[0][0]],...r.observations.slice(1)]},
   {paired:r.paired.slice(1)},
   twoArrowsWitnesses.find(x=>x.id!==w.id).arrowsReading
  ])expectReject(()=>projectTwoArrowsPresentation(twoArrowsClaim,change({arrowsReading:{...r,...update}})),"R9_ARROWS_READING_MISMATCH");
  expectReject(()=>projectTwoArrowsPresentation(twoArrowsClaim,change({scopeStatus:"PENDING"})),"R9_WITNESS_PUBLIC_USE");
 }
}
const twoArrowsProjected=projectTwoArrowsPresentation(twoArrowsClaim,twoArrowsWitnesses);
const {paragraphs:twoArrowsParagraphs,observations:twoArrowsObservations,routes:twoArrowsRoutes,observationRefs:twoArrowsObservationRefs}=twoArrowsProjected;
function arrowSourceLinks([label,pLoc,pId,hLoc,hId]){
 const [p,h]=twoArrowsWitnesses;
 return esc(label)+'：<a href="'+esc(arrowPassageUrl(p,pId))+'">SN 36.6:'+esc(pLoc)+'</a> · <a href="'+esc(arrowPassageUrl(h,hId))+'">SA 470 T02.'+esc(hLoc)+'</a>';
}
function arrowObservationLinks(i){return '<br>'+twoArrowsObservationRefs[i].map(arrowSourceLinks).join("<br>")}
function installTwoArrows(scenes,observations,doc=document){
 const root=doc.getElementById("two-arrows");if(!root)return;const q=id=>root.querySelector("#"+id);
 let current=0;let states=scenes.map(()=>({track:0,seen:[false,false,false],care:false,compared:[false,false]}));
 function draw(){
  const scene=scenes[current],state=states[current];
  q("ta-body").textContent=scene.body;
  q("ta-first").setAttribute("opacity","1");
  q("ta-second").setAttribute("opacity",state.track===1?"1":"0");
  q("ta-notes").textContent=state.track===1?scene.reaction:state.track===2?scene.alternate:"先保留身體感受，再比較兩種經文描述。";
  q("ta-double").setAttribute("aria-pressed",String(state.track===1));
  q("ta-single").setAttribute("aria-pressed",String(state.track===2));
  q("ta-care").setAttribute("aria-pressed",String(state.care));
  q("ta-care-log").textContent=state.care?"照護安排已記入本情境；沒有測量實際疼痛，也沒有把第一箭移除。":"尚未記入照護安排；選擇單箭或雙箭比較不會替你安排照護。";
  q("ta-result").textContent=state.track===1?"經文雙箭路線：身苦與增加的心苦並列。這只是虛構情境，不是說有情緒就錯了。":state.track===2?"經文單箭路線：圖上只移去額外心苦標記，第一箭仍在。這不是實際疼痛測量，也不保證心苦可以立即停止。":"目前回到初始圖示；第一箭仍在。下方保留本情境已比較的路線。";
  q("ta-route-double").hidden=state.track!==1;
  q("ta-route-single").hidden=state.track!==2;
  q("ta-compare-double").textContent=state.compared[0]?scene.reaction:"尚未重播雙箭描述。";
  q("ta-compare-single").textContent=state.compared[1]?scene.alternate:"尚未比較單箭描述。";
  for(let i=0;i<observations.length;i++){
   q("ta-observe-"+i).setAttribute("aria-expanded",String(state.seen[i]));
   q("ta-observation-"+i).hidden=!state.seen[i];
   q("ta-token-"+i).setAttribute("opacity",state.seen[i]?"1":".2");
  }
 }
 q("ta-scene").addEventListener("change",e=>{current=Number(e.target.value);draw()});
 q("ta-double").addEventListener("click",()=>{states[current].track=1;states[current].compared[0]=true;draw()});
 q("ta-single").addEventListener("click",()=>{states[current].track=2;states[current].compared[1]=true;draw()});
 q("ta-back").addEventListener("click",()=>{states[current].track=0;draw()});
 q("ta-care").addEventListener("click",()=>{states[current].care=!states[current].care;draw()});
 for(let i=0;i<observations.length;i++)q("ta-observe-"+i).addEventListener("click",()=>{states[current].seen[i]=!states[current].seen[i];draw()});
 q("ta-reset").addEventListener("click",()=>{states=scenes.map(()=>({track:0,seen:[false,false,false],care:false,compared:[false,false]}));current=0;q("ta-scene").value="0";draw()});draw();
}
function buildTwoArrowsSection(){
 const p=projectQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses);
 const narrative=twoArrowsParagraphs.map(([title,body,loc])=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small"><a href="./history-research.html#two-arrows-research">'+esc(loc)+'</a></p></article>').join("");
 const pairedRows=twoArrowsProjected.pairedRows;
 const paired=pairedRows.map(([title,pali,pLoc,pId,han,hLoc,hId,limit])=>'<article class="story-subbox"><h4>'+esc(title)+'</h4><p><strong>巴利本：</strong>'+esc(pali)+' <a href="'+esc(arrowPassageUrl(twoArrowsWitnesses[0],pId))+'">SN 36.6:'+esc(pLoc)+'</a></p><p><strong>漢譯本：</strong>'+esc(han)+' <a href="'+esc(arrowPassageUrl(twoArrowsWitnesses[1],hId))+'">SA 470 T02.'+esc(hLoc)+'</a></p><p class="small">對讀界線：'+esc(limit)+'</p></article>').join("");
 const art='<svg viewBox="0 0 320 132" width="100%" role="img" aria-label="兩張獨立標記，左邊為身體苦受，右邊為額外心苦。第一張固定保留，第二張依比較路線顯示。"><rect x="3" y="3" width="314" height="126" rx="10" fill="#88aa9e" fill-opacity=".12" stroke="currentColor"/><rect x="18" y="15" width="132" height="72" rx="10" fill="#9c8858" fill-opacity=".12" stroke="currentColor"/><rect x="170" y="15" width="132" height="72" rx="10" fill="#9c8858" fill-opacity=".12" stroke="currentColor"/><g id="ta-first"><circle cx="84" cy="50" r="20" fill="#d8aa62" stroke="currentColor"/><path d="M73 50h22m-8-8 8 8-8 8" fill="none" stroke="#493a1d" stroke-width="3"/></g><g id="ta-second" opacity="0"><circle cx="236" cy="50" r="20" fill="#d98b80" stroke="currentColor"/><path d="M225 50h22m-8-8 8 8-8 8" fill="none" stroke="#572c29" stroke-width="3"/></g><text x="84" y="105" font-size="13" text-anchor="middle" fill="currentColor">身體苦受</text><text x="236" y="105" font-size="13" text-anchor="middle" fill="currentColor">增加的心苦</text>'+[0,1,2].map(i=>'<circle id="ta-token-'+i+'" cx="'+(143+i*17)+'" cy="119" r="5" fill="#d8aa62" stroke="currentColor" opacity=".2"/>').join("")+'</svg>';
 const rows=twoArrowsObservations.map(([name,body],i)=>'<div class="story-subbox"><button id="ta-observe-'+i+'" type="button" aria-expanded="false" aria-controls="ta-observation-'+i+'">翻開：'+esc(name)+'</button><p id="ta-observation-'+i+'" hidden>'+esc(body)+arrowObservationLinks(i)+'</p></div>').join("");
 const statics=twoArrowsScenes.map(s=>'<article class="story-subbox"><h4>'+esc(s.title)+'</h4><p>'+esc(s.body)+'</p><p><strong>雙箭假設：</strong>'+esc(s.reaction)+'</p><p><strong>單箭比較：</strong>'+esc(s.alternate)+'</p></article>').join("");
 const story='<section id="two-arrows" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜兩箭譬喻</div><h2>踢到桌腳，為什麼經文說中了兩箭？</h2><div class="story-narrative">'+narrative+'<p class="note">'+esc(p.limitations)+'</p></div><details id="ta-paired" class="story-more"><summary>八組原典對讀與版本差異</summary><p>'+esc(p.differences)+'</p><p class="small">下列為指定正文的自撰白話；各本個別細節不冒稱共同原句。</p>'+paired+'</details><h3>兩箭比較桌：保留第一張，分開第二張</h3><p>這是現代虛構的觀察模型。先選一個情境，再重播經文的兩種描述。第一箭不會因選擇消失；可任意比較、回退、翻開三種受的資料卡。已重播的兩種描述可並列查看，兩個情境各自保留比較紀錄。不是要求你忍痛、隱藏情緒或在現實中重現疼痛。</p><div class="r83-workbench js-only"><label for="ta-scene">選擇比較情境</label><select id="ta-scene">'+twoArrowsScenes.map((s,i)=>'<option value="'+i+'">'+esc(s.title)+'</option>').join("")+'</select>'+art+'<p id="ta-body" class="story-subbox"></p><div class="controls"><button id="ta-double" type="button" aria-pressed="false">重播雙箭描述</button><button id="ta-single" type="button" aria-pressed="false">比較單箭描述</button><button id="ta-back" type="button">收起目前圖示（保留比較）</button></div><p id="ta-notes"></p><p id="ta-result" role="status" class="result"></p><p id="ta-route-double" class="small" hidden>'+arrowSourceLinks(twoArrowsRoutes[0])+'</p><p id="ta-route-single" class="small" hidden>'+arrowSourceLinks(twoArrowsRoutes[1])+'</p><div id="ta-comparison" class="story-subbox"><h4>把兩種描述放在一起看</h4><p>只保留你已重播的假設路線；收起目前圖示或切換情境不會清除，重置才會清除。這不是疼痛紀錄或修行評分。</p><div class="story-subgrid"><div class="story-subbox"><h4>雙箭｜身苦與增加的心苦</h4><p id="ta-compare-double">尚未重播雙箭描述。</p></div><div class="story-subbox"><h4>單箭｜仍保留身苦</h4><p id="ta-compare-single">尚未比較單箭描述。</p></div></div><p class="small">選回任一路線，可查看該段的兩部經定位；照護仍是下方的獨立安排。</p></div><div class="story-subbox"><h4>照護安排｜另一件事</h4><p>現代虛構紀錄：無論採用哪條比較路線，都可以另行記下休息或必要的求助與評估安排。</p><button id="ta-care" type="button" aria-pressed="false">切換照護安排紀錄</button><p id="ta-care-log" role="status"></p></div><h4>翻閱三種受的經文記錄</h4>'+rows+'<button id="ta-reset" type="button">重置兩個情境</button></div><details id="ta-static" class="story-more"><summary>兩個情境與三種受的完整文字（不需要操作）</summary>'+statics+'<p id="ta-static-routes" class="small">'+twoArrowsRoutes.map(arrowSourceLinks).join("<br>")+'</p><ul>'+twoArrowsObservations.map(([name,body],i)=>'<li><strong>'+esc(name)+'：</strong>'+esc(body)+arrowObservationLinks(i)+'</li>').join("")+'</ul></details><p id="ta-care-static" class="note">不操作也能理解：安排照護是現代情境中的獨立事件，不是經中第二箭的開關。單箭比較不表示不必就醫，安排照護亦不代表疼痛已消失。</p><p><a id="ta-source" class="button secondary" href="./history-research.html#two-arrows-research">兩部經的原典、異文及證據限制</a></p></div></section>';
 const research='<section id="two-arrows-research" class="research-sec wide"><div class="container"><h2>箭經與雜阿含470：身受、心受及三種受</h2><p>新收共同早期經藏內容，並非把舊底稿整章升格。直接實讀兩傳本全文，分別保留正文與偈頌的異同。</p>'+renderQualifiedClaim(twoArrowsClaim,twoArrowsWitnesses)+'<h3>逐段比對</h3>'+narrative.replaceAll('href="./history-research.html#two-arrows-research"','href="#c00-023-r9-01"')+'<div id="ta-research-paired"><h3>八組指定正文對讀</h3><p class="small">巴利固定電子正文與 CBETA XML 第470經；以下為自撰白話，保留措辭與語法差異。</p>'+paired+'</div><p class="small">平行文獻索引：<a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/sn36.6.html">SuttaCentral 2016 SN36.6 條目</a>、<a href="https://dhammarain.github.io/canon/sutta/Sn-vs-Sa-dhammarain.htm">相應部／雜阿含對照表</a>均列SA470；索引不是原典或第三見證。未找到確定的其他獨立早期平行本，不能聲稱各部派全有。</p><p><a href="./history.html#two-arrows">返回兩箭比較桌</a> · <a href="./merit.html#myths">區分病痛、意向與因果主張</a></p></div></section>';
 return {story,research,script:"("+installTwoArrows.toString()+")("+JSON.stringify(twoArrowsScenes)+","+JSON.stringify(twoArrowsObservations)+");\n"};
}

function installReadingSettings(doc=document){
 const d=doc.documentElement,theme=doc.getElementById("r9-theme"),fonts=[...doc.querySelectorAll("[data-r9-font]")],status=doc.getElementById("r9-theme-status");
 const storageKey="naked-dhamma:reading-settings:v1";let saved={},currentFont="20";
 try{if(/^https?:$/.test(doc.location.protocol))saved=JSON.parse(doc.defaultView.sessionStorage.getItem(storageKey)||"{}")||{}}catch{}
 const setTheme=value=>{d.dataset.theme=value;if(theme)theme.setAttribute("aria-pressed",String(value==="light"));if(status)status.textContent="目前："+(value==="light"?"淺色":"深色")+"主題"};
 const setFont=value=>{if(!["20","24","28"].includes(value))return;currentFont=value;d.style.setProperty("--base",value+"px");d.dataset.fontScale=Number(value)>=22?"large":"normal";for(const b of fonts)b.setAttribute("aria-pressed",String(b.dataset.r9Font===value))};
 const save=()=>{try{if(/^https?:$/.test(doc.location.protocol))doc.defaultView.sessionStorage.setItem(storageKey,JSON.stringify({theme:d.dataset.theme,font:currentFont}))}catch{}};
 setTheme(saved.theme==="light"||saved.theme==="dark"?saved.theme:(d.dataset.theme==="light"?"light":"dark"));setFont(["20","24","28"].includes(saved.font)?saved.font:"20");
 if(theme)theme.addEventListener("click",()=>{setTheme(d.dataset.theme==="dark"?"light":"dark");save()});
 for(const b of fonts)b.addEventListener("click",()=>{setFont(b.dataset.r9Font);save()});
}

const eightThoughtsClaim=r9Claim("C06-002-R9-01");
const eightThoughtsWitnesses=[r9Evidence("E06-THOUGHTS-AN830"),r9Evidence("E06-THOUGHTS-MA74")];
// Admit the historical narrative, explanations, and similes; modern conditions remain fictional.
const eightThoughtsModern=[
  [
    "一件普通外套",
    "一件精緻外套",
    "普通外套破損，無法遮護",
    "精緻外套破損，無法遮護",
    "遮護身體"
  ],
  [
    "一份樸素餐點",
    "一份精緻餐點",
    "樸素餐點已不宜食用",
    "精緻餐點已不宜食用",
    "安全且足量的食物"
  ],
  [
    "一處簡單的遮蔽空間",
    "一間華美的房間",
    "簡單空間漏雨，無法遮蔽",
    "華美房間漏雨，無法遮蔽",
    "安全、乾燥的休息空間"
  ],
  [
    "一張簡單睡墊",
    "一張華美床墊",
    "簡單睡墊已濕透",
    "華美床墊已濕透",
    "乾燥可用的休息用品"
  ]
];
function projectEightThoughtsReadings(claim,records){
 publicWitnessRecords(claim,records);
 const registered=r9Claim(claim.id);
 const groups={narrative:["seven","supplies","explanation","verse"],rows:["few","content","seclusion","effort","mindfulness","concentration","wisdom","nonproliferation"],supplies:["clothing","food","lodging","seat"]};
 const meta={narrative:registered.eightThoughtsNarrative,rows:registered.eightThoughtsRows,supplies:registered.eightThoughtsSupplies};
 for(const [key,keys] of Object.entries(groups))need(meta[key]?.length===keys.length&&meta[key].every((x,i)=>x.key===keys[i]&&(key==="narrative"?[x.title,x.body]:key==="supplies"?[x.label,x.simple,x.rich]:[x.label]).every(nonblank)),"R9_THOUGHTS_CLAIM_SEGMENTS "+key);
 const editions=["E06-THOUGHTS-AN830","E06-THOUGHTS-MA74"].map((id,v)=>{
  const w=records.find(x=>x.id===id),p=w?.eightThoughtsReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).eightThoughtsReading),"R9_THOUGHTS_READING "+id);
  assertPairedSourceBlob(w,p);
  for(const [key,keys] of Object.entries(groups))need(p[key]?.length===keys.length&&p[key].every((x,i)=>x.key===keys[i]&&nonblank(x.locator)&&(key==="narrative"||nonblank(x.summary))),"R9_THOUGHTS_WITNESS_SEGMENTS "+id+" "+key);
  need(p.reveal?.key==="eighth"&&nonblank(p.reveal.locator)&&p.variants?.length===(v===0?2:3)&&p.variants.every(x=>nonblank(x.locator)),"R9_THOUGHTS_VARIANTS "+id);
  const url=start=>{if(v===0){need(/^\d+\.\d+$/.test(start),"R9_THOUGHTS_PALI_START");return w.url+"#"+start}
   need(/^054[012][abc]\d{2}$/.test(start),"R9_THOUGHTS_HAN_START");const result=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);need(result.endsWith("_p"+start),"R9_THOUGHTS_HAN_URL");return result};
  const read=seg=>({...seg,url:url(seg.start)});
  return {narrative:p.narrative.map(read),rows:p.rows.map(read),supplies:p.supplies.map(read),reveal:read(p.reveal),variants:p.variants.map(read)};
 });
 const [p,h]=editions;
 const pair=(key,i)=>[p[key][i],h[key][i]];
 return {narrative:meta.narrative.map((x,i)=>({...x,refs:pair("narrative",i)})),rows:meta.rows.map((x,i)=>({label:x.label,pali:p.rows[i].summary,han:h.rows[i].summary,refs:pair("rows",i)})),supplies:meta.supplies.map((x,i)=>({label:x.label,simple:x.simple,rich:x.rich,pali:p.supplies[i].summary,han:h.supplies[i].summary,refs:pair("supplies",i),modern:eightThoughtsModern[i]})),reveal:[p.reveal,h.reveal],variants:[p.variants,h.variants],revealText:registered.eightThoughtsReveal,conclusion:registered.eightThoughtsSupplyConclusion,versionNote:registered.eightThoughtsVersionNote};
}
function checkEightThoughtsReadings(){
 const c=eightThoughtsClaim,w=eightThoughtsWitnesses,good=projectEightThoughtsReadings(c,w);
 need(JSON.stringify(good)===JSON.stringify(projectEightThoughtsReadings(c,[...w].reverse())),"R9_THOUGHTS_WITNESS_ORDER");
 const mutate=(v,fn)=>w.map((x,i)=>{if(i!==v)return x;const p=JSON.parse(JSON.stringify(x.eightThoughtsReading));fn(p);return {...x,eightThoughtsReading:p}});
 for(const v of [0,1]){
  for(const key of ["narrative","rows","supplies"])expectReject(()=>projectEightThoughtsReadings(c,mutate(v,p=>{p[key][0].start=p[key][1].start})),"R9_THOUGHTS_READING");
  expectReject(()=>projectEightThoughtsReadings(c,mutate(v,p=>{p.supplies[0].summary="未准入的資具敘述"})),"R9_THOUGHTS_READING");
  expectReject(()=>projectEightThoughtsReadings(c,mutate(v,p=>{p.sourceBlob="0".repeat(40)})),"R9_THOUGHTS_READING");
  expectReject(()=>projectEightThoughtsReadings(c,mutate(v,p=>{p.reveal.locator="錯配第八念"})),"R9_THOUGHTS_READING");
 }
 for(const key of ["eightThoughtsNarrative","eightThoughtsRows","eightThoughtsSupplies","eightThoughtsVersionNote","eightThoughtsReveal","eightThoughtsSupplyConclusion"])expectReject(()=>projectEightThoughtsReadings({...c,[key]:undefined},w),"R9_PUBLIC_CLAIM_MISMATCH");
}
function installEightThoughts(supplies,conclusion,doc=document){
 const root=doc.getElementById("eight-thoughts");if(!root)return;const q=id=>root.querySelector("#"+id);
 let finalThought=false,index=0,version=0,states=supplies.map(()=>0),conditions=supplies.map(()=>0),packed=supplies.map(()=>0);
 const usable=(i,choice)=>choice>0&&conditions[i]!==choice;
 function draw(){
  q("et-eighth").hidden=!finalThought;q("et-reveal").setAttribute("aria-expanded",String(finalThought));q("et-reveal").textContent=finalThought?"收起第八念":"看看佛陀補充的第八念";
  for(let i=0;i<8;i++)q("et-dot-"+i).setAttribute("opacity",i===7&&!finalThought?".2":"1");
  const c=supplies[index],v=states[index];q("et-title").textContent=c.label+"｜"+(version===0?"巴利傳本":"漢譯傳本");
  q("et-token").setAttribute("transform","translate("+(v===1?0:v===2?192:96)+" 0)");
  q("et-token-label").textContent=v===1?"簡單":v===2?"華美":"尚未比較";
  q("et-simple").setAttribute("aria-pressed",String(v===1));q("et-rich").setAttribute("aria-pressed",String(v===2));
  q("et-caption").textContent=v===1?c.simple:v===2?c.rich+"；"+(version===0?c.pali:c.han):"選擇要比較的經文物件，圖中標記會移動。";
  q("et-result").textContent=v?conclusion:"尚未放入比較物件。";
  for(const [i,id] of ["et-active-pali","et-active-han"].entries()){
   const link=q(id);link.setAttribute("href",c.refs[i].url);link.textContent=c.refs[i].locator;
  }
  const m=c.modern,cond=conditions[index],held=packed[index];
  q("et-condition").value=String(cond);
  q("et-need").textContent="本情境需要："+m[4]+"。";
  q("et-modern-simple").textContent=m[0]+"｜"+(cond===1?m[2]:"假設可正常使用");
  q("et-modern-rich").textContent=m[1]+"｜"+(cond===2?m[3]:"假設可正常使用");
  q("et-packed").setAttribute("opacity",held?"1":".15");
  q("et-pack").disabled=v===0||held!==0;
  q("et-unpack").disabled=held===0;
  q("et-pack-log").textContent=held?"已備妥："+m[held-1]+"。只代表此虛構用品符合所設條件，不代表修行程度。"+(v!==held?(v?"目前預覽的是另一件用品；":"目前沒有預覽用品；")+"行囊仍保留原件，若要換件請先取出。":""):v===0?"尚未挑選用品。":usable(index,v)?"所選用品符合此情境的基本需要；仍須實際備妥。":"所選用品不符合目前需要，不能因價格高低或知足之名而忽略。";
 }
 q("et-reveal").addEventListener("click",()=>{finalThought=!finalThought;draw()});
 q("et-case").addEventListener("change",e=>{index=Number(e.target.value);draw()});
 q("et-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 q("et-simple").addEventListener("click",()=>{states[index]=1;draw()});q("et-rich").addEventListener("click",()=>{states[index]=2;draw()});q("et-back").addEventListener("click",()=>{states[index]=0;draw()});
 q("et-condition").addEventListener("change",e=>{conditions[index]=Number(e.target.value);if(packed[index]&&!usable(index,packed[index]))packed[index]=0;draw()});
 q("et-pack").addEventListener("click",()=>{const v=states[index];if(packed[index])return;if(!usable(index,v)){draw();q("et-pack-log").textContent="尚未備妥：所選用品不適用，請更換或修復，不必勉強使用。";return}packed[index]=v;draw()});
 q("et-unpack").addEventListener("click",()=>{packed[index]=0;draw()});
 q("et-reset").addEventListener("click",()=>{finalThought=false;index=0;version=0;states=supplies.map(()=>0);conditions=supplies.map(()=>0);packed=supplies.map(()=>0);q("et-case").value="0";q("et-version").value="0";draw()});draw();
}
function buildEightThoughts(){
 const c=projectQualifiedClaim(eightThoughtsClaim,eightThoughtsWitnesses);
 const reading=projectEightThoughtsReadings(eightThoughtsClaim,eightThoughtsWitnesses);
 const pairedLinks=refs=>refs.map(r=>'<a href="'+esc(r.url)+'">'+esc(r.locator)+'</a>').join("；");
 const narrative=reading.narrative.map(({title,body,refs})=>'<article class="story-subbox"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><p class="small">'+pairedLinks(refs)+'</p></article>').join("");
 const rows=reading.rows.map(({label,pali,han,refs})=>'<article class="story-subbox"><h4>'+esc(label)+'</h4><p><strong>巴利：</strong>'+esc(pali)+'</p><p><strong>中阿含：</strong>'+esc(han)+'</p><p class="small">'+pairedLinks(refs)+'</p></article>').join("");
 const supplyText=reading.supplies.map(x=>'<article class="story-subbox"><h4>'+esc(x.label)+'</h4><p>'+esc(x.simple)+' ↔ '+esc(x.rich)+'</p><p>巴利：'+esc(x.pali)+'。漢譯：'+esc(x.han)+'。</p><p class="small">'+pairedLinks(x.refs)+'</p></article>').join("");
 const versionDetail='<div id="et-version-detail" class="story-subbox"><h3>兩本各自保留的段落</h3><p>'+esc(reading.versionNote)+'</p><p class="small">'+reading.variants.map(list=>list.map(r=>'<a href="'+esc(r.url)+'">'+esc(r.locator)+'</a>').join("、")).join("；")+'。</p></div>';
 const modernStatic='<div id="et-modern-static" class="story-subbox"><h3>現代生活反例（非古經原句）</h3><p>以下四項是另外設定的現代假設。兩種用品若都適用，可使用其中任一；如果選定用品不堪使用，就須修復、更換或另覓適用物品。用品是否適用不是修行程度。比較另一件物品不等於已換掉行囊中的用品；須取出原件後才能備妥替代品，原件不適用時也須重新備妥。</p><ul>'+reading.supplies.map(x=>'<li><strong>'+esc(x.label)+'：</strong>'+esc(x.modern[2])+'；'+esc(x.modern[3])+'。需要的是'+esc(x.modern[4])+'。</li>').join("")+'</ul></div>';
 const art='<svg viewBox="0 0 320 145" width="100%" role="img" aria-label="左邊簡單資具與右邊華美資具，標記依讀者選擇移動。沒有分數。"><rect x="3" y="3" width="314" height="139" rx="10" fill="#8db6aa" fill-opacity=".12" stroke="currentColor"/><path d="M22 83h276" stroke="currentColor" stroke-dasharray="5 4" opacity=".5"/><rect x="13" y="16" width="101" height="51" rx="7" fill="#9c8858" fill-opacity=".18" stroke="currentColor"/><rect x="206" y="16" width="101" height="51" rx="7" fill="#d8aa62" fill-opacity=".35" stroke="currentColor"/><path d="M28 50h70m-63-10h55" stroke="currentColor" stroke-width="3"/><path d="M220 50h73m-68-12h63m-52-12h40" stroke="currentColor" stroke-width="3"/><text x="64" y="123" fill="currentColor" text-anchor="middle" font-size="12">簡單資具</text><text x="256" y="123" fill="currentColor" text-anchor="middle" font-size="12">華美資具</text><g id="et-token"><circle cx="64" cy="83" r="11" fill="#d8aa62" stroke="currentColor"/><path d="M60 83l3 3 6-8" fill="none" stroke="#493a1d" stroke-width="2"/></g></svg>';
 const dots='<svg viewBox="0 0 320 58" width="100%" role="img" aria-label="原本七念與後補的第八念">'+reading.rows.map((_,i)=>'<g id="et-dot-'+i+'" opacity="'+(i===7?".2":"1")+'"><circle cx="'+(20+i*40)+'" cy="23" r="14" fill="#d8aa62" stroke="currentColor"/><text x="'+(20+i*40)+'" y="27" text-anchor="middle" fill="#493a1d" font-size="13">'+(i+1)+'</text></g>').join("")+'</svg>';
 const story='<section id="eight-thoughts" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜第06站・大人八念</div><h2>七個念頭，老師補上第八個方向</h2><p class="note">這是另一組已核讀的早期平行經；原站AN8.53等特定方向清單仍待其他傳承確認，兩者不混算。</p><div class="story-narrative">'+narrative+'<p class="note">'+esc(c.limitations)+'</p></div><h3>把七念補成八念，然後看行囊</h3><div class="r83-workbench js-only">'+dots+'<button id="et-reveal" type="button" aria-expanded="false" aria-controls="et-eighth">看看佛陀補充的第八念</button><p id="et-eighth" hidden>'+esc(reading.revealText)+'<span class="small"> 原典：'+pairedLinks(reading.reveal)+'</span></p><h4>比較同一類用品</h4><p>此為經文譬喻的現代視覺模型；比較兩種用品不代表你修得禪定。切換項目會保留各項比較位置。</p><label for="et-case">用品類別</label><select id="et-case">'+reading.supplies.map((x,i)=>'<option value="'+i+'">'+esc(x.label)+'</option>').join("")+'</select><label for="et-version">參照傳本</label><select id="et-version"><option value="0">巴利 AN8.30</option><option value="1">中阿含74</option></select><h4 id="et-title"></h4>'+art+'<p id="et-token-label" class="small"></p><div class="controls"><button id="et-simple" type="button" aria-pressed="false">放入簡單用品</button><button id="et-rich" type="button" aria-pressed="false">換成華美用品</button><button id="et-back" type="button">取回比較物件</button></div><p id="et-caption" class="story-subbox"></p><p id="et-result" class="result" role="status"></p><p id="et-active-sources" class="small">本類資具原典：<a id="et-active-pali"></a>；<a id="et-active-han"></a></p><div class="story-subbox"><h4>現代行囊：實際需要，不是價格標籤</h4><p>下列用品與狀況都是現代虛構示範，不是上述古經事件。先選左或右，再檢查假設條件，備妥可用的用品。比較或取回預覽物件不會取出已備妥用品；若要換件，先取出行囊內的原件。若原件變得不適用，則須重新備妥。</p><p id="et-need"></p><label for="et-condition">目前用品狀況</label><select id="et-condition"><option value="0">兩種都可用</option><option value="1">簡單款不堪使用</option><option value="2">華美款不堪使用</option></select><p id="et-modern-simple"></p><p id="et-modern-rich"></p><svg viewBox="0 0 320 72" width="100%" role="img" aria-label="行囊及備妥用品示意"><path d="M110 20h100v44H110z" fill="currentColor" fill-opacity=".06" stroke="currentColor"/><path d="M142 20v-8h36v8" fill="none" stroke="currentColor" stroke-width="2"/><g id="et-packed" opacity=".15"><rect x="137" y="30" width="46" height="24" rx="4" fill="#d8aa62" stroke="currentColor"/><path d="M149 42l7 6 12-13" fill="none" stroke="#493a1d" stroke-width="3"/></g></svg><div class="controls"><button id="et-pack" type="button" disabled>備妥選定用品</button><button id="et-unpack" type="button" disabled>取出已備妥用品</button></div><p id="et-pack-log" class="story-subbox" role="status"></p></div><button id="et-reset" type="button">重置工作台</button></div><details id="et-static" class="story-more"><summary>完整八念、四類譬喻與巴漢差異（不需要操作）</summary>'+rows+supplyText+modernStatic+'</details><p><a id="et-source" class="button secondary" href="./history-research.html#eight-thoughts-research">兩個早期傳承原典及異文</a></p></div></section>';
 const research='<section id="eight-thoughts-research" class="research-sec wide"><div class="container"><h2>AN8.30 與中阿含74：大人八念</h2><p>新命題與舊C06-001不同。原AN8.53／AN7.83等仍保留待查；不能把八念當作它們的逐項平行。</p>'+renderQualifiedClaim(eightThoughtsClaim,eightThoughtsWitnesses)+'<div id="et-paired"><h3>八項逐段對讀</h3>'+rows+'<h3>四種共同資具譬喻</h3>'+supplyText+'</div>'+versionDetail+''+["et-ea-pending","et-t46-pending"].map((id,i)=>{const n=projectResearchOnlyNote(eightThoughtsClaim,eightThoughtsWitnesses,i);return '<article id="'+id+'" class="story-subbox" data-scope="PENDING"><h3>'+esc(n.title)+'</h3><p><a href="'+esc(n.url)+'">'+esc(n.locator)+'</a>；'+esc(n.version)+'</p><p>'+esc(n.support)+'</p>'+(n.publicBoundary?'<p>'+esc(n.publicBoundary)+'</p>':'')+'</article>'}).join("")+'<p>其他語系的獨立早期平行本尚未確認。<a href="./history.html#eight-thoughts">返回行囊工作台</a> · <a href="./history.html#jhana-similes">既有四禪譬喻</a></p></div></section>';
 return {story,research,script:"("+installEightThoughts.toString()+")("+JSON.stringify(reading.supplies)+","+JSON.stringify(reading.conclusion)+");\n"};
}


const leaksClaim=r9Claim("C00-024-R9-01");
const leaksWitnesses=[r9Evidence("E00-LEAKS-MN2"),r9Evidence("E00-LEAKS-MA10")];
const leaksCases=[
  {
    "case": "同事未回訊息，你反覆猜測自己是否被所有人討厭。",
    "move": "把臆測與已知事實分開，先查明當下困擾、原因及可處理之處。",
    "effect": "卡片移到可查證的問題；沒有判定對方心意。"
  },
  {
    "case": "一直滑購物推薦，越看越想買原本不需要的東西。",
    "move": "暫停推薦頁，辨識眼見與後續貪著是不同過程。",
    "effect": "接觸來源暫停；不代表欲望已消失。"
  },
  {
    "case": "出門忘了帶必要的藥，卻有人說吃藥代表修行不夠。",
    "move": "按醫療專業指示使用必要藥物，妥善照顧身體。",
    "effect": "用品送到所需之處；不把治療與修行程度綁定。"
  },
  {
    "case": "安全的公車站因車班延誤，要多等五分鐘。",
    "move": "在安全、可承受的情況下耐心等待，仍可選其他交通方式。",
    "effect": "暫時不便與危險分開；可離開，無須以忍耐換取分數。"
  },
  {
    "case": "路上有警示封鎖的崩塌邊坡，捷徑看似較快。",
    "move": "停止前進，改走安全且開放的道路。",
    "effect": "危險路線被繞開；不以忍耐或禪定取代安全措施。"
  },
  {
    "case": "生氣時寫了一封刻意羞辱對方的訊息，還沒送出。",
    "move": "先停止發送，刪去傷害性的語句，必要時稍後再處理。",
    "effect": "攻擊訊息未送出；仍可陳述事實、設定界線或求助。"
  },
  {
    "case": "你想了解經典所說的修習方向，而不想只背七個名稱。",
    "move": "展開七覺支的經文順序，逐項查讀；不把點擊視為修行完成。",
    "effect": "閱讀順序與原典定位顯示；未測量禪定或解脫。"
  }
];
function projectLeaksReadings(claim,records){
 publicWitnessRecords(claim,records);
 const admitted=r9Claim(claim.id),meta=admitted.leaksMethods,keys=["see","guard","use","endure","avoid","remove","develop"];
 need(JSON.stringify(claim.leaksMethods)===JSON.stringify(meta)&&meta.length===keys.length&&meta.every((x,i)=>x.key===keys[i]&&[x.label,x.body,x.diff].every(nonblank)),"R9_LEAKS_METHODS");
 const editions=["E00-LEAKS-MN2","E00-LEAKS-MA10"].map((id,v)=>{
  const w=records.find(x=>x.id===id),p=w?.leaksReading;
  need(p&&JSON.stringify(p)===JSON.stringify(r9Evidence(id).leaksReading),"R9_LEAKS_READING "+id);
  assertPairedSourceBlob(w,p);
  need(p.segments.length===keys.length&&p.segments.every((x,i)=>x.key===keys[i]&&nonblank(x.locator))&&p.factors.length===7&&p.factors.every(x=>nonblank(x.label)),"R9_LEAKS_SEGMENTS "+id);
  const url=start=>{
   if(v===0){need(/^\d+\.\d+$/.test(start),"R9_LEAKS_PALI_START");return w.url+"#"+start}
   need(/^043[12][abc]\d{2}$/.test(start),"R9_LEAKS_HAN_START");
   const dest=w.url.replace(/_p\d{4}[abc]\d{2}$/,"_p"+start);
   need(dest.endsWith("_p"+start),"R9_LEAKS_HAN_URL");return dest;
  };
  return {p,url};
 });
 const [p,h]=editions;
 const rows=meta.map((x,i)=>({label:x.label,pali:p.p.segments[i].locator,han:h.p.segments[i].locator,body:x.body,diff:x.diff,...leaksCases[i]}));
 const methodUrls=meta.map((_,i)=>editions.map(({p,url})=>url(p.segments[i].start)));
 const factors=p.p.factors.map((x,i)=>{const y=h.p.factors[i];return [x.label,y.label,x.start,y.start,p.url(x.start),h.url(y.start)]});
 const openings=editions.map(({p,url},i)=>{need(Array.isArray(p.opening)&&p.opening.length===(i===0?2:1)&&p.opening.every(x=>nonblank(x.label)),"R9_LEAKS_OPENING");return p.opening.map(x=>({label:x.label,url:url(x.start)}))});
 need(nonblank(admitted.leaksIntro)&&nonblank(admitted.leaksFactorNote),"R9_LEAKS_INTRO");
 return {rows,methodUrls,factors,openings,intro:admitted.leaksIntro,factorNote:admitted.leaksFactorNote};
}
function checkLeaksReadings(){
 const claim=leaksClaim,records=leaksWitnesses,good=projectLeaksReadings(claim,records);
 need(JSON.stringify(good)===JSON.stringify(projectLeaksReadings(claim,[...records].reverse())),"R9_LEAKS_WITNESS_ORDER");
 const mutate=(v,fn)=>records.map((w,i)=>{if(i!==v)return w;const p=JSON.parse(JSON.stringify(w.leaksReading));fn(p);return {...w,leaksReading:p}});
 for(const v of [0,1]){
  expectReject(()=>projectLeaksReadings(claim,mutate(v,p=>{p.segments[4].start=p.segments[0].start})),"R9_LEAKS_READING");
  expectReject(()=>projectLeaksReadings(claim,mutate(v,p=>{p.segments[4].locator=p.segments[0].locator})),"R9_LEAKS_READING");
  expectReject(()=>projectLeaksReadings(claim,mutate(v,p=>{p.factors[0].start=p.factors[1].start;p.factors[0].label="未准入"})),"R9_LEAKS_READING");
  expectReject(()=>projectLeaksReadings(claim,mutate(v,p=>{p.sourceBlob="0".repeat(40)})),"R9_LEAKS_READING");
 }
 for(const field of ["leaksIntro","leaksFactorNote"])for(const bad of [undefined,"未准入命題"])expectReject(()=>projectLeaksReadings({...claim,[field]:bad},records),"R9_PUBLIC_CLAIM_MISMATCH");
 for(const v of [0,1])for(const field of ["start","label"])expectReject(()=>projectLeaksReadings(claim,mutate(v,p=>{p.opening[0][field]="未准入"})),"R9_LEAKS_READING");
 const m=claim.leaksMethods.map((x,i)=>i===1?{...x,body:"未准入命題"}:x);
 expectReject(()=>projectLeaksReadings({...claim,leaksMethods:m},records),"R9_PUBLIC_CLAIM_MISMATCH");
 expectReject(()=>projectLeaksReadings({...claim,leaksMethods:undefined},records),"R9_PUBLIC_CLAIM_MISMATCH");
}
function installLeaksWorkbench(rows,methodUrls,factors,doc=document){
 const root=doc.getElementById("leaks-workbench");if(!root)return;
 const q=id=>root.querySelector("#"+id);
 let selectedCase=0,version=0,states=rows.map(()=>-1),applied=rows.map(()=>false),waitDanger=false,factorIndex=0;
 let waitRecords={safe:"尚未嘗試",danger:"尚未嘗試"};
 const changedWait={case:"候車時發現站牌旁的危險邊坡已拉起封鎖線，站務人員要求離開。",move:"離開封鎖區，到安全開放的候車位置。",effect:"人物已移至安全位置；公車仍未抵達，不以忍耐代替避險。"};
 const context=()=>selectedCase===3&&waitDanger?{...rows[3],...changedWait,needed:4}:{...rows[selectedCase],needed:selectedCase};
 const orders=[[0,1,2,3,4,5,6],[0,1,4,2,3,5,6]];
 function draw(){
  const chosen=states[selectedCase],row=context(),order=orders[version],done=applied[selectedCase],needed=row.needed;
  q("leaks-case-text").textContent=row.case;
  q("leaks-wait-controls").hidden=selectedCase!==3;
  q("leaks-condition").setAttribute("aria-pressed",String(waitDanger));
  q("leaks-condition").textContent=waitDanger?"恢復安全候車條件":"模擬出現封鎖警示";
  q("leaks-wait-alert").setAttribute("opacity",waitDanger?"1":".14");
  q("leaks-wait-person").setAttribute("transform",waitDanger&&done?"translate(146 0)":"translate(0 0)");
  q("leaks-wait-label").textContent=waitDanger?(done?"已移至開放候車處，車尚未到":"封鎖警示出現，尚未移開"):(done?"安全候車，等待安排已記下":"安全候車，尚未採取行動");
  const recordText="安全候車："+waitRecords.safe+"；封鎖警示："+waitRecords.danger+"。";
  if(q("leaks-wait-records").textContent!==recordText)q("leaks-wait-records").textContent=recordText;
  q("leaks-apply").disabled=chosen<0||done;
  q("leaks-action").textContent=done?"本情境已模擬執行："+row.effect:chosen<0?"尚未選用方法，也未改變情境。":chosen!==needed?"目前只有試放工具，情境尚未改變；按下執行可查看限制。":"目前只有方法預覽；按下執行才會改變此虛構情境。";
  q("leaks-order").textContent=(version===0?"巴利 MN2":"中阿含10")+"： "+order.map(i=>rows[i].label.split("｜")[0]).join(" → ");
  q("leaks-token").setAttribute("transform","translate("+(chosen<0?0:36+order.indexOf(chosen)*38)+" 0)");
  q("leaks-tool").textContent=chosen<0?"尚未放入方法":rows[chosen].label;
  for(let i=0;i<rows.length;i++){
   q("leaks-method-"+i).setAttribute("aria-pressed",String(chosen===i));
   q("leaks-status-"+i).textContent=states[i]<0?"未比較":(applied[i]?"已模擬執行：":"已放入（未執行）：")+rows[states[i]].label+(i===3&&waitDanger?"｜封鎖警示":"");
  }
  q("leaks-result").textContent=chosen<0?"先選擇一種要比較的方法。這是現代情境，不是經文事件。":chosen===needed?"方法預覽："+row.move+" 預期情境結果："+row.effect:"此方法在經中的用途是："+rows[chosen].body+"。本情境仍需要："+row.move+"。可取回並改放其他方法。";
  q("leaks-locator-idle").hidden=chosen>=0;
  q("leaks-locator-active").hidden=chosen<0;
  for(const [id,i] of [["leaks-selected-link",chosen],["leaks-needed-link",needed]]){
   const a=q(id);
   if(chosen<0){a.removeAttribute("href");a.textContent="";continue}
   a.setAttribute("href",methodUrls[i][version]);a.textContent=version===0?rows[i].pali:rows[i].han;
  }
  const opened=selectedCase===6&&chosen===6&&done;
  q("leaks-factor-desk").hidden=!opened;
  const f=factors[factorIndex];
  q("leaks-factor-step").textContent=(factorIndex+1)+"／"+factors.length+"｜"+f[version];
  for(let i=0;i<factors.length;i++)q("leaks-factor-"+i).setAttribute("aria-current",i===factorIndex&&opened?"step":"false");
  q("leaks-factor-pali").setAttribute("href",f[4]);q("leaks-factor-pali").textContent="MN2:"+f[2];
  q("leaks-factor-han").setAttribute("href",f[5]);q("leaks-factor-han").textContent="T01."+f[3].slice(1);
  q("leaks-factor-prev").disabled=factorIndex===0;
  q("leaks-factor-next").disabled=factorIndex===factors.length-1;
 }
 q("leaks-case").addEventListener("change",e=>{selectedCase=Number(e.target.value);draw()});
 q("leaks-version").addEventListener("change",e=>{version=Number(e.target.value);draw()});
 rows.forEach((r,i)=>q("leaks-method-"+i).addEventListener("click",()=>{if(states[selectedCase]!==i){applied[selectedCase]=false;if(selectedCase===6)factorIndex=0}states[selectedCase]=i;draw()}));
 const factorOpen=()=>selectedCase===6&&states[6]===6&&applied[6];
 q("leaks-factor-prev").addEventListener("click",()=>{if(factorOpen()&&factorIndex>0){factorIndex--;draw()}});
 q("leaks-factor-next").addEventListener("click",()=>{if(factorOpen()&&factorIndex<factors.length-1){factorIndex++;draw()}});
 factors.forEach((_,i)=>q("leaks-factor-"+i).addEventListener("click",()=>{if(factorOpen()){factorIndex=i;draw()}}));
 q("leaks-apply").addEventListener("click",()=>{const row=context(),chosen=states[selectedCase];if(chosen<0||applied[selectedCase])return;
 if(selectedCase===3)waitRecords[waitDanger?"danger":"safe"]=chosen===row.needed?(waitDanger?"已模擬移到安全位置":"已模擬安排安全等待"):"嘗試「"+rows[chosen].label+"」，未完成情境";
 if(chosen!==row.needed){applied[selectedCase]=false;draw();q("leaks-action").textContent="這項方法不能單獨完成目前的情境；人物與物件仍在原位。請重新查看條件。";return}applied[selectedCase]=true;draw()});
 q("leaks-condition").addEventListener("click",()=>{if(selectedCase!==3)return;waitDanger=!waitDanger;applied[3]=false;draw()});
 q("leaks-back").addEventListener("click",()=>{states[selectedCase]=-1;applied[selectedCase]=false;if(selectedCase===6)factorIndex=0;draw()});
 q("leaks-reset").addEventListener("click",()=>{states=rows.map(()=>-1);applied=rows.map(()=>false);waitDanger=false;factorIndex=0;waitRecords={safe:"尚未嘗試",danger:"尚未嘗試"};selectedCase=0;version=0;q("leaks-case").value="0";q("leaks-version").value="0";draw()});draw();
}
function buildLeaksWorkbench(){
 const c=projectQualifiedClaim(leaksClaim,leaksWitnesses);
 const {rows:leaksRows,methodUrls,factors,openings,intro,factorNote}=projectLeaksReadings(leaksClaim,leaksWitnesses);
 const links=i=>'<a href="'+esc(methodUrls[i][0])+'">'+esc(leaksRows[i].pali)+'</a>；<a href="'+esc(methodUrls[i][1])+'">'+esc(leaksRows[i].han)+'</a>';
 const openingLinks=openings.map(group=>group.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.label)+'</a>').join('、')).join('；');
 const factorList='<div class="story-subbox"><h3>七覺支原典閱讀順序</h3><p>'+esc(factorNote)+'</p><ol>'+factors.map(([p,h,ps,hs,pu,hu])=>'<li><strong>'+esc(p)+'</strong>（漢譯：'+esc(h)+'）｜<a href="'+esc(pu)+'">MN2:'+esc(ps)+'</a> · <a href="'+esc(hu)+'">T01.'+esc(hs.slice(1))+'</a></li>').join("")+'</ol></div>';
 const factorDesk='<div id="leaks-factor-desk" class="story-subbox" hidden><h4>打開七覺支閱讀桌</h4><p>'+esc(factorNote)+'</p><p id="leaks-factor-step" role="status"></p><div class="controls">'+factors.map(([p],i)=>'<button type="button" id="leaks-factor-'+i+'" aria-current="false">'+esc(p)+'</button>').join("")+'</div><div class="controls"><button id="leaks-factor-prev" type="button">上一項</button><button id="leaks-factor-next" type="button">下一項</button></div><p class="small">本項原典：<a id="leaks-factor-pali"></a> · <a id="leaks-factor-han"></a></p></div>';
 const methods=leaksRows.map((r,i)=>'<article class="story-subbox"><h4>'+esc(r.label)+'</h4><p>'+esc(r.body)+'</p><p>異文：'+esc(r.diff)+'</p><p class="small">'+links(i)+'</p></article>').join("");
 const cases=leaksRows.map((r,i)=>'<article class="story-subbox"><h4>'+esc(r.case)+'</h4><p>'+esc(r.move)+'</p><p>'+esc(r.effect)+'</p><p class="small">'+links(i)+'</p></article>').join("");
 const waitStatic='<p id="leaks-wait-static" class="note"><strong>候車條件的反例（現代虛構）：</strong>安全候車時可以耐心等待；若邊坡出現封鎖警示，原先的等待安排不再適用，應依警示離開，到安全開放位置。等待或避險並不會讓公車到站。比較時可分別記下兩種條件的最後一次嘗試；改變條件後，先前的操作紀錄不等於目前情況已處理。兩種古經方法的定位：'+links(3)+'；'+links(4)+'。</p>';
 const art='<svg viewBox="0 0 320 100" width="100%" role="img" aria-label="方法工具標記依兩傳本七種方法的順序移動；文字列出方法和情境結果。"><rect x="2" y="2" width="316" height="96" rx="10" fill="#8db6aa" fill-opacity=".12" stroke="currentColor"/><path d="M20 45h290" stroke="currentColor" stroke-dasharray="4 4"/>'+Array.from({length:7},(_,i)=>'<rect x="'+(42+i*38)+'" y="28" width="30" height="34" rx="5" fill="#9c8858" fill-opacity=".15" stroke="currentColor"/><text x="'+(57+i*38)+'" y="82" text-anchor="middle" fill="currentColor" font-size="12">'+(i+1)+'</text>').join("")+'<g id="leaks-token"><circle cx="20" cy="45" r="12" fill="#d8aa62" stroke="currentColor"/><path d="M14 45h12m-6-6v12" stroke="#493a1d" stroke-width="2"/></g></svg>';
 const story='<section id="leaks-workbench" class="chapter theme-storybook"><div class="container"><div class="kicker">共同早期經律｜七種斷漏方法</div><h2>不是每個問題都能用同一把工具處理</h2><div class="story-narrative"><article class="story-subbox"><h3>漏是什麼？</h3><p>'+esc(intro)+'</p><p class="small">'+openingLinks+'</p></article><article class="story-subbox"><h3>不同情況需要不同方法</h3><p>'+esc(c.story)+'</p><p class="small">MN2:5.1–22.5；T01.432a13–432c28</p></article><p class="note">'+esc(c.limitations)+'</p></div><h3>把方法放到情境桌上</h3><p>下列是現代虛構情境；選一個情境，再把一項方法放入比較。試放工具只是預覽，按下執行才記下模型中的行動。候車情境可以改變安全條件，原先合適的方法不一定仍適用。可換方法、取回、改看兩本經的順序；不計修行分數。</p><div class="r83-workbench js-only"><label for="leaks-case">情境</label><select id="leaks-case">'+leaksRows.map((r,i)=>'<option value="'+i+'">'+esc(r.case)+'</option>').join("")+'</select><p id="leaks-case-text" class="story-subbox"></p><div id="leaks-wait-controls" class="story-subbox" hidden><h4>候車位置｜條件會變</h4><svg viewBox="0 0 320 114" width="100%" role="img" aria-label="左側原候車位置，右側安全開放位置；封鎖警示與人物移動依模型狀態變化"><rect x="14" y="13" width="138" height="78" rx="10" fill="currentColor" fill-opacity=".05" stroke="currentColor"/><rect x="168" y="13" width="138" height="78" rx="10" fill="currentColor" fill-opacity=".05" stroke="currentColor"/><g id="leaks-wait-alert" opacity=".14"><path d="M35 27l30 0m-30 7 30 0m-30 7 30 0" stroke="#c18249" stroke-width="5" stroke-linecap="round"/><path d="M105 23l12 21H93z" fill="#d8aa62" stroke="currentColor"/><path d="M105 29v7m0 3v1" stroke="#493a1d" stroke-width="2"/></g><path d="M137 61H178m-8-7 8 7-8 7" fill="none" stroke="currentColor" stroke-width="2"/><g id="leaks-wait-person"><circle cx="88" cy="54" r="8" fill="#d8aa62" stroke="currentColor"/><path d="M88 62v13m-10-9h20m-10 9-7 9m7-9 7 9" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></g><g fill="currentColor" text-anchor="middle" font-size="13"><text x="83" y="106">原候車處</text><text x="237" y="106">開放候車處</text></g></svg><button id="leaks-condition" type="button" aria-pressed="false">模擬出現封鎖警示</button><p id="leaks-wait-label" role="status"></p><p id="leaks-wait-records" role="status"></p><p class="small">比較紀錄保留兩種條件最後一次實際嘗試，並非目前人物狀態。切換條件或取回方法不會清除紀錄；重置所有情境才清除。切換後仍須重新判斷和執行。</p></div><label for="leaks-version">傳本順序</label><select id="leaks-version"><option value="0">巴利 MN2</option><option value="1">中阿含10</option></select><p id="leaks-order"></p>'+art+'<p id="leaks-tool"></p><div class="controls">'+leaksRows.map((r,i)=>'<button id="leaks-method-'+i+'" type="button" aria-pressed="false">'+esc(r.label)+'</button>').join("")+'</div><p id="leaks-result" class="result" role="status"></p><p id="leaks-locator" class="small"><span id="leaks-locator-idle">原典索引在下方；可切換傳本。</span><span id="leaks-locator-active" hidden>所選方法：<a id="leaks-selected-link"></a>；本情境所示方法：<a id="leaks-needed-link"></a></span></p><button id="leaks-apply" type="button" disabled>模擬執行所選方法</button><p id="leaks-action" role="status" class="story-subbox"></p>'+factorDesk+'<div class="controls"><button id="leaks-back" type="button">取回方法</button><button id="leaks-reset" type="button">重置所有情境</button></div><details class="story-more"><summary>各情境的比較記錄</summary><ul>'+leaksRows.map((r,i)=>'<li>'+esc(r.case)+' <span id="leaks-status-'+i+'"></span></li>').join("")+'</ul></details></div><details id="leaks-static" class="story-more"><summary>七種方法、異文及七個生活情境（不需要操作）</summary>'+methods+cases+waitStatic+'<div id="leaks-factor-static">'+factorList+'</div></details><p><a id="leaks-source" class="button secondary" href="./history-research.html#leaks-research">兩部經原典、異文及其他平行本</a></p></div></section>';
 const research='<section id="leaks-research" class="research-sec wide"><div class="container"><h2>MN2 與中阿含10：七種斷漏方法</h2>'+renderQualifiedClaim(leaksClaim,leaksWitnesses)+'<h3>七類逐段比較</h3><p class="small">自撰白話；每項分別連向兩個已核正文。順序依巴利排列，漢譯把離列第三，不宜將任一本順序當作所有情境的必經階段。</p><div id="leaks-paired">'+methods+'</div><div id="leaks-factor-research">'+factorList+'</div><h3>另讀見證，尚不升格獨立傳承</h3>'+["leaks-t31-pending","leaks-ea-pending"].map((id,i)=>{const n=projectResearchOnlyNote(leaksClaim,leaksWitnesses,i);return '<article id="'+id+'" class="story-subbox" data-scope="PENDING"><h4>'+esc(n.title)+'</h4><p><a href="'+esc(n.url)+'">'+esc(n.locator)+'</a>；'+esc(n.version)+'</p><p>'+esc(n.support)+'</p></article>'}).join("")+'<p class="small">平行索引：<a href="https://www.dhammatalks.net/suttacentral/sc2016/sc/mn2.html">SuttaCentral 2016 MN2 條目</a>另列AN6.58與藏譯Up2.069；本批未讀其原文，不納入CORE，不把同一巴利傳承重算。</p><p><a href="./history.html#leaks-workbench">返回情境工具桌</a> · <a href="./history.html#two-arrows">兩箭與三種受</a> · <a href="./history.html#eight-thoughts">大人八念</a></p></div></section>';
 return {story,research,script:"("+installLeaksWorkbench.toString()+")("+JSON.stringify(leaksRows)+","+JSON.stringify(methodUrls)+","+JSON.stringify(factors)+");\n"};
}

// Apply the fixed-original blob identity gate to every admitted evidence extension.
function assertSourceBlobBindings(w){
 function visit(value,path){
  if(!value||typeof value!=="object")return;
  for(const [key,entry] of Object.entries(value)){
   const next=path+"."+key;
   if(key==="sourceBlob")need(typeof entry==="string"&&/^[a-f0-9]{40}$/.test(entry)&&typeof w.version==="string"&&[...w.version.matchAll(/\bblob ([a-f0-9]{40})(?![a-f0-9])/g)].some(m=>m[1]===entry),"R9_SOURCE_BLOB_BINDING "+w.id+" "+next);
   else if(entry&&typeof entry==="object")visit(entry,next);
  }
 }
 visit(w,w.id);
}
function buildR9CoreRegistry(){
 const claims=R9_CORE_CLAIMS,evidence=R9_CORE_EVIDENCE;
 for(const c of claims)checkCoreRecord(c);
 for(const w of evidence){checkWitnessRecord(w);assertSourceBlobBindings(w)}
 const cm=uniqueMap(claims,"R9 CORE"),em=uniqueMap(evidence,"R9 evidence");
 for(const c of claims)projectQualifiedClaim(c,evidence);
 for(const w of evidence){
  need(w.supportedClaimIds.length>0&&new Set(w.supportedClaimIds).size===w.supportedClaimIds.length,"R9_SCOPE_WITNESS_CLAIMS "+w.id);
  for(const id of w.supportedClaimIds)need(cm.get(id)?.witnessIds.includes(w.id),"R9_SCOPE_ORPHAN_WITNESS "+w.id+" "+id);
 }
 return {claims,evidence};
}

// Registry projection used by the existing generator, not a new registry file.
// Original historical records are preserved in Git and checked against persisted qualification fields.
// Unknown archive rows get a non-public default, NOT a substantive review.
function projectR9Registries({claims,evidence,ledger,archive,scopePlan}){
 const core=buildR9CoreRegistry(),decisions=parseLegacyScopeDecisions(scopePlan,claims,evidence);
 const reviewed=parseArchiveScopeDecisions(scopePlan,ledger,archive);
 const related=id=>core.claims.filter(c=>c.id.startsWith(id+"-R9-")).map(c=>c.id);
 const legacyClaims=claims.map(c=>{
  const d=decisions.claims.get(c.id),ids=related(c.id);
  need(d.scopeStatus==="PENDING"||!ids.length,"LEGACY_NONPENDING_CLAIM_CORE_LINK "+c.id);
  return {...c,scopeStatus:d.scopeStatus,scopeReason:d.reason,scopeReview:d.group,publicUse:"ARCHIVE_BOOKMARK_ONLY",relatedCoreIds:ids};
 });
 const legacyEvidence=evidence.map(e=>{
  const d=decisions.evidence.get(e.id);
  const ids=d.scopeStatus==="PENDING"?[...new Set(legacyClaims.filter(c=>c.evidenceIds.includes(e.id)).flatMap(c=>c.relatedCoreIds))]:[];
  return {...e,scopeStatus:d.scopeStatus,scopeReason:d.reason,scopeReview:d.group,publicUse:"ARCHIVE_BOOKMARK_ONLY",relatedCoreIds:ids};
 });
 const coverage=[...parseArchiveLedger(ledger).values()].map(r=>{
  const d=reviewed.get(r.id.toLowerCase());
  return {...r,scopeStatus:d?.scopeStatus??"PENDING",scopeReview:d?.review??"UNREVIEWED",scopeReason:d?.scopeStatus==="EXCLUDED"?"不符合共同早期經律核心範圍，歷史保存。":d?"已列待核對；尚非合格共同命題。":"未逐項裁決，預設不公開。",publicUse:"ARCHIVE_BOOKMARK_ONLY"};
 });
 return {core,legacyClaims,legacyEvidence,coverage};
}

// Validate the whole rendered CORE card, not merely its ID or headline.
// Rendered source lists must be the exact source records linked to that claim.
function validateCoreResearchCards(research,registry){
 const expected=new Map(registry.claims.map(c=>[c.id.toLowerCase(),renderQualifiedClaim(c,registry.evidence)]));
 const found=[...research.matchAll(/<article class="card-box" data-scope="CORE" id="([^"]+)">[\s\S]*?<\/article>/g)];
 need(found.length===expected.size&&new Set(found.map(m=>m[1])).size===expected.size,"R9_CORE_CARD_COVERAGE");
 for(const m of found)need(expected.get(m[1])===m[0],"R9_CORE_CARD_CONTENT "+m[1]);
 const worship=registry.claims.find(c=>c.id==="C00-001-R9-01");
 if(worship)validateWorshipReadingCard(research,worship,worship.witnessIds.map(id=>registry.evidence.find(w=>w.id===id)));
 const four=registry.claims.find(c=>c.id==="C01-001-R9-01");
 if(four)validateFourAuthorityReadingCard(research,four,four.witnessIds.map(id=>registry.evidence.find(w=>w.id===id)));
 return found.map(m=>m[1]);
}


// Positive admission of literal external source URI tokens on generated surfaces.
// This guard is not a semantic verifier. A valid locator alone proves neither
// cross-transmission support nor the correctness of the surrounding prose.

function renderSupplementRow(r,tagged=false){
 return '<li>'+(tagged?researchSupplementTag(r.url):'<a href="'+esc(r.url)+'">')+esc(r.title)+'</a>｜'+esc(r.displayLocator)+'；'+esc(r.support)+'<p class="small">'+(r.sourceBlob?"blob ":"校本 ")+esc(r.sourceBlob||r.sourceEdition)+'</p></li>';
}
function renderAngulimalaSupplement(claim,records){
 projectQualifiedClaim(claim,records);
 const group=claim.researchSupplementLinks;
 need(claim.id==="C00-015-R9-01"&&group?.section==="angulimala-research"&&group.links.length===4&&nonblank(group.version)&&nonblank(group.rights),"R9_ANGULIMALA_SUPPLEMENT");
 const links=[...researchSupplementRecords([claim]).values()];
 return "<aside id=\"angulimala-other-witnesses\" data-scope=\"PENDING\" class=\"note\"><h3>其他早期平行材料：不增計獨立傳承</h3><p>下列四本已取得CBETA指定電子版並檢讀相關段落，未完成獨立部派歸屬、版本依存及全部異文校勘，僅列研究對讀。固定版本 CBETA xml-p5 8ebac86d00719479db5777dc6cd77ba111c3067a；不據此把單本情節升格為共同教法。</p><ul>"+links.map(r=>renderSupplementRow(r)).join("")+"</ul><p>梵文殘片 SHT 2、SF 19、SF 66 僅見平行索引，未實讀原件，保留待查。<a href=\"https://suttacentral.net/mn86\">平行經索引</a></p></aside>";
}
function checkAngulimalaSupplement(){
 const claim=r9Claim("C00-015-R9-01"),records=claim.witnessIds.map(r9Evidence),group=claim.researchSupplementLinks;
 const html=renderAngulimalaSupplement(claim,records);
 need(html===renderAngulimalaSupplement(claim,[...records].reverse()),"R9_ANGULIMALA_SUPPLEMENT_ORDER");
 const tagged=tagResearchSupplementLinks('<section id="'+group.section+'">'+html+'</section>',[claim]);
 validateResearchSupplementPlacement(tagged,[claim]);
 for(const [i,r] of group.links.entries()){
  for(const fields of [{support:"UNADMITTED_FIXTURE"},{url:"https://example.invalid/wrong"},{sourceBlob:"0".repeat(40)},{displayLocator:"T02 no.999, 999a01–02"}]){
   const bad={...claim,researchSupplementLinks:{...group,links:group.links.map((x,j)=>j===i?{...x,...fields}:x)}};
   expectReject(()=>renderAngulimalaSupplement(bad,records),"R9_PUBLIC_CLAIM_MISMATCH");
  }
  expectReject(()=>validateResearchSupplementPlacement(tagged.replace(esc(r.support),"UNADMITTED_FIXTURE"),[claim]),"R9_RESEARCH_SUPPLEMENT_BODY");
  expectReject(()=>assertResearchOnlyNoteIsolation(r.support,"untagged story or JS"),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
 }
}

function renderTenSupplement(claim,records){
 projectQualifiedClaim(claim,records);
 const group=claim.researchSupplementLinks;
 need(claim.id==="C00-016-R9-01"&&group?.section==="ten-deeds-research"&&group.links.length===2&&nonblank(group.version)&&nonblank(group.rights),"R9_TEN_SUPPLEMENT");
 const links=[...researchSupplementRecords([claim]).values()],primary=links.filter(r=>r.access==="PRIMARY_CHECKED"),catalog=links.filter(r=>r.access==="CATALOG_ONLY");
 need(primary.length===1&&catalog.length===1,"R9_TEN_SUPPLEMENT_ACCESS");
 return '<aside id="ten-sa1043-pending" data-scope="PENDING" class="story-subbox"><h3>同一傳承的補充對讀</h3><ul>'+renderSupplementRow(primary[0])+'</ul><p class="small">'+esc(group.version)+'</p><p><a href="'+esc(catalog[0].url)+'">'+esc(catalog[0].locator)+'</a>（經號索引，非另一本正文）。</p></aside>';
}
function checkTenSupplement(){
 const claim=r9Claim("C00-016-R9-01"),records=claim.witnessIds.map(r9Evidence),group=claim.researchSupplementLinks;
 const html=renderTenSupplement(claim,records),primary=group.links[0];
 need(html===renderTenSupplement(claim,[...records].reverse()),"R9_TEN_SUPPLEMENT_ORDER");
 const tagged=tagResearchSupplementLinks('<section id="'+group.section+'">'+html+'</section>',[claim]);
 validateResearchSupplementPlacement(tagged,[claim]);
 for(const fields of [{support:"UNADMITTED_FIXTURE"},{sourceBlob:"0".repeat(40)},{displayLocator:"T02 no.99, 999a01–02"},{url:"https://example.invalid/wrong"},{access:"CATALOG_ONLY"}]){
  const bad={...claim,researchSupplementLinks:{...group,links:[{...primary,...fields},group.links[1]]}};
  expectReject(()=>renderTenSupplement(bad,records),"R9_PUBLIC_CLAIM_MISMATCH");
 }
 expectReject(()=>validateResearchSupplementPlacement(tagged.replace(esc(primary.support),"UNADMITTED_FIXTURE"),[claim]),"R9_RESEARCH_SUPPLEMENT_BODY");
 for(const name of ["index.html","merit.html","history.html","r9-history.js"]){
  expectReject(()=>assertResearchOnlyNoteIsolation(primary.support,name),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
  expectReject(()=>auditAdmittedOutputLinks({[name]:primary.url},R9_CORE_EVIDENCE,R9_CORE_CLAIMS),"UNADMITTED_OUTPUT_SOURCE");
 }
 const card=renderQualifiedClaim(claim,records);
 need(!card.includes(primary.url)&&!card.includes(esc(primary.support))&&!card.includes("SA1043 T02.273a28起"),"R9_TEN_SUPPLEMENT_CORE_LEAK");
}

function renderBoundPrimarySupplement(claim,records,id,heading){
 projectQualifiedClaim(claim,records);
 const group=claim.researchSupplementLinks;
 const configs={"C13-003-R9-01":["quest-research","quest-ea-partial",2,1],"C00-020-R9-01":["intention-research","intention-t57-pending",1,0],"C15-002-R9-01":["food-vinaya","food-mn55-pending",1,1],"C13-004-R9-02":["sense-middle-research","sense-sf168-pending",1,3]};
 const config=configs[claim.id];
 need(config&&group?.section===config[0]&&id===config[1]&&nonblank(group.version)&&nonblank(group.rights),"R9_BOUND_SUPPLEMENT");
 const links=[...researchSupplementRecords([claim]).values()];
 const primary=links.filter(r=>r.access==="PRIMARY_CHECKED"),catalog=links.filter(r=>r.access==="CATALOG_ONLY");
 need(primary.length===config[2]&&catalog.length===config[3]&&primary.every(r=>nonblank(r.support)),"R9_BOUND_SUPPLEMENT_ACCESS");
 return '<article class="story-subbox" data-scope="PENDING" id="'+esc(id)+'"><h3>'+esc(heading)+'</h3><ul>'+primary.map(r=>renderSupplementRow(r)).join("")+'</ul><p class="small">'+esc(group.version)+'；'+esc(group.rights)+'</p><p>'+esc(group.scopeReason)+'</p>'+catalog.map(r=>'<p><a href="'+esc(r.url)+'">'+esc(r.locator)+'</a>｜僅為平行索引，未由此增計原典見證；其他線索不視為已核共同正文。</p>').join("")+'</article>';
}
function checkBoundPrimarySupplements(){
 for(const [cid,id,heading] of [["C13-003-R9-01","quest-ea-partial","部分相應"],["C00-020-R9-01","intention-t57-pending","傳承待查"],["C15-002-R9-01","food-mn55-pending","同傳承補充"],["C13-004-R9-02","sense-sf168-pending","梵文校本"]]){
  const claim=r9Claim(cid),records=claim.witnessIds.map(r9Evidence),group=claim.researchSupplementLinks;
  const render=(c,w)=>renderBoundPrimarySupplement(c,w,id,heading);
  const html=render(claim,records);
  need(html===render(claim,[...records].reverse()),"R9_BOUND_SUPPLEMENT_ORDER");
  const tagged=tagResearchSupplementLinks('<section id="'+group.section+'">'+html+'</section>',[claim]);
  validateResearchSupplementPlacement(tagged,[claim]);
  for(const [i,r] of group.links.entries()){
   if(r.access!=="PRIMARY_CHECKED")continue;
   for(const fields of [{support:"UNADMITTED_FIXTURE"},{...(r.sourceBlob?{sourceBlob:"0".repeat(40)}:{sourceEdition:"WRONG_EDITION"})},{displayLocator:"T02 no.99, 999a01–02"},{url:"https://example.invalid/wrong"},{access:"CATALOG_ONLY"}]){
    const bad={...claim,researchSupplementLinks:{...group,links:group.links.map((x,j)=>j===i?{...x,...fields}:x)}};
    expectReject(()=>render(bad,records),"R9_PUBLIC_CLAIM_MISMATCH");
   }
   expectReject(()=>validateResearchSupplementPlacement(tagged.replace(esc(r.support),"UNADMITTED_FIXTURE"),[claim]),"R9_RESEARCH_SUPPLEMENT_BODY");
   for(const name of ["index.html","merit.html","history.html","r9-history.js"]){
    expectReject(()=>assertResearchOnlyNoteIsolation(r.support,name),"R9_RESEARCH_ONLY_NOTE_IN_STORY");
    expectReject(()=>auditAdmittedOutputLinks({[name]:r.url},R9_CORE_EVIDENCE,R9_CORE_CLAIMS),"UNADMITTED_OUTPUT_SOURCE");
   }
   const card=renderQualifiedClaim(claim,records);
   need(!card.includes(r.url)&&!card.includes(esc(r.support)),"R9_BOUND_SUPPLEMENT_CORE_LEAK");
  }
  expectReject(()=>validateResearchSupplementPlacement(tagged.replace('id="'+group.section+'"','id="unreviewed"'),[claim]),"R9_RESEARCH_SUPPLEMENT_ROUTE");
 }
}

function researchSupplementRecords(claims){
 const out=new Map();
 for(const c of claims){
  const n=c.researchSupplementLinks;if(!n)continue;
  need(c.scopeStatus==="CORE"&&n.scopeStatus==="PENDING"&&n.publicUse==="RESEARCH_ONLY"&&nonblank(n.scopeReason)&&/^[a-z0-9-]+$/.test(n.section)&&Array.isArray(n.links)&&n.links.length>0,"R9_RESEARCH_SUPPLEMENT_SCOPE "+c.id);
  for(const r of n.links){
   need(["PRIMARY_CHECKED","CATALOG_ONLY"].includes(r.access)&&nonblank(r.locator)&&/^https:\/\/[^\s<>"']+$/.test(r.url)&&!out.has(r.url),"R9_RESEARCH_SUPPLEMENT_RECORD "+c.id);
   if(r.access==="PRIMARY_CHECKED"){
    need([r.title,r.displayLocator,r.support,n.version,n.rights].every(nonblank),"R9_RESEARCH_SUPPLEMENT_BODY_REQUIRED "+c.id);
    const hasBlob=/^[a-f0-9]{40}$/.test(r.sourceBlob||"")&&r.locator.endsWith("blob "+r.sourceBlob);
    const hasEdition=nonblank(r.sourceEdition)&&n.version===r.sourceEdition;
    need(hasBlob!==hasEdition,"R9_RESEARCH_SUPPLEMENT_VERSION "+c.id);
   }else need(!r.support&&!r.sourceBlob&&!r.sourceEdition,"R9_CATALOG_NOT_PRIMARY "+c.id);
   if(c.id==="C00-015-R9-01"||(["C00-016-R9-01","C13-003-R9-01","C00-020-R9-01"].includes(c.id)&&r.access==="PRIMARY_CHECKED")){
    const u=/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T(\d{2})n(\d{4})_p(\d{4}[abc]\d{2})$/.exec(r.url);
    need(r.access==="PRIMARY_CHECKED"&&[r.title,r.displayLocator,r.support,n.version,n.rights].every(nonblank)&&u&&r.displayLocator.startsWith("T"+u[1]+" no."+Number(u[2])+", "+u[3].replace(/^0/,""))&&r.locator.includes(u[3].replace(/^0/,""))&&(!["C13-003-R9-01","C00-020-R9-01"].includes(c.id)||n.version.includes("blob "+r.sourceBlob))&&/^[a-f0-9]{40}$/.test(r.sourceBlob)&&r.locator.endsWith("blob "+r.sourceBlob),"R9_CBETA_SUPPLEMENT_SOURCE "+c.id);
   }
   if(r.access==="PRIMARY_CHECKED"&&c.id==="C15-002-R9-01")need(r.url==="https://suttacentral.net/mn55/pli/ms"&&r.locator.startsWith(r.displayLocator+"; blob ")&&n.version.includes("blob "+r.sourceBlob),"R9_MN55_SUPPLEMENT_SOURCE");
   if(r.access==="PRIMARY_CHECKED"&&c.id==="C13-004-R9-02")need(r.url==="https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_nidAnasaMyukta.htm"&&r.locator.startsWith(r.displayLocator+"；")&&r.sourceEdition===n.version,"R9_NIDSA_SUPPLEMENT_SOURCE");
   out.set(r.url,{...r,section:n.section,claimId:c.id});
  }
 }
 return out;
}
function researchSectionAt(html,position){
 const stack=[];
 for(const match of html.matchAll(/<\/?section\b[^>]*>/g)){
  if(match.index>position)break;
  if(match[0].startsWith("</"))stack.pop();else stack.push(/\bid="([^"]+)"/.exec(match[0])?.[1]||"");
 }
 return stack[stack.length-1];
}
function researchSupplementTag(url){return '<a data-r9-research-link="PENDING" title="僅供研究對讀，不列入共同經律見證" href="'+esc(url)+'">';}
function tagResearchSupplementLinks(html,claims){
 for(const [url,r] of researchSupplementRecords(claims)){
  const anchor='<a href="'+esc(url)+'">';
  const pos=html.indexOf(anchor);
  need(pos>=0&&html.indexOf(anchor,pos+anchor.length)<0&&researchSectionAt(html,pos)===r.section,"R9_RESEARCH_SUPPLEMENT_ROUTE "+r.claimId+" "+url);
  html=html.replace(anchor,researchSupplementTag(url));
 }
 return html;
}
function validateResearchSupplementPlacement(html,claims){
 for(const [url,r] of researchSupplementRecords(claims)){
  const tagged=researchSupplementTag(url),pos=html.indexOf(tagged);
  need(pos>=0&&html.indexOf(tagged,pos+tagged.length)<0&&researchSectionAt(html,pos)===r.section,"R9_RESEARCH_SUPPLEMENT_ROUTE "+r.claimId+" "+url);
  need(html.split(url).length===2,"R9_RESEARCH_SUPPLEMENT_DUPLICATE_OR_LEAK "+url);
  if(r.access==="PRIMARY_CHECKED")need(html.includes(renderSupplementRow(r,true)),"R9_RESEARCH_SUPPLEMENT_BODY "+r.claimId+" "+url);
 }
}

function auditAdmittedOutputLinks(outputs,witnesses,claims){
 const qualified=witnesses.filter(w=>w.scopeStatus==="CORE"&&w.scopeReview==="R9_ADMITTED"&&w.sourceQualification==="EARLY_TEXT"&&w.access==="PRIMARY_CHECKED"&&w.publicUse==="CORE_WITNESS_ONLY");
 const exact=new Set(qualified.map(w=>w.url));
 const pKey=u=>/^https:\/\/suttacentral\.net\/([^/#]+)(?:\/pli\/ms)?(?:#([^#]+))?$/.exec(u);
 const hKey=u=>/^https:\/\/cbetaonline\.dila\.edu\.tw\/zh\/T(\d{2})n(\d{4}[a-z]?)_p(\d{4})([abc])(\d{2})$/.exec(u);
 const hCoord=(p,c,l)=>Number(p)*1000+"abc".indexOf(c)*100+Number(l);
 const hRanges=loc=>[...loc.matchAll(/(\d{1,4})([abc])(\d{2})\s*[–—-]\s*(?:(\d{1,4}))?(?:([abc]))?(\d{2})(?!\d)/g)].map(m=>[hCoord(m[1],m[2],m[3]),hCoord(m[4]||m[1],m[5]||m[2],m[6])]);
 const tuple=s=>s.split(".").map(Number);
 const coord=(a,upper)=>a.concat(Array(4-a.length).fill(upper?99999:0)).reduce((n,v)=>n*100000n+BigInt(v),0n);
 const pRanges=loc=>loc.split("；").flatMap((part,i)=>{
  let s=part.trim();if(i===0&&s.includes(":"))s=s.slice(s.indexOf(":")+1);
  const prefix=/^\d+(?:\.\d+)*(?:\s*[–—-]\s*\d+(?:\.\d+)*)?(?:、\d+(?:\.\d+)*(?:\s*[–—-]\s*\d+(?:\.\d+)*)?)*/.exec(s)?.[0];
  if(!prefix)return [];
  return [...prefix.matchAll(/(\d+(?:\.\d+)*)(?:\s*[–—-]\s*(\d+(?:\.\d+)*))?/g)].map(m=>{
   const a=tuple(m[1]);let b=tuple(m[2]||m[1]);if(a.length>1&&b.length===1)b=[...a.slice(0,-1),...b];return [coord(a,false),coord(b,true)];
  });
 });
 const pali=new Map(),han=new Map();
 const add=(map,key,value)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(value);};
 for(const w of qualified){
  const p=pKey(w.url),h=hKey(w.url);
  if(p)add(pali,p[1],{ranges:pRanges(w.locator),verse:/Dhp\s*(\d+):/i.exec(w.locator)?.[1]});
  if(h)add(han,h[1]+":"+h[2],hRanges(w.locator));
  else {const vol=/\bT(\d{2})\./.exec(w.locator),number=/\/zh\/T(\d{4}[a-z]?)_\d+$/.exec(w.url);if(vol&&number)add(han,vol[1]+":"+number[1],hRanges(w.locator));}
  const same=w.meritReading?.sameTransmission;if(same?.url&&same.blob&&same.note)exact.add(same.url);
  for(const x of w.additionalReadingUrls||[]){
   need(["SAME_TRANSMISSION_VARIANT","SAME_TRANSMISSION_ADDITIONAL_RULE"].includes(x.role)&&nonblank(x.locator)&&nonblank(x.qualification)&&/^https:\/\//.test(x.url),"SUPPLEMENTAL_READING_NOT_QUALIFIED "+w.id);
   exact.add(x.url);
  }
 }
 const researchOnly=new Set();
 for(const c of claims)for(const n of [c.researchOnlyNote,c.researchCatalogNote,...(c.researchOnlyNotes||[])].filter(Boolean)){
  if(n.url)researchOnly.add(n.url);for(const u of n.aliases||[])researchOnly.add(u);
 }
 for(const url of researchSupplementRecords(claims).keys())researchOnly.add(url);
 if(Object.hasOwn(outputs,"history-research.html"))validateResearchSupplementPlacement(outputs["history-research.html"],claims);
 function admitted(u){
  if(u==="http://www.w3.org/2000/svg"||exact.has(u))return true;
  const p=pKey(u);if(p&&pali.has(p[1])){
   if(!p[2])return true;
   return pali.get(p[1]).some(({ranges,verse})=>{
    let part=p[2];if(part.includes(":")){const v=part.split(":");if(v.length!==2||!verse||v[0]!=="dhp"+verse)return false;part=v[1];}
    if(!/^\d{1,5}(?:\.\d{1,5}){0,3}$/.test(part))return false;
    const value=coord(tuple(part),false);return ranges.some(([a,b])=>a<=value&&value<=b);
   });
  }
  const h=hKey(u);if(h&&han.has(h[1]+":"+h[2])){const value=hCoord(h[3],h[4],h[5]);return han.get(h[1]+":"+h[2]).some(ranges=>ranges.some(([a,b])=>a<=value&&value<=b));}
  return false;
 }
 const report={};
 for(const [name,body] of Object.entries(outputs)){
  const urls=[...new Set((body.replace(/&amp;/g,"&").match(/https?:\/\/[^\s"'<>\\\x60]+/g)||[]).map(x=>x.replace(/[),;]+$/,"")))];
  const rejected=urls.filter(u=>researchOnly.has(u)?name!=="history-research.html":!admitted(u));
  report[name]={uniqueLiteralUris:urls.length,unresolved:rejected};
  // Every generated surface must reject unregistered literal source tokens.
  need(rejected.length===0,"UNADMITTED_OUTPUT_SOURCE "+name+" "+rejected.join(" | "));
 }
 return report;
}
function checkAdmittedOutputLinks(witnesses,claims){
 const n=researchSupplementRecords(claims);
 for(const [url,r] of n){
  expectReject(()=>auditAdmittedOutputLinks({"history.html":url},witnesses,claims),"UNADMITTED_OUTPUT_SOURCE");
  expectReject(()=>auditAdmittedOutputLinks({"r9-history.js":url},witnesses,claims),"UNADMITTED_OUTPUT_SOURCE");
 }
 const first=n.entries().next().value;
 if(first){
  const [url,r]=first,fixtureClaims=claims.filter(c=>c.id===r.claimId),fixtureLinks=researchSupplementRecords(fixtureClaims);
  const tagged=tagResearchSupplementLinks('<section id="'+r.section+'">'+[...fixtureLinks.entries()].map(([u,r])=>r.support?renderSupplementRow(r):'<a href="'+esc(u)+'">研究</a>').join("")+'</section>',fixtureClaims);
  auditAdmittedOutputLinks({"history-research.html":tagged},witnesses,fixtureClaims);
  expectReject(()=>auditAdmittedOutputLinks({"history-research.html":tagged.replace('id="'+r.section+'"','id="unreviewed"')},witnesses,fixtureClaims),"R9_RESEARCH_SUPPLEMENT_ROUTE");
  expectReject(()=>auditAdmittedOutputLinks({"history-research.html":tagged+url},witnesses,fixtureClaims),"R9_RESEARCH_SUPPLEMENT_DUPLICATE_OR_LEAK");
  expectReject(()=>auditAdmittedOutputLinks({"history-research.html":tagged+'<a href="https://example.invalid/unreviewed">x</a>'},witnesses,fixtureClaims),"UNADMITTED_OUTPUT_SOURCE");
 }

 const positive="https://suttacentral.net/an10.177/pli/ms#6.4";
 auditAdmittedOutputLinks({"index.html":positive,"r9-history.js":positive},witnesses,claims);
 for(const url of ["https://suttacentral.net/an10.177/pli/ms#999.1","https://suttacentral.net/unknown-r9/pli/ms","https://cbetaonline.dila.edu.tw/zh/T02n0099_p9999a01","https://example.invalid/early-text"]){
  for(const name of ["index.html","merit.html","history.html","r9-history.js"]){
   let rejected=false;try{auditAdmittedOutputLinks({[name]:url},witnesses,claims);}catch(e){if(!String(e).includes("UNADMITTED_OUTPUT_SOURCE"))throw e;rejected=true;}
   need(rejected,"ADMISSION_NEGATIVE_DID_NOT_REJECT "+name+" "+url);
  }
 }
}


// Bind each integrated producer, including its no-JS story and client payload,
// to its own CORE cards and explicit educational reuse. Cross-component source
// reuse is intentional only where the narrative already names that exercise.
// This catches wrong-proposition source routing, not free-form semantic drift.
function auditClaimBoundComponent(name,parts,registry,reuse=[]){
 const research=parts.research??parts["history-research.html"];
 need(typeof research==="string","R9_COMPONENT_RESEARCH "+name);
 const ids=[...new Set([...research.matchAll(/data-scope="CORE" id="([^"]+)"/g)].map(x=>x[1].toUpperCase()))];
 const allIds=[...new Set([...ids,...reuse])];
 need(allIds.length>0,"R9_COMPONENT_NO_CLAIM "+name);
 const own=registry.claims.filter(c=>ids.includes(c.id));
 const selected=registry.claims.filter(c=>allIds.includes(c.id));
 need(selected.length===allIds.length&&own.length===ids.length,"R9_COMPONENT_UNKNOWN_CLAIM "+name);
 for(const c of selected)projectQualifiedClaim(c,registry.evidence);
 const witnesses=registry.evidence.filter(w=>selected.some(c=>c.witnessIds.includes(w.id)));
 const surface=Object.entries(parts).filter(([k,v])=>typeof v==="string"&&k!=="research"&&k!=="history-research.html");
 need(surface.length>0,"R9_COMPONENT_NO_STORY_OR_CLIENT "+name);
 try{
  const storyAudit=auditAdmittedOutputLinks(Object.fromEntries(surface.map(([k,v])=>[name+":"+k,v])),witnesses,selected);
  const researchAudit=auditAdmittedOutputLinks({"history-research.html":tagResearchSupplementLinks(research,own)},witnesses,own);
  return {name,ownedClaims:ids,reusedClaims:reuse,storyUris:Object.values(storyAudit).reduce((n,x)=>n+x.uniqueLiteralUris,0),researchUris:researchAudit["history-research.html"].uniqueLiteralUris};
 }catch(e){throw Error("R9_COMPONENT_SOURCE "+name+" "+e.message);}
}
function auditIntegratedComponentSources(components,registry){
 const reuse={
  other:["C01-001-R9-01","C05-001-R9-01"],
  lab:["C02-001-R9-01","C04-001-R9-01"],
  copy:["C15-001-R9-01","C11-002-R9-02"]
 };
 for(const name of Object.keys(reuse))need(Object.hasOwn(components,name),"R9_COMPONENT_REUSE_MISSING "+name);
 const rows=Object.entries(components).map(([name,parts])=>auditClaimBoundComponent(name,parts,registry,reuse[name]||[]));
 const all=rows.flatMap(r=>r.ownedClaims);
 need(all.length===registry.claims.length&&new Set(all).size===all.length&&registry.claims.every(c=>all.includes(c.id)),"R9_COMPONENT_CORE_OWNERSHIP");
 return rows;
}
function checkComponentSourceAdmission(){
 const registry={claims:R9_CORE_CLAIMS,evidence:R9_CORE_EVIDENCE};
 const own=r9Claim("C01-001-R9-01");
 const good=r9Evidence(own.witnessIds[0]),wrong=r9Evidence("E00-SN3.24");
 const fragment=renderQualifiedClaim(own,registry.evidence);
 const valid={story:'<p><a href="'+esc(good.url)+'">source</a></p>',research:fragment,script:'const source='+JSON.stringify(good.url)+';'};
 auditClaimBoundComponent("fixture",valid,registry);
 auditAdmittedOutputLinks({"index.html":wrong.url},registry.evidence,registry.claims);
 for(const key of ["story","script","research"]){
  const changed={...valid,[key]:valid[key]+' <a href="'+wrong.url+'">wrong-proposition source</a>'};
  expectReject(()=>auditClaimBoundComponent("fixture",changed,registry),"R9_COMPONENT_SOURCE fixture");
 }
 expectReject(()=>auditClaimBoundComponent("fixture",{...valid,research:"<p>No claim card</p>"},registry),"R9_COMPONENT_NO_CLAIM");
}

function refineBranchesNavigation(html,name){
 const groups=[
  ["修行與身心觀察",[["four-truths","四諦：苦與止息"],["five-aggregates","五蘊：一杯茶"],["dependent-origination","緣起：十二扇窗"],["eightfold-path","八正道：群組訊息"],["successor-c00-025-r9-01","善友：不只按讚"],["mindfulness-four","四念住：四面觀察窗"],["jhana-similes","四禪：水與布的譬喻"]]],
  ["僧團如何共同生活",[["vinaya-four-defeats","四類重戒"],["vinaya-uposatha-comparison","布薩：到場與誦戒"],["vinaya-money-comparison","金銀戒：直接與代取"],["vinaya-sima-comparison","結界：共同作法的範圍"],["vinaya-quorum-comparison","羯磨：作法與人數"]]],
  ["比丘尼的共同制度",[["vinaya-retreat-comparison","安居：如何保持聯繫"],["vinaya-admonition-comparison","半月教誡：請求與接受"],["vinaya-training-comparison","學戒與授具"],["vinaya-invitation-comparison","自恣：請人指出問題"]]]
 ];
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error("R9_BRANCH_NAV_EXPECTED "+a.slice(0,80));return s.replace(a,()=>b)};
 const oldLink='<a href="./history.html#branches">共同律制</a>',newLink='<a href="./history.html#branches">共同教法與律制總覽</a>';
 const navStart=html.indexOf('<nav aria-label="全部閱讀主題">'),navEnd=html.indexOf('</nav></details>',navStart);
 if(navStart<0||navEnd<=navStart)throw Error("R9_BRANCH_GLOBAL_NAV");
 // The sixteen S11 topics must be directly discoverable from every page, not just its local directory.
 let globalNav=one(html.slice(navStart,navEnd),oldLink,newLink);
 const additions=[
  [
    "<a href=\"./history.html#eightfold-path\">八正道與群組訊息</a>",
    "<a href=\"./history.html#eightfold-path\">八正道與群組訊息</a><a href=\"./history.html#successor-c00-025-r9-01\">善友（善知識）：不只按讚</a>"
  ],
  [
    "<a href=\"./history.html#branches\">共同教法與律制總覽</a>",
    "<a href=\"./history.html#branches\">共同教法與律制總覽</a><a href=\"./history.html#vinaya-four-defeats\">四類重戒（波羅夷）</a><a href=\"./history.html#vinaya-uposatha-comparison\">布薩：到場與誦戒</a><a href=\"./history.html#vinaya-money-comparison\">金銀戒：收錢與代取</a><a href=\"./history.html#vinaya-sima-comparison\">結界：共同作法的範圍</a><a href=\"./history.html#vinaya-quorum-comparison\">羯磨：作法與人數</a>"
  ],
  [
    "<a href=\"./history.html#four-truths\">四諦：苦如何生起與止息</a>",
    "<a href=\"./history.html#four-truths\">四諦（四聖諦）：苦如何生起與止息</a>"
  ],
  [
    "<a href=\"./history.html#mindfulness-four\">四念住觀察窗</a>",
    "<a href=\"./history.html#mindfulness-four\">四念住（四念處）觀察窗</a>"
  ],
  [
    "<a href=\"./history.html#rahula\">羅睺羅：誠實與反省</a>",
    "<a href=\"./history.html#rahula\">羅睺羅：說謊、誠實與反省</a>"
  ],
  [
    "<a href=\"./history.html#food-table\">供餐查證</a>",
    "<a href=\"./history.html#food-table\">供餐查證：出家人吃肉的條件</a>"
  ]
];
 for(const [from,to] of additions)globalNav=one(globalNav,from,to);
 const routes=[...globalNav.matchAll(/<a href="([^"]+)">/g)].map(m=>m[1]);
 need(routes.length===57&&new Set(routes).size===57&&groups.flatMap(g=>g[1]).every(([id])=>routes.includes("./history.html#"+id)),"R9_BRANCH_GLOBAL_NAV_COVERAGE");
 html=html.slice(0,navStart)+globalNav+html.slice(navEnd);
 if(name!=="history.html")return html;
 const begin=html.indexOf('<section id="branches"'),end=html.indexOf('<section id="china"',begin),suffix="</div></section>";
 if(begin<0||end<=begin)throw Error("R9_BRANCH_RANGE");
 const region=html.slice(begin,end);if(!region.endsWith(suffix))throw Error("R9_BRANCH_END");
 const ids=groups.flatMap(g=>g[1].map(x=>x[0]));if(ids.length!==16||new Set(ids).size!==16)throw Error("R9_BRANCH_TOPIC_IDS");
 const parts=ids.map(id=>{const hits=[...region.matchAll(new RegExp('<(div|section) id="'+id+'"[^>]*>','g'))];if(hits.length!==1)throw Error("R9_BRANCH_TOPIC "+id);return {id,index:hits[0].index,tag:hits[0][1],open:hits[0][0]}}).sort((a,b)=>a.index-b.index);
 const topics=new Map(parts.map((p,i)=>{const content=region.slice(p.index,parts[i+1]?.index??region.length-suffix.length),close='</'+p.tag+'>';if(!content.endsWith(close))throw Error("R9_BRANCH_TOPIC_END "+p.id);return [p.id,content]}));
 const link=(id,label,kind)=>'<a class="button secondary'+(kind?' branch-'+kind:'')+'" href="#'+id+'">'+label+'</a>';
 const back=link("r9-branch-nav","返回本區主題","back");
 let header=region.slice(0,parts[0].index);
 header=one(header,"第11站｜共同律制","第11站｜共同教法與律制");
 header=one(header,"古代僧團怎麼約束自己？","怎麼修行，又如何共同生活？");
 header=one(header,"比較不同傳承的規則，不是比宗派誰優誰劣。先看嚴重違規的共同界線，再看看定期誦戒如何安排。","這裡有十六個獨立主題。從想理解的問題開始，不必依序讀完，也不必完成所有操作。比較經律不是比較宗派優劣。");
 const nav='<nav id="r9-branch-nav" tabindex="-1" aria-label="本區閱讀路線"><h3>選擇一條路線</h3>'+groups.map(([title,entries])=>'<details class="story-more"><summary>'+title+' ('+entries.length+' 項)</summary><div class="controls">'+entries.map(([id,label])=>link(id,label,"link")).join("")+'</div></details>').join("")+'</nav>';
 const content=groups.map(([title,entries])=>'<p class="kicker" data-r9-branch-group>'+title+'</p>'+entries.map(([id,label],i)=>{const p=parts.find(x=>x.id===id),original=topics.get(id),close='</'+p.tag+'>';const next=entries[i+1],footer='<div class="controls branch-route">'+back+(next?link(next[0],"接著讀："+next[1],"next"):"")+'</div>';return original.slice(0,p.open.length-1)+' tabindex="-1" data-r9-branch-topic>'+original.slice(p.open.length,-close.length)+footer+close}).join("")).join("");
 html=html.slice(0,begin)+header+nav+content+suffix+html.slice(end);
 return one(html,'</style>','#r9-branch-nav .controls a,#branches .branch-route a{flex:1 1 12rem;min-width:48px;max-width:100%;overflow-wrap:anywhere}#branches [data-r9-branch-topic]{margin-block:1.5em 2.5em}#branches [data-r9-branch-group]{margin-block:2em .75em}@media print{#r9-branch-nav,#branches .branch-route{display:none}}'+'</style>');
}

function refineReaderPage(html,name){
 const one=(a,b)=>{const count=html.split(a).length-1;if(count!==1)throw Error("R9_READER_PRESENTATION "+name+" "+count+" "+a.slice(0,90));html=html.replace(a,()=>b)};
 one("測試預覽版｜尚未正式發布，歡迎試讀。","測試預覽版｜內容仍在完善，尚未正式發布。");
 one("@media print{#r9-return-bar{display:none}}","#r9-topics [hidden]{display:none!important}#r9-topics nav>div{margin-block:.9em}#r9-topic-search,#velama-case{width:100%;max-width:100%;min-height:48px;padding:.45em .65em;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:8px}#r9-topic-search-clear{min-height:48px}#r9-topic-search-status{margin-block:.35em}.reader-choice-label{display:block;margin:.5em 0 .25em;font-weight:700}#velama-receipt{min-height:3em}#metta .reader-cue{margin-block:.7em}#velama-version-panel,#pot-edition-options,#pot-reading-details{margin-block:.8em;padding:.7em;border:1px solid var(--line);border-radius:10px}#velama-version-panel summary,#pot-edition-options summary,#pot-reading-details summary{cursor:pointer;min-height:44px;align-content:center}@media print{#r9-return-bar{display:none}}");
 one('<summary>瀏覽全部主題</summary><nav aria-label="全部閱讀主題">','<summary>瀏覽全部主題</summary><div class="js-only"><label class="reader-choice-label" for="r9-topic-search">想找什麼故事或教法？</label><input type="search" id="r9-topic-search" placeholder="例如：慈心、緣起、象跡" autocomplete="off"><div class="controls"><button type="button" id="r9-topic-search-clear">清除搜尋</button></div><p id="r9-topic-search-status" class="small" role="status"></p></div><nav aria-label="全部閱讀主題">');
 const group=html.match(/<div><h3>第三篇・共同經律<\/h3><div class="controls">([\s\S]*?)<\/div><\/div>/);
 if(!group)throw Error("R9_READER_HISTORY_GROUP");
 const links=[...group[1].matchAll(/<a href="\.\/history\.html#([^"]+)">[^<]+<\/a>/g)];
 const groups=[
 ["第三篇・如何辨認可信的教法",["four","drum","teacher","kalama","rahula"]],
 ["第三篇・看懂苦與修行",["eight-thoughts","four-truths","five-aggregates","dependent-origination","eightfold-path","mindfulness-four","jhana-similes","women","sense-middle","quest-trail","two-arrows","leaks-workbench"]],
 ["第三篇・共同生活與戒律",["branches","vinaya-retreat-comparison","vinaya-admonition-comparison","vinaya-training-comparison","vinaya-invitation-comparison","china","food-table","patience-workshop"]],
 ["第三篇・深入查證原典",["transmission","council-desk","lab"]]
 ];
 const all=groups.flatMap(g=>g[1]);
 if(links.length!==all.length||new Set(all).size!==all.length||!links.every(x=>all.includes(x[1])))throw Error("R9_READER_TOPIC_COVERAGE "+links.length+" "+all.length);
 one(group[0],groups.map(([title,ids])=>'<div><h3>'+title+'</h3><div class="controls">'+links.filter(x=>ids.includes(x[1])).map(x=>x[0]).join("")+'</div></div>').join(""));
 const labels={
 "第一篇・故事":"生活故事總覽：從身邊的事出發","第二篇・隨藍":"隨藍：布施與修行","第三篇・查驗":"四大教法：如何查驗佛說？","原典研究":"四大教法的原典對讀",
 "毒箭":"毒箭：先救人還是先問答案？","蛇筏":"蛇筏：方法不能變成負擔","象跡":"象跡：線索夠不夠？","摸象":"摸象：看見一部分不等於全部","鹽喻":"鹽喻：行為與條件","慈心":"慈心：願他人安好","贈衣":"贈衣：養母手上的新衣","古鼓":"古鼓：怎樣辨認原來的教法？","導師":"導師：如何查驗一位老師？","伽藍":"伽藍：人人都說自己對","羅睺羅":"羅睺羅：誠實與反省","四諦三轉":"四諦：苦如何生起與止息","五面觀察窗":"五蘊：觀察身心的變化","緣起十二扇窗":"緣起：事情如何依條件發生","四禪譬喻":"四禪：經中的專注譬喻","兩箭與三種感受":"兩箭：痛苦之後又發生什麼？","七種斷漏方法":"七種斷漏方法：如何處理煩惱","異文保存":"異文保存：兩本經有何差別？","結集案卷":"結集案卷：早期經律的傳承"
 };
 const begin=html.indexOf('<nav aria-label="全部閱讀主題">'),end=html.indexOf('</nav></details>',begin);
 if(begin<0||end<0)throw Error("R9_READER_NAV");
 const nav=html.slice(begin,end).replace(/>([^<>]+)<\/a>/g,(whole,label)=>labels[label]?">"+labels[label]+"</a>":whole);
 html=html.slice(0,begin)+nav+html.slice(end);
 html=refineBranchesNavigation(html,name);
 if(name==="index.html"){
  one("<h2>毒箭譬喻：解脫的修學不應以先解答未記說的十種見解為條件；兩本都指出苦、苦的成因、苦的止息與通往止息之道才是這場對話的教導重點。</h2>","<h2>中了毒箭，還要先查清誰射的嗎？</h2>");
  one("<h2>蛇與筏的兩個譬喻：為了解脫而正確理解教法，不為爭辯而曲解；教法用於渡越，不是用來執取。</h2>","<h2>過了河，還要把救命的筏扛在肩上嗎？</h2>");
  one("<h2>象跡譬喻：線索不等於最後確認，四禪也不是修行終點。</h2>","<h2>只看見大腳印，就能認定是那頭大象嗎？</h2>");
  one("<h2>青年追問人生差異：七組行為與結果，不能倒過來責怪受苦者。</h2>","<h2>為什麼同樣是人，人生遭遇卻不同？</h2>");
  one("<h2>指鬘的轉變：真正的停下，是停止傷害眾生，而不只是停住腳步。</h2>","<h2>明明站住了，佛陀為什麼說他還沒停下？</h2>");
  one("<h3>兩本原典的七組具體說法</h3>","<h3>兩本原典的七組具體說法</h3><p>青年問的是行為及其果報；我們不能反過來從一個人正在受苦，判定他過去做過什麼。</p>");
  one("<div id=\"track-story-detail\"><div class=\"story-subgrid\">","<details class=\"story-more\"><summary>先看懂故事中的古代稱謂</summary><p>異學：其他修行傳統的人。婆羅門：古印度的一種宗教社會身分。剎利：王族、武士等社會階層。居士：在家人。沙門：出家修行者。四禪是經中敘述的禪定修習；這個故事尤其提醒，達到禪定還不是最終解脫。</p></details><div id=\"track-story-detail\"><div class=\"story-subgrid\">");
  one("古經說他還沒知道答案就命終。這是古經譬喻的結局，不是醫療模擬。","古經說他還沒知道答案就命終。注意：中箭者追問射手與弓箭，鬘童子追問的是十種見解。兩組問題不同，佛陀以這個故事說明為什麼不能把十問的答案當成修學的前提。這是古經譬喻的結局，不是醫療模擬。");
  one("<h3>兩條不同的追象路線</h3>","<h3>兩條不同的追象路線</h3><p>關鍵不是走了多遠，而是證據是否足夠。大腳印是線索；追象者仍須親眼看見大象，才能確認。</p>");
 }
 if(name!=="merit.html")return html;
 // Retain the registered complete narration in the research page. The scene cards
 // here retain the story, distinct versions, precise passage links and limitations.
 const first=html.indexOf('<section id="story"'),last=html.indexOf('<section id="robe"');
 if(first<0||last<=first)throw Error("R9_READER_MERIT_ROUTE");
 const before=html.slice(0,first),after=html.slice(last);html=html.slice(first,last);
 one("給孤獨長者拜訪佛陀。佛陀問家中是否仍布施，長者說有，只是粗食。巴利記粗碎米飯配酸漿，漢譯作糠飯麻羹、薑菜一片。佛陀說粗妙都可施，是否恭敬、真誠、親自用心也重要。接著說起富有梵志隨藍，布施大量金銀器物、牲畜、物資與飲食；經文亦把女子列為施物，保留這個古代社會文本細節，但不把人當物品的做法改成贈禮遊戲。兩本都記隨藍即佛陀過去世，又將大施與供養、僧團住處、三歸受戒、慈心、深入觀察作宗教性比較。","給孤獨長者來見佛陀。佛陀問他，家中還有沒有布施？長者說，有，只是飯菜很粗糙。佛陀談的不只是飯菜的好壞，還有施予時的用心。接著，他說起一位送出驚人財物的梵志隨藍。");
 one("給孤獨長者說家中仍行布施，只能送粗食。佛陀分別比較粗妙及是否至心、恭敬親自施予；原文亦述果報，不是現代財富預測。","巴利本說粗碎米飯配酸漿；漢譯說糠飯、麻羹、薑菜一片。佛陀比較的不只是飯菜好不好，還包括是否真誠、恭敬、親自用心地交付，以及經文所述的果益。");
 one("另有象、牛、女子、飲食，各本細目不同。女子列為施物是原典古代社會敘述，不作可玩贈禮或倫理辯護。數字不是歷史帳冊。","金銀之外，兩本還列象、牛、食物等。巴利另列車、床具與衣物，漢譯另有馬匹。經文也把女子列為施物；這是古代社會的文本記載，不應把人當成今天可送出的禮物。");
 one("巴利比較前揭身分，說當時無堪受施者；漢譯末段揭身分，說昔雖利益眾人仍未究竟解脫、生老病死苦未離，今已解脫。","故事有個轉折：那位大施主就是佛陀所說的自己過去世。巴利本較早揭露身分，並說當時沒有堪受施者；漢譯直到末尾才揭曉，說那時雖利益許多人，仍未脫離生、老、病、死的苦，如今已解脫。");
 one("從財物到供養、僧房、歸依戒行、慈心與觀察。兩本各有次序、末項與時間異文。不要拼成一張通用功德價目表。","佛陀接著比較供養不同修行者、為僧眾建造住處、歸依與守戒、修習慈心以及觀察身心與事物的無常等。故事從送出大量財物，走到自身怎樣修行；兩本的次序與結尾略有不同。");
 const velamaLimit="數量、前世與果報為宗教文本敘事，非財產帳冊、科學實證或功德價格。不推定短時修習保證解脫或任意捐款保證財富。送餐案例僅示意可見交付方式，不測功德，不能用貧富推定德行。";
 one('<p class="note">'+velamaLimit+'</p>','<p class="note">經文在談果益與修行，不是今天的捐款價目表，也不以貧富評斷一個人。</p>');
 one("現代虛構｜你有一份餐點，怎麼交給需要的人？","現代虛構｜今天你要幫鄰居送一餐");
 one("普通或精緻餐點都能妥善交付，也可能被草率放下。不把粗食絕對排名在美食之上；可見交付並非業報。","普通飯菜與精緻餐點都可能適合對方。換一個生活情境，試試同一份飯菜為何會有不同的結果。");
 one('<div class="r83-workbench js-only"><div class="controls"><button type="button" data-vmeal="rough"','<div class="r83-workbench js-only"><label class="reader-choice-label" for="velama-case">選一個今天的情境</label><select id="velama-case"><option value="budget">家裡只有普通飯菜</option><option value="time">午休快結束了</option><option value="food">鄰居剛看完牙醫</option></select><p id="velama-situation" class="story-subbox" role="status"></p><div class="controls"><button type="button" data-vmeal="rough"');
 one('data-vcare="care" aria-pressed="true">詢問需要、親自交付','data-vcare="care" aria-pressed="true">留一點時間交談');
 one('data-vcare="rush" aria-pressed="false">匆忙放下','data-vcare="rush" aria-pressed="false">先把餐點送到');
 one('<p id="velama-receipt" class="result" role="status"></p></div></div><div id="s-velama"','<p id="velama-receipt" class="result" role="status"></p></div><details class="story-more"><summary>不操作也能讀：三種送餐情境</summary><p>家常飯菜可能很合適；若為了體面而多跑一趟，也可能讓等飯的人多等一會兒。午休快結束時，有人需要你幫忙打開餐盒。剛看完牙醫的人可能吃得下軟粥，卻吃不下炸物；問一句就有機會換餐。這些是虛構的可見後果，不是在測量誰的功德。</p><p>'+velamaLimit+'</p></details></div><div id="s-velama"');
 one("從財物到自身行為，不是功德價格表","不只是送出財物，還要怎樣修行？");
 one('<a href="#compare">逐本比較</a>','<a href="#compare">看懂兩本經的布施與修行次序</a>');
 one('<p class="note">以下按兩本原典各自的段落呈現果益比較。巴利有省略語段，漢譯多次重列前項作累加比較；不要把兩張清單當成可以逐列換算的通用排行榜，也不據此判定現實中任何人的證悟或捐款價值。</p><div class="controls js-only"><button type="button" data-vversion="pali"','<p>兩本都從布施談到自己的行為與修行。慈心是願眾生安好；戒是對自身行為的訓練；無常是觀察事物的變化。漢譯結尾的「非神」是古譯的無我，不是說沒有神明。<span class="small"> AN 9.20:6–9；MA 155 T01.677b21–678a05。</span></p><p>想看古經中的修行稱謂？須陀洹＝入流（初果）、斯陀含＝一來、阿那含＝不還、辟支佛＝獨覺、阿羅漢＝經中完成解脫的修行者。這些是經文稱謂，不是替現實的人評級。</p><details id="velama-version-panel" class="story-subbox js-only"><summary>切換巴利與漢譯的完整次序</summary><p>巴利有省略語段，漢譯多次重列前項作累加比較；兩本不能逐列換算成統一排行榜。</p><div class="controls js-only"><button type="button" data-vversion="pali"');
 one('<p id="velama-version-note"></p></div><details class="story-more"><summary>兩本階序（不操作亦可讀）','<p id="velama-version-note"></p></div></details><details class="story-more"><summary>兩本階序（不操作亦可讀）');
 one("百鍋／三百釜與慈心：兩傳本共同以一日三次大量食物布施，比較短至擠牛乳片刻的慈心修習，經文將後者說為果益更大。","一整天的大鍋飯，和片刻的慈心");
 one("想像一位施主在早晨、中午、傍晚都送出非常大量的食物。另一位修習慈心，即使時間短至擠牛乳那樣片刻。經文作出宗教性的比較：慈心修習的果益更大，勸人培養慈心。這不是說餓著的人只需要祝福；兩者所做的事情不同。漢譯明說向一切眾生修慈心，巴利勸多修慈心解脫，使它成為穩固的修習。","早晨、中午、傍晚，三次送出一大堆食物。另一個人，只用擠牛乳那麼短的片刻培養慈心。佛陀為什麼在經中把後者的果益說得更大？慈心是願眾生安好，不是用祝福代替餓著的人需要的飯。");
 one("兩本都在舍衛國說法，巴利早、中、晚各百鍋；漢譯各三百釜，明說惠施眾生。原典數字分開，不作財富或功德量表。","兩本都在舍衛國說法。巴利本說早、中、晚各一百鍋；漢譯說各三百釜，也就是三百口鍋，送食物給眾生。");
 one("想像兩位不同的人：一位三時大量送食，另一位短暫修慈。巴利在上午、中午、傍晚各說一次慈心；漢譯明說向一切眾生，不逐一指定三時。兩本都以慈心比較大量施食的果益，不等於取消食物或實測捐贈效益。","一個人大量施食，另一個人短暫修慈；兩本都以後者比較前者的果益。巴利分別提到早、中、晚修慈；漢譯則說向一切眾生修慈，沒有逐一指定三個時段。");
 one("巴利勸讓慈心解脫成為常常修習、熟習且穩固的修行；漢譯勸向一切眾生修慈，即使短至擠牛乳片刻。經文沒有給出秒數或能換多少食物的數值。","片刻也可以開始。巴利勸讓慈心解脫成為常常修習、熟習且穩固的修行；漢譯勸向一切眾生修慈，即使短至擠牛乳的片刻。");
 const mettaLimit="果益比較屬經文宗教表述，不是量化功德、改善身體健康的實驗或捐款兌換率。不以虛構食物數或祝願次數代表功德。操作呈現各本數字與想像中的練習範圍，不測心念或療效。";
 one('<p class="note">'+mettaLimit+'</p>','<p class="note">果益是古經的宗教敘述；我們可以探索慈心的意義，但不計算功德或宣稱療效。</p>');
 one("想像你管理兩本古經的施食及慈心時間表。先選傳本，再送出食物、安排或撤回慈心時段；換傳本會保留各自的示意進度。沒有共同功德計分。這是現代操作，不代表真的送餐或修習。","試著送完一天的三餐，再想想：除了提供食物，你心裡也願誰過得好？兩件事可以一起做，不必選邊站。");
 const versionStart='<div class="controls"><button type="button" data-pot-version="pali">',versionEnd='<h3>一、送餐時間表</h3>';
 const x=html.indexOf(versionStart),y=html.indexOf(versionEnd,x);
 if(x<0||y<=x)throw Error("R9_READER_METTA_VERSION");
 const edition=html.slice(x,y),split=edition.indexOf('<p id="pot-version-text"');
 if(split<0)throw Error("R9_READER_METTA_CURRENT");
 const variantButtons=edition.slice(0,split),current=edition.slice(split);
 html=html.slice(0,x)+current+html.slice(y);
 const practiceStart='<h3>二、慈心修習的時間安排</h3>',practiceEnd='<h3>三、想像祝願的對象</h3>';
 const p=html.indexOf(practiceStart),q=html.indexOf(practiceEnd,p);
 if(p<0||q<=p)throw Error("R9_READER_METTA_PRACTICE");
 const schedule=html.slice(p,q);
 html=html.slice(0,p)+html.slice(q);
 one('<h3>一、送餐時間表</h3>','<h3>1. 送出一天的食物</h3>');
 one('<h3>三、想像祝願的對象</h3><p>範圍變化只是現代比喻，不是古經所列的修習階梯。</p>','<h3>2. 把注意力放到更多的人</h3><p class="reader-cue">想像一位熟悉的人，願他少一點苦；接著也想想不熟悉或與你意見不同的人。這是現代練習提示，並非古經所列的修習階梯。</p>');
 one('id="pot-expand">擴大祝願對象','id="pot-expand">再想到更多人');
 one('id="pot-shrink">縮回祝願範圍','id="pot-shrink">回到前一個範圍');
 one('id="pot-reset">重新探索兩個傳本','id="pot-reset">重新開始');
 one('<p class="result" id="pot-kind-result" role="status"></p></div><div id="pot-static-comparison"','<p class="result" id="pot-kind-result" role="status"></p><details id="pot-edition-options" class="story-subbox"><summary>深入比較：切換傳本及慈心時段</summary>'+variantButtons+schedule+'</details></div><details id="pot-reading-details" class="story-subbox"><summary>不操作也能讀：兩本原典的完整比較</summary><div id="pot-static-comparison"');
 one('<p>兩本共同勸修慈心，但各本宗教果益的表述、施食數字及修習時段不可合成同一張功德量表；不能取代實際施食，也不是現代心理學或醫療成效，沒有規定擠牛乳必須花幾秒。</p></div></div><div id="s-metta"','<p>兩本共同勸修慈心，但各本宗教果益的表述、施食數字及修習時段不可合成同一張功德量表；不能取代實際施食，也不是現代心理學或醫療成效，沒有規定擠牛乳必須花幾秒。</p><p>'+mettaLimit+'</p></div></details></div><div id="s-metta"');
 one("試著送完一天的三餐，再想想：除了提供食物，你心裡也願誰過得好？兩件事可以一起做，不必選邊站。","試著送出一天的食物，再打開祝願圖：除了給人食物，也願所有眾生安好。兩件事可以一起做，不必選邊站。");
 one("<h3>2. 把注意力放到更多的人</h3><p class=\"reader-cue\">想像一位熟悉的人，願他少一點苦；接著也想想不熟悉或與你意見不同的人。這是現代練習提示，並非古經所列的修習階梯。</p>","<h3>2. 願一切眾生安好</h3><p class=\"reader-cue\">《雜阿含》1253 明說向一切眾生修慈心；SN 20.4 勸持續培養慈心，兩本都未列親疏階梯。打開祝願圖，所有方向同時亮起；圖形是現代示意，不是這兩經規定的步驟。</p>");
 one("id=\"pot-expand\">再想到更多人","id=\"pot-expand\">打開全體眾生祝願圖");
 one("id=\"pot-shrink\">回到前一個範圍","id=\"pot-shrink\">關閉祝願圖");
 one("另有下方祝願範圍示意","另有不分親疏的全體眾生祝願圖");
 one("<circle cx=\"160\" cy=\"164\" r=\"7\" fill=\"#e0bb78\"/>","<circle cx=\"160\" cy=\"164\" r=\"7\" fill=\"#e0bb78\"/><g id=\"pot-world\" opacity=\".25\" aria-hidden=\"true\"><circle cx=\"160\" cy=\"126\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"187\" cy=\"137\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"198\" cy=\"164\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"187\" cy=\"191\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"160\" cy=\"202\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"133\" cy=\"191\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"122\" cy=\"164\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/><circle cx=\"133\" cy=\"137\" r=\"5\" fill=\"#e0bb78\" stroke=\"#805a32\" stroke-width=\"1\"/></g>");
 one(">祝願範圍示意</text>",">不分親疏・全體眾生</text>");
 one("</details></div><div id=\"s-velama\"","</details><p id=\"velama-story-bridge\">剛才的餐盤能否送達，是生活中看得見的結果。古經接下來問得更遠：就算送出八萬四千件財物，布施是不是修行的全部？</p><p><a class=\"button secondary\" href=\"#ladder\">繼續故事：大布施之後</a></p></div><div id=\"s-velama\"");
 one("<h2>不只是送出財物，還要怎樣修行？</h2><p>","<h2>不只是送出財物，還要怎樣修行？</h2><p>送完一餐，不代表自己所有的煩惱都消失了。隨藍故事從巨量施予接著談歸依、守戒、慈心與深入觀察。把這段和前面的送餐情境連在一起讀，就能看出古經的提問已從如何布施轉到如何修行。</p><p>");
 one("慈心 gandhohanamattampi 不強定秒數；末項一彈指。","即使只有片刻的慈心（巴利原詞 gandhohanamattampi），也不強定秒數；末項一彈指。");
 return before+html+after;
}

function installTopicFinder(doc=document){
 const input=doc.getElementById("r9-topic-search"),clear=doc.getElementById("r9-topic-search-clear"),status=doc.getElementById("r9-topic-search-status"),nav=doc.querySelector('#r9-topics nav[aria-label="\u5168\u90e8\u95b1\u8b80\u4e3b\u984c"]');
 if(!input||!clear||!status||!nav)return;
 // Search hints for existing routes only: descriptive synonyms and explicitly cited source numbers, not new doctrinal claims or a full-text corpus.
 const hints={
  "./index.html#arrow-story":["\u672a\u7b54\u554f\u984c \u7121\u8a18 \u5341\u554f","mn63 ma221"],
  "./index.html#raft-story":["\u86c7\u55bb \u7b4f\u55bb \u6728\u7b4f \u904e\u6cb3 \u57f7\u53d6","mn22 ma200"],
  "./index.html#footprints":["\u5927\u8c61\u8173\u5370 \u5c0f\u8c61\u8de1\u55bb","mn27 ma146"],
  "./index.html#elephant":["\u76f2\u4eba\u6478\u8c61 \u898b\u89e3\u4e4b\u722d","ud6.4 da30"],
  "./index.html#salt":["\u9e7d\u6c34 \u9e7d\u584a \u696d\u5831 \u679c\u5831","an3.100 ma11"],
  "./index.html#four":["\u5584\u60e1\u696d\u5831 \u884c\u70ba\u8207\u679c\u5831","mn136 ma171"],
  "./index.html#seven":["\u4eba\u751f\u5dee\u7570 \u9577\u58fd \u77ed\u58fd \u591a\u75c5 \u8ca7\u5bcc \u696d\u5831","mn135 ma170"],
  "./index.html#ten":["\u5341\u5584 \u5341\u4e0d\u5584 \u8eab\u53e3\u610f \u6e05\u6de8","an10.176 mn41"],
  "./merit.html#story":["\u96a8\u85cd\u7d93 \u5e03\u65bd\u529f\u5fb7 \u4f9b\u990a \u7121\u5e38","an9.20 ma155"],
  "./merit.html#metta":["\u6148\u611b \u6148\u5fc3\u4fee\u7fd2 \u5168\u9ad4\u773e\u751f","sn20.4 sa1253"],
  "./merit.html#robe":["\u5927\u611b\u9053 \u77bf\u66c7\u5f4c \u65bd\u8863 \u50e7\u773e","mn142 ma180"],
  "./merit.html#monopoly":["\u963b\u7919\u5e03\u65bd \u4f9b\u990a","an3.57 sa95"],
  "./merit.html#ancestors":["\u4ea1\u89aa \u53bb\u4e16\u89aa\u65cf \u4ea1\u8005","an10.177 sa1041"],
  "./merit.html#king":["\u6ce2\u65af\u533f\u738b \u5e03\u65bd\u679c\u76ca","sn3.24 sa1145"],
  "./merit.html#myths":["\u696d\u5831 \u75c5\u75db \u82e6\u53d7 \u610f\u5716","sn36.21 an6.63"],
  "./history.html#four":["\u56db\u5927\u6559\u6cd5 \u56db\u5927\u6559\u8aaa","dn16 an4.180 da2"],
  "./history.html#drum":["\u6728\u6954 \u53e4\u9f13 \u4fee\u88dc","sn20.7 sa1258"],
  "./history.html#teacher":["\u8003\u5bdf\u8001\u5e2b \u8abf\u67e5\u5c0e\u5e2b","mn47 ma186"],
  "./history.html#kalama":["\u4f3d\u85cd\u7d93 \u8caa\u778b\u7661 \u8caa\u55d4\u75f4 \u56db\u5b89\u7a69","an3.65 ma16"],
  "./history.html#rahula":["\u5984\u8a9e \u8aaa\u8b0a \u53cd\u7701 \u660e\u93e1","mn61 ma14"],
  "./history.html#eight-thoughts":["\u516b\u5927\u4eba\u5ff5 \u5c11\u6b32 \u77e5\u8db3","an8.30 ma74"],
  "./history.html#four-truths":["\u82e6\u96c6\u6ec5\u9053 \u521d\u8f49\u6cd5\u8f2a \u9e7f\u91ce\u82d1 \u4e09\u8f49\u5341\u4e8c\u884c","sn56.11 sa379"],
  "./history.html#five-aggregates":["\u7121\u6211 \u975e\u6211 \u7121\u5e38 \u4e94\u9670 \u8272\u53d7\u60f3\u884c\u8b58","sn22.59 sa34"],
  "./history.html#dependent-origination":["\u5341\u4e8c\u56e0\u7de3 \u5341\u4e8c\u652f \u7121\u660e \u8001\u6b7b \u6b64\u6709\u6545\u5f7c\u6709","sn12.2 sa298 sa296 sa299"],
  "./history.html#eightfold-path":["\u516b\u652f\u6b63\u9053 \u6b63\u898b \u6b63\u601d\u60df \u6b63\u8a9e \u6b63\u696d \u6b63\u547d \u6b63\u7cbe\u9032 \u6b63\u5ff5 \u6b63\u5b9a","sn45.8 sa783 sa784 ma189"],
  "./history.html#successor-c00-025-r9-01":["\u5584\u77e5\u8b58 \u5584\u53cb \u534a\u68b5\u884c","sn45.2 sa768 sa726"],
  "./history.html#mindfulness-four":["\u5ff5\u8655 \u6b63\u5ff5 \u8eab\u53d7\u5fc3\u6cd5 \u547c\u5438 \u89c0\u5bdf\u611f\u53d7","mn10 ma98"],
  "./history.html#jhana-similes":["\u521d\u79aa \u4e8c\u79aa \u4e09\u79aa \u56db\u79aa \u79aa\u5b9a \u5c0b\u4f3a","mn39 ma98 dn33 da9"],
  "./history.html#sense-middle":["\u4e16\u9593\u7a7a \u7a7a\u6027 \u6211\u6240 \u516d\u8655 \u516d\u6839 \u4e2d\u9053 \u6709\u7121 \u6b63\u898b","sn35.85 sa232 sn12.15 sa301"],
  "./history.html#quest-trail":["\u8056\u6c42\u7d93 \u7f85\u6469\u7d93 \u6c42\u9053 \u5169\u4f4d\u8001\u5e2b","mn26 ma204"],
  "./history.html#two-arrows":["\u4e8c\u7bad \u82e6\u53d7 \u5fc3\u82e6 \u8eab\u9ad4\u75bc\u75db \u611f\u53d7","sn36.6 sa470"],
  "./history.html#leaks-workbench":["\u8af8\u6f0f \u7169\u60f1 \u5982\u7406\u4f5c\u610f \u4e03\u89ba\u652f","mn2"],
  "./history.html#patience-workshop":["\u751f\u6c23 \u778b\u605a \u55d4\u605a \u4e0d\u778b \u5fcd\u8010 \u8a00\u8a9e \u885d\u7a81","mn21 ma193"],
  "./history.html#china":["\u516d\u65b9 \u5584\u751f\u7d93 \u89aa\u5b50 \u592b\u59bb \u670b\u53cb \u5e2b\u751f \u4eba\u969b\u95dc\u4fc2","dn31 da16 ma135"],
 };
 const normalize=value=>value.normalize("NFKC").toLowerCase();
 const groups=[...nav.children].map(node=>({node,links:[...node.querySelectorAll("a")].map(a=>{const [words,codes]=hints[a.getAttribute("href")]||["",""];return {a,key:normalize(node.querySelector("h3").textContent+" "+a.textContent+" "+words),codes:new Set(codes.split(" ").filter(Boolean))}})}));
 const number=/^(?:dn|mn|sn|an|ma|sa|da|ud)\d+(?:\.\d+)?$/;
 input.placeholder="\u4f8b\u5982\uff1a\u7121\u6211\u3001\u82e6\u96c6\u6ec5\u9053\u3001MN 26";
 function update(){
  const terms=normalize(input.value).replace(/\b(dn|mn|sn|an|ma|sa|da|ud)\s+(?=\d)/g,"$1").replace(/(\d)\s*\.\s*(?=\d)/g,"$1.").replace(/[\u3001,;]+/g," ").trim().split(/\s+/).filter(Boolean);
  let count=0;
  for(const group of groups){let visible=0;for(const {a,key,codes} of group.links){const show=terms.every(t=>number.test(t)?codes.has(t):key.includes(t));a.hidden=!show;if(show)visible++}group.node.hidden=visible===0;count+=visible}
  status.textContent=terms.length?(count?"\u627e\u5230 "+count+" \u500b\u4e3b\u984c\u3002":"\u6c92\u6709\u7b26\u5408\u7684\u4e3b\u984c\uff0c\u8a66\u8a66\u8f03\u77ed\u7684\u95dc\u9375\u5b57\u3002"):"\u9078\u64c7\u60f3\u8b80\u7684\u4e3b\u984c\uff0c\u4e5f\u53ef\u4ee5\u76f4\u63a5\u641c\u5c0b\u3002";
  status.textContent+="\u641c\u5c0b\u6a19\u984c\u3001\u5e38\u7528\u8a5e\u53ca\u90e8\u5206\u7d93\u865f\uff0c\u4e0d\u662f\u5168\u6587\u641c\u5c0b\u3002";
  clear.disabled=!input.value;
 }
 function reset(){input.value="";update();input.focus()}
 input.addEventListener("input",update);clear.addEventListener("click",reset);input.addEventListener("keydown",event=>{if(event.key==="Escape"&&input.value){event.preventDefault();reset()}});update();
}

function buildIntegratedMigration(args){
 const s01=buildFourSection(args),s02=buildS02Migration(args),s05=buildS05Migration(args),s03=buildTeacherSection(args),other=buildFirstAndMeritSections(args),s04=buildKalamaSection(args),velama=buildVelamaSection(args),everyday=buildEverydaySections(args),continuation=buildContinuation(args),vinaya=buildVinayaSection(args),ten=buildTenDeeds(args),money=buildMoneySection(args),sima=buildSimaSection(args),quorum=buildQuorumSection(args),brahma=buildBrahmaSection(args),fruit=buildFruitSection(args),cases=buildMeritCases(args),practice=buildMeritPractice(args),truth=buildTruthSection(args),anatta=buildAnattaSection(args),dependent=buildDependentSection(args),eightfold=buildPathSection(args),mindfulness=buildMindfulnessSection(args),jhana=buildJhanaSection(args),invitation=buildInvitationSection(args),women=buildWomenSection(args),retreat=buildRetreatSection(args),admonition=buildAdmonitionSection(args),training=buildTrainingSection(args),lab=buildLabSection(args),six=buildSixDirections(args),copy=buildTransmissionSection(args),food=buildFoodSection(args),senseMiddle=buildSenseMiddleSection(args),council=buildCouncilDesk(args),patience=buildPatienceWorkshop(args),quest=buildQuestTrail(args),arrows=buildTwoArrowsSection(),eightThoughts=buildEightThoughts(),leaks=buildLeaksWorkbench();
 const body=(html,id)=>{const begin=html.indexOf('<section id="'+id+'"');const end=html.lastIndexOf("</main>");need(begin>=0&&end>begin,"INTEGRATED_SECTION "+id);return html.slice(begin,end)};
 const convert=(source,id,key)=>{
   const lines=source.split("\n"),kept=lines.filter(l=>!l.includes('$("#r9-theme")')&&!l.includes('allNodes("[data-r9-font]")')&&!l.includes('document.documentElement.classList.add("enhanced")'));
   need(lines.length-kept.length===3,"INTEGRATED_SHARED_CONTROLS "+key);
   const old='const $=s=>document.querySelector(s),allNodes=s=>[...document.querySelectorAll(s)];';
   need(kept.join("\n").includes(old),"INTEGRATED_SELECTOR "+key);
   return kept.join("\n").replace(old,'const root=document.getElementById("'+id+'");if(!root)return;const $=s=>root.querySelector(s),allNodes=s=>[...root.querySelectorAll(s)];').replaceAll("r9-completion","r9-completion-"+key);
 };
 const components={s01,s02,s03,s04,s05,other,velama,everyday,continuation,vinaya,ten,money,sima,quorum,brahma,fruit,cases,practice,truth,anatta,dependent,eightfold,mindfulness,jhana,invitation,women,retreat,admonition,training,lab,six,copy,food,senseMiddle,council,patience,quest,arrows,eightThoughts,leaks};
 const scripts=Object.entries(components).map(([name,part])=>name==="s02"?convert(part["s02.js"],"drum","s02"):name==="s05"?convert(part["s05.js"],"rahula","s05"):name==="s03"?onceReplace(part.script,'const root=document.getElementById("teacher");','const root=document.getElementById("teacher");if(!root)return;'):part.script);
 const controls='<div class="controls js-only" role="group" aria-label="閱讀設定"><button id="r9-theme" type="button" aria-pressed="false">淺色主題</button><span id="r9-theme-status" role="status">目前：深色主題</span><button type="button" data-r9-font="20" aria-label="20px 字級" aria-pressed="true">20px</button><button type="button" data-r9-font="24" aria-label="24px 字級" aria-pressed="false">24px</button><button type="button" data-r9-font="28" aria-label="28px 字級" aria-pressed="false">28px</button></div>';
 const nav=buildScopedNavigation([{"href":"./index.html#other-stories","label":"第一篇・故事"},{"href":"./index.html#arrow-story","label":"毒箭"},{"href":"./index.html#raft-story","label":"蛇筏"},{"href":"./index.html#footprints","label":"象跡"},{"href":"./index.html#elephant","label":"摸象"},{"href":"./index.html#salt","label":"鹽喻"},{"href":"./index.html#four","label":"四類與反例"},{"href":"./index.html#seven","label":"人生七問"},{"href":"./index.html#angulimala","label":"指鬘停步"},{"href":"./index.html#ten","label":"十善業"},{"href":"./index.html#brahma-net","label":"先後與因果"},{"href":"./index.html#path","label":"國王的難題"},{"href":"./merit.html#metta","label":"慈心"},{"href":"./merit.html#robe","label":"贈衣"},{"href":"./merit.html#monopoly","label":"不壟斷布施"},{"href":"./merit.html#ancestors","label":"亡者布施"},{"href":"./merit.html#king","label":"國王兩問"},{"href":"./merit.html#myths","label":"病痛、意向與布施"},{"href":"./merit.html#practice","label":"日常修福與法施"},{"href":"./merit.html#story","label":"第二篇・隨藍"},{"href":"./merit.html#worship","label":"花供養"},{"href":"./history.html#four","label":"第三篇・查驗"},{"href":"./history.html#drum","label":"古鼓"},{"href":"./history.html#teacher","label":"導師"},{"href":"./history.html#kalama","label":"伽藍"},{"href":"./history.html#rahula","label":"羅睺羅"},{"href":"./history.html#eight-thoughts","label":"大人八念"},{"href":"./history.html#transmission","label":"異文保存"},{"href":"./history.html#council-desk","label":"結集案卷"},{"href":"./history.html#four-truths","label":"四諦三轉"},{"href":"./history.html#five-aggregates","label":"五面觀察窗"},{"href":"./history.html#dependent-origination","label":"緣起十二扇窗"},{"href":"./history.html#eightfold-path","label":"八正道與群組訊息"},{"href":"./history.html#mindfulness-four","label":"四念住觀察窗"},{"href":"./history.html#jhana-similes","label":"四禪譬喻"},{"href":"./history.html#branches","label":"共同律制"},{"href":"./history.html#vinaya-retreat-comparison","label":"安居聯繫"},{"href":"./history.html#vinaya-admonition-comparison","label":"半月教誡"},{"href":"./history.html#vinaya-training-comparison","label":"學戒與授具"},{"href":"./history.html#vinaya-invitation-comparison","label":"安居後自恣"},{"href":"./history.html#women","label":"婆蹉六問"},{"href":"./history.html#china","label":"善生六方禮"},{"href":"./history.html#food-table","label":"供餐查證"},{"href":"./history.html#sense-middle","label":"六扇窗與正見"},{"href":"./history.html#patience-workshop","label":"鋸喻與回信工作室"},{"href":"./history.html#quest-trail","label":"聖求與兩位老師"},{"href":"./history.html#two-arrows","label":"兩箭與三種感受"},{"href":"./history.html#leaks-workbench","label":"七種斷漏方法"},{"href":"./history.html#lab","label":"查證工作台"},{"href":"./history-research.html#four-authority","label":"原典研究"}]);
 const shell=(title,main,js=false)=>{const social=title.startsWith("第一篇｜")?"social-index.png":title.startsWith("第二篇｜")?"social-merit.png":title.startsWith("第三篇｜")?"social-history.png":title.startsWith("共同早期經律｜")?"social-history-research.png":null;need(social,"INTEGRATED_SOCIAL_PAGE");const firstId=main.match(/<section id="([^"]+)"/)?.[1];need(firstId,"NAV_READING_START");const entry={
  "social-index.png":["other-stories","有人說：「這是老師親口講的。」你會直接相信嗎？從一則故事開始，再追到不同傳本。","開始讀故事"],
  "social-merit.png":["story","同樣是送出食物，為什麼經文還談到用心與修行？先跟著隨藍的故事探索。","開始隨藍故事"],
  "social-history.png":["four","有人帶來一段自稱佛說的話。你能從哪裡查起？先試第一個查證案，再自行選主題。","開始第一個查證案"],
  "social-history-research.png":["library","想知道一段教法出自哪部經？從原典索引找經號、共同內容與各本差異。","開始查原典"]
 }[social];need(entry&&firstId===entry[0],"NAV_ENTRY_ROUTE "+firstId);return '<!DOCTYPE html>\n<html lang="zh-Hant-TW" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta property="og:image" content="'+social+'"><title>'+esc(title)+'</title><link rel="stylesheet" href="assets/history/history.css"><style id="r9-entrance-style">#r9-preview-note{padding:.35em .65em;margin:.4em 0 .6em}#r9-quick-nav a,#r9-topics nav a{display:inline-flex;align-items:center;min-height:48px;min-width:48px;overflow-wrap:anywhere}#three-door,#dhamma-door{display:inline-flex;align-items:center;min-height:48px;min-width:44px;padding:.35em .6em;margin:.25em .4em .25em 0;box-sizing:border-box}#r9-quick-nav{row-gap:4px}#r9-return-bar{position:sticky;top:0;z-index:30;background:var(--surface);border-block:1px solid var(--line);padding-top:env(safe-area-inset-top,0px)}#r9-return-bar a{display:flex;align-items:center;justify-content:center;min-height:48px;min-width:48px;width:max-content;max-width:100%;margin:auto;padding:0 .75em;color:var(--ink);font-size:max(16px,.86em);font-weight:750}#r9-return-bar a:focus-visible{outline-offset:-4px}@media print{#r9-return-bar{display:none}}'+(social==="social-history.png"?'#teacher .drawer-box p.small{color:var(--ink);background-color:var(--surface);padding:.35em .5em;border-radius:6px}':'')+'</style>'+'<script defer src="r9-history.js"></script></head><body data-r9-mode="'+(js?'stories':'research')+'"><a class="skip" href="#'+esc(firstId)+'">直接跳到第一段內容</a><main id="main"><div class="container"><p class="note" id="r9-preview-note">測試預覽版｜尚未正式發布，歡迎試讀。</p><h1 id="r9-page-start" tabindex="-1">'+esc(title)+'</h1><p class="story-lead" id="r9-page-intro">'+esc(entry[1])+'</p><p><a class="button" id="r9-start-reading" href="#'+esc(firstId)+'">'+esc(entry[2])+'</a></p>'+controls+nav+'</div><nav id="r9-return-bar" aria-label="篇章返回捷徑"><a href="#r9-page-start">回導覽與閱讀設定</a></nav>'+main+'<footer class="container"><p><a class="button secondary" id="r9-back-to-start" href="#r9-page-start">回到篇章入口與閱讀設定</a></p></footer></main></body></html>\n';};
 const mergedScript="("+installReadingSettings.toString()+")();\n("+installTopicFinder.toString()+")();\ndocument.documentElement.dataset.r9ReadingReady=\"true\";\nif(document.body.dataset.r9Mode===\"stories\"){\n"+scripts.join("\n")+"\ndocument.documentElement.dataset.r9Ready=\"true\";\n}else if(document.body.dataset.r9Mode===\"research\"){\n("+installScopedLibrarySearch.toString()+")();\n}\ndocument.documentElement.classList.add(\"enhanced\");\n";
 const story=s01.story+body(s02["history.html"],"drum").replaceAll("r9-completion","r9-completion-s02")+s03.story+s04.story+body(s05["history.html"],"rahula").replaceAll("r9-completion","r9-completion-s05")+eightThoughts.story+copy.story+council.story+vinaya.story.replace(/<\/div><\/section>$/,()=>truth.story+anatta.story+dependent.story+eightfold.story+mindfulness.story+jhana.story+money.story+sima.story +quorum.story +retreat.story+admonition.story+training.story+invitation.story+'</div></section>')  +six.story+food.story+senseMiddle.story+patience.story+quest.story+arrows.story+leaks.story+women.story+lab.story+'<section id="library" class="chapter theme-archive"><div class="container"><h2>回到原典</h2><p>從完整的共同命題索引查閱每項實際傳承、原典段落、版本異文與限制。</p><p><a id="history-library-door" class="button secondary" href="./history-research.html#library">開啟已遷移共同經律原典索引</a></p></div></section>';
 const research=s01.research+body(s02["history-research.html"],"drum-parallels")+s03.research+s04.research+body(s05["history-research.html"],"rahula-reflection")+eightThoughts.research+other.research+velama.research+everyday.research+continuation.research+vinaya.research+ten.research+money.research+sima.research+quorum.research+brahma.research+fruit.research+cases.research+practice.research+truth.research+anatta.research+dependent.research+eightfold.research+mindfulness.research+jhana.research+invitation.research+women.research+retreat.research+admonition.research+training.research+six.research+food.research+senseMiddle.research+copy.research+council.research+patience.research+quest.research+arrows.research+leaks.research+lab.research;
 const registry=projectR9Registries(args);
 auditIntegratedComponentSources(components,registry.core);
 const outputs={"index.html":shell("第一篇｜看見的不是全部",other.firstBody+everyday.first+continuation.index+ten.first+brahma.first+fruit.first+'<section id="kalama-story" class="chapter theme-storybook"><div class="container"><h2>每個老師都說自己是對的？</h2><p>'+esc(projectQualifiedClaim(K,KW).story)+'</p>'+renderStoryWitnessLinks(projectQualifiedClaim(K,KW),{"E07-AN3.65":"3.1"})+'<p><a href="./history.html#kalama">操作社區物資分配</a> · <a href="./history-research.html#kalama-context">AN 3.65／MA 16 原典與異文</a></p></div></section>',true),"merit.html":shell("第二篇｜供養與實際修行",velama.story+everyday.merit+continuation.merit+other.meritBody+cases.merit+practice.merit,true),"history.html":shell("第三篇｜共同早期經律探索",story,true),"history-research.html":shell("共同早期經律｜原典對讀",buildScopedLibrary(research,registry.core)+research),"r9-history.js":mergedScript};
 buildLegacyDoors(outputs,{"index.html":args.indexHtml,"merit.html":args.meritHtml,"history.html":args.historyHtml,"history-research.html":args.historyResearchHtml},legacyDoorRoutes);
 buildLegacyResearchDoors(outputs,args.historyResearchHtml,registry);
 buildArchiveBookmarkDoors(outputs,args.historyResearchHtml,args.archive,registry);
 for(const name of ["index.html","merit.html","history.html","history-research.html"])outputs[name]=refineReaderPage(outputs[name],name);
 const urlReview=auditLegacyUrlIsolation(args.legacyUrls,outputs,args.scopePlan,args.claims,args.evidence);
 const relocated=urlReview.filter(r=>r.route==="RELATED_CORE_READING").length,archived=urlReview.filter(r=>r.route==="ARCHIVE_ONLY").length;
 outputs["history-research.html"]=onceReplace(outputs["history-research.html"],"舊連結清冊保存，不自動准入舊文獻。","舊網址清冊保留於版本紀錄。"+relocated+"筆有重新核對的精確早期原典閱讀入口（不等同舊翻譯、鏡像或整份證據卡）；"+archived+"筆舊網址僅保存，不自動恢復舊網址或原文；另有網站入口及分享圖定位，分享圖待新版驗收。請從共同原典索引查閱各命題及其獨立見證。");
 for(const [name,html] of Object.entries(outputs).filter(([n])=>n.endsWith(".html"))){
  assertNoLegacyRestoration(html);if(name!=="history-research.html")assertStoryScopeIsolation(html,name);const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);need(new Set(ids).size===ids.length,"INTEGRATED_DUPLICATE_IDS "+name);
  for(const m of html.matchAll(/href="(?:\.\/)?((?:index|merit|history|history-research)\.html)?#([^"]+)"/g)){const dest=m[1]||name;need(outputs[dest]?.includes('id="'+m[2]+'"'),"INTEGRATED_BROKEN_LINK "+m[0]);}
 }
 assertResearchOnlyNoteIsolation(mergedScript,"r9-history.js");
 outputs["history-research.html"]=tagResearchSupplementLinks(outputs["history-research.html"],R9_CORE_CLAIMS);
 auditAdmittedOutputLinks(outputs,R9_CORE_EVIDENCE,R9_CORE_CLAIMS);
 need(!mergedScript.includes("localStorage")&&!mergedScript.includes("recordTicket(")&&!mergedScript.includes("心經")&&!mergedScript.includes("碑銘"),"INTEGRATED_UNREVIEWED_JS");
 return outputs;
}

export { auditAdmittedOutputLinks, assertStoryScopeIsolation, projectR9Registries, validateCoreResearchCards, validateSourceArchive, projectQualifiedClaim, renderQualifiedClaim, renderArchiveReference, assertNoLegacyRestoration, runScopeMigrationChecks, buildS02Migration, buildS05Migration, buildIntegratedMigration, parseLegacyScopeDecisions, auditLegacyUrlIsolation, makeFourDeskModel, deskCases };
