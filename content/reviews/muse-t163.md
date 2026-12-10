# Muse t163 — middle closing: WebKit-only horizontal overflow fix

Scope: only `runtime/stages/middle.style.mjs` and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, the scene/view files, the harness,
and every test file are untouched. No assertion or guard was deleted,
skipped, or loosened (see Checks). No `overflow:hidden`/`overflow-x` was
added anywhere; nothing is clipped.

Evidence note: `webkit0.log` is not present in this worktree
(`**/*.log` finds none; reading it from outside the worktree is denied),
so the diagnosis below is from the FAIL figures quoted in the task —
`horizontal overflow at closing: {"doc":343,"win":320}` and
`{"doc":433,"win":390}`, i.e. `tests/v2/middle/e2e.mjs:147-150,254`
(`noOverflow(page, "closing")`) — plus inspection of the exact CSS and
the exact closing DOM built in `runtime/stages/middle.view.mjs:81-93`.

## Root cause

The closing panel (`.middle-closing`, unhidden at
`middle.view.mjs:175-178`) is the only part of the scene that never
appears in the passing "start" measurement. Its three `<blockquote>`
captions are built by `sourceCaption()` (`middle.view.mjs:22-25,84-85`)
and carry long unbreakable identifiers with no soft-wrap opportunity
except between the CJK runs:

- `命題 C13-004-R9-02`, `證據 E78-SN12.15`, `證據 E78-SA301`
- witness title `《相應部》SN 12.15 Kaccānagottasutta` — the token
  `Kaccānagottasutta` alone is wider than the blockquote content box at
  320–390px once the closing padding (1em/side), blockquote padding
  (.9em/side), borders, and (in comfort mode) the 28px citation size
  (`html.comfort … blockquote cite`, `middle.style.mjs:66`) are counted.

The only defence was `overflow-wrap:anywhere` (root and cite). Chromium
honours `anywhere` and breaks those tokens mid-word, so it passes.
WebKit in CI does not apply `anywhere` the same way (the value is
dropped/unsupported in that engine build, and mobile WebKit text
autosizing on the harness page, which sets no `text-size-adjust`,
inflates the same small print further) — so the unbreakable token's
min-content wins, the blockquote/closing box overflows its containing
block, and `documentElement.scrollWidth` grows past `innerWidth`
(343>320, 433>390). The same latent class exists in the grid source
notes: `.middle-srcs` items are grid items whose `1fr` tracks have an
`auto` minimum equal to their content min-content, and they carried no
`min-width:0`.

## Change (`runtime/stages/middle.style.mjs` only)

- Fallback wrapping on every breakable text rule that can feed the
  closing overflow — `.middle`, `.middle-closing`, `.middle blockquote`,
  `.middle blockquote cite`, `.middle-stationsrc`, and its `cite`:
  `overflow-wrap:break-word;word-break:break-word;overflow-wrap:anywhere`.
  Engines that support `anywhere` still cascade to `anywhere` (the last
  declaration wins, exactly as before, so Chromium layout is unchanged);
  engines that drop `anywhere` keep `break-word`, which breaks the long
  citation tokens at the container edge instead of overflowing it.
- `min-width:0` on `.middle`, `.middle-closing`, both blockquotes/cites,
  `.middle-stationsrc` (+cite), and the flex item `.middle-lamptext`
  (new one-line rule), so no ancestor's automatic minimum size can
  re-impose the token width.
- Grid tracks `.middle-markerhost`, `.middle-stations`, `.middle-srcs`
  (including the ≤560px single-column rule) changed from `1fr` to
  `minmax(0,1fr)`, so a track may shrink below its content min-content
  and let the (now breakable) text wrap.
- `.middle blockquote` also gets `margin-inline:0`, so the UA
  logical `margin-inline: 40px` on blockquote cannot resurrect inline
  margins past the physical `margin:.6em 0` in an engine that resolves
  logical/physical conflicts that way.
- `.middle` gets `-webkit-text-size-adjust:100%;text-size-adjust:100%`
  (scoped to the scene root, inherited by its descendants) so mobile
  text autosizing cannot inflate the citation identifiers beyond their
  specified sizes. Specified sizes are unchanged: every own-text
  element is already ≥28px in comfort by the existing rules
  (`middle.style.mjs:64-66` and em sizes above 1em), so the comfort
  font-size assertions are unaffected.
- Header comment updated to state the fallback/minmax rationale.

`s/middle.html` regeneration: not needed and not hand-edited. The
generated page embeds no stage CSS (it links only
`runtime/ui/v2.css`, `s/middle.html:10`); `MIDDLE_CSS` is injected at
runtime by the view (`middle.view.mjs:40-41`). Scene, registry, and
view inputs to `scripts/build-v2.mjs` are unchanged, so a regeneration
is a byte-identical no-op for this change set. (Regeneration itself:
NOT_RUN here, no shell tool in this environment — gate/CI to confirm
with `node scripts/build-v2.mjs`.)

## Checks run

Static, in this environment (no shell/browser tool is available here,
so browser runs are NOT_RUN below — stated plainly, not claimed):

- Re-read `runtime/stages/middle.style.mjs` after editing (all rules
  quoted above) and `tests/v2/middle/style.test.mjs:147-228` against
  it: the exact rules that test pins are untouched — `html.comfort
  .middle` 28px, the comfort tag/note/stationsrc/stationstate/
  markerstate/blockquote-cite 28px rule, `html.comfort .middle button`
  ≥56px, base `.middle button` ≥48px, the three motion-off rules, the
  `@keyframes` set, `:focus-visible` ≥2px, and the no-opacity
  `data-idle` rule. The one new rule (`.middle-lamptext{min-width:0}`)
  carries no animation/font declaration and cannot trip those checks.
- Grepped the edited file: no `overflow:hidden`/`overflow-x` added
  (the only `webkit` string is `-webkit-text-size-adjust` /
  `-webkit-tap-highlight-color`, already present before this change);
  no browser-name branch, no `skip` — the fix is unconditional CSS.
- Confirmed the drag guard refusing drop targets at/under the fixed
  source bar is byte-unchanged: `tests/v2/middle/e2e.mjs:130`
  (`p.y < p.barTop`, "at/under the fixed source bar top … a real drag
  could not land there") and its surrounding centre/hit-test
  assertions were not edited; no test file was edited at all.
- Confirmed by inspection that the Chromium cascade is preserved:
  every edited rule still ends in `overflow-wrap:anywhere`, and
  `minmax(0,1fr)` is equivalent to the old `1fr` whenever min-content
  is already ~0 under `anywhere` (Chromium today), so Chromium
  geometry — marker/place co-visibility, hit targets, comfort sizes —
  is not expected to move.

NOT_RUN here (no shell/browser in this environment; gate/CI to confirm):

- Chromium e2e for middle: `node tests/v2/middle/e2e.mjs`
  (expected green per the cascade argument above; this is the local
  Chromium gate the task reserves).
- WebKit e2e for middle: `R11_BROWSER=webkit node tests/v2/middle/e2e.mjs`
  (the CI confirmation for this fix; WebKit is not available locally).
- Unit tests: `node --test tests/v2/middle/style.test.mjs
  tests/v2/middle/scene.test.mjs tests/v2/middle/reducer.test.mjs
  tests/v2/middle/middle-gaps.test.mjs`.
- `node scripts/build-v2.mjs` regeneration of `s/middle.html`
  (expected byte-identical; see above).
- Real-device / real-iPhone WebKit, screen-reader, and human
  acceptance: NOT_RUN, not claimed.
