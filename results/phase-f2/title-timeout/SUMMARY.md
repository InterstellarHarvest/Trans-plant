# The private title-screen tests

**Fault:** both tests waited for the title picture without any time limit. A picture that never settled hung the run for good, silently. It had not been corrected before.
**Now:** the wait ends after 30 s (a whole run after 15 min), the test fails, closes its browser, and says what the page showed. Only the tests changed, not the game.

| Run | Chromium | Firefox |
|---|---|---|
| Title menu | 80 of 80, 126 s | 80 of 80, 138 s |
| Title overlay | 134 of 135, 360 s | 134 of 135, 403 s |
| Control: a picture that never settles (limit 5 s) | stops in 6 s, fails as it must | 8 s |
| Control, overlay test | 8 s | not run |
| Control: whole-run limit (6 s) | 7 s | not run |

The one overlay failure is old and not from this work: the test still expects two notes that were removed from the repository earlier on purpose. It was left as it is.
