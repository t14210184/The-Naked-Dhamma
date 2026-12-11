# D-4 Art Upgrade Review — `council-500` (`muse-t303`)

## What changed

Scope honoured: reducer (`runtime/stages/council-500.mjs`), events, labels, scripture/registry text
(`content/scenes/council-500.scene.mjs`), and every existing e2e assertion are unchanged.
`scripts/data/*` and `scripts/build-v2.mjs` were not edited. `s/council-500.html` is unchanged
(scene data untouched; the page loads the view dynamically via `runtime/boot.mjs`), so no rebuild
output was required — see NOT_RUN below.

1. **`runtime/stages/council-500.art.mjs` (new)** — original procedural inline SVG, built with the
   shared `runtime/view2d/paper.mjs` helpers (`paperDefs`, `grainPattern`, `paperPiece`, `EARTH`,
   `PAPER`, `mix`, `shade`) following the accepted `salt`/`metta` pattern. No three.js, no esbuild,
   no external fonts/network, no external or traced art (D-6).
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a separate `<svg class="council-bg"
     aria-hidden="true" focusable="false">` with 4 cut-paper depth planes, each `aria-hidden`: 
     `sky-hills` (flat paper sun disk, drifting paper clouds, two hill ridges), `shelter`
     (thatch-and-timber eaves, posts, cord lashings, plain woven cotton cloth), `far-reeds`
     (low timber rails + reed tufts), `earth-ground` (rammed earth, contour lines, pebbles).
   - `buildStageArt`: the foreground `<svg class="council-art" role="img">` keeping the exact
     `[data-layer="far"]` / `[data-layer="mid"]`, `[data-part="table"]`, `[data-part="limit-card"]`,
     `[data-part="tray"]`, `[data-token="0..2"]`, slot and token coordinates of the base view, so
     drag/drop, parallax and state selectors are unchanged. Clay/wood material look added:
     pegged wooden table and tray with a wood-grain pattern, woven straw mat, clay water jar with
     throwing ring and clay-shading gradient, wooden scoop, clay stand for the limitation card.
   - **Oral recitation only**: the picture shows only the modern model the scene text describes
     (table, tray, three separate cards, limitation card, the standing demonstrator puppet).
     It does not depict the historical gathering, any named person, speech or place, and does not
     merge the three witnesses' differing details into one event. Cards carry simple geometric
     stamps (ring / triangle / diamond); the previous text-like line strokes were removed.
     There are no books, no palm-leaf manuscripts, no `<text>`/writing glyphs anywhere in the art.
   - **D-5**: no Buddha figure or face appears (the generic front-facing demonstrator puppet is
     the pre-existing shared puppet, not a Buddha). No halos, lotus thrones, temple architecture,
     gold, coins, scores, or merit/karma quantities. Historical props only: thatch, wood, clay,
     cotton, straw, rammed earth.
2. **`runtime/stages/council-500.view.mjs` (updated)** — the old inline `buildArt` moved into the
   art module; the view now mounts both `buildBackdrop` and `buildStageArt` into `.council-stage`,
   binds `createParallax` across the 4 backdrop layers plus `far`/`mid`, and supports
   `ctx.comfort` as object or boolean (with unsubscribe in `dispose()`). Rendering, drag, readout,
   captions, audio and closing logic are byte-for-byte the previous behaviour.
3. **`runtime/stages/council-500.style.mjs` (updated)** — text colours now come from
   `runtime/ui/v2.css` theme variables (`--ink`, `--muted`, `--surface`, `--line`, `--accent`,
   `--on-accent`, `--focus`, `--note`); notes/cites use `--muted` instead of reduced-opacity ink,
   so every HTML text pair keeps ≥ 4.5:1 in light and dark themes (hand luminance check from the
   v2.css values: weakest pair ≈ 7:1). The SVG contains no text, so there are no SVG text fills
   to contrast-check (asserted in e2e). `.council-bg` is layered behind `.council-art`;
   `[data-comfort="1"]` variants added alongside `html.comfort` (≥28px text, ≥56px controls,
   all animation/transition off), plus reduced-motion and calm rules stop cloud drift, pennant
   sway, token transitions and parallax.
4. **`tests/v2/council-500/e2e.mjs` (updated, additions only)** — every existing assertion kept.
   Added at 320/390/1440: backdrop presence/`aria-hidden`/`focusable`/box, ≥4 backdrop layers and
   ≥2 stage layers all `aria-hidden`, paper-pieces/filters/patterns present, forbidden motifs
   absent, zero SVG `<text>`, zero book/manuscript parts, state parts (table, limit-card, tray,
   clay-jar, straw-mat, token 0, puppet) visible inside the stage, and no horizontal overflow.
   Added a `theme-contrast` group (320/1440 × light/dark, loading `/runtime/ui/v2.css`) measuring
   all rendered `.council` text pairs across start/laid/closing states.

## Asset list (sizes & authorship)

All art is original and hand-authored in this session (Muse Spark) as procedural inline SVG using
the repo's shared paper helpers; nothing was traced, copied, or generated from external artwork.
No separate `.svg` asset files were added — the art is inline in the module below, as permitted.

| File | Authorship | Size / extent | Notes |
|---|---|---|---|
| `runtime/stages/council-500.art.mjs` | Original procedural SVG module (this task) | 282 lines, ≈15 KB (exact disk bytes `NOT_RUN` — shell disabled; well under the ≤60 KB per-asset limit) | `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt` |
| `runtime/stages/council-500.view.mjs` | Edited (this task) | 352 lines (was 414) | Imports art builders; mounts backdrop + stage art; parallax/comfort wiring |
| `runtime/stages/council-500.style.mjs` | Edited (this task) | 56 lines | Theme-variable text colours, layered stage, comfort variants |

Total new inline art ≈15 KB — well under the ≤150 KB total limit.

## Checks NOT_RUN

No shell/browser execution is available in this workspace session, so the following were **not
executed** and must be run by the integrator:

- `NOT_RUN`: `node tests/v2/council-500/e2e.mjs` (includes the new D-4 layer checks, theme-contrast
  groups, drag/keyboard/comfort/reduced-motion/dispose flows at 320–1440)
- `NOT_RUN`: `node --test tests/v2/council-500/scene.test.mjs tests/v2/council-500/reducer.test.mjs tests/v2/council-500/style.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (expected: `s/council-500.html` byte-identical, since no
  scene/registry text changed; if it does change, include the regenerated file)
- `NOT_RUN`: exact byte-size measurement (`wc -c` / `fs.statSync`)
- `NOT_RUN`: rendered-colour contrast measurement in a browser (the added e2e `theme-contrast`
  group performs this; ratios above are hand-computed from `runtime/ui/v2.css`)
- `NOT_RUN`: screenshot/visual inspection, screen-reader, real-device and human checks
