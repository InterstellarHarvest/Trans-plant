# Phase 4C: released

**Pirates, the Bounty Board, Most Wanted and HOSTILE routes are live.** The release is merged, deployed, checked on the live site in Chromium and Firefox, and the owner's copy matches it. What is published is, file for file, what phase 4B tested.

**[Play the game](https://interstellarharvest.github.io/Trans-plant/)** · [Manual](https://interstellarharvest.github.io/Trans-plant/docs/manual/) · [PDF](https://interstellarharvest.github.io/Trans-plant/docs/manual/Trans-plant-Manual.pdf) · [PR #14](https://github.com/InterstellarHarvest/Trans-plant/pull/14)

| | |
|---|---|
| Production before | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` |
| Tested candidate (phase 4B) | `9bb1613c2fc4d9fcccd78f3401b0be1df9c58e82` |
| Merge commit, squashed | `bf122f5da7c5c11fc75611859e465c0d236020bf`, 2027-01-01 15:27 UTC |
| Files of both | the same tree, `71b88e950d24c237856997b4cf7267708ea37952` |
| Deployment | [Pages run 53158700684](https://github.com/InterstellarHarvest/Trans-plant/actions/runs/53158700684), succeeded in about 40 seconds |

Nothing was changed between the approval of phase 4B and the release.

## Before the merge

The candidate was checked again (18 of 18), and no private file is in any of its 26 commits. On GitHub, all 69 changed files matched the approved ones and the trial merge gave the approved tree. Production had not moved. The repository has no automatic checks on pull requests, so there were none to wait for.

## What is published

- All 1,291 files were downloaded from the live site and compared with Git: 1,288 are identical. The other three are absent by design: the deployment file, `.gitignore`, and a shortcut that is published as a real folder. [Result](results/phase4c/published_files.txt)
- 31 addresses of private tools, tests, studies and removed pictures all answer "not found". [List](results/phase4c/private_files_not_published.txt)

## Tests on the live site

| | Chromium | Firefox |
|---|---:|---:|
| Pirates, bounties, lanes, saves, clicks | [206 of 206](results/phase4c/pirates_and_bounties/chromium) | [206 of 206](results/phase4c/pirates_and_bounties/firefox) |
| Weapons: buying, building, burnout, firing | [171 of 171](results/phase4c/weapons) | [171 of 171](results/phase4c/weapons) |
| Combat effects, one ship of each species | 464 of 464 | 464 of 464 |
| Pirate guns, a sample | 518 of 518 | not run |
| 54 old saves from nine earlier builds | [549 of 549](results/phase4c/old_saves) | [549 of 549](results/phase4c/old_saves) |
| Manual: pictures, 31 diagrams, fonts, links, four sizes | [90 of 90](results/phase4c/manual_chromium.txt) | [90 of 90](results/phase4c/manual_firefox.txt) |

To spare the site, each test browser downloaded a published file once and then reused it. A few checks of the game's data read the repository instead, which holds the same files. Pages that were never published (the weapon and effects reference sheets) came from the test computer.

**The eight faults fixed in phase 4B** stay fixed on the live site. That includes the search site that could not be left: Scan, Follow the markers and Continue journey were pressed by mouse and by key. They are 13 of the 206 checks.

**Mars.** 72 arrivals around the deadline: day 186 is on time and day 187 is late. Voyages begun before the release keep their own date.

## Eleven whole voyages

Each was played on the live site with a real mouse from the title screen, took a warrant where one was offered, and was reloaded in the middle of a scene. Every one continued from the same place, and its record was still there after a restart. There were no script errors.

| Trail | Browser | Ended | Day / due | Captains met and warrants | Reloaded and continued | Record kept after restart | Script errors |
|---|---|---|---|---|---|---|---|
| Lunar | Chromium | MOSTLY MADE IT | 99 / 100 | BW-09 destroyed 28g; BW-06 met | yes | yes | 0 |
| Lunar | Firefox | BARELY MADE IT | 105 / 100 | BW-03 captured 32g; BW-12 destroyed | yes | yes | 0 |
| Mars | Chromium | DRY RUN (water) | 104 / 186 | BW-08 met | yes | yes | 0 |
| Mars | Chromium | BARELY MADE IT | 187 / 186 | BW-05 met twice; BW-18 captured 32g; BW-21 destroyed | yes | yes | 0 |
| Mars | Chromium | ADRIFT (fuel) | 152 / 186 | BW-18 captured 32g; BW-32 escaped | yes | yes | 0 |
| Mars | Firefox | DRY RUN (water) | 130 / 186 | BW-03 destroyed 8g; BW-32 met | yes | yes | 0 |
| Mars | Firefox | MOSTLY MADE IT | 182 / 186 | BW-35 destroyed 30g; BW-29 released; BW-10 met | yes | yes | 0 |
| Mars | Firefox | EMPTY LARDER (food) | 166 / 186 | BW-15 destroyed 27g; BW-20 met | yes | yes | 0 |
| Interstellar | Chromium | EMPTY LARDER (food) | 300 / 302 | BW-35 met; BW-09 destroyed 28g; BW-19 destroyed | yes | yes | 0 |
| Interstellar | Chromium | BREACH (hull) | 131 / 302 | BW-24 destroyed 26g; BW-27 defeated | yes | yes | 0 |
| Interstellar | Firefox | BARELY MADE IT | 286 / 302 | BW-04 met twice; BW-07 met; BW-11 captured 40g | yes | yes | 0 |

Five reached their destination, on all three trails. The six losses are ordinary ends of the game: no water, no food, no fuel, or a broken hull. The automatic player is a poor captain: it gives up every minigame, buys simply and never builds a better weapon. These are checks that a voyage can be played, not a measure of difficulty.

## On the live site

| | |
|---|---|
| ![The Bounty Board](phase4c/board.png) | ![A warrant](phase4c/warrant.png) |
| ![Fighting a wanted captain](phase4c/bounty_fight.png) | ![A capture, paid](phase4c/capture_paid.png) |
| ![A HOSTILE lane on the map](phase4c/hostile_map.png) | ![An encounter on the road](phase4c/encounter.png) |
| ![Twin Laser Array](phase4c/weapon_twin.png) | ![Xenoplasma Cannon](phase4c/weapon_xeno.png) |
| ![Arrived, Lunar](phase4c/arrived_lunar.png) | ![Arrived, Mars](phase4c/arrived_mars.png) |
| ![Arrived, Interstellar](phase4c/arrived_interstellar.png) | ![The live manual](phase4c/manual.png) |

## What had to be repeated

No miss was a fault in the game.

- **Combat effects, first try:** one check missed in each browser, because its reference page is not published. With that page served locally, everything passed. [First tries](results/phase4c/first_tries)
- **Old saves, first try:** too slow in one piece on the live site, and the Chromium run stopped. Split by build, all 54 passed.
- **The weapon check** first compared the PDF with an older copy. Repeated against the released one, it passed.
- **The voyage player** needed several corrections before it could finish a voyage. The game did not.
- GitHub could not be reached for a short while before the push. Nothing was lost.

## Known and left as it is

- The game asks Google for its two fonts. Without them it uses plainer ones.
- When a scene has fewer backdrops than the game looks for, the browser notes a missing picture. 44 such addresses were seen. Players see nothing, and it was so before this release.
- Three tests can still miss by chance, on the earlier release too: Firefox gun timing on a computer without a graphics card, the returning pirate's small sample, and a portrait that loads while a save is being compared.
- The game is for desktops. Tablets held upright cut off the left edge.

## Project status

**Finished.** The private test tools, the launcher and all 16,700 simulated voyages are kept with the owner, outside the published game, and were checked there: every checksum holds, and each study's tool recognises a finished block. The integration branch was removed after a full backup of its 26 commits was restored as a test. This review branch stays. No work from this release is open.
