# D-4 Art Upgrade Review — `empty-world` (`muse-t310`)

## What changed

Scope honoured: reducer (`runtime/stages/empty-world.mjs`), events, labels, scripture/registry text
(`content/scenes/empty-world.scene.mjs`, claim `C13-004-R9-01`, witnesses E77-SN35.85 / E77-SA232),
the harness, and every existing e2e assertion are unchanged. `scripts/data/*` and
`scripts/build-v2.mjs` were not edited. `s/empty-world.html` is unchanged (scene data untouched, no
`assets/v2/empty-world/` CSS/art added, and the build embeds only scene/registry/static-frame content
plus `assets/v2/<id>/*.css` links — `scripts/build-v2.mjs:200,300,495-496` — none of which changed),
so no rebuild output was required; the build itself is listed NOT_RUN below.

1. **`runtime/stages/empty-world.art.mjs` (new, 258 lines)** — original procedural inline SVG built
   with the shared `runtime/view2d/paper.mjs` helpers (`paperDefs`, `grainPattern`, `paperPiece`,
   `EARTH`, `PAPER`, `shade`, `mix`), following the accepted `salt`/`metta`/`drum` pattern. No
   three.js, no esbuild, no external fonts/network, no external or traced art (D-6). No separate
   `.svg` asset files were added — the art is inline in this module, as permitted.
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop` (`:50-119`): a separate
     `<svg class="empty-world-bg" aria-hidden="true" focusable="false">` with 3 cut-paper depth
     planes, each `aria-hidden`: `board` (paper mounting board with panel seams and corner pegs),
     `ledge` (wooden ledge rails with grain curves and peg heads under each row of cover plates),
     and `base` (the board's bottom paper trim). These are presentation furniture for the labelled
     model itself （現代改編／示意 `text.stageLabel`), in the same way the accepted `dhamma-gift`
     upgrade puts its named model on a wooden board/cotton mat — no place, landscape, building,
     person or prop beyond the model's own mounting board/ledges is depicted.
   - `buildStageArt` (`:164-258`): the foreground `<svg class="empty-world-art" role="img">` keeping
     the exact `[data-part="window-{sense}"]`, `curtain-{sense}`, `inside-{sense}`,
     `window-{sense}-frame`, `cover-{sense}` / `[data-drag-cover]` selectors, the window/frame
     geometry (84×78 at the base positions), the curtain clip and the 50×30 cover hit areas, so
     button flow, the curtain lift (`put()` + `-66px`), the forgiving grab and the frame
     bounding-box drop test are unchanged. Clay/wood material look added, per window: a layered
     paper backing ply and interior paper panel, the abstract mark, a woven-cotton curtain (pleated
     paper strips, indigo stripe, stitched hem over the moss cloth panel), carved wooden frame
     rails (wood-grain pattern) with peg heads and a sill. The six cover plates are now terracotta
     clay (paper-cut body, cylindrical clay-shade gradient, throwing lines, raised knob) resting on
     the ledge rails. The `.ew-drift` dust motes are kept exactly as before.
   - **Text-only depiction**: the picture shows only what the scene text names — six windows side
     by side, a curtain in each, a cover plate before each window, and inside each window the one
     abstract mark the closing text names (`buildInterior`, `:123-153`): eye = one layered mass of
     colour, ear = sound-wave arcs, nose = scent curves, tongue = taste-steam curls over a low
     paper mound, body = touch circles, mind = thought coils. No mark is given an object identity,
     anatomy, person, place or event the text does not name; nothing from either witness's differing
     details (Ānanda vs. 三彌離提， …pe… abbreviation, 常恒不變易法空， etc.) is depicted or merged
     into the picture — each window keeps only its own mark, exactly as each readout card keeps only
     its own registry snippet. The SVG contains no text at all. Nothing depicts merit or karma as a
     quantity, coin or score.
   - **D-5**: no person at all appears — no Buddha figure or face, front, back or at a distance,
     and no human or animal anatomy to get wrong. No halos, lotus thrones, temple architecture,
     gold or later-period props. Historical materials only: wood, clay, cotton, paper, earth tones.
2. **`runtime/stages/empty-world.view.mjs` (updated, 288 lines was 356)** — the old inline
   `buildArt`/`buildInterior` moved into the art module; the view now mounts both `buildBackdrop`
   and `buildStageArt` into `.empty-world-stage` (`:41-44`), binds `createParallax` across the 3
   backdrop layers only (`:94-99` — the interactive window/svg and its frame boxes never move, so
   drag hit-testing cannot shift mid-drag), and supports `ctx.comfort` as object or boolean (with
   unsubscribe in `dispose()`, `:106`, `:282-284`, alongside `parallax.dispose()`). Rendering, drag,
   readout, captions, audio and closing logic are unchanged; `placeCurtains`/`placeCovers`,
   `data-calm` handling and all dispatch paths are byte-identical in behaviour.
3. **`runtime/stages/empty-world.style.mjs` (updated, 47 lines)** — text colours now come from
   `runtime/ui/v2.css` theme variables (new `--e-muted:var(--muted,#54463a)`, `:6`); notes and
   blockquote cites use `--muted` at full opacity instead of the old `opacity:.85` ink blending
   (`:30`, `:34`), and tag/caption/readout/closing/blockquote carry explicit themed ink, so every
   HTML text pair keeps ≥ 4.5:1 in light and dark themes (hand luminance check from the v2.css
   values: weakest pairs are muted-on-note ≈ 7.1:1 light / ≈ 7.9:1 dark and pressed-button
   accent/on-accent ≈ 7.5:1 light / ≈ 8.6:1 dark). The SVG contains no text, so there are no SVG
   text fills to contrast-check (asserted in e2e; the contrast group also measures any `svg text`
   fill if one ever appears). `.empty-world-bg` is layered absolutely behind `.empty-world-art`
   with `pointer-events:none` on the backdrop (`:18-19`), so the art can never cover a control.
   All unit-tested rules are kept in selector and effect: comfort 28px text, 56px/48px control
   minima, the three motion-off rules, the `empty-world-drift` keyframes, and the focus outline.
   Reduced-motion, `data-calm` and `html.comfort` stop the drift, curtain/cover transitions and
   parallax.
4. **`tests/v2/empty-world/e2e.mjs` (updated, additions only; 659 lines was 506)** — every existing
   assertion kept. Added:
   - `:171-224` (runs at 320/390/1440 before the existing flow): backdrop + art svgs present and
     correctly attributed, ≥3 backdrop layers all `aria-hidden="true"` with no interactive
     descendants, backdrop box covering the stage, ≥20 paper pieces, ≥2 grain patterns and ≥2 paper
     filters, zero SVG `<text>` and zero raster `<image>` elements, no halo/lotus/throne/temple/
     buddha substrings in the stage markup, all six window/curtain/interior/frame/cover parts
     present with frames and covers inside the stage box (art hides no state), and no horizontal
     overflow at 320–1440.
   - `:478-487` (reduced-motion context): backdrop layers present, no layer carries a parallax
     transform, cover transition duration `0s`.
   - `:535-621` (`theme-contrast` group at 320/1440 × light/dark, loading the real
     `/runtime/ui/v2.css`): measures every rendered `.empty-world` text pair (opacity-blended
     foregrounds included, plus any SVG text fills — currently none) across start/one-open/
     full-closing states, asserts ≥ 4.5:1, and no horizontal overflow.

## Asset list (sizes & authorship)

All art is original and hand-authored in this session (Muse Spark) as procedural inline SVG using
the repo's shared paper helpers; nothing was traced, copied, or generated from external artwork.
No separate `.svg`/`.css` asset files were added.

| File | Authorship | Size / extent | Notes |
|---|---|---|---|
| `runtime/stages/empty-world.art.mjs` | Original procedural SVG module (this task) | 258 lines, ≈14–17 KB estimated (exact disk bytes **NOT_RUN** — no shell in this environment; well under the ≤60 KB per-asset limit) | `populateBackdrop`, `backdropSvg`, `buildBackdrop`, `buildStageArt`, `WIN_POS`, `COVER_CENTRE` |
| `runtime/stages/empty-world.view.mjs` | Edited (this task) | 288 lines (was 356) | Imports art builders; mounts backdrop + stage art; backdrop-only parallax/comfort wiring; drag/render logic unchanged |
| `runtime/stages/empty-world.style.mjs` | Edited (this task) | 47 lines | Theme-variable muted text, layered stage positioning |
| `tests/v2/empty-world/e2e.mjs` | Edited, additions only (this task) | 659 lines (was 506) | D-4 layer checks, reduced-motion parallax check, theme-contrast group |

Total new inline art ≈14–17 KB (the art module) — well under the ≤150 KB total limit.
`s/empty-world.html` unchanged (no scene/content change; regenerate with `node scripts/build-v2.mjs`
only if it changes).

## Checks NOT_RUN

No shell/browser execution is available in this workspace session, so the following were **not
executed** and must be run by the integrator:

- `NOT_RUN`: `node tests/v2/empty-world/e2e.mjs` (includes the new D-4 layer checks, theme-contrast
  groups, reduced-motion parallax check, and the existing tap/keyboard/drag/comfort/sound/dispose
  flows at 320–1440)
- `NOT_RUN`: `node --test tests/v2/empty-world/scene.test.mjs tests/v2/empty-world/reducer.test.mjs tests/v2/empty-world/style.test.mjs tests/v2/empty-world/empty-world-gaps.test.mjs tests/v2/empty-world/apparatus-verbatim.test.mjs`
- `NOT_RUN`: `node scripts/build-v2.mjs` (expected: `s/empty-world.html` byte-identical, since no
  scene/registry/static-frame/CSS-asset input changed; if it does change, include the regenerated file)
- `NOT_RUN`: exact byte-size measurement (`wc -c` / `fs.statSync`)
- `NOT_RUN`: rendered-colour contrast measurement in a browser (the added e2e `theme-contrast`
  group performs this; ratios above are hand-computed from `runtime/ui/v2.css`)
- `NOT_RUN`: screenshot/visual inspection, screen-reader, real-device and human checks

Static verification performed instead: full re-reads of the new art module, the updated view and
style, and both inserted e2e sections in context; selector/coordinate compatibility traced against
the existing e2e expectations (window/frame/cover geometry, curtain `data-t` lift, `.ew-drift`
locator, comfort/reduced-motion/dispose hooks, style-test exact selectors); greps confirming no
three.js/esbuild/network URLs or SVG `<text>` in the new art; hand contrast computation from
`runtime/ui/v2.css` light/dark variables for every text pair used.

## Four-field summary

- Work-Completed: empty-world D-4 paper-cut/clay/wood upgrade (new `empty-world.art.mjs` with aria-hidden paper-board/wood-ledge/paper-trim backdrop layers and wooden-framed cotton-curtained windows with terracotta clay cover plates; backdrop-only parallax + ctx.comfort wiring in the view; theme-variable muted text and layered stage CSS in the style; additive e2e layer/reduced-motion/light+dark contrast/no-overflow checks). Reducer, events, labels, and scripture text unchanged.
- Validation: static re-reads, greps, hand geometry/selector trace, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/empty-world/e2e.mjs` and the empty-world unit tests, then `node scripts/build-v2.mjs` to confirm `s/empty-world.html` is unchanged, and `wc -c` the new files to replace the estimated sizes.
