# Trans-plant station approach artwork

Nate approved all 24 designs and animation loops. The review branch now uses them in cruise and hail. [Register](Register.csv) · [Resident manifest](approach/manifest.json) · [Integration notes](INTEGRATION.md)

## Resume here

All 24 animations are enabled in the review branch. The four numbered folders have been removed. Only the 24 approved designs can appear. Main and the live game require a separate release.

The logical directory contains 168 × 118 transparent PNG masters. The approach directory mirrors the runtime structure. Each 1.png is an exact 3× nearest-neighbour export. The 24 native sheets are staged beside their fallback PNGs. Both manifests enable all sheets. Keep the 24-color ceiling, binary alpha and large clean pixel clusters of Batch C revision 2. Use the resident-specific pirate and trader exteriors for scale. For animations preserve fixed regions exactly, avoid shimmer, and animate machinery or activity without rotating a flat drawing. Target 24–36 frames where practical. The ceiling is 60 frames at 12 FPS, or five seconds.

## Reproduce the benchmark

From this directory, use Node.js with pngjs 7, ImageMagick 7, Bash and FFmpeg with APNG support. The background script reads the game assets and the manual screenshot from this repository. Cockpit captions are illustrative. These are local render tests, not a live integration test.

```sh
npm install --no-save --no-package-lock pngjs@7.0.0
node validate.js
node motion/animate.js
bash motion/render.sh
node motion/test.js
```

The validator checks the register, resident folders, all 24 fallback exports, transparency, palette and frame bounds. The animation scripts rebuild into ignored motion/candidates, motion/frames and motion/review directories. Compare decoded pixels because PNG metadata can vary. The test checks every reconstructed sheet frame, both GIF scales and both APNG views against the render buffers. Inspect loops visually at the seam, in the small cruise view and in the cockpit before promoting sheets. Review GIFs stay out of production.

Engine work belongs to Claude Code after owner authorization. Preserve the review branch until handoff. Do not merge or deploy this checkpoint as an artwork activation.

## Motion batch 2

Run `bash motion/run-batch2.sh` from this directory. The shared renderer accepts station numbers and derives the native frame count and column count from each atlas. Running without arguments retains the benchmark set. The batch uses the approved logical PNGs directly. Keep their indexed colors and layout intact.

| ID | Motion | Seconds at 12 FPS |
| --- | --- | --- |
| 02 | Grow light sequence and water gauges | 3 |
| 03 | Original cargo sling on its hoist and independent furnace cycles | 3 |
| 04 | Light along the shell and through the water sacs | 4 |
| 05 | Elevator and bridge traffic | 3 |
| 07 | Three worker routes through the hive | 3 |
| 09 | Phased signals around the triangle and portal | 2 |

The cruise comparison plays the six native loops at 168 × 118 each on a neutral background. Its 12-second duration is the shortest common repeat for all six. The cockpit previews use the real bridge and sample HUD with placeholder text.

## Motion batch 3

Run `bash motion/run-batch3.sh` from this directory. Orchard Nine runs for four seconds and the other five stations run for three seconds at 12 FPS. The 12-second comparison strip repeats each loop to bring all six back to their starting frame together. The engine bobs static fallbacks only.

## Motion batch 4

Run `bash motion/run-batch4.sh` from this directory. Cold Storage, The Still Point and Sun Tax loop in two seconds. Second Shift, Rush Hour and The Many Moons loop in three. The six-second comparison shows two or three complete cycles at 12 FPS. The animated stations stay steady.

## Motion batch 5 and full review

Run `bash motion/run-batch5.sh` from this directory. The Fault Line and The Last Seed loop in three seconds. Return Address loops in two. The comparison repeats them over six seconds at 12 FPS.

After rendering, run `node motion/gallery.js` to build the standalone `motion/review/Station-Review-24.html`. It reads the staged sheets and the approved logical stills. Open locally to compare all 24 at cruise size, enlarge, isolate resident pools or review a cockpit mockup. Pause and step to inspect each frame. The viewer has its own clock and leaves engine bobbing out.
