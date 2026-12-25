#!/bin/bash
# sim.sh : my own simulator, never one of Mike's. sim.sh up | run NAME QUERY SECONDS | shot NAME | down
D="Day Shift test";S=~/.cache/dayshift-sim;P=8399
id(){ xcrun simctl list devices | grep "$D (" | grep -oE '[0-9A-F-]{36}' | head -1; }
case "$1" in
 up) I=$(id);[ -z "$I" ]&&I=$(xcrun simctl create "$D" com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro com.apple.CoreSimulator.SimRuntime.iOS-27-0);xcrun simctl boot "$I" 2>&1|tail -1;xcrun simctl bootstatus "$I" -b 2>&1|tail -1
  curl -s -o /dev/null http://127.0.0.1:$P/__probe.js||(cd $S&&nohup node simserver.cjs $P wwwsite >/tmp/ds-sim-server.log 2>&1 &);sleep 1;curl -s -o /dev/null -w "server %{http_code}\n" http://127.0.0.1:$P/games/day-shift/;;
 run) I=$(id);rm -f $S/sim-$2.log;xcrun simctl terminate "$I" com.apple.mobilesafari >/dev/null 2>&1;sleep 1;xcrun simctl openurl "$I" "http://127.0.0.1:$P/games/day-shift/?run=$2&for=$4&$3";echo started;;
 cold) I=$(id);xcrun simctl shutdown "$I" >/dev/null 2>&1;xcrun simctl erase "$I";xcrun simctl boot "$I";xcrun simctl bootstatus "$I" -b >/dev/null 2>&1;xcrun simctl openurl "$I" http://127.0.0.1:$P/fonts/;sleep 14;echo cold;;
 log) cat $S/sim-$2.log 2>/dev/null;;
 shot) I=$(id);xcrun simctl io "$I" screenshot --type=jpeg $S/$2.jpg >/dev/null 2>&1;sips -Z ${3:-900} -s formatOptions 60 $S/$2.jpg >/dev/null 2>&1;echo "@@BEGIN sheet.jpg";base64 -i $S/$2.jpg;echo "@@END";;
 upd) I=$(id);[ -z "$I" ]&&exit 1;curl -s -o /dev/null http://127.0.0.1:8398/__log||(cd $S&&PORT=8398 AGE=no-store ROOTS='{"eefbac0":"'$S'/updsets/eefbac0","4fc8a9a":"'$S'/updsets/4fc8a9a","next":"'$S'/updsets/next"}' nohup node updserver.cjs >/tmp/ds-sim-upd.log 2>&1 &);sleep 1;H=http://127.0.0.1:8398;O=$H/games/day-shift/
  curl -s "$H/__use?v=$2" >/dev/null;curl -s "$H/__slow?ms=0" >/dev/null;rm -f $S/sim-u*.log;go(){ xcrun simctl terminate "$I" com.apple.mobilesafari >/dev/null 2>&1;sleep 1;xcrun simctl openurl "$I" "$1";}
  go "$O?run=u1&for=9&wait=90000&sound=off";sleep 13;go "$O?run=u2&for=5&wait=90000&sound=off";sleep 8;curl -s "$H/__use?v=$3" >/dev/null;curl -s "$H/__slow?ms=2500" >/dev/null;go "$O?run=u3&for=24&wait=9000&sound=off&start=roam&skate=no";sleep 27;cat $S/sim-u3.log|cut -c1-190;xcrun simctl io "$I" screenshot --type=jpeg $S/upd-$2-$3.jpg >/dev/null 2>&1;curl -s $H/__log|tail -8;;
 robot) I=$(id);curl -s -o /dev/null http://127.0.0.1:8397/__probe.js||(cd $S&&nohup node simserver.cjs 8397 www >/tmp/ds-sim-robot.log 2>&1 &);sleep 1;rm -f $S/sim-$2.log;xcrun simctl terminate "$I" com.apple.mobilesafari >/dev/null 2>&1;sleep 1;xcrun simctl openurl "$I" "http://127.0.0.1:8397/?robot=1&run=$2&wait=99999999&for=$4&limit=$4&$3";echo started;;
 down) I=$(id);xcrun simctl shutdown "$I";xcrun simctl delete "$I";pkill -f "simserver.cjs $P";pkill -f updserver.cjs;pkill -f "simserver.cjs 8397";;
esac
