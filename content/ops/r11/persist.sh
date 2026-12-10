#!/bin/bash
# Copy R11 ops state (scripts, queues, prompts, verdicts, receipts, checkpoint) into content/ops/r11 on the
# integration worktree, commit ONLY that folder, and push to the work branch after an expected-SHA check.
# Contains no credentials: the engine config, home dir and opencode database are never copied.
S=$SCRATCH; W=${PERSIST_WT:-$S/wt-b15}; O=$W/content/ops/r11; B=feature/history-v2-evidence-museum
# AGY workers reject a ticket whose base_sha is no longer the live PR HEAD. agy-post.sh writes
# $S/agy-dispatch.lock (issue numbers) before posting; persist defers ONLY until every listed ticket shows a
# worker receipt (claimed on that base) or the lock is 20 min old, then removes the lock. Never an indefinite hold.
L=$S/agy-dispatch.lock
if [ -f $L ] && [ "$PERSIST_COPY_ONLY" != 1 ]; then
  age=$(( $(date +%s) - $(stat -c %Y $L) )); pend=0
  for n in $(cat $L); do gh api repos/t14210184/The-Naked-Dhamma/issues/$n/comments --jq '.[].body' 2>/dev/null | grep -q AGY_RECEIPT_BEGIN || pend=1; done
  if [ $pend = 1 ] && [ $age -lt 1200 ]; then echo "AGY dispatch lock (${age}s): persist deferred until worker claim"; exit 0; fi
  rm -f $L
fi
mkdir -p $O/tickets; cp $S/autopilot.sh $S/gate.sh $S/persist.sh $S/agy-post.sh $S/agy-verify.sh $S/muse/dispatch.sh $O/
cp $S/muse/verdicts.tsv $S/muse/ledger.tsv $S/CHECKPOINT.md $O/ 2>/dev/null; cp $S/muse/escalations.tsv $O/ 2>/dev/null
cp $S/muse/queue-*.tsv $O/ 2>/dev/null
for d in $S/muse/t[0-9]*; do t=$(basename $d); [ -f $d/prompt.txt ] || continue; mkdir -p $O/tickets/$t
  cp $d/prompt.txt $O/tickets/$t/; for f in base.sha status.txt time; do [ -f $d/$f ] && cp $d/$f $O/tickets/$t/; done; done
sed -i "s#$S#\$SCRATCH#g" $O/*.sh
[ "$PERSIST_COPY_ONLY" = 1 ] && { echo "ops state copied into $O (no commit)"; exit 0; }
cd $W; git add content/ops/r11; git diff --cached --quiet -- content/ops/r11 && { echo "nothing to persist"; exit 0; }
P=$(git rev-parse HEAD)
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -F - -- content/ops/r11 <<MSG
ops(r11): persist autopilot state — $1

Work-Completed: Synced R11 autopilot scripts, ticket prompts, delivery verdicts, receipts and checkpoint into content/ops/r11 so construction state is not only in /tmp.
Validation: Ops-only commit (content/ops/r11); no product, test or data file changed in this commit.
Blockers: Human, child, 60+ and device acceptance remain NOT_RUN; Meta API disabled.
Next: Read content/ops/r11/verdicts.tsv and escalations.tsv; integrate PASS tickets only after short diff review.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UWenAVxxSCjebKW1v3dkhb
MSG
for i in 1 2 3 4; do git fetch -q origin $B && break; sleep $((i*4)); done
[ "$(git rev-parse FETCH_HEAD)" = "$P" ] || { echo "remote moved; not pushing"; printf "persist\t%s\tremote-moved\n" "$(date -u +%FT%TZ)" >> $S/muse/escalations.tsv; exit 1; }
for i in 1 2 3 4; do git push -q origin HEAD:$B && { echo "pushed $(git rev-parse HEAD)"; exit 0; }; sleep $((i*4)); done
