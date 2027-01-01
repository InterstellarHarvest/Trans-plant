# Maintenance A: the game's fonts, served by the game

## Before
One Google Fonts stylesheet (Press Start 2P, VT323) and two preconnects in `index.html`. Offline, fallback fonts were drawn.

## After
- `resources/css/fonts.css` and eight woff2 files in `resources/fonts/`, with the two SIL OFL 1.1 licences. They are the files Google served (Press Start 2P v16, VT323 v18) with the same unicode ranges; the two Latin files are byte-identical to the manual's. Total about 34 KB.
- The game asks for both fonts at start and waits on neither.
- No layout rule changed. The manual is untouched and keeps its own two copies (about 12 KB duplicated).

## Checks
- Requests to outside hosts in the screen sweep: 3 before, 0 after.
- Cold start from disk with the browser offline, both browsers: all 8 faces load, no HTTP requests, boot 480 ms (Chromium) and 768 ms (Firefox).
- 39 screens, production with online fonts against the candidate with the network blocked: every visible text element has the same box (Chromium 2,125/2,125, Firefox 2,106/2,106). See `../../maintenance/comparisons/`.
  - *Correction, Phase F (2027-01-01):* seven of those 39 pictures (orders, hold, fabricator, growbay, map, both Ship's Log pages) had really caught the pause screen, and the black-market panel was not open, in both builds. The comparison was repeated in Phase F with each screen confirmed, and matches: see [PHASE-F.md](../../PHASE-F.md#correction-to-the-a-d-screen-comparison).
- Symbols outside the two fonts (arrows, stars, icons) use system fonts, as before.

## Most Wanted, all 35 captains
| Build | 960x640 to 1920x1080 |
|---|---|
| Candidate, HTTP and disk, both browsers | no name clipped (27 px spare at 960) |
| Production offline, both browsers | 5 clipped: Duchess Brine, Postmaster Rue, The Hon. Grub, The Continent, Soft Deadline |

Also checked: status stamps inside their tiles, lifetime totals, arrow keys reach all 35, Enter opens a file, all 35 file pages fit. The correct fonts resolve the clipping, so no layout correction was made.

With the font files blocked on purpose (Chromium), the game still starts without delay and falls back as it did offline.
