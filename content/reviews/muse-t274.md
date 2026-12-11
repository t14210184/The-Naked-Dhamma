# D-4 Art Upgrade Review: `teacher` (調查老師)

- **Task**: D-4 art upgrade of the teacher scene to hand-made paper-cut layers + clay/wood material look, following the accepted `drum` / `metta` / `salt` pattern.
- **Scene**: `teacher` (`C03-001-R9-01`, witnesses `E06-MN47`, `E06-MA186`) — scene data, reducer, events, labels and scripture text untouched.

## What changed

1. **`runtime/stages/teacher.art.mjs`** (new, 259 lines)
   - Extracted the inline scene illustration from `teacher.view.mjs` into a dedicated procedural SVG art module built on `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`/`PAPER`, `shade`, `mix`) and `runtime/view2d/svg.mjs` (`h`, `fmt`), mirroring `salt.art.mjs` / `metta.art.mjs`.
   - Backdrop (`populateBackdrop` / `buildBackdrop` / `backdropSvg`), 4 cut-paper depth planes, all `aria-hidden="true"`, `focusable="false"`, `pointer-events:none`:
     - `sky-hills`: paper-grain sky sheet and the two cut-paper hill ridges (the first keeps the original ridge path).
     - `shelter`: top-left rustic thatch-and-timber corner — wood-grain post and beam, layered thatch fringe, plain woven cotton cloth with stripe, cord lashings. Kept clear of the sun, clouds, figures and desk.
     - `far-reeds`: cut-paper reed tufts along the horizon, clear of both figures.
     - `earth-ground`: the original ochre ground pieces, completed into layered rammed-earth bands with contour strokes and pebbles.
   - Foreground stage art (`buildStageArt`), keeping every existing state part and all original geometry (sun position/radius, cloud positions, robe/arm paths, desk, notebook rectangle/rotation, pencil position, and the three notebook line paths are identical to before):
     - `.t-sun` sun disk and `.t-drift` clouds upgraded to layered `paperPiece` pieces — CSS period transforms and the drift animation are unchanged, so sun position and note lines still show state and nothing is hidden by the art.
     - `far` decorative grass tufts and `mid` woven cotton mats (cream with indigo stripe) under the two seated figures.
     - Teacher figure: terracotta `paperPiece` robe with clay-shading gradient overlay, robe-fold stroke, and a plain cotton sash; head drawn **only from behind** (back-of-head hair circle over a small neck piece, no face at all — D-5).
     - Observer figure: moss `paperPiece` robe with the same clay-shading overlay, also seen **only from behind** (back-of-head hair, no face); the original reaching arm and a small hand at the pencil.
     - Desk upgraded to wood materials: wood-grain (`woodPiece` + wood-grain pattern) plank top and lip, wood-grain legs, grain strokes and knots; the open notebook is now a layered paper piece with the original centre spine; the pencil is a wood shaft with a dark tip and terracotta band. Notebook lines keep their exact original paths/classes (`t-line-early/middle/late`, `note-line-late-extra`).
   - Content guardrails honoured: only what `content/scenes/teacher.scene.mjs` already says is pictured (a teacher seated by a desk, the person in the picture holding the investigation notebook/pen, eyes-and-ears observation across three periods, one notebook line per noted period). No event, dialogue or detail was invented, and no differing-version detail was merged into one picture: specifically **not** drawn are any Buddha instructing or questioning scene, the MN-only fame/reputation fault and fear/detachment items, the MA-only fame/gain meditation question, and either version's faith conclusion. Merit/karma is never shown as a quantity, coin or score — there is no gauge, counter, badge or ranking anywhere in the art. Historical materials only (thatch, wood, clay tones, cotton, earth, paper); no halo, lotus throne or later temple architecture.

2. **`assets/v2/teacher/backdrop.svg`** (new, ~110 lines)
   - Standalone hand-authored cut-paper backdrop asset with the same geometry/palette as `backdropSvg({ p: "teacher-asset" })` (`sky-hills`, `shelter`, `far-reeds`, `earth-ground`), `aria-hidden="true"`, `focusable="false"`. Pure inline SVG (filters/patterns only); no external images, fonts or network. No `.css` asset was added under `assets/v2/teacher/`, so the builder's stylesheet links for `s/teacher.html` are unaffected.

3. **`runtime/stages/teacher.style.mjs`** (updated)
   - All text/button/tag/caption/notebook/closing/blockquote colours now bound explicitly to `runtime/ui/v2.css` theme variables (`--t-bg/--t-ink/--t-muted/--t-surface/--t-line/--t-accent/--t-on-accent/--t-focus/--t-note`, with `--t-muted` newly added). The old `opacity:.85` on `.teacher-note` and `blockquote cite` (which lowers effective contrast) was replaced with `color:var(--t-muted)`, and `button[aria-disabled=true]` now uses `--t-muted` instead of full-strength ink on the note background, as in `metta.style.mjs`/`salt.style.mjs`.
   - Added `.teacher-bg` / `.teacher-art` stacking inside `.teacher-stage` (absolute backdrop behind, relative foreground, both `pointer-events:none`), `width:100%;max-width:100%` overflow guards, a stage shadow, and `[data-comfort="1"]` rules alongside the existing `html.comfort` rules.
   - Preserved verbatim every rule existing tests depend on: exact `html.comfort .teacher`, `html.comfort .teacher button`, `.teacher button`, motion-off (`prefers-reduced-motion`, `[data-calm="1"]`, `html.comfort .teacher *`), the `:focus-visible` outline, sun period transforms, note-line opacity rules and `teacher-drift`.

4. **`runtime/stages/teacher.view.mjs`** (updated, wiring only)
   - Imports `buildBackdrop`/`buildStageArt` from `teacher.art.mjs`; the stage now mounts backdrop SVG + stage SVG (`stage.append(artBg, art.svg)`). The inline `buildArt` is removed.
   - Parallax (`createParallax`, maxShift 5) bound to `.teacher-stage` across the 4 backdrop layers (depths 0.16/0.28/0.42/0.55) plus stage `far` (0.3) and `mid` (0.6); disposed on teardown.
   - Comfort detection now also reads `ctx.comfort.on` as an object (boolean still supported for the test harness) and subscribes to `ctx.comfort.subscribe` when present (unsubscribed on dispose); sets both `data-calm` and `data-comfort`, and stops parallax when calm. Reduced-motion media and `html.comfort` class behaviour otherwise unchanged — drift stops, sun/note-line transitions are instant, exactly as the existing e2e requires.
   - Reducer (`teacher.mjs`), events (`OBSERVE`/`REST`), captions, notebook, closing, audio handling and dispose discipline are byte-for-byte the previous logic (only the art construction moved out).

5. **`tests/v2/teacher/e2e.mjs`** (updated — additions only; no existing assertion deleted, skipped or loosened)
   - New per-width (320/390/1440) `D-4 paper-cut layers…` test mirroring `metta`/`salt`: backdrop present, `aria-hidden="true"`, `focusable="false"`, non-zero box; ≥4 backdrop layers and ≥2 stage-art layers, every `[data-layer]` carrying `aria-hidden="true"`; ≥12 `.paper-piece` elements; ≥2 filters and ≥2 grain patterns; zero SVG `<text>` elements; banned-motif scan over stage HTML is false; sun, clouds, both figures, desk, notebook and all three note lines present and visible inside the stage; no horizontal overflow.
   - New `art-motion` group: backdrop/`far` parallax transforms are `null` under reduced motion, and the `mid` and backdrop `shelter` layers move (`translate(-…`) under normal motion at 1440.
   - New `theme-contrast` group (320/1440 × light/dark, loading `/runtime/ui/v2.css`): asserts there are no SVG text elements to measure (the art contains no `<text>` at all, so no SVG text-fill pair exists), then measures every rendered HTML text pair in start, early and closing states at ≥4.5:1, with no horizontal overflow. Text pairs exercised: ink on surface/note/bg, muted on surface/note, `on-accent` on accent (pressed observe buttons) — all bound to the `v2.css` variables above.

6. **`s/teacher.html`** — **unchanged, deliberately not regenerated.** The builder only inlines frame art when a scene's `staticFrames[].art` points under `assets/v2/<id>/`, and only links `.css` files from `assets/v2/<id>/` (`scripts/build-v2.mjs`); teacher frames carry captions only, no `.css` asset was added, the scene data was not touched, and the runtime loads `teacher.view.mjs` dynamically, so the built page is identical by construction. No edit was made to `scripts/data/*` or `scripts/build-v2.mjs`.

## Asset list, sizes & authorship

| Asset | Authorship | Size |
|---|---|---|
| `runtime/stages/teacher.art.mjs` | 100% original procedural SVG/DOM art authored for this task on `runtime/view2d/paper.mjs` + `svg.mjs` (no traced/copied art — D-6) | 259 lines, ≈17 KB (inline procedural SVG; exact `stat` byte count **NOT_RUN**, see below) |
| `assets/v2/teacher/backdrop.svg` | 100% original hand-authored cut-paper SVG authored for this task from the same geometry (no external art — D-6) | ~110 lines, ≈10 KB (exact `stat` byte count **NOT_RUN**) |
| `runtime/stages/teacher.style.mjs` (updated) | Original scoped CSS using `v2.css` theme tokens | ~51 lines |
| `runtime/stages/teacher.view.mjs` (updated) | DOM wiring only; previous logic preserved | 201 lines |
| `tests/v2/teacher/e2e.mjs` (updated) | Added D-4 layer/parallax/theme-contrast checks; all prior assertions kept | 626 lines |

Each new asset is ≤60 KB and the total new footprint (≈27 KB) is ≤150 KB, with wide margin even allowing for estimation error. No three.js, no esbuild, no external fonts, no network resources (verified by inspection of the new/changed files: imports are only relative project modules).

## Verification status

This environment provides no shell/browser execution tool, so the following are **`NOT_RUN`** and must be run by CI / the integrator:

- `NOT_RUN`: `node tests/v2/run.mjs` (incl. `tests/v2/teacher/scene.test.mjs`, `reducer.test.mjs`, `style.test.mjs`, `teacher-gaps.test.mjs`)
- `NOT_RUN`: `node tests/v2/teacher/e2e.mjs` (Chromium at 320/390/1440 incl. tap/click, keyboard, comfort, reduced-motion, sound, dispose, and the new D-4 + art-motion + theme-contrast groups)
- `NOT_RUN`: `node scripts/build-v2.mjs` regeneration diff check for `s/teacher.html` (expected: no diff, per §6 above)
- `NOT_RUN`: exact on-disk byte measurement (`stat`/`wc -c`) for the new assets (sizes above are line counts + estimates)
- `NOT_RUN`: in-browser rendered contrast measurement and screenshots (the new `theme-contrast` e2e group performs the measurement at runtime; statically, every text pair uses the same `v2.css` ink/muted/on-accent pairs already proven at ≥4.5:1 in the accepted `metta`/`salt` scenes, in both themes, and the stage contains zero SVG `<text>` elements)
- `NOT_RUN`: axe / screen-reader / real-device / human visual evaluation

Static verification performed instead: full re-read of `teacher.art.mjs`, `teacher.view.mjs`, `teacher.style.mjs` and the edited e2e sections; cross-checked every existing e2e/unit assertion against the new code (`.t-drift`/`teacher-drift` animation toggling, `.t-sun` transition/transform, note-line classes/paths and opacity rules, `data-period`/`data-count`/`data-all`, comfort ≥28px/≥56px exact selectors, motion-off rules, dispose cleanup including the new parallax listener); grep of `teacher.*` stage files finds no points/badges/timers/rewards wording and no SVG `<text>`; confirmed `teacher.scene.mjs`, `teacher.mjs` (reducer), `scripts/data/*`, `scripts/build-v2.mjs` and `s/teacher.html` were not edited; confirmed no face/eye detail is drawn anywhere (both figures from behind, hair back-of-head only).
