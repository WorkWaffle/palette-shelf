#!/bin/sh
# Emulator smoke test for the debug APK. Run from the repo root with an emulator attached.
# Passes when the page reports SELFTEST with no thrown error and logs no PAGE ERROR.
set -eu
APK="$1"; OUT="${2:-android-smoke}"
mkdir -p "$OUT"
adb install -r "$APK"
# First a plain launch: screenshot of the top of the page, to check it clears the status bar and camera cut-out
adb shell am start -W -n local.paletteshelf.debug/local.paletteshelf.MainActivity
sleep 8
adb exec-out screencap -p > "$OUT/top.png" || true
adb shell am force-stop local.paletteshelf.debug
adb logcat -c
adb shell am start -W -n local.paletteshelf.debug/local.paletteshelf.MainActivity --ez selftest true
for i in $(seq 1 60); do
  adb logcat -d -s PaletteShelf:* > "$OUT/logcat.txt" || true
  grep -q "SELFTEST" "$OUT/logcat.txt" && break
  sleep 2
done
adb exec-out screencap -p > "$OUT/screen.png" || true
cat "$OUT/logcat.txt"
grep "SELFTEST" "$OUT/logcat.txt" | sed 's/.*SELFTEST //' > "$OUT/selftest.json"
test -s "$OUT/selftest.json" || { echo "FAIL: no SELFTEST line"; exit 1; }
if grep -q '"threw"' "$OUT/selftest.json"; then echo "FAIL: self-test threw"; exit 1; fi
if grep -q "PAGE ERROR" "$OUT/logcat.txt"; then echo "FAIL: page logged errors"; exit 1; fi
grep -q '"bridge":1' "$OUT/selftest.json" || { echo "FAIL: bridge missing"; exit 1; }
grep -q '"localStorage":true' "$OUT/selftest.json" || { echo "FAIL: localStorage"; exit 1; }
echo "PASS"
