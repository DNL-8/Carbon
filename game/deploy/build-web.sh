#!/usr/bin/env bash
# Reproduce the desktop Web export used for the private Carbon Game V8 deployment.
set -euo pipefail
GAME="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$GAME/build/web}"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
BASE=https://github.com/godotengine/godot-builds/releases/download/4.7.2-stable
curl -fsSL --retry 3 "$BASE/Godot_v4.7.2-stable_linux.x86_64.zip" -o "$WORK/editor.zip"
echo "cadd3204e728a35d3f13adb7fd0d7902636b79f6b95c40c265eb73b6c35329e4  $WORK/editor.zip" | sha256sum -c -
unzip -q "$WORK/editor.zip" -d "$WORK"
GODOT="$WORK/Godot_v4.7.2-stable_linux.x86_64"
chmod +x "$GODOT"
TEMPLATES="$WORK/templates"
mkdir -p "$TEMPLATES" "$WORK/game"
curl -fsSL --retry 3 "$BASE/Godot_v4.7.2-stable_export_templates.tpz" -o "$WORK/templates.tpz"
echo "f298490b8d44d934be425a5a65a51bf15f422428b229a06a6e11d9ffea248011  $WORK/templates.tpz" | sha256sum -c -
for variant in release debug; do
 unzip -p "$WORK/templates.tpz" "templates/web_nothreads_${variant}.zip" > "$TEMPLATES/web_nothreads_${variant}.zip"
 unzip -tq "$TEMPLATES/web_nothreads_${variant}.zip"
done
# Export from a clean tracked snapshot, excluding local editor plugins and caches.
git -C "$GAME" archive HEAD:game | tar -x -C "$WORK/game"
GAME="$WORK/game"
mkdir -p "$GAME/build/web"
sed -i "s|custom_template/debug=\"\"|custom_template/debug=\"$TEMPLATES/web_nothreads_debug.zip\"|;s|custom_template/release=\"\"|custom_template/release=\"$TEMPLATES/web_nothreads_release.zip\"|" "$GAME/export_presets.cfg"
"$GODOT" --headless --path "$GAME" --editor --import 2>&1 | tee "$WORK/import.log"
if grep -E '(^|[[:space:]])(SCRIPT ERROR:|ERROR:)' "$WORK/import.log"; then exit 1; fi
"$GODOT" --headless --path "$GAME" --export-release Web build/web/index.html 2>&1 | tee "$WORK/export.log"
if grep -E '(^|[[:space:]])(SCRIPT ERROR:|ERROR:)' "$WORK/export.log"; then exit 1; fi
for f in index.html index.js index.wasm index.pck; do test -s "$GAME/build/web/$f"; done
cp -a "$GAME/build/web/." "$OUT/"
echo "CARBON_WEB_EXPORT_READY"
