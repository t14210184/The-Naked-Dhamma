#!/bin/bash
# usage: dispatch.sh <ticket> <allowed-glob> [<allowed-glob>...]
set -euo pipefail
S=${SCRATCH:-$(cd "$(dirname "$0")/.." && pwd)}; export SCRATCH=$S
T=$1; shift
D=$S/muse/$T; WT=$S/wt-$T
cd $S/wt-int2
git worktree remove --force $WT 2>/dev/null || true
git worktree add -q --detach $WT HEAD
[ -f $D/base.patch ] && git -C $WT apply $D/base.patch
git -C $WT rev-parse HEAD > $D/base.sha; (cd $WT && git add -A -N . && git diff | sha1sum > $D/pre.sha)
python3 - "$D/opencode.json" "$@" <<'PY'
import json,sys
out=sys.argv[1]; globs=sys.argv[2:]
edit={"*":"deny"}
for g in globs: edit[g]="allow"
cfg={"$schema":"https://opencode.ai/config.json","model":"opencode/muse-ember-1.1-free","small_model":"opencode/muse-ember-1.1-free",
 "enabled_providers":["opencode"],"share":"disabled","autoupdate":False,
 "permission":{"edit":edit,"bash":"deny","webfetch":"deny","websearch":"deny","external_directory":"deny","task":"deny"}}
json.dump(cfg,open(out,"w"),indent=1)
PY
date +%s > $D/start
cd $WT
OCCFG=$D/opencode.json timeout 900 $S/muse/oc1.sh run --print-logs "$(cat $D/prompt.txt)" < /dev/null > $D/out.txt 2> $D/log.txt || echo "rc=$?" >> $D/out.txt
echo $(( $(date +%s) - $(cat $D/start) )) > $D/time
git status --short > $D/status.txt
git add -A -N . && git diff > $D/patch.diff
