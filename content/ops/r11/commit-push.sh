#!/bin/bash
# usage: commit-push.sh <worktree> <msgfile>  — commit staged index in worktree, safety-check, push, ff wt-int2. prints SHA or ERR:<reason>
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; W=$1; M=$2; BR=feature/history-v2-evidence-museum
[ "${R11_INTEGRATOR:-}" = 1 ] || { echo "ERR:not-integrator (only r11d.sh may move HEAD)"; exit 7; }
exec 9>$S/integrator.lock; flock -w 3600 9 || { echo "ERR:integrator-lock-timeout"; exit 7; }
for i in $(seq 1 12); do [ -f $S/agy-dispatch.lock ] && [ $(( $(date +%s) - $(stat -c %Y $S/agy-dispatch.lock) )) -lt 1200 ] || break; sleep 120; done
base=$(git -C $S/wt-int2 rev-parse HEAD); rem=$(git -C $S/wt-int2 ls-remote origin refs/heads/$BR | cut -f1)
[ "$rem" = "$base" ] || { echo "ERR:remote-moved $rem!=$base"; exit 2; }
[ "$(git -C $W rev-parse HEAD)" = "$base" ] || { echo "ERR:worktree-not-on-base"; exit 2; }
git -C $W diff --cached --quiet && { echo "ERR:nothing-staged"; exit 3; }
git -C $W diff --cached --name-only | grep -q '^scripts/data/\|^CONSTITUTION.md' && { echo "ERR:forbidden-path"; exit 4; }
printf '\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01UWenAVxxSCjebKW1v3dkhb\n' >> $M
git -C $W -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -F $M || { echo "ERR:commit"; exit 5; }
sha=$(git -C $W rev-parse HEAD)
for d in 2 4 8 16; do git -C $W push -q origin $sha:refs/heads/$BR 2>/dev/null && ok=1 && break; sleep $d; done
[ "$ok" = 1 ] || { echo "ERR:push"; exit 6; }
git -C $S/wt-int2 merge -q --ff-only $sha && echo "$sha"
