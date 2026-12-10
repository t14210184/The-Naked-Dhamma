# Muse t271 — elephant (紙屏後的大象): D-4 hand-made paper-cut layers + clay/wood material look

Scope: `runtime/stages/elephant.art.mjs`, `runtime/stages/elephant.style.mjs`,
`tests/v2/elephant/e2e.mjs` (additive only), and this review. Untouched: the reducer
(`runtime/stages/elephant.mjs`), all events, labels, scripture/scene text
(`content/scenes/elephant.scene.mjs`, `runtime/stages/elephant.data.mjs`), the view
(`runtime/stages/elephant.view.mjs` — not edited at all), the harness,
`scripts/data/*`, `scripts/build-v2.mjs`, and `s/elephant.html`. No existing e2e (or
unit) assertion was deleted, skipped, or loosened; every test change is an added
check. Inline SVG/CSS only — no three.js, no esbuild, no external fonts, no network
requests, no external image assets.

## Content compliance (what the picture may show)

The scene (`content/scenes/elephant.scene.mjs`) and registry claim `C00-010-R9-01`
describe the modern-adaptation staging already in the previous art: a paper screen
in front of a wall with one small window, an elephant behind it shown one part at a
time, the screen lifted to show the whole elephant, and — only in the quarrel panel —
one faceless figure per recorded answer, each holding a single-object card, with no
fighting drawn. The upgrade invents no event, dialogue, prop story, or detail beyond
generic historical material dressing of the kind the accepted drum/metta/salt art
uses (mud-brick wall, thatch eave fringe, rammed-earth floor, woven straw mat, wood,
clay dish, cotton thread stitching). The two witnesses (Ud 6.4 nine parts, DA30 ten
parts) remain separate text lists exactly as before; no picture merges their details
(the art never draws answer objects at all — only the elephant's own anatomy).
Nothing depicts merit or karma as a quantity, coin, or score.

- **D-5 / dignity:** no Buddha figure appears in this scene at all, in any form.
  The pointing figure and the four quarrel figures keep the pre-existing faceless
  indigo silhouette (round head, no face, no expression, no blindfold, no comic or
  pitiable treatment); the only figure change is two cream cotton stitch lines on
  the torso cloth (`elephant.art.mjs:160`). No person is drawn as a caricature.
- **Elephant anatomy:** all part paths, proportions, and draw order are unchanged
  (Asian elephant from its left side: domed forehead, small eye, moderate ear,
  trunk hanging with wrinkle rings, one small tusk, four columnar legs — near pair
  plus the far pair behind the body — thin tail with tuft). The one correction is
  inside the trunk itself: the wrinkle-ring chord bounds were re-inset so no ring
  stroke spills past the trunk silhouette (`elephant.art.mjs:34-42`).
- **Historical materials only:** mud brick, thatch, timber wood, terracotta clay,
  cotton thread, straw, rammed-earth, stone. No halos, lotus thrones, temple
  architecture, gold, or later-period props (asserted in the new e2e checks).

## What changed

1. **`runtime/stages/elephant.art.mjs` (243 lines)** — original procedural SVG
   strings, now in the accepted hand-cut style (pale cut edge + clay tone + fibre
   grain, cf. `assets/v2/drum`, `assets/v2/metta`, `assets/v2/salt` and their
   `*.art.mjs`). All geometry, `W/H/PAPER_Y0/PAPER_Y1/HOLE_R`, `CORD`, `FIGURE`,
   `PART_DRAW_ORDER`, part classes (`p-*`, `.flap/.sway/.swish/.breath/.lid`),
   the `ele-cut` filtered group inside each part, the paper mask/window, ring,
   pointer, cord, lantern (`lamp-glow`) and person groups are kept byte-for-byte
   in structure so every existing view/e2e hook still resolves:
   - Helpers `edgePath` / `clayPath` / `grainPath` (`:48-50`): pale cut-edge copy,
     clay-shading-gradient copy (`#ele-clayshade`), and fibre-grain pattern copy
     (`#ele-grain`) of each silhouette, inserted inside the part's existing
     filtered group (never on an ancestor of an animated group — the WebKit
     constraint the unit test guards). Foreleg, body, hindleg, ear, head, trunk
     and tusk gained edge+clay+grain copies; the tail gained a pale cut-edge
     stroke underlay (`:114`). New defs: `#ele-clayshade`, `#ele-grain`,
     `#ele-woodgrain` patterns/gradient (`:179-181`).
   - Backdrop planes, both `<g class="ele-layer" data-layer="…" aria-hidden="true">`
     and drawn behind the elephant/screen (`stageSvg`, `:191-200`):
     `wall` — mud-plaster wall with 9 cut-paper mud bricks (offset shadow, pale
     edge, clay tone, grain; `bricks()`, `:53-64`) and a thatch eave fringe with
     straw strokes along the top (`thatchEave()`, `:67-70`, symmetric zigzag
     spanning the full width); `floor` — three rammed-earth bands with the
     existing weave lines, contour strokes, pebbles, and a woven straw mat with
     pale cut edge that the figure and lantern stand on (`floorBands()`, `:73-84`).
   - Screen/prop materials: wood-grain pattern overlays and knots on the frame
     posts and rails (`.ele-mat-overlay`, `:207-209, 221, 225`), fibre-grain
     overlay plus two terracotta cotton-thread stitch seams on the paper screen
     (`:213-214`), and a terracotta clay dish under the existing lantern with a
     grain overlay on its shade (`:232, 234`). Cord, pegs, indigo paper bands and
     diamonds unchanged.
   - No `<text>` elements anywhere in the art (asserted in e2e): all readable
     text remains the existing themed HTML, so there are no SVG text fills to
     contrast — the measured pairs are exactly the themed HTML colours below.

2. **`runtime/stages/elephant.style.mjs` (156 lines)** — text colours bound to
   `runtime/ui/v2.css` theme variables, following the accepted metta/salt mapping:
   the theme values are captured on `<html>` as `--ele-*` (`:8`) so the stage's
   existing local names (`--ink`, `--paper`, `--paper2`, `--wood`, `--terra`,
   `--indigo`, `--ochre`, `--moss` at `:9`) alias them without any cyclic
   self-reference; `--s-*` names carry the same values for the new rules. Hardcoded
   text colours replaced throughout: say-box `who`/locator/note and closing
   `src`/`who`/`note` and quarrel `figcaption` now use `var(--s-muted)`; witness
   tag and closing `wit strong` use `var(--s-accent)` on `var(--s-on-accent)`;
   pressed buttons use accent/on-accent; buttons, say box, quarrel panel, cards,
   hint and closing panels use `var(--paper)`/`var(--s-note)` surfaces; the card
   star, witness lines and closing headings use accent; focus outline uses
   `var(--s-focus)`; lifted marks use accent on surface. The `.ele-hint` rule keeps
   its exact `background:var(--paper);color:var(--ink)` form (unit-test checked),
   and all comfort (`data-comfort`/`html.comfort`), reduced-motion, idle-animation
   and wide-layout rules are unchanged. New layers carry no animation; the existing
   `data-still`/comfort/`prefers-reduced-motion` stop-motion behaviour is untouched.

3. **`tests/v2/elephant/e2e.mjs` (additive only, 735 lines)** — new section `3g`
   (`artLayerChecks`, `:534-627`, called after `motionChecks()` in the runner;
   no existing check edited):
   - At 320/390/1440: `wall` and `floor` layers present; every `[data-layer]`
     carries `aria-hidden="true"`; layers contain no button/link/tabindex element;
     ≥5 `.ele-mat-overlay`, ≥4 wood-grain fills, ≥6 clay-shade fills, ≥8 fibre-grain
     fills, ≥6 pale cut-edge paths inside parts; zero SVG `<text>`; no
     halo/lotus/throne/temple/buddha/gauge/score/rank substrings in stage markup;
     layer subtrees have zero animations; stage box non-zero; no horizontal scroll.
   - Light and dark themes (v2.css `:root`/`[data-theme=dark]` variable values
     injected, since the harness does not load `v2.css`): every visible `.ele`
     HTML text pair measured from rendered colours at ≥4.5:1 across start /
     touched (ear) / quarrel / lifted-closing states; no horizontal scroll when
     lifted; all 8 elephant parts still displayed (art hides no state).
   - Reduced-motion context: layers present with zero animations in the stage.

## Asset list (sizes and authorship)

All art is original and hand-authored for this task; nothing was traced or copied
from any game or artwork (D-6). No new standalone asset files were created — the
upgrade is inline SVG/CSS inside the two stage modules, so the totals below are
whole-file sizes, and the *added* art is roughly 9–10 KB of the art module plus
roughly 1 KB of style/test wiring.

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/elephant.art.mjs` | Original procedural inline-SVG builders (this task, muse-t271) | 243 lines; approx. 24–28 KB estimated — exact byte count **NOT_RUN** (no shell in this environment); well under the 60 KB per-asset limit |
| `runtime/stages/elephant.style.mjs` | Original scoped stylesheet (this task, muse-t271) | 156 lines; approx. 15–19 KB estimated — exact byte count **NOT_RUN**; well under 60 KB |

Total new art (added bytes) is on the order of 10 KB, well under the 150 KB total
limit; even the two whole files together stay well under it.

## Checks run here (static only — this environment has no shell/browser tool)

- Full post-edit re-reads: `elephant.art.mjs` (complete, 243 lines),
  `elephant.style.mjs` (complete, 156 lines), and the inserted e2e section
  (`e2e.mjs:534-627`) plus the runner call site.
- Greps over `elephant.art.mjs` / `elephant.style.mjs`: no `<text>`, no
  three.js/esbuild/URLs, and none of the unit-test forbidden terms
  (盲/瞎/分數/得分/排名/計時/答對/答錯/高興/開心/歡喜/笑) in either source.
- Hand WCAG arithmetic for the themed pairs (v2.css values): ink on surface/note
  ≈ 11–14:1 in both themes; muted `#54463a` on `#fff` ≈ 9.1:1 and on note
  `#efe3cc` ≈ 7.1:1 (light), muted `#cdbfa9` on `#26201a` ≈ 9.0:1 and on
  `#33291d` ≈ 7.9:1 (dark); accent `#7a4a1c` on `#fff`/note ≈ 7.5:1 / 5.8:1
  (light), accent `#e0a867` on `#26201a`/`#33291d` ≈ 7.6:1 / 6.7:1 (dark);
  accent/on-accent ≈ 7.5:1 (light) / 8.6:1 (dark). Weakest pair ≈ 5.8:1 — all
  ≥4.5:1 before the browser run confirms.
- Traced every pre-existing e2e/unit flow against the new code: view, reducer,
  data and scene files untouched; part geometry/draw order/classes, filtered-group
  placement (no filter on animated groups or their ancestors), cord hit zone,
  window/ring/pointer transforms, paper-wrap lift, figure arm-aim coordinates,
  pixel-sample points (paper-covered points stay screened by the opaque paper;
  grain overlay effective opacity ≈0.15 cannot flip the warm-paper test; lifted
  sample points sit inside elephant fills, not on pale edges), comfort sizes,
  keyboard focus, dispose, and the `.ele-hint` background/color unit regex
  (rule kept verbatim) all still resolve as before.

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available), so no
pass is claimed for any of the following:

- `node tests/v2/elephant/e2e.mjs` — Chromium e2e at 320/390/1440 incl. the new
  D-4 layer/theme-contrast checks and all pre-existing flows (tap, keyboard,
  pointer drag/dwell, comfort-object, motion, dispose, mutation-negative).
- `node --test tests/v2/elephant/scene.test.mjs tests/v2/elephant/reducer.test.mjs`
  (static inspection indicates they are unaffected: scene/data/reducer/view
  untouched, style selectors preserved, art keeps one `ele-cut` group per part
  with no filter-carrying ancestor of `.flap/.sway/.swish/.breath/.lid` — but
  they were not executed).
- `node scripts/build-v2.mjs` — not run, and not needed for `s/elephant.html`:
  the build embeds only scene/registry/static-frame content (elephant frames
  carry no `art` files), and none of those inputs changed, so the regenerated
  page would be byte-identical. `s/elephant.html` was not hand-edited; exact
  byte sizes (`wc -c`) for the two modified modules are likewise NOT_RUN (see
  the estimated ranges above).
- WebKit/Safari run (`R11_BROWSER=webkit`), human, real-device, and
  screen-reader acceptance.

## Four-field summary

- Work-Completed: elephant D-4 paper-cut/clay/wood upgrade (cut-edge + clay-shade + grain copies on all parts, aria-hidden wall/floor backdrop layers with mud bricks/thatch/earth/straw mat, wood-grain frame and clay lantern dish, trunk-ring inset fix; theme-variable text colours in elephant.style.mjs; additive e2e layer/contrast/no-scroll checks). Reducer, events, labels, view, and scripture text unchanged.
- Validation: static re-reads, greps, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/elephant/e2e.mjs` and the elephant unit tests, then `node scripts/build-v2.mjs` to confirm `s/elephant.html` is unchanged, and `wc -c` the two stage modules to replace the estimated sizes.
