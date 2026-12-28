#!/usr/bin/env bash
set -eu
node motion/batch3.js
bash motion/render.sh 06 10 12 13 14 15
node motion/test.js 06 10 12 13 14 15
node motion/cruise3.js
ffmpeg -v error -y -framerate 12 -i motion/frames/scale3/%03d.png -plays 0 -f apng motion/review/Cruise-Scale-03.apng
