# Trans-Plant Phase F.2: final documentation accuracy, accessibility and targeted investigation

Local candidate. Not pushed, not merged, not deployed. This branch holds review evidence only. Earlier phases: [A-D](MAINTENANCE.md), [E](PHASE-E.md), [F](PHASE-F.md).

**Result: the manual is corrected, both PDFs are accessible, every diagram can be enlarged, and the game is untouched. One gameplay defect was confirmed and needs an owner decision: [supply counters](results/phase-f2/supply-counters/FINDINGS.md).**

## Look here first
- [Handbook PDF, 17 pages](handbook-revised/pdf/Trans-plant-Handbook.pdf) and [complete manual, 52 pages](handbook-revised/pdf/Trans-plant-Manual.pdf)
- All pages: Handbook [1-9](handbook-revised/pdf/handbook-pages-01-09.jpg), [10-17](handbook-revised/pdf/handbook-pages-10-17.jpg); complete [1-18](handbook-revised/pdf/manual-pages-01-18.jpg), [19-36](handbook-revised/pdf/manual-pages-19-36.jpg), [37-52](handbook-revised/pdf/manual-pages-37-52.jpg)
- [The 17 corrections, before and after](results/phase-f2/editorial/corrections.md), [the 15 changed pages](handbook-revised/pdf/corrected-pages), [five of them before and after](handbook-revised/comparisons)
- [Web manual](handbook-revised/manual/index.html): GitHub shows only the source; download the folder and open the page, it works offline
- Enlarged diagrams: [computer, in the page](handbook-revised/screenshots/diagrams/chromium-1366-branching-1-in-the-page.png) / [enlarged](handbook-revised/screenshots/diagrams/chromium-1366-branching-2-enlarged.png), [phone, in the page](handbook-revised/screenshots/diagrams/chromium-390-wide-1-in-the-page.png) / [enlarged](handbook-revised/screenshots/diagrams/chromium-390-wide-2-enlarged.png)
- Tables on a phone with the corrected heading: [390 px](handbook-revised/screenshots/390-hull-bands.png), [320 px](handbook-revised/screenshots/320-hull-bands.png)

## Identity

| | Commit | Tree |
|---|---|---|
| Production | `bf122f5da7c5c11fc75611859e465c0d236020bf` | `71b88e950d24c237856997b4cf7267708ea37952` |
| Phase F candidate | `36b3945ed21eeead1bae0644006a24f402bc1f16` | `5f5c53cd2ef3769f328211f9f4e2b1e7df31d9eb` |
| Start of this phase | `14240d06aa041079592a4ab13617eeecf5708bc0` | `5b73b8e3aa5c7e033750f4722d82710a14e01bab` |
| Candidate now | `9da079b83b8d0daac30f1c260c9bbb91fe171887` | `82340f9578258289a385015a0486aaac22d97af2` |

New commits: `c170ede` corrections, `f12e176` enlarged diagrams, `ce90376` accessible PDFs, `9da079b` diagrams open at their beginning.
Since the Phase F candidate only four files differ: the page, its stylesheet and the two PDFs in `docs/manual/`. Every game file is the same, so the Phase F game results still hold and were not repeated.

| File | Bytes | SHA-256 |
|---|---|---|
| Trans-plant-Handbook.pdf | 3,315,582 | `094444674fb1ffeff3b9f9d1c119ed861eb81c285088b6faf7486c4e4206ab86` |
| Trans-plant-Manual.pdf | 3,883,944 | `b314765239696f2304802154e5c1fbe1e9f30101bf1c44a306c545c61497567f` |

## Checks on the final files

| Check | Chromium HTTP / disk | Firefox HTTP / disk |
|---|---|---|
| Documentation release | 493 / 493 | 493 / 493 |
| Reading Behind the Curtain at 1366, 1024, 390, 320 px | 208 / 200 | 208 / 200 |
| All 29 enlarged diagrams at the same widths | 1,943 / 1,943 | 1,943 / 1,943 |
| No network, game and manual | 18 / 18 | 18 / 18 |

Zero failures in these runs. [Browser results](results/phase-f2/browser-checks), [diagrams](results/phase-f2/diagrams/SUMMARY.md).

- [Both PDFs, 819 of 819](results/phase-f2/pdf-checks/both-pdfs-with-negative-controls.txt), including eight copies broken on purpose that were all caught
- [Against the previous edition](results/phase-f2/pdf-checks/comparison-with-previous-edition.txt): only the 15 expected pages look different
- [Integrity and distribution, 37 of 37](results/phase-f2/pdf-checks/integrity-and-distribution.txt)
- [Accessibility](results/phase-f2/accessibility/SUMMARY.md), with what it does not cover
- [Title-screen tests](results/phase-f2/title-timeout/SUMMARY.md)

## Open
- Whether to correct the supply counters, and how. Recommended: any refill resets the counter.
- Phase G has not started and is not authorized.
