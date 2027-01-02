# Supply counts and exact days

Evidence kinds: **prepared save** (real clicks on a save made by the previous build), **forced event** (the game's own event, market, item or mining code, called directly), **direct calculation** (the game's own day function on set quantities). No ordinary voyage was simulated.

## 1. The count of days without

Cause: the count was only set back to 0 when a stretch of days *ended* with some of the supply left. A refill that was used up within the next stretch left the old count standing, so the dry days after it were added to it.

Correction: food, water or oxygen aboard ends that supply's own count. This is settled in one function, called where the ship is next shown, saved or spent, so every source is covered without a change at each of them. The other two counts, health and morale are left alone. A count that has already reached its limit stands.

- [45 cases: previous, corrected, expected](supply-cases.md) ([CSV](supply-cases.csv)): 45 of 45 now follow the ruling; 30 changed, 15 were already right. Health, morale and remaining supplies are the same on both builds in all 45.
- [1,350 states](grid.md), direct calculation: no run ends because of an old count.
- [The two reported examples with real clicks](real-clicks.md), prepared saves.
- The permanent test: corrected build [Chromium](permanent-test-corrected-build-chromium.txt), [Firefox](permanent-test-corrected-build-firefox.txt), from disk [Chromium](permanent-test-corrected-build-chromium-from-disk.txt), [Firefox](permanent-test-corrected-build-firefox-from-disk.txt). The same test on the previous build: 30 of its checks fail there, as they must ([Chromium](permanent-test-uncorrected-build-chromium.txt), [Firefox](permanent-test-uncorrected-build-firefox.txt)).
- [The change itself](game-changes.diff).

**One stretch against single days.** The stretch in which a supply first runs out cannot end the run. That grace is intended and unchanged. So the same dry days can be survived in one long stretch and not one at a time; the last column of the table of states counts where this happens.

**What a small refill can do.** Any amount restarts the count, also 0.1 of a day. It does not hold off the cost of a day without: living on 0.1 water a day, health still ran out after 17 days. Each amount has to be found, bought or mined first.

## 2. Exactly enough counted as one day short

Cause: how many days a stock lasts was its amount divided by the daily use, rounded down. Computers store 0.6 and 0.2 inexactly, so 0.6 ÷ 0.2 gives 2.9999999999999996, and that became 2 days. The third day was counted as a day without air: 12 health.

Correction: one shared calculation that lets an exact number of days be exact. The margin is a billionth of a day; supplies are counted in hundredths. The warnings, the pirate forecasts, the Inventory and Orders now use it too.

- [Exact stocks before and after](rounding.md), the cases of Phase F.2. In the wider set of the permanent test, 53 of 187 exact oxygen stocks were a day short before, and none of 124 for food or 14 for water. Food and water share the calculation, so they are protected too.
- In the permanent test: 325 exact stocks over 27 different daily uses (trail, crew size, rations, recycler, crop). Exact: no day without. One hundredth less: exactly one day without, and its cost. One hundredth more: none.

## 3. Found, not changed

Supplies are rounded to hundredths after every step. Where the daily use has a longer fraction (two thirds of a unit of food, say), spending the same stock one day at a time can come out a day shorter or longer than in one stretch: [table](one-span-against-single-days.txt). Over a stock of up to 30 days the difference is one day, in two rare cases two, and it goes both ways. It has another cause than the fault above, it was there before, and a change would alter how every supply is stored. Left for a later decision; not a release blocker.
