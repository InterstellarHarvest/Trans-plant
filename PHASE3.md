# Pirates and the Bounty Board: phase 3A and 3B

| | |
|---|---|
| Under review | `integration/pirates-bounty-20261231` at `d8d3028586f622b81f2e587dff72fd52b276d023` |
| Compared with | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` (live) |
| Reviewed before | `f8675e2` ([phase 2](REVIEW.md)) |
| State | Local commits only. The integration branch is not pushed. Nothing is merged or deployed. |
| Done | The corrections, and exactly 6,000 new voyages |
| Waiting for | Owner and PMO [decisions](#decisions-requested) |

Contents: [3A, what changed](#phase-3a-what-changed) · [tests](#focused-tests) · [3B, findings](#findings) · [lateness](#lateness-and-endings) · [survival](#survival) · [peaceful play](#peaceful-play) · [pirates met](#pirates-met) · [guns](#guns) · [bounties and gold](#bounties-and-gold) · [departure station](#the-departure-station) · [other content](#what-pirates-take-the-place-of) · [decisions](#decisions-requested) · [method](#how-the-study-was-flown)

## Phase 3A: what changed

| Commit | Change |
|---|---|
| `ca89b13` | A boarding counts as the pirates a HOSTILE lane owes. |
| `cf44b63` | The Bounty Board opens wherever Market Row is open. The days a hunt or a haul takes, and the days to spare, are shown before the player commits. |
| `d8d3028` | The warrant panel fits in Firefox with its new line. **Final commit, the one the study flew.** |

Files changed since phase 2: `index.html`, `engine/js/bounty.js`, `engine/js/combat.js`, `engine/js/pirates.js`, `engine/js/screens/bountyboard.js`, `resources/shared.js`, `resources/css/screen-bounty.css`, `resources/css/shared.css`. 97 lines added, 27 removed. No event, captain, price, reward, chance or deadline changed, and no artwork.

### A. The board at a station taken over by a crisis

Once the crisis is dealt with, MARKET opens, and BOUNTY BOARD now opens from it. The same notices are there after leaving, saving or reloading. Nothing is restocked or charged twice.

![Market Row after a crisis, and the board opened from it](phase3/05_board_after_a_crisis.jpg)

- **It is rarer than phase 2 reported.** The pilot counted 11 dead buttons. Only one was real. In the other ten the simulated player had read the previous stop's buttons again, which a person cannot do.
- **It has one side effect.** Market Row is also open at the station a voyage starts from, so the board now opens there too. See [the decisions](#decisions-requested).

### B. HOSTILE lanes and boardings

When the last stop of a HOSTILE lane is one of the three boarding scenes, the lane is settled, and the record says it was settled by a boarding. A boarding is never counted as a chance to fire the ship's guns. If the last stop has pirates who neither fight nor board, the lane is let go and the record says why.

![They're Inside, at the end of a HOSTILE lane](phase3/06_boarding_in_a_hostile_lane.jpg)

Replaying the pilot's voyage (Mars 10): the lane that was lost now reads "met: boarding".

### C. Days before a hunt or a haul

The game now says how many days a hunt can take and how many the ship has to spare. The estimate is the one Orders already shows: the legs left at the current speed, plus a typical stop's two days. It is always "about", and nothing is refused.

**On a warrant**, before and after. The new line is DAYS, and the footer explains the risk.

![A warrant before and after](phase3/01_warrant_before_after.jpg)

**At risk, and already late:**

![Two warrants, one at risk and one already late](phase3/03_warrant_at_risk_and_already_late.jpg)

**Before a local launch**, before and after. The old note gave the days to the deadline but not the days the rest of the trip needs.

![The launch note before and after](phase3/02_launch_before_after.jpg)

**When the target is met, and at the wreck:**

![Intercept, and salvage or leave](phase3/04_hunt_and_wreck.jpg)

**Past the deadline, and at the last approach**, where nothing is left to fly and the shorter clock applies:

![A launch past the deadline, and the last approach](phase3/07_deadline_passed_and_last_approach.jpg)

**Checked against what really happens.** The estimate equals the one in Orders at every speed and whichever lane is ahead. The days a row states equal the days taken, for each ending of a fight, for the launch and for the last approach.

### D and E. The simulated players and the money

These are corrections to the measuring tools, not to the game.

- **Time.** The pilot's players believed they had about 20, 37 and 60 days to spare at departure (Lunar, Mars, Interstellar). The game's own estimate says about 6, 4 and 14. The players now use the game's estimate and nothing else.
- **Money.** The pilot booked four warrants, met by chance rather than hunted, as ordinary pirate loot. Warrant money is now booked from the warrant's own record, whoever brought the target.

## Focused tests

On the final commit `d8d3028`. The 117 checks of phase 2 are now 135.

| Browser | Served over HTTP | Opened from disk |
|---|---|---|
| Chromium | [135 of 135](results/phase3/chromium_http.txt) | [135 of 135](results/phase3/chromium_file.txt) |
| Firefox | [135 of 135](results/phase3/firefox_http.txt) | [135 of 135](results/phase3/firefox_file.txt) |

New sections: the board after a crisis, boardings in HOSTILE lanes, and the days shown against the days taken.

**Window sizes.** 1920×1080, 1280×720 and 960×640 in both browsers: 1,361 of 1,362 pass. The one miss, a timing check on scrolling in Firefox, passed on two reruns alone. All 315 warrant panels fit in both browsers.

**Older tests that touch the changed code**, 20 in all:

| Result | Tests |
|---|---|
| Pass, first time | Event reach 70 · parity: combat 94, encounter 87, cruise 118 · station approach 77 · save fixtures 541 · choice tooltips 135 · black market 36 · supply warnings 13 · tips 25 · logbook 21 · rooms 14 · fabrication deadline 6 · captain half 17 · loops 14 · save and quit 73 · mystery encounters 1,811 |
| Pass on a rerun | Pirate guns 1,147. One frame-rate check missed on a loaded machine. |
| Known before this work | Ship weapons 2 of 1,550: they compare with a `main` that had no ship weapons. Combat effects 2 of 1,213: two pictures one pixel off, the same on the phase 2 build. |

Neither full regression suite was run, as instructed.

## Phase 3B: the 6,000-voyage study

Exactly 6,000 new voyages of the real game, flown by simulated players pressing its buttons. No pilot voyage is included.

| | |
|---|---|
| **A** live | The live game, `ebe675e` |
| **B** pirates | New natural pirates only, `d8d3028` |
| **C** board | Bounty Board only, `d8d3028` |
| **D** both | The complete integration, `d8d3028` |

500 voyages per trail in each. The same 1,500 voyages (map, captain, AI, ship, crew, crop, player, starting gold) are flown in all four, and every difference below is taken voyage by voyage. Brackets are 95% intervals. [Every table](results/phase3/tables.md) · [integrity checks](results/phase3/integrity.txt)

### Findings

1. **Peaceful play holds.** The cautious player, who never hunts and avoids fights, survives as well as on the live game. Every one of the 3,857 pirate demands had a way out needing no luck and no fight.
2. **More voyages arrive late:** +15 to +17 points on every trail, over the limit of 5. Most of it is chosen. On Lunar the aggressive player alone accounts for 13.8 of the 15 points.
3. **Interstellar loses more ships: −7.2 points** (−11.5 to −2.9), over the limit of 3. The loss is among players who fight. Lunar and Mars stay within their limits.
4. **Fewer top endings:** −13 to −17 points on every trail.
5. **The days shown are too hopeful on Interstellar.** Even on the live game the estimate is about 9 days short there. Most Interstellar hunters who saw no warning still arrived late.
6. **Half the warrants are taken before the voyage starts**, at the departure station. The board did not open there in phase 2.
7. **Upgraded guns are now used.** Owners who fire theirs at least once: 23% → 54%. For players who never hunt: 20% → 38%.
8. **Bounty money is spent, not hoarded.** Voyages end with about as much gold as before.

### Lateness and endings

| | A live | B pirates | C board | D both | D against A |
|---|---|---|---|---|---|
| **Late, of all voyages** · Lunar | 0.8% (4/500) | 6.6% (33) | 8.2% (41) | 15.8% (79) | **+15.0** (11.7 to 18.3) |
| Mars | 31.0% (155/500) | 43.6% (218) | 41.0% (205) | 48.0% (240) | **+17.0** (11.9 to 22.1) |
| Interstellar | 21.8% (109/500) | 30.8% (154) | 29.2% (146) | 36.4% (182) | **+14.6** (9.5 to 19.7) |
| **Late, of arrivals** · Lunar | 0.8% (4/500) | 6.6% (33/499) | 8.2% (41/500) | 15.8% (79/500) | |
| Mars | 33.5% (155/462) | 48.0% (218/454) | 44.5% (205/461) | 53.1% (240/452) | |
| Interstellar | 25.6% (109/425) | 38.3% (154/402) | 36.2% (146/403) | 46.8% (182/389) | |
| **MADE IT** (top ending) · Lunar | 24.0% (120/500) | 16.4% (82) | 15.0% (75) | 11.4% (57) | **−12.6** (−15.9 to −9.3) |
| Mars | 47.2% (236/500) | 35.4% (177) | 37.4% (187) | 30.6% (153) | **−16.6** (−20.9 to −12.3) |
| Interstellar | 42.2% (211/500) | 33.2% (166) | 32.2% (161) | 26.4% (132) | **−15.8** (−20.5 to −11.1) |
| **BARELY MADE IT** · Lunar | 6.6% (33/500) | 19.6% (98) | 23.4% (117) | 29.4% (147) | +22.8 (18.9 to 26.7) |
| Mars | 5.0% (25/500) | 13.4% (67) | 10.8% (54) | 15.8% (79) | +10.8 (7.5 to 14.1) |
| Interstellar | 8.4% (42/500) | 12.0% (60) | 12.0% (60) | 15.0% (75) | +6.6 (3.0 to 10.2) |

The other comparisons, in points over all trails:

| | B − A | C − A | D − B | D − C | D − B − C + A |
|---|---|---|---|---|---|
| Arrived late | +9.1 (6.8 to 11.5) | +8.3 (6.0 to 10.5) | +6.4 (4.3 to 8.5) | +7.3 (5.0 to 9.6) | −1.9 (−4.6 to 0.8) |
| MADE IT | −9.5 (−11.6 to −7.3) | −9.6 (−11.8 to −7.4) | −5.5 (−7.1 to −4.0) | −5.4 (−7.3 to −3.5) | +4.1 (1.8 to 6.3) |
| Reached the destination | −2.1 (−3.7 to −0.5) | −1.5 (−3.1 to 0.0) | −0.9 (−2.4 to 0.6) | −1.5 (−3.0 to 0.0) | +0.6 (−1.2 to 2.4) |

The two systems add up. Together they do no more harm than the sum of each.

Late arrivals are a few days late. The median is 2 days on Lunar, 6 on Mars and 7 on Interstellar in D (1, 4 and 5 on live). Crop health at the end does not change.

**By player**, late arrivals, live against D (125 voyages in each cell):

| | Lunar | Mars | Interstellar | Days given to pirates and hunts, D against A |
|---|---|---|---|---|
| Cautious | 0% → 0% | 18% → 28%, +9.6 (2.1 to 17.1) | 16% → 20%, +4.0 (−4.4 to 12.4) | +1.2 |
| Typical | 1% → 5%, +4.0 (−0.1 to 8.1) | 26% → 46%, +20.0 (10.0 to 30.0) | 19% → 46%, +27.2 (17.2 to 37.2) | +6.1 |
| Aggressive | 2% → 57%, +55.2 (46.2 to 64.2) | 43% → 70%, +26.4 (14.8 to 38.0) | 32% → 46%, +14.4 (3.3 to 25.5) | +10.3 |
| Weapon-study player | 1% → 2%, +0.8 (−1.9 to 3.5) | 37% → 49%, +12.0 (1.2 to 22.8) | 20% → 33%, +12.8 (2.4 to 23.2) | +2.4 |

**What causes it:**

- **Cannot be avoided:** about 1 day a voyage on Lunar and Mars and 2 on Interstellar, the cautious player's extra. Only Mars shows clear lateness from it, because Mars has almost no spare days.
- **Pirate fights the player chooses:** the weapon-study player ignores the calendar and never hunts, and gains 12 to 13 points on the two long trails.
- **Hunts:** 4 to 7 days for a typical hunting voyage, 6 to 9 for an aggressive one. Repairs add 1 to 3 days on the two long trails.
- **The pilot's optimism is gone.** The pilot said 76% late for typical players on Mars and 92% for aggressive players on Lunar. With a proper sense of time it is 46% and 57%.

**Warnings before the hunt**, in D, counted by warrant. The DAYS line turns red when the longest ending would make the delivery late.

| | Warrants taken with the warning showing | Then late, of arrivals | Taken with no warning | Then late, of arrivals |
|---|---|---|---|---|
| Lunar, typical | 145 of 165 | 8 of 145 | 20 | 0 of 20 |
| Lunar, aggressive | 169 of 173 | 88 of 169 | 4 | 0 of 4 |
| Mars, typical | 162 of 173 | 62 of 150 | 11 | 5 of 11 |
| Mars, aggressive | 246 of 270 | 173 of 217 | 24 | 14 of 22 |
| **Interstellar, typical** | 29 of 213 | 17 of 26 | **184** | **90 of 144** |
| **Interstellar, aggressive** | 54 of 208 | 28 of 36 | **154** | **77 of 107** |

On Lunar and Mars, lateness follows a warning: the player chose it. On Interstellar it mostly comes without one, because the estimate is too hopeful:

| Live game, arrivals only | Estimated spare days at departure | Spare days on arrival | Difference |
|---|---|---|---|
| Lunar | 5.0 | 9.3 | 4.3 too cautious |
| Mars | 2.1 | 1.3 | 0.7 too hopeful |
| Interstellar | 13.0 | 4.3 | **8.7 too hopeful** (±0.8) |

This is the estimate Orders has always shown. It allows two days a stop, and Interstellar stops take about 2.4.

**On course, then late.** Of voyages on course when they took their first warrant in D, 32% on Lunar, 56% on Mars and 47% on Interstellar arrived late. The same voyages without a board: 12%, 47% and 36%.

Typical players turned down 15% of notices on Lunar and 32% on Mars for lack of days, and 4% on Interstellar. After a won fight in D, 73%, 88% and 51% of wrecks were left behind, most with under 8 days in hand. Last-station hunts are common only on Lunar: of 100, 20 then arrived late.

### Survival

| Reached the destination | A live | B pirates | C board | D both | D against A |
|---|---|---|---|---|---|
| Lunar | 100% (500/500) | 99.8% (499) | 100% (500) | 100% (500) | 0 |
| Mars | 92.4% (462/500) | 90.8% (454) | 92.2% (461) | 90.4% (452) | −2.0 (−5.1 to 1.1) |
| Interstellar | 85.0% (425/500) | 80.4% (402) | 80.6% (403) | 77.8% (389) | **−7.2** (−11.5 to −2.9) |

Living-crop deliveries follow the same line: −7.4 on Interstellar (−11.7 to −3.1).

| Interstellar, ships lost of 125 | A | B | C | D |
|---|---|---|---|---|
| Cautious | 21 | 19 | 21 | 19 |
| Typical | 15 | 18 | 27 | 26 |
| Aggressive | 27 | 36 | 35 | 41 |
| Weapon-study player | 12 | 25 | 14 | 25 |

- **What kills them:** the hull (11 ships on live, 32 in D) and mutiny (10 on live, 23 in D). Voyages that lost a fight end early 40% of the time, the others 17%.
- **It is not damaged ships being hunted down.** Of the 32 hull losses, only 5 had gone into their last fight below 50 hull, and 5 more had no fight near the end.
- **Hull at the end** falls 7, 10 and 10 points. Interstellar is just over the limit of 10.

### Peaceful play

- The cautious player: 125, 115 and 106 of 125 ships arrived in D, against 125, 112 and 104 on live. Top endings −2.4, −4.0 and +1.6 points, none clear of chance.
- Of 2,015 demands in B and 1,842 in D, all had a certain peaceful way out, and fighting was never the only choice.
- Deliveries without a single ship fight fall from 68% to 38%, because three of the four players choose to fight.

### Pirates met

| Natural meetings a voyage | Approved | A live | B | D | At least one, D | After halfway, D |
|---|---|---|---|---|---|---|
| Lunar | 1–2 | 0.27 | 1.12 | 1.08 | 76.8% (70–85) | 58.8% (50+) |
| Mars | 2–3 | 0.99 | 2.09 | 1.93 ±0.11 | 89.8% (90–98) | 78.4% (75+) |
| Interstellar | 3–5 | 1.81 | 3.14 | 2.95 ±0.13 | 97.2% (97+) | 83.4% (90+) |

- **In range, or at its edge within the error,** except Interstellar after halfway. That gap comes from ships lost early: among arrivals it is 89.7%.
- **Hunts, last approaches and ship fights are counted apart.** D has 0.68, 0.86 and 0.77 hunts a voyage, and 0.10, 0.21 and 0.31 last approaches. Chances for a ship fight in natural meetings rise from 0.15, 0.67 and 1.10 to 0.95, 1.56 and 2.34.
- **Repetition is low.** Natural meetings straight after another: 1.9%, 6.2% and 7.5% (limit 10%). Voyages above the range: 2.8%, 8.8% and 4.8% (limit 20%). The same captain twice running: 1.6%, 4.0% and 5.6% of voyages. The same scene twice: 1% or less.
- **HOSTILE lanes:** of 661 entered in B and D, 652 were met (46 by a boarding), 8 let a badly damaged ship go, and 1 ship was lost halfway along. None was lost by mistake.

### Guns

| D, share of voyages | Lunar | Approved | Mars | Approved | Interstellar | Approved |
|---|---|---|---|---|---|---|
| Blueprint | 3.4% | 3–5 | 13.4% | 10–15 | 18.8% | 20–30, within error |
| Genuine cannon | 0.6% | 1–2, within error | 2.2% | 4–8, **below** | 7.4% | 10–15, within error |
| Genuine Twin | **37.4%** (live 22.4%) | 10–20, **above** | 32.8% (live 11.2%) | 25–40 | 40.0% (live 24.0%) | 40–60 |
| Any upgrade | **46.2%** (live 32.4%) | 20–35, **above** | 37.0% (live 18.8%) | 45–65, **below** | 46.8% (live 32.8%) | 65–85, **below** |

| Owners of an upgraded gun | A live | B pirates | C board | D both |
|---|---|---|---|---|
| Had a chance to fire it | 33% (138/420) | 67% (269/403) | 60% (404/677) | 80% (517/650) |
| Fired it | 23% (97/420) | 44% (179/403) | 44% (299/677) | 54% (354/650) |
| *Players who never hunt:* had a chance | 34% (63/187) | 63% (118/187) | 30% (57/191) | 63% (118/187) |
| *Players who never hunt:* fired it | 20% (38/187) | 38% (71/187) | 19% (37/191) | 38% (71/187) |

- **Natural pirates do what they were built for.** Guns become useful without any hunting.
- **Ownership depends on the player:** 82% of aggressive voyages in D, 42% of typical, 8% of cautious.
- **The genuine cannon at 150 gold is out of reach.** One was bought in 6,000 voyages. The rest were built or found.
- **Black-market failures are rare:** 11 voyages in D, almost always with no fight left afterwards. That is too few to judge them.
- **Advantages:** any upgrade in D for Merchant 69% (76/110), CHIP 49% (117/240), both 85% (22/26), neither 39% (435/1,124).

### Bounties and gold

| D, players who hunt | Lunar typical | Lunar aggr. | Mars typical | Mars aggr. | Interst. typical | Interst. aggr. |
|---|---|---|---|---|---|---|
| Warrants a voyage | 1.32 | 1.38 | 1.38 | 2.16 | 1.70 | 1.66 |
| Paid | 96% (158/165) | 94% (163/173) | 93% (161/173) | 84% (228/270) | 79% (169/213) | 63% (130/208) |
| Gold in a hunting voyage: median (most) | 31 (120) | 40 (102) | 58 (162) | 106 (278) | 69 (219) | 100 (426) |
| Days given | 3.8 | 5.7 | 4.5 | 8.0 | 6.8 | 8.7 |
| Gold per day given | 9.7 | 8.3 | 13.9 | 13.6 | 10.0 | 10.4 |

Of 1,202 warrants in D: 374 captured, 445 destroyed, 196 settled for restitution, 2 released, 88 escaped, 51 lost fights, 46 expired, none abandoned.

**Where the money goes.** Hunting voyages in D against the same voyages in B:

| | Successful hunters (658) | Unsuccessful hunters (64) | Declined every notice (28) | Never hunt (750) |
|---|---|---|---|---|
| Bounty gold | +76.7 | 0 | 0 | 0 |
| Gold earned in all | +56.6 ±5.7 | −34.3 ±18.1 | 0 | 0 |
| … spent on guns | **+30.3** ±3.0 | −12.3 ±8.0 | 0 | 0 |
| … on ship parts | +8.0 ±3.2 | −7.8 ±8.0 | 0 | 0 |
| … on supplies | +6.8 ±3.2 | −9.3 ±12.4 | 0 | 0 |
| … paid to pirates | +2.7 ±1.6 | −3.0 ±4.4 | 0 | 0 |
| … left at the end | +5.8 ±2.6 | −1.2 ±5.0 | 0 | 0 |
| Reached the destination | −0.2 ±3.1 points | −20.3 ±13.2 | 0 | 0 |
| Top ending | −10.8 ±3.4 points | −18.8 ±10.6 | 0 | 0 |

- **More than half of the net gain goes into guns.** About a tenth is left at the end. It does not buy survival.
- Bounties replace some other income, mainly materials sold (−7 gold a voyage).
- No voyage lacked an opportunity: the departure station always posts at least one notice.
- Some unsuccessful hunters were lost before they could be paid, so their figures show both a cause and a result.
- **Gold at the end**, D against A: 23 → 25, 15 → 16 and 17 → 18. C alone is over the 15% line on Lunar (23 → 28) and Interstellar (17 → 21), which is 4 to 5 coins.
- **Gold earned**, D against A: 78 → 95, 141 → 165, 189 → 204.
- **No exploit found.** No double payment, no warrant issued twice, no settled captain met or posted again, and at most 5 warrants in a voyage. The richest voyage earned 428 gold from four warrants.

### The departure station

Phase 3A opened the board wherever Market Row is open, and Market Row is open before the voyage starts.

| D | Lunar | Mars | Interstellar |
|---|---|---|---|
| Warrants taken there | 186 of 338 (55%) | 160 of 443 (36%) | 221 of 421 (52%) |
| Share of bounty gold | 57% | 39% | 61% |

Every aggressive voyage took one before leaving. On Lunar, 114 voyages hunted only from the departure station. 49% of them arrived late, against 18% for the same voyages without a board. The 55 that hunted only later show no such rise (2% against 0%). These groups chose themselves, so this points to a cause but does not prove it.

### What pirates take the place of

- **Almost nothing in total.** Other scenes a voyage, A against D: 8.8 → 8.9, 15.8 → 15.8, 19.8 → 19.6. New pirates are added to a stop; they do not replace its event.
- **Share of scenes** 17%, 17% and 19% (limit 25%). **Share of days** 5%, 4% and 4% (limit 20%).
- **Interstellar mysteries fall from 1.33 to 1.07** a voyage, −20% (−27 to −12). The pilot saw the same.
  - *Main cause:* scenes that only late or battle-damaged ships get. "Behind schedule", "post combat" and "low hull" scenes rise from 0.46 to 1.29 a voyage and take the stops a mystery could have had.
  - *Smaller cause:* voyages are 0.7 stops shorter, because more ships are lost.
  - *Not the cause:* the pirate scheduler. Voyages that arrived in all four configurations show the same fall (−0.20 ±0.13), and the cautious player's mysteries do not change with the board (−0.02 ±0.04).
  - The variety is intact: 19 different mysteries were met in each of A and D.
- Mars crisis scenes (−14%) and alien-species scenes (−6%) are also past the 5% line in D. Every other category is within error or under it.

## What kind of finding each one is

| Kind | Findings |
|---|---|
| **Confirmed defects in the game** | None new in 6,000 voyages. No page error, no dead button, no stuck voyage. |
| **Weakness that was there before** | The days estimate is 8.7 days too hopeful on Interstellar. It matters more now that hunts rely on it. |
| **Measuring mistakes, corrected** | The pilot's sense of time, its 11 dead buttons (really 1), and four misfiled warrants. In this study, two day lines in the report were subtracted wrongly; the voyages were not affected. |
| **Statistically supported concerns** | Lateness on all trails. Top endings on all trails. Interstellar survival and hull. Interstellar mysteries. Lunar Twins above target; Mars and Interstellar upgrades below. |
| **Expected tradeoffs** | Aggressive players arrive late, battered and better armed. Hunters earn more and get fewer top endings. Cautious players are nearly untouched. |
| **Not enough evidence** | Mars survival (−2.0, −5.1 to 1.1). Black-market failures. The exact share of lateness due to the departure station. Gold left at the end. |

## Decisions requested

Nothing below has been changed.

| # | Question | Smallest options | Recommendation |
|---|---|---|---|
| 1 | Should the board open at the departure station? | **a)** Keep it. **b)** Close it there, as in phase 2: one condition in one function. | **b.** It removes up to half of the warrants, and probably much of Lunar's lateness and extra Twins. Some players would hunt later instead. |
| 2 | Correct the days estimate on Interstellar? | **a)** Keep it. **b)** Count about 2.4 days a stop there instead of 2, in Orders and on the board. | **b.** The spare days shown at departure would fall by about 9. It changes what is shown, not any rule. |
| 3 | Is −7 points of Interstellar survival acceptable? | **a)** Accept it as the price of fighting. **b)** Make lost fights cost less. | **Wait** until 1 and 2 have been retested. Cautious players lose nothing. |
| 4 | Is more lateness, with fewer top endings, acceptable? | **a)** Accept it. **b)** Leaving a wreck costs 1 day, not 2: about 0.2 to 0.6 days a voyage. | **Wait**, for the same reason. No deadline change. |
| 5 | Weapon targets | **a)** Keep prices and accept that ownership depends on the player. **b)** Change the targets. | **a**, and look again after 1. |

**Follow-up test.** If 1b and 2b are approved: B and D again on the same 1,500 seeds, 3,000 voyages, about 50 minutes. A stays as flown.

**Would 12,000 voyages help? No.** It would narrow the survival interval from ±4.3 to about ±3.0 points. The loss is already established, and no decision above depends on its exact size.

## How the study was flown

- **Run:** 16:25:56 to 18:05:12 on 2026-12-31, 1 hour 39 minutes, 8 workers, 1.0 voyage a second, 7.7 worker-seconds each. No errors, retries or restarts.
- **Seeds:** a fresh range (20270101, [all 1,500](results/phase3/seeds.csv)), voyages 0 to 499 of each trail. None is shared with the pilot (20261231) or with development.
- **Integrity:** 6,000 voyages, 1,500 complete sets, 125 in each of the 48 cells, no duplicates. Gold and days balance to the coin and the day in every voyage. Warrant payments equal the warrant files.
- **Switches hold.** No warrant in A or B; no new pirate, contraband or last approach in C. Players who never hunt fly identical voyages in B and D (weapon-study player, 375 of 375).
- **Shared code is neutral.** C carries the new captains and records for everyone. For players who never hunt, C against A shows no clear difference in lateness, survival or top endings.
- **Replays:** 48 voyages, 4 from each configuration on each trail, flown again: all identical. Visual effects do not touch the rules' dice.

**The four players**, equal shares. They know only what the screen shows.

| | Cautious | Typical | Aggressive | Weapon-study player |
|---|---|---|---|---|
| Gold kept back when buying a gun | 45 | 40 | 20 | 20 |
| Black-market guns | Never | Half the time | Yes | Yes |
| Warrants | Never | 60% with days to spare, 35% with just enough, 12% when up to 3 short, none when late | The best it can manage, down to 3 days short; when late, only 80 gold and up | Never |
| Notorious warrants without an upgraded gun | – | No | At 75 hull or more | – |
| Lanes | SAFE first | Mixed | HOSTILE and the target's lane first | Random |
| Pirates | Free way out, talk, pay, run | Mixed; fights less when short of days | Fights if fit | The old rule |
| Salvages a wreck with | 12+ days in hand | 8+ | 3+ | The old rule, ignores days |

"Days in hand" is the deadline less the game's own estimate, the one players see.

**Limits**

- Nobody knows how real players divide among these four, and the totals depend on it.
- The simulated players never change speed. A late person could fly faster for more fuel.
- They aim and dodge at one fixed skill.
- With 125 voyages in a cell, a difference under about 10 points between players is weak evidence.
- Emergency relief and crop damage during fights were not recorded on their own. Final crop health is.
- The raw voyages, seeds and tools are kept locally and can be resumed or extended. The pilot is untouched beside them.
