# Trans-Plant Phase H.3: the handbook buttons and the pause-menu keyboard, released

**Merged, deployed and verified live on 2027-01-01 (evening, US Eastern). No release blocker, no regression in Chromium or Firefox.**

Play: https://interstellarharvest.github.io/Trans-plant/ · Handbook: https://interstellarharvest.github.io/Trans-plant/docs/manual/
Earlier: [A-D](MAINTENANCE.md), [E](PHASE-E.md), [F](PHASE-F.md), [F.2](PHASE-F2.md), [F.3](PHASE-F3.md), [G](PHASE-G.md), [H](PHASE-H.md), [H.2](PHASE-H2.md).

## Identity

| | Commit | Tree |
|---|---|---|
| Production before | `198adc1931d7f746eefcd567786795da72a30df4` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |
| Approved candidate | `c66d26232f951f8474afa23fce75892f45504457` | `cfc334c9ae3a35cb3834b07d7b03e17f3d46004d` |
| **Production now** | `f232d8666499e67ae601c4dabec84bf47131d1f1` | `cfc334c9ae3a35cb3834b07d7b03e17f3d46004d` |

The tree in production is the approved tree.

- Pull request: [#16](https://github.com/InterstellarHarvest/Trans-plant/pull/16), squash-merged 2027-01-02 04:11:04 UTC. [Seven files](results/phase-h3/changed-files.txt).
- Deployment: [Deploy to GitHub Pages, run 53246460734](https://github.com/InterstellarHarvest/Trans-plant/actions/runs/53246460734), 04:11:06 to 04:11:38 UTC, success, first attempt, no warnings.

| Live file | SHA-256 |
|---|---|
| HANDBOOK icon, 32 × 32 | `ccaa38685453d5918f507860f91f6ab8549169811f2d56843b62e95a30ad5c67` |
| [Captain's Handbook, PDF](https://interstellarharvest.github.io/Trans-plant/docs/manual/Trans-plant-Handbook.pdf) | `094444674fb1ffeff3b9f9d1c119ed861eb81c285088b6faf7486c4e4206ab86` |
| [Complete manual, PDF](https://interstellarharvest.github.io/Trans-plant/docs/manual/Trans-plant-Manual.pdf) | `9dfceafc67f5e93ef9a098526c31e06466ca094f039750889be3e9fdf4a2db91` |

[Compared with the approved commit](results/phase-h3/live/deployed-files.txt): 77 live files identical, among them all seven changed ones. The 19 private addresses tried all answer "not found".

## Live checks
The real site, fresh browser profiles, silent, one stream at a time.

| Check | Chromium | Firefox |
|---|---|---|
| Pause menu by keyboard: every item, mouse and keys mixed, icons | [78](results/phase-h3/live/live-chromium-pause_keys-walk_mix_press_icons.txt) | [78](results/phase-h3/live/live-firefox-pause_keys-walk_mix_press_icons.txt) |
| SAVE, LOAD, QUIT and their questions, held keys, nothing behind the menu answers | [70](results/phase-h3/live/live-chromium-pause_keys-handbook_settings_save_load_quit_hold_behind_title.txt) | [70](results/phase-h3/live/live-firefox-pause_keys-handbook_settings_save_load_quit_hold_behind_title.txt) |
| The same menu in the cockpit, at a station, in an encounter, aiming in a fight, in a timed breach | [30](results/phase-h3/live/live-chromium-pause_keys-states.txt) | [30](results/phase-h3/live/live-firefox-pause_keys-states.txt) |
| HANDBOOK from title and pause: one tab, right page, voyage untouched, blocked pop-up | [85](results/phase-h3/live/live-chromium-handbook_button-title_keys_dest_blocked.txt) | [85](results/phase-h3/live/live-firefox-handbook_button-title_keys_dest_blocked.txt) |
| Window sizes | [14](results/phase-h3/live/live-chromium-handbook_button-sizes.txt) | [14](results/phase-h3/live/live-firefox-handbook_button-sizes.txt) |
| Display settings | [11](results/phase-h3/live/live-chromium-handbook_button-modes.txt) | [11](results/phase-h3/live/live-firefox-handbook_button-modes.txt) |
| HANDBOOK during cockpit, encounter, fight, mining, breach | [50](results/phase-h3/live/live-chromium-handbook_button-states.txt) | [50](results/phase-h3/live/live-firefox-handbook_button-states.txt) |
| Title menu | [80](results/phase-h3/live/title-chromium.txt) | [80](results/phase-h3/live/title-firefox.txt) |
| A voyage saved by the previous release: continue, handbook, resume, rest, save, quit, continue, load | [45](results/phase-h3/live/voyage-chromium.txt) | [45](results/phase-h3/live/voyage-firefox.txt) |
| Saves of three earlier releases | [35](results/phase-h3/live/saves-chromium.txt) | [35](results/phase-h3/live/saves-firefox.txt) |
| Documentation: contents, emergency shortcuts, pictures, links, both PDFs | [493](results/phase-h3/live/docs-chromium.txt) | [493](results/phase-h3/live/docs-firefox.txt) |

Older Mars voyages keep day 184; newer ones are due on day 186.

## First tries that did not pass
Each was looked into before it was run again. None is a fault of the release.

| First try | Cause | Then |
|---|---|---|
| [Voyage, Chromium, first](results/phase-h3/first-tries/voyage-chromium-first.txt): 2 of 43 | The script looked for the wrong address in the contents list, and did not pick a number of days for REST | Script corrected |
| [Voyage, Chromium, second](results/phase-h3/first-tries/voyage-chromium-second.txt): 2 of 39 | By chance an encounter can interrupt a rest, and the game does not save until it is settled. When forced, the previous release did the same. The script now keeps that one rest quiet | 45 of 45, both browsers |
| [Older saves, Chromium](results/phase-h3/first-tries/saves-chromium-first.txt): did not start | One page load took longer than 30 seconds | 35 of 35 |
| [Older saves, Firefox](results/phase-h3/first-tries/saves-firefox-first.txt): 1 of 35 | Firefox reports an unfinished title picture when the page is left while it is being decoded. Nothing shows on screen. In quick reloads the previous release did it too (1 in 101; this release 2 in 93), and the file involved did not change | 35 of 35, [twice](results/phase-h3/first-tries/saves-firefox-rerun.txt) |

**Local help used.** Older saves were made with earlier releases on the test computer and then opened on the real site. Positions for the fights, mining and breach were set up by a script.

## Pictures, live
Title: [Chromium](results/phase-h3/screenshots/title-chromium.jpg), [Firefox](results/phase-h3/screenshots/title-firefox.jpg) · Pause menu and icon: [Chromium](results/phase-h3/screenshots/pause-chromium.jpg), [Firefox](results/phase-h3/screenshots/pause-firefox.jpg) · 960 × 640: [Chromium](results/phase-h3/screenshots/small-window-chromium.jpg), [Firefox](results/phase-h3/screenshots/small-window-firefox.jpg) · Handbook: [Chromium](results/phase-h3/screenshots/handbook-chromium.jpg), [Firefox](results/phase-h3/screenshots/handbook-firefox.jpg)

## After the release
- The approved private tools are installed in the main project and were run from there without the working copy. No tracked file changed.
- The branch is archived with its complete history and was restored as a test: same final commit and tree. Earlier backups match their checksums. The stored studies are unchanged; no simulation was run.
- The finished branch and its working copy are removed. No other branch moved.

## Accepted, not changed
- CANCEL on QUIT returns to the game, not to the menu.
- Questions asked outside the pause menu still take Enter as yes while CANCEL has the focus. Kept for later engineering.
- SETTINGS has nine controls; the arrow keys are the quick way past them.
- The mining companion may change an idle remark while the game is paused.
- The manual's description of the Bridge Terminal does not mention HANDBOOK yet.
- As before: supplies are kept to hundredths, portrait tablets have layout limits, and PDF viewers differ in accessibility.

The complete regression suites were not run for this release; the targeted results of Phase H.2 were reused.
