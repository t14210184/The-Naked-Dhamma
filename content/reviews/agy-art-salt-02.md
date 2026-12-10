# D-4 Art Upgrade Review — `salt` (`agy-art-salt-02`)

- **Task ID**: `r11-agy-art-20261210-05` (Slot `a`)
- **Issue**: `#38` (`[AGY-TASK] D-4 paper-cut / clay / wood art upgrade: salt`)
- **Verified Base SHA**: `26eca8d4b261aa59cb9d1763c3691951d34e154c`
- **Scope / Constraints**: Only files matching `allowed_paths` were created or modified. Reducer (`runtime/stages/salt.mjs`), scene text/quotes (`content/scenes/salt.scene.mjs`), shared files (`runtime/ui/v2.css`, `runtime/core/*`, `runtime/view2d/*`), and `s/salt.html` were left untouched.

## What Changed

1. **`runtime/stages/salt.art.mjs` (new)**:
   - Extracted and upgraded the `salt` stage art from `salt.view.mjs` into dedicated pure SVG/DOM builders using `runtime/view2d/paper.mjs` (`EARTH`, `PAPER`, `paperDefs`, `grainPattern`, `paperPiece`, `shade`, `mix`) and `runtime/view2d/svg.mjs`.
   - Added `populateBackdrop` / `backdropSvg` / `buildBackdrop` generating a 4-layer cut-paper backdrop (`<svg class="salt-bg" aria-hidden="true" focusable="false">`):
     - `sky-hills`: cut-paper sun disk (flat disk, no glow/halo) and two layered hill ridges.
     - `shelter`: rustic thatch-and-timber shelter eaves with wooden posts, cord lashings, and plain woven cotton shade cloth.
     - `far-reeds`: cut-paper riverbank reed blades.
     - `earth-terrace`: layered rammed-earth shore terrace and smooth bank pebbles.
   - Upgraded `buildStageArt` (`<svg class="salt-art" role="img">`):
     - Preserved `[data-layer="far"]`, `[data-layer="mid"]`, `[data-part="river"]`, `[data-part="cup"]`, `[data-part="cup-water"]`, `[data-part="cup-cloud"]`, `[data-part="dish"]`, `[data-part="grains"]`, `[data-grain="0..13"]`, and exact `grainSpots` coordinates so all state transitions remain unobstructed and existing selectors stay intact.
     - Added `[data-layer="wood-bench"]` (`aria-hidden="true"`): pegged wooden plank, woven cotton coaster mat, and carved wooden salt scoop.
     - Upgraded clay beaker (`[data-part="cup"]`) with foot ring, coiled clay ridges, cylindrical shading gradient, hollow pulled clay handle, and rim highlight; upgraded clay salt dish (`[data-part="dish"]`) with inner hollow shadow; added faceted highlight on cut-paper salt crystals.
   - Historical props only (thatch, wood, clay, cotton, earth, water); no halos, lotus thrones, temple architecture, gold, or Buddha face.

2. **`assets/v2/salt/backdrop.svg` and `assets/v2/salt/props-clay-wood.svg` (new)**:
   - Hand-authored standalone pure-ASCII SVG assets documenting the paper-cut backdrop layers and clay/wood/cotton props, each with `aria-hidden="true"` and `focusable="false"`.

3. **`runtime/stages/salt.style.mjs` (updated)**:
   - Mapped text and surface tokens to `runtime/ui/v2.css` theme variables (`--bg`, `--ink`, `--muted`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`).
   - Replaced reduced-opacity text styling on `.salt-note`, `blockquote cite`, and `button[aria-disabled=true]` with `--s-muted` / `--s-line` so all text pairs maintain >= 4.5:1 contrast in both light and dark themes.
   - Layered `.salt-bg` (`position: absolute; inset: 0; z-index: 0; pointer-events: none`) behind `.salt-art` (`position: relative; z-index: 1`) inside `.salt-stage`.
   - Added `.salt[data-comfort="1"]` alongside `html.comfort .salt` so comfort mode enforces >= 28px text, >= 56x56px controls, and stops all motion whether triggered by `html.comfort` or `ctx.comfort.on`.

4. **`runtime/stages/salt.view.mjs` (updated)**:
   - Imports art builders and constants from `./salt.art.mjs`.
   - Mounts both `artBg` (`buildBackdrop`) and `art.svg` (`buildStageArt`) into `.salt-stage`.
   - Binds `createParallax` across `sky-hills`, `shelter`, `far-reeds`, `earth-terrace`, `far`, and `mid` layers, disabled under reduced motion and comfort mode.
   - Supports `ctx.comfort` as an object (`ctx.comfort.on`, `ctx.comfort.subscribe`) as well as `html.comfort` and legacy boolean values, and cleans up `unsubComfort` in `dispose()`.

5. **`tests/v2/salt/e2e.mjs` (updated)**:
   - Left every existing assertion unchanged.
   - Added checks across `320`, `390`, `1440` viewports for:
     - `svg.salt-bg` presence, `aria-hidden="true"`, `focusable="false"`, and non-zero bounding box.
     - `>= 4` backdrop `[data-layer]` groups and `>= 3` stage art `[data-layer]` groups with `aria-hidden="true"`, `.paper-piece`, `<filter>`, `<pattern>`, and absence of forbidden motifs.
     - State parts (`cup-water`, `dish`, `river`, `.pp`, `data-grain="0"`) visible inside `.salt-stage` and no horizontal overflow (`320`–`1440`).
     - Backdrop parallax off in `reduced-motion` and active in `normal-motion`.
   - Added `theme-contrast` group loading `/runtime/ui/v2.css` at `320` and `1440` in both `light` and `dark` themes (`data-theme="light"` / `"dark"`), checking >= 4.5:1 WCAG contrast on all visible `.salt` text elements across start, cup, river, and closing states, plus zero horizontal overflow.

## Asset List (Sizes & Authorship)

All new assets are original, hand-authored procedural/vector works created for this ticket (`r11-agy-art-20261210-05`, slot `a`), using `runtime/view2d/paper.mjs` earth/paper palette rules (D-6: no traced or copied external game/artwork).

| File | Authorship | Size / Extent | Notes |
|---|---|---|---|
| `assets/v2/salt/backdrop.svg` | Original hand-authored SVG (this task) | 122 lines, pure ASCII (exact disk bytes `NOT_RUN` — shell disabled; < 8 KB, well within <= 60 KB limit) | 4-layer paper-cut backdrop (`sky-hills`, `shelter`, `far-reeds`, `earth-terrace`) |
| `assets/v2/salt/props-clay-wood.svg` | Original hand-authored SVG (this task) | 86 lines, pure ASCII (exact disk bytes `NOT_RUN` — shell disabled; < 6 KB, well within <= 60 KB limit) | Clay beaker, pinched clay dish, wooden plank, carved wooden scoop, woven cotton mat |
| `runtime/stages/salt.art.mjs` | Original procedural SVG module (this task) | 333 lines (exact disk bytes `NOT_RUN` — shell disabled) | Inline SVG builders `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt` |

Total new assets are well under the `<= 60 KB` per-asset and `<= 150 KB` total limits.

## Checks Status (`NOT_RUN` Disclosure)

Shell commands, URL execution, and browser execution are disabled by policy in this dispatch environment, so no automated or manual runtime checks were executed in this run:

- **`NOT_RUN`**: `node tests/v2/run.mjs` (including `tests/v2/salt/reducer.test.mjs`, `tests/v2/salt/scene.test.mjs`, `tests/v2/drum/drum.test.mjs`, and all other `*.test.mjs`)
- **`NOT_RUN`**: `node tests/v2/salt/e2e.mjs` (Playwright Chromium checks at 320 / 390 / 1440, comfort mode, reduced motion, theme contrast, dispose leak check)
- **`NOT_RUN`**: `node scripts/build-v2.mjs` / static byte size check via `fs.statSync` / `wc -c`
- **`NOT_RUN`**: `@axe-core/playwright` scan
- **`NOT_RUN`**: Human / real-device / screen-reader / audio playback verification
