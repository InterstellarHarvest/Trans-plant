# Phase 4B: final corrections, regression and release readiness

**The candidate is ready for release integration.** Both presentation corrections are in, the four known test misses are resolved, and the complete suites ran in Chromium and Firefox. The wider testing found eight faults in the new work, one of which would have blocked a release. All eight are fixed.

The full suites were **not** clean on the first pass. Four tests missed on the final build. None is a fault in the game: one was a gap in a test tool, one a small random sample, and two concern timing. Each is listed below with its repeats.

| | |
|---|---|
| Production, unchanged | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` |
| Phase 4A, where this began | `771c4ffc66999751a027c08ff528bbe28332743f` |
| **Final candidate** | `9bb1613c2fc4d9fcccd78f3401b0be1df9c58e82`, tree `71b88e950d24c237856997b4cf7267708ea37952` (local branch, not pushed) |

No price, odd, reward, day count, deadline or difficulty changed.

## The two corrections

**The fork card.** At the fork it is too late to scan, so the card no longer asks for one.

| Before | After |
|---|---|
| ![Before](phase4b/corrections/map-uncharted_before.png) | ![After](phase4b/corrections/map-uncharted_after.png) |

The preferred sentence was about 50 pixels too long for the card, so it reads "A clean scan one stop earlier could have shown it."

**The Bounties header.** A very long station name now ends in "…" and stays on one line. Hovering over it, or reaching it with Tab, shows the whole name. The title, the trail and the gold are never cut.

| Before | After |
|---|---|
| ![Before](phase4b/corrections/header-longest-station_before.png) | ![After](phase4b/corrections/header-longest-station_after.png) |

[The name on hover](phase4b/corrections/header-longest-station-hover_after.png) · [a long Mars name, unchanged](phase4b/corrections/header-long-mars_after.png) · [an ordinary one, unchanged](phase4b/corrections/header-ordinary_after.png)

**Documents.** One manual picture, its description and the PDF were renewed. The PDF still has 102 pages and differs on page 27 only. [Manual in your browser](https://raw.githack.com/InterstellarHarvest/Trans-plant/review/pirates-bounty-20261231/phase4b/manual/index.html) · [PDF](phase4b/manual/Trans-plant-Manual.pdf)

## Eight faults found and fixed

All eight came in with the pirate and bounty work. Each has a test that fails on the old build and passes on the new one. [The change](results/phase4b/game_changes_since_phase_4a.diff) · [the tests failing on the old build](results/phase4b/controls/fixes_on_the_old_build.txt)

1. **A dead end at a search site.** "Follow the markers" did nothing when clicked, so a voyage could not go on. This would have blocked a release. Earlier tests called the game directly and never pressed the button; now every pirate and bounty row is pressed for real.
2. **The chef's cookies and a warrant.** A wanted captain could be waved off by the cookies, and the fight that was promised a fee never started.
3. **Reloading during an event's minigame** lost the pirate waiting after it.
4. **A dead crop during a pirate scene,** then "Keep flying", lost what the scene had held up, including a pursuit already paid for.
5. **A talk with a pirate** could carry over the setback of the job before it.
6. **A pursuit from the berth** could drop a pirate waiting outside the station.
7. **The day lost to haggling** was not charged when a pursuit was launched from the hub's market.
8. **New notices** reached the save one step late. Harmless: a reload posted the same ones.

| Stuck at the search site | After one click now |
|---|---|
| ![Stuck](phase4b/fixes/search-2-before.png) | ![On its way](phase4b/fixes/search-2-after.png) |

## Full test suites

Every suite ran complete on the final candidate `9bb1613`. Seven ran at a time; the three frame-timing suites ran alone.

| | Chromium | Firefox |
|---|---:|---:|
| Test jobs, first pass | 181 of 183 | 182 of 183 |
| Checks passed in them | 53,567 (1 missed, and one tool stopped) | 53,579 (1 missed) |
| Frame-timing suites, alone | 3,249 of 3,249 | 3,246 of 3,249 |
| Of these: pirates and bounties | 206 of 206 | 206 of 206 |
| Player weapons | 1,559, no misses | 1,559, no misses |
| Combat effects, all 35 ships | 5,304, no misses | 5,304, no misses |
| Time | 42 + 19 min | 41 + 20 min |

Full lists: Chromium [main](results/phase4b/suites/chromium_final_9bb1613.txt) and [timing](results/phase4b/suites/chromium_frame_timing_9bb1613.txt), Firefox [main](results/phase4b/suites/firefox_final_9bb1613.txt) and [timing](results/phase4b/suites/firefox_frame_timing_9bb1613.txt).

**Every miss on the final candidate** ([as printed](results/phase4b/suites/final_failures.txt))

| First pass | Repeated alone | What it is |
|---|---|---|
| Chromium, random play from a server: stopped | 18 voyages, no problems | Test tool: it did not know the "open file expires" question. Repaired |
| Chromium, `parity_scenesA`: the returning pirate came back 0 times in 12 | Candidate 2 of 3 runs clean, 7 returns in 39. Live 3 of 3, 7 in 43 | Small random sample. The same rate on both builds. [Repeats](results/phase4b/suites/returning_pirate_comparison.txt) |
| Firefox, `parity_combat`: the ship's recoil was not seen | Candidate 94 of 94, live 94 of 94 | Timing, with seven tests running at once |
| Firefox, `pirate_guns`: 3 checks on one ship's first volley | Four complete runs each. Candidate missed 3, 2, 5, 0; live 2, 3, 1, 0 | Timing. Firefox without a graphics card draws as few as 4 frames of a volley, and the checks need more. The live build fails the same three checks. [Comparison](results/phase4b/suites/firefox_gun_timing_comparison.txt) |

**Earlier passes.** The same suites ran on `434490b`, before the last fix: Chromium 181 of 183 jobs, Firefox 181 of 183. They found the save delay (fault 8), two outdated expectations and one timing miss. A run on `92c8bbd` was stopped early to fix faults. [Every early miss](results/phase4b/suites/first_pass_failures.txt) · [the save test on three builds](results/phase4b/suites/save_comparison.txt) · [other repeats](results/phase4b/suites/other_repeats.txt)

**The four known misses** are explained and corrected, and so are eight more outdated expectations the full runs found. [What changed in each test, and the proof it still catches faults](results/phase4b/test_corrections.md)

## Pirate and bounty tests, four ways

| | Chromium | Firefox |
|---|---:|---:|
| From a server | [206 of 206](results/phase4b/focused/chromium_from_a_server.txt) | [206 of 206](results/phase4b/focused/firefox_from_a_server.txt) |
| Opened from disk | [206 of 206](results/phase4b/focused/chromium_from_disk.txt) | [206 of 206](results/phase4b/focused/firefox_from_disk.txt) |

The first Firefox run from disk gave 202 and one crash, caused by how the test closed its windows. The test was repaired and the whole set repeated.

Eight areas: encounters on the road, lanes, captains and their memory, the Board, payment and records, the last pirate, weapons and fights, old saves.

## Window sizes and keyboard

2,724 of 2,724. Six desktop sizes (1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 960×640) in both browsers, by real clicks. [Results](results/phase4b/window_sizes.txt)

## Offline

68 of 68: both browsers, from a server and from disk, with the outside world blocked. The game, the manual, its 31 diagrams and its fonts all work. [Results](results/phase4b/offline.txt)

**One limitation, left as decided:** the game still asks Google for its two fonts. Without them it uses plainer ones, and a few long names on Most Wanted lose their last letters. [Picture](phase4b/offline/chromium-disk-Most-Wanted.png)

## Speed, against the live build

| Chromium | Live | Candidate |
|---|---:|---:|
| Start | 249 ms | 256 ms |
| Downloaded at start | 12.8 MB | 13.1 MB |
| Map opens | 38 ms | 38 ms |
| Frames a second in a fight | 60.2 | 60.2 |
| The same, while firing | 57.8 | 57.5 |
| Bounty Board opens | | 38 ms |

After 60 openings of every screen and 25 encounters nothing builds up: the same growth as the live build. Firefox shows the same parity. Its frame rate here is low on **both** builds, because the test machine gives it no graphics card. [All figures](results/phase4b/performance)

## What would ship

69 files differ from production: 29 added, 38 changed, 2 removed (two README pictures that were replaced). Phase 4B touched 10. No private tool, study, launcher or personal path is among the 1,291 files. [Since production](results/phase4b/files_since_production.txt) · [since phase 4A](results/phase4b/files_since_phase_4a.txt) · [what is in the game](results/phase4b/inventory.md) · [integrity checks](results/phase4b/integrity.txt)

## Known and left as it is

- **Google fonts:** above.
- **The save test and portraits.** Now and then a portrait loads between the test's two readings and the test reports a difference. Seen in 2 of 48 random voyages on the live build and 2 of 24 on the candidate, too few to tell apart. The game saves the portrait a moment later.
- **Firefox gun timing and the returning pirate's sample:** the tests can still miss by chance, on the live build too.
- **Combat effect test:** moving wreck pieces are allowed one pixel, as before.
- **Tablets held upright** cut off the left edge. The game is for desktops; the live build does the same.

## Phase 4C

**Recommended: go ahead with phase 4C** from `9bb1613`. There is no open fault from this work and no decision is needed first. After merging, repeat the short pirate set and one voyage per trail on the live site: only the real site can show its own delivery problems.

Not done: no push of the game branch, no pull request, no merge, no release. Every study, tool and earlier report is where it was.
