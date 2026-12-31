# Pirates and the Bounty Board: review evidence

This branch holds a report, screenshots and test logs. It is not part of the game and is never merged.

| | |
|---|---|
| Under review | `integration/pirates-bounty-20261231` at `9c35070ace9ef6e3ee299b601a9458779afbc866` |
| Built on | `ebe675e2c489a6f7e431e7763114b7f9946be7ba` (live) |
| State | Local commits only. The integration branch is not pushed. Nothing is merged or deployed. |
| Waiting for | Gameplay and visual approval |
| Not started, as instructed | Simulation pilot, full regression suites |

Contents: [review decisions](#review-decisions-and-what-changed) · [the 11 implementation decisions](#the-11-implementation-decisions) · [open questions](#open-questions) · [tests](#focused-test-results) · [not yet known](#not-yet-known) · [simulation runtime](#proposed-simulation-runtime) · [screenshots](#screenshots)

## Review decisions and what changed

| Decision | Result |
|---|---|
| Vessel Approaching keeps its captain and ship | Approved. Its four original choices are unchanged. Picture 03. |
| Eleven Seconds Unattended stays a mystery encounter | Changed. Its claims officer is no longer one of the 35 captains. Pictures 05 and 06. |
| VIEW THE MAP at forks | Approved. A new test opens the map at a fork, closes it and compares the voyage: same pending fork, same state, no time or resources spent. Pictures 13 to 15. |

**Eleven Seconds Unattended.** The mystery ship, animated officer, text, choices, rewards and cannon chance are kept. The meeting no longer touches Most Wanted, a captain's memory, a bounty, the pirate schedule or what a HOSTILE lane owes. The `met_pirates` flag behaves as it did in the weapon release. All of this holds after a save and reload. Across 30 matched seeds, the officer, ship, choices and flag were identical to the live game.

Three faults were found and fixed during this pass:

1. A bounty target at the same stop could have replaced Eleven Seconds Unattended, and the cannon chance with it.
2. Eleven returning captains' lines showed doubled quotation marks.
3. On the map, a scan's difficulty tag was hidden under the HOSTILE badge.

## The 11 implementation decisions

| # | Decision | Status |
|---|---|---|
| 1 | The older pirate events keep their own difficulty and loot. On a HOSTILE lane they also get the extra HOSTILE find. | To confirm |
| 2 | A protected event at the end of a HOSTILE lane plays first and the pirates come after it. A crisis also comes before a hunt. | To confirm |
| 3 | Vessel Approaching shows an animated captain and ship. Its original choices are unchanged. | **Approved** |
| 4 | Eleven Seconds Unattended was counted as a meeting with a listed captain. It is now a mystery encounter only. | **Changed as directed** |
| 5 | A SCAN that reaches an uncharted lane reveals its marker. Picture 16. | To confirm |
| 6 | Forks have a VIEW THE MAP row, because the map button cannot be reached there. | **Approved** |
| 7 | The roster gives a pronoun for 14 captains, and scenes follow it. For the other 21, a scene keeps the pronoun its script was written with. | To confirm |
| 8 | Long scene openings run some narration lines together to fit the panel. The words are unchanged. | To confirm |
| 9 | A stop with a very long name goes by its map label (such as Planet 4) on warrants and the map. | To confirm |
| 10 | The pirate schedule treats fuel, food, water or oxygen at 12 or less as critical. The package says 10 but asks for the stricter of its limit and the game's own, which is 12. | To confirm |
| 11 | Small labels not in the package were written during integration: safe passage, relief, the prepared row, hunt and search text, the yield text and the NORMAL RISK card. | To confirm |

The empty-tank finale behavior was also reviewed and accepted. It has its own regression section, `late`.

## Open questions

1. **Nib Hook (BW-26).** The returning line "You missed me." has no quotation marks in the approved package, unlike the other captains' spoken lines. It is shown as approved. Should it get them?
2. **The claims officer's face.** It is drawn from the pirate portraits, as in the live game, so the officer can look like a listed captain while not being one. Is that acceptable?

## Focused test results

Run on `9c35070`:

| Browser | Served over HTTP | Opened from disk |
|---|---|---|
| Chromium | [100 of 100](results/chromium_http.txt) | [100 of 100](results/chromium_file.txt) |
| Firefox | [100 of 100](results/firefox_http.txt) | [100 of 100](results/firefox_file.txt) |

Meetings per voyage, from the 40 seeds per trail in that test:

| Trail | Average | Target |
|---|---|---|
| Lunar | 1.6 | 1 to 2 |
| Mars | 2.3 | 2 to 3 |
| Interstellar | 3.9 | 3 to 5 |

**Older tests that touch the changed code.** These ran on two earlier commits of the branch, not on the final one. The commits after them are the claims officer change, the quotation marks and the map tags.

| Commit | Passed with no failures |
|---|---|
| `b52b5a5` (claims officer), Chromium | Mystery encounters 1,811 · weapon finds 151 · ship exteriors 1,577 (one ship per species) · event reach 70 · save fixtures 541 |
| `81d4265` (first review), Chromium | Save and quit 73 · title menu 80 · title overlays 135 · parity: combat 94, encounter 87, shell 117, inventory 76, log 73 · black market 36 · follow-ups 25 · logbook 21 · choice tooltips 135 · pirate guns 1,147 · records · approach |
| `81d4265`, Firefox | Records · title menu · save fixtures · approach · parity log and inventory · black market · logbook · choice tooltips · follow-ups |

**Four checks fail, and the same four fail on the live baseline:**

- Weapon data, 2 of 33: they compare against a `main` that did not have the ship weapons yet.
- Combat effects, 2 pixel-rounding limits in the ship-destruction section, run with fewer samples than usual. Its other sections pass.

## Not yet known

- The effect on the economy. No simulation has been run.
- The full regression suites have not been run.
- Pirate guns, ship exteriors and combat effects were tested in Chromium only.
- Touch input was not tested.

## Proposed simulation runtime

For planning only. Nothing starts without approval.

- The simulated player must first learn to use the Bounty Board and to choose between peaceful, typical and hunt-heavy play.
- Pilot of 1,200 voyages: about 15 minutes with 8 workers.
- Full study of 60,000 voyages: about 12 to 17 hours. It can stop and resume.

Both figures come from a 60-voyage smoke run at about 6 worker-seconds a voyage.

## Screenshots

Every picture is the integrated game at `9c35070`, 960 × 640, in Chromium. Scenes were set up from fixed seeds by a private test harness, which does not appear in the pictures. Four things were staged:

- Resources, captain histories and warrants were set beforehand to reach each scene.
- Most Wanted (51 and 52) shows a sample history.
- In the wreck pictures (37 to 40) the enemy hull was lowered so that one hit ends the fight.
- In picture 16 the scan was applied directly, without playing the scan minigame.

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
