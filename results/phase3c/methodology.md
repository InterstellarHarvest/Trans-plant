# Phase 3C: method

[Report](../../PHASE3C.md) · [tables](tables.md) · [integrity checks](integrity.txt) · [seeds](../phase3/seeds.csv)

## What was flown

| | |
|---|---|
| Build | `0f6bc41a6049658e91f53d34f334d678a842c50e`, copied once and not touched during the run |
| Seeds | Phase 3B's own: base 20270101, voyages 0 to 499 of each trail ([list](../phase3/seeds.csv)) |
| Players | Phase 3B's own four, unchanged (phase3b-2), 125 of each in every cell |
| Run | 2026-12-31, 19:18:04 to 20:22:59, 8 workers, 10.0 worker-seconds a voyage, in blocks of 20 that can be resumed |
| Historical columns | Phase 3B's records for A, B, C and D, read only. None was flown again for the study. |

| Cell | Made from | Lunar | Mars | Interstellar |
|---|---|---|---|---|
| D1 | The build as it is | 500 | 500 | 500 |
| B1 | The build, board switched off by the harness as in phase 3B | | | 500 |
| D2 | The build, with 2 days a stop set in the page | | | 500 |
| D3 | A copy of the build with the departure test taken out of one function | | | 500 |

The switches live in the harness and the copies. The game ships with none of them.

## Checks

- **Before the run.** 64 phase 3B voyages (24 of D, 24 of B, 16 of A) flown again with both corrections switched off came out the same field by field. A first pass gave 54 of 56: one fight rolled differently because ship data had finished loading at another moment, and one voyage differed only in its count of button presses. The notes were then silenced during fights and the whole set repeated.
- **During the run.** Every voyage records the estimate it was shown and whether a board opened at the start. Each cell shows exactly what it should.
- **After the run.** Six cells of 500, 125 of each player, no duplicate, no missing seed, no error, no retry. Starting map, captain, AI, ship, crew, crop, gold and health equal phase 3B's in all 1,500 sets. Gold balances to the coin and time to the day.
- **Voyages that must be identical are.** See the last lines of the [integrity file](integrity.txt).
- **Replay.** 24 finished voyages, four from each cell, flown again: 23 identical in every field, one the same voyage with a different count of presses. Replays are not counted.
- Phase 3B's 300 raw files still match their checksums.

## How the numbers are made

- **Differences** are taken voyage by voyage on the same seed, then averaged, with a 95% normal interval. Shares on their own carry a 95% Wilson interval.
- **Each correction's own effect** is the mean of its two matched comparisons: D2 − D and D1 − D3 for the board, D3 − D and D1 − D2 for the estimate.
- **Estimate error** is the days the voyage still took, less the days it would have shown at that stop, with either figure. Only voyages that arrived can be measured, so it leaves out the ones that were lost.
- **"Led to by a fight"** means a hull loss within three stops of a fight, or after a fight that left 25 hull or less. A mutiny counts when the ship had lost hull in any fight. Both are associations, not proof.
- **The mystery check** uses the weapon study's 1,000 Interstellar voyages on the same live build, read only. Two of phase 3B's four players share that study's habits closely; the split by habit is in the tables.
- **The deadline and wreck options** recount recorded arrivals with the same choices. They are upper bounds.

## Limits

- Nobody knows how real players divide among the four simulated ones, and every total depends on it.
- The simulated players never change speed, aim and dodge at one skill, and **never open the Repair Kit every ship starts with.** That overstates hull losses in every column alike.
- 125 voyages a player: a difference under about 10 points is weak evidence. Rare things (a gun that fails, mutiny by player) are counts, not rates.
- This is 500 voyages a cell. It settles the decisions in the report, not differences of 2 or 3 points.
- Many comparisons are shown. One in twenty would pass its 95% interval by luck alone.
- The days-by-cause and morale notes exist only for the new voyages, so the finer survival tables have no column for phase 3B.
- Raw voyages, seeds and tools are kept locally and can be resumed. They are not published.
