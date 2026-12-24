#!/bin/bash
# careers.sh : the whole career, start to finish, in its own copy
S=~/.cache/dayshift-test;Z=$S/car;/bin/rm -rf $Z;mkdir -p $Z;cd $S;cp -r www scen server.cjs run.cjs $Z/;ln -s $S/node_modules $Z/node_modules;cd $Z
FAST=1 LIMIT=${1:-840} MAX=${2:-900} PORT=8425 OUT=o DPR=1 node run.cjs scen/career.cjs 390 844 > career.txt 2>&1; echo CAREER DONE >> career.txt
