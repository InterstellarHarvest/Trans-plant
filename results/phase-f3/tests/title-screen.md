# Title-screen tests

Run alone, one test at a time per browser, all browsers silent.

| Test | Chromium | Firefox |
|---|---|---|
| Title menu | 80 of 80, 111 s | 80 of 80, 136 s |
| Title overlay | 137 of 137, 349 s | 137 of 137, 382 s |
| A picture that never arrives (control) | menu: stops after its 5-second test limit and says what it waited for | overlay: the same |

**The obsolete expectation.** The overlay test still expected `README.txt` and `artwork-manifest.json` among the menu's code files. Both were working notes. They left the repository on purpose on 2026-12-20, when it was cut down to the files the game runs from (`b6fbaf5`). The game never loaded them.

**Now** it checks three things: the release holds exactly the four menu files the game runs; a working copy holds nothing else there except those two local notes; and the notes are not in the release, nor named by the menu code.

**Controls**, on a throw-away copy ([output](title-overlay-negative-controls.txt)): a note put back into the release, an unknown file (on disk, and in the release), a missing run file and menu code that loads a removed note are each caught. The release as it is, and a folder with the two ignored notes, pass.
