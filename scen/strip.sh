#!/bin/bash
# strip.sh PREFIX COLS WIDTH OUT : glue out/PREFIX*.jpg into one sheet
cd ~/.cache/dayshift-test; L=$(ls out/$1*.jpg | sort); N=$(echo "$L" | wc -l | tr -d ' '); [ "$N" = 0 ] && exit; /bin/rm -rf /tmp/strip; mkdir /tmp/strip; i=0; for f in $L; do cp $f /tmp/strip/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i /tmp/strip/%03d.jpg -vf "scale=$3:-1,tile=$2x$(( (N+$2-1)/$2 ))" -frames:v 1 -q:v ${Q:-5} out/$4; echo $N; ls -la out/$4
