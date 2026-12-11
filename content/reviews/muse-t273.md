# Muse t273 — sigala (善生禮六方): D-4 paper-cut layers + clay/wood look, marker-contrast rework

Scope: `runtime/stages/sigala.view.mjs` (art in `buildArt`), `runtime/stages/sigala.style.mjs`
(marker-label CSS), `tests/v2/sigala/e2e.mjs` (additive groups only), and this review.
Untouched: the reducer (`runtime/stages/sigala.mjs`), all events, labels and scripture text
(`content/scenes/sigala.scene.mjs`), the harness, `scripts/data/*`, `scripts/build-v2.mjs`,
and `s/sigala.html`. No existing e2e assertion was deleted, skipped, or loosened; every test
change is an added test. Inline SVG/CSS only — no three.js, no esbuild, no external fonts,
no network requests, no new asset files.

## Rework: marker-label contrast (the failed gate)

Failure reported for the previous attempt: in the dark theme at 390 and 1440 the SVG marker
labels (`text.s-marker-text`, e.g. 「上方」) measured 1.00:1 against the rendered background —
the label fill equalled the colour behind it. Root cause in the base code: the label text
carried a hard-coded `fill="#3a2a1c"` while the active dot was themed
(`sigala.style.mjs`: `[data-active="1"] .s-marker-dot{fill:var(--s-accent)}`), so neither
state was a designed theme pair, and the dot also had a `transition:fill .6s` that could
blend the background through the label colour while a sampler was measuring.

Fix, in `runtime/stages/sigala.view.mjs:139-140` and `runtime/stages/sigala.style.mjs:39-42`:

- Every marker label is now `text.s-marker-text` with **no** presentation-attribute fill;
  its fill comes only from CSS theme variables.
- The marker dot is opaque in both states (`fill-opacity:1`, no element opacity) and is
  itself a theme variable, so the pixel behind the glyphs is the dot, not the sky, hills,
  fence or earth props painted underneath it:
  - inactive: dot `fill:var(--s-surface)`, label `fill:var(--s-ink)`;
  - active (`[data-marker][data-active="1"]`): dot `fill:var(--s-accent)`,
    label `fill:var(--s-on-accent)` — the same pair already used by
    `button[aria-pressed=true]`.
- The `transition:fill` on `.s-marker-dot` is removed, so active/inactive switches are
  instant and the rendered pair can never be sampled mid-blend at low contrast.
  (Comfort/reduced-motion tests still see `transitionDuration === "0s"` for the dot,
  now in every mode.)

Hand WCAG arithmetic from the `runtime/ui/v2.css` theme values (to be confirmed by the
browser run below):

| State | Theme | Label on dot | Approx. ratio |
|---|---|---|---|
| inactive | light | `#2a2118` on `#ffffff` | ≈15.8:1 |
| inactive | dark | `#efe6d8` on `#26201a` | ≈13.0:1 |
| active | light | `#ffffff` on `#7a4a1c` | ≈7.4:1 |
| active | dark | `#1b1713` on `#e0a867` | ≈8.5:1 |

All four pairs are >= 4.5:1 before the run confirms them. The dot is r=16 and the two
characters at font-size 12 sit well inside it, so sampled points of the label (centre and
0.3/0.7 across its box) land on the opaque dot in daylight and darkness alike.

## What changed (art)

`buildArt` in `runtime/stages/sigala.view.mjs:40-148` was rebuilt on the shared
`runtime/view2d/paper.mjs` helpers (`paperDefs`, `paperPiece` cut-edge/grain pieces,
`grainPattern`, `mix`, `shade`), mirroring the accepted `salt`/`metta`/`drum` construction.
The single stage SVG keeps its exact previous geometry and state parts
(`[data-layer="far"|"mid"]`, `.s-drift`, `.s-link`, `[data-marker]`, `.s-marker-dot`,
`.s-seen-dot`, the ring, and the puppet appended by `createPuppet` afterwards), and gains
three decorative, `aria-hidden="true"` cut-paper planes painted **behind** the ring,
links and markers, so the art can never hide state:

- `far` (sky-hills): fibre-grain sky sheet with a lighter top band, a flat cut-paper sun
  disk (no glow), drifting cut-paper clouds (existing `.s-drift` class kept), and two
  overlapping hill crests in different moss shades.
- `mid` (hill band + props): a nearer hill band; a `thatch-shelter` edge at the top-left
  corner — layered thatch in two straw/ochre tones with straw strokes, a wood-grain
  timber post and beam, and a terracotta cord lashing; a `trees-fence` group at the side
  margins — two cut-paper trees with wood-grain trunks, and short wood-grain timber
  fences (posts and two rails each) low at both edges, with grass tufts at their feet.
- `ground` (`earth-ground`): a rammed-earth foreground band with a swept lighter clearing
  ellipse under the centre figure (the diagram ground the six positions ring, not a
  depicted place), contour strokes, cut-paper ground stones, and reed tufts in the
  bottom corners.

Materials are clay/wood by construction: wood-grain pattern paper pieces for posts,
beam, fence and trunks; ochre/terracotta earth and lashings; straw-toned thatch; paper
cut edges and fibre grain on every piece. Parallax still moves only `far`/`mid`
(`createParallax` depths unchanged, disabled under reduced motion/comfort, as before);
reduced-motion/comfort still stop the cloud drift, the puppet breathing/blinking and all
transitions via the pre-existing rules.

## Content compliance (what the picture does and does not show)

- Depicts only what `content/scenes/sigala.scene.mjs` already claims: a modern-adaptation
  示意 picture with a central 示意 figure and six labelled direction positions around it,
  the active side highlighted, seen sides dotted. Nothing else is pictured.
- The three witnesses are kept separate in text (unchanged) and **no differing detail is
  depicted or merged**: no bathing, no new clothes, no grass leaf in hand, and no other
  witness-specific detail from any one version is drawn — the picture is the common
  示意 diagram only, exactly as the scene frames it.
- **D-5**: no Buddha figure is added at all (no face, from behind or otherwise). The only
  figure is the pre-existing generic 示意 puppet required by the existing tests; the scene
  text never identifies it as the Buddha. No halos, lotus thrones, or later temple
  architecture; props are historical scenery only (thatch, timber, earth, straw, stone).
- **D-6**: all art is original, hand-authored procedural SVG written for this task on the
  shared paper helpers; nothing was traced or copied from any game or artwork.
- Nothing depicts merit or karma as a quantity, coin, or score; the seen dots remain the
  pre-existing "looked at this side in this book" mark, with no totals shown in the art.

## Asset list (sizes and authorship)

No new external asset files were added — the art is inline procedural SVG in the view, so
the new-asset byte total is 0 bytes, inside both the 60 KB-per-asset and 150 KB-total
limits by construction. Exact on-disk byte counts are NOT_RUN (no shell in this
environment; see below); line counts are from read-back.

| File | Authorship | Size / extent |
|---|---|---|
| `runtime/stages/sigala.view.mjs` | Original hand-authored inline SVG art + wiring for this task (muse-t273), on the shared `view2d/paper.mjs` helpers; reducer/scene untouched | 362 lines; approx. 25 KB estimated (NOT_RUN) |
| `runtime/stages/sigala.style.mjs` | Marker-pair CSS (muse-t273) over the existing scoped stylesheet | 51 lines |
| `tests/v2/sigala/e2e.mjs` | Additive paper-cut-art and theme-contrast groups (muse-t273) | 693 lines |
| New asset files (`assets/v2/sigala/*` etc.) | none | 0 files, 0 bytes |

## Checks added

In `tests/v2/sigala/e2e.mjs` (additive only; all pre-existing assertions unchanged):

- `paper-cut-art` group at 320/390/1440 (`e2e.mjs:507-547`): one stage SVG; `far`, `mid`
  and `ground` layers each present exactly once and `aria-hidden`; `clouds`,
  `thatch-shelter`, `trees-fence` and `earth-ground` parts present and `aria-hidden`;
  six `text.s-marker-text` labels with the six direction words; six marker dots each
  with computed `fill-opacity` and `opacity` of 1; no embedded raster/link/use art in
  the stage SVG; no horizontal overflow at 320–1440.
- `theme-contrast` group at 390 and 1440, light and dark (`e2e.mjs:549-688`): loads
  `/runtime/ui/v2.css`, sets `data-theme`, then measures every visible `.sigala` HTML
  text pair **and** every rendered SVG marker label against the layers actually painted
  under sampled points of the text (hit-tested paint order, so the opaque dot is the
  measured background), requiring >= 4.5:1 at the start state (all labels inactive),
  after bowing to 東方 (active), after bowing to 上方 (active — the label named in the
  failed gate), and in the all-six closing state, with no horizontal overflow. This is
  the check the rework instruction asked to run in both themes before delivering; it is
  added here for the gate/environment that can execute it (see NOT_RUN).

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available), so no pass is
claimed for any of the following:

- `NOT_RUN`: `node tests/v2/sigala/e2e.mjs` — the full Chromium suite at 320/390/1440,
  including the new `paper-cut-art` group and the new light+dark `theme-contrast` group
  at 390/1440 (inactive, active-東方, active-上方, and closing states). This is the
  specific check named in the rework instruction; it must be run by the gate before
  acceptance. Static inspection and the hand arithmetic above indicate the four marker
  pairs pass, but they were not browser-measured here.
- `NOT_RUN`: `node --test tests/v2/sigala/*.test.mjs` (scene, reducer, style, gaps, page
  suites). Static inspection indicates they are unaffected: reducer, scene and page
  inputs untouched, style selectors the tests parse preserved, but they were not executed.
- `NOT_RUN`: `node scripts/build-v2.mjs` — not run, and not needed for `s/sigala.html`:
  the scene data, static-frame captions (no `art` entries), CSS links and registry inputs
  are unchanged, so the regenerated page would be byte-identical. `s/sigala.html` was not
  hand-edited; if a reviewer regenerates it, it must be with `node scripts/build-v2.mjs` only.
- `NOT_RUN`: exact on-disk byte sizes (`wc -c`/`stat`) for the changed files.
- `NOT_RUN`: human, real-device, and screen-reader acceptance.

Verified statically instead: full post-edit re-reads of `sigala.view.mjs` and
`sigala.style.mjs` and of the inserted e2e regions; greps over `runtime/stages/sigala.*`
showing no product-forbidden terms, no `#3a2a1c` label fill, no `transition:fill` on the
marker dot, and no external URLs/imports (the only `three` hits are the English word
"three witnesses" in pre-existing comments); and hand contrast arithmetic above. Existing
e2e flows were traced against the new code: `.s-drift` still exists, `[data-layer="far"]`
transform is still null under reduced motion and `[data-layer="mid"]` still translates
negatively under normal motion, comfort still measures dot `transitionDuration` as `0s`,
and the puppet/marker/link/runner selectors are unchanged.

## Four-field summary

- Work-Completed: sigala D-4 paper-cut/clay/wood art upgrade (thatched timber shelter edge, timber fences and trees, rammed-earth ground with swept clearing, layered hills/sun/clouds) plus the marker-contrast rework — opaque theme-variable dots paired with theme-variable label fills in both states and themes, no fill transition; additive e2e paper-cut-art and theme-contrast groups. Reducer, events, labels and scripture text unchanged.
- Validation: static re-reads, greps, and hand contrast arithmetic (marker pairs ≈15.8/13.0/7.4/8.5:1); browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; the new theme-contrast e2e group at 390/1440 in both themes is NOT_RUN here and must pass in the gate.
- Next: run `node tests/v2/sigala/e2e.mjs` (incl. the new groups), the sigala unit tests, and `node scripts/build-v2.mjs` to confirm `s/sigala.html` is unchanged.
