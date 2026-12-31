# Ship weapons: review captures

Review material for draft PR #13 (`integration/player-weapons-20261230`): the Twin Laser Array and the Xenoplasma Cannon in the game. This branch holds pictures only. It is not part of the game and is never merged.

The captures show the retuned prices of ruling 154: black-market array 40 gold, genuine array 75, black-market cannon 65, genuine cannon 150, and a cannon recipe that takes one exotic matter. The effects did not change.

All captures are from the integration branch's game at 960 × 640 in Chromium, on a held clock, so each frame is an exact instant. The reference column is the approved `review/Player-Weapon-FX.html` (commit `4e6aaac`) at the same instant.

## The effects, beside the approved reference

| Sheet | What it shows |
|---|---|
| [01 Emitters](sheets/01_emitters.jpg) | The array's two emitters and the cannon's one, at rest. |
| [02 Array shot](sheets/02_array_shot.jpg) | Two beams 95 ms apart, both contacts, and a black-market array arcing while it fires. |
| [03 Array burnout](sheets/03_array_burnout.jpg) | The black-market array's burnout, begun 0.29 s after the shot has landed, with its notice. |
| [04 Cannon shot](sheets/04_cannon_shot.jpg) | The 0.3 s charge, the bolt, contact, a critical, and a black-market cannon's unsteady charge. |
| [05 Cannon burnout](sheets/05_cannon_burnout.jpg) | The black-market cannon destabilizing, and the genuine array taking over. |

One thing differs from the reference on purpose, and Nate has approved it. The reference moved its stand-in HUD down 44 px to show the emitters on the window's sill. The game's HULL / ENEMY / MOR band stays where it is, so the emitters stand 44 px higher instead. Their tops clear the band by the same 18 px as in the reference, and every effect is placed from them exactly as the reference places it. The burnout notice sits under the AI's line, between the captain's feed and the actions, because the reference's place for it is where the game has the AI's line and the FIRE button.

## The game's own screens

| Sheet | What it shows |
|---|---|
| [06 Five configurations](sheets/06_five_configurations.jpg) | FIRE names the gun and its range for each of the five, and the aiming step. |
| [07 Other ships](sheets/07_other_ships.jpg) | Rock, insect, unknown, water, robot and reptile ships; a miss; a kill with the array burning out after it. |
| [08 Fight text](sheets/08_fight_text.jpg) | A black-market gun's hover, FIRE locked for the spool-up, and the result card after a burnout. |
| [09 Hold](sheets/09_hold.jpg) | The four guns under UPGRADES, with which is in use. |
| [10 Markets](sheets/10_markets.jpg) | The station shelf, three back rooms, and Everything Must Go with a genuine cannon out of sight. |
| [11 Fabricator](sheets/11_fabricator.jpg) | The cannon's recipe: locked, locked with a black-market array, ready, and already fitted. |
| [12 Finds](sheets/12_finds.jpg) | The encounters: the blueprint, PEACHES, the crate, The Third Pulse, and a blueprint already known. |

## Trying it

The branch is not deployed. To play it, serve the integration branch's folder locally and open the review launcher, which is a local tool outside the game:

```
python3 -m http.server 8763
http://127.0.0.1:8763/tools/tests/weapon_qa/try_weapons.html
```

The launcher starts a fight with any of the guns against any of the 35 ships, opens the markets and the fabricator in the states that matter, and opens each of the nine encounters. It can make the next black-market shot burn out, or make a hidden find happen, from outside the game. The game itself has no such controls.
