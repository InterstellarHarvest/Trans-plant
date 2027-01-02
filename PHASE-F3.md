# Trans-Plant Phase F.3: final corrective maintenance and targeted verification

Local candidate. Not pushed, not merged, not deployed. This branch holds review evidence only. Earlier phases: [A-D](MAINTENANCE.md), [E](PHASE-E.md), [F](PHASE-F.md), [F.2](PHASE-F2.md).

**Result: any refill of food, water or oxygen now ends that supply's count of days without it, an exact supply lasts its exact days, and page 35 says so. All targeted checks pass in Chromium and Firefox.**

## Look here first
- [Supply findings](results/phase-f3/supply/FINDINGS.md) and [the 45 cases: previous, corrected, expected](results/phase-f3/supply/supply-cases.md)
- Page 35 before and after: [PDF](phase-f3/comparisons/page-35-before-and-after.jpg), [web page](phase-f3/comparisons/web-page-35-before-and-after.jpg), [phone width](phase-f3/comparisons/web-page-35-small-screen-before-and-after.jpg)
- [Complete manual PDF, 52 pages](phase-f3/manual/Trans-plant-Manual.pdf) and [Handbook PDF, 17 pages](phase-f3/manual/Trans-plant-Handbook.pdf) (the accepted file, unchanged)
- [Web manual](phase-f3/manual/index.html): GitHub shows only the source; download the folder and open the page, it works offline
- [First-pass failures and reruns](results/phase-f3/tests/FIRST-PASS.md)

## Identity

| | Commit | Tree |
|---|---|---|
| Production | `bf122f5da7c5c11fc75611859e465c0d236020bf` | `71b88e950d24c237856997b4cf7267708ea37952` |
| Phase F.2, start of this phase | `9da079b83b8d0daac30f1c260c9bbb91fe171887` | `82340f9578258289a385015a0486aaac22d97af2` |
| Candidate now | `883411b098a50584d6c482d01bb3ef7679968cc3` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |

| New commit | Purpose | Files |
|---|---|---|
| `8a80a27` | Any refill ends the count; exact days | `index.html`, `engine/js/pirates.js`, `engine/js/screens/inventory.js`, `engine/js/screens/orders.js` |
| `883411b` | Page 35 | `docs/manual/index.html`, `docs/manual/Trans-plant-Manual.pdf` |

Everything else is byte for byte the Phase F.2 candidate. [The game changes](results/phase-f3/supply/game-changes.diff).

| File | Bytes | SHA-256 |
|---|---|---|
| Trans-plant-Handbook.pdf (unchanged) | 3,315,582 | `094444674fb1ffeff3b9f9d1c119ed861eb81c285088b6faf7486c4e4206ab86` |
| Trans-plant-Manual.pdf | 3,883,940 | `9dfceafc67f5e93ef9a098526c31e06466ca094f039750889be3e9fdf4a2db91` |

Page 35 said: "The counter resets once a stretch of days ends with some of the supply left."
It now says: "Refilling food, water or oxygen resets that supply’s count of days without it."

## Checks on the final files

| Check | Chromium | Firefox |
|---|---|---|
| New supply test, over HTTP / from disk | 79 / 79 | 79 / 79 |
| The same test on the previous build: checks that fail there, as they must | 30 | 30 |
| 45 supply cases following the ruling | 45 | 45 |
| [20 targeted game tests](results/phase-f3/tests/game-tests.md) | all clean | all clean, two after a rerun alone |
| [Title menu and overlay](results/phase-f3/tests/title-screen.md) | 80 of 80 / 137 of 137 | 80 of 80 / 137 of 137 |
| Documentation release, HTTP / disk | 493 / 493 | 493 / 493 |
| Reading Behind the Curtain at 1366, 1024, 390, 320 px, HTTP / disk | 208 / 200, HTTP after a rerun | 208 / 200 |
| All 29 enlarged diagrams, HTTP / disk | 1,943 / 1,943 | 1,943 / 1,943 |
| No network, game and manual, HTTP / disk | 18 / 18 | 18 / 18 |

- [Both PDFs, 819 of 819](results/phase-f3/documentation/pdf_release.txt), including eight copies broken on purpose that were all caught
- [Against the Phase F.2 edition](results/phase-f3/documentation/comparison-with-phase-f2.txt): only page 35 looks or reads different
- PDF readers: [Apple, 229 links and 126 bookmarks followed](results/phase-f3/documentation/pdf-apple-links.txt); Firefox [links](results/phase-f3/documentation/pdf-firefox-links.txt) and [page 35 as a screen reader gets it](results/phase-f3/documentation/pdf-firefox-35.txt)
- [Integrity and distribution, 48 of 48](results/phase-f3/documentation/integrity.txt): data for opening from disk is current, nothing private in the public files

## Reused, not repeated
Combat, minigames, art, portraits, station dialogue, records, endings, performance and the full suites of Phase F: none of their files changed. No simulation was run.

## Open
- [Hundredths rounding when days pass one at a time](results/phase-f3/supply/FINDINGS.md#3-found-not-changed): reported, not a release blocker.
- Phase G has not started and is not authorized.
