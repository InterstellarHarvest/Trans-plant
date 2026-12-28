# Station selection and release layout

The runtime root is `resources/sprites/backgrounds/station/approach/`. The [review tree](approach/) mirrors it. Keep the existing numbered folders available through migration. The runtime reads the resident manifest first. Only a missing or exhausted pool triggers the older numbered probes.

## Directory contract

Each manifest entry points to `<resident>/<STA-ID>/` relative to the root. For example a robot station has `robot/STA-08/1.png`, `robot/STA-08/spritesheet.png` and `robot/STA-08/spritesheet.json`. IDs stay permanent across all residents. Using IDs as folder names avoids renumbering existing art. Never use a display name for a path.

| node.residents | Available IDs | Count |
| --- | --- | ---: |
| human | STA-01, STA-13, STA-18, STA-19, STA-23 | 5 |
| mixed | STA-02, STA-06, STA-14, STA-20, STA-24 | 5 |
| insect | STA-07, STA-15 | 2 |
| rock | STA-05, STA-12, STA-22 | 3 |
| water | STA-04, STA-11 | 2 |
| reptile | STA-03, STA-10, STA-21 | 3 |
| robot | STA-08, STA-16 | 2 |
| unknown | STA-09, STA-17 | 2 |

A static 1.png is required in every folder. An animated entry needs both sheet files and an approved animation. Set animated to true only when promoting that pair. Keep the approved fallback. Preserve TexturePacker frame declaration order and meta.size.

## Runtime contract

1. Load manifest.json once through the game data loader. Include it and referenced assets in the portable build. Treat the manifest as the inventory. No browser directory listing or 24-sheet probing is needed.
2. In engine/js/scene_art.js share stationApproachFor between encounter and cruise. Respect node.residents from engine/js/map.js. Use mixed for missing or invalid residents on older saves. The literal unknown denotes the alien civilization and has its own pool. Ignore visitor species, bartender, event ID and station name.
3. Reuse a saved node.approachId if it belongs to the current pool. Otherwise call the existing stablePick on the ordered entries with a key built from stationKey(node) and the resident pool. stablePick already includes STATE.artSeed. Save the chosen ID on the node in STATE.nodes and verify the field survives save and restore. Resolve the ID before asynchronous image loads. Never reroll on hail, return, redraw, pause or reload. Different stations may choose the same design. New runs can differ. Keep gameplay RNG independent.
4. Load only the chosen folder. Cache its descriptor or pending promise by path, respecting existing stale-result guards. If animation is disabled or invalid, use the same folder’s 1.png. On a missing static asset try other valid entries in deterministic cyclic order in the same pool. If the manifest or entire pool is unavailable, retain the legacy stable resolver. Keep the bridge usable even when art fails.
5. Derive both scales from the target display dimensions. For 168 × 118 sheet frames use scale 3 on approach and 1 in cruise. For 504 × 354 static PNGs use scale 1 on approach and 1/3 in cruise. Preserve existing scale logic for legacy descriptors. Apply pixelated rendering, pause handling and timer cleanup. Static bob already exists. Animated sheets remain steady by default.
6. The approach text in event_station_014 accommodates different silhouettes. Keep station services, fees, encounters, species distribution and merchandise unchanged.

## Updating the runtime art

Copy the approved folders and manifest from this directory into resources/sprites/backgrounds/station/approach/ without deleting the legacy folders. The sprites symlink resolves this path in the engine. Pages copies the real folder for deployment.

From the project root, regenerate engine/js/station_portable.js with `node tools/build_station_portable.js` whenever the manifest, sheet layouts or event_station_014 change. The supplemental script runs after portable_data.js only for file launches. It supplies the manifest, frame rectangles and the station approach event. PNGs remain external.

Run `node docs/station-approaches/validate.js` with pngjs installed and `node tools/test_station_approaches.js` with Node 18 or newer. The latter uses simulated browser APIs and real PNG headers. Before release, check the full game in a browser over HTTP and from disk, including hail, cruise, a save reload, UI clearance and pause.
