# Maintenance E2: save-fuzz checkpoint coverage on early-ending voyages

One private test file changed. No production file changed.

## 15. Seed 66 diagnosis
- Requirement: at least 3 hub checkpoints per run (a checkpoint is save, restore by page reload or load, save again, compare the save and the hub view). They are drawn at random (15% of steps) from steps where the hub is idle.
- Failing case (Chromium, instrumented run of the pre-change test): all three voyages ended for real: an arrival on day 91, a crop-death failure on day 92 and a mutiny on day 122. No voyage stuck, no save difference, no harness stop.
- The idle hub was available 43 times (15 + 13 + 15). The 15% draw took 2 of them. No valid opportunity was refused or mis-handled; the sampling simply missed them on short voyages.
- Result before: 66 passed, 1 failed ("too few hub checkpoints (2)").
- Limitation found: a seed does not reproduce a voyage exactly. Seed 66 gave 2 to 4 natural checkpoints in Chromium and 2 to 8 in Firefox across runs. Seed 66 therefore is a recorded regression seed, not an exact replay. The cause was not investigated (outside this assignment).

## 16. Correction
- The random voyages, their sampling and all comparisons are unchanged. The hub round trip is now one function used by both them and the make-up path.
- If the floor is short and every voyage has a recorded real ending or failure, the shortfall is supplied by one fixed, seeded lunar voyage moved stop by stop, alternating page reload and load.
- Classification, printed by the test:
  - legitimate early ending: "EARLY ENDINGS", shortfall supplied;
  - insufficient coverage: a voyage stopped without ending, "INSUFFICIENT COVERAGE", fails, no make-up;
  - save mismatch: "save changed" / "hub view changed", fails;
  - harness failure: no voyage ever showed an idle hub ("HARNESS"), or the fixed voyage cannot make its checkpoints, fails.
- Deterministic regression cases for the decision (including seed 66's three endings with 2 of 3) run on every pass.
- SAVE_FUZZ_SUPPLEMENT=1 runs the fixed voyage with its full 3 checkpoints regardless.

## 17. Minimum checkpoint preservation
- The floor is still 3 per run and is checked on the total of real round trips. Nothing was lowered, excluded or retried.
- Early-ending voyages stay in the run with their own comparisons and printed final record (ending, day, checkpoints, idle-hub steps).
- Runs that meet the floor naturally behave as before and do not run the fixed voyage.

## 18. Negative controls (temporary copies only, seed 66, Chromium and Firefox)
| Injected fault | Chromium | Firefox |
|---|---|---|
| Restore loses 1 food | failed, including the fixed voyage | failed (floor met naturally, fixed voyage not needed) |
| Same, fixed voyage forced | failed, including the fixed voyage | failed, including the fixed voyage |
| Hub never reads as idle | failed: HARNESS | failed: HARNESS |
| Fixed voyage cannot advance (forced) | failed: 0 of 3 | failed: 0 of 3 |
| Voyage stuck mid-run | failed: INSUFFICIENT COVERAGE | failed: INSUFFICIENT COVERAGE |
| Step budget of 8 | failed: INSUFFICIENT COVERAGE | failed: INSUFFICIENT COVERAGE |
| Portrait number never saved | failed: portrait case | failed: portrait case |

Invalid control runs, kept under discarded/ and not counted:
- The first batch used one shared temporary copy for both browsers, so faults overwrote each other. This also produced a misleading "no idle hub" in a Firefox save-loss run. Rerun with one copy per browser.
- "Fixed voyage cannot advance" without forcing, and a 20-step budget, did not exercise their fault (they passed). Rerun forced, and with 8 steps.
- A Firefox rerun overlapped the previous Firefox batch. Rerun alone.

## 19. Browser results (all 0 failures)
| Case | Chromium | Firefox |
|---|---|---|
| Seed 66, HTTP (final file) | 76 passed (2 natural + 1 supplied) | 159 passed (floor met naturally) |
| Seed 66, disk, 300 ms portrait delay, fixed voyage forced | 116 passed | 84 passed |
| Seed 66, HTTP, fixed voyage forced | 93 passed | 76 passed |
| Seed 11, HTTP | 139 passed | 153 passed |
| Seed 33, HTTP | 124 passed | 91 passed |
| Seed 44, HTTP | 97 passed | 115 passed |
| Seed 143691387, HTTP | 91 passed | 91 passed |

The last edit changed only the forced case (a forced fixed voyage now always makes 3 checkpoints). Seeds 11, 33, 44, 143691387 and the row "Seed 66, HTTP, fixed voyage forced" ran before it (there Chromium's fixed voyage made 3 checkpoints, Firefox's made 1). The other seed 66 rows and all counted negative controls ran on the final file.

## 20. Save-integrity and portrait checks
- Save comparison and hub-view comparison are unchanged and catch an injected one-unit loss in both the random and the fixed voyages.
- The approved portrait-race correction is untouched; its fixed held-portrait case runs first and fails when the portrait number is not saved, in both browsers.

## Limitations
- Seeds do not replay exactly (above).
- The fixed voyage moves the ship by setting state, so it tests save and restore at idle hubs, not travel.
- No Safari. Only the save-fuzz test was run, as assigned.
