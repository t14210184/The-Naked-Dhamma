// GitHub-derived current state. This script never pushes a commit, merges, or deploys.
const REPO = "t14210184/The-Naked-Dhamma", CONTROL_ISSUE = 11;
const ROOT = "/repos/" + REPO, CONTROL_PATH = ROOT + "/issues/" + CONTROL_ISSUE;
const prPath = n => ROOT + "/pulls/" + n;
const POINTER_BEGIN = "<!-- ACTIVE_WORKSTREAM_BEGIN -->", POINTER_END = "<!-- ACTIVE_WORKSTREAM_END -->";
const BEGIN = "<!-- WORK_PROGRESS_LIVE_BEGIN -->", END = "<!-- WORK_PROGRESS_LIVE_END -->";
const SHA = /^[0-9a-f]{40}$/;
const EXPECTED = ["browser-check", ...["chromium", "webkit"].flatMap(e => [0,1,2,3].map(b => "history-browser (" + e + ", " + b + ")"))];
const check = (ok, msg) => { if (!ok) throw Error(msg); };
const md = x => String(x ?? "").replace(/[\r\n]+/g," ").replace(/[&<>]/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[k])).replace(/[\\[\]|*_~\x60]/g,"\\$&").slice(0,600);
const link = (label,path) => "["+md(label)+"](https://github.com/"+REPO+path+")";

function pointer(issue) {
  check(issue.number===CONTROL_ISSUE&&issue.state==="open"&&!issue.pull_request,"Invalid or closed control issue");
  const body=issue.body||"";
  check(body.split(POINTER_BEGIN).length===2&&body.split(POINTER_END).length===2&&body.indexOf(POINTER_BEGIN)<body.indexOf(POINTER_END),"Invalid pointer markers");
  const section=body.slice(body.indexOf(POINTER_BEGIN)+POINTER_BEGIN.length,body.indexOf(POINTER_END)).trim();
  const m=section.match(/^```json\s*\n([\s\S]*?)\n```$/);
  check(m,"Invalid pointer JSON block");
  const x=JSON.parse(m[1]),a=x.active;
  check(x.schema===1&&x.repository===REPO&&a&&Number.isSafeInteger(a.pr)&&a.pr>0&&a.pr!==CONTROL_ISSUE&&typeof a.head_ref==="string"&&a.head_ref.length>0&&typeof a.base_ref==="string"&&a.base_ref.length>0&&a.profile==="history-r8","Unsupported or missing active workstream");
  return {pr:a.pr,head_ref:a.head_ref,base_ref:a.base_ref,profile:a.profile};
}
const samePointer=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function eligible(p, head, target) {
  return p.number===target.pr && p.state==="open" && p.head?.repo?.full_name===REPO && p.head?.ref===target.head_ref &&
    p.base?.repo?.full_name===REPO && p.base?.ref===target.base_ref && SHA.test(p.head?.sha ?? "") && p.head.sha===head;
}
function coverage(tsv) {
  const [header,...rows]=tsv.trimEnd().split(/\r?\n/), cols=header.split("\t");
  const i=cols.indexOf("input_id"), v=cols.indexOf("verification_state");
  check(i>=0&&v>=0,"Coverage schema changed");
  const ids=new Set(), counts=Object.create(null); let legacy=0;
  for(const line of rows.filter(Boolean)) {
    const row=line.split("\t");
    check(row.length===cols.length&&row[i],"Malformed coverage row");
    if(!row[i].startsWith("SRC-")) { legacy++; continue; }
    check(!ids.has(row[i])&&row[v],"Duplicate unit or missing state "+row[i]);
    ids.add(row[i]); counts[row[v]]=(counts[row[v]]||0)+1;
  }
  check(ids.size===885,"Precise unit baseline mismatch: "+ids.size);
  return {total:ids.size,counts,legacy};
}
// Parse declarations, not citation occurrences. Never execute registry code with a write token.
function registry(text,kind) {
  const prefix=kind==="claim"?"export const CLAIMS = [":"export const EVIDENCE_ITEMS = [";
  check(text.includes(prefix),"Registry declaration missing");
  const part=text.slice(text.indexOf(prefix)+prefix.length);
  const pat=kind==="claim"?/^ *\{? *"?id"?\s*:\s*"(C\d{2}-\d{3}[A-Z]?)"/gm:/^ *\{? *"?id"?\s*:\s*"(E\d+[A-Z]?)"/gm;
  const ids=[...part.matchAll(pat)].map(m=>m[1]);
  check(ids.length>0&&new Set(ids).size===ids.length,"Invalid registry IDs");
  return ids.length;
}
function coreRegistry(text,kind){
  const marker=kind==="claim"?"export const R9_CORE_CLAIMS = ":"export const R9_CORE_EVIDENCE = ";
  const from=text.indexOf(marker);if(from<0)return null;
  const end=text.indexOf("\n];",from);check(end>from,"R9 core registry declaration malformed");
  const rows=JSON.parse(text.slice(from+marker.length,end+2)),ids=new Set();
  for(const r of rows){check(typeof r.id==="string"&&!ids.has(r.id)&&r.scopeStatus==="CORE"&&r.scopeReview==="R9_ADMITTED","R9 core row invalid");ids.add(r.id)}
  return rows.length;
}
function qaState(jobs) {
  const results=EXPECTED.map(name=>{
    const j=jobs.filter(x=>x.name===name).sort((a,b)=>Number(b.id)-Number(a.id))[0];
    return {name,id:j?.id??null,state:!j?"unknown":j.status==="completed"?(j.conclusion||"unknown"):"pending"};
  });
  const counts={success:0,failure:0,pending:0,unknown:0,other:0};
  for(const j of results) counts[Object.hasOwn(counts,j.state)?j.state:"other"]++;
  return {total:EXPECTED.length,counts,results};
}
function currentRun(runs,head,pr,runId=null) {
  return runs.filter(r=>r.head_sha===head&&r.event==="pull_request"&&
    (runId!==null?Number(r.id)===runId&&(!r.pull_requests?.length||r.pull_requests.some(p=>p.number===pr)):r.pull_requests?.some(p=>p.number===pr)))
    .sort((a,b)=>Number(b.run_number)-Number(a.run_number)||Number(b.run_attempt)-Number(a.run_attempt))[0]||null;
}
function render(s) {
  const c=s.coverage,q=s.qa.counts,h=s.head,latest=s.commits[0];
  const batch=s.commits.map(x=>x.commit.message.split("\n")[0].match(/\bbatch\s+(\d+)\b/i)?.[1]).find(Boolean);
  const trailers={};
  for(const line of (latest?.commit?.message||"").split("\n").slice(1)){
    const m=line.match(/^(Work-Completed|Validation|Blockers|Next):\s*(.+)$/);
    if(m) trailers[m[1]]=m[2];
  }
  const ct=c?Object.entries(c.counts).map(([k,v])=>md(k)+" "+v).join("；")+"；精確 "+c.total+"；歷史 "+c.legacy+"（不重複計數）":"UNKNOWN（清冊無法驗證）";
  const jt=q.success+"/"+s.qa.total+" 成功、"+q.failure+" 失敗、"+q.pending+" 未終態、"+q.unknown+" 未取得、"+q.other+" 其他終態";
  return [BEGIN,"# 即時施工續接入口｜"+(batch?"第"+batch+"批":"批次依提交判定"),"",
    "**CANDIDATE / PARTIAL｜自動讀回快照，不是產品接受。**","",
    "更新（UTC）："+s.at+"；來源："+md(s.phase)+"。新階段先讀實際 PR HEAD；SHA 不符即失效，相符也要重讀 CI。","",
    "永久入口："+link("ACTIVE_WORKSTREAM（Issue #"+CONTROL_ISSUE+"）","/issues/"+CONTROL_ISSUE)+" · "+link("現行 PR #"+s.pr,"/pull/"+s.pr)+" · "+link("即時 Checks","/pull/"+s.pr+"/checks")+" · "+link("最高內容憲法","/blob/"+h+"/CONSTITUTION.md")+" · "+link("R9施工計畫","/blob/"+h+"/docs/CONSTRUCTION_R9.md")+" · "+link("AGENTS.md","/blob/"+h+"/AGENTS.md")+" · "+link("續接契約","/blob/"+h+"/docs/WORK_PROGRESS.md"),"",
    "**最高憲法優先於舊 Next；885 是歷史保存清冊而非 R9 產品進度。** 以同 SHA 憲法、施工計畫與實際內容資格裁決；未完成遷移不得發布。","",
    "| 項目 | 實際讀回 |","|---|---|",
    "| 候選 HEAD | "+link(h,"/commit/"+h)+" |",
    "| 正式基準（PR base） | "+md(s.base)+" |",
    "| PR | #"+s.pr+" OPEN；未合併 |",
    "| 同 SHA 產品 CI | "+(s.run?link(String(s.run.id),"/actions/runs/"+s.run.id)+"／attempt "+s.run.run_attempt:"尚無同 SHA run")+"："+jt+" |",
    "| 最高憲法／R9施工階段 | "+(s.constitution?md(s.constitution):"UNKNOWN")+"；"+(s.scopePlan?md(s.scopePlan.phase)+"；計畫 blob "+md(s.scopePlan.sha):"UNKNOWN（重讀計畫）")+" |",
    "| 內容範圍檢查 | "+md(s.scopeStep??"UNKNOWN")+"；程式檢查不是學術或產品接受 |",
    "| 歷史底稿清冊（非R9完成率） | "+ct+(c?.counts.SEMANTIC_VERIFIED!=null?"；"+(100*c.counts.SEMANTIC_VERIFIED/c.total).toFixed(2)+"% 舊底稿限定核證":"")+" |",
    "| 歷史研究命題／證據登錄 | "+(s.claims?.legacy??s.claims??"UNKNOWN")+"／"+(s.evidence?.legacy??s.evidence??"UNKNOWN")+"；非獨立原典或產品完成 |",
    "| R9 共同命題／命題特定見證 | "+(s.claims?.core??"UNKNOWN")+"／"+(s.evidence?.core??"UNKNOWN")+"；登錄非產品完成率 |",
    "| 正規化 corpus blob | "+md(s.corpus??"UNKNOWN")+" |",
    "| 隔離預覽 manifest | "+(s.preview?md(s.preview.commitSha)+"；"+s.preview.fileCount+"檔；"+md(s.preview.generatedAt)+"；"+md(s.preview.readFrom??"UNKNOWN"):"UNKNOWN")+"；未宣稱 HTTPS 驗收 |",
    "| 真人／真機／產品接受 | 另讀既有驗收收據；本程序不執行或升格 |","",
    "### 最近提交與交接","",
    ...s.commits.slice(0,8).map(x=>"- "+link(x.sha.slice(0,10),"/commit/"+x.sha)+" "+md(x.commit.message.split("\n")[0])),"",
    ...[["Work-Completed","完成"],["Validation","驗收"],["Blockers","阻擋"],["Next","下一步"]].map(([k,label])=>"- **"+label+"**："+md(trailers[k]||"最新提交未填此欄，讀 exact SHA 收據及差異；不沿用舊臆測。")),"",
    "### 未成功的九項產品驗收工作","",
    ...(s.qa.results.some(x=>x.state!=="success")?s.qa.results.filter(x=>x.state!=="success").map(x=>"- "+(x.id&&s.run?link(x.name,"/actions/runs/"+s.run.id+"/job/"+x.id):md(x.name))+"："+md(x.state)):["- 九項皆 SUCCESS；不等於真人、真機、學術全文或部署接受。"]),"",
    "缺失資料："+(s.errors.length?s.errors.map(md).join("；"):"本次所需查詢均已讀回")+"。同步工作不計入九項產品 QA。","",
    "保留正式發布批准。不得用舊附件、舊 README 或歷史收據代替 live HEAD。",END].join("\n");
}
function mergeBlock(body,block) {
  body=body||"";
  const a=body.split(BEGIN).length-1,b=body.split(END).length-1;
  if(a===1&&b===1&&body.indexOf(BEGIN)<body.indexOf(END))
    return body.slice(0,body.indexOf(BEGIN))+block+body.slice(body.indexOf(END)+END.length);
  check(a===0&&b===0,"Malformed managed markers; refuse write");
  const history=body.replace("# R8.5｜現行施工與驗收進度（第94批）","# R8.5｜第94批人工同步歷史快照（非現況）")
    .replace("**唯一現況摘要｜GitHub 實際讀回：","**歷史快照｜GitHub 實際讀回：");
  return block+"\n\n---\n\n## 既有 PR 正文與歷史施工紀錄（以下均非即時現況）\n\n"+history;
}
async function api(path,{method="GET",body,publicOnly=false}={}) {
  const headers={Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"dhamma-progress-sync"};
  if(!publicOnly) headers.Authorization="Bearer "+process.env.GH_TOKEN;
  if(body!==undefined) headers["Content-Type"]="application/json";
  const r=await fetch("https://api.github.com"+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!r.ok) throw Error(method+" "+path.split("?")[0]+" HTTP "+r.status);
  return r.json();
}
async function content(path,head,repo=REPO,publicOnly=false) {
  const r=await api("/repos/"+repo+"/contents/"+path+(head?"?ref="+encodeURIComponent(head):""),{publicOnly});
  check(r.encoding==="base64"&&typeof r.content==="string"&&SHA.test(r.sha),"Unusable content "+path);
  return {text:Buffer.from(r.content,"base64").toString("utf8"),sha:r.sha};
}
// Public, fixed repository/branch endpoint. Never send the write token to a second host.
// The raw file is only a repository manifest, not a live-site byte acceptance receipt.
const PREVIEW_REPO=REPO+"-preview";
const PREVIEW_RAW="https://raw.githubusercontent.com/"+PREVIEW_REPO+"/main/release-manifest.json";
const HASH256=/^[0-9a-f]{64}$/;
function validatePreviewManifest(x) {
  check(x&&x.sourceRepo===REPO&&typeof x.sourceBranch==="string"&&x.sourceBranch.trim().length>0&&x.channel==="candidate-preview","Invalid preview manifest identity");
  check(SHA.test(x.commitSha||"")&&Number.isSafeInteger(x.fileCount)&&x.fileCount>0&&Array.isArray(x.files)&&x.files.length===x.fileCount&&HASH256.test(x.bundleSha256||"")&&typeof x.generatedAt==="string"&&Number.isFinite(Date.parse(x.generatedAt)),"Invalid preview manifest structure");
  const seen=new Set();
  for(const f of x.files){
    check(f&&typeof f.path==="string"&&f.path.length>0&&!f.path.startsWith("/")&&!f.path.includes("\\")&&f.path.split("/").every(p=>p&&p!=="."&&p!=="..")&&!seen.has(f.path)&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&HASH256.test(f.sha256||""),"Invalid or duplicate preview file");
    seen.add(f.path);
  }
  return x;
}
async function previewManifest(readContent=content,fetchRaw=fetch) {
  let payload;
  try {
    // The unauthenticated API has a shared rate limit on GitHub-hosted runners.
    payload=(await readContent("release-manifest.json",null,PREVIEW_REPO,true)).text;
  } catch(apiError) {
    try {
      const r=await fetchRaw(PREVIEW_RAW,{method:"GET",headers:{Accept:"application/json","Cache-Control":"no-cache","User-Agent":"dhamma-progress-sync"},redirect:"error",signal:AbortSignal.timeout(20000)});
      check(r.ok,"Public raw manifest HTTP "+r.status);
      const raw=await r.text();
      check(raw.length<=1024*1024,"Public raw manifest too large");
      return {...validatePreviewManifest(JSON.parse(raw)),readFrom:"public raw main (API unavailable: "+apiError.message+")"};
    } catch(rawError) {
      throw Error("Public API: "+apiError.message+"; public raw main: "+rawError.message);
    }
  }
  // A retrieved but malformed API manifest is invalid, not a transport error:
  // do not conceal it by preferring another possibly cached copy.
  return {...validatePreviewManifest(JSON.parse(payload)),readFrom:"public repository API"};
}

async function collect(p,phase) {
  const h=p.head.sha,errors=[];
  const read=async(label,fn)=>{try{return await fn();}catch(e){errors.push(label+": "+e.message);return null;}};
  const [c,claims,evidence,corpus,preview,commits,runs,constitution,scopePlan]=await Promise.all([
    read("coverage",async()=>coverage((await content("docs/HISTORY_COVERAGE.tsv",h)).text)),
    read("claims",async()=>{const t=(await content("scripts/data/claims-registry.mjs",h)).text;return {legacy:registry(t,"claim"),core:coreRegistry(t,"claim")}}),
    read("evidence",async()=>{const t=(await content("scripts/data/evidence-registry.mjs",h)).text;return {legacy:registry(t,"evidence"),core:coreRegistry(t,"evidence")}}),
    read("corpus",async()=>(await content("inputs/research-corpus.json",h)).sha),
    read("preview",()=>previewManifest()),
    read("commits",async()=>{const x=await api(ROOT+"/commits?sha="+h+"&per_page=12");check(x[0]?.sha===h,"Commit history mismatch");return x;}),
    read("CI runs",async()=>(await api(ROOT+"/actions/workflows/merit-qa.yml/runs?event=pull_request&head_sha="+h+"&per_page=20")).workflow_runs),
    read("constitution",async()=>{const x=await content("CONSTITUTION.md",h);check(x.text.includes("最高內容憲法"),"Missing constitution marker");return x.sha;}),
    read("scope plan",async()=>{const x=await content("docs/CONSTRUCTION_R9.md",h);const m=x.text.match(/^狀態：([A-Z_]+)。/m);check(m,"Missing scope phase");return {sha:x.sha,phase:m[1]};})
  ]);
  const runId=Number(process.env.GITHUB_RUN_ID)||null;
  const run=currentRun(runs||[],h,p.number,runId);
  const jobs=run?await read("CI jobs",async()=>(await api(ROOT+"/actions/runs/"+run.id+"/jobs?filter=latest&per_page=100")).jobs):null;
  const scope=(jobs||[]).find(j=>j.name==="browser-check")?.steps?.find(x=>x.name.startsWith("Verify R9 content scope"));
  const scopeStep=scope?(scope.conclusion||scope.status||"UNKNOWN"):"UNKNOWN";
  return {at:new Date().toISOString(),phase,pr:p.number,head:h,base:p.base.sha,coverage:c,claims,evidence,corpus,preview,commits:commits||[],run,qa:qaState(jobs||[]),errors,constitution,scopePlan,scopeStep};
}
// Injection points allow offline tests of actual write logic without a GitHub token.
async function publish(prNumber,head,phase,request=api,collectState=collect) {
  const target=pointer(await request(CONTROL_PATH));
  if(target.pr!==prNumber) return {status:"INACTIVE"};
  const path=prPath(target.pr);
  const initial=await request(path);
  if(!eligible(initial,head,target)) return {status:"STALE"};
  const s=await collectState(initial,phase);
  const freshTarget=pointer(await request(CONTROL_PATH));
  if(!samePointer(target,freshTarget)) return {status:"STALE_POINTER"};
  const current=await request(path);
  if(!eligible(current,head,target)) return {status:"STALE"};
  const body=mergeBlock(current.body,render(s));
  check(body.length<=65000,"PR body limit; preserve history and refuse write");
  if(body!==current.body) await request(path,{method:"PATCH",body:{body}});
  const verified=await request(path);
  check(eligible(verified,head,target)&&verified.body===body,"PR readback changed; re-read live state");
  check(samePointer(target,pointer(await request(CONTROL_PATH))),"Active pointer changed after write; re-read live state");
  return {status:"SYNCED",qa:s.qa.counts,errors:s.errors};
}
async function selfTest() {
  const h="a".repeat(40),other="b".repeat(40);

  const target={pr:42,head_ref:"feature/new-phase",base_ref:"main",profile:"history-r8"};
  const makeIssue=a=>({number:CONTROL_ISSUE,state:"open",body:POINTER_BEGIN+"\n```json\n"+JSON.stringify({schema:1,repository:REPO,active:a})+"\n```\n"+POINTER_END});
  let control=makeIssue(target);
  check(samePointer(pointer(control),target),"Dynamic pointer");
  const p={number:target.pr,state:"open",head:{sha:h,ref:target.head_ref,repo:{full_name:REPO}},base:{ref:target.base_ref,sha:other,repo:{full_name:REPO}},body:"history"};
  check(eligible(p,h,target)&&!eligible(p,other,target)&&!eligible({...p,state:"closed"},h,target)&&!eligible({...p,head:{...p.head,repo:{full_name:"fork/repo"}}},h,target)&&!eligible({...p,number:43},h,target)&&!eligible({...p,base:{...p.base,ref:"other"}},h,target),"PR eligibility");
  for(const invalid of [{...control,state:"closed"},{...control,body:control.body+control.body},makeIssue({...target,profile:"unknown"}),makeIssue({...target,pr:CONTROL_ISSUE})]){
    let rejected=false;try{pointer(invalid);}catch{rejected=true;}check(rejected,"Invalid pointer must fail closed");
  }
  const jobs=EXPECTED.map((name,i)=>({name,id:i+1,status:"completed",conclusion:"success"}));
  check(qaState([...jobs,{name:"progress-finish",status:"completed",conclusion:"failure"}]).counts.success===9,"Separate QA accounting");
  const q=qaState([jobs[0],{...jobs[1],status:"in_progress",conclusion:null},{...jobs[2],conclusion:"failure"},{...jobs[3],conclusion:"cancelled"}]).counts;
  check(q.success===1&&q.pending===1&&q.failure===1&&q.other===1&&q.unknown===5,"Job states");
  check(currentRun([{head_sha:other,event:"pull_request",run_number:9,pull_requests:[{number:42}]},{head_sha:h,event:"pull_request",run_number:8,pull_requests:[{number:43}]},{id:3,head_sha:h,event:"pull_request",run_number:3,pull_requests:[{number:42}]},{head_sha:h,event:"pull_request",run_number:2,pull_requests:[{number:42}]}],h,42).run_number===3,"Exact SHA and PR run");
  check(currentRun([{id:5,head_sha:h,event:"pull_request",run_number:5,pull_requests:[]}],h,42,5)?.id===5,"Exact event run with missing association");
  const block=BEGIN+"\nnew\n"+END,inserted=mergeBlock("history",block);
  check(inserted.endsWith("history")&&mergeBlock(inserted,block)===inserted&&mergeBlock(inserted,BEGIN+"\nnext\n"+END).endsWith("history"),"Managed block preservation");
  let bad=false;try{mergeBlock(BEGIN+"history",block);}catch{bad=true;}check(bad,"Malformed marker");
  const tsv="input_id\tverification_state\n"+Array.from({length:885},(_,i)=>"SRC-"+i+"\t"+(i<223?"SEMANTIC_VERIFIED":"INVENTORY_ONLY")).join("\n")+"\nlegacy\tACCESS_LIMITED\n",c=coverage(tsv);
  check(c.total===885&&c.counts.SEMANTIC_VERIFIED===223&&c.legacy===1,"Coverage");
  bad=false;try{coverage(tsv+"SRC-0\tSEMANTIC_VERIFIED\n");}catch{bad=true;}check(bad,"Duplicate source");
  check(registry('export const CLAIMS = [\n { id: "C01-001", evidenceIds: ["E01"] },\n {"id":"C01-002"}\n];',"claim")===2,"Registry IDs");
  check(registry('export const EVIDENCE_ITEMS = [\n { id:"E01" },\n {"id":"E02B"}\n];',"evidence")===2,"Evidence IDs");
  check(coreRegistry('export const R9_CORE_CLAIMS = [\n {"id":"C00-001-R9-01","scopeStatus":"CORE","scopeReview":"R9_ADMITTED"}\n];',"claim")===1,"R9 core registry count");
  const state={pr:target.pr,head:h,base:other,at:"2026-12-02T00:00:00Z",phase:"test",coverage:c,claims:70,evidence:82,corpus:h,preview:null,commits:[{sha:h,commit:{message:"R8.5 batch 95\n\nNext: test"}}],run:null,qa:qaState([]),errors:[]};
  check(render(state).includes("/CONSTITUTION.md")&&render(state).includes("/docs/CONSTRUCTION_R9.md")&&render(state).includes("非R9完成率")&&render(state).includes("UNKNOWN（重讀計畫）"),"R9 links and unknown scope");
  const scoped=render({...state,constitution:h,scopePlan:{phase:"SCOPE_TRANSITION",sha:other},scopeStep:"success"});
  check(scoped.includes("| 最高憲法／R9施工階段 | "+h+"；"+md("SCOPE_TRANSITION")+"；計畫 blob "+other+" |")&&scoped.includes("內容範圍檢查 | success")&&scoped.includes("程式檢查不是學術或產品接受"),"R9 observed phase and scope step");
  const manifest={sourceRepo:REPO,sourceBranch:target.head_ref,channel:"candidate-preview",commitSha:h,fileCount:2,generatedAt:"2026-12-02T00:00:00Z",bundleSha256:"c".repeat(64),files:[{path:".nojekyll",bytes:0,sha256:"d".repeat(64)},{path:"history.html",bytes:123,sha256:"e".repeat(64)}]};
  let rawCalls=0;
  const noRaw=async()=>{rawCalls++;throw Error("Unexpected raw fetch");};
  const fromApi=await previewManifest(async(path,head,repo,publicOnly)=>{check(path==="release-manifest.json"&&head===null&&repo===PREVIEW_REPO&&publicOnly===true,"Public-only API");return {text:JSON.stringify(manifest)};},noRaw);
  check(fromApi.commitSha===h&&fromApi.readFrom==="public repository API"&&rawCalls===0,"Valid API manifest");
  const api403=async()=>{throw Error("GET preview HTTP 403");};
  const fromRaw=await previewManifest(api403,async(url,o)=>{rawCalls++;check(url===PREVIEW_RAW&&o.method==="GET"&&o.redirect==="error"&&!Object.keys(o.headers).some(k=>k.toLowerCase()==="authorization")&&o.headers["Cache-Control"]==="no-cache","Fixed unauthenticated raw endpoint");return {ok:true,text:async()=>JSON.stringify(manifest)};});
  check(fromRaw.commitSha===h&&fromRaw.readFrom.includes("HTTP 403")&&rawCalls===1,"Raw fallback preserves original API failure");
  const previewState={...state,preview:fromRaw};
  check(render(previewState).includes("public raw main")&&render(previewState).includes("未宣稱 HTTPS 驗收"),"Manifest read is not deployment acceptance");
  const rejected=async(fn,pattern)=>{let err;try{await fn();}catch(e){err=e;}check(err&&pattern.test(err.message),"Preview rejection "+pattern);};
  await rejected(()=>previewManifest(api403,async()=>({ok:false,status:503})),/HTTP 403.*HTTP 503/);
  await rejected(()=>previewManifest(api403,async()=>({ok:true,text:async()=>JSON.stringify({...manifest,sourceRepo:"other/repo"})})),/Invalid preview manifest identity/);
  await rejected(()=>previewManifest(api403,async()=>({ok:true,text:async()=>JSON.stringify({...manifest,files:[manifest.files[0],manifest.files[0]]})})),/Invalid or duplicate preview file/);
  await rejected(()=>previewManifest(async()=>({text:JSON.stringify({...manifest,fileCount:3})}),noRaw),/Invalid preview manifest structure/);
  check(rawCalls===1,"Malformed retrieved API data does not fallback");
  await rejected(()=>previewManifest(api403,async()=>({ok:true,text:async()=>"x".repeat(1024*1024+1)})),/too large/);
  let live={...p},writes=0,reads=0;

  const req=async(path,o)=>{if(path===CONTROL_PATH){check(!o,"Control issue is read-only");return control;}check(path===prPath(target.pr),"Unexpected endpoint");if(o?.method==="PATCH"){writes++;live={...live,body:o.body.body};}else reads++;return live;};
  const result=await publish(target.pr,h,"test",req,async()=>state);
  check(result.status==="SYNCED"&&writes===1&&reads===3&&live.body.endsWith("history")&&live.body.includes("第95批")&&live.body.includes("0/9")&&live.body.includes("/pull/42/checks")&&!live.body.includes("/pull/10"),"Mocked dynamic publish/readback");
  live={...p};writes=0;
  const stale=await publish(target.pr,h,"test",req,async()=>{live={...p,head:{...p.head,sha:other}};return state;});
  check(stale.status==="STALE"&&writes===0,"New HEAD before write");
  live={...p};writes=0;
  const switched=await publish(target.pr,h,"test",req,async()=>{control=makeIssue({...target,pr:43,head_ref:"feature/next"});return state;});
  check(switched.status==="STALE_POINTER"&&writes===0,"Pointer moved before write");
  const inactive=await publish(target.pr,h,"test",req,async()=>{throw Error("Inactive PR must not collect");});
  check(inactive.status==="INACTIVE"&&writes===0,"Non-active PR no write");
  return "PASS";
}
if(process.argv.includes("--self-test")) { console.log("Progress sync self-test "+await selfTest()); }
else {
  check(process.env.GITHUB_REPOSITORY===REPO&&process.env.GH_TOKEN&&SHA.test(process.env.EXPECTED_HEAD||""),"Unexpected repository, token or head");
  const eventPr=Number(process.env.EXPECTED_PR);
  check(Number.isSafeInteger(eventPr)&&eventPr>0,"Missing event PR");
  const result=await publish(eventPr,process.env.EXPECTED_HEAD,process.env.SYNC_PHASE||"manual");
  console.log(JSON.stringify(result));
  if(result.errors?.length) console.warn("::warning::Partial readback: "+result.errors.join("; "));
}
