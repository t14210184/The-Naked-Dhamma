#!/bin/bash
# usage: agy-post.sh <tickets.json>  (list of {title,body}, generated on the live HEAD). Caps open AGY work at 3.
# Writes the dispatch lock first so persist.sh cannot move HEAD between posting and worker claim.
S=$SCRATCH; R=repos/t14210184/The-Naked-Dhamma
# capacity = EFFECTIVE AGY tickets: open [AGY-TASK] issues whose latest worker status is not terminal.
# Terminal = any receipt status other than RUNNING/CLAIMED/QUEUED/PENDING/LEASED (e.g. COMPLETED, FAILED, REJECTED,
# EMPTY, NODELIVERY, OWNERSHIP_VIOLATION, BASE_STALE). A terminal ticket never holds a slot even if still OPEN.
open=0; for n in $(gh api "$R/issues?state=open&per_page=100" --jq '.[]|select(.title|startswith("[AGY-TASK]"))|.number'); do
  st=$(gh api $R/issues/$n/comments --jq '.[].body' | grep -oE '"status":"[A-Z_]+"' | tail -1 | cut -d'"' -f4)
  case "${st:-PENDING}" in RUNNING|CLAIMED|QUEUED|PENDING|LEASED) open=$((open+1));; esac; done
python3 - "$1" "$open" <<'PY'
import json,subprocess,sys
S='$SCRATCH'; T=json.load(open(sys.argv[1])); room=max(0,3-int(sys.argv[2]))
if not T[:room]: print("AGY cap reached (3 open): nothing posted"); sys.exit()
nums=[]; open(f'{S}/agy-dispatch.lock','w').write('')
for t in T[:room]:
    n=subprocess.run(['gh','api','repos/t14210184/The-Naked-Dhamma/issues','-f','title='+t['title'],'-f','body='+t['body'],'--jq','.number'],capture_output=True,text=True).stdout.strip()
    nums.append(n); open(f'{S}/agy-dispatch.lock','w').write(' '.join(nums))
print('posted',nums,'deferred',max(0,len(T)-room))
PY
