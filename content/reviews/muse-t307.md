# Muse t307 — dhamma-gift (法施與止息): D-4 hand-made paper-cut layers + clay/wood material look

Scope: `runtime/stages/dhamma-gift.art.mjs` (new), `runtime/stages/dhamma-gift.view.mjs`
(stage integration only), `runtime/stages/dhamma-gift.style.mjs`,
`assets/v2/dhamma-gift/backdrop.svg` + `props-clay-wood.svg` (new hand-authored snapshots),
`tests/v2/dhamma-gift/e2e.mjs` (additive only), and this review. Untouched: the reducer
(`runtime/stages/dhamma-gift.mjs`), all events (`PLACE`/`RETRY`/`RESET` dispatch paths), labels
and scripture text (`content/scenes/dhamma-gift.scene.mjs`), the harness,
`scripts/data/*`, `scripts/build-v2.mjs`, and `s/dhamma-gift.html`. No existing e2e (or unit)
assertion was deleted, skipped, or loosened; every test change is an added check. Inline SVG/CSS
and small hand-authored SVG assets only — no three.js, no esbuild, no external fonts, no network
requests (the SVG `xmlns` namespace strings in the asset files are not fetches).

## Content compliance (what the picture may show)

The scene text (`content/scenes/dhamma-gift.scene.mjs`) and registry claim `C00-022-R9-01`
describe only the modern-adaptation model itself: a comparison table/board (對照表) with five
rows, two separated cells per row (one per tradition, never merged into one sentence), ten small
cards (十張小卡) moving between a card pool (卡池) and table cells (格子), with registry summaries
and citations shown beside them. The scene's own adaptation text names no people, animals, or
places (`tests/v2/dhamma-gift/scene.test.mjs` even forbids 佛／比丘／世尊 and place names in
adaptation strings), so the new picture invents none:

- **People / D-5:** no figure of any kind is drawn — no person, no Buddha, a fortiori no
  identifiable Buddha face, front or back. Nothing is caricatured; there is no human or animal
  anatomy to get wrong.
- **Objects named by the text, and only those:** the wooden comparison board (對照表) with
  5 rows x 2 columns of empty inset slots and a centre divider keeping the two traditions in
  separate cells; the card-pool tray holding ten blank cut-paper chips (blank = no words, so no
  tradition's line is merged, paraphrased, or quoted in the picture); a stack of spare blank
  paper sheets. The chips slide pool -> own slot -> pool in step with `placed` state
  (`renderChips`), so the art mirrors state and never hides it; the interactive panel and
  readout below remain authoritative and unchanged.
- **Material dressing:** the board and table edge are carved wood (grain pattern + knots), the
  pool tray is terracotta clay (throwing rings + clay-shade gradient), the mat under the model
  is woven cotton. These are presentation furniture for the labelled modern model
  （現代改編／示意，示意模型，`text.stageLabel`: 「對照表是現代改編的示意擺法，不是歷史重建。」),
  in the same way the accepted salt/metta art puts its named vessels on a wooden plank and
  cotton mat. No historical scene is claimed, and no halo, lotus throne, temple architecture,
  gold, coin, gauge, or later-period prop appears (asserted in the new e2e checks).
- **Versions never merged:** the two columns are physically separated by the divider and each
  chip only ever occupies its own single slot; the picture contains no text at all, so the
  巴利／梵文 wording differences (法味 only in 巴利， 忍耐之力 only in 梵本， 末句比較苦／樂）
  stay exactly where the unchanged HTML text puts them.
- **No merit/karma quantity:** nothing depicts merit or karma as a number, coin, score, or
  reward; the board slots are empty cells, identical in size, with no ranking or fill level.

## What changed

1. **`runtime/stages/dhamma-gift.art.mjs` (new)** — original procedural SVG builders in the
   accepted hand-cut style (pale cut edge + darker rim + fibre grain + clay-shade gradient,
   cf. `assets/v2/drum`, `assets/v2/metta`, `assets/v2/salt` and their `*.art.mjs`):
   - `chipSpots` (`:20-27`): deterministic pool/slot centres for the ten chips in
     `CARD_IDS` order (per point: Pali card, then Sanskrit card), so a chip's slot column is
     fixed by construction and cells can never merge.
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg`: fibre-filtered paper sheet,
     `spare-sheets` layer (blank paper stack), `cotton-mat` layer (woven cotton with indigo
     stripes and terracotta stitch ticks), `wood-table` layer (carved front edge, grain, knots).
     Every layer is `<g data-layer="…" aria-hidden="true">`.
   - `buildStageArt`: `far` layer (back plies/shadows), the wooden board (`data-part="board"`:
     wood-grain frame, board face, ten dashed inset slots, centre divider, corner knots), the
     clay tray (`data-part="tray"`: terracotta wall, shaded well, throwing rings), `mid` layer
     (board bottom lip, tray front wall), and ten blank chips (`data-part="chips"`, one
     `.dg-chipx` + `.dg-chipy` pair per card, drawn at pool centres with two pale ruled lines
     and no words). Returns `{ svg, far, mid, parts, chips }` for the view, like salt/metta.
2. **`runtime/stages/dhamma-gift.view.mjs`** — stage integration only, no event/label/state
   logic touched:
   - imports the art builders, `createParallax`, and `put` (`:11-13`); builds
     `.dhamma-gift-stage` (backdrop svg + art svg) between invite and panel (`:50-55`, `:122`).
     The art svg is `role="img"` labelled with the existing `text.stageLabel`, and
     `setCaption` keeps that label in step with the caption text (`:170`), as in salt/metta.
   - parallax over the backdrop/art layers, disabled whenever calm (`:129-136`, `:137-141`),
     disposed in `dispose()` (`:352`) alongside the existing observers/listeners.
   - `renderChips(game)` (`:186-194`, called from `render` at `:197`): slides each blank chip
     between pool and its own slot from `isPlaced(game, card)` with the salt-style x/y split
     transforms and a calm-safe transition (the existing calm/comfort/reduced-motion rules
     already force `transition:none!important`).
3. **`runtime/stages/dhamma-gift.style.mjs`** — stage layout (`.dhamma-gift-stage`, absolute
   backdrop, relative art, `aspect-ratio:320/240`, `overflow:hidden`, `pointer-events:none` on
   both svgs so the art can never cover a control) plus chip transitions (`:23-28`), and a
   soft shadow on the existing panel (`:29`). Text colours are now bound explicitly to
   `runtime/ui/v2.css` theme variables: new `--dg-muted:var(--muted,#54463a)` (`:13`) replaces
   the old `opacity:.85` dimming on `.dhamma-gift-rowcite` (`:54`), `.dhamma-gift-cellsrc`
   (`:59`), `.dhamma-gift-note` (`:60`), and `blockquote cite` (`:64`). All unit-tested rules
   are kept byte-for-byte in selector and effect: comfort 28px text, 56px/48px control minima,
   the three motion-off rules, the `dg-sway` keyframes, the focus outline, and the
   opacity-free `data-idle` rule. The art contains no SVG text elements, so there are no SVG
   text fills to contrast; the measured pairs are exactly the themed HTML pairs below.
4. **`tests/v2/dhamma-gift/e2e.mjs` (additive only)** — no existing line edited:
   - `:307-344` (runs at 320/390/1440 before the existing flow): backdrop + art svgs present
     and correctly attributed, board/tray parts present, >= 5 `[data-layer]` groups all
     `aria-hidden="true"` with no interactive descendants, ten chips starting at
     `translate(0.0px,0px)`, >= 12 paper pieces, >= 2 filters/patterns, zero SVG text
     elements, no halo/lotus/throne/temple/buddha substrings, no horizontal overflow.
   - `:439-454` (after all cards placed): chip 0's transform is exactly its pool->slot offset
     (`translate(139.0px,0px)`), every chip has left the pool, all chip boxes stay inside the
     stage box (art hides no state), no horizontal overflow.
   - `:638-647` (reduced-motion context): layers present, chip x/y transition durations `0s`.
   - `:704-779` (`theme-contrast` group at 320 and 1440): loads the real
     `runtime/ui/v2.css`, then in light and dark themes measures every visible
     `.dhamma-gift` text pair from rendered colours (opacity-blended foregrounds included)
     across reset / one-placed / all-placed-closing states, asserts >= 4.5:1, zero SVG text
     elements, and no horizontal overflow at 320-1440 widths.

## Asset list (sizes and authorship)

All art is original and hand-authored for this task; nothing was traced or copied from any game
or artwork (D-6). The two standalone SVGs are hand-authored detail snapshots mirroring the
runtime builders' geometry/materials, in the same way `assets/v2/salt/` sits beside
`salt.art.mjs`; only the inline procedural builders are loaded at runtime.

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/dhamma-gift.art.mjs` | Original procedural inline-SVG builders (this task, muse-t307) | approx. 9-11 KB estimated — exact byte count **NOT_RUN** (no shell in this environment); well under the 60 KB per-asset limit |
| `assets/v2/dhamma-gift/backdrop.svg` | Original hand-authored SVG (this task) | approx. 3-4 KB estimated — exact bytes **NOT_RUN**; well under 60 KB |
| `assets/v2/dhamma-gift/props-clay-wood.svg` | Original hand-authored SVG (this task) | approx. 5-7 KB estimated — exact bytes **NOT_RUN**; well under 60 KB |
| `runtime/stages/dhamma-gift.view.mjs` / `.style.mjs` (edits) | Original wiring/styles (this task) | approx. 1-2 KB added; whole files remain well under 60 KB each |

Total new art (art module + two assets + wiring) is on the order of 20 KB, well under the
150 KB total limit.

## Checks run here (static only — this environment has no shell/browser tool)

- Full post-edit re-reads: `dhamma-gift.art.mjs`, the changed view sections
  (`:1-80`, `:118-237` incl. stage build, parallax, `renderChips`, dispose), the full style
  file, and both inserted e2e sections in context (`e2e.mjs:300-359`, `:420-469`).
- Greps over `runtime/stages/dhamma-gift.*`: no build-forbidden product terms
  （分數／得分／積分／星等／徽章／排名／計時 etc.), no three.js/esbuild/URLs, no SVG text
  elements, and no halo/lotus/throne/temple/buddha motifs in the art or assets. Geometry was
  traced by hand: slot centres (189/264, 60+30r) sit inside the board face, pool centres
  (50/100, 88+25r) inside the tray well, chip 0's offset is exactly 139.0px as asserted.
- Hand WCAG arithmetic for the themed pairs (v2.css values): ink on surface/note ≈ 11-15:1
  light and ≈ 10-12:1 dark; muted `#54463a` on `#fff` ≈ 9.1:1 and on note `#efe3cc` ≈ 7.1:1
  (light), muted `#cdbfa9` on `#26201a` ≈ 9.0:1 and on `#33291d` ≈ 7.9:1 (dark);
  accent/on-accent ≈ 7.5:1 (light) / 8.6:1 (dark) for pressed cards. Weakest pair
  (muted on note) ≈ 7.1:1 light / 7.9:1 dark — all >= 4.5:1 before the browser run confirms.
- Traced every pre-existing e2e/unit flow against the new code: reducer, events, labels, scene
  and harness untouched; the stage is a static block above the panel (card<->board drag span,
  hit targets, co-visibility scroll computation all unaffected), both svgs are
  `pointer-events:none` and contain no buttons/tabindex, comfort text/size checks already skip
  `svg` descendants, the sway/comfort-live/reduced-motion checks still resolve, and the
  dispose tracker still balances (parallax listeners are added to the stage element — connected
  while mounted, removed by `parallax.dispose()` and disconnected by `root.remove()`).

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available), so no pass is
claimed for any of the following:

- `node tests/v2/dhamma-gift/e2e.mjs` — Chromium e2e at 320/390/1440 incl. the new D-4
  layer/chip/theme-contrast checks and all pre-existing flows (tap, drag, keyboard, comfort,
  comfort-live, reduced-motion, sound, dispose).
- `node --test tests/v2/dhamma-gift/scene.test.mjs tests/v2/dhamma-gift/reducer.test.mjs tests/v2/dhamma-gift/style.test.mjs`
  (static inspection indicates they are unaffected: scene/reducer untouched, style selectors
  and tested declarations preserved — but they were not executed).
- `node scripts/build-v2.mjs` — not run, and not needed for `s/dhamma-gift.html`: the build
  embeds only scene/registry/static-frame content, the static frames carry no `art` files and
  no `.css` asset was added under `assets/v2/dhamma-gift/` (so the generated stylesheet links
  are unchanged), and none of those inputs changed; `s/dhamma-gift.html` was not hand-edited.
  Exact byte sizes (`wc -c`) for the new files are likewise NOT_RUN (see estimates above).
- WebKit/Safari run (`R11_BROWSER=webkit`), human, real-device, and screen-reader acceptance.

## Four-field summary

- Work-Completed: dhamma-gift D-4 paper-cut/clay/wood upgrade (new `dhamma-gift.art.mjs` with aria-hidden paper-sheet/cotton-mat/wood-table backdrop layers and a wood comparison board + clay pool tray + ten blank state-mirroring chips; stage + parallax + chip wiring in the view; theme-variable muted text colours and stage CSS in the style; hand-authored `assets/v2/dhamma-gift/` snapshots; additive e2e layer/chip/reduced-motion/light+dark contrast/no-overflow checks). Reducer, events, labels, and scripture text unchanged.
- Validation: static re-reads, greps, hand geometry trace, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/dhamma-gift/e2e.mjs` and the dhamma-gift unit tests, then `node scripts/build-v2.mjs` to confirm `s/dhamma-gift.html` is unchanged, and `wc -c` the new files to replace the estimated sizes.
