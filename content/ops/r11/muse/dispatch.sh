#!/bin/bash
# usage: dispatch.sh <ticket> <allowed-glob> [<allowed-glob>...]
# v2.3: every request (new ticket, rework, retry) first passes muse-guard.sh dispatch (Taipei free window, exact pinned
# model, Zen availability, zero price; unknown -> deny). The OpenCode timeout never runs past the inference end.
# After the run the OpenCode log must show only provider "opencode" / model "muse-ember-1.1-free"; any other model id,
# or no model evidence at all, discards the patch (MODEL_UNVERIFIED) so it is never gated or staged.
set -euo pipefail
S=${SCRATCH:-$(cd "$(dirname "$0")/.." && pwd)}; export SCRATCH=$S
T=$1; shift
D=$S/muse/$T; WT=$S/wt-$T
mkdir -p $D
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
g=$(OCCFG=$D/opencode.json bash $S/muse-guard.sh dispatch 2>&1 | tail -1) || true
case "$g" in OK\ *) left=${g#OK };; *) echo "$g" > $D/guard.txt; rm -f $D/base.sha; echo "GUARD_DENY $g" > $D/out.txt; : > $D/patch.diff; exit 0;; esac
echo "$g $(date -u +%FT%TZ)" > $D/guard.txt
cd $S/wt-int2
git worktree remove --force $WT 2>/dev/null || true
git worktree add -q --detach $WT HEAD
[ -f $D/base.patch ] && git -C $WT apply $D/base.patch
git -C $WT rev-parse HEAD > $D/base.sha; (cd $WT && git add -A -N . && git diff | sha1sum > $D/pre.sha)
to=900; [ $((left-60)) -lt $to ] && to=$((left-60)); [ $to -lt 60 ] && { echo "GUARD_DENY inference-window-too-short" > $D/out.txt; rm -f $D/base.sha; : > $D/patch.diff; exit 0; }
date +%s > $D/start
cd $WT
OCCFG=$D/opencode.json timeout $to $S/muse/oc1.sh run --print-logs "$(cat $D/prompt.txt)" < /dev/null > $D/out.txt 2> $D/log.txt || echo "rc=$?" >> $D/out.txt
echo $(( $(date +%s) - $(cat $D/start) )) > $D/time
git status --short > $D/status.txt
git add -A -N . && git diff > $D/patch.diff
# model evidence: every providerID/modelID pair in the OpenCode log must be opencode/muse-ember-1.1-free
python3 - $D/log.txt > $D/model.txt <<'PY' || { echo "MODEL_UNVERIFIED $(cat $D/model.txt)" >> $D/out.txt; mv $D/patch.diff $D/patch.unverified.diff; : > $D/patch.diff; git -C $WT checkout -q -- . ; git -C $WT clean -fdq; }
import re,sys
t=open(sys.argv[1],errors="replace").read()
p=set(re.findall(r"providerID=([A-Za-z0-9._/-]+)",t)); m=set(re.findall(r"modelID=([A-Za-z0-9._/-]+)",t))
print("providers=%s models=%s"%(",".join(sorted(p)) or "-",",".join(sorted(m)) or "-"))
sys.exit(0 if p=={"opencode"} and m=={"muse-ember-1.1-free"} else 1)
PY
