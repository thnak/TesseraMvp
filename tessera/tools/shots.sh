#!/bin/sh
# SPDX-License-Identifier: MIT
# Chụp lại ảnh cho README. Chạy từ thư mục tessera/:
#   tools/shots.sh <đường dẫn tới voyage> [thư mục ra]
# Ngày hôm nay được cố định, nên hai lần chạy trên cùng máy cho cùng một ảnh.
set -eu
app=$1
out=${2:-docs/images}
mkdir -p "$out"
frames=$(mktemp -d)
trap 'rm -rf "$frames"' EXIT
shot() {
    name=$1
    shift
    "$app" --capture "$out/$name.png" --today 20261229 "$@"
}
shot explore --month 10 --width 1200 --height 800
shot destination --route /destinations/ha-giang --month 10 --width 1200 --height 800
shot journey --route /destinations/ha-giang/journey --leg 6 --width 1200 --height 800
shot trip-dark --route /trips/1 --demo --scheme dark --width 1200 --height 800
"$app" --record "$frames" --today 20261229 --fps 8 --width 800 --height 540
node tools/apng.mjs "$frames" "$out/voyage.png" 8
