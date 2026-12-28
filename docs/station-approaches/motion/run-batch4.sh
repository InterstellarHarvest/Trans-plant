#!/usr/bin/env bash
set -eu
node motion/batch4.js
bash motion/render.sh 16 17 18 19 20 21
node motion/test.js 16 17 18 19 20 21
node motion/cruise4.js
ffmpeg -v error -y -framerate 12 -i motion/frames/scale4/%03d.png -plays 0 -f apng motion/review/Cruise-Scale-04.apng
