# D-4 Art Upgrade Review: `metta` (百鍋／三百釜與慈心)

- **Issue**: #53 (`[AGY-TASK] D-4 paper-cut / clay / wood art upgrade: metta (reissue)`)
- **Task ID**: `r11-agy-art-20261210-07t` (Slot `a`)
- **Base SHA**: `cf76601411756778560efa61fa19a06dd12e97de`
- **Scene**: `metta` (`C00-005-R9-01`, witnesses `E00-SN20.4` and `E00-SA1253`, `draft: true` untouched)

## What Changed

1. **`runtime/stages/metta.art.mjs`** (created)
   - Extracted and upgraded the scene illustration into a dedicated procedural SVG art module using `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`, `PAPER`, `shade`, `mix`) and `runtime/view2d/svg.mjs` (`h`, `fmt`).
   - Built a 4-plane cut-paper backdrop (`populateBackdrop`, `buildBackdrop`, `backdropSvg`) with `aria-hidden="true"` and `focusable="false"`:
     - `sky-hills`: paper-grain sky sheet, flat cut-paper sun disk (no glow/halo), drifting cut-paper clouds (`.m-clouds`), and two overlapping cut-paper hills.
     - `shelter`: top-left rustic thatch-and-timber village awning with cord lashing and a woven plain cotton hanging cloth (clear of the comparison tracks).
     - `far-pasture`: weathered timber pasture fence rails and cut-paper reed tufts.
     - `earth-ground`: layered rammed-earth yard with subtle earth contour strokes and river/earth pebbles.
   - Built foreground interactive/state SVG (`buildStageArt`) keeping all existing state parts (`gift-track`, `gift-bar` with 3 `.m-seg` segments, `metta-track`, `metta-bar`, `metta-ticks`, `cow`, `.pp`):
     - `far` and `mid` decorative layers (`aria-hidden="true"`) featuring cut-paper foliage, a carved wooden serving plank with a woven cotton runner on the left, and a straw pasture mat with a wooden milking stool on the right.
     - Grounded terracotta clay cooking pots (`pots-hearth`) on the wooden serving plank and clay cooking pot icons (`miniClayPot`) inside each of the three offering segments (no quantity score, gauge needle, or ranking).
     - Upgraded `cow` and milking moment (`milk-pot`, `milk-surface`, `milk-stream`): replaced the blue-grey bucket with a coiled terracotta clay milking vessel on a woven straw pad, plus a cotton-sleeved hand pulling the cow's teat with a thin milk stream.
     - Historical props only (thatch, wood, terracotta clay, cotton, straw, earth). No halos, no lotus thrones, no later temple architecture, and no identifiable Buddha face.

2. **`assets/v2/metta/backdrop.svg`** (created)
   - Standalone hand-authored cut-paper SVG backdrop asset matching `backdropSvg({ p: "metta-asset" })`, with `aria-hidden="true"` and `focusable="false"`.

3. **`runtime/stages/metta.style.mjs`** (updated)
   - Bound all text, button, tag, caption, readout, closing, and blockquote colors to `runtime/ui/v2.css` theme variables (`--bg`, `--ink`, `--muted`, `--surface`, `--line`, `--accent`, `--on-accent`, `--focus`, `--note`).
   - Replaced `opacity: .55` on `button[aria-disabled=true]` and `opacity: .85` on `.metta-note` / `blockquote cite` with `color: var(--s-muted)` so every text pair maintains >= 4.5:1 contrast in both light and dark themes.
   - Added layered `.metta-bg` / `.metta-art` positioning inside `.metta-stage`, `.m-milk` opacity state transition, `width: 100%; max-width: 100%` overflow guards, and `[data-comfort="1"]` selectors alongside `html.comfort` and `prefers-reduced-motion`.

4. **`runtime/stages/metta.view.mjs`** (updated)
   - Wired `buildBackdrop` and `buildStageArt` from `metta.art.mjs` into `.metta-stage`.
   - Updated comfort detection (`isComfort`) to read `ctx.comfort.on` as an object (falling back safely if a boolean is passed by a legacy test harness, plus `html.classList.contains("comfort")`), and subscribed/unsubscribed to `ctx.comfort.subscribe`.
   - Attached `createParallax` to `.metta-stage` across all 4 backdrop layers (`sky-hills`, `shelter`, `far-pasture`, `earth-ground`) plus `far` and `mid` foreground layers.
   - Positioned the `createPuppet` figure at `(156, 226)` with `scale: 0.96` between the clay cooking pots and the cow/milking moment, below the comparison tracks.
   - Preserved reducer (`metta.mjs`), events, labels, quotes, captions, and scripture text (`metta.scene.mjs`) untouched.

5. **`tests/v2/metta/e2e.mjs`** (updated)
   - Kept every existing assertion unchanged.
   - Added `D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow` checks at `320`, `390`, and `1440` viewports.
   - Added backdrop parallax assertions in `reduced-motion` and `normal-motion`.
   - Added `theme-contrast` test group loading `/runtime/ui/v2.css` at `320` and `1440` to verify >= 4.5:1 text contrast and zero horizontal overflow across `light` and `dark` themes in start, gift, and metta/closing states.

## Asset List, Sizes & Authorship

| Asset / Art Module | Authorship | Size / Scope Notes |
|---|---|---|
| `assets/v2/metta/backdrop.svg` | 100% original hand-authored cut-paper SVG (no traced or copied external art; generated from our `metta.art.mjs` geometry) | 151 lines, pure-ASCII SVG (exact on-disk `stat` byte measurement is `NOT_RUN` due to shell-disabled policy; well under 60 KB per-asset and 150 KB total limits) |
| `runtime/stages/metta.art.mjs` | 100% original procedural SVG/DOM art module built on `runtime/view2d/paper.mjs` & `svg.mjs` | 342 lines (inline procedural SVG; well under 150 KB total budget) |
| `runtime/stages/metta.style.mjs` | Original scoped CSS for `.metta` using `v2.css` theme tokens | 50 lines |
| `runtime/stages/metta.view.mjs` | Updated DOM view wiring `metta.art.mjs` and `metta.style.mjs` | 226 lines |

## Verification Status (`NOT_RUN`)

Shell commands, URL execution, MCP tools, and non-workspace file access are disabled by policy in this dispatch environment. Therefore all automated and manual runtime checks are `NOT_RUN`:

- `NOT_RUN`: `node tests/v2/run.mjs` (unit tests including `tests/v2/metta/scene.test.mjs`)
- `NOT_RUN`: `node tests/v2/metta/e2e.mjs` (Playwright Chromium browser suite across 320 / 390 / 1440, comfort, reduced-motion, normal-motion, sound, dispose, and light/dark `theme-contrast`)
- `NOT_RUN`: `node scripts/build-v2.mjs` / `node scripts/verify-product-state.mjs`
- `NOT_RUN`: On-disk file byte-size `stat` / `wc -c` measurement
- `NOT_RUN`: `@axe-core/playwright`, human evaluation, real-device testing (iPhone / LINE), screen-reader testing, and audio playback inspection
