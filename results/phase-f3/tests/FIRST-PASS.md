# First-pass failures and reruns

Nothing was dropped. None of these is a fault of the game or the manual, and no game code was changed because of them.

| Check | First pass | Cause | Rerun |
|---|---|---|---|
| New supply test, corrected build, first draft ([output](first-pass-permanent-test.txt)) | 78 passed, 1 failed | Test fault: the crew of one case was still dead in the next | Each case now starts with a healthy crew: 79 of 79 in both browsers |
| Fabricator, Firefox ([output](first-pass-fabricator-firefox.txt)) | Stopped on a 5-second limit | Timing: up to six other browser tests were running | Alone: 80 of 80, three times out of three |
| Mishaps, Firefox ([output](first-pass-mishaps-firefox.txt)) | 23 passed, 1 failed | Chance: the check draws 400 random mishaps and wants a clear gap between two shares. This draw had 28% against 40%, in the right direction but not wide enough. Older test, code not touched | Alone: 24 of 24, three times on the corrected build and three times on the previous one |
| Manual reading check, Chromium over HTTP ([output](first-pass-manual-chromium-http.txt)) | 207 passed, 1 failed, twice, at two different widths | Environment: the simple test server refused a connection (`ERR_CONNECTION_RESET`, `ERR_SOCKET_NOT_CONNECTED`). It keeps five waiting connections | With room for 128: 208 of 208, three times out of three. Same files from disk, and Firefox over HTTP: clean at the first try |
| Integrity check | 47 passed, 1 failed | Test fault: it wanted more than 20 untouched engine files, and three more files are changed now | Exact number set (19): 48 of 48 |
| A control run of the title-overlay check | Did not start | It was pointed at a server that was not running | Address given: see [the controls](title-overlay-negative-controls.txt) |
