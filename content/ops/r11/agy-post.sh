#!/bin/bash
# usage: agy-post.sh <tickets.json>  (list of {title,body}, generated on the live HEAD). Caps open AGY work at 3.
# Writes the dispatch lock first so persist.sh cannot move HEAD between posting and worker claim.
S=$SCRATCH; R=repos/t14210184/The-Naked-Dhamma
open=$(gh api "$R/issues?state=open&per_page=100" --jq '[.[]|select(.title|startswith("[AGY-TASK]"))]|length')
python3 - "$1" "$open" <<'PY'
import json,subprocess,sys
S='$SCRATCH'; T=json.load(open(sys.argv[1])); room=max(0,3-int(sys.argv[2]))
if not T[:room]: print("AGY cap reached (3 open): nothing posted"); sys.exit()
nums=[]; open(f'{S}/agy-dispatch.lock','w').write('')
for t in T[:room]:
    n=subprocess.run(['gh','api','repos/t14210184/The-Naked-Dhamma/issues','-f','title='+t['title'],'-f','body='+t['body'],'--jq','.number'],capture_output=True,text=True).stdout.strip()
    nums.append(n); open(f'{S}/agy-dispatch.lock','w').write(' '.join(nums))
print('posted',nums,'deferred',len(T)-room)
PY
