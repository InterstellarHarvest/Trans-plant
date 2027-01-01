# Trans-Plant Phase E: Captain's Handbook and final test maintenance

Local candidate, not pushed, not merged, not deployed. This branch holds review evidence only. Maintenance A-D is in [MAINTENANCE.md](MAINTENANCE.md), unchanged.

- Production baseline: `bf122f5da7c5c11fc75611859e465c0d236020bf`
- Approved A-D candidate: `68002dafb0bc35fee9b7b196b2f098032ee8e444`
- Phase E candidate: `36b3945ed21eeead1bae0644006a24f402bc1f16`, tree `5f5c53cd2ef3769f328211f9f4e2b1e7df31d9eb`
- Commits: `8982a75` handbook and navigation, `d497189` PDFs, `2d0ec8c` unused pictures, `36b3945` README
- Changed by Phase E: `README.md` and `docs/manual/` only. No gameplay, data or font change.

## Look here first
- [Handbook PDF, 17 pages](handbook/pdf/Trans-plant-Handbook.pdf) and [complete manual, 65 pages](handbook/pdf/Trans-plant-Manual.pdf)
- [All 17 handbook pages on one sheet](handbook/pdf/overview-handbook.png), [single pages](handbook/pdf/pages)
- Approved reference against candidate: pages 1-9 [approved](handbook/comparisons/approved-1-9.png) / [candidate](handbook/comparisons/candidate-1-9.png), pages 10-17 [approved](handbook/comparisons/approved-10-17.png) / [candidate](handbook/comparisons/candidate-10-17.png)
- Advanced pages: [18-41](handbook/pdf/overview-complete-18-41.png), [42-65](handbook/pdf/overview-complete-42-65.png)
- [Web manual preview](handbook/manual/index.html) (download or clone the branch and open it; GitHub shows only the source)
- Pictures: [desktop](handbook/screenshots/cockpit-1366.png), [contents](handbook/screenshots/contents-1366.png), [320 px](handbook/screenshots/cockpit-320.png), [small-window menu](handbook/screenshots/menu-390.png), [all](handbook/screenshots)

## E1: mystery encounter test
Fixed; a test fault, not a game fault. The test built a random map and could pick a stop where an alien's event is correctly refused. [Report](results/maintenance-e1/REPORT.md). Complete battery once per browser: 1,814 of 1,814 in Chromium and Firefox.

## E2: save-fuzz coverage
Fixed in the test. Seed 66's voyages all ended early, so the random draw took only 2 of the required 3 save checks. The minimum is still 3; a fixed voyage supplies a shortfall only when every voyage really ended. [Report](results/maintenance-e2/REPORT.md).

## Editorial
- The approved player copy is one private source file feeding all three editions: 3,456 words (same count in the source and in each edition).
- [Parity check](results/handbook/content-parity.json): apart from the generated contents page, the only differences are these corrections.

| Page | Approved | Now | Why |
|---|---|---|---|
| Navigation | Click a stop to learn more | Hover over a stop to learn more | Map stops have no click action |
| Minigames | ENGINE RESTART | ENGINE REPAIR (restart sequence) | On-screen title |
| Minigames | ENGINE REPAIR | ENGINE REPAIR (STOP → REPAIR) | Tells the two apart |
| Minigames | MEDICAL TREATMENT | MEDICAL TRIAGE | On-screen title |
| Minigames | SOLAR STORM | SOLAR BRACE | On-screen title |

- No material contradiction with the game was found in about 150 checked claims. Not traced: the pirate reply hovers when a bluff fails, and the text of the Bridge Terminal's help panel. Left as written: SCANNING and FORAGING (screen titles SCAN and FORAGE).
- Replaced: the old player walkthrough (about 13,800 words, 63 picture placements, 2 diagrams).

## Behind the Curtain preserved
Source file byte-identical. Rendered text (14,867 words), 78 headings, 108 paragraphs, 4 tables, 29 diagrams, 29 captions, identifiers and links identical to before: [comparison](results/handbook/curtain-preservation.json). Added around it: a chapter list, previous / contents / next, page numbers.

## Presentation
- Handbook 17 pages, 3.18 MB. Complete 65 Letter pages, 4.09 MB (before: 102 A4 pages, 17.9 MB).
- Six pictures reused, none recaptured, cropped as the reference: cockpit (p3), choice tooltip (p7), route fork (p8), hit (p13), burnout (p14), search (p15).
- Layout differences from the approved reference: printed by Chromium (the reference was made with another engine); Arial in place of Liberation Sans; dense pages use smaller body text (smallest: page 7, 14.5 px, about 11 pt); bookmarks are in capitals and include subheadings.

## Navigation and compatibility
- Web: grouped sidebar with the current subject marked; a CONTENTS control on narrow windows; two download buttons; previous / contents / next. Anchor links work without JavaScript.
- [Nine emergency shortcuts](results/handbook/shortcuts.md).
- Public addresses of the web page and complete PDF are unchanged. All 37 old walkthrough anchors lead to the nearest subject.
- PDFs: 87 internal links in the handbook, 159 in the complete manual; 17 top-level handbook bookmarks.

## Validation
- [Browser checks](results/handbook/browser-checks.json): 24 runs (Chromium and Firefox; HTTP and disk; widths 1920, 1366, 1024, 600, 390, 320). No duplicate ids, broken anchors, missing pictures or alt text, horizontal overflow, console errors or outside requests; fonts and diagrams load offline. [No JavaScript and Escape key](results/handbook/nojs-keyboard.json).
- [PDF checks](results/handbook/pdf-checks.json): fonts embedded, no blank pages, no computer paths, no external links.
- [Reading order](results/handbook/pdf-stream-order.json): the PDF writes every handbook page in the approved order (contents page not scored).
- Documentation tests updated for the handbook: one 17/17 in both browsers, offline check 17/17 in both. The live-site check was updated but not run (nothing is deployed).
- README links point to the three editions; its pictures exist.

## Assets
Of 64 player pictures, 9 remain (6 in the handbook, 3 in the README); [55 removed](results/handbook/removed-images.txt), with private copies kept and history untouched. Advanced diagrams and manual fonts kept. `docs/manual` files went from 33.1 MB to 11.7 MB.

## Limitations
- macOS text extraction (PDFKit, so probably Preview) groups some table columns when copying, although the file's own order is correct.
- Save-fuzz seeds do not replay a voyage exactly. The fixed voyage tests saving at idle hubs, not travel.
- E1 negative controls ran in Chromium only; its focused and full runs used the battery's own headless launch without a mute option.
- Old release-time manual checks that expect 64 pictures and 31 diagrams are historical and were not updated.
- No Safari (project rule). No full regression suites or balance studies, as instructed.

## Observation, not changed
Some Interstellar maps have no void or anomaly stop, so some mystery events cannot appear on those voyages.
