#!/bin/bash
# usage: agy-verify.sh <issue> <allowed-glob>...   -> one-line verdict; writes $S/agy/v-<issue>.txt
S=${SCRATCH:-$(cd "$(dirname "$0")" && pwd)}; export SCRATCH=$S; R=t14210184/The-Naked-Dhamma; N=$1; shift
B=$(gh api repos/$R/issues/$N/comments --jq '.[-1].body'); echo "$B" > $S/agy/r-$N.md
br=$(grep -oE 'agy-delivery/[A-Za-z0-9._-]+` @ `[0-9a-f]{40}' <<<"$B" | head -1 | tr -d '`')
ref=${br%% @ *}; sha=${br##* @ }; base=$(grep -oE '"base_sha":"[0-9a-f]{40}"' <<<"$B" | head -1 | cut -d'"' -f4)
[ -z "$ref" ] && { echo "#$N NODELIVERY no-branch"; exit 1; }
cd $S/wt-int2 && git fetch -q origin "$ref" || { echo "#$N NODELIVERY fetch-failed"; exit 1; }
[ "$(git rev-parse FETCH_HEAD)" = "$sha" ] || { echo "#$N REJECT sha-mismatch"; exit 1; }
files=$(git diff --name-only $base $sha); [ -z "$files" ] && { echo "#$N EMPTY no-diff (not complete)"; exit 1; }
bad=""; for f in $files; do ok=0; for g in "$@"; do [[ $f == $g ]] && ok=1; done; [ $ok = 1 ] || bad="$bad $f"; done
[ -n "$bad" ] && { echo "#$N REJECT out-of-scope:$bad"; exit 1; }
miss=""; for f in $files; do h=$(git show $sha:$f 2>/dev/null | sha256sum | cut -c1-64); grep -q "$h" <<<"$B" || miss="$miss $f"; done
[ -n "$miss" ] && { echo "#$N REJECT hash-not-in-manifest:$miss"; exit 1; }
echo "#$N VERIFIED $ref@${sha:0:8} files:$(echo $files | wc -w) $files"
