# Muse fix — audit-06 MINOR findings (mindfulness, jhana only)

Scope: only the `mindfulness` and `jhana` scenes, per `content/reviews/agy-audit-06.md`
(read in full). No other scene touched. No registry, shared runtime, build script, or
shared test file edited. Content qualification unchanged: no Buddha speech, dialogue,
merged variant readings, or attainment claims added; every cards/quotes snippet is
untouched and remains an exact substring of its registry witness reading
(`tests/v2/<scene>/scene.test.mjs` literal-substring and negative tests retained).

## mindfulness (C11-003-R9-01)

| Finding (audit-06 §4 + cross-scene #1/#2) | Change | Test |
|---|---|---|
| `closing.limits` mentions “虛構自修室”, a scenario no longer on the page (four cards on a table) — REWORK ROUND 2 (central ruling) | `content/scenes/mindfulness.scene.mjs`: `closing.limits` set back to exactly the registry text — the value of `claim.limitations` for C11-003-R9-01 copied verbatim, character for character. The earlier plain-language replacement authored in round 1 is fully reverted; no replacement limits text is authored. The stale wording inside the registry limitations is a data-owner issue outside this ticket's scope (see “Blocked: registry limitations wording” below); the registry is read-only and untouched. | Restored exactly: `scene.test.mjs` `closing.limits is the registry limitations field, verbatim` asserting `assert.equal(scene.closing.limits, claim.limitations)`; `e2e.mjs` assertion `eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim")`. Any test asserting `notEqual(scene.closing.limits, claim.limitations)` removed. No-JS test in `scene.test.mjs` also asserts `html.includes(scene.closing.limits)` (the committed `s/mindfulness.html` limits column and embedded scene JSON already carry this verbatim text). |
| `readpanel` click handler on a non-keyboard-focusable `<div>` (`mindfulness.view.mjs:69,278-282` on base) | Listener removed (the allowed alternative branch): the reading panel is now explicitly a passive drop target / reading region with no click handler; every action remains a real `<button>`. Header comment updated. | `e2e.mjs` flow test: panel `tagName === "DIV"` and a real click on it changes neither caption nor history length. |
| Active card snippet rendered twice — in `readpanel` and again in `srcsHost` (`data-cardsrc`) below it | Removed `srcsHost` and the per-card `<p data-cardsrc>` copies entirely; the snippet + citation render only in the reading panel. | `e2e.mjs` flow test: `[data-cardsrc="body"]` count is 0 and the body snippet occurs exactly once in the panel text. |
| Stale `swallowClick` can swallow a later keyboard activation (cross-scene #1) | Post-drag swallow is now bound to the dragged button (`swallowBtn`) and cleared on any keydown, on any `focusin` inside the view, and on any new press (`startDrag`); a cancelled press arms nothing; keyboard Enter/Space sets a bypass (`keyboardArmed`) that `shouldSwallow()` honours before consulting the flag, so keyboard activation never consults it. | New `e2e.mjs` group “drag-then-keyboard”: (a) completed drop-away drag of `body`, then Enter on `feeling` registers (`data-front === "feeling"`); (b) synthetic pointerdown/move/`pointercancel` on `mind`, then Space on `dhamma` registers. Existing drag tests retained unchanged. |
| `closeHead.focus()` jumps focus off the 4th card on completion (cross-scene #2) | Completion no longer moves focus: it is announced through the existing caption + `ctx.announce` live-region path. A new 「看收束」 button (`data-act="to-closing"`, `text.toClosing`) appears in the actions row only when all four cards are turned; activating it focuses the closing heading. If focus would otherwise be lost on completion (active element is body / outside the view), it lands on that 看收束 control — never straight on the heading, never left on body. | `e2e.mjs`: flow, keyboard, and drag completion tests now assert `document.activeElement` is the activated card (`dhamma`) or the `to-closing` control, is not `body`, and is not the closing heading; the last announcement contains 「翻開讀過了」; activating `to-closing` then asserts focus is on `[data-closing-title]`. The two old “focus moved to the closing heading on completion” assertions were replaced by these stricter new-contract assertions (ticket-mandated behaviour change), not deleted. |

## jhana (C11-003-R9-02)

| Finding (audit-06 §5 + cross-scene #1/#2) | Change | Test |
|---|---|---|
| `closing.limits` mentions “圖形覆蓋程度”, while the page uses two shelves — REWORK ROUND 2 (central ruling) | `content/scenes/jhana.scene.mjs`: `closing.limits` set back to exactly the registry text — the value of `claim.limitations` for C11-003-R9-02 copied verbatim, character for character. The earlier plain-language replacement authored in round 1 is fully reverted; no replacement limits text is authored. The stale wording inside the registry limitations is a data-owner issue outside this ticket's scope (see “Blocked: registry limitations wording” below); the registry is read-only and untouched. | Restored exactly: `scene.test.mjs` `closing.limits is the registry limitations field, verbatim` asserting `assert.equal(scene.closing.limits, claim.limitations)`; `e2e.mjs` assertion `eq((await page.locator("[data-limits]").innerText()).trim(), claim.limitations, "limits verbatim")`. Any test asserting `notEqual(scene.closing.limits, claim.limitations)` removed. No-JS test in `scene.test.mjs` also asserts `html.includes(scene.closing.limits)` (the committed `s/jhana.html` limits column and embedded scene JSON already carry this verbatim text). |
| `.jhana-srcs` lists all 8 snippets in one flat grid with no layer headings | Source notes are now two separate groups inside `.jhana-srcs`: `[data-srcsgroup="formula"]` headed 公式層 (`[data-srcshead="formula"]`) containing only the four formula `<p data-cardsrc>`, and `[data-srcsgroup="simile"]` headed 譬喻層 containing only the four simile entries — mirroring the data shelves, layers kept separate. CSS: `.jhana-srcs` is now one column of groups; each `.jhana-srcsgrid` keeps the former two-column layout (one column at ≤560px). | `e2e.mjs` mount test: exactly two headings 公式層/譬喻層 in `.jhana-srcs`, every formula card’s src sits between the two headings in DOM order, every simile card’s src after the 譬喻層 heading, and exactly two `[data-srcsgroup]` containers. Existing per-card snippet/caption assertions retained. |
| Stale `swallowClick` (cross-scene #1) | Same fix as mindfulness: swallow bound to the dragged card button, cleared on keydown / `focusin` / any new press, cancelled press arms nothing, keyboard Enter/Space bypasses via `keyboardArmed`. Shelf-button clicks go through the same `shouldSwallow()` so a shelf activation after a drag is never eaten either. | New `e2e.mjs` group “drag-then-keyboard”: (a) completed drag of `formula-first` to the formula shelf, then Enter on `formula-second` registers and places it; (b) synthetic pointercancel press on `simile-bath`, then Space on `simile-spring` registers and places it (and the cancelled card stays on the table). Existing drag/wrong-shelf tests retained unchanged. |
| `closeHead.focus()` jumps focus on the 8th card (cross-scene #2) | Same fix as mindfulness: no focus move on completion (announced via caption + `ctx.announce`), new 「看收束」 button (`data-act="to-closing"`) shown only when all cards are tried and focusing the closing heading on activation; lost-focus fallback lands on that control only. | `e2e.mjs`: tap/click flow and keyboard completion tests now assert `document.activeElement` is the activated card (`simile-lotus` / `simile-cloth`) or the `to-closing` control, never `body`, never the heading; last announcement contains 「擺過一遍了」; activating `to-closing` asserts focus on `[data-closing-title]`. Old completion-jump assertions replaced by these stricter assertions. |

## Tests kept / changed

- Kept, unweakened: all literal-substring, wrong-witness/wrong-field negative,
  forbidden-term, no-numbers/names, static-caption, contrast-relevant style,
  reducer, comfort, reduced-motion, sound, dispose, hit-target and no-overflow
  tests in `tests/v2/mindfulness/**` and `tests/v2/jhana/**`.
- Replaced only where the ticket mandates the opposite behaviour, each with a
  strictly stronger new-contract assertion: (1) “focus moved to closing heading on
  completion” → focus-stays-on-activated-control-or-看收束， never body, plus
  heading focus only after activating 看收束.
- REWORK ROUND 2 (central ruling): the round-1 plain-language `closing.limits`
  replacement and its tests are reverted. Both scenes' `closing.limits` are again
  the registry `claim.limitations` verbatim, the restored tests
  `closing.limits is the registry limitations field, verbatim`
  (`assert.equal(scene.closing.limits, claim.limitations)`) and the e2e
  `limits verbatim` assertion are back exactly, and every
  `assert.notEqual(scene.closing.limits, claim.limitations)` test is removed.
  The round-1 e2e assertions that the rendered limits contain no stale phrase /
  contain `示意模型` are removed with that replacement (they cannot hold for the
  verbatim registry field); no other existing test or assertion is weakened,
  skipped, or deleted. The forbidden-scan exemption still removes both
  `scene.closing.limits` and `claim.limitations` (now the same string).
- Added: per-scene drag-then-Enter/Space e2e groups (completed drag and
  cancelled press), mindfulness passive-panel/no-duplicate assertions, jhana
  source-group ordering assertions, completion-announcement assertions.

## Blocked: registry limitations wording

- `mindfulness` (C11-003-R9-01): the verbatim registry `claim.limitations` in
  `scripts/data/claims-registry.mjs` still says “虛構自修室只是辨識與留存記錄的示意”,
  although the current page shows four cards on a table, not a study room.
- `jhana` (C11-003-R9-02): the verbatim registry `claim.limitations` still says
  “圖形覆蓋程度不測量禪定”, although the current page uses two shelves
  (公式架／譬喻架), not a coverage graphic.
- Per the REWORK ROUND 2 central ruling, both scene files carry the registry
  limitations verbatim and no replacement limits text is authored here. Aligning
  that stale registry wording is a data-owner issue outside this ticket's scope;
  the registries are read-only for this ticket and were not edited.

## NOT_RUN (this environment has no shell; the gate rebuilds and runs tests)

- `scripts/build-v2.mjs` regeneration of `s/mindfulness.html` and `s/jhana.html`:
  **NOT_RUN here by design** — this environment has no shell, and generated pages
  were not hand-edited; the gate rebuild produces them from the scene/view
  sources above. The committed `s/*.html` files already carry the verbatim
  registry limits (round-2 `closing.limits`) in their no-JS limits columns and
  embedded scene JSON (checked by inspection), so the no-JS scene tests match
  the committed pages even before the gate rebuild.
- Unit tests `tests/v2/mindfulness/*.test.mjs`, `tests/v2/jhana/*.test.mjs`,
  and `tests/v2/run.mjs` (v2-unit): **NOT_RUN in this environment** (no shell
  tool available). No failing test was observed here, so no
  PRE-EXISTING/ENVIRONMENT failure is claimed and no test file under
  `tests/v2/build/**` was touched.
- Browser e2e (`tests/v2/mindfulness/e2e.mjs`, `tests/v2/jhana/e2e.mjs`):
  **NOT_RUN here**; drag/keyboard/focus assertions above are written for the
  gate’s browser run.
- Live 320/390/1440px rendering, computed contrast, screen-reader, real-device,
  audio-playback and human acceptance checks: **NOT_RUN** — not claimed.
