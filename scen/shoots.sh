#!/bin/bash
# a few camera sessions side by side
cd ~/.cache/dayshift-test; export QV=4 PORT=8311
run(){ OUT=out/$1 node run.cjs scen/photo.cjs $2 $3 | grep -v "404\|^$" | cut -c1-300; }
mkdir -p out; /bin/rm -rf out/foot out/air out/land out/van out/desk
SUN=18.6 DPR=1.5 run foot 390 664 & 
wait
MODE=air SPOT="-20,-31,1.57" DX=90 DY=-30 DPR=1.5 run air 390 760
SUN=20.5 SPOT="40,6,2" DPR=1.5 run land 844 390
MODE=van SPOT="-20,-28,1.57" DX=-150 DY=-20 DPR=1.5 run van 390 760
i=0; /bin/rm -rf /tmp/strip; mkdir /tmp/strip
for f in foot/a2 foot/a5 air/a0 air/a1 air/a2 air/a5 van/a1 van/a2 van/a5; do ffmpeg -v error -y -i out/$f.jpg -vf "scale=300:-1,pad=300:586:0:0" -frames:v 1 /tmp/strip/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i /tmp/strip/%03d.jpg -vf "tile=9x1" -frames:v 1 -q:v 4 out/sheet.jpg
/bin/rm -f /tmp/strip/*; i=0; for f in land/a1 land/a3 land/a5; do ffmpeg -v error -y -i out/$f.jpg -vf "scale=860:-1" -frames:v 1 /tmp/strip/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i /tmp/strip/%03d.jpg -vf "tile=3x1" -frames:v 1 -q:v 4 out/sheet2.jpg; ls -la out/*.jpg
