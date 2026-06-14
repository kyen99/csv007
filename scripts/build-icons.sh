#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${ROOT}/assets/icon-source.png"
DST="${ROOT}/icon.iconset"

if [[ ! -f "$SRC" ]]; then
	echo "Missing ${SRC}"
	echo "Place a 1024x1024 PNG at assets/icon-source.png"
	exit 1
fi

mkdir -p "$DST"

declare -a SIZES=(
	"16:icon_16x16.png"
	"32:icon_16x16@2x.png"
	"32:icon_32x32.png"
	"64:icon_32x32@2x.png"
	"128:icon_128x128.png"
	"256:icon_128x128@2x.png"
	"256:icon_256x256.png"
	"512:icon_256x256@2x.png"
	"512:icon_512x512.png"
	"1024:icon_512x512@2x.png"
)

for spec in "${SIZES[@]}"; do
	size="${spec%%:*}"
	name="${spec##*:}"
	sips -z "$size" "$size" "$SRC" --out "${DST}/${name}" >/dev/null
done

echo "Built ${DST}"
