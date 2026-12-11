# D-4 Art Upgrade Review — `giving` (分給大家)

- **Task**: `muse-t262` — D-4 hand-made paper-cut layers + clay/wood material look for the giving scene (reference: accepted art on base in `assets/v2/drum`, `assets/v2/metta`, `assets/v2/salt` and their `runtime/stages/*.view.mjs` / `*.art.mjs`).
- **Scene**: `giving` (claim `C00-008-R9-01`, witnesses `E00-AN3.57` and `E00-SA95`).
- **Untouched**: reducer (`runtime/stages/giving.mjs`), scene/scripture text (`content/scenes/giving.scene.mjs`), events, labels, `scripts/data/*`, `scripts/build-v2.mjs`, and `s/giving.html` (see "Build" below). No existing e2e assertion was deleted, skipped, or loosened.

## What Changed

1. **`runtime/stages/giving.art.mjs`** (new, 277 lines)
   - Extracted the illustration out of `giving.view.mjs` into a dedicated procedural SVG art module (same pattern as `metta.art.mjs` / `salt.art.mjs`), built on `runtime/view2d/paper.mjs` (`paperDefs`, `paperPiece`, `grainPattern`, `EARTH`, `PAPER`, `shade`, `mix`) and `runtime/view2d/svg.mjs` (`h`, `fmt`). Pure DOM/string builders; no clock, no randomness, no external assets, fonts, or network.
   - `populateBackdrop` / `backdropSvg` / `buildBackdrop`: a 4-layer cut-paper backdrop (`<svg class="giving-bg" aria-hidden="true" focusable="false">`), every layer `aria-hidden="true"`:
     - `sky-hills`: paper-grain sky sheet, flat cut-paper sun disk (no glow/halo), drifting cut-paper clouds (`.g-clouds`), two layered hills.
     - `shelter`: layered thatch eave on timber posts across the top edge, cord lashings, plain woven cotton cloth at the left post (margins only, clear of the people/tray).
     - `far-yard`: low timber rail at the right margin and cut-paper reed tufts at the left margins.
     - `earth-ground`: layered rammed-earth ground with contour strokes and pebbles.
   - `buildStageArt` (`<svg class="giving-art" role="img">`): keeps every state part and coordinate the existing tests drive — `[data-layer="far"]` / `[data-layer="mid"]`, `[data-part="people"]`, `[data-part="mat-first/second/third"]` (same ellipse geometry and CSS fills), `[data-part="tray"]`, `[data-part="own-bowl"]`, `[data-part="tokens"]`, `[data-token="0..2"]` (same baked tray homes 176/194/212, same hit rects), and the `.g-sway` figures.
     - `far` / `mid` are decorative (`aria-hidden="true"`): reed tufts at the horizon margins, and a low **wooden serving board + folded cotton cloth** the tray and bowl rest on (wood-grain pattern, peg circles, plank line).
     - **Wooden tray**: wood-grain paper piece with carved rim ellipse, pale inner surface, and plank line (was a plain terracotta shape).
     - **Clay own bowl**: terracotta clay with a cylindrical shade gradient, throwing rings, shaded rim/inner hollow, and foot ring (was a plain moss shape).
     - **Clay portion dishes**: each portion is a pinched clay dish with shade gradient and throwing ring, keeping the previous dish outline, cream top, and two grain dots (no coin-like rendering).
     - **Woven straw mats**: inner weave rings added to the existing mat ellipses; robes gain cotton weave/sash strokes. The three recipients stay faceless (skin disk + hair cap only, as before).
   - Removed the old far-layer pennant flags (not in the scene text) — replaced by the thatch/timber/reed setting above.

2. **`assets/v2/giving/backdrop.svg`** (new) and **`assets/v2/giving/props-clay-wood.svg`** (new)
   - Standalone hand-authored cut-paper SVG assets (backdrop layers; wooden board, cotton cloth, wooden tray, three clay portion dishes, clay own bowl), each `aria-hidden="true"`, `focusable="false"`, no `<text>`, no external references. Like the accepted metta/salt assets, they document the art; the live stage is built by `giving.art.mjs` at runtime.

3. **`runtime/stages/giving.style.mjs`** (updated)
   - All text/surface colours bound to `runtime/ui/v2.css` theme variables (added `--g-bg`, `--g-muted`); replaced `opacity:.85` on `.giving-note` / `blockquote cite` and the `color:inherit` note with `color:var(--g-muted)`, explicit `color:var(--g-ink)` on tag/caption/readout/closing/blockquote, and muted-on-note for `button[aria-disabled=true]`, so pairs stay >= 4.5:1 in light and dark themes.
   - Layered `.giving-bg` (absolute, `pointer-events:none`) behind `.giving-art` (relative) inside `.giving-stage`; `width:100%;max-width:100%` overflow guards; `.g-clouds` drift keyframes (`giving-drift`); parallel `.giving[data-comfort="1"]` rules alongside the existing `html.comfort` rules (>= 28px text, >= 56x56 controls, no animation/transition). Existing exact rules the style test parses (`.giving button`, `html.comfort .giving`, motion-off rules, mat fills `#fff6dd` / `#e9d9ae`) are unchanged.

4. **`runtime/stages/giving.view.mjs`** (updated wiring only)
   - Imports `buildBackdrop` / `buildStageArt` / `PEOPLE_X` / `SVG_W` / `SVG_H` from `giving.art.mjs`; mounts backdrop + art into `.giving-stage`.
   - `createParallax` now targets the stage across the 4 backdrop layers plus `far`/`mid`, disabled under reduced motion/comfort (same depths pattern as metta/salt).
   - Comfort detection now also reads `ctx.comfort.on` (object) / `ctx.comfort.subscribe` (unsubscribed on dispose), in addition to the existing boolean/`html.comfort`/media checks; sets `data-comfort`.
   - Everything else is byte-for-byte the previous behaviour: puppet call (position/scale/seed), tokens re-appended above the puppet, `render`/`update`/`placeTokens`/`zoneAt`/drag handlers, readout, closing, captions, sounds, and all `data-*` state attributes.

5. **`tests/v2/giving/e2e.mjs`** (additive only — no existing assertion changed)
   - New per-width (320/390/1440) test: backdrop present/`aria-hidden`/`focusable=false`/non-zero box; >= 4 backdrop layers and >= 2 stage-art layers, all `aria-hidden`; backdrop `pointer-events:none`; `paper-piece`/`filter`/`pattern` presence; wooden tray/board and clay-shade bowl present; zero `svg text`; no forbidden motifs (halo/lotus/throne/temple/gold/Buddha/gauge/score/rank substrings); state parts (tray, bowl, tokens, people, mats, token 0, `.pp`) visible inside the stage; no horizontal overflow.
   - Added backdrop parallax assertions to the existing reduced-motion (`shelter` transform null) and normal-motion (`shelter` moves) tests.
   - New `theme-contrast` group (320/1440, light + dark via `/runtime/ui/v2.css`): measures every visible HTML text pair's rendered colours in start, shared, and hoarded/closing states (>= 4.5:1), measures SVG text fills if any exist (the art has none — count asserted 0), and checks no horizontal overflow at 320–1440.

## Content Compliance (what the picture does and does not show)

- Depicts only what `content/scenes/giving.scene.mjs` already claims: a tray with portions, the person standing behind the tray, three people in front each with a mat, a portion moving to the person given to, and all portions kept in the person's own bowl. Labelled 現代改編／示意 throughout (existing tag/labels untouched).
- The two witnesses (`E00-AN3.57`, `E00-SA95`) differ (three obstacles vs two; wash-water place; visitor; ending) — **none of the differing details is depicted or merged**: no ox/bull, no ditch or clean-ground wash-water place, no named visitor, no bowing/leaving ending, and no obstacle count of any kind is shown. The picture is the common modern model only, exactly as the scene text frames it.
- Nothing depicts merit or karma as a quantity, coin, or score; portions remain plain clay dishes whose only visible change is *where they are* (tray → mat, or tray → own bowl).
- **D-5**: no Buddha figure or face is added anywhere. The three recipients are faceless; the generic adult puppet is retained unchanged because existing e2e assertions require its expression/pose behaviour, and the scene text never identifies that figure as the Buddha (adaptation text must not contain 佛 at all). No halos, lotus thrones, or later temple architecture; props are historical only (thatch, wood, clay, cotton, straw, earth).
- **D-6**: all art is original procedural/hand-authored SVG written for this task; nothing is traced or copied from any game or artwork.

## Asset List, Sizes & Authorship

Exact on-disk byte measurement is `NOT_RUN` (no shell/exec available in this environment — see below); sizes are given as verified line counts from read-back plus a conservative bound. All new SVG is pure ASCII; even at twice the observed line density each file stays well under the 60 KB per-asset limit, and the two new SVG assets together stay well under the 150 KB total-new limit.

| File | Authorship | Size / extent |
|---|---|---|
| `assets/v2/giving/backdrop.svg` | Original hand-authored cut-paper SVG for this task (muse-t262; generated from the same geometry as `giving.art.mjs`) | 166 lines, pure ASCII; < 60 KB (exact stat `NOT_RUN`) |
| `assets/v2/giving/props-clay-wood.svg` | Original hand-authored cut-paper SVG for this task (muse-t262) | 81 lines, pure ASCII; < 60 KB (exact stat `NOT_RUN`) |
| `runtime/stages/giving.art.mjs` | Original procedural SVG/DOM art module for this task (muse-t262), on the shared `view2d/paper.mjs` helpers | 277 lines |
| `runtime/stages/giving.style.mjs` | Updated scoped CSS for this task (muse-t262) | 58 lines |
| `runtime/stages/giving.view.mjs` | Updated wiring for this task (muse-t262); render/drag/readout logic unchanged | 345 lines |
| `tests/v2/giving/e2e.mjs` | Additive D-4 + theme-contrast checks for this task (muse-t262) | 679 lines |

Total new files: the two SVG assets above plus `giving.art.mjs` — well under the 150 KB total-new budget by the line-density bound above.

## Build

`s/giving.html` is unchanged and was **not** regenerated: `content/scenes/giving.scene.mjs` and the static-frame captions are untouched, no `staticFrames[].art` or CSS under `assets/v2/giving/` is added (the new assets are SVG only), so `node scripts/build-v2.mjs` would emit the identical page. The build itself is `NOT_RUN` (below) — if it is run by a reviewer it must be via `node scripts/build-v2.mjs` only, per task rules.

## Verification Status (`NOT_RUN`)

No shell/exec tool is available in this environment, so no automated check was executed. All of the following are `NOT_RUN`:

- `NOT_RUN`: `node tests/v2/giving/scene.test.mjs`, `reducer.test.mjs`, `giving-gaps.test.mjs`, `style.test.mjs` (unit suites)
- `NOT_RUN`: `node tests/v2/giving/e2e.mjs` (Playwright Chromium at 320/390/1440, comfort, reduced-motion, normal-motion/parallax, sound, dispose, drag, keyboard, and the new D-4 layer + theme-contrast groups)
- `NOT_RUN`: `node scripts/build-v2.mjs` regeneration of `s/giving.html` (not needed — page inputs unchanged) and `verify-product-state`
- `NOT_RUN`: exact on-disk byte sizes (`stat` / `wc -c`) for the new assets and total-footprint verification
- `NOT_RUN`: browser-measured contrast ratios (the `theme-contrast` e2e group added here is the measuring check; pairs were hand-checked against the `runtime/ui/v2.css` light/dark hex values only)
- `NOT_RUN`: `@axe-core/playwright`, human evaluation, real-device (iPhone/LINE), screen-reader, and audio playback verification

What was verified by read-back instead: every edited file was re-read in full; preserved geometry/selectors were audited against the previous view (token homes, mat/bowl/token selectors, `[data-layer="far"|"mid"]` uniqueness for existing parallax locators, exact mat fills, puppet call, and all `data-*` attributes); forbidden product terms were grep-checked absent from the new/changed stage files; and the contrast pairs were hand-computed from the `v2.css` theme hex values in both themes.
