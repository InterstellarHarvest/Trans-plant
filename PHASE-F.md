# Trans-Plant Phase F: targeted release verification

Local candidate. Not pushed, not merged, not deployed. This branch holds review evidence only. Earlier phases: [A-D](MAINTENANCE.md), [E](PHASE-E.md).

**Result: no production defect found. The candidate is ready for a Phase G decision.** This was a targeted check, not the full regression.

## Identity

| | Commit | Tree |
|---|---|---|
| Production | `bf122f5da7c5c11fc75611859e465c0d236020bf` | `71b88e950d24c237856997b4cf7267708ea37952` |
| Approved candidate | `36b3945ed21eeead1bae0644006a24f402bc1f16` | `5f5c53cd2ef3769f328211f9f4e2b1e7df31d9eb` |
| Verified at the end | the same | the same |

Main is unchanged, locally and on GitHub. Nothing on main is missing from the candidate.

## What the release changes
75 files: 7 changed, 13 added, 55 removed.

| Purpose | Files |
|---|---|
| Fonts served with the game | `resources/css/fonts.css`, 8 font files, 2 licences (added) |
| Background list and picture loading | `engine/js/art_inventory.js` (added); `index.html`, `engine/js/scene_art.js`, `engine/js/minigames/mining.js` (changed) |
| Documentation | `docs/manual/Trans-plant-Handbook.pdf` (added); `Trans-plant-Manual.pdf`, `index.html`, `manual.css` (changed) |
| Old manual pictures | 55 removed from `docs/manual/img/play/` |
| README | changed |

Byte for byte as production: all game data, combat, every screen script, the disk data bundle, the deploy workflow and every game picture. [Integrity and distribution, 37 of 37](results/phase-f/integrity/integrity-and-distribution.txt): scripts and data parse, addresses match in capitals, the background list is current and notices a picture added or removed, fonts and licences are present, and no private file, computer path, key or personal address is in the release.

## Fresh checks

| Check | Chromium | Firefox | Evidence |
|---|---|---|---|
| Targeted game batteries, 27 jobs each | 949 of 951 first time | 949 of 951 first time, and 1 control-sweep flag | [C](results/phase-f/release-checks/targeted-batteries-chromium.txt) [F](results/phase-f/release-checks/targeted-batteries-firefox.txt), [repeats](results/phase-f/release-checks/repeats.txt) |
| Documentation, HTTP and disk | 353 + 353 | 353 + 353 | [C](results/phase-f/documentation/chromium-http.txt) [F](results/phase-f/documentation/firefox-http.txt) |
| No network, fonts, manual, HTTP and disk | 18 + 18 | 18 + 18 | [C](results/phase-f/fonts/chromium-disk.txt) [F](results/phase-f/fonts/firefox-disk.txt) |
| Cold start from disk, no network | 8 of 8 font files | 8 of 8 | [result](results/phase-f/fonts/cold-offline.txt) |
| 74 background paths, 77 picks, HTTP and disk | as production, 0 missing | as production, 0 missing | [C](results/phase-f/backgrounds/chromium-http.json) [F](results/phase-f/backgrounds/firefox-http.json) |
| 39 screens, HTTP and disk | match production | match production | [comparison](results/phase-f/screens/comparison-with-production.txt) |
| Most Wanted, all 35 names, 5 sizes, HTTP and disk | none cut | none cut | [C](results/phase-f/screens/most-wanted-chromium-disk.json) [F](results/phase-f/screens/most-wanted-firefox-disk.json) |
| Mining, combat, warrant, old saves, by real mouse | 89 of 89 | 89 of 89 | [mining](results/phase-f/mining/firefox.txt), [combat](results/phase-f/combat/firefox.txt), [saves](results/phase-f/saves/firefox.txt) |
| A whole Lunar voyage by mouse and keyboard, save and continue on the way | arrived, 0 errors | arrived, 0 errors | [C](results/phase-f/release-checks/voyage-chromium.txt) [F](results/phase-f/release-checks/voyage-firefox.txt) |
| Gun timing, visible window | **PASS** 1,171 of 1,171 | **PASS** 1,171 of 1,171 | [C](results/phase-f/performance/gun-timing-chromium.txt) [F](results/phase-f/performance/gun-timing-firefox.txt) |

## Failed first, then explained
The original failures are kept. No threshold was changed.

| First failure | What the repeats showed | Classification |
|---|---|---|
| Title menu timing: 2 checks in Chromium, 1 in Firefox | Alone: 80 of 80, three times per browser. Under equal heavy load the candidate and production both fail the same checks. | Resource contention |
| Oxygen bar colour in a minigame: 1 check, Firefox | Alone: 72 of 72. Under load both builds fail it. | Resource contention |
| Control sweep: one speed button "inert", Firefox | Alone: clean 3 times on each build. Under load both builds show it. | Resource contention |
| One title-menu run hung while 18 jobs ran together (candidate, Chromium); stopped by hand | Not seen in 8 further loaded runs, 4 per build. The test waits without limit for the title picture. The game itself gives up waiting after a set time, and that code is the same as production. | Private test-harness defect, exposed by load |

Faults in the new check scripts themselves (a wrong button, missing fonts in the copies of older builds, a wrong disk address) were corrected before the results above.

### Correction to the A-D screen comparison
The A-D report said every text box on 39 screens matched production. Seven of those pictures (orders, hold, fabricator, growbay, map, both Ship's Log pages) had caught the pause screen in both builds, and the black-market panel had not opened. The sweep now fails if the named screen is not the one showing. Repeated with every screen confirmed, all text boxes match production except one 1-pixel step of a moving arrow.

## Documentation
- Handbook 17 pages, complete manual 65 pages, both searchable. 6 illustrations, 9 retained pictures, 29 diagrams, 9 shortcuts, 37 old addresses, 14 inline references, both downloads. PDFs were not rebuilt.
- Each release-time check compares with an explicit approved list, not with whatever it finds.
- [Negative controls](results/phase-f/documentation/negative-controls.txt), all caught in both browsers: missing illustration, wrong shortcut, missing diagram, missing PDF, old PDF, lost old address, lost reference.
- The live site was not tested against the new list. That belongs to Phase G.

| PDF | SHA-256 |
|---|---|
| Handbook | `a081e082be8d86f225c764d28d4fa77eb725e942890e25968c384e4b87dc9be6` |
| Complete manual | `4809cbcb1a616d15539398c42f13ccc1a94e56955036091b308e3d7cfcad2b85` |

## Old saves
Before the player weapons (Mars keeps day 184), the weapons release (both player guns aboard), the live release with an open warrant and a Most Wanted history, the live release just after a hunt is launched, and a save from this candidate. In each, place, day, due day, supplies, hold, guns, crew, crop, pirate records and lifetime records are kept, the result is what production gives, and a second save and load changes nothing.

## Pictures
Mining [asteroid field](results/phase-f/mining/chromium-mining-asteroid_field.jpg), [nebula](results/phase-f/mining/chromium-mining-nebula.jpg), [haul](results/phase-f/mining/firefox-haul-asteroid_field.jpg) · [pirate fight](results/phase-f/combat/chromium-combat-shot.jpg), [warrant fight](results/phase-f/combat/firefox-bounty-shot.jpg) · [Most Wanted, all 35](results/phase-f/screens/most-wanted-firefox-disk-grid.png) · [39 screens, Firefox](results/phase-f/screens/firefox-http), [Chromium from disk](results/phase-f/screens/chromium-disk)

## Reused, not repeated
A-D: exhaustive weapon and pirate-ship drawing, simulator repair policy, the 16,700 recorded voyages (477 raw files re-checked by checksum; the 6,000-voyage weapon study has no file changed since it closed). E: page-by-page PDF review, mystery battery (1,814 of 1,814), save fuzz, seven window sizes.

## Not covered
The full regression, whole Mars and Interstellar voyages, real hardware other than this Mac, Safari, phones, and the live site.

## Known limitations
- Opened without a deploy, the game tries some portrait names that are not there, because the deploy builds the portrait index. With that index in place: 0 missing.
- Some Interstellar maps have no void or anomaly stop (accepted).
- Copying text from some manual tables on a Mac can join columns (new PDFs; search works).
