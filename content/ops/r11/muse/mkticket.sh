#!/bin/bash
# usage: mkticket.sh <ticket> <scene-id> <claim-id> "<verb sentence>"  -> writes muse/<ticket>/prompt.txt, prints queue row
S=${SCRATCH:-$(cd "$(dirname "$0")/.." && pwd)}; export SCRATCH=$S; T=$1; id=$2; CL=$3; verb=$4; mkdir -p $S/muse/$T
cat > $S/muse/$T/prompt.txt <<EOF
Task (new scene, vertical slice): build the "$id" scene for claim $CL, following the salt scene exactly as a pattern.

Pattern to copy (read first): content/scenes/salt.scene.mjs, runtime/stages/salt*.mjs, tests/v2/salt/*, and how giving/king were registered. Also read CONSTITUTION.md (do not edit it) and the claim $CL plus its evidence entries in scripts/data/claims-registry.mjs and scripts/data/evidence-registry.mjs (read only).

Files you may create or edit: content/scenes/$id.scene.mjs, runtime/stages/$id*.mjs, assets/v2/$id/*, tests/v2/$id/*, s/$id.html. Nothing else.

Rules (hard):
1. Every quoted or summarised text must come from the registry fields of $CL or its evidence entries; caption each quote with its claim/evidence ID and the actual registry field it came from (statement, differences, limitations, story, etc. — use the real field name, never a fixed label), marked （登錄摘要，非經文逐字）. Registry apparatus (differences/limitations) must be copied verbatim, never reworded. Invent no dialogue, no Buddha speech, no merged variant readings. Modern-adaptation text must be labelled 現代改編／示意. No identifiable Buddha face in any art.
2. One verb: $verb. No points, badges, scores, rankings, timers, random rewards, or locked sources. Every drag has a tap alternative, and the drop target must be the visible element itself (hit-test its bounding box). Keyboard full flow; works with reduced motion; no-JS page shows the full story and sources.
3. State via a pure reducer like salt (reading/source events never change game state; same-value re-select is a no-op; reset keeps history).
4. Tests: reducer, scene and e2e in tests/v2/$id/ mirroring salt, including negative cases (a quote bound to a wrong witness must fail). Run node scripts/build-v2.mjs and node tests/v2/$id/e2e.mjs and make them pass before finishing.
5. Write the files to disk with your edit tool; do not paste file contents in chat. End with a 3-line summary.
EOF
printf '%s\t%s\t%s\t%s\n' "$T" "$id" "content/scenes/$id.scene.mjs runtime/stages/$id* assets/v2/$id/* tests/v2/$id/* s/$id.html" "content/scenes/$id.scene.mjs runtime/stages/$id.view.mjs tests/v2/$id/e2e.mjs s/$id.html"
