# AGY Art Upgrade Review: `arrow` (D-4)

- **Task**: D-4 paper-cut / clay / wood art upgrade for the `arrow` (毒箭譬喻) scene
- **Issue**: `#44`
- **Base SHA**: `2c633d3974e8cd8e42bb69b7bbbbd94feb99878b`

## What Changed

1. **`runtime/stages/arrow.art.mjs`** (new)
   - Added procedural cut-paper, clay, and wood SVG art builders using `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`, `PAPER`, `mix`, `shade`) and `runtime/view2d/svg.mjs` (`h`, `fmt`).
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg`: builds a 4-layer `svg.arrow-bg` (`aria-hidden="true"`, `focusable="false"`) with `sky-hills` (flat cut-paper sun disk with no halo/glow, rolling hills), `courtyard` (low mud-brick wall and timber rail), `shelter` (rustic straw-thatch and timber eaves with cord lashings and woven cotton cloth), and `earth-ground` (layered rammed-earth terrace and river pebbles).
   - `buildStageArt`: builds `svg.arrow-art` with `far` and `mid` parallax layers plus a grounded `props` layer (all `aria-hidden="true"`): woven cotton mat beneath the struck figure and a carved wooden healer bench holding a folded cotton bandage stack, a pinched clay mortar with wooden pestle, and a coiled terracotta medicine jar with cylindrical gradient shading.
   - Preserves the existing state indicators (`[data-part="questions"]` with `.a-qcard[data-card="0..2"]` and `[data-part="caremark"]`), upgrading them to layered cut-paper slips and a clay/paper care medallion.
   - `buildArrowProp`: renders the stylised cut-paper wooden arrow shaft, slate/stone arrowhead, and terracotta paper fletching beside the struck figure with no wound or blood depicted.
2. **`assets/v2/arrow/backdrop.svg`** (new)
   - Hand-authored standalone cut-paper SVG backdrop (`aria-hidden="true"`, `focusable="false"`, no `<script>`, `<image>`, `href`, `<text>`, or banned motifs) matching the historical village/shelter palette and material rules (thatch, wood, clay, cotton, earth, stone).
3. **`runtime/stages/arrow.style.mjs`** (edited)
   - Mapped `--a-*` custom properties to `runtime/ui/v2.css` theme variables (`--bg`, `--ink`, `--muted`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`) so all text pairs maintain >= 4.5:1 contrast in both light and dark themes.
   - Replaced `opacity: .55` on `button[aria-disabled=true]` and `opacity: .85` on `.arrow-note` / `blockquote cite` with `--a-muted` so dark-mode contrast stays >= 4.5:1.
   - Layered `.arrow-bg` (`z-index: 0`, `pointer-events: none`) behind `.arrow-art` (`z-index: 1`) inside `.arrow-stage` (`width: 100%`, `max-width: 100%`).
   - Added `.arrow[data-comfort="1"]` parity alongside `html.comfort .arrow` and preserved `prefers-reduced-motion` / `data-calm="1"` animation/transition disabling.
4. **`runtime/stages/arrow.view.mjs`** (edited)
   - Wired `buildBackdrop`, `buildStageArt`, and `buildArrowProp` from `runtime/stages/arrow.art.mjs`, attaching all 6 depth layers (`sky-hills`, `courtyard`, `shelter`, `earth-ground`, `far`, `mid`) to `createParallax(stage, bgLayers, ...)`.
   - Kept reducer (`runtime/stages/arrow.mjs`), events, labels, scripture quotes, audio, captions, readout, closing, and existing `data-*` attributes unchanged.
   - Updated `isComfort()` to read `ctx.comfort.on` when `ctx.comfort` is an object (and subscribe/unsubscribe `ctx.comfort.subscribe` when present), with an `// AGY-NOTE:` documenting compatibility fallback for `tests/v2/arrow/harness/harness.mjs` (outside `allowed_paths`).
5. **`tests/v2/arrow/e2e.mjs`** (edited)
   - Kept all existing assertions unchanged.
   - Added D-4 checks at 320, 390, and 1440 px verifying `svg.arrow-bg`, `aria-hidden="true"` on backdrop and decorative layers, `paper-piece` / filter / pattern counts, absence of banned motifs (`halo|lotus|throne|temple|gold|buddha`), unobstructed state parts, and zero horizontal overflow (`documentElement.scrollWidth <= window.innerWidth`).
   - Added backdrop parallax assertions in `reduced-motion` and `normal-motion`, plus a `theme-contrast` group verifying >= 4.5:1 text contrast and no horizontal overflow in both `light` and `dark` themes at 320 and 1440 px.

## Asset & File List

| Path | Kind | Authorship & Compliance | Size |
| --- | --- | --- | --- |
| `assets/v2/arrow/backdrop.svg` | Static cut-paper SVG backdrop | Original hand-authored SVG for The Naked Dhamma; D-4 historical materials only; no Buddha face (D-5); no copied/traced art (D-6) | Under 60 KB budget (exact `stat` byte count `NOT_RUN` — shell disabled by policy) |
| `runtime/stages/arrow.art.mjs` | Procedural SVG art module | Original procedural SVG builders using `runtime/view2d/paper.mjs` and `svg.mjs`; D-4/D-5/D-6 compliant | Under 60 KB budget (exact `stat` byte count `NOT_RUN` — shell disabled by policy) |
| `runtime/stages/arrow.style.mjs` | Scoped view CSS | Updated theme-variable styling and comfort/reduced-motion rules | — |
| `runtime/stages/arrow.view.mjs` | Stage DOM view | Updated view wiring layered art, parallax, and `ctx.comfort.on` object support | — |
| `tests/v2/arrow/e2e.mjs` | Playwright e2e suite | Added D-4 layer, `aria-hidden`, parallax, contrast, and overflow checks | — |
| `content/reviews/agy-art-arrow-01.md` | Review summary | Original documentation of changes and verification status | — |

## Checks Status (`NOT_RUN`)

Shell command execution is disabled by policy in this dispatch environment, so no runtime or filesystem commands were executed. The following checks are `NOT_RUN` and must be run by the coordinator/CI:

- `NOT_RUN`: `node tests/v2/run.mjs` (including `tests/v2/arrow/reducer.test.mjs` and `tests/v2/arrow/scene.test.mjs`)
- `NOT_RUN`: `node tests/v2/arrow/e2e.mjs` (Chromium e2e at 320 / 390 / 1440 px, comfort mode, reduced motion, theme contrast)
- `NOT_RUN`: Exact byte-size measurement (`fs.statSync` / `wc -c`) for `assets/v2/arrow/backdrop.svg` and total new asset footprint verification
- `NOT_RUN`: `@axe-core/playwright` accessibility audit, WebKit/Safari cross-browser check, human visual inspection, real-device touch/zoom check, screen-reader announcement check, and real audio output check
