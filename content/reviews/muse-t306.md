# muse-t306 — D-4 art upgrade: dependent (緣起十二支) paper-cut stage

Scope: only the `dependent` scene art. Reducer (`runtime/stages/dependent.mjs`), events,
labels, scripture text and every existing e2e assertion are unchanged; no assertion was
deleted, skipped or loosened. `scripts/data/*` and `scripts/build-v2.mjs` untouched.
`s/dependent.html` is unchanged (scene/staticFrames untouched; the view loads via
`runtime/boot.mjs` module imports, so no regeneration was needed — see NOT_RUN below).

## What changed

- New hand-authored procedural art module `runtime/stages/dependent.art.mjs`, built with the
  shared `runtime/view2d/paper.mjs` helpers (same pattern as accepted `drum.art.mjs` /
  `metta.art.mjs` / `salt.art.mjs`), mounted by `dependent.view.mjs` as a decorative stage
  (`[data-art-stage]`) between the invite and the existing card panel:
  - Backdrop (`svg.dependent-bg`, 4 paper-cut depth planes): flat sun + drifting cut-paper
    clouds + distant hills; rammed-earth ground; thatch-and-timber shelter edge with wooden
    posts, cord lashings and a plain woven cotton cloth; darker earth floor front.
  - Foreground (`svg.dependent-art`): the scene's own modern model only — a planked wooden
    board on a low wooden bench (folded cotton cloth at one end), twelve blank clay-paper
    tags hanging in a row from wooden pegs on a cotton cord. State mirror via `applyGame()`:
    a linked tag is full-strength and the cord segment joins its neighbour; after the
    take-away step the first tag drops and the first segment releases (the cessation wording
    itself stays in the existing HTML block). Board/bench/shelter layers get depth parallax
    through `createParallax`, stopped in calm/comfort/reduced-motion like the rest.
- `dependent.view.mjs`: mounts the stage, calls `applyGame(art.svg, game)` in `render()`,
  wires parallax reduced-motion into the existing `applyCalm()` path, and disposes parallax
  in `dispose()`. No dispatch, focus, drag or caption logic touched.
- `dependent.style.mjs`: `.dependent-stage` layout (themed via the existing `--dp-*`
  variables over `runtime/ui/v2.css`), `.d-tag`/`.d-link`/`.d-tagmove` state styles and a
  `dependent-drift` cloud keyframe. The pre-existing calm/comfort/reduced-motion
  `!important` stops already cover the new transitions/animations.
- Tests: new `tests/v2/dependent/art.test.mjs` (pure `look()` mapping, backdrop string
  layers, size/network guards, view/style wiring) and a new `art-layers` group appended in
  `tests/v2/dependent/e2e.mjs` (see below). No existing test line was modified.

## Content fidelity (scene + registry)

Depicts only what `content/scenes/dependent.scene.mjs` and claim `C11-004-R9-01` already say:
twelve condition cards linked one at a time in the listed order on a board (static frame 3:
"連著的卡在板上排成一列，不疊成一張"), then the first link taken away. The two transmission
versions are not merged: the art shows no witness-specific detail, no words at all (tags are
blank; every label remains the HTML card text with its registry cite). No wheel-of-life or
other anachronistic symbol, no halo/lotus/temple forms, no person or Buddha face (no figure
at all), no merit/karma quantity, coin or score — tags only mirror the linked state already
shown by `aria-pressed`. Props are historical materials only (wood board/bench/pegs, clay
tags, cotton cord/cloth, thatch, earth). The model stays labelled as a simplified
illustration by the unchanged `示意模型` tag, invite and readout note beside the stage.

## Accessibility notes (static analysis)

- Both SVGs and all decorative groups are `aria-hidden="true"`; no `<text>` exists inside
  the art, so there are no SVG text-fill contrast pairs to measure. All wording/state stays
  in the HTML cards, board button, readout and cessation block.
- Every text pair still uses the existing `runtime/ui/v2.css` variable pairs (unchanged):
  light ink `#2a2118` on surface `#fff` ≈ 16:1, muted `#54463a` on `#fff` ≈ 8.5:1,
  `--on-accent #fff` on `--accent #7a4a1c` ≈ 7.3:1; dark ink `#efe6d8` on surface
  `#26201a` ≈ 13:1, muted `#cdbfa9` on `#26201a` ≈ 9:1, `--on-accent #1b1713` on
  `--accent #e0a867` ≈ 8.7:1 — all ≥ 4.5:1 by static computation. Browser-measured
  rendered colours are NOT_RUN (below).
- Reduced motion / comfort: existing `data-calm`, `html.comfort` and
  `prefers-reduced-motion` rules set `animation/transition: none !important` over
  `.dependent *`, which now also includes the stage; parallax `setReducedMotion(calm)`
  detaches pointer tracking. End states (tag dropped, segment joined) apply instantly.

## Assets (authorship + sizes)

All art is original, hand-authored by the implementing agent in this session from the
scene/registry text above; no traced or copied artwork, no external assets, fonts or
network. Byte sizes are author counts from the written sources (no shell available in this
session to stat them — treat as ±10%; the gate should re-stat):

| File | Kind | Approx. bytes | Authorship |
|---|---|---:|---|
| `runtime/stages/dependent.art.mjs` | NEW procedural SVG builders (backdrop + board/tags) | ~12,500 | This session, original code over shared `paper.mjs` helpers |
| `runtime/stages/dependent.view.mjs` | MODIFIED (stage mount, parallax, applyGame, dispose) | +~1,600 of ~19,000 | This session |
| `runtime/stages/dependent.style.mjs` | MODIFIED (stage/tag CSS, drift keyframes) | +~1,100 | This session |
| `tests/v2/dependent/art.test.mjs` | NEW unit tests | ~2,600 | This session |
| `tests/v2/dependent/e2e.mjs` | MODIFIED (appended `art-layers` group only) | +~3,400 | This session |

New art asset total ≈ 12.5 KB (single file ≤ 60 KB; total new art ≤ 150 KB). No files under
`assets/v2/dependent/` were needed: like metta/salt, the art is procedural in `*.art.mjs`,
and the no-JS static frames keep their existing captions in `s/dependent.html`.

## New e2e checks (`art-layers` group, appended; all pre-existing groups untouched)

At 320 / 390 / 1440: stage + both SVGs present; `aria-hidden="true"` on both SVGs; all six
`data-layer` planes present (sky-hills, earth-ground, shelter, floor-front, board, bench);
twelve `.d-tag` in `CARD_IDS` order; eleven `.d-link`; zero SVG `<text>`; zero `[data-act]`
inside the art; no horizontal overflow before and after the take-away. State mirror: after
linking 無明+行, tags 1–2 are `on`, tag 3 off, segment 0 `on`, segment 1 off, while the HTML
card state stays authoritative; after linking all and taking 無明 away, the art SVG is
`data-ceased="1"`, the first tag carries `off`, segment 0 is released. Reduced-motion pass at
390: tag `transitionDuration` is `0s`, cloud animation `none`, `data-calm="1"`, and the tag
still turns `on` immediately on tap.

## NOT_RUN (no shell/browser in this session — gate must run)

- `node tests/v2/dependent/art.test.mjs` and `node tests/v2/dependent/style.test.mjs` — NOT_RUN.
- `node tests/v2/dependent/e2e.mjs` (existing groups + new `art-layers`; Chromium 320/390/1440,
  comfort, reduced-motion, dispose) — NOT_RUN. Risks to watch: parallax listener accounting in
  the dispose tracker, and the w320 card+board co-visibility scroll helper with the taller page.
- `node tests/v2/run.mjs` (full v2 unit suite) — NOT_RUN.
- `node scripts/build-v2.mjs` — NOT_RUN; expected output is byte-identical `s/dependent.html`
  (no scene change). If the gate's build produces any diff, inspect it before accepting.
- Browser-measured contrast of rendered colours (including any SVG fills) in light and dark
  themes — NOT_RUN (static computation above; there is no SVG text).
- WebKit shard (`R11_BROWSER=webkit`) — NOT_RUN, reserved for CI as usual.
- Exact byte sizes via `stat` — NOT_RUN (author counts above).
