#!/bin/bash
# every bench step with real touches, three jobs at a time, in its own copy so new builds don't disturb it
S=~/.cache/dayshift-test;Z=$S/tch;/bin/rm -rf $Z;mkdir -p $Z;cd $S;cp -r www scen server.cjs run.cjs $Z/;ln -s $S/node_modules $Z/node_modules;cd $Z
job(){ JOB=$1 PORT=$2 OUT=o-$2 DPR=1 MAX=400 node run.cjs scen/touch.cjs ${3:-390} ${4:-700} > t-$(echo $1|cut -d, -f1).txt 2>&1; pkill -f "server.cjs $2"; sleep 1; }
(job bath,marisol 8421;job hall,nana 8421;job dryer,dev 8421) &
(job lights,nico 8422;job ev,priya 8422) &
(job panel,dev 8423;job larrys,larry 8423;job study,walt 8423) &
wait; pkill -f 'server.cjs 842'; echo ALL DONE > t-done.txt
