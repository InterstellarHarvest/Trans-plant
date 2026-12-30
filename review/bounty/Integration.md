# Trans-Plant — Bounty Board production handoff

Prepared for Claude after owner approval of the 35 warrants, Phase D gameplay, Phase E Most Wanted and the three access points. This is a review package. Production integration requires separate authorization and coordination with the Pirate Encounter PMO. No changes to the weapon branch, main, deployment or approved encounter text.

## Start here

- Review branch `art/bounty-board-20261230`. [Playable review](https://raw.githack.com/InterstellarHarvest/Trans-plant/5aa33959c87550341233bb95d0b90bd4bda09e3d/review/Bounty-Board.html) · [HTML](../Bounty-Board.html) · [Pairing sheet](Pairings.png) · [Validation](Validation.md).
- [Roster.json](Roster.json) owns 35 identities, both asset paths and variant numbers, the gun manifest key, personality, crimes, poster copy, dialogue, terms, face value and hunt defaults. [Confrontations.json](Confrontations.json) maps those same IDs to the demo's contextual reply, combat behavior and settlement eligibility. [Register](Register.md) gives native frame geometry. These supersede interim approval labels in earlier reviews.
- [Gameplay](Gameplay.md) and [Most Wanted](Most-Wanted.md) describe the viewer. This document governs the production boundary. Use the existing game shell, fonts, controls, HUD, map, crew mechanics, economy, events, accessibility, saves and combat. Never ship the viewer, its development controls, sample histories, staged route, station shop or copied combat logic.
- Read-only baseline main `c89ef4325c65e85c320c99745b4bc8705c6a98a8`. PR #13 observed as draft `2013a2c040df1af985bca299b0d906c4dde3de58`. Recheck both plus the natural encounter integration before coding. Begin on a separate branch from the agreed integrated base only after release of those dependencies. Reconcile changed symbols first.

## Approved player flow

1. Main Menu → Records opens Voyage Records with Most Wanted alongside it. Preserve the real recent runs, permanent best scores and debug exclusion in `engine/js/screens/records.js`. The review only lists up to ten completed demo deliveries. The demo starts on the board and provides MENU to reach this flow.
2. Station → Market Row → Bounty Board shows printed offers, the active warrant and the Most Wanted shortcut. Inspection opens a larger paper beside an electronic ship feed, charge, history, LOCATION, weapons and exact outcome fees. Browsing is free. No new cockpit button.
3. Ship's Log → Bounties shows this voyage's active target, ship, location, weapons, terms, closed files including failures, and separate bounty and salvage totals. Most Wanted opens from here too. Restore the caller, focus and scroll on close. Use `engine/js/shipslog.js` and the existing map overlay in `index.html`. The review route begins at Map → Ship's Log.

Use [board.png](board.png) at 480×270 with nearest-neighbor scaling to the 960×540 board area of the 960×640 review. Port the paper styles, edge geometry, folds, fasteners, paper(), portrait() and status marks from the HTML. Retain the distinct gold active ribbon, custody stamp and closed outcomes. **Printed posters never animate**, including hover, zoom and live calls. Crop the idle 96×96 tile at (295,1) from the 392×294 sheet. Communications alone use the production rest of 500 ms followed by nine speech cells over 1,500 ms. Use the existing 60-frame ship sheets at 12 fps and the matching frame's tracked guns in `resources/sprites/backgrounds/ship_exterior/pirate_gun_motion.json`. Keep native coordinates, beam colors, cadence, progressive damage, smoke, destruction, cockpit reactions and damage numbers. Double Cross has one origin. Preserve Red Letter and Undertow corrections. Never synthesize or duplicate pirate artwork.

## Offers, acceptance and pursuit

Initial balance values are adjustable. Count acceptances including failed and abandoned warrants. Reserve one slot inside the cap for the last station.

|Trail|Posted|Accepted before last / total|Wanted / Dangerous / Notorious|
|---|---:|---:|---|
|Lunar|1|1 / 2|85 / 15 / 0%|
|Mars|1–2|3 / 4|45 / 45 / 10%|
|Interstellar|2–3|5 / 6|25 / 45 / 30%|

- Generate once per station visit. Choose tier then an eligible captain without replacement. Skip closed warrants and retired captains, prefer fresh faces and respect Lunar restrictions. Fall back to another allowed tier. Save offers and stock. Never reroll on reopening, loading or returning from a hunt. The pilot board and 35-file index are review conveniences.
- Accept one at a time. No gold, cargo, weapon requirement or automatic combat. Lock issuer, amount, terms, target and viable route. Log immediately and mark active. Abandon for no fee with spent time and resources lost. Warn before forfeiting an opportunity. Always allow peaceful crop delivery.
- Interception uses a red marker on a reachable future node. Search uses amber markers on two or three possible nodes. Persist the real location, scanned sites and clues. A complete sweep guarantees contact by the final viable scan. Gas analyzer narrows the search and spectrometer identifies the site. Ordinary scanners suffice. Use real node IDs from `engine/js/map.js`, including forks. Derive location copy from the actual route. Never parse jump numbers from the sample prose. Avoid mutually exclusive search sites. Offer local work if the graph is too short. Expire when the final chance is declined or left behind.
- Local Problem launches from the issuing berth and returns to the same visit. Use the station context in `engine/js/station.js`. Keep crew, stock, flags, completed activities, route and dock access. Skip arrival, passenger drop-off, skill recharge, docking charges and board generation on return. Allow outfitting before launch. Settle or abandon before departure.
- Guarantee at least one eligible local offer at the last station **before** the destination. The viewer makes all its final offers local. Identify the actual predecessor on the selected path, since the destination also has station type. Keep this separate from ONE LAST THING. Proposed exception for closed services or a wave-off is a remote Lane Authority warrant only, leaving market restrictions intact. Reserve an eligible living ID in advance if the pool runs low.

## Identity and encounters

Use one registry indexed by opaque, permanent BW-01 through BW-35. Never infer portrait from ship number or array position. Attach the ID to the NPC context before selecting voice, image, exterior, firing data or combat. All legacy, natural, HOSTILE, bounty and optional final events consume the same ID. Keep the 21 approved scripts, route frequencies and final trigger with their PMO.

Recommended reconciliation for production, beyond the isolated viewer follows.

|Situation|Resolution|
|---|---|
|First ordinary meeting or live intercept|Discover the captain. Read prior encounters before writing this one. Show Previously Met on a later contact. Browsing, accepting, previewing Comms, scanning or abandoning before contact never discovers a file.|
|Wanted without a contract|Record the meeting. Offer no retroactive fee. Capture or destruction retires the ID and invalidates any stale offer. Preserve a guaranteed final opportunity with a deterministic substitute if necessary.|
|Active target appears naturally, on HOSTILE or in the finale|Use the existing scene once with the warrant attached. Preserve its narrative, demands and choices. A qualifying result settles once, clears all markers and prevents a duplicate intercept. Resume the correct pending event or arrival once. A different ordinary event at the same stop remains queued.|
|Payment or negotiation|Paying a toll gives no bounty. Keep a future hunt if reachable. Only explicit authorized restitution closes as Special. Release or withdrawal from a deliberate hunt closes unpaid.|
|Pirate escapes|Log escape. Close an actual failed hunt unpaid. Allow later natural appearances after a cooldown. Do not reissue the same closed warrant this voyage.|
|Custody or destruction|Retire the individual across all sources this voyage. Transfer custody remotely with no prisoner cargo. Repetition in a new voyage is allowed. Preserve both stamps earned across voyages.|
|Multiple warrants|Settle by contract ID. Release the active slot, retain receipts, spent acceptances and station state.|
|Species exhausted|Relax recency before changing species. Recast with an eligible species and its corresponding approved scenario when allowed. Preserve guaranteed HOSTILE contact by reserving eligible identities upstream. Skip an optional incompatible scene rather than resurrecting anyone. Escalate an impossible mandatory pool to the encounter PMO.|

Treat older species-wide pirate friendliness flags as legacy state. Migrate only when an individual is known. Never silently assign a relationship to all five captains.

## Confrontation and difficulty

Scan, intercept, hear the captain, then choose. Preserve the individual response, surrender demand where possible, break-off and open-fire options. A scan, Diplomat or Xenobiologist can enable settlement on the 13 designated IDs. Otherwise the contextual choice grants a tactical opening. The demo telegraphs heavy volleys every third turn, opening armor, or a fourth-turn escape. Scanning counters armor and tracks runners. Keep Pilot, Engineer, Diplomat and Xenobiologist benefits in their owning systems. Do not add a second bonus for the same check.

Use one combat context and one effective difficulty profile. Preserve species and trail exactly once. Warrant threat is fixed for this posting. Natural class is encounter-dependent with a preference for its corresponding tier. HOSTILE affects encounter selection. Do not multiply the three sets of values together.

|Profile|Natural hull / damage / demands / salvage|Demo bounty hull / damage|Face range|
|---|---|---|---|
|Opportunist / Wanted|85 / 90 / 75 / 80%|85 / 85%|25–40g|
|Raider / Dangerous|100 / 100 / 100 / 100%|100 / 100%|45–70g|
|Marauder / Notorious|125 / 115 / 150 / 150%|125 / 110%|80–120g|

For a shared contact use the locked bounty combat profile and settlement, with the natural demand only for an authored toll. Never rescale an accepted fee. The review uses 50 base hull and 12–18 incoming damage before adjustments. Reuse actual engine bases. The weapon engine owns Pulse 10–15, Twin 12–17 and Xenoplasma 13–18, genuine and black-market variants, damage, malfunction after discharge, permanent breakage and strongest remaining fallback without losing a turn. No malfunction for the alien cannon. Treat PR #13's integrated behavior as authoritative.

## Receipts and proposed economy

Round down once after applying terms. Show the exact values before acceptance and again on surrender. No ordinary surrender, Wanted Alive or Capture Preferred for Insect or Rock. Validate in data, choice generation and the result handler.

|Terms|Custody|Destruction|
|---|---:|---:|
|Dead or Alive|100%|100%|
|Wanted Alive|100%|25% recovery|
|Capture Preferred|125%|75%|
|Destroy on Sight|0%|100%|

Remote payment is immediate. Explicit restitution pays 50%, with no custody. Escape, release, abandonment and expiration pay zero. Log the authority, ID, captain, species, ship, hunt, outcome, exceptional circumstances, bounty, salvage and total. Keep the receipt visible without requiring a return trip. Example for Quorum-2 at 64g gives 80g custody, 48g destruction plus 7g recovered salvage, or 32g restitution.

Recommended initial production values, pending balance review:

- Keep the face ranges above and 3 fuel plus one standard day for a local launch. Preview remaining supplies and delivery risk. Use the game's passDays and dailyDraw for time, rations, water, oxygen, crop health, morale and crew modifiers. Apply combat outcome time once through the engine. The reviewed weapon code has base costs of 8 days for wreck recovery or execution, 2 for leaving a wreck or enemy retreat, and 4 for custody or player escape before effort adjustments. Warn before commitment. Do not add a second combat clock. Check short Lunar deadlines first.
- The review grants 4/7/10g automatically on destruction. For production grant that reduced amount only on actual wreck recovery and zero if left behind. Replace the ordinary 8–16g plus item roll for warrant fights. Do not also award natural or HOSTILE victory loot. The destruction fee remains payable independently. Keep ordinary fights unchanged.
- List prices in modules/items/items.json give 12g per 15 fuel, 15g per 15 hull, 6g per 10 food, 8g per 10 water and 10g per 14 oxygen. The demo station patch repairs 25. Use the production 15, actual stationPrice discounts and actual inventory packs. At list rates, three fuel cost 2.4g in replacement value. A 55g Quorum wreck receipt less two full patches and that fuel leaves 22.6g before provisions or weapon losses. Four patches alone exceed the receipt. This is arithmetic, not a balance simulation. Avoid an extra morale grant when production already rewards the outcome.

## Implementation and recovery

1. Import registry and validate stable references. Adapt the production NPC selector, map, station, Records and log interfaces. Keep review data out of the release tree except deliberately imported canonical content and the approved board art.
2. Extend STATE and SAVED_FIELDS in index.html with versioned voyage state. Suggested fields include voyageId, acceptedCount, offersByVisit, activeContract, receiptsByContract, pirateHistoryById, retiredIds and pendingReturn. Persist target ID, contract ID, issuer and visit, locked terms, face amount, hunt kind, route nodes, search progress, current phase, contact flags, choices consumed, queued event and station return. Initialize missing fields safely for old saves. Restore through writeSnapshot/loadRun and saveEventProgress without relaxing manual save restrictions.
3. Pass a serializable context to triggerCombat in engine/js/combat.js with pirateId, contractId if any, encounterId, source, resolved profile, species, ship key, gun key, surrender eligibility, reward policy and continuation token. Use existing saveFightPoint and endCombatToOutcome. Never serialize function closures. Preserve the engine's resolved guard and add a durable receipt keyed by voyage and contract. Commit payment, resource changes, retirement, markers and log together. Replays should return the receipt without drawing loot, charging time, firing again or advancing twice.
4. Keep lifetime history outside run snapshots and the existing ten-run limit. Preserve transplant_records_v1 scores. Use a separate versioned profile section with idempotent encounter and settlement IDs. Update a contact on resolution. Keep distinct discovery, capture, destruction and escape counts, total bounty gold, largest payment and separate salvage. Denominators are 35 discoveries, 25 possible captures and 35 destructions. Escape is optional. Reset lifetime records only after confirmation. Never erase current receipts or reopen a paid warrant. Respect debug suppression and unavailable storage.
5. After authorization, verify old saves, mid-contact and combat reload, ordinary meetings before and after acceptance, both fork choices, queued events, final station and closed services, species exhaustion, route guarantees, payment idempotency, combat FX and a peaceful delivery on each trail. Report evidence and remaining balance deltas before any merge or deployment.
## Appendix — Narrative casting suggestions by BW suffix

Premise review only. Full approved lines and event keys were not provided here. Preserve all 21 scripts. The pairs below are preferred casting followed by an alternate. Other living captains of that species remain eligible when the actual text permits. Warrant locations and backstories need not be repeated in dialogue.

|Species|Approved natural encounter|First / alternate|Fit and caution|
|---|---|---|---|
|Human|The Scenic Route|05 / 02|Guide or escort. Keep Vale's betrayal distinct from Vyse's rescue history.|
|Human|Finders Keepers|01 / 03|Salvage claim or dishonest weighing.|
|Insect|The Queen's Share|06 / 08|Royal loyalty or political levy. Vespra's former queen need not be the current queen.|
|Insect|A Small Favor|09 / 07|Overhelpful net maker or officious clerk. No surrender branch.|
|Reptile|The Trophy Room|13 / 14|Plate collector or keeper of family relics. Reserve literal collection claims for fitting text.|
|Reptile|An Honorable Arrangement|12 / 15|Treaty formalities or scrupulous paperwork. Double Cross has one gun.|
|Robot|Free Trial|18 / 16|Subscription trap or identity restoration.|
|Robot|Some Assembly Required|19 / 17|Dismantler or quarrelling committee. Do not require two heads of every robot.|
|Rock|Municipal Works|21 / 23|Excavation or lane obstruction. No ordinary surrender.|
|Rock|The Family Business|24 / 21|Gemstone dependents or structural kin.|
|Water|Message in a Bottle|32 / 34|Bottled distress call or mimic. Preserve any genuine plea in the approved scene.|
|Water|A Change of Scenery|35 / 31|Tour guide or stolen ocean.|
|Unknown|The Other You|28 / 29|Replacement captain or temporal confusion. Never swap in the player's portrait.|
|Unknown|Do Not Open|27 / 26|Sealed letters or lost parcels.|
|Human|ONE LAST THING — unauthorized arrival fee|04 / 03|Peal's toll racket fits. Watch for repeat billing after a recent encounter.|
|Insect|ONE LAST THING — agricultural quarantine|07 / 06|Customs inspection or royal levy.|
|Reptile|ONE LAST THING — ancestral territorial rights|14 / 12|Inherited boundary or contested treaty.|
|Robot|ONE LAST THING — outstanding docking invoice|18 / 17|Berth contract or vote to collect.|
|Rock|ONE LAST THING — planetary surface royalty|23 / 21|Sovereignty or public works. The Continent's mobility is a running claim, not a fixed node restriction.|
|Water|ONE LAST THING — atmospheric import duty|31 / 33|Leased vapor or water monopoly.|
|Unknown|ONE LAST THING — premature arrival and temporal adjustment fee|29 / 26|Timekeeping or deliveries from next week.|

No premise alone requires a script rewrite. Check exact lines for singular pronouns, references to a queen, mandatory surrender, claimed weapons, fixed names and repeated introductions. Specialized warrants intentionally echo several premises. Avoid running the same gag twice in succession. Favor an alternate if the player just read or resolved the matching notice. Keep the seven finale variants as alternatives, never seven consecutive stops.

