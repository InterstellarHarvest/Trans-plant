# Pirates and the Bounty Board: phase 3C

| | |
|---|---|
| Under review | `integration/pirates-bounty-20261231` at `0f6bc41a6049658e91f53d34f334d678a842c50e` |
| Compared with | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` (live, A) and `d8d3028586f622b81f2e587dff72fd52b276d023` (phase 3B, B, C and D) |
| Reviewed before | [Phase 3A and 3B](PHASE3.md), [phases 1 and 2](REVIEW.md) |
| State | Local commits only. The integration branch is not pushed. Nothing is merged or deployed. |
| Done | The two approved corrections, and exactly 3,000 new voyages |
| Waiting for | Owner and PMO [decisions](#decisions-requested) |

Contents: [summary](#summary) · [what changed](#what-changed) · [tests](#focused-tests) · [the study](#the-study) · [the two corrections](#what-each-correction-did) · [the estimate](#is-the-estimate-right-now) · [lateness](#lateness-and-endings) · [survival](#interstellar-survival) · [mysteries](#interstellar-mysteries) · [guns](#guns) · [bounties](#bounties) · [pirates met](#pirates-met-and-other-content) · [concerns](#every-concern-by-kind) · [decisions](#decisions-requested) · [readiness](#readiness)

## Summary

1. **Both corrections work as approved.** No warrant is posted or taken where a voyage starts, and the board opens at the first station on the way. The Interstellar estimate is now about 5 days too hopeful at the start, down from 14.
2. **Interstellar survival recovers about half of what it lost.** 81.2% arrive, against 77.8% in phase 3B and 85.0% on the live game. What is left (−3.8, interval −8.0 to +0.4) comes from pirates met by chance, not from the board.
3. **Mutiny is back to the live rate:** 23 voyages in phase 3B, 11 now, 10 live. The honest estimate did that, not the closed board.
4. **Lateness hardly moves.** +12, +19 and +14 points against live on Lunar, Mars and Interstellar. On Lunar it is almost all one kind of player, by choice. Mars is the trail where careful players are late too.
5. **The mystery shortfall is about half chance.** The live sample it was measured against ran high. The real gap is nearer 5 to 10% than 20%.
6. **The genuine cannon is sold too late to be bought.** It is offered 94% of the way through the voyage, to a purse of 8 gold.
7. **No new defect in the game.** No more simulation is needed for the decisions below.

## What changed

| Commit | Change | Files |
|---|---|---|
| `71ba567` | No Bounty Board at the station a voyage starts from. | `engine/js/bounty.js`, `index.html` |
| `0f6bc41` | On Interstellar the estimate counts 2.4 days a stop instead of 2. **Final commit, the one the study flew.** | `index.html`, `engine/js/screens/orders.js` (comments) |

No price, reward, chance, deadline, enemy, event, captain or artwork changed.

### The departure station

Market Row opens there as before, without its BOUNTY BOARD row. The ship's log shows no notice and no "nothing posted" line for it. A saved voyage that already holds a warrant from there keeps it.

![Market Row where a voyage starts, before and after](phase3c/01_departure_before_after.jpg)
![The log's bounty page at the same moment, before and after](phase3c/02_departure_log_before_after.jpg)

The first station on the way, and its board:

![The first station's Market Row and its board](phase3c/03_first_station_and_its_board.jpg)

### The days estimate

One figure feeds Orders, warrants, the launch, the hunt and the wreck, so they cannot disagree. Lunar and Mars are unchanged.

![Orders, before and after](phase3c/04_orders_before_after.jpg)
![A warrant, before and after](phase3c/05_warrant_before_after.jpg)
![The launch, before and after](phase3c/06_launch_before_after.jpg)
![Already late, before and after](phase3c/07_already_late_before_after.jpg)
![Meeting the target, and the wreck, before and after](phase3c/08_hunt_and_wreck_before_after.jpg)

**One consequence to know.** The "behind schedule" scenes still use the old two days, because moving them would change which scenes appear. On Interstellar, Orders can therefore say "late" a little before those scenes begin.

## Focused tests

On `0f6bc41`, now 144 checks.

| Browser | Over HTTP | From disk |
|---|---|---|
| Chromium | [144 of 144](results/phase3c/chromium_http.txt) | [144 of 144](results/phase3c/chromium_file.txt) |
| Firefox | [144 of 144](results/phase3c/firefox_http.txt) | [144 of 144](results/phase3c/firefox_file.txt) |

- New: the departure station on 200 maps a trail, 24 starts, 36 first stations and older saves; the estimate at 2,196 places and speeds; 12 voyages flown with either figure, identical in everything but the number shown.
- In the last round one Firefox page took over 30 seconds to open while twelve browsers started together. The same set passed alone.
- **Known before this work**, and unchanged: ship weapons 2 of 1,550 and combat effects 2 of 1,213, as explained in [phase 3A](PHASE3.md#focused-tests). Neither full regression suite was run, as instructed.

## The study

Exactly 3,000 new voyages, 500 in each of six cells, 125 of each simulated player, on phase 3B's own seeds, ships, crews and players.

| | | Trails |
|---|---|---|
| **D1** | The corrected game, as it would ship | Lunar, Mars, Interstellar |
| **B1** | Pirates without the board, new estimate | Interstellar |
| **D2** | Only the departure board closed | Interstellar |
| **D3** | Only the new estimate | Interstellar |

- **Run:** 19:18:04 to 20:22:59 on 2026-12-31, 1 hour 5 minutes, 8 workers, 0.77 voyages a second. No errors, retries or restarts.
- **Valid:** no duplicate or missing seed, gold and days balance in every voyage, warrant payments equal the files. [All checks](results/phase3c/integrity.txt)
- **The switches hold.** Players who never hunt fly the same voyage with the board open or closed, in 1,250 of 1,250 pairs. The player who ignores the calendar flies the same voyage with either estimate, in 375 of 375.
- **Comparable with phase 3B:** 64 of its voyages flown again with today's build came out the same.

[Method and limits](results/phase3c/methodology.md) · [tables](results/phase3c/tables.md) · every outcome: [Lunar and Mars](results/phase3c/tables_lunar_mars.md), [Interstellar](results/phase3c/tables_interstellar.md)

## What each correction did

Interstellar, in points. Each correction is measured twice, with and without the other, and averaged.

| | Board closed at the start | New estimate | Both (D1 − D) | Left against live (D1 − A) |
|---|---|---|---|---|
| Arrived | +1.1 (−1.7 to 3.9) | +2.3 (−0.3 to 4.9) | +3.4 (−0.4 to 7.2) | −3.8 (−8.0 to 0.4) |
| Arrived late | +0.7 (−2.3 to 3.7) | −0.9 (−4.1 to 2.3) | −0.2 (−4.6 to 4.2) | **+14.4** (9.2 to 19.6) |
| Top ending | +1.8 (−0.3 to 3.9) | +1.6 (−0.8 to 4.0) | **+3.4** (0.2 to 6.6) | **−12.4** (−17.2 to −7.6) |
| Lost to mutiny | −0.3 (−1.7 to 1.1) | **−2.1** (−3.3 to −0.9) | **−2.4** (−4.3 to −0.5) | +0.2 (−1.5 to 1.9) |
| Lost to the hull | −0.5 (−2.5 to 1.5) | +0.1 (−1.2 to 1.4) | −0.4 (−2.8 to 2.0) | **+3.8** (1.5 to 6.1) |
| Days given to hunts | **−0.6** | **−0.8** | **−1.4** | +2.5 |
| Any upgraded gun | **−4.6** | **−3.0** | **−7.6** (−11.1 to −4.1) | +6.4 (2.2 to 10.6) |

Bold: clear of chance. The two corrections do not clearly help or hinder each other (arrival +1.0, −3.2 to 5.2; lateness +2.2, −2.8 to 7.2).

**Closing the departure board, by trail** (D1 against D; on Interstellar the closed board's own effect):

| | Lunar | Mars | Interstellar |
|---|---|---|---|
| Arrived late | −2.6 (−5.8 to 0.6) | +1.6 (−1.9 to 5.1) | +0.7 (−2.3 to 3.7) |
| Top ending | −0.4 (−1.0 to 0.2) | +1.6 (−0.7 to 3.9) | +1.8 (−0.3 to 3.9) |
| Hunters who used to start at once | 184 of 186 hunt later instead | 145 of 160 | 190 of 221 (both corrections) |

Phase 3B expected more from this. Those players do not give up hunting. They take their first warrant later, a quarter to a third of the way along, and spend about the same days on it.

## Is the estimate right now?

Interstellar arrivals in D1. Error is the days still needed in fact, less the days shown: plus means too hopeful.

| | Old figure | New figure | New, never took a warrant |
|---|---|---|---|
| At the first stop | +14.3 | **+4.9** ±0.9 | +3.1 ±1.2 |
| A quarter of the way | +11.8 | +4.9 | +4.1 |
| Halfway | +8.7 | +4.2 | +4.1 |
| Three quarters | +4.3 | +2.1 | +1.9 |
| Last station | −1.1 | −1.4 | −1.3 |
| Taking a warrant | +14.3 | +7.7 | – |
| Launching a pursuit | +13.5 | +8.8 | – |
| At a wreck, for those who salvaged it | +10.7 | +4.9 | +3.5 (11 voyages) |

- **How often it is right.** At the first stop it is within 3 days for 26% of arrivals, too hopeful for 56% and too cautious for 18%. Before: 9%, 89% and 1%. At the last station, 97% are within 3 days.
- **It is not too gloomy late on:** 1.4 days cautious at the last station.
- **What it cannot know.** Where a warrant was taken, 5.3 of the 7.7 days missing are hunts the player went on to choose. About 20 days a voyage are work at stops the player chose.
- **Players now get a warning.** Among voyages that arrived, 75% of Interstellar warrants were taken with under 8 days to spare on show, against 25% with the old figure (D2). 62% of those then arrived late, and 45% of the rest.
- **It changes decisions.** Hunters spend less on wrecks: about 2.1 salvage days a voyage instead of 4.2. Typical players arrive late 12 to 15 points less often.
- Lunar is right to within 2 days at the first stop. Mars is 5.2 hopeful there, 3.6 for voyages without a warrant.

No further change to the estimate was made.

## Lateness and endings

| | A live | B pirates only | D phase 3B | **D1 corrected** | D1 − A | D1 − D |
|---|---|---|---|---|---|---|
| **Late, of all voyages** · Lunar | 0.8% (4/500) | 6.6% (33) | 15.8% (79) | **13.2%** (66) | +12.4 (9.4 to 15.4) | −2.6 (−5.8 to 0.6) |
| Mars | 31.0% (155) | 43.6% (218) | 48.0% (240) | **49.6%** (248) | +18.6 (13.5 to 23.7) | +1.6 (−1.9 to 5.1) |
| Interstellar | 21.8% (109) | 30.0% (150, B1) | 36.4% (182) | **36.2%** (181) | +14.4 (9.2 to 19.6) | −0.2 (−4.6 to 4.2) |
| **MADE IT** (top ending) · Lunar | 24.0% (120) | 16.4% (82) | 11.4% (57) | **11.0%** (55) | −13.0 (−16.3 to −9.7) | −0.4 (−1.0 to 0.2) |
| Mars | 47.2% (236) | 35.4% (177) | 30.6% (153) | **32.2%** (161) | −15.0 (−19.3 to −10.7) | +1.6 (−0.7 to 3.9) |
| Interstellar | 42.2% (211) | 33.4% (167, B1) | 26.4% (132) | **29.8%** (149) | −12.4 (−17.2 to −7.6) | +3.4 (0.2 to 6.6) |
| **Arrived** · Lunar | 100% (500) | 99.8% (499) | 100% (500) | **99.8%** (499) | −0.2 | −0.2 |
| Mars | 92.4% (462) | 90.8% (454) | 90.4% (452) | **91.8%** (459) | −0.6 (−3.5 to 2.3) | +1.4 (−0.8 to 3.6) |
| Interstellar | 85.0% (425) | 80.4% (402, B1) | 77.8% (389) | **81.2%** (406) | −3.8 (−8.0 to 0.4) | +3.4 (−0.4 to 7.2) |

Living crops: 99.8%, 91.8% and 80.8%, against 100%, 92.4% and 84.8% live. Late arrivals are a median of 2, 5 and 6 days late.

**Late arrivals by player**, points against live (125 voyages each):

| | Lunar | Mars | Interstellar |
|---|---|---|---|
| Cautious | 0 | **+9.6** (2.1 to 17.1) | +5.6 (−3.7 to 14.9) |
| Typical | +2.4 (−1.1 to 5.9) | **+22.4** (11.5 to 33.3) | **+12.0** (1.9 to 22.1), was +27.2 |
| Aggressive | **+46.4** (37.3 to 55.5), was +55.2 | **+30.4** (19.4 to 41.4) | **+27.2** (15.6 to 38.8), was +14.4 |
| Weapon-study player | +0.8 | **+12.0** (1.2 to 22.8) | **+12.8** (2.4 to 23.2) |

- **Lunar: a fair trade.** 60 of the 66 late arrivals are aggressive players. 52 of those 60 would have been on time without the days they gave to hunts.
- **Mars: partly out of the player's hands.** The cautious player never hunts and gives pirates 0.9 days more than live, yet is late 10 points more often, because Mars leaves almost nothing spare. Of 248 late arrivals, 189 are late without a board as well.
- **Interstellar: typical players gained most.** Aggressive ones are late more often than in phase 3B mainly because more of them now survive to arrive (99 of 125, was 84).
- **When the deadline goes by.** Most late voyages reach their last station in time and run over after it. It had already passed for 2 of 66 on Lunar, 72 of 248 on Mars and 47 of 181 on Interstellar.
- **Voyages that never took a warrant** are late 1%, 44% and 36% of arrivals in D1, against 1%, 34% and 26% for all live arrivals.

| Hunting voyages in D1, of arrivals | Lunar | Mars | Interstellar |
|---|---|---|---|
| Late, at least one warrant paid | 62 of 233 | 124 of 188 | 74 of 138 |
| Late, took some, none paid | 1 of 5 | 9 of 10 | 22 of 31 |
| Late, two warrants or more | 26 of 104 | 65 of 99 | 43 of 74 |
| Days given to hunts | 5.0 | 6.1 | 5.8 |
| Warrants taken when already late | 0 of 343 | 28 of 362 | 20 of 330 |
| First warrant, share of the way | 32% | 26% | 20% |

## Interstellar survival

| Voyages lost, of 500 | A live | B | C | D | **D1** | B1 |
|---|---|---|---|---|---|---|
| Hull | 11 | 26 | 13 | 32 | **30** | 27 |
| Mutiny | 10 | 11 | 24 | 23 | **11** | 9 |
| Captain lost | 28 | 22 | 26 | 24 | **18** | 22 |
| Thirst | 7 | 18 | 8 | 11 | **14** | 16 |
| Air, hunger, no crew | 19 | 21 | 26 | 21 | **21** | 24 |
| **All** | 75 | 98 | 97 | 111 | **94** | 98 |

**D1's 94 losses, by what led to them:**

| | |
|---|---|
| A. Destroyed in the fight itself | 0. A lost fight never destroys the ship. It limps away at hull 1. |
| B. Hull gave out after surviving a fight | 30 |
| C. Mutiny on a ship that had fought | 11 |
| D. Nothing to do with pirates | 45 (46 live) |
| E. Cannot be told | 8 |

- **One lost fight does it, not a slow decline.** The 45 ships lost within three stops of a fight went into it with a median of 70 hull and came out with 1. 20 of the 30 hull losses followed a lost fight. 43% of lost fights end in a lost voyage, against 18% of the others.
- **What finishes them:** a mishap on the way in 16 cases, a scene in 14. A cracked hull draws more mishaps by design (ruling 143).
- **Repairs are usually within reach.** 24 of the 30 had at least one free turn at a stop first, and 18 had the parts. In 5 the same stop's own event ended the voyage before the player had a turn.
- **Fights are well spaced:** 6.9 stops apart on average, 3% within one stop.
- **Every fatal fight brought by a new pirate could have been refused.** All 15 had a certain peaceful way out.
- **The cause is pirates met by chance, not the board.** Without the board the loss is −4.6 (−8.4 to −0.8). The board adds nothing clear (+0.8).
- **Mutiny** still goes with lost fights (6 of 11) but is no longer more common than live. Finishing off a surrendered crew shows no link here (0 of 28).
- **HOSTILE lanes pay their way.** Ships that took one arrived at least as often as the rest (Interstellar aggressive: 50 of 59, others 49 of 66) and earned slightly more. Players chose them, so this is not proof.
- **Cautious players are safe:** 110 of 125 arrive, live 104.
- **Players who lose most:** typical −10.4 (−19.0 to −1.8) and the weapon-study player −10.4 (−18.7 to −2.1). The aggressive player is back to the live rate.

**Against the design.** Ruling 141 aims for about 70% of careful Interstellar runs to succeed. The corrected game gives 81% overall and 88% for the cautious player.

**The study overstates hull losses.** Every ship starts with a Repair Kit (+10 hull) that the simulated players never open, in any configuration. 13 of the 30 ships lost to the hull still had one.

Hull on arrival or loss: −8.0, −8.7 and −10.9 against live. Interstellar is just past the line of 10.

## Interstellar mysteries

| A voyage | A live | B | C | D | **D1** | B1 |
|---|---|---|---|---|---|---|
| Mysteries | 1.33 ±0.09 | 1.16 | 1.15 | 1.07 ±0.08 | **1.14** ±0.09 | 1.20 |
| … when it arrived | 1.36 | 1.22 | 1.21 | 1.18 | 1.19 | 1.28 |
| … when it was lost | 1.20 | 0.91 | 0.93 | 0.70 | 0.93 | 0.89 |
| None at all | 23.8% | 27.2% | 25.8% | 30.2% | 30.4% | 26.8% |
| Other scenes, each a chance for one | 19.8 | 19.6 | 19.8 | 19.6 | 19.7 | 19.6 |
| Different ones met by all | 19 | 18 | 19 | 19 | 19 | 19 |

- **About half of the fall is a lucky baseline.** The weapon study flew 1,000 other voyages on the same live game and met **1.19 ±0.06** each. Against that, D1 is down about 4% and D about 10%. The two live samples together (1.23) give 8% and 13%.
- **The rest is competition inside the draw.** When nothing is wrong aboard, mysteries hold 7.1% of a draw. When the ship is late, just fought or damaged, other scenes take extra weight and they hold 4.2%. Pirates and hunts make those states more common.
- **The estimate helped a little.** "Behind schedule" was on in 13.1% of draws with the old figure (D2) and 10.2% with the new one.
- **Not the cause:** the pirate scheduler (a drawn mystery is protected and pirates wait), shorter voyages (22.7 stops live and now), fewer scenes, repeats (none).
- They thin out towards the end, where such states are most common: 0.18 in the last quarter, 0.26 live. 35% come before any pirate, 49% live.
- Alien guns or blueprints from mysteries: 10.0% of voyages, 11.8% live.

**This corrects phase 3B,** which gave condition scenes as the main cause of a 20% fall. They are a real cause of a smaller one.

## Guns

| D1, share of voyages | Lunar | Target | Mars | Target | Interstellar | Target |
|---|---|---|---|---|---|---|
| Blueprint | 3.4% | 3–5 | 14.4% | 10–15 | 18.4% | 20–30, within error |
| Genuine Twin | **37.4%** (live 22.4) | 10–20, above | 27.8% (live 11.2) | 25–40 | 32.6% (live 24.0, D 40.0) | 40–60, below |
| Black-market Twin | 7.6% | – | 2.8% | – | 4.8% | – |
| Genuine cannon | 1.0% | 1–2 | 2.6% | 4–8, within error | 7.0% | 10–15, below |
| … of these, built | 1 voyage | – | 5 | – | 22 | – |
| Black-market cannon | 1.4% | – | 1.0% | – | 1.0% | – |
| Any upgrade | **45.8%** (live 32.4) | 20–35, above | 32.0% (live 18.8) | 45–65, below | 39.2% (live 32.8, D 46.8) | 65–85, below |
| Owners who fired it | 42% (live 7) | | 56% (live 26) | | 61% (live 38) | |

- **Fewer guns in the first fifth of the voyage:** D 26 to 29% of first upgrades, D1 13 to 20%, live 10 to 16%. On Lunar the total did not fall. Hunters buy a little later.
- **Lunar was above its target before this work.** Live already sits at 22% and 32%.
- **Black-market guns failed for good** in 10 voyages in D1, too few to judge. No owner who fought was ever left without a working gun.
- **Any upgrade, all trails:** Merchant 66%, CHIP 46%, both 81%, neither 34%.

**Why nobody buys the genuine cannon.** In D1 on Mars and Interstellar:

| | |
|---|---|
| Offers | 61 in 1,000 voyages |
| Asked | 150 gold, 128 or 135 with a discount |
| When | 94% of the way, on average |
| Gold held at that moment | median 8, most 143 |
| Could pay full price, the price asked, or keep 20 back | 0, 0, 0 |
| Already had an upgraded gun | 20 |
| Voyages that ever held 150 | 6.6% on Mars, 10.4% on Interstellar |

It is sold only in alien back rooms, and the one room the route guarantees is at the last alien station (ruling 154). By then the gold has gone on supplies, repairs and Twins. So it is timing and money, not the players' taste. The price was not changed.

## Bounties

| D1, players who hunt | Lunar | Mars | Interstellar |
|---|---|---|---|
| Boards with a notice, a voyage (D) | 3.6 (4.6) | 4.7 (5.6) | 5.1 (5.9) |
| Voyages with no notice anywhere | 0 of 250 | 0 of 250 | 2 of 250, both lost early |
| Warrants taken, a voyage (D) | 1.37 (1.35) | 1.45 (1.77) | 1.32 (1.68) |
| Captured / destroyed / settled | 98 / 130 / 98 | 141 / 138 / 46 | 83 / 110 / 32 |
| Escaped or beaten / expired | 17 / 0 | 27 / 10 | 68 / 34 |
| Warrant money in a hunting voyage | 43 | 77 | 68 |
| Extra repairs and supplies, against no board | +5 | +13 | +10 |
| Left at the end, against no board | +7 ±4 | +4 ±4 | +4 ±4 |
| Arrived, against no board | 0 | +2 points | +2 points |
| Late, against no board | +14 | +14 | +14 |
| Top ending, against no board | −11 | −7 | −8 |

- **Hunting later still pays.** A warrant from the first third of the voyage returns 30, 47 and 49 gold on average, against 32, 49 and 54 from the departure station in phase 3B.
- **It is a real trade:** more gold and guns, a later arrival and fewer top endings.
- **Hunters who were never paid** (5, 11 and 50 voyages) gain nothing. On Interstellar they arrive 8 points less often.
- **Gold at the first station on the way** for hunters: 63, 57 and 53. Most held: 116, 121 and 134. At the end: 29, 15 and 17.
- **Gold left at the end,** everyone, against live: 23 → 26, 15 → 15, 17 → 17.
- **Closing the departure board broke nothing.** The last station still has its board (499, 461 and 411 voyages), no notice came back, no pirate was taken twice, nothing was paid twice, and the purse never went below zero.
- Lunar's gold earned is +24% on live, past the 15% line (78 → 96). It is spent before the end.

## Pirates met and other content

| D1 | Lunar | Mars | Interstellar |
|---|---|---|---|
| Natural meetings a voyage | 1.05 (1–2) | 1.92 ±0.10 (2–3) | 2.91 ±0.13 (3–5) |
| At least one | 76.0% (70–85) | 89.8% (90–98) | 95.4% (97+), 93–97 |
| After halfway | 60.2% (50+) | 76.4% (75+) | 84.2% (90+) |
| Hunts met | 0.68 | 0.70 | 0.59 |
| Share of scenes (limit 25%) | 17.2% | 16.1% | 17.7% |
| Share of days (limit 20%) | 5.1% | 3.8% | 3.2% |
| Straight after another (limit 10%) | 1.7% | 6.5% | 7.4% |
| Above the range (limit 20%) | 1.6% | 9.6% | 4.4% |

- **Interstellar sits just under its range,** as in phase 3B, because voyages lost early meet fewer. Hunts also push natural meetings back a little: 3.11 without the board.
- **Peaceful play holds.** Every demand had a way out needing no luck and no fight. The cautious player arrives 125, 115 and 110 times of 125, against 125, 112 and 104 live.
- **Other scenes are intact:** 8.8, 15.9 and 19.7 a voyage, live 8.8, 15.8 and 19.8. Past the 5% line and clear of chance: mysteries only, on Lunar (0.26 → 0.20) and Interstellar.
- **HOSTILE lanes:** every one was met or let go by rule. Two ships were lost on the last stop of one, while pirates were holding off because the ship was in a critical state. That is the intended mercy.

## Every concern, by kind

| Kind | |
|---|---|
| **Confirmed defect in the game** | None in 3,000 voyages. |
| **Confirmed measuring defects** | The simulated players never open the Repair Kit, so hull losses are overstated in every column. Phase 3B overstated the mystery fall, from a live sample that ran high. Rarely, ship data loading at a different moment changes a fight's dice in a replay: 1 outcome in 64 on the first pass and none in the second. It favours nobody. |
| **Supported by evidence** | Lateness on Mars, including for careful players. Interstellar hull losses after a lost fight to pirates met by chance. Fewer top endings on every trail. |
| **Expected result of a choice** | Lunar lateness. Hunters arriving late but richer. Aggressive ships arriving battered. |
| **There before this work** | Lunar Twins above target. Mars's thin margin: 31% late on the live game. The cannon out of reach. |
| **Not enough evidence** | The exact size of the Interstellar survival loss. Black-market failures. Whether HOSTILE lanes are worth it. Lunar mysteries. |
| **Acceptable** | Mutiny. The estimate. Bounty income and access. Peaceful play. Pirate frequency and repetition. Interstellar mysteries. |

## Decisions requested

Nothing below has been changed.

| # | Question | Smallest options and what they cost | Recommendation |
|---|---|---|---|
| 1 | Mars: careful players are late more often. | **a)** Accept. **b)** One more day on the Mars deadline. Counted on the recorded voyages, late falls from 49.6% to 44.2%, and the cautious player from 35 to 32 of 125 (live 23). It also eases Mars for everyone. **c)** Two more days: 37.4%, and 26 of 125. **d)** Leaving a wreck takes 1 day, not 2: 46.6%. It helps only those who fight. | **c.** Of these, only c brings the careful player back near live (+2 points; b leaves +7). It is one number, and hunting still costs its days. Then a short check. |
| 2 | Interstellar survival, −3.8 points. | **a)** Accept. It is still above the 70% goal of ruling 141. **b)** A lost fight leaves 20 hull instead of 1. One number, for every lost fight on every trail. It would make defeat, and so hunting, cheaper. | **a.** Careful players lose nothing, every new pirate's fight can be refused, and the study overstates the loss. |
| 3 | Lunar and Interstellar lateness, and fewer top endings. | **a)** Accept as the price of fighting and hunting. **b)** Option 1d on all trails: late falls to 9.4% and 34.4%. | **a.** Lunar's comes from hunts players chose, and Interstellar players are now warned. |
| 4 | The genuine cannon is never bought. | **a)** Accept: it is found or built. **b)** Guarantee the first alien back room on the route, not the last. Few could pay then either. **c)** Lower the price. At the gold players hold there, even 75 would rarely be affordable. | **a.** |
| 5 | Interstellar mysteries. | **a)** Accept. **b)** More weight for mysteries while a ship is late or damaged. | **a.** Most of the alarm was the baseline. |

The figures in 1 and 3 recount recorded voyages with the same choices. Real players would spend some of the extra time, so they are the most each option could give.

## Readiness

- **More simulation is not needed** for these decisions. If 1b or 1c is approved, 500 Mars voyages (D1, same seeds, about 10 minutes) would confirm it. If 2b is chosen, about 1,000 Interstellar voyages.
- **Ready for the final regression work** once the decisions are made. If the recommendations are followed, the only change left is the Mars deadline, one number.
- **Not done, and waiting for approval:** the full regression suites, the release process, a production pull request, merging and deploying.
