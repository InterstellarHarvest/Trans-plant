# Trans-Plant Phase H: the handbook from inside the game

**Ready for visual review. Nothing is merged or released: the candidate is a local branch, and the live game is unchanged.**

A HANDBOOK button on the title screen and one in the pause menu (the Bridge Terminal) open the web manual, at the Captain's Handbook, in a new tab. The game is not touched: a voyage is still paused when you come back.

## Look here first

**Title screen, before and after** ([Firefox](results/phase-h/screenshots/compare-title-firefox.jpg))
![Title screen before and after](results/phase-h/screenshots/compare-title-chromium.jpg)

**The display close up, without and with a saved voyage** ([Firefox](results/phase-h/screenshots/compare-title-closeup-firefox.jpg))
![The title's display before and after](results/phase-h/screenshots/compare-title-closeup-chromium.jpg)

**Pause menu, before and after** ([Firefox](results/phase-h/screenshots/compare-pause-firefox.jpg))
![Pause menu before and after](results/phase-h/screenshots/compare-pause-chromium.jpg)

## All pictures
Each is the game itself; the window is exactly the game.

| | Picture | Chromium | Firefox |
|---|---|---|---|
| 1 | Title, live version | [view](results/phase-h/screenshots/01-title-before-chromium.jpg) | [view](results/phase-h/screenshots/01-title-before-firefox.jpg) |
| 2 | Title, no saved voyage | [view](results/phase-h/screenshots/02-title-no-save-chromium.jpg) | [view](results/phase-h/screenshots/02-title-no-save-firefox.jpg) |
| 3 | Title, saved voyage | [view](results/phase-h/screenshots/03-title-saved-voyage-chromium.jpg) | [view](results/phase-h/screenshots/03-title-saved-voyage-firefox.jpg) |
| 4 | Title, pointer on HANDBOOK | [view](results/phase-h/screenshots/04-title-hover-chromium.jpg) | [view](results/phase-h/screenshots/04-title-hover-firefox.jpg) |
| 5 | Title, keyboard on HANDBOOK | [view](results/phase-h/screenshots/05-title-keyboard-focus-chromium.jpg) | [view](results/phase-h/screenshots/05-title-keyboard-focus-firefox.jpg) |
| 6 | Title, 960 × 640 | [view](results/phase-h/screenshots/06-title-smallest-960x640-chromium.jpg) | [view](results/phase-h/screenshots/06-title-smallest-960x640-firefox.jpg) |
| 7 | Pause menu, live version | [view](results/phase-h/screenshots/07-pause-before-chromium.jpg) | [view](results/phase-h/screenshots/07-pause-before-firefox.jpg) |
| 8 | Pause menu, over the cockpit | [view](results/phase-h/screenshots/08-pause-over-cockpit-chromium.jpg) | [view](results/phase-h/screenshots/08-pause-over-cockpit-firefox.jpg) |
| 9 | Pause menu, over combat | [view](results/phase-h/screenshots/09-pause-over-combat-chromium.jpg) | [view](results/phase-h/screenshots/09-pause-over-combat-firefox.jpg) |
| 10 | Pause menu, pointer on HANDBOOK | [view](results/phase-h/screenshots/10-pause-hover-chromium.jpg) | [view](results/phase-h/screenshots/10-pause-hover-firefox.jpg) |
| 11 | Pause menu, keyboard on HANDBOOK | [view](results/phase-h/screenshots/11-pause-keyboard-focus-chromium.jpg) | [view](results/phase-h/screenshots/11-pause-keyboard-focus-firefox.jpg) |
| 12 | Pause menu, 960 × 640 | [view](results/phase-h/screenshots/12-pause-smallest-960x640-chromium.jpg) | [view](results/phase-h/screenshots/12-pause-smallest-960x640-firefox.jpg) |
| 13 | The handbook, opened from the title | [view](results/phase-h/screenshots/13-handbook-from-title-chromium.jpg) | [view](results/phase-h/screenshots/13-handbook-from-title-firefox.jpg) |
| 14 | The handbook, opened from the pause menu | [view](results/phase-h/screenshots/14-handbook-from-pause-chromium.jpg) | [view](results/phase-h/screenshots/14-handbook-from-pause-firefox.jpg) |
| 15 | Back in the game, still paused | [view](results/phase-h/screenshots/15-still-paused-after-return-chromium.jpg) | [view](results/phase-h/screenshots/15-still-paused-after-return-firefox.jpg) |

The pause menu covers the whole game, so 8 and 9 look alike: [the screens behind them](results/phase-h/screenshots/pause-states.jpg). Other window sizes: [title](results/phase-h/screenshots/sizes-title.jpg), [pause menu](results/phase-h/screenshots/sizes-pause.jpg). The open tabs, and the voyage before and after: [Chromium](results/phase-h/checks/tabs-and-state-chromium.txt), [Firefox](results/phase-h/checks/tabs-and-state-firefox.txt).

## Identity

| | Commit | Tree |
|---|---|---|
| Live version | `198adc1931d7f746eefcd567786795da72a30df4` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |
| Candidate (local only) | `6a92fce51559dfc86b2522643216f82b7a4943bc` | `c426dfd82b98d861c5850c3e601221d9906a29d6` |

Four files change, 49 lines added and 9 removed: `index.html`, `resources/shared.js`, and the title menu's `menu.css` and `menu.js` ([the whole change](results/phase-h/checks/production.diff)). No rule, number, save, encounter, picture, font or manual file changes. Both PDFs are the approved ones (`09444467…`, `9dfceafc…`).

## What changed
- **Title.** HANDBOOK is the fourth button, under RECORDS, always lit. To fit four on the painted display the buttons are 37 px high instead of 45, with 7 px between them instead of 10. The lettering is the same size. Its hint, "Open the Captain's Handbook in a new tab.", shows on SHIP STATUS like the others.
- **Pause menu.** HANDBOOK sits between HELP and QUIT. There was room; nothing else moved but QUIT, one place down. It uses the existing book icon that SHIP'S LOG also has.
- **If a browser refuses the tab,** the game stays as it is, and the pause menu's panel always says what to do. It never claims that a tab was blocked.

## Checks
[Chromium, 253 of 253](results/phase-h/checks/buttons-chromium.txt) · [Firefox, 253 of 253](results/phase-h/checks/buttons-firefox.txt), with the browsers' own pop-up blockers on.

- **Paused and unchanged** in eleven places: cockpit, ship leaving, station with a warrant, fork, encounter, warrant target in sight, combat, mining, salvage, hull breach, and setup. The whole voyage, every stored save and record, the choices on screen and the clocks are compared before and after, then the game is resumed and played on.
- **Keys and mouse:** click, double-click (one tab), Enter, Space, arrows, Tab, and return to the game.
- **Where it works:** a plain server, two nested folders, and straight from disk, all with the internet refused.
- **Seven window sizes,** from 960 × 640 to 1920 × 1080.
- **The handbook:** it opens at its top; contents, shortcuts, an illustration, a diagram, Behind the Curtain and both PDFs answer.
- **[Existing title, pause, save and records checks](results/phase-h/checks/regression.txt)** pass. The complete regression suites were not run.

**First-pass failures.** Most came from the new checks themselves: a portrait list that only the deployment makes was missing locally, a check looked at a contents link before the page had finished gliding to it, and two games draw moving specks or change an idle remark during any pause, in the live version too. One existing check expected the old 10 px gap. One Firefox run of the save check stopped because its random casualty roll killed the captain, which ends a voyage by the rules; on a second run it passed 73 of 73, as did the live version.

## Found on the way, not changed
- In the pause menu, Tab to an item and then Enter presses the highlighted item (usually RESUME), not the one reached by Tab. The live version does this. HANDBOOK is handled, so it opens the handbook; the other items are as before.
- While mining is paused, the companion can still change its idle remark. It is words only.
