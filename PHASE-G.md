# Trans-Plant Phase G: release, live verification and closeout

**Merged, deployed and verified live on 2027-01-01 (evening, US Eastern). No release blocker. Every live check passed at the first try in both browsers.**

Play: https://interstellarharvest.github.io/Trans-plant/ · Manual: https://interstellarharvest.github.io/Trans-plant/docs/manual/
Earlier phases: [A-D](MAINTENANCE.md), [E](PHASE-E.md), [F](PHASE-F.md), [F.2](PHASE-F2.md), [F.3](PHASE-F3.md).

## Identity

| | Commit | Tree |
|---|---|---|
| Production before | `bf122f5da7c5c11fc75611859e465c0d236020bf` | `71b88e950d24c237856997b4cf7267708ea37952` |
| Approved candidate | `883411b098a50584d6c482d01bb3ef7679968cc3` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |
| **Production now** | `198adc1931d7f746eefcd567786795da72a30df4` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |

The tree in production is the approved tree.

- Pull request: [#15](https://github.com/InterstellarHarvest/Trans-plant/pull/15), squash-merged 2027-01-02 01:29:25 UTC. [78 files](results/phase-g/changed-files.txt): 13 added, 10 changed, 55 removed.
- Deployment: [Deploy to GitHub Pages, run 53229660667](https://github.com/InterstellarHarvest/Trans-plant/actions/runs/53229660667), 01:29:27 to 01:30:05 UTC, success, first attempt, no warnings.

| Document | Pages | SHA-256 of the live file |
|---|---|---|
| [Captain's Handbook](https://interstellarharvest.github.io/Trans-plant/docs/manual/Trans-plant-Handbook.pdf) | 17 | `094444674fb1ffeff3b9f9d1c119ed861eb81c285088b6faf7486c4e4206ab86` |
| [Complete manual](https://interstellarharvest.github.io/Trans-plant/docs/manual/Trans-plant-Manual.pdf) | 52 | `9dfceafc67f5e93ef9a098526c31e06466ca094f039750889be3e9fdf4a2db91` |

## What is on the site
[Compared with the approved commit](results/phase-g/live/deployed-files.txt): all 23 added or changed files and all 103 other scripts, styles and data files are identical. The 55 removed pictures answer "not found", and so do 24 addresses of private material. The portrait list made during deployment names exactly the 320 sheets of 64 faces.

## Live checks
All of these used the real site, in fresh browser profiles, silent, one stream per browser.

| Check | Chromium | Firefox |
|---|---|---|
| Documentation: contents, nine emergency shortcuts, 37 old addresses, pictures, README links, both PDFs | [493](results/phase-g/live/docs_release-chromium.txt) | [493](results/phase-g/live/docs_release-firefox.txt) |
| Reading Behind the Curtain at four widths | [208](results/phase-g/live/curtain_release-chromium.txt) | [208](results/phase-g/live/curtain_release-firefox.txt) |
| All 29 enlarged diagrams, keyboard, Escape, focus | [1,943](results/phase-g/live/enlarge_release-chromium.txt) | [1,943](results/phase-g/live/enlarge_release-firefox.txt) |
| No outside service needed, game and manual | [18](results/phase-g/live/offline_4b-chromium.txt) | [18](results/phase-g/live/offline_4b-firefox.txt) |
| Supplies: refills, exact amounts, shortages, forecasts, saves | [79](results/phase-g/live/test_supply_refill-chromium.txt) | [79](results/phase-g/live/test_supply_refill-firefox.txt) |
| Mining, combat, a warrant, saves of three earlier releases | [89](results/phase-g/live/play-chromium.txt) | [89](results/phase-g/live/play-firefox.txt) |
| 39 screens: right screen showing, no error, no missing file, no outside request | [39](results/phase-g/live/screens-chromium.txt) | [39](results/phase-g/live/screens-firefox.txt) |
| All 35 captain names at five sizes | [fit](results/phase-g/live/captain-names-chromium.txt) | [fit](results/phase-g/live/captain-names-firefox.txt) |
| A whole voyage by real mouse, title to ending | [arrived](results/phase-g/live/voyage-chromium.txt) | [arrived](results/phase-g/live/voyage-firefox.txt) |

The voyages (Lunar trail, 131 and 142 clicks) took in setup, travel, stations, buying and using supplies, encounters, mishaps, a warrant, a fight, saving and continuing in the same place, the ending, and records that were still there after a reload. No error and no missing file.

**Saves.** Mars voyages from two earlier releases keep day 184; new ones are due on day 186. Guns, warrants and pirate records survive. A dry spell under way is kept; an old count with supplies aboard is not.

**Local help used.** Older saves were made with three earlier releases, or read from stored files, on the test computer, then opened on the real site. Positions for some screens and fights were set up by a script; the clicks that followed were real. The manual is not linked from inside the game, before or now: it is reached from the README.

## Pictures
Live screens in [Chromium](results/phase-g/screenshots/live-screens-chromium.jpg) and [Firefox](results/phase-g/screenshots/live-screens-firefox.jpg) · combat in [Chromium](results/phase-g/screenshots/combat-twin-lasers-chromium.jpg) and [Firefox](results/phase-g/screenshots/combat-twin-lasers-firefox.jpg) · Most Wanted in [Chromium](results/phase-g/screenshots/most-wanted-chromium.jpg) and [Firefox](results/phase-g/screenshots/most-wanted-firefox.jpg) · manual contents in [Chromium](results/phase-g/screenshots/manual-contents-chromium.jpg) and [Firefox](results/phase-g/screenshots/manual-contents-firefox.jpg) · page 35 in [Chromium](results/phase-g/screenshots/manual-page-35-chromium.jpg) and [Firefox](results/phase-g/screenshots/manual-page-35-firefox.jpg)

## After the release
- The approved private test and manual tools are installed in the main project and work from there. Both PDFs were rebuilt from the installed sources in a temporary folder: every page looks and reads the same as the released one.
- The full branch history is archived and was restored as a test: same final commit and tree. All 16,700 study voyages are intact; no simulation was run.
- The maintenance branch and its working copy are removed. This evidence branch and every other branch stay.

## Accepted limitations
- Supplies are kept to hundredths, so days passed one at a time can add up a little differently from one long stretch. Recorded for later engineering.
- No PDF/UA certification and no separate listening test with a screen reader. Apple's PDF viewer does not copy tables well.
- Some Interstellar maps lack particular mystery stops. Portrait tablets have the layout limits accepted earlier.
- A few tests are sensitive to a busy computer or to random samples.

The complete regression suites were not run for this release; the targeted results of Phases F, F.2 and F.3 were reused where no file had changed.
