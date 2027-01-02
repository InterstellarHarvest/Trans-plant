# Trans-Plant Phase H.2: the HANDBOOK icon and the pause menu by keyboard

**Ready for visual review. Nothing is merged or released: the candidate is a local branch, and the live game is unchanged.** It follows [Phase H](PHASE-H.md), whose buttons, wording and layout are as approved.

## Look here first

**SHIP'S LOG and HANDBOOK, enlarged 12 times** (every square is one pixel of the picture)
![The open book of SHIP'S LOG beside the closed book of HANDBOOK](results/phase-h2/screenshots/04-log-and-handbook-enlarged-12x.png)

**The pause menu, before and after** ([Firefox](results/phase-h2/screenshots/09-compare-pause-firefox.jpg))
![Pause menu before and after](results/phase-h2/screenshots/09-compare-pause-chromium.jpg)

**The keyboard, before and after** ([Firefox](results/phase-h2/screenshots/compare-keyboard-focus-firefox.jpg))
![Tab to SETTINGS and Enter, before and after](results/phase-h2/screenshots/compare-keyboard-focus-chromium.jpg)

**Arrows, Tab and Shift+Tab in motion** (the key pressed is named above the picture)
![A walk through the pause menu by keyboard](results/phase-h2/screenshots/keyboard-walk.gif)

## What changed
1. **The icon.** A closed, upright book: spine, three lines on the cover, page edge, and a small ribbon. It is 32 × 32 pixels, in the one flat tone all the pause icons use; the game colours it. SHIP'S LOG keeps its open book, untouched and now to itself.
2. **The keyboard.** The menu kept its own idea of the chosen item and the browser kept another. The arrows moved one, Tab moved the other, and Enter always obeyed the first. So Tab to SETTINGS, then Enter, pressed RESUME. Now there is one: what has the keyboard focus is what is lit, and Enter and Space press that and nothing else.

How it works now:
- **Tab** goes to an item, then through the buttons of its panel, then to the next item. **Shift+Tab** goes back the same way. Past either end it comes round by ESC ✕.
- **Up and Down** go straight from item to item, from wherever you are.
- **The mouse** lights what it points at, as before. Two items are never lit at once, and a mouse that lies still no longer takes the selection when the menu opens.
- **Reaching an item never does anything by itself.** The overwrite and load questions open on CANCEL, and Enter presses the button that has the focus. Before, Enter there meant yes whatever was in focus.
- **Holding a key** presses once.
- **The game behind** cannot be reached by keyboard while the menu is up. Before, Space could press NEW GAME behind the menu on the title screen. Closing the menu gives the focus back to where it was.

The special handling that Phase H added for HANDBOOK alone is gone; it is no longer needed.

## All pictures
Each is the game itself. The icon previews are enlarged without smoothing.

| | Picture | Chromium | Firefox |
|---|---|---|---|
| 1, 2 | The two icons at their own size | [log](results/phase-h2/screenshots/01-log-icon-native.png) | [handbook](results/phase-h2/screenshots/02-handbook-icon-native.png) |
| 3 | Both at the size the game draws them | [view](results/phase-h2/screenshots/03-log-and-handbook-at-game-size-chromium.png) | [view](results/phase-h2/screenshots/03-log-and-handbook-at-game-size-firefox.png) |
| 4 | Both enlarged 12 times | [view](results/phase-h2/screenshots/04-log-and-handbook-enlarged-12x.png) | |
| 5 | All eight at game size | [view](results/phase-h2/screenshots/05-icon-family-at-game-size-chromium.png) | [view](results/phase-h2/screenshots/05-icon-family-at-game-size-firefox.png) |
| 6 | All eight enlarged 8 times | [view](results/phase-h2/screenshots/06-icon-family-enlarged-8x.png) | |
| 7 | Pause menu, Phase H | [view](results/phase-h2/screenshots/07-pause-before-chromium.jpg) | [view](results/phase-h2/screenshots/07-pause-before-firefox.jpg) |
| 8 | Pause menu, now | [view](results/phase-h2/screenshots/08-pause-after-chromium.jpg) | [view](results/phase-h2/screenshots/08-pause-after-firefox.jpg) |
| 9 | Side by side | [view](results/phase-h2/screenshots/09-compare-pause-chromium.jpg) | [view](results/phase-h2/screenshots/09-compare-pause-firefox.jpg) |
| 10 | HANDBOOK chosen with the mouse | [view](results/phase-h2/screenshots/10-handbook-selected-chromium.jpg) | [view](results/phase-h2/screenshots/10-handbook-selected-firefox.jpg) |
| 11 | Pointer on HANDBOOK | [view](results/phase-h2/screenshots/11-handbook-hovered-chromium.jpg) | [view](results/phase-h2/screenshots/11-handbook-hovered-firefox.jpg) |
| 12 | HANDBOOK reached by Tab | [view](results/phase-h2/screenshots/12-handbook-by-tab-chromium.jpg) | [view](results/phase-h2/screenshots/12-handbook-by-tab-firefox.jpg) |
| 13 | HANDBOOK reached by the arrows | [view](results/phase-h2/screenshots/13-handbook-by-arrows-chromium.jpg) | [view](results/phase-h2/screenshots/13-handbook-by-arrows-firefox.jpg) |
| 14 | Smallest window, 960 × 640 | [view](results/phase-h2/screenshots/14-pause-960x640-chromium.jpg) | [view](results/phase-h2/screenshots/14-pause-960x640-firefox.jpg) |
| 15 | The fault: Tab on SETTINGS, RESUME lit | [view](results/phase-h2/screenshots/15-before-focus-mismatch-chromium.jpg) | [view](results/phase-h2/screenshots/15-before-focus-mismatch-firefox.jpg) |
| 16 | Now, Tab on SETTINGS | [view](results/phase-h2/screenshots/16-focus-settings-chromium.jpg) | [view](results/phase-h2/screenshots/16-focus-settings-firefox.jpg) |
| 17 | SAVE | [view](results/phase-h2/screenshots/17-focus-save-chromium.jpg) | [view](results/phase-h2/screenshots/17-focus-save-firefox.jpg) |
| 18 | LOAD | [view](results/phase-h2/screenshots/18-focus-load-chromium.jpg) | [view](results/phase-h2/screenshots/18-focus-load-firefox.jpg) |
| 19 | SHIP'S LOG | [view](results/phase-h2/screenshots/19-focus-ships-log-chromium.jpg) | [view](results/phase-h2/screenshots/19-focus-ships-log-firefox.jpg) |
| 20 | HELP | [view](results/phase-h2/screenshots/20-focus-help-chromium.jpg) | [view](results/phase-h2/screenshots/20-focus-help-firefox.jpg) |
| 21 | HANDBOOK | [view](results/phase-h2/screenshots/21-focus-handbook-chromium.jpg) | [view](results/phase-h2/screenshots/21-focus-handbook-firefox.jpg) |
| 22 | QUIT | [view](results/phase-h2/screenshots/22-focus-quit-chromium.jpg) | [view](results/phase-h2/screenshots/22-focus-quit-firefox.jpg) |
| 23 | A button in a panel: SLOT 2 | [view](results/phase-h2/screenshots/23-panel-control-focus-chromium.jpg) | [view](results/phase-h2/screenshots/23-panel-control-focus-firefox.jpg) |
| 24 | Back from the handbook, still paused | [view](results/phase-h2/screenshots/24-still-paused-after-return-chromium.jpg) | [view](results/phase-h2/screenshots/24-still-paused-after-return-firefox.jpg) |
| 25 | Title, saved voyage | [view](results/phase-h2/screenshots/25-title-saved-voyage-chromium.jpg) | [view](results/phase-h2/screenshots/25-title-saved-voyage-firefox.jpg) |
| 26 | Title, no saved voyage | [view](results/phase-h2/screenshots/26-title-no-save-chromium.jpg) | [view](results/phase-h2/screenshots/26-title-no-save-firefox.jpg) |
| | Overwrite question, opening on CANCEL | [view](results/phase-h2/screenshots/27-overwrite-question-chromium.jpg) | [view](results/phase-h2/screenshots/27-overwrite-question-firefox.jpg) |
| | SAVE, LOAD, HELP and QUIT by Tab, before and after | [view](results/phase-h2/screenshots/focus-all-items-chromium.jpg) | [view](results/phase-h2/screenshots/focus-all-items-firefox.jpg) |
| | Title screen, Phase H and now: the same | [view](results/phase-h2/screenshots/compare-title-chromium.jpg) | [view](results/phase-h2/screenshots/compare-title-firefox.jpg) |

What was lit and what had the focus in each picture: [Chromium](results/phase-h2/checks/pictures-chromium.txt), [Firefox](results/phase-h2/checks/pictures-firefox.txt).

## Identity

| | Commit | Tree |
|---|---|---|
| Live version | `198adc1931d7f746eefcd567786795da72a30df4` | `d597143d7d170386a9d5e15a7a7ab3d163eb26a7` |
| Phase H candidate | `6a92fce51559dfc86b2522643216f82b7a4943bc` | `c426dfd82b98d861c5850c3e601221d9906a29d6` |
| Phase H.2 candidate (local only) | `c66d26232f951f8474afa23fce75892f45504457` | `cfc334c9ae3a35cb3834b07d7b03e17f3d46004d` |

Four files change since Phase H: the new `handbook.png`, `resources/shared.js`, `resources/css/shared.css` (one hover rule gone, one line added) and the generated bundle for double-click launches, `engine/js/portable_data.js`. [The change since Phase H](results/phase-h2/checks/h2.diff) · [everything since the live version](results/phase-h2/checks/production.diff) (both leave out the generated bundle, which gained the new icon and nothing else).

Both PDFs are the approved ones (`09444467…`, `9dfceafc…`). The web manual, the other icons, and every rule, number, encounter and save format are unchanged.

## Checks

| | Chromium | Firefox |
|---|---|---|
| New keyboard and icon test | [178 of 178](results/phase-h2/checks/keyboard-chromium.txt) | [178 of 178](results/phase-h2/checks/keyboard-firefox.txt) |
| The same test on the Phase H candidate | [88 failures](results/phase-h2/checks/keyboard-on-phase-h-chromium.txt) | [93 failures](results/phase-h2/checks/keyboard-on-phase-h-firefox.txt) |
| Phase H's handbook test, not altered | 253 of 253 | 253 of 253 |
| Title menu · title screen | 80 · 137, all pass | 80 · 137, all pass |
| Menus and panels | 117 of 117 | 117 of 117 |

[All older tests that were repeated](results/phase-h2/checks/regression.txt), [first tries and what was wrong](results/phase-h2/checks/first-tries.txt).

- **The new test** uses real keys and a real mouse. It walks the whole menu both ways, mixes keys and mouse, presses every item by every route, and works every panel, including saving, overwriting, loading and quitting. Every browser it opens starts with empty storage of its own.
- **Paused and unchanged** while the menu is worked by keyboard: cockpit, station, encounter, aiming a gun in combat, and a running hull breach.
- **The icon** loads from a server, from nested folders and straight from disk with the internet refused, and is sharp and in line at seven window sizes from 960 × 640 to 1920 × 1080.

## For a decision later
- CANCEL on QUIT returns to the game, not to the pause menu. That is how the live game works, and it is not changed here.
- The game's other questions (launching, bounties) still take Enter as yes while CANCEL has the focus. They are outside this phase.
