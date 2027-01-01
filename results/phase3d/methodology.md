# Phase 3D: method

[Report](../../PHASE3D.md) · [tables](tables.md) · [every outcome](tables_all_outcomes.md) · [integrity checks](integrity.txt) · [seeds](../phase3/seeds.csv)

## What was flown

| | |
|---|---|
| Build (D4) | `4347b01fc89ac2dfe95ed45204188f8529551eec`, copied once and not touched during the run |
| Voyages | Exactly 500, Mars only, 125 of each simulated player |
| Seeds | The same 500 as phases 3B and 3C: base 20270101, Mars voyages 0 to 499 ([list](../phase3/seeds.csv)) |
| Players | The same four, unchanged (phase3b-2) |
| Run | 2026-12-31, 21:08:07 to 21:17:26, 8 workers, 8.1 worker-seconds a voyage |
| Compared with | The recorded voyages of A (live), D (phase 3B) and D1 (phase 3C). None was flown again for the study. |

## Checks

- **Before the run, not counted.** 32 of phase 3C's voyages flown on the new build with the date put back to day 184 came out the same in every field. So the date is the only difference between D1 and D4.
- **After the run.** 500 valid voyages, no duplicate, no missing seed, no error, no retry. Map, captain, AI, ship, crew, crop, gold and health at the start equal the other columns' in all 500 sets. Gold balances to the coin and time to the day. Every D4 voyage was due on day 186.
- **Replay, not counted.** 24 finished voyages flown again: 24 the same in every field.
- The raw files of phases 3B and 3C still match their checksums.

## How the numbers are made

- **Differences** are taken voyage by voyage on the same seed, then averaged, with a 95% normal interval. Shares on their own carry a 95% Wilson interval.
- **Late** means arriving after the deadline day. It is given as a share of all voyages and of arrivals, because lost voyages cannot be late.
- **The projection** is phase 3C's: its recorded Mars voyages, counted as if the date had been two days later and every choice the same.
- **The first difference** between a voyage in D1 and in D4 is the first point where their records part: a warrant, work at a stop, a scene, an answer. What follows from it, including different dice, belongs to the voyage and not to that one choice.
- **Before or after the last station** uses the day the ship docked there.

## Limits

- Nobody knows how real players divide among the four simulated ones, and every total depends on it.
- The simulated players never change speed and **never open the Repair Kit every ship starts with.** That overstates hull losses in every column alike. It was left as it is, as decided, and is noted as a future improvement to the simulator.
- 125 voyages a player: a difference under about 10 points is weak evidence.
- Once a voyage makes a different choice, its later dice differ too. Single voyages can swing by weeks either way, so the examples show what can happen, not what the date causes on average.
- Many comparisons are shown. One in twenty would pass its 95% interval by luck alone.
- Raw voyages and tools are kept locally and are not published.
