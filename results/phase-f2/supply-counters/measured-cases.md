# Supply counters: 45 measured cases

Chromium; 24 of them repeated in Firefox with the same results. "Without the old count" is the same case started with the counter at 0.

| Supply | Case | Days counted before | Days supplied / without | Counter after | Outcome | Without the old count | As meant |
|---|---|---|---|---|---|---|---|
| food | 1a empty throughout, one long span | 0 | 0 / 12 | 9 | survives |  | yes |
| food | 1b empty throughout, then one more day | 0 | 0 / 13 | 10 | **run ends** |  | yes |
| food | 2 refilled (USE), still positive next day | 9 | 1 / 0 | 0 | survives | 0, survives | yes |
| food | 3 refilled (USE), empty again within the next span | 1 | 15 / 9 | 10 | **run ends** | 9, survives | no |
| food | 4 refill covers 1 whole day(s) (+1 from an event), then runs out | 9 | 1 / 1 | 10 | **run ends** | 1, survives | no |
| food | 5a tiny refill (0.4 of a day), 1 day | 9 | 0 / 1 | 10 | **run ends** | 1, survives | ambiguous (matches supplied-day only) |
| food | 5b tiny refill (0.4 of a day), count 1, 2 days | 1 | 0 / 2 | 3 | survives | 2, survives | ambiguous (matches supplied-day only) |
| food | 6a exactly zero at the end of the span | 9 | 3 / 0 | 9 | survives | 0, survives | no |
| food | 6b exactly zero, then one dry day | 9 | 3 / 1 | 10 | **run ends** | 1, survives | no |
| food | 7 one short of the limit, refilled (USE), one dry day at the end of a long span | 9 | 15 / 1 | 10 | **run ends** | 1, survives | no |
| food | 8 as 7, saved and reloaded after the refill | 9 | 15 / 1 | 10 | **run ends** | 1, survives | no |
| food | 9 as 7, canister bought at a market | 9 | 15 / 1 | 10 | **run ends** | 1, survives | no |
| food | 10a as 7, the same days one at a time | 9 | 14 / 2 | 2 | survives | 2, survives | yes |
| food | 10b small refill, same days: one span | 8 | 1 / 2 | 10 | **run ends** | 2, survives | no |
| food | 10c small refill, same days: one at a time | 8 | 1 / 2 | 2 | survives | 2, survives | yes |
| water | 1a empty throughout, one long span | 0 | 0 / 7 | 4 | survives |  | yes |
| water | 1b empty throughout, then one more day | 0 | 0 / 8 | 5 | **run ends** |  | yes |
| water | 2 refilled (USE), still positive next day | 4 | 1 / 0 | 0 | survives | 0, survives | yes |
| water | 3 refilled (USE), empty again within the next span | 1 | 26 / 4 | 5 | **run ends** | 4, survives | no |
| water | 4 refill covers 2 whole day(s) (+1 from an event), then runs out | 4 | 2 / 1 | 5 | **run ends** | 1, survives | no |
| water | 5a tiny refill (0.4 of a day), 1 day | 4 | 0 / 1 | 5 | **run ends** | 1, survives | ambiguous (matches supplied-day only) |
| water | 5b tiny refill (0.4 of a day), count 1, 2 days | 1 | 0 / 2 | 3 | survives | 2, survives | ambiguous (matches supplied-day only) |
| water | 6a exactly zero at the end of the span | 4 | 5 / 0 | 4 | survives | 0, survives | no |
| water | 6b exactly zero, then one dry day | 4 | 5 / 1 | 5 | **run ends** | 1, survives | no |
| water | 7 one short of the limit, refilled (USE), one dry day at the end of a long span | 4 | 26 / 1 | 5 | **run ends** | 1, survives | no |
| water | 8 as 7, saved and reloaded after the refill | 4 | 26 / 1 | 5 | **run ends** | 1, survives | no |
| water | 9 as 7, canister bought at a market | 4 | 26 / 1 | 5 | **run ends** | 1, survives | no |
| water | 10a as 7, the same days one at a time | 4 | 26 / 1 | 1 | survives | 1, survives | yes |
| water | 10b small refill, same days: one span | 3 | 2 / 2 | 5 | **run ends** | 2, survives | no |
| water | 10c small refill, same days: one at a time | 3 | 2 / 2 | 2 | survives | 2, survives | yes |
| o2 | 1a empty throughout, one long span | 0 | 0 / 5 | 2 | survives |  | yes |
| o2 | 1b empty throughout, then one more day | 0 | 0 / 6 | 3 | **run ends** |  | yes |
| o2 | 2 refilled (USE), still positive next day | 2 | 1 / 0 | 0 | survives | 0, survives | yes |
| o2 | 3 refilled (USE), empty again within the next span | 1 | 25 / 2 | 3 | **run ends** | 2, survives | no |
| o2 | 4 refill covers 3 whole day(s) (+2 from an event), then runs out | 2 | 3 / 1 | 3 | **run ends** | 1, survives | no |
| o2 | 5a tiny refill (0.4 of a day), 1 day | 2 | 0 / 1 | 3 | **run ends** | 1, survives | ambiguous (matches supplied-day only) |
| o2 | 5b tiny refill (0.4 of a day), count 1, 2 days | 1 | 0 / 2 | 3 | **run ends** | 2, survives | ambiguous (matches supplied-day only) |
| o2 | 6a exactly zero at the end of the span | 2 | 2 / 0 | 2 | survives | 0, survives | no |
| o2 | 6b exactly zero, then one dry day | 2 | 2 / 1 | 3 | **run ends** | 1, survives | no |
| o2 | 7 one short of the limit, refilled (USE), one dry day at the end of a long span | 2 | 25 / 1 | 3 | **run ends** | 1, survives | no |
| o2 | 8 as 7, saved and reloaded after the refill | 2 | 25 / 1 | 3 | **run ends** | 1, survives | no |
| o2 | 9 as 7, canister bought at a market | 2 | 25 / 1 | 3 | **run ends** | 1, survives | no |
| o2 | 10a as 7, the same days one at a time | 2 | 25 / 1 | 1 | survives | 1, survives | yes |
| o2 | 10b small refill, same days: one span | 1 | 3 / 2 | 3 | **run ends** | 2, survives | no |
| o2 | 10c small refill, same days: one at a time | 1 | 3 / 2 | 2 | survives | 2, survives | yes |
