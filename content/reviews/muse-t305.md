# D-4 Art Upgrade Review — `dead` (亡者布施, `muse-t305`)

## What changed

1. **`runtime/stages/dead.art.mjs` (new)** — original hand-made paper-cut / clay / wood art,
   following the accepted `salt`/`metta`/`drum` pattern (separate backdrop SVG + foreground
   state SVG, `paperDefs`/`grainPattern`/`paperPiece`, wood-grain pattern, clay shading
   gradient):
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: `<svg class="dead-bg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">`
     with 4 cut-paper depth planes behind the table, each `aria-hidden="true"`:
     `paper-wall` (plain paper sheet, two blank wall panels, seams, band),
     `shelter` (thatch-and-timber eave edge, cord lashings, plain woven cotton cloth),
     `far-edge` (low timber rail behind the table, cut-paper reed tufts),
     `earth-floor` (rammed-earth strip behind the table edge).
     This is the plain room/paper backdrop of the modern table only — it pictures no place
     beyond the table, and no destination realm of any kind.
   - `buildStageArt`: `<svg class="dead-art" role="img">` keeping every existing selector and
     geometry (`CARD_X` hell 36 / animal 94 / human 152 / hungry 210 / heaven 268, `MAT_Y` 194,
     `HOME` (160,216), token spot y=188, `[data-layer="far"|"mid"]`, `[data-part="card-*"]`,
     `[data-part="mat-*"]`, `[data-part="card-face-*"]`, `[data-part="dish"]`,
     `[data-part="tokens"]`, `[data-token="0"]` with `.d-tx`/`.d-ty`, `.d-sway` sprig) so drag,
     card/mat state fills and token travel are unchanged:
     - Wooden table (`[data-layer="wood-table"]`): wood-grain `paperPiece` plank front (fibre
       filter) and top lip, wood-grain strokes, peg dots, woven cotton runner with indigo stripe.
     - Five plain cards on wooden stand feet, each with one abstract geometric mark only
       (triangle / circle / square / arch outline / hollow diamond). No people are drawn on
       the cards, and there is no SVG `<text>` anywhere (the old `?` mark was replaced by the
       hollow diamond), so there are no SVG text fills to fall below 4.5:1.
     - Woven cotton mats: layered paper ellipses (main shape keeps `.d-mat`/`.d-mat-<card>`
       and `[data-part="mat-<card>"]`) with a woven stripe.
     - Pinched clay dish: layered paper piece, inner hollow ellipse, throwing-ring stroke.
     - Offering parcel: layered terracotta parcel with clay-shade gradient overlay, cream top
       and tie strokes; the transparent drag hit-rect is unchanged.
     - `far` layer keeps the flat paper sun disk (no glow) and the two hill ridges; `mid`
       keeps the swaying sprig exactly as before.

2. **`runtime/stages/dead.view.mjs` (updated)** — `buildArt` moved out to `dead.art.mjs`; the
   view now imports `buildBackdrop`/`buildStageArt`/`SVG_W`/`SVG_H`/`HOME`/`tokenSpotFor`,
   mounts both SVGs into `.dead-stage` (backdrop behind, art above), and binds
   `createParallax` to the stage across the 4 backdrop layers plus `far`/`mid`. Comfort now
   also honours a `ctx.comfort` object (`on`/`subscribe`, unsubscribed in `dispose()`) beside
   the existing `html.comfort` MutationObserver path, and sets `data-comfort` alongside
   `data-calm`. Reducer, events, labels, captions, readout/closing text, drag logic and
   dispose cleanup are otherwise unchanged.

3. **`runtime/stages/dead.style.mjs` (updated)** — layered `.dead-bg` (absolute,
   `pointer-events:none`, z-0) behind `.dead-art` (z-1); all text colors come from
   `runtime/ui/v2.css` theme variables (`--bg/--ink/--muted/--surface/--line/--accent/--on-accent/--focus/--note`):
   `.dead-note` and `blockquote cite` now use `--d-muted` instead of reduced-opacity ink, and
   tag/caption/readout/closing/blockquote set explicit `--d-ink`. `[data-comfort="1"]`
   selectors added alongside every `html.comfort` rule (same `>=28px` text / `>=56x56px`
   controls / motion-off declarations). Card/mat state fills, token transitions, `dead-sway`
   keyframes and the reduced-motion/calm motion-off rules are unchanged.

4. **`assets/v2/dead/backdrop.svg`, `assets/v2/dead/props-clay-wood.svg` (new)** — standalone
   hand-authored pure-ASCII SVG assets documenting the backdrop layers and the clay/wood/cotton
   props (wooden table with cotton runner, plain cards with abstract marks on wooden stand
   feet, cotton mats, pinched clay dish, tied offering parcel), each `aria-hidden="true"`,
   `focusable="false"`, no text elements.

5. **`tests/v2/dead/e2e.mjs` (updated, additions only)** — every existing assertion unchanged.
   Added, at 320/390/1440: backdrop SVG present + `aria-hidden` + `focusable="false"` + non-zero
   box; `paper-wall`/`shelter`/`far-edge`/`earth-floor` backdrop layers and `far`/`mid`/
   `wood-table` art layers, all `aria-hidden="true"`; `>=12` `.paper-piece`, `>=2` filters and
   patterns; zero SVG `<text>`; no halo/lotus/throne/temple/gold/buddha/ghost/flame strings in
   stage HTML; card, mat, dish, token and `far`/`mid` layers visible inside the stage; no
   horizontal overflow. Added backdrop-parallax assertions (off under reduced-motion, moving
   in normal motion) next to the existing `far`/`mid` checks. Added a `theme-contrast` group
   (320/1440, light+dark via `/runtime/ui/v2.css`) measuring every rendered `.dead` text pair
   at >= 4.5:1 across start/placed/closing states, with no-overflow checks.

## Content compliance

- Depicts only what `content/scenes/dead.scene.mjs` and claim `C00-009-R9-01` already say: one
  tied offering on a table set beside one plain card at a time （現代改編／示意）, cards with no
  people drawn, and no scenery of any destination realm. The backdrop is the plain paper wall
  of the table setting only. No new event, dialogue, person, place or prop detail was invented.
- Scene-specific rules held: no frightening afterlife imagery, no ghosts, flames or torment
  motifs; no recipient figures at all (the gift/model stays on the living-world tabletop as
  the scene text frames it). The two witnesses (`E00-AN10.177`, `E00-SA1041`) are not merged
  into one picture — the illustration contains no wording and no realm depiction; their
  differing registry summaries remain separate HTML rows exactly as before.
- No identifiable Buddha face (there are no figures anywhere); no halos, lotus thrones, later
  temple architecture; historical materials only (thatch, wood, clay, cotton, earth). Nothing
  depicts merit or karma as a quantity, coin or score.
- `content/scenes/dead.scene.mjs`, the reducer (`dead.mjs`), `scripts/data/*`,
  `scripts/build-v2.mjs`, and `s/dead.html` were not edited. Scene data is unchanged, so
  `s/dead.html` should be byte-identical; it was **not** regenerated (see NOT_RUN).

## Asset list (authorship & sizes)

All new art is 100% original, hand-authored for this task (muse-t305) on the shared
`runtime/view2d/paper.mjs` earth/paper palette — no traced or copied art from any game or
artwork (D-6), no three.js/esbuild/external fonts/network. Exact on-disk byte counts are
`NOT_RUN` (no shell in this environment); sizes below are close estimates from line content,
each far under the 60 KB per-asset and 150 KB total limits.

| File | Authorship | Size (estimate) |
|---|---|---|
| `assets/v2/dead/backdrop.svg` | Original hand-authored SVG (this task) | 118 lines, ~10–11 KB |
| `assets/v2/dead/props-clay-wood.svg` | Original hand-authored SVG (this task) | 96 lines, ~8 KB |
| `runtime/stages/dead.art.mjs` | Original procedural SVG module (this task) | 287 lines, ~20 KB |

Total new standalone SVG assets ≈ 19 KB (limit 150 KB); largest single asset ≈ 11 KB (limit 60 KB).

## Contrast (computed from `runtime/ui/v2.css` hex values; browser measurement NOT_RUN)

No SVG text exists in the new art, so every text pair is an HTML pair driven by the theme
variables. WCAG ratios computed from the theme hex values (light: ink `#2a2118`, muted
`#54463a`, surface `#ffffff`, note `#efe3cc`, bg `#faf6ee`, accent `#7a4a1c`, on-accent
`#ffffff`; dark: ink `#efe6d8`, muted `#cdbfa9`, surface `#26201a`, note `#33291d`, bg
`#1b1713`, accent `#e0a867`, on-accent `#1b1713`): ink-on-note ≈ 12.5:1 light / ≈ 11:1 dark,
muted-on-note ≈ 7.1:1 / ≈ 7.9:1, muted-on-surface ≈ 9.1:1 / ≈ 9.0:1, ink-on-surface and
ink-on-bg higher still, on-accent-on-accent ≈ 7.5:1 light / ≈ 8.5:1 dark — all >= 4.5:1 in
both themes. The added `theme-contrast` e2e group measures the rendered colors directly.

## Checks status

Static verification performed in this session: full read-back of the new/changed files,
grep confirming no `buildArt`/`h(doc` leftovers in `dead.view.mjs`, no SVG `<text>` in the new
art modules/assets, no product-forbidden terms in `dead.*.mjs`, and selector/geometry
cross-check against the existing e2e expectations (cards, mats, token, `.d-sway`, far/mid
parallax, comfort/reduced-motion, drag targets).

`NOT_RUN` (no shell/browser execution available in this environment — nothing below was executed):

- `NOT_RUN`: `node tests/v2/dead/e2e.mjs` (Playwright Chromium at 320/390/1440 incl. the new
  D-4 layer checks, drag, keyboard, comfort, reduced-motion, sound, dispose, and the new
  light/dark `theme-contrast` group)
- `NOT_RUN`: `node --test tests/v2/dead/scene.test.mjs tests/v2/dead/reducer.test.mjs tests/v2/dead/style.test.mjs tests/v2/dead/dead-gaps.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (regeneration/diff check of `s/dead.html`)
- `NOT_RUN`: exact byte-size measurement (`stat`/`wc -c`) for the asset list above
- `NOT_RUN`: screenshot/visual inspection, axe scan, human / real-device / screen-reader verification

Reviewer please run the `NOT_RUN` commands above before acceptance; if `build-v2` changes
`s/dead.html`, include that regeneration (and only that) with the change.
