# Pirates and the Bounty Board: review evidence, phase 2

This branch holds a report, screenshots and test logs. It is not part of the game and is never merged.

> **Superseded by [PHASE3.md](PHASE3.md).** This page is kept as it was reviewed. Two corrections: of the 11 dead BOUNTY BOARD buttons the pilot counted, only 1 was real, and the pilot's players had too generous a sense of time.

| | |
|---|---|
| Under review | `integration/pirates-bounty-20261231` at `f8675e2e76871e90b5450fd113982a75e9d935e0` |
| Built on | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` (live) |
| Reviewed before | `9c35070` (phase 1) |
| State | Local commits only. The integration branch is not pushed. Nothing is merged or deployed. |
| Waiting for | Owner and PMO decisions on the pilot's findings |
| Not started, as instructed | The 60,000-voyage study, full regression suites, balance changes |

Contents: [what changed](#what-changed-in-phase-2) · [the 11 decisions](#the-11-implementation-decisions) · [the pilot](#the-1200-voyage-pilot) · [decisions needed](#decisions-needed) · [tests](#test-results) · [window sizes](#window-sizes) · [method](#how-the-pilot-was-flown) · [not yet known](#not-yet-known) · [screenshots](#screenshots)

## What changed in phase 2

| Commit | Change |
|---|---|
| `d6635aa` | One pronoun per captain in every scene. Full costs on every row. Receipts with units. Nib Hook's line in quotation marks. One arrival in each last approach. A ship left critical by a protected scene is let go. |
| `dca8440` | **Defect found while building the simulator, fixed.** When a HOSTILE lane ended at a station and the station's own scene came first, the pirates it owed were lost: neither met nor let go. They now wait outside until the ship casts off. |
| `f8675e2` | **Defect found while checking the screenshots, fixed.** The two longest cost lines ended in "…". A new check measures every row at every tier, trail and history. |

Files changed since phase 1: `index.html`, `engine/js/pirates.js`, `engine/js/bounty.js`, `engine/js/combat.js`, `engine/js/portable_data.js` (rebuilt), `modules/events/events_species.json`, `modules/pirates/captains.json`, `encounters.json` and `lines.json`. No new artwork.

- **Pronouns.** The roster gives one for 14 captains, and every scene now follows it. The other 21 are "they" in their own scenes; a few older events still call a machine or a beast "it".
- **Costs.** A row names gold, supplies, hull, morale and days. A talk also says what failing adds: "80% · 1 day · fails: 2 days". Any fight says what a diplomat aboard thinks of it.
- **Receipts.** "Diplomat −20" was always morale, not health. It now says so.

## The 11 implementation decisions

All accepted by the owner on 2026-12-31.

| # | Decision | Status |
|---|---|---|
| 1 | Older pirate events keep their difficulty, choices and rewards. The extra HOSTILE contraband needs a full wreck recovery. | Accepted, tested |
| 2 | A protected scene plays first, then what a HOSTILE lane owes, unless the ship is left critical. It never follows the ship to another route. Hunts are unchanged. | Accepted. Changed in `d6635aa` and `dca8440`, tested |
| 3 | Vessel Approaching stays as it is. | Accepted, unchanged |
| 4 | Eleven Seconds Unattended is a mystery encounter only. | Accepted, unchanged |
| 5 | A SCAN that reaches an uncharted lane names it. | Accepted, unchanged |
| 6 | VIEW THE MAP at forks. | Accepted, unchanged |
| 7 | A captain keeps one pronoun. | Accepted. Changed in `d6635aa`, tested |
| 8 | Joined narration lines. | Accepted, unchanged |
| 9 | Short map labels. All 35 captains checked: same name, number and place on the warrant, the map and the log. | Accepted, checked |
| 10 | Supplies at 12 or less count as critical, with the hull and crop limits. | Accepted, tested |
| 11 | The new labels. | Accepted, unchanged |


## The 1,200-voyage pilot

1,200 of 1,200 voyages finished: 100 per trail in each of the four configurations, 25 per player. No page errors, stuck voyages or unusable records. All 300 matched sets started with the same map, setup, player and gold. Twelve recorded voyages were flown again afterwards and came out identical.

**What it shows**

- **Pirates turn up about as often as asked**, and do not push other scenes out.
- **Survival did not measurably change.** The pilot is too small to rule out the 3-point loss you asked about on Mars and Interstellar.
- **More voyages arrive late and fewer earn the top ending.** Nearly all of it comes from players who hunt or fight often. Part of it is the simulated players misjudging time (see [finding 1](#findings)).
- **The board makes genuine Twins easier to afford**: 11 to 18 points more owners. Pirates alone do not change that.
- **Two small defects** turned up, listed first under [decisions needed](#decisions-needed). Neither is fixed yet.

Full tables: [results/pilot_tables.md](results/pilot_tables.md). Below, **A** is the live game, **B** adds pirates, **C** adds the board, **D** adds both. "±" and brackets are 95% intervals.

### Matched comparison

Change against the live game, voyage by voyage.

| | Trail | B pirates | C board | D both |
|---|---|---|---|---|
| Arrived with a living crop, points | Lunar | +1 (−1 to 3) | +1 (−1 to 3) | +1 (−1 to 3) |
| | Mars | −1 (−5 to 3) | +1 (−6 to 8) | +1 (−6 to 8) |
| | Interstellar | −1 (−12 to 10) | +4 (−6 to 14) | −1 (−12 to 10) |
| Arrived late, points | Lunar | **+12** (5 to 19) | **+23** (14 to 32) | **+26** (17 to 35) |
| | Mars | +9 (−3 to 21) | **+16** (4 to 28) | **+21** (9 to 33) |
| | Interstellar | +1 (−13 to 15) | +1 (−11 to 13) | +5 (−8 to 18) |
| Top ending (legendary), points | Lunar | −7 (−15 to 1) | **−12** (−21 to −4) | **−13** (−22 to −4) |
| | Mars | **−16** (−26 to −6) | **−18** (−27 to −9) | **−22** (−32 to −13) |
| | Interstellar | −7 (−19 to 5) | −6 (−18 to 6) | −8 (−19 to 3) |
| Hull at the end | Lunar | −7 | −5 | −9 |
| | Mars | −6 | −5 | −9 |
| | Interstellar | −8 | +1 | −5 |
| Gold at the end | Lunar | +1 | +8 | +4 |
| | Mars | 0 | +10 | +5 |
| | Interstellar | −4 | +6 | +1 |

Bold: the interval does not include zero (survival, lateness and endings only).

### Pirate frequency and repetition

"Natural" means met without choosing it. Hunts and the last approach are counted apart.

| Natural meetings | Range asked for | A live | B pirates | D both |
|---|---|---|---|---|
| Per voyage · Lunar | 1–2 | 0.20 | 1.18 ±0.17 | 1.00 ±0.16 |
| · Mars | 2–3 | 0.95 | 2.13 ±0.21 | 1.88 ±0.23 |
| · Interstellar | 3–5 | 2.26 | 3.64 ±0.31 | 3.36 ±0.29 |
| Voyages with at least one · Lunar | 70–85% | 19% | 76% (67–83) | 70% (60–78) |
| · Mars | 90–98% | 58% | 93% (86–97) | 88% (80–93) |
| · Interstellar | ≥97% | 87% | 98% (93–99) | 99% (95–100) |
| At least one after halfway · Lunar | ≥50% | 12% | 65% (55–74) | 58% (48–67) |
| · Mars | ≥75% | 47% | 79% (70–86) | 76% (67–83) |
| · Interstellar | ≥90% | 71% | 88% (80–93) | 89% (81–94) |

| Repetition and share, D | Lunar | Mars | Interstellar | Look into it above |
|---|---|---|---|---|
| Natural meetings on the leg right after another | 0% (0/100) | 7% (14/188) | 9% (31/336) | 10% |
| Voyages with more than the range | 2% | 9% | 10% | 20% |
| Scenes that were pirates, hunts included | 17% | 17% | 20% | 25% |
| Days spent on pirates and hunts | 6% | 5% | 4% | 20% |
| The same scene twice in a voyage | 0 | 0 | 0 | |
| Voyages that met one captain again | 5% | 15% | 39% | |

- Those shares are averages. In 49 of 300 voyages in D (6 of 300 live), pirates and hunts were over a quarter of the scenes.
- In B on Interstellar, 9.6% (35 of 364) of natural meetings came right after another, just under the line. 28% of those voyages had it happen at least once.
- Captains met again are mostly by design. The largest group is the older quest that follows one pirate through four scenes. Most of the rest are captains who come back, often at the last approach.
- HOSTILE lanes kept their promise 149 times out of 154. Four were let go because the ship was critical. One was lost to defect 2.
- Every demand (822 of 822) had a way out without a fight or a dice roll.

### Weapon acquisition and firing

| Voyages with it | Trail | Range asked for | A live | B pirates | C board | D both |
|---|---|---|---|---|---|---|
| Blueprint | Lunar | 3–5% | 6% | 5% | 5% | 6% (3–12) |
| | Mars | 10–15% | 14% | 12% | 13% | 11% (6–19) |
| | Interstellar | 20–30% | 23% | 16% | 22% | 20% (13–29) |
| Genuine cannon | Lunar | 1–2% | 1% | 2% | 2% | 2% (1–7) |
| | Mars | 4–8% | 1% | 1% | 3% | 2% (1–7) |
| | Interstellar | 10–15% | 7% | 5% | 6% | 6% (3–12) |
| Genuine Twin | Lunar | 10–20% | 22% | 22% | 35% | **33%** (25–43) |
| | Mars | 25–40% | 14% | 12% | 29% | 29% (21–39) |
| | Interstellar | 40–60% | 21% | 22% | 38% | 39% (30–49) |
| Any upgrade | Lunar | 20–35% | 36% | 36% | 45% | 43% (34–53) |
| | Mars | 45–65% | 22% | 21% | 39% | 36% (27–46) |
| | Interstellar | 65–85% | 27% | 28% | 45% | **43%** (34–53) |
| Owners who fired it | Lunar | | 3% | 39% | 33% | 56% (24/43) |
| | Mars | | 23% | 43% | 56% | 64% (23/36) |
| | Interstellar | | 48% | 54% | 49% | 63% (27/43) |

Bold: the whole interval is outside the range.

- **The player mix sets these shares.** Cautious players own an upgrade in 1 of 75 voyages with both systems on, typical players in 35 and aggressive players in 60.
- **Against the weapon study.** Only the weapon-study player compares fairly. In A it owned an upgrade in 44%, 24% and 60% of voyages, against 51.6%, 38.4% and 46.1% in the 6,000. With 25 voyages each, that is within chance.
- **Rare results are not measured.** The Third Pulse's cannon question came up once per configuration at most, bar two in B. No cannon misfired in 21 builds.

### Bounty participation and net profit

Typical and aggressive players only. The other two never hunt.

| D both | Lunar | Mars | Interstellar |
|---|---|---|---|
| Voyages taking at least one warrant | 96% (48/50) | 94% (47/50) | 92% (46/50) |
| Warrants taken | 65 | 100 | 65 |
| Warrants that paid | 60 | 86 | 51 |
| Paid, when it paid | 32 gold | 46 gold | 64 gold |
| Days a warrant took, typical / aggressive | 3.5 / 5.9 | 3.8 / 6.1 | 4.8 / 6.3 |

| Change with the board alone (C against A) | Lunar | Mars | Interstellar |
|---|---|---|---|
| Bounty gold in | +53 | +93 | +67 |
| Spent on guns | 19 | 23 | 27 |
| Spent at stations and on the ship | 13 | 36 | 25 |
| Spent on supplies | 5 | 23 | 1 |
| **Gold left at the end** | **+14** (5 to 22) | **+17** (9 to 25) | +13 (−1 to 26) |

- **Bounty profit is mostly spent, not hoarded.** No voyage grew rich from it.
- **Payments add up exactly.** 417 warrants paid in C and D, each once, matching the receipts to the coin. No captain paid twice.
- Every hunt is a choice. None is counted as a natural meeting.

### Survival and delivery

| Arrived with a living crop | A live | B pirates | C board | D both |
|---|---|---|---|---|
| Lunar | 99% (95–100) | 100% | 100% | 100% (96–100) |
| Mars | 92% (85–96) | 91% | 93% | 93% (86–97) |
| Interstellar | 81% (72–87) | 80% | 85% | 80% (71–87) |
| **Arrived late** (of arrivals) · Lunar | 2% | 14% | 25% | 28% |
| · Mars | 43% | 54% | 60% | 66% |
| · Interstellar | 46% | 48% | 44% | 53% |

All trails together, D against A: living crop delivered +0.3 points (−4.2 to 4.8).

| By player, D against A, all trails | Delivered | Late | Top ending |
|---|---|---|---|
| Cautious | +1 (−5 to 7) | +1 (−9 to 12) | −5 (−16 to 5) |
| Typical | +3 (−8 to 13) | **+19** (5 to 32) | −12 (−24 to 0) |
| Aggressive | −3 (−13 to 7) | **+41** (26 to 56) | **−36** (−48 to −24) |
| Weapon-study player | 0 (−9 to 9) | +8 (−4 to 20) | −4 (−13 to 5) |

- **The peaceful path holds.** Cautious players delivered 100%, 96% and 92% with both systems on, against 100%, 92% and 92% live.
- **Losing a fight is not the end.** On Interstellar, 20% of fights were lost in D and 13% live; the intervals overlap. Voyages there that ended during a pirate scene: 7 live, 3 in D.
- **Hull.** The average loss stays under 10 points. For aggressive players it is 19 on Lunar and 25 on Mars.

### Displacement of other content

| Other scenes per voyage | A live | D both | Change | Look into it beyond |
|---|---|---|---|---|
| Lunar | 8.8 | 8.8 | −0.05 (−0.18 to 0.08), −0.6% | 5% |
| Mars | 15.6 | 15.7 | +0.12 (−0.52 to 0.76), +0.8% | 5% |
| Interstellar | 19.1 | 19.2 | +0.12 (−0.73 to 0.97), +0.6% | 5% |

**Pirates and hunts add scenes; they do not replace them.** A voyage has 1.6 more on Lunar and 2.5 more on Mars and Interstellar.

By kind, most differences are within chance. Mystery encounters on Interstellar are the one to watch: 1.27 to 1.05 a voyage (−0.22, −0.44 to 0.00). With about 50 comparisons, a few this size are expected by chance.

### Findings

**Confirmed defects**, both unfixed so the four configurations stay comparable:

1. **BOUNTY BOARD that does nothing.** When a delayed crisis, such as a wounded crew member, takes a station stop, no station visit begins. MARKET still opens from TRADE and shows BOUNTY BOARD, but pressing it raises an error and nothing opens. The voyage goes on normally. Seen in 11 of 900 voyages (1.2%).
2. **A HOSTILE lane's fight can be lost.** If the lane's last stop has an older boarding scene ("They're Inside"), which has no ship fight, the lane is neither met nor let go. Seen in 1 of 154 lanes. The player did meet pirates there.

Seeds and voyages for both are kept.

**Statistical findings**

1. **Lateness.** Late arrivals rise 26 points on Lunar and 21 on Mars, against a limit of 5. Two causes, not yet separated:
   - *The game.* A warrant takes 4 to 6 days. The average live trip has about 8 days to spare on Lunar and none on Mars.
   - *The simulated players.* They assume the rest of the trip needs 80% of its schedule. In practice trips use 92% on Lunar and 100% on Mars, so they accept hunts they have no time for.
2. **Genuine Twins on Lunar**: 33%, against 10–20%. Live is already at 22% with these players, and bounty gold adds the rest.
3. **Any upgrade on Interstellar**: 43%, against 65–85%. Live is at 27% with these players.
4. **Gold at the end**: +19% on Lunar and +29% on Mars, over the 15% line. That is 4 and 5 coins, and neither is clear of chance.
5. **Within chance of their range**: Mars meetings (1.88 and 88%), Interstellar after halfway (89%), genuine cannons on Mars and Interstellar.

**Expected player behavior**: aggressive players arrive late, battered and richer. Cautious players never buy guns or hunt. Hunting delays natural meetings, so D has slightly fewer of them than B.

## Decisions needed

| # | Question | Recommendation |
|---|---|---|
| 1 | Fix the BOUNTY BOARD row that does nothing? | **Yes.** Let the board open at such a stop, as the market does. |
| 2 | Fix the HOSTILE lane that loses its fight? | **Yes.** Count the boarding as the lane's meeting, so two pirate scenes never share a stop. |
| 3 | Is arriving late a fair price for hunting? | **Keep the values for now.** Before a hunt, the launch note says how many days are left to the deadline, but not how many the rest of the trip needs. Showing that would let players judge it. |
| 4 | Lunar Twin ownership at 33%? | **Wait** for the larger study. No price change. |
| 5 | The simulated players' sense of time? | **Correct it before the larger study**, using 92% and 100% in place of 80%. |
| 6 | How large should the next study be? | **24,000 voyages** instead of 60,000: 2,000 per trail and configuration. |

**Runtime.** The pilot used 8.2 worker-seconds a voyage. It took about 22 minutes with 8 workers, or 1.1 seconds a voyage.

| Study | Per trail and configuration | 8 workers | Survival change it can detect on Interstellar |
|---|---|---|---|
| 24,000 | 2,000 | about 7 to 7½ hours | about ±2.5 points |
| 60,000 | 5,000 | about 17 to 18½ hours | about ±1.6 points |

Eight workers is right for this Mac. It stays busy at that level, and finished voyages are saved as they land, so either study can stop and resume.

## Test results

**Focused checks on the final commit `f8675e2`** (100 checks in phase 1, 117 now):

| Browser | Served over HTTP | Opened from disk |
|---|---|---|
| Chromium | [117 of 117](results/chromium_http.txt) | [117 of 117](results/chromium_file.txt) |
| Firefox | [117 of 117](results/firefox_http.txt) | [117 of 117](results/firefox_file.txt) |

New sections: pronouns, costs against what is really applied, every row's width, critical ships after a protected scene (including at stations), and the seven last approaches.

**Older tests that touch the changed code**, Chromium. They ran on `dca8440`, except where the last text change landed while they were running:

| Result | Tests |
|---|---|
| No failures | Pirate guns 518 (sampled) · ship exteriors 1,577 (one ship per species) · mystery encounters 1,811 · weapon finds 151 · save fixtures 541 · save and quit 73 · title menu 80 · title overlays 135 · parity: combat 94, encounter 87, log 73, shell 117 · choice tooltips 135 · station approach 77 · records 46 · black market 36 · follow-ups 25 · logbook 21 · event reach 70 |
| The same four failures as on the live build | Weapon data 2 of 33 (compares with a `main` that had no ship weapons) · combat effects, destruction section, 2 pixel-rounding limits with reduced samples |

Three older tests failed on the first run and pass now. Pirate guns (2 frame-rate checks) and the title menu (1 timing check) had run on an overloaded machine. Event reach did not know about the last approach, which stops one arrival in four; the test now rules it out before it checks the endings.

### Window sizes

11 window sizes in Chromium and Firefox, 4,988 checks: board, warrants, comms, maps, forks, demands, hunts, fights, receipts, logs, Most Wanted, turning the screen, reloading, double presses and keyboard focus.

- **4,984 pass.**
- **4 fail, and the live build does the same:** turning an emulated tablet to portrait cuts 11 to 53 page pixels off the left edge of the frame.

The game is made for a desktop window with mouse and keyboard, and touch and phone sizes are not a target. They were checked because the brief asked. Three limits come from the engine, not from this work, and nothing was changed for them:

- A window smaller than 960 × 640 scrolls instead of shrinking the game.
- On a phone the browser shrinks the whole page, so text is tiny until zoomed.
- Tooltips need a mouse. Every cost is also on the row itself.


## How the pilot was flown

The real game was played in Chromium by a simulated player pressing its buttons. No rule was recalculated outside the game, and no shipped file was changed for the study. The switches below are applied to the loaded page only.

| Configuration | Game | Switched off |
|---|---|---|
| **A** live | `ebe675e` | Nothing. No new pirate or bounty systems exist in it. |
| **B** pirates | `f8675e2` | The board offers nothing. |
| **C** board | `f8675e2` | Extra meetings, last approaches, what HOSTILE lanes owe, extra wreck finds. |
| **D** both | `f8675e2` | Nothing. |

- **Matched voyages.** Voyage 37 to Mars, for example, has the same map, captain, AI, crew, crop, ship, starting gold and player in all four. Captains, AIs, crews, crops and ships are drawn evenly at random from a fixed seed. After the first difference in the rules, two matched voyages can drift apart like any two games.
- **Replays.** Each voyage is fixed by its seed. 48 test voyages flown twice, on a busy machine, came out identical. Two faults were removed to get there: the test clock ran on by itself between steps, and visual effects shared the rules' dice. The weapon study's runner has both. They blur its replays but do not favor a side, and it was left untouched.
- **Checkpoints.** Every finished voyage is written at once, and a stopped block resumes after its last whole line. A voyage with any page error is flown again and never recorded.

**The four players.** Each flies 25 voyages per trail and configuration, and knows only what the screen shows: prices, odds, days and lane labels.

| Player | Gold kept back | Demands | Warrants | Lanes | Fights |
|---|---|---|---|---|---|
| Cautious | 60 | Free exit, then a talk at 60% or better, then pays, then runs | Never | Prefers SAFE | Last resort. Runs below 40 hull |
| Typical | 40 | A mix, weighed by odds and price | About half of those the ship is fit for | Mixed, scans before half the forks | Sometimes. Runs below 32 hull |
| Aggressive | 20 | Opens fire when fit | Any the ship is fit for | Prefers HOSTILE and the target's lane | Often, salvages when there is time. Runs below 25 hull |
| Weapon-study player | 20 | As in the weapon study, unchanged | Never | As before | As before |

- **Fit to fight** means more hull than the player's worst fight so far cost (35 before the first), plus 40, 30 or 15.
- **Two choices the old simulator never made.** WEAPONS HOT is now taken 0%, 12% or 55% of the time it is offered, and the cannon question in The Third Pulse 30%, 40% or 70% (cautious, typical, aggressive). The players do not know what either leads to.
- **Black-market guns.** Cautious never buys them, typical half the time.

**Reading the numbers.** Each cell is 100 voyages. Shares have 95% Wilson intervals. Differences are taken voyage by voyage with 95% intervals. With 100 voyages, a difference in survival under about 10 points cannot be told from chance.


## Not yet known

- **Survival changes under about 10 points on Interstellar and 7 on Mars.** The pilot cannot see them.
- **How much of the lateness is the game** and how much is the simulated players' optimism about time.
- **Real players.** Nobody knows how many people play like each of the four, and the totals depend on the mix.
- **Rare results**: misfires, The Third Pulse, burnt-out copies, and a warrant settled at the last approach, which never happened in the pilot. Focused tests cover the rules, not the frequency.
- **The full regression suites** have not been run on the final commit, as instructed.

## Screenshots

### Corrected in phase 2: before and after

Left: the build reviewed before (`9c35070`). Right: `f8675e2`.

**Nib Hook: "You missed me." is now spoken, in quotation marks. Every row says what it costs, and what a failed talk adds.**

![Nib Hook: "You missed me." is now spoken, in quotation marks. Every row says what it costs, and what a failed talk adds.](phase2/nib.jpg)

**Vyse: the choice rows, before and after.**

![Vyse: the choice rows, before and after.](phase2/cost-human.jpg)

**Blue Nacre: water, days and the diplomat's morale are all named.**

![Blue Nacre: water, days and the diplomat's morale are all named.](phase2/cost-water.jpg)

**A receipt with the diplomat aboard: "Diplomat −20 morale", where it said "Diplomat −20".**

![A receipt with the diplomat aboard: "Diplomat −20 morale", where it said "Diplomat −20".](phase2/receipt.jpg)

**The Continent, last approach: two ships used to arrive in the text. Now one does.**

![The Continent, last approach: two ships used to arrive in the text. Now one does.](phase2/fin-rock.jpg)

### The seven last approaches

**Vera Peal (human).**

![Vera Peal (human).](phase2/finale_human.jpg)

**Clerk Kett (insect).**

![Clerk Kett (insect).](phase2/finale_insect.jpg)

**Korra Mine (reptile).**

![Korra Mine (reptile).](phase2/finale_reptile.jpg)

**Rider 6 (robot).**

![Rider 6 (robot).](phase2/finale_robot.jpg)

**The Continent (rock).**

![The Continent (rock).](phase2/finale_rock.jpg)

**Duchess Brine (water).**

![Duchess Brine (water).](phase2/finale_water.jpg)

**Soft Deadline (unknown).**

![Soft Deadline (unknown).](phase2/finale_unknown.jpg)

### Window sizes

Desktop sizes, with the mouse.

**1920 × 1080: the board.**

![1920 × 1080: the board.](phase2/1920x1080_board.jpg)

**1366 × 768: a demand, with a row's cost open.**

![1366 × 768: a demand, with a row's cost open.](phase2/1366x768_scene-D09.jpg)

**1280 × 720: the map with a warrant's mark.**

![1280 × 720: the map with a warrant's mark.](phase2/1280x720_map-hunt-intercept.jpg)

**960 × 640: Most Wanted.**

![960 × 640: Most Wanted.](phase2/960x640_wanted.jpg)

Tablet and phone sizes, with touch. The game is not meant for these: they are here because the brief asked. A window smaller than 960 × 640 scrolls, as in the live game.

**1024 × 768 tablet: a warrant.**

![1024 × 768 tablet: a warrant.](phase2/1024x768_warrant.jpg)

**834 × 1194 tablet, portrait: the map at a fork.**

![834 × 1194 tablet, portrait: the map at a fork.](phase2/834x1194_map-fork-hostile.jpg)

**844 × 390 phone, on its side: a fight, scrolled.**

![844 × 390 phone, on its side: a fight, scrolled.](phase2/844x390_fight.jpg)

**390 × 844 phone, upright: the board.**

![390 × 844 phone, upright: the board.](phase2/390x844_board.jpg)


### Natural encounters

**01. An ordinary meeting, rolled by the travel scheduler on a Mars voyage.**

![An ordinary meeting, rolled by the travel scheduler on a Mars voyage.](images/01_ordinary_encounter.jpg)

**02. The same meeting after paying.**

![The same meeting after paying.](images/02_paid_and_released.jpg)

**03. Vessel Approaching with its captain and ship. The four original choices are unchanged.**

![Vessel Approaching with its captain and ship. The four original choices are unchanged.](images/03_vessel_approaching.jpg)

**04. Three gold and four fuel: what cannot be afforded is locked, and ways out remain.**

![Three gold and four fuel: what cannot be afforded is locked, and ways out remain.](images/04_no_gold_no_fuel.jpg)

**05. Eleven Seconds Unattended: mystery ship, claims officer, original choices.**

![Eleven Seconds Unattended: mystery ship, claims officer, original choices.](images/05_eleven_seconds_unattended.jpg)

**06. The bid, with its original result.**

![The bid, with its original result.](images/06_eleven_seconds_sold.jpg)


### Returning pirate recognition

**07. Dell Bracer, paid last time: the demand is 15% lower.**

![Dell Bracer, paid last time: the demand is 15% lower.](images/07_returning_customer.jpg)

**08. Dame Vespra, outrun last time: the demand is 10% higher.**

![Dame Vespra, outrun last time: the demand is 10% higher.](images/08_returning_prey.jpg)

**09. Unit 404, fooled last time: each trick is 10 points harder (55% and 65%; picture 33 has the usual 65% and 75%).**

![Unit 404, fooled last time: each trick is 10 points harder (55% and 65%; picture 33 has the usual 65% and 75%).](images/09_returning_outwitted.jpg)

**10. Admiral Bask, spared last time: ACCEPT SAFE PASSAGE is offered once.**

![Admiral Bask, spared last time: ACCEPT SAFE PASSAGE is offered once.](images/10_returning_indebted.jpg)

**11. Safe passage taken.**

![Safe passage taken.](images/11_safe_passage.jpg)

**12. Blue Nacre, who got away last time, with a personal line.**

![Blue Nacre, who got away last time, with a personal line.](images/12_returning_escaped.jpg)


### HOSTILE routes

**13. A fork, with VIEW THE MAP as its last row.**

![A fork, with VIEW THE MAP as its last row.](images/13_fork_with_view_the_map.jpg)

**14. HOSTILE and SAFE compared on the map.**

![HOSTILE and SAFE compared on the map.](images/14_hostile_and_safe_lanes.jpg)

**15. A concealed lane stays ??? with its risk unknown.**

![A concealed lane stays ??? with its risk unknown.](images/15_concealed_lane.jpg)

**16. The same voyage one stop earlier, after a scan has read the lane marker.**

![The same voyage one stop earlier, after a scan has read the lane marker.](images/16_lane_read_by_scan.jpg)

**17. The meeting a HOSTILE lane owes. It can still be settled peacefully.**

![The meeting a HOSTILE lane owes. It can still be settled peacefully.](images/17_inside_a_hostile_lane.jpg)


### Bounty Board, posters and communications

**18. Market Row, with the BOUNTY BOARD row.**

![Market Row, with the BOUNTY BOARD row.](images/18_market_row.jpg)

**19. The board as an Interstellar voyage rolled it.**

![The board as an Interstellar voyage rolled it.](images/19_bounty_board.jpg)

**20. A notice opened: the printed poster beside the moving ship.**

![A notice opened: the printed poster beside the moving ship.](images/20_expanded_poster.jpg)

**21. COMMS: the captain on record.**

![COMMS: the captain on record.](images/21_poster_comms.jpg)

**22. An accepted local warrant, ready to launch.**

![An accepted local warrant, ready to launch.](images/22_active_bounty.jpg)

**23. The last station offers local work only.**

![The last station offers local work only.](images/23_last_station.jpg)


### Hunts and map markers

**24. What a launch costs, before it is spent.**

![What a launch costs, before it is spent.](images/24_launch_confirmation.jpg)

**25. The target answers a civilian hail. No face yet.**

![The target answers a civilian hail. No face yet.](images/25_target_detected.jpg)

**26. Quorum-2 on the channel.**

![Quorum-2 on the channel.](images/26_target_hailed.jpg)

**27. After the free scan.**

![After the free scan.](images/27_target_scanned.jpg)

**28. Back at the same berth after a local hunt.**

![Back at the same berth after a local hunt.](images/28_same_berth_return.jpg)

**29. An interception: the red reticle.**

![An interception: the red reticle.](images/29_map_intercept_marker.jpg)

**30. A search: amber magnifiers.**

![A search: amber magnifiers.](images/30_map_search_markers.jpg)

**31. A search site that was not the one.**

![A search site that was not the one.](images/31_search_site_scanned.jpg)

**32. The map afterwards: that site is ticked off.**

![The map afterwards: that site is ticked off.](images/32_map_cleared_marker.jpg)


### Combat and settlements

**33. A wanted captain met by chance. OPEN FIRE says what the warrant pays.**

![A wanted captain met by chance. OPEN FIRE says what the warrant pays.](images/33_natural_warrant_match.jpg)

**34. The fight opens.**

![The fight opens.](images/34_combat_opening.jpg)

**35. Fire exchanged.**

![Fire exchanged.](images/35_combat_exchange.jpg)

**36. Next turn, with the damage showing.**

![Next turn, with the damage showing.](images/36_combat_damage.jpg)

**37. A warrant target destroyed.**

![A warrant target destroyed.](images/37_target_destroyed.jpg)

**38. Recover the wreck (8 days) or leave it (2 days).**

![Recover the wreck (8 days) or leave it (2 days).](images/38_recover_or_leave.jpg)

**39. Receipt: bounty 50g, salvage 7g.**

![Receipt: bounty 50g, salvage 7g.](images/39_receipt_recovered.jpg)

**40. Receipt: bounty 50g, no salvage.**

![Receipt: bounty 50g, no salvage.](images/40_receipt_left.jpg)

**41. Quorum-2 surrenders: custody, destruction or release.**

![Quorum-2 surrenders: custody, destruction or release.](images/41_target_surrendered.jpg)

**42. Custody: 80g.**

![Custody: 80g.](images/42_receipt_custody.jpg)

**43. Destroyed after surrender: 48g and 7g salvage.**

![Destroyed after surrender: 48g and 7g salvage.](images/43_receipt_destroyed.jpg)

**44. Released: unpaid.**

![Released: unpaid.](images/44_receipt_released.jpg)

**45. An offer of restitution.**

![An offer of restitution.](images/45_restitution_offer.jpg)

**46. Restitution: 32g.**

![Restitution: 32g.](images/46_receipt_restitution.jpg)


### Ship's Log

**47. The log after a capture, with BOUNTIES in its footer.**

![The log after a capture, with BOUNTIES in its footer.](images/47_ships_log.jpg)

**48. The Bounties page with a closed file.**

![The Bounties page with a closed file.](images/48_log_closed_file.jpg)

**49. The Bounties page with an active warrant.**

![The Bounties page with an active warrant.](images/49_log_active_bounty.jpg)


### Most Wanted

**50. Records, with the MOST WANTED button.**

![Records, with the MOST WANTED button.](images/50_records.jpg)

**51. Thirty-five files, met and sealed.**

![Thirty-five files, met and sealed.](images/51_most_wanted.jpg)

**52. One captain's file.**

![One captain's file.](images/52_most_wanted_file.jpg)


### Final interception

**53. The last pirate before the colony. CONTACT DESTINATION CONTROL is free.**

![The last pirate before the colony. CONTACT DESTINATION CONTROL is free.](images/53_one_last_thing.jpg)

**54. The free exit taken.**

![The free exit taken.](images/54_finale_free_exit.jpg)

**55. The arrival that follows.**

![The arrival that follows.](images/55_finale_arrival.jpg)

**56. The same meeting, fought by choice.**

![The same meeting, fought by choice.](images/56_finale_voluntary_combat.jpg)


### All 35 captains

One sheet per species. Each row is one captain: the poster beside the moving ship, the captain on COMMS, and the same captain and ship met in flight.

**Human:** Dell Bracer (BW-01), Jory Vale (BW-02), Nix Tally (BW-03), Vera Peal (BW-04), Vyse (BW-05)

![Human captains](captains/human.jpg)

**Insect:** Dame Vespra (BW-06), Clerk Kett (BW-07), The Hon. Grub (BW-08), Pip Six (BW-09), Choir Nine (BW-10)

![Insect captains](captains/insect.jpg)

**Reptile:** Old Sile (BW-11), Sar Venn (BW-12), Admiral Bask (BW-13), Korra Nine (BW-14), Irix (BW-15)

![Reptile captains](captains/reptile.jpg)

**Robot:** Unit 404 (BW-16), Quorum-2 (BW-17), Rider 8 (BW-18), Latchkey (BW-19), Mira Offset (BW-20)

![Robot captains](captains/robot.jpg)

**Rock:** Parish Flint (BW-21), Kilnchild (BW-22), The Continent (BW-23), Aunt Shale (BW-24), Melt Boss (BW-25)

![Rock captains](captains/rock.jpg)

**Unknown:** Nib Hook (BW-26), Postmaster Rue (BW-27), Your Relief (BW-28), Soft Deadline (BW-29), Uncle Hush (BW-30)

![Unknown captains](captains/unknown.jpg)

**Water:** Duchess Brine (BW-31), Blue Nacre (BW-32), Fin Sawtell (BW-33), The Sounding (BW-34), Bosun Foam (BW-35)

![Water captains](captains/water.jpg)
