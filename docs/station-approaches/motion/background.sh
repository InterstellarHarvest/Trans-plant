#!/usr/bin/env bash
set -eu
root=../..
shot="$root/docs/manual/img/play/w-approach.png"
bg="$root/resources/sprites/backgrounds"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
magick "$shot" -alpha set -channel A -fx 'j<44||j>=496?1:0' +channel "$tmp/hud.png"
magick "$shot" -crop 320x54+626+60 +repage "$tmp/hail.png"
magick "$shot" -crop 320x57+626+128 +repage "$tmp/leave.png"
magick -size 960x640 xc:black -alpha set -channel A -fx 'max(0,min(0.55,hypot((i-480)/679,(j-320)/452.55)-0.45))' +channel "$tmp/vignette.png"
magick "$bg/space/deep/1.jpg" "$bg/our_ship/bridge.png" -composite "$tmp/vignette.png" -composite "$tmp/hud.png" -composite "$tmp/hail.png" -geometry +626+60 -composite "$tmp/leave.png" -geometry +626+128 -composite PNG32:motion/bg.png
