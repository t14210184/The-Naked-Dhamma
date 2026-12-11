# D-4 Art Upgrade Review: `quest` (求道之路)

- **Task**: D-4 art upgrade of the quest scene to hand-made paper-cut layers + clay/wood material look, following the accepted `drum` / `metta` / `salt` pattern.
- **Scene**: `quest` (`C13-003-R9-01`, witnesses `E74-MN26`, `E74-MA204`) — scene data, reducer, events, labels and scripture text untouched.

## What changed

1. **`runtime/stages/quest.art.mjs`** (new, 312 lines)
   - Extracted the inline scene illustration from `quest.view.mjs` into a dedicated procedural SVG art module built on `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`/`PAPER`, `shade`, `mix`) and `runtime/view2d/svg.mjs` (`h`, `fmt`), mirroring `metta.art.mjs` / `salt.art.mjs`.
   - Backdrop (`populateBackdrop` / `buildBackdrop` / `backdropSvg`), 4 cut-paper depth planes, all `aria-hidden="true"`, `focusable="false"`, `pointer-events:none`:
     - `sky-hills`: paper-grain sky sheet, flat cut-paper sun disk (no glow), drifting cut-paper clouds (`.q-clouds`), the two original hill ridges.
     - `tree-line`: far static paper trees (no sway class) and a weathered timber fence (wood rails/posts with wood grain).
     - `riverbank`: cut-paper reed tufts along the horizon.
     - `earth-ground`: layered rammed-earth bands, contour strokes and pebbles.
   - Foreground stage art (`buildStageArt`), keeping every existing state part and all geometry (`START`, `SPOTS`, token spots identical to before):
     - `far` decorative grass tufts and `mid` with **exactly the original four `.q-sway` trees** (same positions/scales), now layered `paperPiece` canopies — existing sway/count/parallax assertions unchanged.
     - River upgraded to layered cut-paper water ribbons over the original base path/waves (`data-part="river"`).
     - Road and start pad unchanged (`data-part="start-pad"`).
     - Stop icons upgraded to clay/wood/thatch/cotton materials, still faceless and detail-free beyond what the text says:
       - `door` 門外： timber gate — two wood-grain posts, wooden lintel, thatch fringe (the "standing outside the door" stop; no figure at the door).
       - `first` / `second` 第一位老師／第二位老師： clay-walled dwellings (`paperPiece` terracotta body, clay shading gradient, throwing-ring strokes) under layered thatch roofs (deep + light thatch with straw ticks); the second stays taller, as before. No attainment glow, halo or marker of any kind.
       - `forest` 林地河邊： two paper trees and a river wave (the "forest pleasant, river approachable" stop).
       - `five` 五人所在處： five faceless robe marks in a row (paper terracotta robes, plain skin-tone head circles, **no facial features**).
       - `deer` 鹿的譬喻： a free deer silhouette (paper body/head, antler strokes, **no eye/face detail**) — no snare, net or hunter drawn.
     - Traveller upgraded to a paper-piece terracotta cloak with a straw/cotton bundle (with cloth stripe) and wooden staff, still drawn **only from behind** (back of head, no face at all — D-5).
   - Content guardrails honoured: nothing is depicted beyond `content/scenes/quest.scene.mjs` (invite, static-frame captions, stop cards, closing) and the registry claim's shared text for `C13-003-R9-01`. No event, dialogue or detail was invented, and no differing-version detail was merged into one picture: specifically **not** drawn are the Han-only grass mat / vow-to-not-rise, the MN-only Brahma exhortation or lotus, either version's age/day-count details, the invitation-to-lead as a scene, and the trapped-deer half of the simile. Merit/karma is never shown as a quantity, coin or score — there is no gauge, counter, badge or ranking anywhere in the art.

2. **`assets/v2/quest/backdrop.svg`** (new, 106 lines)
   - Standalone hand-authored cut-paper backdrop asset with the same geometry/palette as `backdropSvg({ p: "quest-asset" })` (`sky-hills`, `tree-line`, `riverbank`, `earth-ground`), `aria-hidden="true"`, `focusable="false"`. Pure inline SVG (filters/patterns only); no external images, fonts or network.

3. **`runtime/stages/quest.style.mjs`** (updated)
   - All text/button/tag/caption/readout/closing/blockquote colours now bound explicitly to `runtime/ui/v2.css` theme variables (`--q-bg/--q-ink/--q-muted/--q-surface/--q-line/--q-accent/--q-on-accent/--q-focus/--q-note`). The old `opacity:.85` on `.quest-note` and `blockquote cite` (which lowers effective contrast) was replaced with `color:var(--q-muted)`, as in `metta.style.mjs`/`salt.style.mjs`.
   - Added `.quest-bg` / `.quest-art` stacking inside `.quest-stage` (`position:absolute;inset:0;pointer-events:none` backdrop behind the interactive art), `width:100%;max-width:100%` overflow guards, a stage shadow, a `.q-clouds` drift animation (`quest-drift`, all `@keyframes` defined), and `[data-comfort="1"]` rules alongside the existing `html.comfort` rules.
   - Preserved verbatim every rule existing tests depend on: exact `html.comfort .quest`, `html.comfort .quest button`, `.quest button`, motion-off (`prefers-reduced-motion`, `[data-calm="1"]`, `html.comfort .quest *`), focus outline, `.q-stop-disc` viewed fills (`#e9d9ae`), stop rings, token transitions and `quest-sway`.

4. **`runtime/stages/quest.view.mjs`** (updated, wiring only)
   - Imports `buildBackdrop`/`buildStageArt`/`START`/`tokenSpot`/`SVG_W`/`SVG_H` from `quest.art.mjs`; stage now mounts backdrop SVG + stage SVG (`stage.append(artBg, art.svg)`).
   - Parallax retargeted from the single SVG to `.quest-stage` across the 4 backdrop layers (depths 0.16/0.28/0.42/0.55) plus `far` (0.3) and `mid` (0.6), maxShift 5 — same mechanism/value as before, now covering the backdrop too.
   - Comfort detection now also reads `ctx.comfort.on` as an object (boolean still supported for the test harness) and subscribes to `ctx.comfort.subscribe` when present (unsubscribed on dispose); sets both `data-calm` and `data-comfort`. Reduced-motion media, `html.comfort` class and `ctx.reducedMotion` behaviour otherwise unchanged — sway stops, parallax stops, token/disc transitions are instant, exactly as the existing e2e requires.
   - Reducer (`quest.mjs`), events (`WALK_TO`/`RETURN_START`), drag logic, captions, readout, closing, audio handling and dispose discipline are byte-for-byte the previous logic (only the art construction moved out).

5. **`tests/v2/quest/e2e.mjs`** (updated — additions only; no existing assertion deleted, skipped or loosened)
   - New per-width (320/390/1440) `D-4 paper-cut layers…` test mirroring `metta`/`salt`: backdrop present, `aria-hidden="true"`, `focusable="false"`, non-zero box; ≥4 backdrop layers and ≥2 stage-art layers, every `[data-layer]` carrying `aria-hidden="true"`; ≥12 `.paper-piece` elements; ≥2 filters and ≥2 grain patterns; zero SVG `<text>` elements; banned-motif scan (`halo|lotus|throne|temple|gold|buddha|gauge|score|rank`) over stage HTML is false; token, all six stop markers, river and start pad all visible inside the stage; no horizontal overflow.
   - Added backdrop-parallax assertions: `tree-line` transform is `null` under reduced motion, and moves (`translate(-…`) under normal motion.
   - New `theme-contrast` group (320/1440 × light/dark, loading `/runtime/ui/v2.css`): asserts there are no SVG text elements to measure (the art contains no `<text>` at all, so no SVG text-fill pair exists), then measures every rendered HTML text pair in start, door and closing states at ≥4.5:1, with no horizontal overflow. Text pairs exercised: ink on surface/note/bg, muted on surface/note, `on-accent` on accent (pressed walk buttons) — all bound to the `v2.css` variables above.

6. **`s/quest.html`** — **unchanged, deliberately not regenerated.** The builder only inlines frame art when a scene's `staticFrames[].art` points under `assets/v2/<id>/` (`scripts/build-v2.mjs` frame validation); quest frames carry captions only and the scene data was not touched, and the runtime loads `quest.view.mjs` dynamically (`loadScene`), so the built page is identical by construction. No edit was made to `scripts/data/*` or `scripts/build-v2.mjs`.

## Asset list, sizes & authorship

| Asset | Authorship | Size |
|---|---|---|
| `runtime/stages/quest.art.mjs` | 100% original procedural SVG/DOM art authored for this task on `runtime/view2d/paper.mjs` + `svg.mjs` (no traced/copied art — D-6) | 312 lines, ≈20 KB (inline procedural SVG; exact `stat` byte count **NOT_RUN**, see below) |
| `assets/v2/quest/backdrop.svg` | 100% original hand-authored cut-paper SVG authored for this task from the same geometry (no external art — D-6) | 106 lines, ≈8 KB (exact `stat` byte count **NOT_RUN**) |
| `runtime/stages/quest.style.mjs` (updated) | Original scoped CSS using `v2.css` theme tokens | 68 lines |
| `runtime/stages/quest.view.mjs` (updated) | DOM wiring only; previous logic preserved | 322 lines |
| `tests/v2/quest/e2e.mjs` (updated) | Added D-4 layer/parallax/theme-contrast checks; all prior assertions kept | 739 lines |

Each new asset is ≤60 KB and the total new footprint (≈28 KB) is ≤150 KB, with wide margin even allowing for estimation error. No three.js, no esbuild, no external fonts, no network resources (verified by inspection of the new/changed files: imports are only relative project modules).

## Verification status

This environment provides no shell/browser execution tool, so the following are **`NOT_RUN`** and must be run by CI / the integrator:

- `NOT_RUN`: `node tests/v2/run.mjs` (incl. `tests/v2/quest/scene.test.mjs`, `reducer.test.mjs`, `style.test.mjs`, `quest-gaps.test.mjs`)
- `NOT_RUN`: `node tests/v2/quest/e2e.mjs` (Chromium at 320/390/1440 incl. drag, keyboard, comfort, reduced-motion, dispose, and the new D-4 + theme-contrast groups)
- `NOT_RUN`: `node scripts/build-v2.mjs` regeneration diff check for `s/quest.html` (expected: no diff, per §6 above)
- `NOT_RUN`: exact on-disk byte measurement (`stat`/`wc -c`) for the new assets (sizes above are line counts + estimates)
- `NOT_RUN`: in-browser rendered contrast measurement and screenshots (the new `theme-contrast` e2e group performs the measurement at runtime; statically, every text pair uses the same `v2.css` ink/muted/on-accent pairs already proven at ≥4.5:1 in the accepted `metta`/`salt` scenes, in both themes, and the stage contains zero SVG `<text>` elements)
- `NOT_RUN`: axe / screen-reader / real-device / human visual evaluation

Static verification performed instead: full re-read of `quest.art.mjs`, `quest.view.mjs`, `quest.style.mjs` and the edited e2e sections; cross-checked every existing e2e/unit assertion against the new code (sway count = 4, `data-layer="far"/"mid"` uniqueness, token `data-t` values incl. `translate(126…)` for the second stop, viewed-disc fill `rgb(233,217,174)`, comfort ≥28px/≥56px selectors, motion-off rules, dispose cleanup, drag hit-testing against disc bounding boxes); confirmed `quest.scene.mjs`, `quest.mjs` (reducer), `scripts/data/*`, `scripts/build-v2.mjs` and `s/quest.html` were not edited; confirmed no face/eye detail is drawn anywhere (traveller from behind; five robe marks and deer head are featureless).
