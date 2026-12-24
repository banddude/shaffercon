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
 down) I=$(id);xcrun simctl shutdown "$I";xcrun simctl delete "$I";pkill -f "simserver.cjs $P";;
esac
