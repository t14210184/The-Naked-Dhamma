# D-4 Art Upgrade Review: `brahma` (先到不等於創造)

- **Task**: D-4 art upgrade of the brahma scene to hand-made paper-cut layers + clay/wood material look, following the accepted `drum` / `metta` / `salt` pattern.
- **Scene**: `brahma` (`C00-017-R9-01`, witnesses `E00-BRAHMA-DN1`, `E00-BRAHMA-DA21`) — scene data, reducer, events, labels and scripture text untouched.

## What changed

1. **`runtime/stages/brahma.art.mjs`** (new, 259 lines)
   - Extracted the inline scene illustration from `brahma.view.mjs` into a dedicated procedural SVG art module built on `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`/`PAPER`, `mix`, `shade`) and `runtime/view2d/svg.mjs` (`h`, `fmt`), mirroring `salt.art.mjs` / `metta.art.mjs`. All art is inline procedural SVG; no new file was added under `assets/v2/brahma/`.
   - Backdrop (`populateBackdrop` / `buildBackdrop` / `backdropSvg`), 4 cut-paper depth planes, every layer `aria-hidden="true"`, backdrop `focusable="false"` and `pointer-events:none`:
     - `sky-hills`: paper-grain sky sheet, flat sun disk (no glow), slowly drifting cut-paper clouds (`.b-clouds`, new `brahma-drift` keyframes), two moss hill ridges.
     - `shelter`: empty open thatch-and-timber shelter at the left — wood-grain posts and beam, layered thatch fringe, plain woven cotton cloth with indigo stripe, cord lashings, and one small clay water jar standing inside. The shelter is empty by design: it pictures only the empty abode the scene text names (空的梵天住處). No seat, throne-like shape or figure of any kind.
     - `far-bank`: timber fence rails and cut-paper reed tufts along the horizon.
     - `earth-ground`: layered rammed-earth bands with contour strokes and pebbles.
   - Foreground stage art (`buildStageArt`), keeping every existing state part and all long-standing geometry (`HOME`, `NODE_X`, `NODE_Y`, node/marker shapes and net-thread coordinates are identical to before, so existing drag/replay behaviour and marker travel distances are unchanged):
     - `far` decorative layer: two small grass tufts clear of marker, net and nodes.
     - `mid` model layer: the timeline now rests as clay-disc nodes on a low wooden plank (wood-grain pattern, lip, grain strokes, knots) standing on two terracotta clay feet with throwing-ring shading. This layer is part of the fixed model and is deliberately excluded from parallax, so state geometry never shifts.
     - Fixed axis with its seven step nodes in arrival order, unchanged classes/data attributes and fill behaviour (`#fffaf0` clear / `#e8d9b0` seen / `#7a4a1c` in front).
     - Fine-net motif near the later nodes (`.b-net`, same animation), with one additional lower cord.
     - Viewpoint marker, same shape and rest position as before.
   - Content guardrails honoured: **no figures are drawn at all** — there is no Buddha face (the scene contains no Buddha figure to begin with), and no Brahma figure either. The being who arrived first is shown only by node order on the timeline, exactly as the scene model already worked; there is no creator iconography (no outstretched creating hands or gesture — the creator-thought and follower-thought steps remain text blocks beside the nodes, never a pictured act of creation), no halo, lotus throne or later temple architecture. Only what `content/scenes/brahma.scene.mjs` and the claim registry already say is pictured: an empty abode, a first arrival before later arrivals (order only), and the net analogy motif. Version-specific details were **not** merged into one picture and are not pictured at all: the DN1 long-alone/anxiety wording and the DA21 love-and-wish wording, the DN1 memory-limit detail, and their respective condition lists stay in the registry/readout text only. Merit/karma is never shown as a quantity, coin or score — there is no gauge, counter or ranking anywhere in the art (grep of the `brahma.*` stage files finds no such wording). Historical materials only: thatch, wood, clay, cotton, earth, paper.

2. **`runtime/stages/brahma.style.mjs`** (updated)
   - All text colours now bound explicitly to `runtime/ui/v2.css` theme variables; `--b-muted` added. The old `opacity:.85` on `.brahma-note` and `blockquote cite` (which lowers effective contrast) was replaced with `color:var(--b-muted)`, as in `metta.style.mjs`/`salt.style.mjs`; the tag gained explicit ink colour and a line border.
   - Added `.brahma-bg` / `.brahma-art` stacking inside `.brahma-stage` (absolute backdrop behind with `pointer-events:none`, relative foreground), `width:100%;max-width:100%` overflow guards, a stage shadow, and the `.b-clouds` drift animation.
   - Preserved verbatim every rule existing tests depend on: exact `html.comfort .brahma`, the combined `html.comfort` tag/note/cite font-size rule, `html.comfort .brahma button`, `.brahma button`, motion-off (`prefers-reduced-motion`, `[data-calm="1"]`, `html.comfort .brahma *`), the `:focus-visible` outline, `.b-net`/`brahma-net`, marker/node transitions.

3. **`runtime/stages/brahma.view.mjs`** (updated, wiring only)
   - Imports `buildBackdrop`/`buildStageArt` and geometry constants from `brahma.art.mjs`; the stage now mounts backdrop SVG + stage SVG (`stage.append(artBg, art.svg)`). The inline `buildArt` is removed; captions, readout, closing, drag handling and audio logic are the previous code unchanged.
   - Parallax (`createParallax`, maxShift 5) bound to `.brahma-stage` across the 4 backdrop layers (depths 0.16/0.28/0.42/0.55) plus stage `far` (0.3); axis, nodes, marker and the model plank are not parallaxed. Disposed on teardown.
   - Comfort detection now also reads `ctx.comfort.on` as an object (boolean still supported for the test harness) and subscribes to `ctx.comfort.subscribe` when present (unsubscribed on dispose); sets both `data-calm` and `data-comfort`, and stops parallax when calm. Reduced-motion media and `html.comfort` class behaviour otherwise unchanged — net/cloud drift stops and marker/node transitions are instant, exactly as the existing e2e requires.

4. **`tests/v2/brahma/e2e.mjs`** (updated — additions only; no existing assertion deleted, skipped or loosened)
   - New per-width (320/390/1440) `D-4 paper-cut layers…` test mirroring `metta`/`salt`: backdrop present, `aria-hidden="true"`, `focusable="false"`, non-zero box; ≥4 backdrop layers and ≥2 stage-art layers, every `[data-layer]` carrying `aria-hidden="true"`; ≥12 `.paper-piece` elements; ≥2 filters and ≥2 grain patterns; zero SVG `<text>` elements; banned-motif scan over stage HTML is false; backdrop `pointer-events:none`; marker, net and all seven step nodes inside the stage with every node-dot centre hittable (`elementFromPoint`); no horizontal overflow.
   - Reduced-motion group extended: backdrop `shelter` layer transform is `null` under reduced motion. Normal-motion group extended: backdrop `shelter` layer parallaxes (`translate(…`) under normal motion at 1440, while the fixed `mid` model layer transform stays `null`.
   - New `theme-contrast` group (390, light and dark, loading `/runtime/ui/v2.css`): asserts there are no SVG text elements to measure (the art contains no `<text>` at all, so no SVG text-fill pair exists), then measures every rendered HTML text pair (ink on surface/note/bg, muted on surface/note/bg, `on-accent` on accent for the pressed view button) at ≥4.5:1, with no horizontal overflow.

5. **`s/brahma.html`** — **unchanged, deliberately not regenerated.** The builder only inlines frame art when a scene's `staticFrames[].art` points under `assets/v2/<id>/`, and only links `.css` files from `assets/v2/<id>/` (`scripts/build-v2.mjs`); brahma frames carry captions only, no asset was added under `assets/v2/brahma/`, the scene data was not touched, and the runtime loads `brahma.view.mjs` dynamically, so the built page is identical by construction. No edit was made to `scripts/data/*` or `scripts/build-v2.mjs`.

## Asset list, sizes & authorship

| Asset | Authorship | Size |
|---|---|---|
| `runtime/stages/brahma.art.mjs` | 100% original procedural SVG/DOM art authored for this task on `runtime/view2d/paper.mjs` + `svg.mjs` (no traced/copied art — D-6) | 259 lines, ≈15 KB (inline procedural SVG; exact `stat` byte count **NOT_RUN**, see below) |
| `runtime/stages/brahma.view.mjs` (updated) | DOM wiring only; previous logic preserved | 296 lines |
| `runtime/stages/brahma.style.mjs` (updated) | Original scoped CSS using `v2.css` theme tokens | 49 lines |
| `tests/v2/brahma/e2e.mjs` (updated) | Added D-4 layer/parallax/theme-contrast checks; all prior assertions kept | 615 lines |
| `content/reviews/muse-t302.md` (this file) | Review record | — |

Each new asset is ≤60 KB and the total new footprint (art module + this review, ≈19 KB) is ≤150 KB, with wide margin even allowing for estimation error. No three.js, no esbuild, no external fonts, no network resources (verified by inspection: imports are only relative project modules).

## Verification status

This environment provides no shell/browser execution tool, so the following are **`NOT_RUN`** and must be run by CI / the integrator:

- `NOT_RUN`: `node tests/v2/run.mjs` (incl. `tests/v2/brahma/scene.test.mjs`, `reducer.test.mjs`, `style.test.mjs`, `brahma-gaps.test.mjs`)
- `NOT_RUN`: `node tests/v2/brahma/e2e.mjs` (Chromium at 320/390/1440 incl. tap/click, keyboard, drag, comfort, reduced-motion, sound, dispose, and the new D-4 + art-motion + theme-contrast checks)
- `NOT_RUN`: `node scripts/build-v2.mjs` regeneration diff check for `s/brahma.html` (expected: no diff, per §5 above)
- `NOT_RUN`: exact on-disk byte measurement (`stat`/`wc -c`) for the new assets (sizes above are line counts + estimates)
- `NOT_RUN`: in-browser rendered contrast measurement and screenshots (the new `theme-contrast` e2e group performs the measurement at runtime; statically, hand-computed from the `v2.css` values, the pairs are approximately: light ink-on-note ≈12.6:1, muted-on-surface ≈9:1, muted-on-note ≈7.1:1, on-accent-on-accent ≈7.4:1; dark ink-on-surface ≈13:1, ink-on-note ≈11.5:1, muted-on-surface ≈9:1, muted-on-note ≈7.9:1, on-accent-on-accent ≈8.7:1 — all ≥4.5:1 in both themes, and the stage contains zero SVG `<text>` elements)
- `NOT_RUN`: axe / screen-reader / real-device / human visual evaluation

Static verification performed instead: full re-read of `brahma.art.mjs`, `brahma.view.mjs`, `brahma.style.mjs` and the edited e2e sections; cross-checked every existing e2e/unit assertion against the new code (node fill values, marker `data-t` travel distances, `.b-net`/`brahma-net` animation toggling, comfort ≥28px/≥56px exact selectors, motion-off rules, dispose cleanup including the new parallax listener); grep of `brahma.*` stage files finds no banned technology, no points/rewards wording and no SVG `<text>`; confirmed `brahma.scene.mjs`, `brahma.mjs` (reducer), `scripts/data/*`, `scripts/build-v2.mjs` and `s/brahma.html` were not edited; confirmed no face, figure, creator gesture or later iconography is drawn anywhere (empty shelter, timeline order and net motif only).
