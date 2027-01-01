# Trans-Plant: pre-development maintenance A-D

Local candidate, not pushed, not merged, not deployed. This branch holds review evidence only.

## Summary

- **A. Fonts:** both pixel fonts are now served by the game. Every text box on 39 screens matches production with its online fonts. Offline clipping in Most Wanted is gone.
  - *Correction, Phase F (2027-01-01):* seven of those 39 pictures (orders, hold, fabricator, growbay, map, both Ship's Log pages) had really caught the pause screen, and the black-market panel was not open, in both builds. The comparison was repeated in Phase F with each screen confirmed, and matches: see [PHASE-F.md](PHASE-F.md#correction-to-the-a-d-screen-comparison).
- **B. Backdrops:** the game no longer asks for backdrops that do not exist (321 addresses in an exhaustive check, now 0). Every scene picks the same picture as before.
- **C. Tests:** the three intermittent failures are traced to the tests and corrected. No save defect, no game change, no threshold raised.
- **D. Simulator:** simulated players now use Repair Kits through the real interface, as a versioned policy. The 16,700 recorded voyages are untouched.
- **One other intermittent** (mystery-encounter battery) appeared once and is not fixed.

## General

1. **Baseline:** `bf122f5da7c5c11fc75611859e465c0d236020bf`, tree `71b88e950d24c237856997b4cf7267708ea37952`.
2. **Branch:** `maintenance/pre-development-20270101`, in its own worktree (local).
3. **Candidate:** `68002dafb0bc35fee9b7b196b2f098032ee8e444`, tree `fe615b784f94b0fd4f8ca13e11548f92a184c8a2`.
4. **Commits:** `b89a358` fonts, `68002da` backdrops. 15 files.
   - Changed: `index.html`, `engine/js/scene_art.js`, `engine/js/minigames/mining.js`.
   - New: `engine/js/art_inventory.js`, `resources/css/fonts.css`, 8 font files and 2 licences in `resources/fonts/`.
5. **Private tools:** 4 changed (`lint_modules.js`, `test_pirate_guns.js`, `test_parity_scenesA.js`, `test_save_fuzz.js`), 6 added (inventory builder and its note, 4 simulator files). Not published.
6. **Time:** about two hours, most of it testing.

## A. Local fonts — [report](results/maintenance-a/REPORT.md)

7. **Before:** a Google Fonts stylesheet and two preconnects.
8. **Files:** Press Start 2P v16 and VT323 v18, the woff2 files Google served, SIL OFL 1.1 with both licence texts.
9. **How:** `resources/css/fonts.css` with the same unicode ranges; both fonts requested at start, nothing waits on them.
10. **Outside requests:** 3 before, 0 after.
11. **Cold offline:** 8 of 8 faces load in Chromium and Firefox, no HTTP requests.
12. **Hosted (local server) and disk:** both pass in both browsers. Not tested on GitHub Pages itself, since nothing is deployed.
13. **Most Wanted:** all 35 names fit at five sizes from 960x640 to 1920x1080. No layout change.
14. **Pictures:** [Chromium](maintenance/comparisons/chromium) and [Firefox](maintenance/comparisons/firefox), production (left) against candidate (right).
    - [Cockpit](maintenance/comparisons/chromium/10-cockpit.jpg) · [Combat](maintenance/comparisons/chromium/32-combat.jpg) · [Warrant](maintenance/comparisons/chromium/45-expanded-warrant.jpg) · [Most Wanted](maintenance/comparisons/firefox/51-most-wanted-sample.jpg)
    - Offline before: [production](maintenance/fonts/chromium-production-offline-grid.png). Offline after: [candidate](maintenance/fonts/chromium-disk-grid.png).
15. **Size and startup:** about 34 KB of fonts (only the parts a page uses are read); cold boot from disk 480 ms Chromium, 768 ms Firefox.

## B. Backdrop requests — [report](results/maintenance-b/REPORT.md)

16. **Cause:** pools were found by trying file names.
17. **The 44 earlier addresses:** their list was not kept, so they are not matched one by one. The exhaustive check covers all the loader can ask for: 219 past the end of a pool, 86 flat names for folder pools, 16 other-extension names. No wrong name, case or path, and no missing required picture. [List](results/maintenance-b/missing-addresses-before.txt).
18. **Change:** a generated list of existing pictures; only listed names are requested.
19. **Counts:** 488 unique addresses asked (321 missing) before, 167 (0 missing) after. Screen sweep: 147 backdrop failures before, 0 after. 37 local NPC portrait probes remain; they come from the portrait index that only the deploy builds.
20. **Same pictures:** 1,232 scene paints (77 paths, 16 seeds) identical, over HTTP and from disk, both browsers. Mining too.
21. **Random use:** scene painting draws no game random number; mining draws the same number as before. No game logic file changed.
22. **Negative control:** a listed picture removed in a temporary copy is still requested and fails visibly, and the inventory check fails.
23. **Adding a picture:** place it beside its neighbours, run `node tools/build_art_inventory.js`, commit both. The lint fails while the list is stale.

## C. Test reliability — [report](results/maintenance-c/REPORT.md)

24. **Gun timing:** headless browsers draw in software, so frame counts measured the machine. Function is now checked on a held clock, cost in real time in a headed window.
25. **Returning pirate:** a small unseeded sample. Now seeded draws through the game's own selection, with refusal and reload cases.
26. **Portrait race:** disk and live state were read in two steps. Now one step, after portrait requests finish.
27. **Stability:** gun battery 1225/0 in both browsers; 10 of 10 repeats of the two focused cases in both.
28. **Negative controls:** 9 of 9 injected faults caught.
29. **Remaining:** real-time gun checks open a window and report "not measured" without one; one save-fuzz seed misses a coverage floor (old and new test); a separate intermittent, below.
30. **Coverage:** kept, including all 35 ships.

## D. Simulator — [report](results/maintenance-d/REPORT.md)

31. **Limitation:** simulated players never opened a kit.
32. **Game behaviour:** INV, Repair Kit, USE: +10 hull, consumes the kit, no day or gold. Not available in events or fights.
33. **and 34.** Use a kit while hull is below: Cautious 80 (its patch line), Typical 65 (between its station-repair and foam lines), Aggressive 25 and Weapon study 25 (survival).
35. **Fixtures:** 61 of 61 in each browser.
36. **Versioning:** policy `repair-1`, logged in each record; switchable off; refuses to mix policies in one results file.
37. **History:** 16,700 voyages unchanged by checksum.
38. **No balance campaign run.**

## Closeout

39. **Checks:** screen comparison and Most Wanted (both browsers, HTTP and disk); backdrop fixture (both, both); 29 related jobs per browser ([Chromium](results/batteries/chromium.txt), [Firefox](results/batteries/firefox.txt)), including both lints and the UI sweep; C and D checks above. The full regression was not run.
40. **Failed checks and reruns:**
    - Chromium, mystery encounters: 1 of 1,811 failed once (one event not eligible before it was met). Rerun passed 1,811 of 1,811 on [production](results/batteries/mystery-production.txt) and on the [candidate](results/batteries/mystery-candidate-rerun.txt). It depends on the random map; cause not investigated. Firefox passed.
    - C and D first passes are listed in their reports.
    - Early runs of the new capture scripts stopped on my own script errors, and were rerun.
41. **Gameplay and balance:** unchanged; no rules, data or balance file changed.
42. **Saves:** a save written by production loads into the candidate with identical state, both browsers ([result](results/saves.txt)). No save code changed.
43. **Manual and README:** untouched.
44. **Owner decisions:**
    - Accept that the real-time gun checks now open a muted browser window.
    - Whether to have the mystery-encounter intermittent fixed.
45. **Evidence:** this branch.
46. **Private changes:** kept outside the repository with originals, patches and checksums; not yet copied into the main project.
47. **Manual integration:** ready. The 15 changed files do not include any manual or README file.
48. **Final regression after the manual:** full battery in Chromium and Firefox (parallel run plus the quiet timed run, on an idle machine with a display), fuzz and UI sweep over HTTP and disk, manual checks. After deploy: fonts served from Pages, no outside requests, a live voyage with no backdrop failures, an old save.

**Optional, later:** the manual could use the game's copy of the two fonts (it now holds its own, about 12 KB).
