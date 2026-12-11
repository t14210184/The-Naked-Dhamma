#!/bin/bash
# usage: commit-push.sh <worktree> <msgfile>  — commit staged index in worktree, safety-check, push, ff wt-int2. prints SHA or ERR:<reason>
# v2.3: resolves target branch from Issue #11 (ws.sh / cycle/ws.env), never hard-codes branch or Claude identity.
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; W=$1; M=$2
[ "${R11_INTEGRATOR:-}" = 1 ] || { echo "ERR:not-integrator (only r11d.sh may move HEAD)"; exit 7; }
exec 9>$S/integrator.lock; flock -w 3600 9 || { echo "ERR:integrator-lock-timeout"; exit 7; }
BR="${R11_BRANCH:-}"
if [ -z "$BR" ]; then
  [ -s "$S/cycle/ws.env" ] || bash "$S/ws.sh" >/dev/null 2>&1 || true
  for kv in $(cat "$S/cycle/ws.env" 2>/dev/null); do case "$kv" in BRANCH=*) BR=${kv#BRANCH=};; esac; done
fi
[ -n "$BR" ] && [ "$BR" != "main" ] || { echo "ERR:workstream-unresolved"; exit 2; }
for i in $(seq 1 12); do [ -f $S/agy-dispatch.lock ] && [ $(( $(date +%s) - $(stat -c %Y $S/agy-dispatch.lock) )) -lt 1200 ] || break; sleep 120; done
base=$(git -C $S/wt-int2 rev-parse HEAD); rem=$(git -C $S/wt-int2 ls-remote origin refs/heads/$BR | cut -f1)
[ "$rem" = "$base" ] || { echo "ERR:remote-moved $rem!=$base"; exit 2; }
[ "$(git -C $W rev-parse HEAD)" = "$base" ] || { echo "ERR:worktree-not-on-base"; exit 2; }
git -C $W diff --cached --quiet && { echo "ERR:nothing-staged"; exit 3; }
git -C $W diff --cached --name-only | grep -q '^scripts/data/\|^CONSTITUTION.md' && { echo "ERR:forbidden-path"; exit 4; }
CTRL=${R11_CONTROLLER:-$(cat $S/policy/controller 2>/dev/null || echo "R11-deterministic-supervisor")}
GNAME=${R11_GIT_NAME:-$(git -C $W config user.name 2>/dev/null || echo "t14210184")}
GEMAIL=${R11_GIT_EMAIL:-$(git -C $W config user.email 2>/dev/null || echo "259907265+t14210184@users.noreply.github.com")}
grep -q '^R11-Controller:' "$M" || printf '\nR11-Controller: %s\nR11-Execution-Engine: opencode/muse-ember-1.1-free\n' "$CTRL" >> "$M"
git -C $W -c user.name="$GNAME" -c user.email="$GEMAIL" commit -q -F "$M" || { echo "ERR:commit"; exit 5; }
sha=$(git -C $W rev-parse HEAD); ok=0
for d in 2 4 8 16; do git -C $W push -q origin $sha:refs/heads/$BR 2>/dev/null && ok=1 && break; sleep $d; done
[ "$ok" = 1 ] || { echo "ERR:push"; exit 6; }
git -C $S/wt-int2 merge -q --ff-only $sha && echo "$sha"
