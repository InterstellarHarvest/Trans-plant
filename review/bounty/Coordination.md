# Trans-Plant — Pirate Encounter and Bounty Board coordination

## Handoff to the Pirate Encounter PMO and Claude

Use this as a coordination brief. Production work awaits Nate's explicit go-ahead. Leave the ongoing weapon integration and its validation alone. No competing suites, merges or deployment.

The reviewed Bounty Board package is pinned at `dc5d4fae4ffebd5f14bdb8d313576c7b7bed769b` in InterstellarHarvest/Trans-plant. Start with [Integration.md](Integration.md), [Roster.json](Roster.json), [Confrontations.json](Confrontations.json) and [Validation.md](Validation.md). The playable review is pinned at `5aa33959c87550341233bb95d0b90bd4bda09e3d`. The observed main was `c89ef4325c65e85c320c99745b4bc8705c6a98a8` and draft PR #13 was `2013a2c040df1af985bca299b0d906c4dde3de58`. Recheck all production dependencies at implementation time.

The 35 individual warrants, gameplay demo, lifetime collection and access through Records, station board and Ship's Log are approved. Preserve the existing production UI and the printed idle portraits. Final economy and overlap rules below are proposed defaults pending confirmation.

## Before combining changes

The encounter PMO should supply the authoritative revision for natural encounters, HOSTILE routing and ONE LAST THING. Include the actual event keys for the 14 natural scripts and seven final variants, the point where a pirate is chosen, the point where class modifiers are applied, the post-combat continuation and the existing loot owner. Use the casting appendix in Integration.md only as a preference. Preserve approved narratives.

Agree on one owner for each operation. Suggested division follows.

|Operation|Owner|Information passed onward|
|---|---|---|
|Schedule natural, HOSTILE or optional final scene|Encounter scheduler|Event ID, source, eligible species, route node, pending continuation|
|Choose captain and resolve art|Shared registry and voyage history|Permanent BW ID, matching portrait and ship paths, gun key, prior contacts, retirement|
|Lock and match a warrant|Bounty service|Contract ID, BW ID, issuer, exact terms and fee, hunt, route, consumed acceptance|
|Set combat parameters|Shared encounter initialization|One resolved profile and one reward policy per combat|
|Fire weapons and resolve combat|Existing combat engine after PR #13|Outcome, recovery choice, native time and resources, continuation token|
|Pay and record|Single settlement handler|Durable receipt, history, markers and log, then resume the saved caller|

Recommended identity keys are voyage ID plus encounter ID for a meeting, voyage ID plus contract ID for a payment and BW ID for a lifetime file. An encounter may have no contract. Keep multiple valid meetings distinct while counting a captain only once toward collection progress. Persist the chosen captain before the hail. Never reroll a captain on load.

## Worked cases for joint review

These are acceptance criteria for future production work. They have not been exercised against an integrated build.

|Starting position|Action|Expected result|
|---|---|---|
|BW-17 posted, no contract|Meet Quorum-2 naturally and pay a toll|Discover BW-17. No bounty. The surviving captain remains eligible and the next hail recognizes prior contact.|
|BW-17 posted, no contract|Destroy the ship in ordinary combat|Natural loot only. Retire BW-17 for the voyage. Invalidate the offer and preserve any final-slot guarantee.|
|BW-17 accepted for 64g, Capture Preferred|Meet the same captain on HOSTILE and take custody|One scene, 80g bounty, no wreck loot, no separate HOSTILE victory award. Satisfy the route contact and clear the bounty marker.|
|Same warrant in a separate voyage|Destroy and recover the wreck|48g fee plus 7g reduced salvage, 55g total. Leaving the wreck gives 48g under the proposed policy. Never pay both branches.|
|BW-04 accepted for 36g, Wanted Alive|Destroy Five Bells|9g recovery fee. Add 4g only on wreck recovery. Keep the ordinary event at the same stop available exactly once if it was a different scene.|
|Active captain selected by ONE LAST THING|Resolve the warrant in that scene and reload the receipt|One final scene and one payment. Resume arrival once. No extra hunt, time charge or reroll.|
|Final berth reached with one reserved acceptance|Station services closed|Offer a remote local warrant under the proposed exception. Do not reopen the shop or replay docking. Allow departure without hunting.|
|All five of one species retired|Schedule a mandatory contact|Select a different eligible species with compatible approved text. Plan mandatory contacts before exhausting all viable IDs. Never bring back a retired captain.|
|Prior voyage captured BW-17, new voyage destroys BW-17|Open Most Wanted|One discovered captain, both lifetime marks, separate voyage receipts. Keep prior records out of current-voyage earnings.|

## Decisions to reconcile

1. Reduced wreck gold of 4, 7 or 10g only on recovery, replacing ordinary victory loot for a paid warrant fight. Clarify the policy for a zero-fee capture before implementation.
2. Local launch costs three fuel and one day. Use native daily consumption and charge combat time once.
3. Keep one remote local warrant available at the final berth when services are closed.
4. Apply one combat profile. HOSTILE affects selection, and the locked warrant supplies combat difficulty on a match. Preserve authored natural demands where applicable.
5. Start with the reviewed reward bands and actual production prices and crew modifiers. Verify short-trail deadlines first after authorization.

Return the dependency revisions, any conflicting rules and proposed file ownership to Nate before integration. Keep the Bounty Board review branch as reference material. Do not merge the review HTML into production.
