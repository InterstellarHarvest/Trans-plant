# Maintenance C: test reliability

Only the private test harness changed (three test files). No production game code changed for C.

## C1. Pirate gun frame timing

**Original check.** In real time, for seven sample ships and two enemy turns each: at least 5 drawn frames, muzzles on the guns, at least 3 ship frames, volley span, hit time, typical frame no more than 1.3x idle + 8 ms with 95% within 40 ms, and 12 frames a second for the ship.

**Failure seen.** In earlier release runs, headless Firefox drew 2 to 4 frames of a volley: "2 ship frames", "plays for its 680 ms and stops (219 ms)", "typical frame 128 ms, 70 ms idle", "9.0 fps before, 6.8 through". The same happened on the released build.

**Root cause.** Headless browsers draw the combat screen in software. Measured with nothing firing:

| Configuration | median / p95 frame |
|---|---|
| Firefox headless | 72 / 135 ms |
| Firefox headless with GPU preferences | 72 / 143 ms |
| Firefox headed | 17 / 18 ms |
| Chromium headless, quiet machine | 19 / 20 ms |
| Chromium headless, busy machine | 37 to 59 ms |

So a frame-counting check measured the machine, not the game. The old gate also allowed a 50 ms idle page while requiring volley frames within 40 ms, which such a page cannot meet.

**Correction.**
- What a volley does (frames drawn, muzzles, frames in step, ship frames, span, hit time, 12 fps cadence) is checked on a held page clock: 16 ms steps, every frame delivered. The real engine and real canvas drawing run. The all-event checks (16 events), the laser-aim check and the reduced-motion check count frames, so they use the held clock too.
- What a volley costs is still checked in real time, now in a headed browser (a muted window opens). No threshold was raised.
- A real-time sample counts only if the idle page keeps p95 within 34 ms (two display refreshes). Otherwise the check is reported "NOT MEASURED", never passed, and the run exits 3.

**Coverage kept.** All 35 ships (data, art, frame-exact drawing at all 60 frames), gun origins and moving positions, species beams, patterns and sequencing, volley duration, cleanup, ship animation during fire, smoothness and pace. Production animation timing untouched.

## C2. Returning pirate

**Original check.** "The returning pirate fires after the mercy" in at least one of the random runs that happened to earn the mercy.

**Failure seen.** 0 of 12 in one release run. In a run during this work it was 0 of 16, which the old check would have failed.

**Root cause.** Unseeded sample too small for a rare draw.

**Correction.** The random walk stays as a printed report, and "never without the mercy" stays a check. The gate is now deterministic, for all three trails:
- Eligible at all six stop types with the mercy; never without it, at a station or fork, or twice.
- The game's own draw returns the returning pirate with seeded randomness (lunar seed 39, mars 23, interstellar 23, identical in every run and both browsers). Without the mercy, and after it has happened, 3000 seeds never return it.
- A meeting without a medic cannot take the mercy: no memory, no return.
- New: save and reload between the mercy and the return keeps the flag and the remembered captain.
- Existing full-scene checks (same face, same ship, dialogue choices, outcomes, later reload) unchanged.

Encounter selection and return odds are unchanged.

## C3. Save-fuzz portrait race

**Original check.** Mid-event, read the save from disk, then in a second step snapshot the live run; they must match.

**Failure.** A portrait finished loading between the two steps: `portraitVariant: undefined -> N`. Replaying seed 66 with the original test fails this way every time (5 of 5 runs, `-> 5`). A hand-held portrait request reproduces it on demand (disk `[null]`, live `[3]`; read in one step `[3]`, `[3]`).

**Root cause.** Test race. The game writes the number to the live run and the save in the same step, so no real reload can see them differ.

**Correction.**
- Disk and live snapshots are read in one step.
- Hub readings wait until no portrait request is outstanding (an explicit counter, not a sleep).
- No saved field was removed from any comparison.
- Added: a fixed case holding the portrait while both readings are taken; a check that saved faces are unchanged after every mid-event reload; `SAVE_FUZZ_PORTRAIT_DELAY` to force slow portraits.

No save-integrity defect found.

## Results

Before: the old logs and the seed-66 replay above.

After:

| Check | Chromium | Firefox |
|---|---|---|
| Returning-pirate focused section, 10 repeats | 10/10, 11 checks | 10/10, 11 checks |
| Portrait fixed case, 10 repeats | 10/10, 9 checks | 10/10, 9 checks |
| Save fuzz, seeds 11, 33, 44, 66, 143691387, portraits delayed 300 ms | 4 pass; seed 66 one coverage-floor miss (below) | 5/5 pass |
| Returning-pirate full battery, HTTP and disk | 90/0, 90/0 | 90/0, 90/0 |
| Save fuzz from disk (random seed) | 141/0 | 120/0 |
| Gun battery, final version, HTTP | 1225/0, 0 not measured | 1225/0, 0 not measured |
| Gun battery, final version, from disk | 341/0 | 341/0 |

## Negative controls (temporary copies, since discarded)

| Injected fault | Caught by |
|---|---|
| Portrait number not written to the save | fixed case and mid-event comparison |
| Portrait number changed on load | fixed case, faces-after-reload check |
| Flag gate ignored for the returning pirate | eligibility and seeded-draw checks |
| Returning pirate never drawable | eligibility and seeded-draw checks |
| Mercy not remembered | memory, reload, same-face and same-ship checks (5) |
| Muzzle stuck on frame 0 | frame-exact drawing; held clock: 0 of 58 frames show a muzzle |
| Volley four times too fast | frame-exact drawing; held clock: span 208 ms instead of 935 |
| Ship animation frozen during fire | held clock: 8 of 58 frames in step; 5.6 fps instead of 12 |
| Extra work in every volley frame | real time: p95 up to 210 ms; ship 12.0 to 8.0 fps |

## First passes and reruns
1. First new gun run (Chromium, machine busy with other QA): 9 real-time failures, 9 not measured.
2. Next full Chromium run: 2 failures, 18 not measured. One cause was in the new test itself (the held-clock page kept drawing during the real-time sample); fixed by running real time first and alone.
3. Chromium real time then moved to a headed browser: three consecutive 1171/0 (volley sections) at load up to 11.
4. The first extra-work fault hung the held-clock section (it waited on a frozen clock). My run was stopped and the fault rewritten.
5. The first version of the portrait fixed case used a pirate, whose face is pinned and records no number; changed to a trader.

## Remaining limitations
- Real-time gun checks now open a browser window. With no display, or `HEADLESS_PERF=1`, expect NOT MEASURED and exit 3.
- Save fuzz has a floor of 3 hub checkpoints per run. Seed 66 (and any seed whose voyages end early) reaches 2 and fails that floor in both the old and new test. It is coverage, not a save problem; not changed.
- Bounty notices are drawn when first viewed and written at the next save. Reloading before then draws them again identically (60 of 60 voyages). A mid-event reading can show this as a difference; it did once in a pre-release log and not in any run here.
