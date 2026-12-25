#!/bin/sh
# Sahne önizlemesi: tools/preview.js'in bastığı SVG'yi QuickLook ile PNG'ye çevirir, PNG'nin yolunu yazar.
# Kullanım ve seçenekler tools/preview.js'in başında. Örnek: tools/preview.sh kitchen --marks
set -e
DIR=$(cd "$(dirname "$0")/.." && pwd)
OUT=${PREVIEW_OUT:-${TMPDIR:-/tmp}/renksiz-preview}
mkdir -p "$OUT"
SCENE=$1
NAME="$SCENE-$$-$(date +%s)"
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
EXTRA=""
[ -f "$DIR/styles/$SCENE.css" ] && EXTRA="--css $DIR/styles/$SCENE.css"
# Kırpma oranı: --crop x,y,g,y verildiyse onun oranı, yoksa 1000×600.
CROP=$(echo "$@" | sed -n 's/.*--crop \([0-9.,]*\).*/\1/p')
"$JSC" -m "$DIR/tools/preview.js" -- "$DIR" "$@" $EXTRA > "$OUT/$NAME.svg"
qlmanage -t -s 1500 -o "$OUT" "$OUT/$NAME.svg" > /dev/null 2>&1
PNG="$OUT/$NAME.svg.png"
SIZE=$(echo "${CROP:-0,0,1000,600}" | awk -F, '{ if ($4 <= $3) printf "%d 1500", 1500*$4/$3; else printf "1500 %d", 1500*$3/$4 }')
sips -c $SIZE "$PNG" > /dev/null
echo "$PNG"
