# R11 — reclassification of the 12 UNSURE rows (reviews 01a and 01b)

Basis: review rows from the independent free-engine audits (01a: raft, tracks, elephant; 01b: four-authority, rahula).
Rule: a row becomes NOT_RUN only when the deciding evidence needs a human, a real device or real hearing.
Everything a program can settle is sent to a repair ticket (content/ops/r11/tickets) and re-checked by the gate.

| Row | Scene | Class | Action (ticket) |
|---|---|---|---|
| R-03 | raft | CODE_DEFECT | Stage must say the paddling detail is MN22-only and MA200 differs (t73) |
| R-13 | tracks | CODE_DEFECT | Closing support items print E00-MN27 / E00-MA146 + field (t75) |
| R-24 | elephant | CODE_DEFECT | Closing support line prints E00-UD6.4 / E00-DA30 + field (t74) |
| R-25 | elephant | CODE_DEFECT | Touch results show Pali and Han answers as separate labelled lines (t74) |
| R-33 | elephant | CODE_DEFECT | Remove unused toneFor or prove silence by test (t74) |
| R-11 | four-authority | CODE_DEFECT | Witness card, tray line and closing limits name ID + field (t76) |
| R-32 | rahula | CODE_DEFECT | Heading over three witnesses reworded neutrally (t77) |
| R-20 | four-authority | TESTABLE + NOT_RUN | Code path proven by stubbed-audio e2e (t76); audible quality stays NOT_RUN |
| R-39 | rahula | TESTABLE + NOT_RUN | Same as R-20 (t77); audible quality stays NOT_RUN |
| R-19 | four-authority | BY_DESIGN + TEST | Shell stores preference keys only; static whitelist/no-network test (t78) |
| R-34 | raft/tracks/elephant | BY_DESIGN + TEST | Same shell script; covered by t78 |
| R-38 | rahula | BY_DESIGN + TEST | Same shell script; covered by t78 |

Result: 0 of 12 rows left as purely human NOT_RUN; only the audible part of R-20/R-39 stays NOT_RUN.
