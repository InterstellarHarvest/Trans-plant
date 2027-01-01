# Tests corrected in phase 4B

No check was removed, skipped or loosened. Every correction was shown to still catch a real fault.

## The four misses known since the weapon and combat releases

| Test | Assertion | Old expectation | Cause | Correction |
|---|---|---|---|---|
| Player weapons, data | The eight older recipes are unchanged | Recipes differ from `origin/main` only by the cannon | `origin/main` has contained the weapons since their release, so the "before" already held them | Compared with two fixed commits: the day before the weapons (`c89ef43`) and the weapon release (`ebe675e`) |
| Player weapons, data | Only the approved events changed | The same comparison | The same | The same. Changes made by the pirate work are named one by one, 4 by field and 6 by wording; prices and placeholders in the reworded lines are still compared |
| Combat effects, human ship 2 | The destruction matches the reference to the pixel | At most 0.2% of drawn rows differ | At 0.1 s and 0.5 s the shockwave has exactly 178.5 and 612.5 dots. The reference and the game add the same times in a different order, so the last bit decides 178 or 179, and one dot more turns the whole ring | 15 of the 16 measured instants moved by 0.000375 s, off the exact halves. The 0.2% limit is untouched |
| Combat effects, insect ship 5 | The same | The same | The same | The same |

The combat misses came out identical on the live build and the candidate, 8 runs of 8, in both browsers.

Found on the way: the weapon check had been skipping the largest event file (`events_voyage.json`, over 1 MB) without saying so. It is now read and compared.

**Do the corrected tests still catch faults?** In a throwaway copy:
- Weapon data: 6 deliberate faults (a mark in the large event file, a recipe count, a find chance, an unrelated event, a number in a reworded event, a lost price). All 6 caught. [Output](controls/weapon_data_controls.txt)
- Combat effects: the shockwave one pixel off, 2% faster, or shorter; sparks one pixel off; wreck pieces two pixels off. All 5 caught. Wreck pieces **one** pixel lower are not caught: the test has always allowed one pixel on moving pieces. [Output](controls/combat_effect_controls.txt)

## Eight more, found by the full runs

| Test | Cause | Correction |
|---|---|---|
| `audit4`, `audit5_engine`, `flagpayoffs`, `hotfix_depriv`, `hunt3c`, `hunt6`, `hunt7` | They fly straight to the colony and read the ending. One Mars voyage in four now meets a last pirate first, as approved, so they failed by chance | One line each: this voyage rolled no last pirate. The last pirate has its own tests |
| `parity_finish` | It expects the old map colours for HOSTILE and SAFE. The approved lane badges are brighter | The two approved colours; the other five unchanged |

To find all of them for certain, the 24 tests that travel were run on a copy where the last pirate **always** appears: exactly these seven failed. After the correction all seven pass there too. [Output](controls/last_pirate_always_appears_before_correction.txt) · [The corrections](controls/eight_test_corrections.diff)

## Test tools repaired

- **Random play:** it opened the Bounty Board or the map and did not know how to leave. It now uses both and leaves with Escape.
- **Screen sweep:** it did not recognise the LOG button as a way out.
- **Header test:** from disk, Firefox keeps every window in one process, and closing two while keys were pressed in a third crashed it. The windows now open one after another. The same crash happens on earlier builds, and never with one window.

## Tests added

- **Real clicks:** every row of the 21 pirate scenes and of a hunt, pressed by a real mouse or key. Earlier tests called the game directly and so missed a button that did nothing.
- **Held scenes:** reloads, a dead crop, a friend's wave and a pursuit from the berth never lose what was waiting.
- **Fork card and Bounties header:** 1,755 headers at three window sizes, every place name on every trail.
