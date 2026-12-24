#!/bin/bash
# zoo.sh SECS "W H SEED [save]" ... : several monkeys at once, in their own folder so new builds don't disturb them
S=~/.cache/dayshift-test;Z=$S/zoo;/bin/rm -rf $Z;mkdir -p $Z/out;cd $S;cp -r www scen server.cjs monkey.cjs $Z/;ln -s $S/node_modules $Z/node_modules;cd $Z;T=$1;shift
for a in "$@";do set -- $a;(node monkey.cjs $1 $2 $3 $T $4 > log-$3.txt 2>&1 &);sleep 1;done
