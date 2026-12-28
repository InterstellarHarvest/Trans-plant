# Trans-plant station integration: browser QA report

Pull request [#2](https://github.com/InterstellarHarvest/Trans-plant/pull/2), branch `art/station-approaches-20261228`. Tested 2026-12-28.

**Status: merged and live.** PR #2 was squash-merged into main as `0d8033eb25b7773c8b41ff5b7b47b8f27912cabf` on 2026-12-28. GitHub Pages deployed it (run 52368007640) and the live game was verified.

| | Commit |
| --- | --- |
| Delivered for QA | `426cf41390e6f02f0834ec9c977b8692751a5ce0` |
| Final tested branch commit | `6a80ec83b5587e4fe4042f785e6524e1f6d9c52b` |
| Branch head at merge, development files removed | `80abdd2acf903f7c2496913eb2a0a00adc2c1cad` |
| main after the squash merge | `0d8033eb25b7773c8b41ff5b7b47b8f27912cabf` |

All 24 stations pass every check in Chromium and Firefox, over HTTP and from disk. Three defects were found and corrected on the branch before the merge.

### After the merge

- **Live site equals main.** All 79 files the merge added or changed, fetched from `interstellarharvest.github.io/Trans-plant`, match main byte for byte. The seven files of the four original stations return 404, as do the retired `station_portable.js` and the development files.
- **Live gameplay.** The same harness run against the live site: Chromium 54 of 54 checks, Firefox 53 of 53. All 24 stations pixel-exact at both sizes, 12.00 FPS in Chromium and 12.0 in Firefox, identity through hail, dock, save and reload, pause, one frame loop, flat memory.
- **Repository.** The 121 development files were removed from the branch before the merge, so main and its history hold only what the game runs from. They are kept on the owner's disk.

This branch holds screenshots only. It is never merged.

## Results

| Check | Result | Evidence |
| --- | --- | --- |
| All 24 stations render and animate | Pass | Each paints from its own resident folder in the hub and the cockpit, as an animated sheet, and plays every frame of its loop in sheet order (24 to 48 frames, matching the register). |
| Eight resident pools select appropriate stations | Pass | 1,717 stations across 210 generated maps (70 per trail). Every one drew from its own residents' pool. All eight pools and all 24 stations occurred. |
| Cruise 168 × 118, cockpit 504 × 354 | Pass | Measured on screen for all 24. At a 1920 × 1280 window the stage doubles and both sizes double with it. |
| Crisp nearest-neighbour, no blur or clipping | Pass | Screenshots compared with the source sheets pixel by pixel. Cockpit: every opaque source pixel is one clean 3 × 3 block of its exact colour, and the bridge frame covers none of them. Hub: one screen pixel per source pixel. |
| 12 FPS, no additional bobbing | Pass after correction | Chromium 12.00 FPS, 81 to 86 ms a frame. Firefox 12.0 FPS (11.76 to 12.15 per station). Animated stations carry no CSS animation and no transform. See [defect 2](#defects-found-and-corrected). |
| Identity through hail, docking, returning, saving, reloading | Pass after correction | One real arrival followed through HAIL, a reload, DOCK, a reload while docked, LEAVE STATION, the hub, a save and a reload: the same station at every step. Its ID is in the save from the first save on. See [defect 3](#defects-found-and-corrected). |
| New games produce different selections | Pass | The same stop showed more than one station across games for all 168 stop and pool combinations sampled. |
| Pause and resume | Pass | Escape opens the pause menu and the station holds its frame, in the hub and the cockpit. Resume continues from the next frame. |
| No competing timers or memory growth | Pass | One shared frame loop drives both views. Over 240 station changes: one loop throughout, no growth in timers or page elements, Chromium heap flat at 8.7 to 8.9 MB after garbage collection. |
| No requests for the four deleted stations | Pass | No request for a numbered station folder in any configuration. From disk the station data comes from the bundle and only the chosen station's images are read. |
| No missing assets or console errors | Pass | No failed station request and no uncaught error. The only failed requests are the pool probes other backdrops already make on main. |
| No gameplay regressions | Pass | The project's regression suite on the final tested commit. Chromium, full suite: 121 of 121 batteries pass (about 43,500 checks), both lints clean, the playthrough fuzz with no violations and the interface sweep with no flags, each over HTTP and from disk. Firefox, smoke subset: 24 of 24 batteries, lints, fuzz and sweep clean. See [notes](#regression-suite-notes). |

### Browser matrix, final commit

| Browser | Launch | Checks passed | Hub FPS | Cockpit FPS |
| --- | --- | --- | --- | --- |
| Chromium 147 | HTTP | 54 of 54 | 12.00 | 12.00 |
| Chromium 147 | From disk | 55 of 55 | 12.00 | 12.00 |
| Firefox 148 | HTTP | 53 of 53 | 11.97 | 12.04 |
| Firefox 148 | From disk | 54 of 54 | 11.97 | 12.03 |

Firefox has one check fewer because it does not report heap size, and a disk launch has one more: that station data comes from the bundle. Both browsers are Playwright's builds, run headless at 960 × 640 with sound muted.

The branch's own scripts also pass on the final commit: `node docs/station-approaches/validate.js` and `node tools/test_station_approaches.js`.

### Regression suite notes

- `test_pool500`, the longest battery at 67 minutes, finished after the first version of this report: 24,547 checks passed, none failed.
- In Firefox, `test_rescues` crashed once while the machine was running several suites at once. It passed three times out of three on its own, and in both earlier Firefox runs of the day.
- Three batteries could not start at first because the QA worktree lacked local-only files they read (the manual's source and the menu master art). They pass with those files in place.

## Defects found and corrected

**1. The file-launch bundle was stale, and a second bundle could silently undo future edits.** `engine/js/portable_data.js` still held the three deleted numbered sheets and the old approach text. A second generated script, `station_portable.js`, patched over it at load. That script also replaced `event_station_014` with its own baked copy, so a later edit to the approach followed by the documented rebuild would have been lost on double-click launches, with lint clean. The game played correctly as delivered, so players would not have seen this yet.
Corrected in `8b305f3`: the one bundle now carries the manifest, the 24 sheet layouts and the current station events. The second script, its builder and its script tag are removed.

**2. Station loops played 2 to 6 percent slow in Firefox.** The frame cycler counted fires of a 1/12 s interval timer. Firefox runs that timer late: about 11.2 fires a second on an empty page. Measured station rates were 11.4 to 11.9 FPS. The same driver animated the old stations on main, so this predates the branch, but it fails the 12 FPS check.
Corrected in `7f36398`: stations now step in one display-synchronised loop that reads the clock. A frame is due every 1/12 s, five refreshes of a 60 Hz display. Frame order, frame counts and the artwork are unchanged.

**3. The save written on arriving at a station did not hold the station's ID.** The ID was assigned when the station was first painted, a moment after the save written as the approach event opens. The project's save-fuzz battery failed on it: the save on disk was behind the live run. Nothing changed on screen, because a reload in that window re-derived the same station from the saved art seed. The saved ID matters if a pool ever gains stations: without it, that stop could change.
Corrected in `6a80ec8`: the manifest loads alongside the modules at boot, and every station gets its ID when the map is generated or a save is restored. The pick is the same one as before.

**Minor: leftovers of the numbered folders.** An ignore rule for the deleted `approach/4` frames, and comments that still described numbered folders and intrinsic sizes. Corrected in `8b305f3`.

Two of the owner's local tools, which are not in the repository, also needed the new layout. The content lint reported the station pool as missing and all 24 folders as orphaned. It now reads the manifest, checks each listed station's files and sizes, and fails on a station folder the manifest does not list. The local approach test battery expected the four numbered folders and is rewritten for the 24 (77 of 77 pass). These updated tools sit in the QA worktree and need copying into the main checkout when the branch merges.

## Observations, no change made

- **Interface overlap in the cockpit.** The station is 504 pixels wide in a 640 pixel window, so the dockmaster's speech box covers the left edge of the station while the dockmaster is speaking: 0.3 to 5.7 percent of the station's pixels, most on Pelagia, Perfect Order and Lodestone Cut. On layers with three choices the choice list reaches the upper right corner. See the HAIL captures below. Moving either is a layout decision.
- **Half-pixel position.** A 354 pixel sprite centred in the 405 pixel window sits on a half pixel. Both browsers snap it down one row. It stays crisp.
- **Other station text still says "the ring".** The approach event was reworded for varied silhouettes. At least 27 other station, species and voyage events still call the station "the ring", and `event_station_025` is titled The Ring Is Coming Apart. A copy decision.
- **README and manual screenshots show the deleted stations**: `docs/readme/cruise.png`, and `w-approach.png` and `w-hub.png` in the manual at least. They need retaking.

## Decided before merge

The branch tracked 121 development files (1.5 MB) that the repository's run-files-only rule of 2026-12-20 keeps out: `docs/station-approaches/` (the review copy of the artwork, the logical masters, the motion scripts, the register and notes) and `tools/test_station_approaches.js`. The owner approved their removal. They were taken out in `80abdd2`, validation was rerun, and the pull request was squash-merged so main's history never holds them.

The interface overlap, the remaining "ring" text and the outdated README and manual screenshots are left for a separate cleanup pass, by owner decision.

## Screenshots

### All 24 in the cockpit

The bridge window as played, 640 × 405 each. Lossless.

![All 24 stations in the cockpit](img/sheets/cockpit-24.png)

Left to right, top to bottom: STA-01 Night Exchange, STA-13 The Last Sunbed, STA-18 Second Shift, STA-19 Rush Hour, STA-23 Return Address (human); STA-02 Glass Harvest, STA-06 Barter Jack, STA-14 Orchard Nine, STA-20 The Many Moons, STA-24 The Last Seed (mixed); STA-03 Cinderlock, STA-10 Crown of Noon, STA-21 Sun Tax (reptile); STA-04 Pelagia, STA-11 The Inland Seas (water); STA-05 Lodestone Cut, STA-12 Old Measures, STA-22 The Fault Line (rock); STA-07 The Long Queue, STA-15 The Silk Exchange (insect); STA-08 Perfect Order, STA-16 Cold Storage (robot); STA-09 The Third Side, STA-17 The Still Point (unknown).

### All 24 in the cruise hub

The station corner of the hub, enlarged 2× by nearest neighbour. Same order. Lossless.

![All 24 stations in the cruise hub](img/sheets/hub-24-2x.png)

### One real arrival per resident pool

Taken from generated interstellar maps, at stations whose residents the map assigned.

| Residents and station | Cruise hub | Cockpit on arrival | Dockmaster on comms |
| --- | --- | --- | --- |
| Human: STA-19 Rush Hour | ![](img/play/hub_human_STA-19.jpg) | ![](img/play/cockpit_human_STA-19.jpg) | ![](img/play/cockpit_hail_human_STA-19.jpg) |
| Mixed: STA-02 Glass Harvest | ![](img/play/hub_mixed_STA-02.jpg) | ![](img/play/cockpit_mixed_STA-02.jpg) | ![](img/play/cockpit_hail_mixed_STA-02.jpg) |
| Insect: STA-07 The Long Queue | ![](img/play/hub_insect_STA-07.jpg) | ![](img/play/cockpit_insect_STA-07.jpg) | ![](img/play/cockpit_hail_insect_STA-07.jpg) |
| Water: STA-11 The Inland Seas | ![](img/play/hub_water_STA-11.jpg) | ![](img/play/cockpit_water_STA-11.jpg) | ![](img/play/cockpit_hail_water_STA-11.jpg) |
| Rock: STA-05 Lodestone Cut | ![](img/play/hub_rock_STA-05.jpg) | ![](img/play/cockpit_rock_STA-05.jpg) | ![](img/play/cockpit_hail_rock_STA-05.jpg) |
| Reptile: STA-21 Sun Tax | ![](img/play/hub_reptile_STA-21.jpg) | ![](img/play/cockpit_reptile_STA-21.jpg) | ![](img/play/cockpit_hail_reptile_STA-21.jpg) |
| Robot: STA-16 Cold Storage | ![](img/play/hub_robot_STA-16.jpg) | ![](img/play/cockpit_robot_STA-16.jpg) | ![](img/play/cockpit_hail_robot_STA-16.jpg) |
| Unknown: STA-09 The Third Side | ![](img/play/hub_unknown_STA-09.jpg) | ![](img/play/cockpit_unknown_STA-09.jpg) | ![](img/play/cockpit_hail_unknown_STA-09.jpg) |

### Native size and enlarged crops

Lossless. The enlargements are exact nearest neighbour.

| Station | Hub, native frame | Hub station, 4× | Cockpit, native frame | Cockpit station, 2× |
| --- | --- | --- | --- | --- |
| STA-01 Night Exchange | ![](img/native/hub_native_STA-01.png) | ![](img/native/hub_4x_STA-01.png) | ![](img/native/cockpit_native_STA-01.png) | ![](img/native/cockpit_2x_STA-01.png) |
| STA-09 The Third Side | ![](img/native/hub_native_STA-09.png) | ![](img/native/hub_4x_STA-09.png) | ![](img/native/cockpit_native_STA-09.png) | ![](img/native/cockpit_2x_STA-09.png) |
| STA-14 Orchard Nine | ![](img/native/hub_native_STA-14.png) | ![](img/native/hub_4x_STA-14.png) | ![](img/native/cockpit_native_STA-14.png) | ![](img/native/cockpit_2x_STA-14.png) |

The three native frames pin each station to the run's first stop so that all 24 can be compared in one place, which is why the stop is named Earth Orbital Station.

### Other states

| Paused in the cockpit | Hub after docking and leaving | 1920 × 1280 window | 1280 × 800 window |
| --- | --- | --- | --- |
| ![](img/play/pause_cockpit.jpg) | ![](img/play/hub_after_dock.jpg) | ![](img/play/cockpit_1920x1280.jpg) | ![](img/play/cockpit_1280x800.jpg) |

## How it was tested

A Playwright harness drove the real game in each of the four configurations. For every station it sized the element on screen, recorded each frame change over a full loop, then paused the game and compared a screenshot with the decoded sprite sheet. Pool selection used the game's own map generator. Persistence used a real arrival and the game's own save and load. Requests were logged both from the network and from inside the page, because Firefox reports no network events for files read from disk.

The project's own regression suite then ran on the final commit: the full suite in Chromium and the smoke subset in Firefox, with both lints, the playthrough fuzz and the interface sweep. It caught defect 3. It also caught a boot-order slip in the first version of that fix, which was corrected before anything was pushed.

Not tested: Safari, by standing owner instruction. Real GPUs and displays other than 60 Hz were not available; the frame loop's behaviour at 144 Hz is covered by the scripted test only.
