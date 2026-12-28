# Trans-plant station approach artwork

Nate approved all 24 static designs on December 28, 2026. This directory is an isolated review copy. The four existing stations and the runtime remain unchanged. [Register](Register.csv) · [Resident manifest](approach/manifest.json) · [Integration plan](INTEGRATION.md)

## Resume here

STA-01 Night Exchange, STA-08 Perfect Order and STA-11 The Inland Seas have first-pass animations for review. Each uses 48 frames at 12 FPS. Keep the other 21 static until the benchmark review. No reserves. Work in small batches, preserve the approved sprites and update the register at each checkpoint. Final animation approval, engine integration and publication are separate decisions.

The logical directory contains 168 × 118 transparent PNG masters. The approach directory mirrors the planned release structure. Each 1.png is an exact 3× nearest-neighbour export. The three native sheets are staged beside their fallback PNGs. Their manifest flags remain false pending review. Keep the 24-color ceiling, binary alpha and large clean pixel clusters of Batch C revision 2. Use the resident-specific pirate and trader exteriors for scale. For animations preserve fixed regions exactly, avoid shimmer, and animate machinery or activity without rotating a flat drawing. Target 24–36 frames where practical. The ceiling is 60 frames at 12 FPS, or five seconds.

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
