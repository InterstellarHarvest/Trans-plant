# What the counters for food, water and air really do

Investigation only. **The game was not changed.**

**Finding: a gameplay defect, found on ordinary play mainly for food.** After a refill, the old count of days without can be carried over days that were fully supplied, and the voyage can then end on the first new day without.

- **Meant:** days in a row without. The change that added the rule says the counter resets as soon as the supply is above 0, and a later ruling says a supply that runs out during a choice cannot end the run in that same choice.
- **Does:** the counter resets only if some is left after the whole stretch of days. If the refill is used up within the stretch, the old count stays, the one stop to react is not given, and the new days are added to the old.
- The same code serves all three supplies. Saving and reloading change nothing. One day at a time gives the right count.
- Health and morale losses were the same as without the old count in every case. The harm is the early end.

| Example | Before | Then | Result | Without the old count |
|---|---|---|---|---|
| Food (limit 10) | 9 days without, one ration brick used | 13-day leg, 12 days fed, 1 without | [run ends](food-3-the-run-ends.png) | survives, counter 1 |
| Water (limit 5) | 4 days without | a 4-day choice that gives 1 water, 2 days supplied | [run ends](water-2-the-run-ends.png) | survives, counter 2 |
| Air (limit 3) | 2 days without, canister used | 26 days, 25 supplied | run ends (measured only, no ordinary route found) | survives, counter 1 |

The food and water examples were made with real clicks in Chromium and Firefox, from a prepared save. For water the event itself was opened by the test; the choice was a real click. [All 45 measured cases](measured-cases.md).

**How likely:** the refill must run out within one leg, and the old count must be high. With a full crew on standard rations a brick outlasts any normal leg; with a passenger or double rations it does not. For water one event was found. How often real voyages meet this was not measured.

**The warning on the choice** says every day without hurts, but not that the run will end.

## Possible corrections
| | Effect | |
|---|---|---|
| A. Any refill resets the counter | Makes the rule, the tooltips and the old manual text true | recommended |
| B. A whole supplied day resets it | Same, except for a refill smaller than one day | stricter |

Both were tried in memory: the two examples then survive, and the four existing tests of this area still pass. None of those tests notices the defect today. Very small refills cannot be used to cheat: every day without still costs health and morale.

**If a correction is approved,** test: the 45 cases, deprivation, supply warnings, Adrift, crew, fabricator and pirate terms, in both browsers. Not a balance study.

**A separate small finding:** for some exact amounts of air, decimal rounding counts one day too many without, costing 12 health.

**The manual** now says: "The counter resets once a stretch of days ends with some of the supply left." That is what the game does today.
