# D-4 Art Upgrade Review — `eightfold` (`muse-t309`)

## What changed

Scope honoured: reducer (`runtime/stages/eightfold.mjs`), events (`PLACE`/`RETRY`), labels, scripture/
registry text (`content/scenes/eightfold.scene.mjs`, claim `C11-002-R9-03` and its four witnesses), and
every existing e2e assertion are unchanged. `scripts/data/*` and `scripts/build-v2.mjs` were not edited.
`content/scenes/eightfold.scene.mjs` was not edited either, and `s/eightfold.html` is expected unchanged
(scene data untouched; the static page loads the view dynamically via `runtime/boot.mjs` and does not
embed stage art — same pattern as the accepted `salt`/`metta`/`eight-thoughts` upgrades), so no rebuild
output is included — see NOT_RUN below.

1. **`runtime/stages/eightfold.art.mjs` (new)** — original procedural inline SVG, built with the shared
   `runtime/view2d/paper.mjs` helpers (`paperDefs`, `grainPattern`, `paperPiece`, `EARTH`, `PAPER`,
   `mix`, `shade`) following the accepted `salt`/`metta` pattern. No three.js, no esbuild, no external
   fonts/network, no external or traced art (D-6).
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a separate
     `<svg class="eightfold-bg" aria-hidden="true" focusable="false">` with 3 cut-paper depth planes,
     each `aria-hidden`: `sky-hills` (flat paper sun disk, gently drifting clouds, two moss hill
     ridges), `shelter` (thatch-and-timber eave, plain cotton hanging cloth, cord lashing), and
     `earth-ground` (rammed earth, contour line, pebbles).
   - `buildStageArt`: the foreground `<svg class="eightfold-art" aria-hidden="true" focusable="false">`
     carrying `[data-layer="far"]` (grass horizon strip) and `[data-layer="mid"]` (ground shadow and
     tufts) for parallax, plus the scene-named objects: a carved wooden plank table (wood-grain
     pattern, plank seams, grain curves, front face with nail heads, legs), a woven cotton mat on the
     tabletop, eight equal paper card tiles (cut shadow, pale cut edge, paper face, fibre grain, plain
     inner frame, thread hole), eight cotton threads, and the empty ring loop (clay band wrapped with
     wood-tone fibre) lying flat on the mat.
   - `applyGame(tiles, game)`: mirrors placed state onto the echo — a placed tile takes a clay tint
     and a solid darker thread, the front tile also takes the theme focus colour — without hiding or
     replacing any control. The card buttons, ring button, captions, and readout below the stage
     remain the visible source of the same state.
   - **Text-only depiction**: the picture shows only what the scene text names — a table, eight cards,
     and an empty ring (`text.stageLabel`: the ring is a modern model, not a historical
     reconstruction). Tiles stay abstract equal paper cards with no letters, numbers, or object
     identity; no event, dialogue, person, or place beyond the scene/registry text is invented.
     Nothing from any witness's differing per-factor readings is depicted or merged into the picture:
     the tiles carry no reading text at all, and every reading stays on its own witness in the HTML
     list below the ring, unchanged. Placing a card is never shown as a quantity, coin, or score.
   - **Network, not a wheel** (scene-specific): the eight equal tiles sit in two rows of four on the
     mat and each links to the flat ring loop by a cotton thread ending on the loop *perimeter* —
     a web on the tabletop with an empty centre. There is no hub, no spokes, no axle, no numbering,
     and no size or position hierarchy, so no factor is shown ahead of another; the HTML ring button
     and readout likewise keep all eight on one ring with no tally.
   - **D-5**: no person at all appears — no Buddha figure or face (from behind or otherwise). No
     halos, lotus thrones, temple architecture, gold, coins, or merit/karma quantities. Historical
     materials only: thatch, wood, clay, cotton, earth, paper.
2. **`runtime/stages/eightfold.view.mjs` (updated, additive wiring only)** — imports the art builders,
   `createParallax`, and `resolvePalette`; mounts `.eightfold-stage` (backdrop + stage art) between the
   invite and the untouched panel; binds parallax across the 3 backdrop planes plus `far`/`mid` only
   (tiles, threads, and loop stay fixed); supports `ctx.comfort` as object or boolean (subscribe in
   `applyCalm`, unsubscribe + `parallax.dispose()` in `dispose()`); and calls `applyArtGame` inside the
   existing `render()`. Drag swallow handling, keyboard/focus behaviour, captions, audio, readout, and
   closing logic are byte-for-byte the previous code outside these insertions. Placing the stage
   *above* the panel (not between cards and ring) leaves the card-to-ring span, and therefore every
   existing narrow-width viewport assertion, unchanged.
3. **`runtime/stages/eightfold.style.mjs` (updated)** — adds `--ef-muted: var(--muted, …)` and uses it
   at full opacity for notes/cites (replacing blended `opacity:.85` ink); adds `.eightfold-stage`
   layering rules (border/radius/shadow consistent with salt/metta, SVGs `pointer-events:none` so no
   hit target is ever covered), the `eightfold-drift` cloud keyframes, a tile-face fill transition,
   and a comfort rule lifting the readings cites to ≥28px. All existing rules the unit style test pins
   (28px comfort text, 56px comfort controls, 48px base controls, motion-off selectors, ≥2px focus
   outline, no-opacity idle rule) are preserved verbatim. Reduced-motion media, `data-calm`, and
   `html.comfort` rules stop the cloud drift, tile transitions, sway, and parallax.
   Contrast (hand-computed from `runtime/ui/v2.css` light/dark values; weakest pairs measured):
   muted-on-note ≈ 7.1:1 light / 7.9:1 dark, muted-on-surface ≈ 9:1, ink-on-surface/note > 10:1,
   pressed-card on-accent-on-accent ≈ 7.4:1 light / 8.6:1 dark — every HTML text pair ≥ 4.5:1 in
   both themes. The SVG contains no text elements (asserted in e2e), so there are no SVG text fills
   to measure; the added contrast group also fails if any SVG `<text>` ever appears.
4. **`tests/v2/eightfold/e2e.mjs` (updated, additions only)** — every existing assertion kept verbatim.
   Added at 320/390/1440: stage/backdrop/foreground presence, `aria-hidden`, `focusable="false"`, box
   sizes, ≥3 backdrop layers and ≥2 art layers all `aria-hidden` (named `sky-hills`/`shelter`/
   `earth-ground`), paper-pieces/filters/patterns present, table/mat/threads/ring/tiles visible
   inside the stage, eight tiles and eight threads, zero SVG `<text>`, forbidden motifs absent
   (halo/lotus/throne/temple/gold/buddha/wheel/spoke/hub), no horizontal overflow; a tile-echo test
   (place view → tile `data-on`/`data-front`, solid thread, button still pressed; reset → cleared);
   a reduced-motion check (no layer carries a parallax transform); a normal-motion parallax check
   (shelter layer shifts with the pointer); and a `theme-contrast` group (320/1440 × light/dark,
   loading `/runtime/ui/v2.css`) measuring all rendered `.eightfold` text pairs across
   start/one-placed/full-closing states at ≥ 4.5:1.

## Asset list (sizes & authorship)

All art is original and hand-authored in this session (Muse Spark) as procedural inline SVG using
the repo's shared paper helpers; nothing was traced, copied, or generated from external artwork.
No separate `.svg` asset files were added — the art is inline in the module below, as permitted.

| File | Authorship | Size / extent | Notes |
|---|---|---|---|
| `runtime/stages/eightfold.art.mjs` | Original procedural SVG module (this task) | 323 lines, ≈20 KB (exact disk bytes `NOT_RUN` — shell disabled; well under the ≤60 KB per-asset limit) | `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`, `applyGame`, `TILE_SPOTS`, `RING_C` |
| `runtime/stages/eightfold.view.mjs` | Edited, additive wiring (this task) | 373 lines (was 340) | Mounts stage + backdrop, parallax/comfort wiring, tile echo in `render()`; drag/render logic otherwise unchanged |
| `runtime/stages/eightfold.style.mjs` | Edited (this task) | 76 lines (was 64) | `--ef-muted` text colours, stage layering, cloud drift, readings-cite comfort size |
| `tests/v2/eightfold/e2e.mjs` | Edited, additions only (this task) | 773 lines (was 605) | D-4 layer/tile/parallax checks, theme-contrast group |

Total new/changed art-related bytes ≈ 35 KB — well under the ≤150 KB total limit.
`runtime/stages/eightfold.mjs`, `content/scenes/eightfold.scene.mjs`, `scripts/data/*`, and
`scripts/build-v2.mjs` are unchanged. `s/eightfold.html` expected unchanged (no scene/content change;
regenerate with `node scripts/build-v2.mjs` only if it changes, and include it if so).

## Checks NOT_RUN

No shell/browser execution is available in this workspace session, so the following were **not
executed** and must be run by the integrator:

- `NOT_RUN`: `node tests/v2/eightfold/e2e.mjs` (includes the new D-4 layer checks, tile-echo and
  parallax checks, theme-contrast groups, and the existing drag/keyboard/comfort/sound/dispose flows
  at 320–1440)
- `NOT_RUN`: `node --test tests/v2/eightfold/scene.test.mjs tests/v2/eightfold/reducer.test.mjs tests/v2/eightfold/style.test.mjs tests/v2/eightfold/fix06.test.mjs tests/v2/eightfold/eightfold-gaps.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (expected: `s/eightfold.html` byte-identical, since no
  scene/registry text changed and the static page does not embed stage art; if it does change,
  include the regenerated file)
- `NOT_RUN`: exact byte-size measurement (`wc -c` / `fs.statSync`)
- `NOT_RUN`: rendered-colour contrast measurement in a browser (the added e2e `theme-contrast`
  group performs this; ratios above are hand-computed from `runtime/ui/v2.css`)
- `NOT_RUN`: screenshot/visual inspection, screen-reader, real-device and human checks

Static verification performed instead: full re-read of the new art module, view, style, and e2e
additions; selector/coordinate compatibility against the existing e2e expectations (stage placed
above the panel so the card-to-ring span is unchanged, sway/calm hooks intact, fix06 view-string
pins intact, style-test exact selectors intact); forbidden product-term scan by eye over the new
stage sources (they are picked up by `build-v2.mjs` source scanning); hand contrast computation
from `runtime/ui/v2.css` light/dark variables for every text pair used.
