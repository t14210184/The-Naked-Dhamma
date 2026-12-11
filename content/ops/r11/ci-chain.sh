#!/bin/bash
# usage: ci-chain.sh <sha> [tag]  ->  exactly one line:  CI_GREEN|CI_RED|CI_UNKNOWN <sha> <detail>
# Same rule as scripts/sync-history-progress.mjs (EXPECTED/currentRun/qaState): the nine product QA jobs
# browser-check + history-browser (chromium|webkit, 0..3) of the latest pull_request run of the active PR on this exact SHA,
# latest job per name (highest id). GREEN only if all nine are success. RED only if all nine are completed and at least
# one is not success. API failure, missing run, missing job name, incomplete data or timeout -> UNKNOWN (never green).
# v2.3: resolves active PR from Issue #11 via ws.sh / cycle/ws.env unless CI_PR is explicitly set; never guesses PR #10.
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S
R=repos/t14210184/The-Naked-Dhamma; SHA=$1; POLL=${CI_POLL:-180}; MAX=${CI_MAXWAIT:-7200}; t0=$(date +%s)
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || { echo "CI_UNKNOWN $SHA bad-sha"; exit 0; }
PR="${CI_PR:-}"
if [ -z "$PR" ]; then
  [ -s "$S/cycle/ws.env" ] || bash "$S/ws.sh" >/dev/null 2>&1 || true
  for kv in $(cat "$S/cycle/ws.env" 2>/dev/null); do case "$kv" in PR=*) PR=${kv#PR=};; esac; done
fi
[[ "$PR" =~ ^[0-9]+$ ]] || { echo "CI_UNKNOWN $SHA ws-unresolvable"; exit 0; }
once(){ runs=$(gh api "$R/actions/runs?head_sha=$SHA&event=pull_request&per_page=100" 2>/dev/null) || { echo "UNKNOWN api-failure:runs"; return; }
  rid=$(python3 -c '
import json,sys
try: d=json.load(sys.stdin)
except Exception: print("ERR"); sys.exit()
h,pr=sys.argv[1],int(sys.argv[2])
rs=[r for r in d.get("workflow_runs",[]) if r.get("head_sha")==h and r.get("event")=="pull_request" and any(p.get("number")==pr for p in (r.get("pull_requests") or []))]
rs.sort(key=lambda r:(int(r.get("run_number",0)),int(r.get("run_attempt",0))),reverse=True)
print(rs[0]["id"] if rs else "NONE")' $SHA $PR <<<"$runs")
  case "$rid" in ERR) echo "UNKNOWN api-failure:runs-json"; return;; NONE) echo "UNKNOWN no-pull_request-run"; return;; esac
  jobs=$(gh api "$R/actions/runs/$rid/jobs?filter=latest&per_page=100" 2>/dev/null) || { echo "UNKNOWN api-failure:jobs run=$rid"; return; }
  python3 -c '
import json,sys
try: d=json.load(sys.stdin); jobs=d["jobs"]
except Exception: print("UNKNOWN api-failure:jobs-json"); sys.exit()
E=["browser-check"]+["history-browser (%s, %d)"%(e,b) for e in ("chromium","webkit") for b in range(4)]
res=[]
for n in E:
  js=sorted([j for j in jobs if j.get("name")==n],key=lambda j:int(j["id"]),reverse=True)
  j=js[0] if js else None
  st="unknown" if not j else ((j.get("conclusion") or "unknown") if j.get("status")=="completed" else "pending")
  res.append((n,j["id"] if j else None,st))
run=sys.argv[1]
if all(s=="success" for _,_,s in res): print("GREEN run=%s 9/9"%run)
elif any(s=="unknown" for _,_,s in res): print("UNKNOWN run=%s missing:%s"%(run,";".join(n for n,_,s in res if s=="unknown")))
elif any(s=="pending" for _,_,s in res): print("PENDING run=%s"%run)
else: print("RED run=%s "%run+" ".join("%s:%s=%s"%(i,n.replace(" ","_"),s) for n,i,s in res if s!="success"))' $rid <<<"$jobs"; }
while :; do r=$(once); case "$r" in GREEN*) echo "CI_GREEN $SHA ${r#GREEN }"; exit 0;; RED*) echo "CI_RED $SHA ${r#RED }"; exit 0;; esac
  [ $(( $(date +%s) - t0 )) -ge $MAX ] && { echo "CI_UNKNOWN $SHA ${r} (waited ${MAX}s)"; exit 0; }
  sleep $POLL; done
