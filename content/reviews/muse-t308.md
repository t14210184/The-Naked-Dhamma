# D-4 Art Upgrade Review — `eight-thoughts` (`muse-t308`)

## What changed

Scope honoured: reducer (`runtime/stages/eight-thoughts.mjs`), events, labels, scripture/registry text
(`content/scenes/eight-thoughts.scene.mjs` and claim `C06-002-R9-01`), and every existing e2e assertion
are unchanged. `scripts/data/*` and `scripts/build-v2.mjs` were not edited. `s/eight-thoughts.html` is
unchanged (scene data untouched; the page loads the view dynamically via `runtime/boot.mjs` and the
static page does not embed stage art, same pattern as the accepted `salt`/`metta` upgrades), so no
rebuild output was required — see NOT_RUN below.

1. **`runtime/stages/eight-thoughts.art.mjs` (new)** — original procedural inline SVG, built with the
   shared `runtime/view2d/paper.mjs` helpers (`paperDefs`, `grainPattern`, `paperPiece`, `EARTH`,
   `PAPER`, `shade`) following the accepted `salt`/`metta` pattern. No three.js, no esbuild, no external
   fonts/network, no external or traced art (D-6).
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a separate
     `<svg class="eight-thoughts-bg" aria-hidden="true" focusable="false">` with 3 cut-paper depth
     planes, each `aria-hidden`: `sky-hills` (flat paper sun disk, two moss hill ridges, the one small
     hanging tassel that sways gently), `far-reeds` (cut-paper reed tufts along the horizon), and
     `earth-ground` (rammed earth, contour lines, bank pebbles).
   - `buildStageArt`: the foreground `<svg class="eight-thoughts-art" role="img">` keeping the exact
     `[data-layer="far"]` / `[data-layer="mid"]`, `[data-part="table"]`, `[data-part="bag"]`,
     `[data-token]` selectors and the home/packed token coordinates of the base view, so drag/drop
     (bag/table hit-testing), token transitions and state selectors are unchanged. Clay/wood material
     look added: a perspective wooden plank table (wood-grain pattern, plank seams, grain curves,
     front face with nail heads, legs), a woven cotton travel bag (cloth shading gradient, woven
     bands, stitched flap/pocket/side seams, wooden toggles, rope handle), and eight pinched-clay
     tokens (paper-cut body with pale cut edge, cylindrical clay-shading gradient, foot ring, pale
     rim and lid knob).
   - **Text-only depiction**: the picture shows only what the scene text names — a table, eight
     small items, and a travel bag ("桌上有八件小物…背包"). The eight items stay abstract clay tokens
     (colour plus one small meaningless geometric mark each, as before); no item is given a meaning,
     object identity, person, place or event the text does not name. In particular nothing from
     either witness's differing details (the Pali medicine parable, the MA-only phrases, verses,
     Anuruddha/Buddha scenes in the registry story) is depicted or merged into the picture, and
     packing is never shown as a quantity, coin or score.
   - **D-5**: no person at all appears — no Buddha figure or face (from behind or otherwise). No
     halos, lotus thrones, temple architecture, gold, coins or merit/karma quantities. Historical
     materials only: wood, clay, cotton, rope, earth, paper.
2. **`runtime/stages/eight-thoughts.view.mjs` (updated)** — the old inline `buildArt`/`buildToken`
   moved into the art module; the view now mounts both `buildBackdrop` and `buildStageArt` into
   `.eight-thoughts-stage`, binds `createParallax` across the 3 backdrop layers plus `far`/`mid`,
   and supports `ctx.comfort` as object or boolean (with unsubscribe in `dispose()`, and
   `parallax.dispose()`). Rendering, drag, readout, captions, audio and closing logic are unchanged.
3. **`runtime/stages/eight-thoughts.style.mjs` (updated)** — text colours now come from
   `runtime/ui/v2.css` theme variables (`--ink`, `--muted`, `--bg`, `--surface`, `--line`, `--accent`,
   `--on-accent`, `--focus`, `--note`); notes/cites use `--muted` at full opacity instead of
   opacity-blended ink, so every HTML text pair keeps ≥ 4.5:1 in light and dark themes (hand luminance
   check from the v2.css values: weakest pairs ≈ 7:1 — muted-on-note and pressed-button pairs in both
   themes). The SVG contains no text, so there are no SVG text fills to contrast-check (asserted in
   e2e, and the contrast group also measures any `svg text` fill if one ever appears). `.eight-thoughts-bg`
   is layered behind `.eight-thoughts-art`; reduced-motion, `data-calm` and `html.comfort` rules stop
   the tassel sway, token transitions and parallax (comfort keeps ≥28px text / ≥56px controls).
4. **`tests/v2/eight-thoughts/e2e.mjs` (updated, additions only)** — every existing assertion kept.
   Added at 320/390/1440: backdrop presence/`aria-hidden`/`focusable`/box, ≥3 backdrop layers and
   ≥2 stage layers all `aria-hidden`, paper-pieces/filters/patterns present, eight tokens present,
   zero SVG `<text>`, forbidden motifs absent, state parts (table, bag, tokens, token `few`/`wisdom`)
   visible inside the stage, and no horizontal overflow. Added a reduced-motion parallax check (no
   layer transform under `prefers-reduced-motion`) and a `theme-contrast` group (320/1440 ×
   light/dark, loading `/runtime/ui/v2.css`) measuring all rendered `.eight-thoughts` text pairs
   (plus SVG text fills, currently none) across start/one-packed/full-closing states.

## Asset list (sizes & authorship)

All art is original and hand-authored in this session (Muse Spark) as procedural inline SVG using
the repo's shared paper helpers; nothing was traced, copied, or generated from external artwork.
No separate `.svg` asset files were added — the art is inline in the module below, as permitted.

| File | Authorship | Size / extent | Notes |
|---|---|---|---|
| `runtime/stages/eight-thoughts.art.mjs` | Original procedural SVG module (this task) | 259 lines, ≈18 KB (exact disk bytes `NOT_RUN` — shell disabled; well under the ≤60 KB per-asset limit) | `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`, `tokenSpots` |
| `runtime/stages/eight-thoughts.view.mjs` | Edited (this task) | 334 lines (was 384) | Imports art builders; mounts backdrop + stage art; parallax/comfort wiring; drag/render logic unchanged |
| `runtime/stages/eight-thoughts.style.mjs` | Edited (this task) | 52 lines | Theme-variable text colours, layered stage, muted notes/cites |
| `tests/v2/eight-thoughts/e2e.mjs` | Edited, additions only (this task) | 664 lines (was 524) | D-4 layer checks, reduced-motion parallax check, theme-contrast group |

Total new inline art ≈18 KB — well under the ≤150 KB total limit.
`s/eight-thoughts.html` unchanged (no scene/content change; regenerate with `node scripts/build-v2.mjs`
only if it changes).

## Checks NOT_RUN

No shell/browser execution is available in this workspace session, so the following were **not
executed** and must be run by the integrator:

- `NOT_RUN`: `node tests/v2/eight-thoughts/e2e.mjs` (includes the new D-4 layer checks, theme-contrast
  groups, reduced-motion parallax check, and the existing drag/keyboard/comfort/sound/dispose flows
  at 320–1440)
- `NOT_RUN`: `node --test tests/v2/eight-thoughts/scene.test.mjs tests/v2/eight-thoughts/reducer.test.mjs tests/v2/eight-thoughts/style.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (expected: `s/eight-thoughts.html` byte-identical, since no
  scene/registry text changed; if it does change, include the regenerated file)
- `NOT_RUN`: exact byte-size measurement (`wc -c` / `fs.statSync`)
- `NOT_RUN`: rendered-colour contrast measurement in a browser (the added e2e `theme-contrast`
  group performs this; ratios above are hand-computed from `runtime/ui/v2.css`)
- `NOT_RUN`: screenshot/visual inspection, screen-reader, real-device and human checks

Static verification performed instead: full re-read of the new art module, view, style and e2e
additions; selector/coordinate compatibility against the existing e2e expectations (token spots,
bag/table drop zones, `.et-sway`/`.et-ty` hooks, style-test exact selectors); hand contrast
computation from `runtime/ui/v2.css` light/dark variables for every text pair used.
