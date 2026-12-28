#!/usr/bin/env bash
set -eu
node motion/batch2.js
bash motion/render.sh 02 03 04 05 07 09
node motion/test.js 02 03 04 05 07 09
node motion/cruise2.js
ffmpeg -v error -y -framerate 12 -i motion/frames/scale/%03d.png -plays 0 -f apng motion/review/Cruise-Scale.apng
