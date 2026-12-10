# D-4 Art Upgrade Review: `king` (國王的兩問, task t261)

- **Scene / claim**: `king` (`content/scenes/king.scene.mjs`, claim `C00-012-R9-01`, witnesses `E00-SN3.24` / `E00-SA1145`)
- **Reference art studied on base**: `assets/v2/drum/*` + `runtime/stages/drum.view.mjs` / `drum.art.mjs`, `assets/v2/metta/backdrop.svg` + `runtime/stages/metta.view.mjs` / `metta.art.mjs`, `assets/v2/salt/backdrop.svg` + `props-clay-wood.svg` + `runtime/stages/salt.view.mjs` / `salt.art.mjs`, and the shared helpers in `runtime/view2d/paper.mjs` / `svg.mjs` and theme tokens in `runtime/ui/v2.css`.

## Content boundary (what is pictured, and what is deliberately not)

The picture shows only what `king.scene.mjs` and its registry claim already say: **one table, two separate tracks (left and right), two question cards resting in the middle**, each card separated onto its own track, the two tracks and their registry-summary texts never merged. The pre-existing paper rain motif (the closing 雷雨 image in the registry summaries) is kept, upgraded to cut-paper clouds.

Deliberately **not** pictured, to avoid inventing or merging detail:

- No Buddha, king, or any person (D-5 is satisfied by absence; no face, front or back).
- No soldiers, training, appointment or reward scene — the two witnesses differ there (Pali asks 任用, Chinese asks 賞賜; different first figures and orders), and the scene's own limits say the modern analogy is not military training. Merging the versions into one picture would be exactly the error the scene text warns against.
- No well / bridge / lodging / water-station detail (witnesses differ), no clothing/food/lodging list.
- No merit or karma as quantity, coin, score, gauge or ranking; the two tracks are equal wooden rails with identical clay end knobs, and the two cards are identical paper cards.
- No halo, lotus throne, temple architecture, gold, or any later-period prop. Historical materials only: thatch, timber, terracotta clay, plain cotton, rammed earth, reed/straw.

Background layers (sky/hills, shelter eaves, fence, earth) are material framing in the manner of the accepted metta/salt backdrops, not a depicted event, dialogue, or place.

## What changed

1. **`runtime/stages/king.art.mjs`** (created, 257 lines)
   - New single source for the scene illustration, built on `paperDefs` / `paperPiece` / `grainPattern` / `EARTH` / `PAPER` / `mix` / `shade` (no external art, fonts, network, three.js or esbuild).
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a 4-plane cut-paper backdrop (`<svg class="king-bg" aria-hidden="true" focusable="false">`):
     - `sky-hills`: fibre-grain sky sheet, flat cut-paper sun disk (no glow), two layered hills.
     - `shelter`: thatch-and-timber eaves across the top (two staggered thatch layers, straw strokes), timber posts and beam with terracotta cord lashings, plain woven cotton cloth with an indigo stripe hanging at the left.
     - `far-fence`: weathered timber fence rails/posts at the right horizon and cut-paper reed tufts (clear of the cards' resting area centre).
     - `earth-ground`: layered rammed-earth ground, contour strokes, pebbles.
   - `buildStageArt`: foreground state SVG (`<svg class="king-art" role="img">`, same `320×240` viewBox, same card/track coordinates as before):
     - `far` decorative layer (aria-hidden): reed tufts and pebbles between hills and table.
     - `.k-rain` (aria-hidden): cut-paper rain clouds + strokes (animation name `king-rain` unchanged).
     - `wood-table` decorative layer (aria-hidden): wooden table with legs, planked front face with seams and pegs, lighter top strip, and a woven cotton runner — the hand-made clay/wood material look. It is **not** parallaxed, so the tracks stay planted on the tabletop.
     - The two tracks (`data-part="track-wish/fruit"`, unchanged positions): wooden rails using a separate wood-grain pattern, groove line, and terracotta clay end knobs with a clay shading gradient (same knob centres as before).
     - The two cards (`data-part="card-wish/fruit"`, `.k-card`, `data-drag-card`, unchanged rest/placed geometry): paper pieces with fibre grain and the same three writing lines + top line as before.
   - Exports `REST`, `PLACED_DX`, `CARD_W/H`, `SVG_W/H` (moved verbatim from the view).

2. **`runtime/stages/king.view.mjs`** (updated)
   - `buildArt`/`buildCard` moved into `king.art.mjs`; the view now mounts `buildBackdrop` + `buildStageArt` into `.king-stage`.
   - Comfort detection now also reads a `ctx.comfort` object (`{ on, subscribe }`, falling back to a boolean, plus the `html.comfort` class) and subscribes/unsubscribes correctly, mirroring metta/salt; `data-comfort` is now maintained alongside `data-calm`.
   - `createParallax` attached to the stage across the 4 backdrop layers plus the foreground `far` layer (depths 0.16–0.55, maxShift 5), disabled under reduced-motion/comfort via `setReducedMotion`, and disposed in `dispose()` (listeners removed, transforms reset).
   - Everything else is byte-for-byte the previous behaviour: same DOM structure and order, buttons, `aria-pressed`/`aria-disabled`, captions/announcements, drag handling and coordinates, focus-to-closing, sound/tone gating. Reducer (`king.mjs`), events, labels, quotes and all text are untouched.

3. **`runtime/stages/king.style.mjs`** (updated)
   - All text/button/tag/caption/readout/closing/blockquote colours bound to `runtime/ui/v2.css` theme variables (new `--k-muted: var(--muted)`; `opacity:.85` on notes/cites replaced by solid `color: var(--k-muted)`), so every text pair is designed for ≥4.5:1 in light **and** dark.
   - Added `.king-bg` (absolute, `pointer-events:none`) / `.king-art` (relative, z-index 1) layering inside `.king-stage`, `width:100%` overflow guards, a soft stage shadow, and `[data-comfort="1"]` selectors alongside `html.comfort` (28px text, 56px controls, no animation/transition). Reduced-motion media and `[data-calm="1"]` still kill all animation and transition, so the rain and card travel stop instantly in calm/comfort.

4. **`tests/v2/king/e2e.mjs`** (updated; additions only — no existing assertion deleted, skipped or loosened)
   - New `D-4 paper-cut layers and clay/wood props present, aria-hidden, state unobstructed, no overflow` test in the per-width loop (320 / 390 / 1440): backdrop svg present with `aria-hidden`/`focusable="false"` and a non-zero box; ≥4 backdrop `data-layer`s and ≥2 foreground art layers, every decorative layer `aria-hidden="true"`; ≥12 `paper-piece` elements; paper filters/patterns present; no banned motifs (`halo|lotus|throne|temple|gold|buddha|gauge|score|rank`) in the stage HTML; zero SVG `<text>` elements (so there are no SVG text fills to measure — all art text is shapes/lines); both cards, both tracks, the rain group and the art svg all have visible boxes inside the stage; no horizontal overflow.
   - New parallax tests: layers stay put under `prefers-reduced-motion`, and move with the pointer in normal motion (background + backdrop).
   - New `theme-contrast` group at 320 and 1440: loads `/runtime/ui/v2.css`, then for light and dark themes measures every rendered text pair in start/wish/fruit+closing states (HTML text via computed `color`, and SVG `<text>` via computed `fill` if any ever appears) against its effective background, asserting ≥4.5:1 and no horizontal overflow.

5. **Unchanged**: `runtime/stages/king.mjs` (reducer/events/`toneFor`), `content/scenes/king.scene.mjs` (all text/quotes/labels), `scripts/data/*`, `scripts/build-v2.mjs`. `s/king.html` was **not** regenerated: its inputs (scene + registries) are unchanged by this art-only change, so its built bytes do not change; no hand edits were made to it.

## Asset list, sizes & authorship

All art is original hand-authored procedural SVG/CSS written for this task on top of the repo's shared `view2d` paper helpers. No traced or copied art from any game or artwork (D-6); no external fonts, images or network (D-2/D-3); no Buddha face (D-5); historical materials only (thatch, wood, clay, cotton, earth, reed/straw).

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/king.art.mjs` (new) | Original hand-made paper-cut/clay/wood SVG builders (`populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`) by Muse Spark via the shared `paper.mjs`/`svg.mjs` helpers | 257 lines; inline procedural SVG, well under the 60 KB per-asset / 150 KB total budget (exact on-disk byte `stat` is `NOT_RUN`, see below) |
| `runtime/stages/king.view.mjs` (updated) | Original view wiring (backdrop + stage art, parallax, comfort subscription); all previous behaviour/text preserved | 248 lines |
| `runtime/stages/king.style.mjs` (updated) | Original scoped CSS bound to `v2.css` theme variables | 46 lines |
| `tests/v2/king/e2e.mjs` (updated, additions only) | Added D-4 layer/parallax/theme-contrast checks; every pre-existing assertion retained verbatim | 629 lines |
| `content/reviews/muse-t261.md` | This review | — |

No standalone `.svg` asset files were added; the backdrop is generated inline by `king.art.mjs` (`backdropSvg()` also serves as the string form, matching the accepted drum/metta/salt pattern). Total new inline art is the single `king.art.mjs` module above, far under the 150 KB total cap.

## Verification status

Static verification performed here: full read-through of the new/changed modules and tests; cross-check that every name imported by `king.view.mjs` is exported by `king.art.mjs` (and vice versa for helpers), that no removed symbol (`buildArt`, `paperPiece`, `shade`, …) is still referenced in the view, that the style rules required by `tests/v2/king/style.test.mjs` (exact selectors, comfort sizes, motion-off rules, `king-rain` keyframes, focus outline) are all still present, and that card/track/rain geometry, `data-part` names, classes and `data-t` transforms consumed by the existing e2e are unchanged.

Execution was not available in this environment (no shell/node/browser tool), so the following are **`NOT_RUN`** and must be run by a follow-up/CI before acceptance:

- `NOT_RUN`: `node tests/v2/king/scene.test.mjs`, `reducer.test.mjs`, `king-gaps.test.mjs`, `apparatus-verbatim.test.mjs`, `style.test.mjs` (and any repo-wide unit run)
- `NOT_RUN`: `node tests/v2/king/e2e.mjs` — the full Chromium suite at 320/390/1440, including the new D-4 layer checks, parallax on/off checks, comfort/reduced-motion groups and the new light/dark `theme-contrast` group (rendered ≥4.5:1 measurement is therefore asserted by construction and by the test code, **not** yet by a measured run)
- `NOT_RUN`: `node scripts/build-v2.mjs` regeneration of `s/king.html` (not needed — inputs unchanged — but the generator was not executed to confirm byte-identity)
- `NOT_RUN`: exact on-disk byte sizes (`stat`/`wc -c`) for the files above; sizes are reported as line counts with the budget argument, not measured bytes
- `NOT_RUN`: screenshot/visual inspection of the new layers, axe/screen-reader checks, real-device (iPhone/LINE) checks, and audio playback inspection
