# Phase 4A: the manual, the README and the PDF

The manual now covers pirates, bounties, guns and dangerous routes. The README and the PDF are up to date with it. The game itself is unchanged: no file outside the manual and the README differs from the approved gameplay commit.

| | |
|---|---|
| Production, unchanged | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` |
| Approved gameplay | `4347b01fc89ac2dfe95ed45204188f8529551eec` |
| With phase 4A | `771c4ffc66999751a027c08ff528bbe28332743f` (local branch, not pushed) |

## Look at it

- **[The manual in your browser](https://raw.githack.com/InterstellarHarvest/Trans-plant/review/pirates-bounty-20261231/phase4a/manual/index.html)**
- **[The PDF](phase4a/manual/Trans-plant-Manual.pdf)**, and [every page at a glance](phase4a/pdf/README.md)
- **[The README as GitHub shows it](phase4a/readme/README.md)**, [what changed in it](phase4a/readme/README.diff), [the old one](phase4a/readme/README_before.md)
- **[The pictures](phase4a/screenshots/README.md)**: 16 new, 11 retaken with before and after
- [Window sizes](phase4a/layouts), [test results](results/phase4a/tests.txt), [counts](results/phase4a/counts.md)

## The 19 subjects

All are in, word for word as approved, in the page and in the PDF. Around them the chapters explain what a new player needs: what each row means, what a fight costs in days, how each kind of job works.

| | Subject | Section of the manual | PDF page |
|---|---|---|---|
| M01 | An unexpected call | Pirates and bounty work → An unexpected call | 46 |
| M02 | Picking a route | Your first run → 7 · Traveling on, and forks | 9 |
| M03 | Making a deal | Pirates and bounty work → Making a deal | 46 |
| M04 | The Bounty Board | Pirates and bounty work → The Bounty Board | 51 |
| M05 | Taking a job | Pirates and bounty work → Taking a job | 52 |
| M06 | Following a lead | Pirates and bounty work → Following a lead | 53 |
| M07 | Local trouble | Pirates and bounty work → Local trouble | 54 |
| M08 | Reading the fine print | Pirates and bounty work → Reading the fine print | 54 |
| M09 | Under fire | Pirates and bounty work → Under fire | 47 |
| M10 | Your guns | Pirates and bounty work → Your guns | 48 |
| M11 | Fabrication | The screens, one by one → The fabricator | 23 |
| M12 | After the fight | Pirates and bounty work → After the fight | 50 |
| M13 | Keeping records | The screens, one by one → The Ship's Log; The screens, one by one → Records and the Most Wanted | 28, 30 |
| M14 | Almost there | Pirates and bounty work → Almost there | 55 |
| M15 | How often pirates appear | Pirates and bounties → How often pirates appear | 93 |
| M16 | Old acquaintances | Pirates and bounties → Old acquaintances | 95 |
| M17 | Work and wages | Pirates and bounties → Work and wages | 95 |
| M18 | Threat levels | Pirates and bounties → Threat levels | 95 |
| M19 | Final approach | Pirates and bounties → Final approach | 96 |

## Other corrections

- **Scanning a fork.** The old manual said a good scan reports both lanes. Checked in the game: a partial scan sees only the fork. Only a clean one sees past it. Corrected in five places.
- **Out of date:** the days a fight and its aftermath take, the delivery estimate, the old Mars day in one picture, two recipes missing from another, when Records opens and what it clears.
- **Spoilers and inside references removed:** the black market's gun chances, where the cannon's blueprint hides, ruling numbers, file names and a commit number.
- **New in the contents:** "Pirates and bounty work" in the player guide, "Pirates and bounties" behind the curtain.

## Diagrams and fonts

There were 29 diagrams, drawn by a script fetched from jsDelivr every time the page opened; offline they were missing. There are now **31**: the 29, plus "Who gets the stop" and "The life of a warrant". Five of the old ones were updated.

They are drawn ahead of time and sit inside the page as vector pictures. Each has a description and a version in words. The two fonts came from Google; they are now beside the page with their licences. The page has no script and asks the internet for nothing. Mermaid (MIT licence) is used only when the manual is built, and is credited at the foot. The game gained no dependency.

## The PDF

| | Before | Now |
|---|---:|---:|
| Pages | 97 | 102 |
| Size | 10.3 MB | 17.9 MB |
| Pictures | 48 | 64 |
| Diagrams | 29 | 31 |
| Outline entries | 0 | 140 |
| Lines of text that read backwards | 842 | 0 |

- **Search works now.** In the live PDF most of the text comes out backwards when searched or copied. The cause was the Mac system font. The PDF uses Helvetica for its text instead; the web page keeps its own.
- **Layout:** the contents fit on page 1, headings stay with their text, table rows stay whole and headings repeat, no diagram runs off its page, and the part titles no longer sit alone on a page.
- **Size:** the new pictures are stored without loss, which is most of the extra 7.6 MB.

## Tests

Only the documentation was tested, as instructed.

- **Manual:** 360 of 360 checks. Chromium and Firefox, from a server and from disk, four window sizes, everything outside blocked.
- **First run:** 30 of 90 failed in each of the four. One real fault (repeated ids in diagrams, fixed) and two mistakes in the test. [Details](results/phase4a/tests.txt).
- **Caught on the way:** three links in the first new PDF contained a folder path of the computer it was built on. Fixed before anything was published, and the build now refuses to make such a file.
- **README:** every link and picture found.

## Differences between the documents and the game

Not changed, for your decision or for later:

1. **The fork's map card says "Scan to identify the lane"**, but at the fork it is too late: the scan has to be made one stop earlier. The manual explains it. The card's wording is game text.
2. **The game page still loads its two fonts from Google.** Offline it falls back to plainer ones. Older than this work.
3. **The Ship's Log bounties header** runs onto two lines at stations with a very long name. Cosmetic.
4. **The approved package** is no longer where it was on the desktop. The approved text was taken from the copy read earlier in this work.

## Phase 4B: ready to start

| | |
|---|---|
| Candidate | `771c4ffc66999751a027c08ff528bbe28332743f`, local, 4 commits after the approved gameplay |
| Changed since the gameplay commit | 38 files, all documentation: README, manual, pictures, fonts, PDF |
| Game files changed | 0 |
| Disk bundle | Current, 35 of 35 |

**Order and time.** The two full suites, one after the other, took 72 minutes in Chromium and 92 in Firefox on 29 December. Run in parallel groups on the combat effects release, both finished in 26.

1. **The four known misses first.** Two weapon checks compare with a production version that had no guns yet, so the test's expectation is out of date. Two effect checks are off by one pixel of rounding. Both need your approval to change the tests.
2. **Code, data and bundle checks.**
3. **Full suites in Chromium and Firefox.** Save migration, five guns, ship exteriors, combat effects, 35 pirates, warrants, keyboard and window sizes are part of them or of the pirate tests.
4. **Pirate and bounty tests** from a server and from disk in both browsers.
5. **Performance and offline play**, by themselves, so nothing disturbs the timing.

Not started: 4B, any pull request, merge or release.
