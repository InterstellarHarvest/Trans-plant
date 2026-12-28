set -e
mkdir -p motion/review
bash motion/background.sh
node motion/render.js
cd motion
for n in 01 08 11;do
 for tag in f c; do
  kind=Native; if [ "$tag" = c ]; then kind=Cockpit;fi
  ffmpeg -v error -y -framerate 12 -i frames/$n/$tag%02d.png -plays 0 -f apng review/STA-$n-$kind.apng
 done
 args=()
 for i in {0..47};do args+=(-delay $((8+(i%3==1))) frames/$n/b$(printf %02d $i).png);done
 magick "${args[@]}" -sample 300% -loop 0 -layers Optimize review/STA-$n-3x.gif
 magick "${args[@]}" -sample 500% -loop 0 -layers Optimize review/STA-$n-5x.gif
 magick candidates/STA-$n/spritesheet.png -depth 8 -strip -define png:exclude-chunk=date,time -define png:compression-level=9 PNG8:packed.png
 magick compare -metric AE candidates/STA-$n/spritesheet.png packed.png null:
 mv packed.png candidates/STA-$n/spritesheet.png
done
du -h review/* candidates/*/*.png
