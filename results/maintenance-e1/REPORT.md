# Maintenance E1: Mystery encounter test reliability (2027-01-01)

## 9. Original failure
Chromium mystery battery: 1,810 passed, 1 failed. Check "each of the 20 is eligible until met, never again": event_mystery_015 ("A Proper Burial") was already ineligible before being met. Other runs passed 1,811/1,811.

## 10. Root cause and reproduction
A test fixture error. No production defect found.
- The check built an unseeded Interstellar map and took the last non-station stop of a listed type, without checking the event's other conditions.
- event_mystery_015 has an alien speaker. Under ruling 119 such an event is refused in human space (the first 34% of the route). On some maps the chosen stop lies there. event_mystery_017 has the same exposure.
- Some maps also have no void or anomaly stop at all, which the fixture did not allow for.
- Reproduced: the original check with map seed 10 prints the same failure line (9 passed, 1 failed in that section).
- Survey of 3,000 seeded maps (same results in Chromium and Firefox): the fixture's chosen stop was unusable on 290 (9.7%). event_mystery_017: 167, event_mystery_015: 108. On 19 maps (0.6%) there was no usable stop for event_mystery_006, 014 and 020; there the original would be expected to crash (inferred, not run).

## 11. Correction
Test only; one file.
- The map is seeded: the first seed whose map holds a valid stop for all 20 events (seed 1 at present). No valid seed below 50 is a loud failure.
- The stop is chosen from the map rules: listed type and, for an alien's event, outside human space.
- No production data, weight, map generation or scheduling rule changed. Random-selection coverage elsewhere in the battery is unchanged.

## 12. Negative controls and retained coverage
Retained: the original "eligible until met, never again, marked seen" assertion.
Added (three checks: fixture map, real draws, refusals):
- a valid fixture map exists;
- the real selection function draws each of the 20 at its stop before it is met, and the same draws miss it afterwards;
- refused without its required flag (the two flagged events), at an unlisted stop type, and in human space (the two alien events).

Controls (Chromium, focused section, fault injected into a temporary copy of the page). All six were detected:

| Injected fault | Result |
|---|---|
| once-only rule removed | 2 failures |
| species/place rule removed | 1 failure |
| flag requirement removed | 5 failures |
| stop-type rule removed | 1 failure |
| event_mystery_015 given no draw weight | 1 failure |
| event_mystery_015 always ineligible | 2 failures |

## 13. Results
| Run | Chromium | Firefox |
|---|---|---|
| Focused section, 10 repetitions | 131 passed, 0 failed | 131 passed, 0 failed |
| Complete mystery battery, once | 1,814 passed, 0 failed | 1,814 passed, 0 failed |

Runs that failed during development:
- First version of the draw check allowed 600 draws, too few for event_mystery_003 and 006 (failed-run-1-draw-cap-chromium.log). It now stops at the first hit, capped at 20,000.
- First negative-control attempt served linked copies that did not load (page load timeouts; log overwritten by the rerun, which intercepts the page instead).

## 14. Unresolved
- No production defect. Observation only: some Interstellar maps have no void or anomaly stop, so some mystery events cannot appear on those voyages.
- Negative controls ran in Chromium only.
