#!/usr/bin/env bash
set -eu
node motion/batch5.js
bash motion/render.sh 22 23 24
node motion/test.js 22 23 24
node motion/cruise5.js
ffmpeg -v error -y -framerate 12 -i motion/frames/scale5/%03d.png -plays 0 -f apng motion/review/Cruise-Scale-05.apng
