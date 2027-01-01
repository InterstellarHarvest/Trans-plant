# Maintenance D: simulated players now use Repair Kits

Private simulator change only. No game file changed, no balance study run.

## The limitation
The simulated players never opened a Repair Kit. The kit sat in the hold while they flew damaged, paid days for station repairs, or lost the ship. Hull-loss figures in every configuration were therefore likely too high.

## What the game allows (read from the production build)
- Cruise screen, cargo hold button, Repair Kit tile, USE. Restores 10 hull, up to the ship's maximum, and consumes the kit.
- No day, gold or other resource; no cooldown. Works with the Stop menu open.
- There is no hold button in an event or a fight, and the simulator does not act while a mishap, forced event or wait is pending.
- A lost fight leaves hull 1. The ship cannot always act first: a queued stop event can follow the fight directly, before the ship is back at the cruise screen.
- The same kit can also help on some repair jobs. Simulated players do not hold one back for that.

## New policy, versioned `repair-1`
A separate layer on the unchanged player. A kit is used while hull is below:

| Player | Below | Reason |
|---|---|---|
| Cautious | 80 | Same line at which the player already applies a hull patch |
| Typical | 65 | Between its station repair (60) and black-market foam (65) lines |
| Aggressive | 25 | Its own "run from the fight" line |
| Weapon study | 25 | Survival only; buying and other choices unchanged |

A hull patch or foam about to be applied anyway goes first. The kit is pressed through the real interface, with no direct state edit and no purchases. The figures can be overridden per run, and the layer can be switched off.

Each record names the policy version and figures, logs every use (hull and kits before and after, reason, days and gold spent), and records situations with a damaged ship: kits aboard, whether the hold could be opened, and what was decided. The runner refuses to add to a results file flown under another policy.

## Checks
61 targeted checks in Chromium and 61 in Firefox, all pass:
- full, minor, moderate, serious, one-hull and empty-hold cases, and several kits, for all four players;
- real mouse clicks; beside a hull patch; at a station with paid repair available;
- no action in a scene, a fight, a mishap, a forced event, a wait or after destruction;
- a real lost fight (hull 1, then kits used at the cruise screen; a defeat can also take a kit as lost cargo);
- a queued scene before the player can act; save and reload; layer off; log contents; no page errors.

Short voyages, as a function check only (not a study):
- Layer off against the original runner, 4 voyages (one per player): identical records.
- Layer on, 4 Mars and 8 Interstellar voyages: no stalls or errors; kits used in 3 of the Interstellar voyages.

First-pass fixture mistakes, fixed in the fixtures (not in the policy): the lost-fight case first expected all kits to survive the defeat; one Firefox run of it did not end in defeat with unseeded dice (now seeded, starting hull 2); the reload case first saved on a debug page, which never saves, and clicked Continue before the title menu had opened.

## History
The 16,700 recorded voyages are unchanged (checksums taken before and after agree), as are the frozen study tools. No balance campaign was run.

## Limits
- Opening the hold may roll the game's dice, so a voyage with the policy on diverges from one with it off after the first use.
- The older weapon-study runner is unchanged; the layer could be applied to it for a new study.
