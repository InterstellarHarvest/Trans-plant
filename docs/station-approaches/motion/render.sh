set -e
mkdir -p motion/review
bash motion/background.sh
if [ "$#" -eq 0 ]; then set -- 01 08 11; fi
node motion/render.js "$@"
cd motion
for n in "$@";do
 for tag in f c; do
  kind=Native; if [ "$tag" = c ]; then kind=Cockpit;fi
  ffmpeg -v error -y -framerate 12 -i frames/$n/$tag%02d.png -plays 0 -f apng review/STA-$n-$kind.apng
 done
 for scale in 3 5; do
  ffmpeg -v error -y -filter_complex_threads 1 -framerate 12 -i frames/$n/b%02d.png -filter_complex "[0:v]scale=iw*$scale:ih*$scale:flags=neighbor,split[s][p];[p]palettegen[pal];[s][pal]paletteuse=dither=none" -loop 0 -final_delay 8 review/STA-$n-${scale}x.gif
 done
 magick candidates/STA-$n/spritesheet.png -depth 8 -strip -define png:exclude-chunk=date,time -define png:compression-level=9 PNG8:packed.png
 magick compare -metric AE candidates/STA-$n/spritesheet.png packed.png null:
 mv packed.png candidates/STA-$n/spritesheet.png
done
du -h review/* candidates/*/*.png
