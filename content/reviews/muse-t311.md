# Muse t311 — food （受食三查）: D-4 hand-made paper-cut layers + clay/wood material look

Scope: `runtime/stages/food.art.mjs` (new), `runtime/stages/food.view.mjs` (art extraction +
stage/parallax/comfort wiring only), `runtime/stages/food.style.mjs`, `assets/v2/food/backdrop.svg`
+ `props-clay-wood.svg` (new hand-authored snapshots), `tests/v2/food/e2e.mjs` (additive only),
and this review. Untouched: the reducer (`runtime/stages/food.mjs`), all events (`CHECK`/`RETRY`
dispatch paths, drag-to-bowl rule), labels and scripture text (`content/scenes/food.scene.mjs`),
the harness, `scripts/data/*`, `scripts/build-v2.mjs`, and `s/food.html`. No existing e2e (or unit)
assertion was deleted, skipped, or loosened; every test change is an inserted check. Inline SVG/CSS
and small hand-authored SVG assets only — no three.js, no esbuild, no external fonts, no network
requests (the SVG `xmlns` namespace strings in the asset files are not fetches; `url(#…)` refs are
internal SVG defs).

## Content compliance (what the picture may show)

The scene text (`content/scenes/food.scene.mjs`) names only the modern-adaptation model objects:
the invite and `staticFrames` say a bowl sits on a table beside three question cards — eye motif,
sound-wave motif, question-mark motif — and the bowl's contents never change; `closing.saw` repeats
exactly that. The adaptation text names no person, animal, or place (the scene test even forbids
person/place vocabulary in adaptation strings), so the new picture invents none:

- **People / D-5 / scene-specific line:** no figure of any kind is drawn — no donor, no monastic,
  no Buddha, front, back, or at a distance — a fortiori no identifiable Buddha face. This is also
  an unchanged existing assertion: `tests/v2/food/e2e.mjs` requires `.food .pp` count 0 ("no
  puppet/person face in the art"), and the earlier inline art already drew no person. Drawing
  donor/monastic figures would invent persons the invite/static frames do not name and would risk
  staging one witness's story details; therefore the "plain robes and bowls; no gold; equal
  dignity" line is satisfied vacuously: the only vessel is a plain terracotta clay bowl, there is
  no robe, no gold-coloured material, and no person shown unequally.
- **Objects named by the text, and only those:** one clay bowl on a wooden table (with its
  unchanged food mound and the pre-existing steam wisps), and the three blank question cards with
  the eye / sound-wave / question-mark icons from `staticFrames` 2–4. The cards carry no words in
  the picture (two ruled decorative lines only, as before), so no tradition's summary is merged,
  paraphrased, or quoted in the art; the per-witness summaries remain separate unchanged HTML card
  blocks, captions, and closing quotes.
- **Versions never merged:** the picture depicts only the three checks common to all shown
  witnesses (the registry limitation's 共同的受食條件）. No witness-specific detail is drawn — no
  searching for ready meat, no street rumour scene, no sacrifice-meat detail — so nothing from one
  version is merged into another, and the verbatim `differences` apparatus stays in the unchanged
  HTML text only.
- **Material dressing:** thatch-and-timber shelter corner, timber fence, reeds, rammed earth,
  carved wooden table (grain, knots, pegs, legs, front lip), woven cotton mat, and the terracotta
  clay bowl (foot ring, throwing rings, clay-shade gradient) are generic historical-material
  framing for the named table/bowl model, in the accepted salt/metta manner. No halo, lotus
  throne, temple architecture, coin, gauge, or later-period prop appears (asserted in the new
  e2e checks).
- **No merit/karma quantity:** nothing depicts merit or karma as a number, coin, score, or reward;
  the three cards are identical in size, carry no marks, and the bowl food mound is byte-identical
  in every state (the existing e2e compares its `innerHTML` before/after).

## What changed

1. **`runtime/stages/food.art.mjs` (new, 273 lines)** — original procedural SVG builders in the
   accepted hand-cut style (pale cut edge + darker rim + fibre grain + clay-shade gradient,
   cf. `assets/v2/drum`, `assets/v2/metta`, `assets/v2/salt` and their `*.art.mjs`):
   - `populateBackdrop` / `buildBackdrop` / `backdropSvg` (`:39-146`): fibre-filtered paper sheet,
     `sky-hills` layer (flat sun disk with no glow, static cut-paper clouds, the two low hills
     from the earlier art), `shelter` layer (thatch-and-timber corner with posts, cord lashing,
     plain woven cotton cloth), `far-field` layer (timber fence rails and reed tufts),
     `earth-ground` layer (rammed-earth bands, contours, pebbles). Every layer is
     `<g data-layer="…" aria-hidden="true">`.
   - `buildStageArt` (`:187-273`): `far` layer (side reed tufts), `mid` layer (earth yard band),
     `wood-table` layer (carved wooden table + cotton mat), the clay bowl (`data-part="bowl"`,
     `data-drop="bowl"`: same body path and same rim/mound geometry as before, plus foot ring,
     clay-shade overlay, and throwing rings), the unchanged steam group (`.f-steam`), and the
     three cards (`data-part="card-seen|heard|suspected"`, unchanged rest positions, icons, and
     ruled lines, plus a stitched inner border). Returns `{ svg, bowl, cards, far, mid, woodTable }`
     for the view, like salt/metta. The art svg is `role="img"` labelled with the existing
     `text.stageLabel`; the view keeps that label in step with the caption. No SVG `<text>`
     elements exist anywhere in the art, so there are no SVG text fills beyond the measured
     zero-element case asserted in e2e.
2. **`runtime/stages/food.view.mjs`** — art extraction and stage wiring only; reducer events,
   labels, captions, drag rule (drop tested against the bowl's own bounding box), sound, focus,
   and dispose logic otherwise unchanged:
   - imports the art builders and `createParallax` (`:13-15`); builds `.food-stage` as backdrop
     svg + art svg (`:46-49`). The backdrop is `pointer-events:none` (CSS), so card dragging on
     the bowl/cards in the foreground svg is unaffected.
   - comfort detection now also honours a `ctx.comfort` object (`{on, subscribe}`, as supplied by
     the product lifecycle) in addition to the previous boolean/`html.comfort`/media-query paths
     (`:92-96`, `:116`); `applyCalm` sets `data-comfort` and gates parallax (`:108-113`).
   - parallax over the 4 backdrop layers + `far`/`mid` (`:98-106`), disabled whenever calm and
     disposed in `dispose()` (`:263-267`) alongside the existing observers/listeners.
3. **`runtime/stages/food.style.mjs`** — stage layering (absolute backdrop behind relative art,
   `overflow:hidden`, `width:100%`, soft shadow: `:16-19`) and theme-variable text colours:
   new `--f-muted:var(--muted,#54463a)` (`:6`) replaces the old `opacity:.85` dimming on
   `.food-note` (`:30`) and `blockquote cite` (`:34`), tag gets explicit ink-on-note colour
   (`:14`), and `[data-comfort="1"]` mirrors the `html.comfort` rules (`:46-49`). All
   unit-tested rules are kept in selector and effect: comfort 28px text, 56px/48px control
   minima, the three motion-off rules, the `food-steam` keyframes, and the focus outline
   (`tests/v2/food/style.test.mjs` selectors re-checked rule by rule).
4. **`tests/v2/food/e2e.mjs` (additive only)** — inserted checks, no existing line changed:
   - `:175-227` (runs at 320/390/1440 before the existing flow): backdrop + art svgs present and
     labelled, 4 named backdrop layers and 3 named art layers all `aria-hidden="true"` with no
     interactive descendants, bowl/mound/3 cards/steam/table visible inside the stage, ≥12 paper
     pieces, ≥2 filters/patterns, zero svg text elements, zero puppets, no halo/lotus/throne/
     temple/gold/buddha substrings, no horizontal overflow.
   - `:467-477` (reduced-motion context): both svgs present, mouse sweep leaves `far`/`mid`/
     backdrop `shelter` transforms null, no horizontal overflow.
   - `:491-501` (normal-motion group): after scrolling the stage into view, a pointer move to the
     stage's left edge parallaxes `mid` and backdrop `shelter` (`translate(-…)`).
   - `:570-654` (`theme-contrast` group at 320 and 1440): loads the real `runtime/ui/v2.css`,
     then in light and dark themes measures every visible `.food` text pair from rendered colours
     (plus any svg text fills, of which there are none) across start / seen / all-closing states,
     asserts ≥4.5:1, and zero horizontal overflow at both widths.

## Asset list (sizes and authorship)

All art is original and hand-authored for this task; nothing was traced or copied from any game or
artwork (D-6). The two standalone SVGs are hand-authored detail snapshots mirroring the runtime
builders' geometry/materials, in the same way `assets/v2/salt/` sits beside `salt.art.mjs`; only
the inline procedural builders are loaded at runtime.

| File | Authorship | Size |
|---|---|---|
| `runtime/stages/food.art.mjs` | Original procedural inline-SVG builders (this task, muse-t311) | 273 lines; approx. 16–19 KB estimated — exact byte count **NOT_RUN** (no shell in this environment); well under the 60 KB per-asset limit |
| `assets/v2/food/backdrop.svg` | Original hand-authored SVG (this task) | 140 lines, pure ASCII; approx. 8–10 KB estimated — exact bytes **NOT_RUN**; well under 60 KB |
| `assets/v2/food/props-clay-wood.svg` | Original hand-authored SVG (this task) | 71 lines, pure ASCII; approx. 4–6 KB estimated — exact bytes **NOT_RUN**; well under 60 KB |
| `runtime/stages/food.view.mjs` / `.style.mjs` (edits) | Original wiring/styles (this task) | Whole files remain well under 60 KB each |

Total new art (art module + two assets + wiring) is on the order of 35 KB, well under the
150 KB total limit.

## Checks run here (static only — this environment has no shell/browser tool)

- Full post-edit re-reads: `food.art.mjs` (whole file), `.view.mjs` (whole file), `.style.mjs`
  (whole file), and every inserted e2e section in context (`e2e.mjs:175-227`, `:467-501`,
  `:570-659`).
- Greps over `runtime/stages/food.*` and `assets/v2/food/*`: no build-forbidden product terms
  （分數／得分／積分／星等／徽章／排名／計時 etc. and the `FORBIDDEN_TERMS` names), no
  three.js/esbuild/network URLs (only internal `url(#…)` def refs and the xmlns namespace string),
  no leftover `h(doc` calls in the view after the import change, no halo/lotus/throne/temple/
  gold/buddha substrings and no `<text>` elements in the art or assets.
- Traced geometry by hand: card rest corners, bowl body path, rim and food mound are unchanged
  from the base art, so the existing drag test (drop inside the bowl's own bbox; drop 90px above
  its top misses), the `data-t` `translate(0px,28…)` settle check, and the bowl-food
  `innerHTML`-identity check still resolve; the new clay rings sit inside the bowl silhouette and
  the foot ellipse inside the previous bowl box height.
- Hand WCAG arithmetic for the themed pairs (v2.css values): ink on surface/note/bg ≈ 11–15:1
  light and ≈ 11–13:1 dark; muted `#54463a` on `#fff` ≈ 9.1:1 and on note `#efe3cc` ≈ 7.1:1
  (light), muted `#cdbfa9` on `#26201a` ≈ 9.0:1 and on `#33291d` ≈ 7.9:1 (dark);
  accent/on-accent ≈ 7.5:1 (light) / 8.6:1 (dark) for pressed check buttons; the disabled retry
  button is ink on note in both themes. Weakest pair (muted on note) ≈ 7.1:1 light / 7.9:1 dark —
  all ≥4.5:1 before the browser run confirms. No element relies on `opacity` for text colour any
  more, so computed colours are the rendered colours.
- Traced every pre-existing e2e/unit flow against the new code: reducer, events, labels, scene
  and harness untouched; `.f-steam` animation name and card transition still resolve in normal
  motion and are `none`/`0s` under calm (media query, `html.comfort`, `data-calm`, and the new
  `data-comfort` mirror); comfort text checks skip `svg` descendants; hit-target, keyboard,
  sound, and screenshot flows are unaffected (backdrop svg is `pointer-events:none` and contains
  no buttons/tabindex); the dispose tracker still balances (parallax listeners target the stage
  element, are counted while mounted, and are removed by `parallax.dispose()`; the comfort
  subscription is unsubscribed; media-query and MutationObserver cleanup are unchanged).

## NOT_RUN

Nothing was executed in this environment (no shell/browser tool available), so no pass is claimed
for any of the following:

- `node tests/v2/food/e2e.mjs` — Chromium e2e at 320/390/1440 incl. the new D-4 layer/parallax/
  reduced-motion/theme-contrast checks and all pre-existing flows (tap, drag, keyboard, comfort,
  comfort-live, reduced-motion, sound, dispose).
- `node --test tests/v2/food/scene.test.mjs tests/v2/food/reducer.test.mjs tests/v2/food/style.test.mjs tests/v2/food/food-gaps.test.mjs`
  (static inspection indicates they are unaffected: scene/reducer untouched, style selectors and
  tested declarations preserved — but they were not executed).
- `node scripts/build-v2.mjs` — not run, and `s/food.html` was not hand-edited: the build embeds
  only scene/registry/static-frame content, the static frames carry no `art` files, and no `.css`
  asset was added under `assets/v2/food/` (only `.svg` snapshots), so the generated stylesheet
  links and page bytes are expected unchanged. The new `food.art.mjs` source was grep-checked
  against the build's forbidden-term scans. If a build run ever changes `s/food.html`, the
  regenerated file (from `node scripts/build-v2.mjs` only) must be included instead.
- Exact byte sizes (`wc -c`) for the new files (see estimates above).
- WebKit/Safari run (`R11_BROWSER=webkit`), human, real-device, and screen-reader acceptance.

## Four-field summary

- Work-Completed: food D-4 paper-cut/clay/wood upgrade (new `food.art.mjs` with 4 aria-hidden backdrop layers — sky-hills, thatch shelter, far field, earth ground — and foreground far/mid layers, carved wooden table with cotton mat, plain terracotta clay bowl with unchanged mound, and the three unchanged question cards; backdrop+parallax+comfort-object wiring in the view; theme-variable muted text colours and stage layering in the style; hand-authored `assets/v2/food/` snapshots; additive e2e layer/reduced-motion/parallax/light+dark contrast/no-overflow checks). Reducer, events, labels, and scripture text unchanged; no person drawn (no robes, no gold, no Buddha face).
- Validation: static re-reads, greps, hand geometry trace, and hand contrast arithmetic as above; browser/unit/build runs NOT_RUN (no shell tool here).
- Blockers: none in scope; verification is NOT_RUN until run with a shell/Chromium.
- Next: run `node tests/v2/food/e2e.mjs` and the food unit tests, then `node scripts/build-v2.mjs` to confirm `s/food.html` is unchanged, and `wc -c` the new files to replace the estimated sizes.
