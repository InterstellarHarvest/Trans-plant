# Bounty Board • proposed pairing register

Based on main c89ef4325. Read each row as a stable file code, portrait number and ship number within the same species. See [all pairs](Pairings.png). Only the three bold ship assignments have pilot copy. The rest remain proposals.

The two paths relative to resources/sprites are npc/pirate/{species}/{P}/spritesheet.png and backgrounds/ship_exterior/pirate/{species}/{S}/spritesheet.png. Species keys are lowercase. The gun manifest pirate_gun_motion.json in ship_exterior holds exact coordinates and per-frame tracks. The table gives frame-zero origins in native pixels. All 35 sets of tracks span 60 frames. Sheet bytes match the approved Player Weapon FX viewer at 4e6aaac8, including Double Cross, Red Letter and Undertow. Display names follow its ship keys with title case.

SceneArt uses (295,1) for 96px idle, then the 3 by 3 talking block for speech (500ms rest and 1500ms speech). The fourth cell of the top row is the logical tenth. All 35 sheets are 392 by 294. Ships use 10 by 6 cells at 12fps. No missing sheets. Production selects by species and disposition with pooled pirate lines, so these fixed relationships are new. Keep existing portrait history, including the owner's Vyse reference for human P5. No ordinary surrender for rock or insect.

|File|Species|P|S|Ship|Frame|Fire|Origins|
|---|---|---|---|---|---|---|---|
|BW-01|human|1|1|Boarding Ram|112x95|Red tracer / alternate 0ms|33,35 56,33 39,62 72,59|
|BW-02|human|3|2|Gun Barge|112x95|Red tracer / sequence 145ms|32,33 54,34 70,33 32,59|
|BW-03|human|2|3|Cut Rate|120x96|Red tracer / alternate 0ms|34,57|
|BW-04|human|4|4|**Five Bells**|120x96|Red tracer / sequence 145ms|35,59 46,59 57,59 68,59|
|BW-05|human|5|5|Grim Toll|120x106|Red tracer / together 0ms|31,67 87,67|
|BW-06|insect|5|1|Scorpion|112x95|Twin helix / together 0ms|25,52 37,52|
|BW-07|insect|2|2|Carapace|112x95|Twin helix / sequence 115ms|15,59 16,63 19,65 23,66|
|BW-08|insect|3|3|Yellow Jacket|120x106|Twin helix / together 0ms|59,91|
|BW-09|insect|4|4|Tripwire|126x106|Twin helix / together 0ms|50,55 75,55|
|BW-10|insect|1|5|Marching Orders|126x96|Twin helix / sequence 115ms|64,44 74,44 85,44 95,44|
|BW-11|reptile|1|1|Fang|112x95|Forked plasma / alternate 0ms|40,67|
|BW-12|reptile|2|2|Double Cross|120x96|Forked plasma / together 0ms|72,50|
|BW-13|reptile|5|3|Talon|126x96|Forked plasma / together 0ms|48,49 77,49|
|BW-14|reptile|3|4|Overbite|126x96|Forked plasma / sequence 155ms|61,61 77,58|
|BW-15|reptile|4|5|Barbed Reply|126x96|Forked plasma / sequence 155ms|43,53|
|BW-16|robot|3|1|Circuit Prow|112x95|Segmented rail / alternate 0ms|62,56|
|BW-17|robot|4|2|**Firing Order**|120x96|Segmented rail / sequence 110ms|22,50 35,50 84,50 97,50|
|BW-18|robot|1|3|Fine Print|112x106|Segmented rail / together 0ms|55,57|
|BW-19|robot|5|4|Ball And Chain|112x112|Segmented rail / together 0ms|35,51 76,51|
|BW-20|robot|2|5|Crosswind|120x96|Segmented rail / sequence 110ms|26,52 93,52|
|BW-21|rock|4|1|Claim Jumper|126x96|Charged bolt / sequence 195ms|65,68 86,47|
|BW-22|rock|2|2|Fault Line|112x95|Charged bolt / alternate 0ms|21,33 32,60|
|BW-23|rock|5|3|High Ground|120x106|Charged bolt / alternate 0ms|18,26 21,34|
|BW-24|rock|3|4|Splinter|120x106|Charged bolt / alternate 0ms|72,59|
|BW-25|rock|1|5|Crucible|126x96|Charged bolt / together 0ms|26,24 102,24|
|BW-26|unknown|4|1|Corsair|112x95|Void rings / sequence 175ms|31,55 45,59 52,59 66,55|
|BW-27|unknown|1|2|Red Letter|126x96|Void rings / sequence 175ms|14,54 49,56 74,59 80,59|
|BW-28|unknown|2|3|Dead Reckoning|126x106|Void rings / together 0ms|75,55|
|BW-29|unknown|3|4|Last Warning|112x112|Void rings / alternate 0ms|56,81 56,31|
|BW-30|unknown|5|5|Last Laugh|112x112|Void rings / together 0ms|56,56 45,34 67,34|
|BW-31|water|5|1|Undertow|126x96|Ripple pulse / together 0ms|52,67 75,68|
|BW-32|water|2|2|Riptide|112x95|Ripple pulse / alternate 0ms|38,30 66,34 93,53 72,66|
|BW-33|water|3|3|Hacksaw|126x96|Ripple pulse / alternate 0ms|73,48|
|BW-34|water|1|4|**Short Fuse**|120x112|Ripple pulse / alternate 0ms|53,96 65,96 31,44 88,43|
|BW-35|water|4|5|Red Handed|126x96|Ripple pulse / together 0ms|50,36 75,36|

Pairing cues include the matching epaulettes and broadside silhouette of Five Bells, twin heads and paired missile banks of Firing Order, the tentacles of Short Fuse, the finned profile of Barbed Reply and the amethyst of Splinter. Double Cross is reptile S2 with one origin.

Balance remains open. Fuel cells list at 12g for 15 fuel and hull patches at 15g before discounts. Market buy modifiers can stack. The pilot displays provisional gross payouts only. No journey costs or salvage are simulated. Combat, map and lifetime records follow visual approval.
