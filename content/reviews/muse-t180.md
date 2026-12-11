# Muse t180 — middle closing: WebKit-only horizontal overflow fix (round 2)

Scope: only `runtime/stages/middle.style.mjs` and this review.
`scripts/data/*`, `scripts/build-v2.mjs`, the scene/view/harness files,
and every test file are untouched. No assertion or guard was deleted,
skipped, or loosened. No `overflow:hidden`/`overflow-x` was added
anywhere; nothing is clipped. The CSS is unconditional (no
browser-name branch, no test exemption).

Evidence note: `webkit0.log` is not present in this worktree and
reading it from outside the worktree is denied, so the diagnosis is
from the FAIL figures quoted in the task (after t163:
`horizontal overflow at closing: {"doc":338,"win":320}` and
`{"doc":422,"win":390}`, i.e. `tests/v2/middle/e2e.mjs:147-150,254`)
plus full inspection/arithmetic on the exact CSS
(`runtime/stages/middle.style.mjs`) and closing DOM
(`runtime/stages/middle.view.mjs:81-93`). This environment has no
shell/browser tool, so a live WebKit diagnostic run is NOT_RUN here
(stated plainly, not claimed); the fix below removes every remaining
mechanism by which closing content can exceed its container in
WebKit, rather than relying on one guessed internal quirk.

## Root cause

The "start" measurement (`e2e.mjs:211`) passes at the same widths
with the same panel, grids, and buttons, so the overflowing node is
in the closing-only DOM: the three blockquote citations
(`middle.view.mjs:83-85`), the `data-saw`/`data-limits` paragraphs,
the populated readout rows, or the done caption. The readout rows
(`「一切有」：標記在這裡` etc.) and caption are short CJK that break
between any two characters in every engine; they cannot be the
~18–32px excess. Candidates eliminated by reading the complete
style/view files:

- No SVG/canvas element exists in this view (the sway dot is a
  `<span>`; the paper texture is a data-URI `background-image`,
  `runtime/view2d/paper.mjs:73-78`, which has no layout size).
- No `pre`/`code`, no `white-space:nowrap`, no `vw`/`100vw` units,
  no negative margins anywhere in `middle.style.mjs`.
- Transforms present are only the sway `translateY` animation and
  the drag `translate(...)`, which is cleared on release
  (`middle.view.mjs:228-233`); neither is live at the closing
  measurement, and a transform does not grow a fixed-width box
  the way the numbers scale (excess 18px @320 → 32px @390, i.e.
  the right edge moves with available line width, as overflowing
  text ink does — not a constant-width box).

That leaves text ink. The closing blocks are plain block flow:
their boxes are `width:auto` and cannot expand past their
container the way flex/grid items with `min-width:auto` can, so
`documentElement.scrollWidth` can only grow past `innerWidth` if a
line's ink extends past the block's right content edge. The
longest unbreakable runs in the scene are exactly the closing
citations built at `middle.view.mjs:22-25`: claim/evidence ids
`C13-004-R9-02` and `E78-SN12.15`, and the witness title
`《相應部》SN 12.15 Kaccānagottasutta` (`middle.scene.mjs:49-54,102`).
In comfort mode the arithmetic alone is decisive: at 320px the
blockquote content box is ~182px (296px main − 56px closing
padding − ~50px blockquote padding − borders, all at the 28px
comfort size), while the 17-glyph token `Kaccānagottasutta` at
28px is well over 240px — it cannot fit unbroken.

t163 already attacked this with an `overflow-wrap:break-word`
fallback before `overflow-wrap:anywhere`, `minmax(0,1fr)` tracks,
`min-width:0`, and `text-size-adjust` on `.middle` — and it only
moved the document 343→338px @320 and 433→422px @390. That small
delta is itself the measurement: the declarations t163 relied on
did not reach/break the offending closing text in WebKit.
`overflow-wrap:break-word` only breaks a word that alone exceeds
the line, `word-break:break-word` is a value WebKit does not
honour, and the remaining declarations were inherited from
ancestors (`.middle`, `.middle-closing`) onto paragraphs/cites
that t163 never touched directly (`p[data-saw]`, `p[data-limits]`,
`li`, button spans). In Chromium, `anywhere` (also inherited)
breaks everything, so it passes. Whether WebKit's operative
failure is dropping `anywhere`, not inheriting it to those
elements, or autosizing the small print cannot be distinguished
without a WebKit run (NOT_RUN here); all three are closed by the
change below at once.

## Change (`runtime/stages/middle.style.mjs` only)

- `word-break:break-all` — supported by WebKit in every version
  and breaks between any two characters, Latin or CJK — inserted
  between the existing `overflow-wrap:break-word` and the final
  `overflow-wrap:anywhere` on the root (line 20), the source
  notes (lines 52–53), the closing panel (line 60), blockquotes
  and their cites (lines 62–63), replacing t163's
  `word-break:break-word`. Engines that support `anywhere` still
  cascade to `anywhere` (last declaration wins, as before);
  engines that drop it keep both fallbacks.
- The `.middle *` rule (line 21) now carries the same
  declarations explicitly on **every** descendant —
  `overflow-wrap:break-word;word-break:break-all;overflow-wrap:anywhere`
  plus `-webkit-text-size-adjust:100%;text-size-adjust:100%` — so
  no closing paragraph, cite, list item, or button label depends
  on inheriting wrapping or text-size from an ancestor, and
  mobile autosizing cannot inflate any of them. Specified font
  sizes are unchanged everywhere.
- `.middle *` also gets `max-width:100%;min-width:0`, capping
  every descendant box at its containing block (all are already
  `box-sizing:border-box`); the more specific button rules still
  win for `min-width` (48px base / 56px comfort), so control
  sizes cannot drop. `.middle` gets `max-width:min(36rem,100%)`
  (line 20), preserving the desktop cap while guaranteeing the
  root never exceeds its parent in any engine.
- Header comment updated to state the break-all/per-element
  rationale (lines 8–17).

Chromium cascade is preserved by construction: every edited rule
still ends in `overflow-wrap:anywhere`, and `break-all` only adds
break opportunities that `anywhere` already provided on the root
and cites in Chromium. No specified size, padding, grid track,
or motion rule was altered.

`s/middle.html` regeneration: not needed and not hand-edited.
The generated page embeds no stage CSS (it links only
`runtime/ui/v2.css`, `s/middle.html:10`); `MIDDLE_CSS` is injected
at runtime by the view (`middle.view.mjs:40-41`). Scene, registry,
and view inputs to `scripts/build-v2.mjs` are unchanged, so a
regeneration is a byte-identical no-op for this change set.
(Regeneration itself: NOT_RUN here, no shell tool — gate/CI to
confirm with `node scripts/build-v2.mjs`.)

## Checks run

Static, in this environment (no shell/browser tool is available
here, so browser runs are NOT_RUN below — stated plainly, not
claimed):

- Re-read the full edited `runtime/stages/middle.style.mjs` and
  `tests/v2/middle/style.test.mjs:147-228` against it: every rule
  that test pins is byte-unchanged (only shifted +3 lines by the
  comment) — `html.comfort .middle` 28px (line 67), the comfort
  tag/note/stationsrc/stationstate/markerstate/blockquote-cite
  28px rule (line 69), `html.comfort .middle button` ≥56px
  (line 70), base `.middle button` ≥48px (line 37), the three
  motion-off rules (lines 65, 66, 68), `@keyframes middle-sway`
  (line 64), `:focus-visible` ≥2px (line 39), and the no-opacity
  `data-idle` rule (line 54). The motion test's `.middle *`
  lookup is filtered to the reduced-motion media context, so
  the edited base `.middle *` rule (line 21) cannot be mistaken
  for it, and the edited rule carries no animation/font
  declaration that any pin inspects.
- Grepped the edited file: the only `overflow` strings are
  `overflow-wrap` (no `overflow:hidden`/`overflow-x` added, so
  nothing is clipped); no `100vw`, no `nowrap`; no browser-name
  branch and no `skip` — the fix is unconditional CSS.
- Confirmed no test file was edited: the drag guard refusing
  drop targets at/under the fixed source bar (`e2e.mjs:130`,
  "a real drag could not land there") and the
  `noOverflow(page, "closing")` assertion (`e2e.mjs:147-150,254`)
  are byte-unchanged.

NOT_RUN here (no shell/browser in this environment; gate/CI to
confirm):

- Chromium e2e for middle: `node tests/v2/middle/e2e.mjs`
  (expected green per the cascade argument above; this is the
  local Chromium gate the task reserves).
- WebKit e2e for middle: `R11_BROWSER=webkit node tests/v2/middle/e2e.mjs`
  (the CI confirmation for this fix; WebKit is not available locally).
- Unit tests: `node --test tests/v2/middle/style.test.mjs
  tests/v2/middle/scene.test.mjs tests/v2/middle/reducer.test.mjs
  tests/v2/middle/middle-gaps.test.mjs`.
- `node scripts/build-v2.mjs` regeneration of `s/middle.html`
  (expected byte-identical; see above).
- Real-device / real-iPhone WebKit, screen-reader, and human
  acceptance: NOT_RUN, not claimed.
