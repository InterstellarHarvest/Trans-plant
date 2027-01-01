# 17 corrections: 16 in Behind the Curtain, 1 in the Captain’s Handbook

Each is in the web manual and in the complete PDF, checked by reading both files. The Handbook’s is also in its own PDF. The game was not changed.

| # | Topic, page of the complete PDF | Before | Now | Where the game decides it |
|---|---|---|---|---|
| 1 | What RESUME sets in motion, page 21 (`#eng-resume`) | Only RESUME commits you to the next leg. | RESUME commits you to the next leg, and so does a pilot’s Push Engines. | crew.js, Push Engines |
| 2 | What counts as a visit?, page 25 (`#eng-stations`) | A wound crisis or a quiet arrival with no scene skips the approach and still counts as a berth. | A wound crisis skips the approach and still counts as a berth. | index.html, station arrival |
| 3 | Eleven jobs with a long fuse, page 28 (`#eng-quests`) | Step two still happens in human space. | Step two is still human business. | species quest steps and map rules |
| 4 | Eleven jobs with a long fuse, page 28 (`#eng-quests`) | Each new step needs both the previous one and enough distance behind you. | Each new step needs both the previous one and enough distance behind you, though the heirloom seeds can skip step four. | events_voyage.json, heirloom seeds quest |
| 5 | Behind a locked reply, page 29 (`#eng-replies`) | A xenobiologist captain can cover a missing xenobiologist’s reply for half the gains. | A captain can cover a missing specialist’s reply in their own field, for half the gains. | index.html, captainStandsIn |
| 6 | Behind a locked reply, page 29 (`#eng-replies`) | Story locks keep the details quiet. | A reply that depends on a past choice stays hidden until you’ve earned it. | index.html, choiceShown |
| 7 | The cost of one leg, page 33 (`#eng-leg`) | Strain brings an engine encounter at the next stop. | Strain makes an engine encounter likelier at every stop until one finds you. | index.html, engine strain |
| 8 | A perfectly ordinary mishap, page 34 (`#eng-mishaps`) | Engineers cover hull, air and tanks, pilots fuel, chefs the galley and stores, botanists the growbay. | Engineers cover hull, air, tanks and fuel line leaks, pilots stuck fuel valves, chefs the galley and stores, botanists the growbay. | mishaps.json, fuel line leak and stuck valve |
| 9 | A perfectly ordinary mishap, page 34 (`#eng-mishaps`) | Severe weight | Severe weight (hull mishaps) | mishaps.js, hull bands |
| 10 | Two kinds of deadline, page 35 (`#eng-deadline`) | Refill a supply above zero and its counter resets immediately. | The counter resets once a stretch of days ends with some of the supply left. | index.html, passDays |
| 11 | When a specialist goes down, page 36 (`#eng-crew`) | Treatment, MEDBAY, a medkit, a healing outcome or enough rest to cross the wound line can close an open wound. | Treatment, MEDBAY, a medkit or a healing outcome can close an open wound. REST restores morale, not health. | cruise.js, REST |
| 12 | Growth and survival, page 39 (`#eng-crop`) | Dim nebulae and empty space slow light-hungry crops. | Dim nebulae and empty space slow every current crop, light-hungry ones most. | growbay.js, light; crop data |
| 13 | Who sets the reward?, page 44 (`#eng-job-results`) | That rule covers scans, engine work, salvage, foraging, solar surges, hull breaches and medical emergencies. | That rule covers scans, engine work, salvage, solar surges, hull breaches and medical emergencies. | event data, minigame launches |
| 14 | The back room, page 45 (`#eng-black-market`) | Twin copies circulate widely. Only alien sellers carry cannon copies, and a rare genuine cannon replaces the copy on that shelf. | Twin copies circulate widely. Cannon copies turn up at mixed and alien stations, on toll chains and in evidence lockers. Only alien sellers ever have a rare genuine cannon for sale, and it replaces the copy on that shelf. | market.js, weapon stock |
| 15 | What a captain remembers, page 48 (`#eng-memory`) | Scanning the target reveals and weakens that habit and improves aim. | Scanning the target reveals that habit and increases the damage of your opening shot. It also gets past armor or an escape plan, but the heavy volleys still come. | bounty.js and combat.js, target scan |
| 16 | Adrift and other ways to lose, page 51 (`#eng-adrift`) | A captain’s death gives you Captain Lost with crew aboard, or the autopilot ending without crew. | A captain’s death ends in Command Vacant with crew aboard, or Autopilot without. | index.html, failure choice; failures.json |
| 17 | Captain’s Handbook, Bounty hunting, page 15 | It gives you a look at the captain's tactics and improves your aim. | It reveals the captain's tactics and increases the damage of your opening shot. | bounty.js and combat.js, target scan |

One label was changed besides these: in the diagram on page 24 the way to “A quiet stop” said “nothing fits” and now says “nothing fits, no station”. Otherwise it would contradict correction 2.

Words: the Handbook’s player text has 3,456, as before. The 34 advanced topics went from 6,365 to 6,432, diagram labels not counted.
