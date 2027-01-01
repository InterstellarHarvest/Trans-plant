# Maintenance B: requests for backdrops that do not exist

## Cause
The loader finds a backdrop pool by trying names: `<place>.jpg`, `<place>.png`, then `<place>/1` to `/8`. Every name not there was a request and a browser message. The mining screen does the same up to `bg6.jpg`.

## Change
`engine/js/art_inventory.js` (generated, 330 pictures) lists what exists. `probeArt()` asks only for listed names. Same names tried in the same order, same hits, same pool order: the seeded pick is unchanged and no game random number is added. A listed picture that fails to load is still requested and reported.

## Fixture: every scene path, 16 art seeds each (unique addresses)
| Run | Asked before | Missing before | Asked after | Missing after | Chosen pictures |
|---|---|---|---|---|---|
| chromium http | 488 | 321 | 167 | 0 | 0 of 77 paths differ |
| chromium disk | 488 | 321 | 167 | 0 | 0 of 77 paths differ |
| firefox http | 488 | 321 | 167 | 0 | 0 of 77 paths differ |
| firefox disk | not observable* | | | | 0 of 77 paths differ |

\* Firefox reports no request events for pictures opened from disk. The chosen pictures were still compared.

The addresses asked for afterwards are exactly the existing ones asked for before. At the title screen: 19 requests (8 missing) before, 11 (0 missing) after. Mining: same pictures and same random-number use. One fixture path (`our_ship/growbay/potato`) is deliberately unreal and paints nothing both before and after.

## The 44 addresses seen at the last release
Their list was not kept (the saved voyage records hold counts only), so they cannot be matched one by one. The exhaustive fixture covers every address the loader can ask for: 321 missing ones, in three kinds:
- number past the end of a pool: 219
- flat name for a place that is a folder pool: 86
- the other extension of a picture that exists: 16

None was a wrong file name, a case mismatch, a wrong path or a missing required picture. Full list: `missing-addresses-before.txt`.

## Screen sweep (39 screens)
Backdrop/mining failures: 147 before, 0 after, both browsers. The 37 failures left in a local run are NPC portrait folder probes, which happen only without the `portraits.json` index that the Pages deploy builds. The portrait loader was not changed.

## Negative control (temporary copy)
- A listed picture removed (`space/deep/3.jpg`): it is requested, fails visibly, and the other pool pictures are used.
- The same tree fails the inventory check: one picture listed but gone, one added but not listed.

## Adding a backdrop
Put the file beside its neighbours, run the inventory generator, commit both. The private lint fails while the list is stale.
