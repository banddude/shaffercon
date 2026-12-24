#!/bin/bash
# cmp.sh "profiles" "root:mode root:mode" OUT : run the stopwatch one after another
cd ~/.cache/dayshift-test; mkdir -p out; : > out/$3.txt
for n in $1; do for v in $2; do PIC=1 MAX=${MAX:-90} node net.cjs ${v%%:*} $n ${v##*:} >> out/$3.txt 2>&1; cp out/net.jpg out/net-${v%%:*}-$n-${v##*:}.jpg 2>/dev/null; done; done; echo DONE >> out/$3.txt
