#!/bin/bash
# ws.sh v2.3 — resolve the live workstream from the permanent entry (Issue #11 ACTIVE_WORKSTREAM JSON) and verify
# the PR via the API: OPEN, same repository, head/base branch match. Prints `PR=<n> BRANCH=<head_ref> BASE=<base_ref>
# HEAD=<sha>` and caches it in $SCRATCH/cycle/ws.env. Any failure: prints ERR:<reason>, exit 1 (fail closed; callers
# never fall back to a fixed PR number or branch). Offline tests may set WS_FIXTURE=<file with the same KEY=VALUE line>.
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; REPO=t14210184/The-Naked-Dhamma
mkdir -p $S/cycle
if [ -n "${WS_FIXTURE:-}" ]; then cp "$WS_FIXTURE" $S/cycle/ws.env; cat $S/cycle/ws.env; exit 0; fi
body=$(gh api repos/$REPO/issues/11 --jq .body 2>/dev/null) || { echo "ERR:issue11-unreadable"; exit 1; }
j=$(python3 -c '
import json,re,sys
b=sys.stdin.read()
m=re.findall(r"<!-- ACTIVE_WORKSTREAM_BEGIN -->\s*```json\s*(.*?)\s*```\s*<!-- ACTIVE_WORKSTREAM_END -->",b,re.S)
if len(m)!=1: print("ERR:pointer-count-%d"%len(m)); sys.exit()
try: d=json.loads(m[0]); a=d["active"]
except Exception: print("ERR:pointer-json"); sys.exit()
if d.get("repository")!="t14210184/The-Naked-Dhamma" or not isinstance(a.get("pr"),int) or not a.get("head_ref") or not a.get("base_ref"): print("ERR:pointer-fields"); sys.exit()
print(a["pr"],a["head_ref"],a["base_ref"])' <<<"$body")
case "$j" in ERR:*) echo "$j"; exit 1;; esac
read pr hr br <<<"$j"
p=$(gh api repos/$REPO/pulls/$pr --jq '[.state,.head.ref,.base.ref,.head.repo.full_name,.base.repo.full_name,.head.sha,(.merged|tostring)]|@tsv' 2>/dev/null) || { echo "ERR:pr-unreadable"; exit 1; }
IFS=$'\t' read st h b hrepo brepo sha merged <<<"$p"
[ "$st" = open ] && [ "$merged" = false ] || { echo "ERR:pr-not-open($st,merged=$merged)"; exit 1; }
[ "$h" = "$hr" ] && [ "$b" = "$br" ] || { echo "ERR:branch-mismatch($h/$b vs $hr/$br)"; exit 1; }
[ "$hrepo" = "$REPO" ] && [ "$brepo" = "$REPO" ] || { echo "ERR:cross-repo"; exit 1; }
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "ERR:head-sha"; exit 1; }
echo "PR=$pr BRANCH=$hr BASE=$br HEAD=$sha" | tee $S/cycle/ws.env
