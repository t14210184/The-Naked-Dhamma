# R11 published scenes review 01 — triage (rulings)

- Reviews: r11-published-scenes-review-01a.md (raft / tracks / elephant), r11-published-scenes-review-01b.md (four-authority / rahula); base a1641c0.
- Totals: 57 PASS, 5 FAIL, 12 UNSURE. Human, real-device, screen-reader and audio-playback checks stay NOT_RUN.

| finding | ruling | action |
|---|---|---|
| 01a R-20 tracks step sound has no caption | ACCEPTED (defect) | Fixed in this commit: `stepSound` caption ("現代改編／示意：（踩過落葉的腳步聲）") is shown whenever the step tone plays. |
| 01a R-02 raft / R-23 elephant: interactive quotes name witness, not claim ID + field | ACCEPTED (gap, not a misquote) | Literalness PASSes; static pages already name claim + field. Open item: add claim ID + field labels to interactive quote captions (next ticket). |
| 01a R-31 elephant dwell timer dispatches LOOK | REJECTED as a defect | The 250 ms timer fires only during a live user drag over a part (debounce of input). It adds no time pressure and changes nothing without input. The same LOOK is reachable by a tap or keyboard press. The comfort and still paths need no drag. Documented here. |
| 01b R-26 rahula T1442 title shows 卷25 (registry 卷24) | REJECTED as a defect | A deliberate X-1 Taishō correction (Opus ruling, content/reviews/x1-ma14-water-vessel.md). The registry title stays visible on the page, and scripts/data is not edited. |
| UNSURE rows (12) | NOT_RUN | Audio, screen-reader and device behaviour need real hearing or devices. They are never marked passed. |

Also in this commit (not from the review): WebKit did not restart CSS idle animations inside `.p` groups that were display:none. The elephant view now restarts the idle motion when the screen lifts or a part is shown (unless reduced motion or comfort is on). The tests are unchanged.

Superseding note (2026-12-09, holder audit ruling): an intermediate change had put the registry 卷24 back on the rahula T1442 title to satisfy a test. That reversion is withdrawn. Batch 11 shows 「《根本說一切有部毘奈耶》卷25（登錄書目作卷24，依X-1勘誤）」 on every displayed title, keeps the registry title visible in the sources card, and leaves scripts/data unchanged. The builder now refuses any witness title that differs from the registry without declaring 「登錄書目作」. The R-26 row above is kept as history.
