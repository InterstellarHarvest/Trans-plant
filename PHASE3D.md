# Pirates and the Bounty Board: phase 3D

| | |
|---|---|
| Under review (D4) | `integration/pirates-bounty-20261231` at `4347b01fc89ac2dfe95ed45204188f8529551eec` |
| Production (A) | `ebe675e2c489a6f7e431e7763114b7f9946be7ba`, unchanged |
| Also compared with | `0f6bc41a6049658e91f53d34f334d678a842c50e` (phase 3C, D1) and `d8d3028586f622b81f2e587dff72fd52b276d023` (phase 3B, D) |
| Reviewed before | [Phase 3C](PHASE3C.md), [3A and 3B](PHASE3.md), [1 and 2](REVIEW.md) |
| State | Local commits only. The integration branch is not pushed. Nothing is merged or deployed. |
| Done | The approved Mars deadline, its tests, and exactly 500 new voyages |
| Waiting for | Owner and PMO approval of the final balance |

Contents: [summary](#summary) · [the change](#the-change) · [tests](#tests) · [the study](#the-study) · [lateness and endings](#lateness-and-endings) · [projection](#the-projection-and-the-result) · [where the days went](#where-the-two-days-went) · [other effects](#survival-economy-and-other-effects) · [concerns](#every-concern-by-kind) · [recommendation](#recommendation) · [what is left](#what-is-left)

## Summary

1. **Mars is due on day 186, and nothing else changed.** The flight still takes 144 days of travel. Saved voyages keep the date they started with.
2. **Careful players are back where the live game has them.** The cautious player is late in 23 of 125 voyages: 35 before the change, 23 live.
3. **The total gain is smaller than projected.** Late voyages fall from 49.6% to 44.2%. Phase 3C's projection was 37.4%. The live game has 31.0%.
4. **The gap comes from hunters, by choice.** They take a few more warrants and use up the two days. Voyages without a warrant landed close to the projection.
5. **Hunting still costs what it did.** Hunters are late 64.5% of the time they arrive, and reach the top ending no more often than before.
6. **Survival and living crops did not move:** 91.6%, against 91.8% before and 92.4% live.
7. **No defect was found.** Recommendation: accept 186 as the final Mars deadline.

## The change

Commit `4347b01`, two files:

| File | Change |
|---|---|
| `modules/maps/map_rules.json` | Mars `base_days` 184 → **186**. `travel_days` stays **144**. |
| `engine/js/portable_data.js` | The same number in the copy used when the game is opened from disk, rebuilt by the usual tool |

Left is before, right is after.

![A new Mars voyage](phase3d/01_new_mars_voyage_before_after.jpg)
![Orders](phase3d/02_orders_before_after.jpg)
![A hunt at the last station: 3 days to spare, now 5](phase3d/03_last_station_hunt_before_after.jpg)
![The launch warning](phase3d/04_launch_before_after.jpg)
![Arriving on day 186: two days late before, on time now](phase3d/05_arrival_day_186_before_after.jpg)
![Arriving on day 189: still late](phase3d/06_arrival_day_189_before_after.jpg)

## Tests

| Browser | Over HTTP | From disk |
|---|---|---|
| Chromium | [156 of 156](results/phase3d/chromium_http.txt) | [156 of 156](results/phase3d/chromium_file.txt) |
| Firefox | [156 of 156](results/phase3d/firefox_http.txt) | [156 of 156](results/phase3d/firefox_file.txt) |

All on the first pass. [Older suites that read the date](results/phase3d/related_suites.txt) also pass: 1,578 checks in Chromium, 1,057 in Firefox. The full regression suites were not run, as instructed.

**The boundary.** 72 arrivals on days 183 to 190, with living and dead crops, an empty tank, a battered ship, a last interception, a wreck taken or left, and a retreat:

| Arrival day | Before (due 184) | Now (due 186) |
|---|---|---|
| 184 | on time | on time |
| 185 | 1 day late | on time |
| **186** | 2 days late | **on time** |
| **187** | 3 days late | **1 day late** |

Each arrival gives one report, one record and one notice. The score formula is the same. Two days are worth about one point.

- **Every screen agrees.** At 500 places and speeds, days left, days to spare and the "behind schedule" test all moved by exactly two. Days to fly did not move.
- **The flight is the same.** 12 voyages flown with either date matched in legs, days, fuel, supplies, crew and crop at all 229 stops.
- **Passing the deadline** during a launch, a salvage or an encounter is announced once.

**Older saves.** 13 real saves from the live game and phase 3C, and 5 new ones, were loaded 108 times. They cover departure, mid-voyage, the last leg, before and after the deadline, an active warrant, a pirate ahead, a hunt in sight, and Lunar and Interstellar. Each keeps its own date: a Mars voyage begun at 184 stays due on day 184. Finished records do not change.

## The study

Exactly 500 new Mars voyages, 125 of each simulated player, on the seeds, ships, crews and players of phases 3B and 3C.

- **Run:** 21:08:07 to 21:17:26 on 2026-12-31, 9 minutes 19 seconds. No errors, retries or restarts.
- **Valid:** all 500. No duplicate or missing seed, the same start as the other columns in every set, gold and days balance. [All checks](results/phase3d/integrity.txt)
- **Only the date differs.** 32 phase 3C voyages flown on the new build with the date put back to 184 came out the same in every field. 24 of the new ones, flown again, did too. Neither set is counted.

[Method and limits](results/phase3d/methodology.md) · [tables](results/phase3d/tables.md) · [every outcome](results/phase3d/tables_all_outcomes.md)

## Lateness and endings

500 voyages in each column. Differences are in points, with 95% intervals. **Bold** differences are clear of chance.

| | A live | D phase 3B | D1 day 184 | **D4 day 186** | D4 − D1 | D4 − A | D4 − D |
|---|---|---|---|---|---|---|---|
| Arrived, all with a living crop | 92.4% (462) | 90.4% (452) | 91.8% (459) | **91.6%** (458) | −0.2 (−2.8 to 2.4) | −0.8 (−4.1 to 2.5) | +1.2 (−1.9 to 4.3) |
| On time, of all voyages | 61.4% (307) | 42.4% (212) | 42.2% (211) | **47.4%** (237) | **+5.2** (0.9 to 9.5) | **−14.0** (−19.4 to −8.6) | **+5.0** (0.5 to 9.5) |
| Late, of all voyages | 31.0% (155) | 48.0% (240) | 49.6% (248) | **44.2%** (221) | **−5.4** (−10.0 to −0.8) | **+13.2** (7.8 to 18.6) | −3.8 (−8.7 to 1.1) |
| Late, of arrivals | 33.5% (155/462) | 53.1% (240/452) | 54.0% (248/459) | **48.3%** (221/458) | | | |
| MADE IT (top ending) | 47.2% (236) | 30.6% (153) | 32.2% (161) | **34.6%** (173) | +2.4 (−1.0 to 5.8) | **−12.6** (−17.1 to −8.1) | **+4.0** (0.6 to 7.4) |
| MOSTLY MADE IT | 40.2% (201) | 44.0% (220) | 43.8% (219) | **43.8%** (219) | 0.0 | +3.6 | −0.2 |
| BARELY MADE IT | 5.0% (25) | 15.8% (79) | 15.6% (78) | **13.2%** (66) | −2.4 (−5.9 to 1.1) | **+8.2** (4.9 to 11.5) | −2.6 |
| Arrival day, mean (median) | 182.7 (182) | 185.8 (185) | 185.8 (185) | **187.1** (186) | | | |

**By player**, of 125 voyages each:

| | | A live | D | D1 | **D4** | D4 − D1 | D4 − A |
|---|---|---|---|---|---|---|---|
| **Cautious** | Late | 23 | 35 | 35 | **23** | **−9.6** (−17.4 to −1.8) | 0.0 (−8.0 to 8.0) |
| never hunts | Arrived | 112 | 115 | 115 | **121** | +4.8 (−1.0 to 10.6) | **+7.2** (0.8 to 13.6) |
| | MADE IT | 65 | 60 | 60 | **67** | +5.6 (−2.2 to 13.4) | +1.6 (−7.0 to 10.2) |
| **Typical** | Late | 32 | 57 | 60 | **52** | −6.4 (−18.1 to 5.3) | **+16.0** (3.9 to 28.1) |
| | Arrived | 115 | 114 | 114 | **112** | −1.6 (−6.6 to 3.4) | −2.4 (−8.9 to 4.1) |
| | MADE IT | 55 | 34 | 37 | **40** | +2.4 (−4.8 to 9.6) | **−12.0** (−19.9 to −4.1) |
| **Aggressive** | Late | 54 | 87 | 92 | **92** | 0.0 (−8.9 to 8.9) | **+30.4** (19.0 to 41.8) |
| | Arrived | 118 | 108 | 115 | **109** | −4.8 (−11.0 to 1.4) | **−7.2** (−14.3 to −0.1) |
| | MADE IT | 47 | 15 | 20 | **15** | −4.0 (−10.5 to 2.5) | **−25.6** (−34.2 to −17.0) |
| **Weapon-study player** | Late | 46 | 61 | 61 | **54** | −5.6 (−13.4 to 2.2) | +6.4 (−4.0 to 16.8) |
| never hunts | Arrived | 117 | 115 | 115 | **116** | +0.8 (−2.7 to 4.3) | −0.8 (−6.9 to 5.3) |
| | MADE IT | 69 | 44 | 44 | **51** | +5.6 (0.0 to 11.2) | **−14.4** (−24.5 to −4.3) |

**By what the voyage did**, late of arrivals:

| | A live | D1 | **D4** |
|---|---|---|---|
| No warrant and no fight | 26.7% | 32.5% | **22.8%** |
| No fight | 26.7% | 34.8% | **26.4%** |
| No warrant | 33.5% | 44.1% | **35.7%** (92/258) |
| One warrant | – | 68.7% | **65.5%** |
| Two warrants or more | – | 65.7% | **63.7%** |

These groups are made of whoever chose each way, so they hold different voyages in each column, and the live column holds every player. The fairer test follows the same voyages through. For the 282 that took no warrant in D1, late arrivals go from 40.8% of voyages to **35.1%** (−5.7, −11.2 to −0.1). The same 282 are 29.1% late on the live game (+6.0, −0.5 to 12.6).

- **When the deadline goes by.** It had passed before the last station in 63 of the 221 late voyages (72 of 248 before). In 189 of them the ship was simply flying a leg when it passed, in 24 a scene was on, and in 2 a hunt.
- **Days gained at the edge.** 79 voyages arrived on day 185 or 186. All are on time now and would have been late before.

## The projection and the result

Phase 3C recounted its recorded voyages with the later date and the same choices. It called that the most the change could give.

| Late voyages | D1 as flown | D1 recounted at day 186 | **D4 as flown** | Flown − recounted, points |
|---|---|---|---|---|
| Cautious | 35 | 26 | **23** | −2.4 (−9.2 to 4.4) |
| Typical | 60 | 37 | **52** | **+12.0** (0.7 to 23.3) |
| Aggressive | 92 | 75 | **92** | **+13.6** (3.6 to 23.6) |
| Weapon-study | 61 | 49 | **54** | +4.0 (−3.2 to 11.2) |
| **All** | 248 | 187 (37.4%) | **221** (44.2%) | **+6.8** (2.3 to 11.3) |
| A warrant in either flight | – | 104 of 234 | **132** | **+12.0** (4.2 to 19.8) |
| No warrant in either | – | 83 of 266 | **89** | +2.3 (−2.7 to 7.3) |

**The projection was too hopeful by about half.** It held for voyages without a warrant and failed for hunters.

## Where the two days went

Among the 436 voyages that arrived both times, D4 took 1.4 ±0.5 days longer: 0.9 for the cautious player, 1.5 typical, 2.4 aggressive, 0.8 weapon-study.

| What changed, D4 − D1 | |
|---|---|
| Warrants taken, a voyage | 0.72 → 0.79 (+0.07 ±0.05). Typical: +0.18 ±0.12, almost all interceptions |
| Mining, salvage and foraging days | +0.45 ±0.16. Cautious: +1.04 ±0.34 |
| Days given to hunts | +0.14 ±0.21. Typical: +0.46 ±0.43 |
| Wrecks salvaged after fights, HOSTILE lanes, stations traded at | No clear change |
| "Behind schedule" in force when a scene is drawn | 19.8% → 16.0% |

**The first thing that differed in each pair of voyages:**

| | Voyages |
|---|---|
| Nothing, the same to the end | 155 |
| More optional work at a stop | 137 |
| A "behind schedule" scene no longer came up | 119 |
| A warrant taken that was not before | 44 |
| Another answer in a scene | 24 |
| Other | 21 |

**What became of the 500:**

| | Voyages | Example (player: before → now) |
|---|---|---|
| On time now, by the date alone | 62 | |
| On time now, having used some of the time | 3 | |
| Late both times | 165, of them 76 aggressive | |
| On time before, late now | 43 | 73 typical: day 177 → 188 after a new warrant. 84 cautious: day 168 → 190 after more work at stops |
| Arrived before, lost now | 23 | 258 aggressive: a new warrant, then the hull gave out on day 156 |
| Lost before, arrived now | 22 | 28 cautious: thirst on day 149 → top ending on day 186 |
| On time both times | 163 | |
| Lost both times | 19 | |

Once a voyage makes one different choice its later dice differ as well, so single examples swing widely both ways.

**No exploit and no runaway hunting.** Hunters take slightly more warrants, earn the same from each (77 → 78 gold a hunting voyage) and arrive late about as often (67.2% → 64.5% of arrivals). 50 of the 92 late aggressive voyages, and 31 of the 52 typical ones, would have been on time without the days they gave to hunts.

## Survival, economy and other effects

| A voyage, on average | A live | D1 | **D4** | D4 − D1 |
|---|---|---|---|---|
| Crop health at the end | 89.9 | 89.3 | **90.0** | +0.7 ±1.0 |
| Hull at the end | 81.9 | 73.2 | **73.1** | 0.0 ±1.4 |
| Crew at the end | 1.86 | 1.82 | **1.82** | 0.00 ±0.03 |
| Crew health lost in fights | 0.3 | 2.2 | **1.8** | −0.4 ±1.5 |
| Fuel / food / water / air at the end | 77 / 73 / 54 / 33 | 75 / 73 / 53 / 34 | **76 / 72 / 54 / 34** | none clear |
| Gold: start / most / end | 54 / 99 / 15 | 54 / 106 / 15 | **54 / 111 / 16** | 0 / **+4.9** ±1.7 / +1.0 ±1.8 |
| Gold earned | 141 | 161 | **169** | **+8.1** ±4.3 |
| … warrants | 0 | 33.7 | **35.7** | none clear |
| … loot and gifts from pirates | 4.2 | 6.1 | **6.0** | none clear |
| … materials sold | 109 | 95 | **101** | **+6.0** ±2.6 |
| Natural pirate meetings | 0.99 | 1.92 | **1.89** | −0.03 ±0.08 |
| Hunts met / last approach | 0 / 0 | 0.70 / 0.21 | **0.77 / 0.21** | **+0.07** ±0.05 / 0.00 |
| Mystery scenes | 0.70 | 0.66 | **0.71** | +0.06 ±0.06 |
| All other scenes, mysteries included | 15.8 | 15.9 | **15.9** | 0.0 ±0.2 |

| Share of voyages | A live | D1 | **D4** | D4 − D1 |
|---|---|---|---|---|
| Any upgraded gun | 18.8% | 32.0% | **35.4%** | **+3.4** ±2.5 |
| … and fired it | 4.8% | 18.0% | **19.8%** | +1.8 ±2.4 |
| Genuine Twin | 11.2% | 27.8% | **29.0%** | +1.2 ±2.4 |
| Blueprint | 10.8% | 14.4% | **12.8%** | −1.6 ±2.5 |
| Genuine cannon, built ones included | 2.0% | 2.6% | **3.8%** | +1.2 ±1.2 |
| Black-market Twin / cannon | 6.2% / 0.8% | 2.8% / 1.0% | **4.6% / 2.2%** | **+1.8** ±1.4 / **+1.2** ±1.1 |

**Voyages lost, of 500:** 38 live, 41 in D1, 42 in D4.

| | Captain | Thirst | Hunger | Hull | Mutiny | Air | No crew |
|---|---|---|---|---|---|---|---|
| A live | 10 | 19 | 6 | 0 | 2 | 0 | 1 |
| D1 | 9 | 13 | 4 | 10 | 2 | 2 | 1 |
| **D4** | 12 | 8 | 8 | 8 | 3 | 2 | 1 |

- **Aggressive arrivals, 115 → 109, are within chance.** The 16 losses are spread over six causes, and the hull accounts for 6 of them, 5 before. Against live they are just clear of chance (−7.2), as in phase 3B. This is the one figure worth watching after release.
- **Peaceful play holds.** All 609 pirate demands had a way out that needed no luck and no fight.
- **Low-hull and after-a-fight scenes** come up as often as before (0.4% and 11.0% of draws). Pirates and bounty work are 16.2% of scenes and 3.8% of days, well inside their limits.
- **Gold earned is now 20% above live** (14% in phase 3C), past the 15% watch line. The new part is ordinary trade: the cautious player works more at stops. It is spent on supplies and guns, and gold at the end is level with live.
- **Repair Kits.** The simulated players never open the kit every ship starts with, in any column. 3 of the 8 ships lost to the hull still had one. The players were left as they are, as decided. Teaching them to use it is noted as a future improvement to the simulator.

## Every concern, by kind

| Kind | |
|---|---|
| **Confirmed defect in the game** | None, in the tests or in the 500 voyages. |
| **Confirmed measuring limit** | The simulated players never open the Repair Kit, so hull losses are overstated in every column. The phase 3C projection assumed unchanged choices. |
| **Supported by evidence** | Typical players are still late 16 points more often than live, and top endings are 12.6 points down. |
| **Expected result of a choice** | Hunters spend the added time and arrive late but richer. |
| **Not enough evidence** | The gain for typical players alone, the last 6 points between warrant-free voyages and live, and the dip in aggressive arrivals. All are within chance. |
| **Acceptable** | Gold earned. Gun ownership. Black-market guns. Mysteries. Pirate frequency. |

## Recommendation

**Does the 186-day deadline improve ordinary delivery outcomes without materially undermining the intended difficulty or the hunting tradeoff?** Yes.

- **Ordinary deliveries improve.** The same voyages without a warrant go from 40.8% late to 35.1%, about half the way back to the live 29.1%. The cautious player is at the live figure.
- **The difficulty stays.** Mars is still late more often than live overall, and survival is unchanged.
- **The tradeoff stays.** 64.5% of hunters who arrive are late (67.2% before), against 35.7% of those who took no warrant.

**The overall gain is under half of the projection: 5.4 points, not 12.2.** The shortfall sits with players who choose to hunt, and the goal was careful players, so it is not a reason to move the date again. A later date would probably be spent the same way.

**Accept 186 as final and move on to release preparation.**

## What is left

Not started. Each part waits for approval.

**4A, documents**

- The manual and README never name the Mars deadline, and no picture shows it. The new number needs no edit there.
- **Missing from the manual:** the Bounty Board, warrants and the three kinds of hunt, the log's BOUNTIES page, Most Wanted, the captains and what they remember, the last interception, HOSTILE lanes, the days-to-spare warnings, and no board where a voyage starts.
- **To correct in the manual:** the sentence that the late warning fires exactly when Orders shows a late arrival (no longer true on Interstellar), and the passages on pirate cooldowns, forks and hidden lanes.
- **Pictures to retake:** Market Row, a stop, the log, records, the map, combat and the title.
- **README:** the event counts (557 events, plus the new pirate scenes), features and pictures.
- Rebuild the manual page and its PDF.

**4B, regression.** Ready to start on `4347b01`. Full Chromium and Firefox suites, saves, weapons with pirates, performance. Four known old misses need settling: ship weapons 2 of 1,550 and combat effects 2 of 1,213.

**4C, release.** Pull request, owner approval, merge, deployment, live checks, and keeping the records before any cleanup.
