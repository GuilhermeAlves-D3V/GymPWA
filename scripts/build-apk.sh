#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT/android"
OUT_APK="$ROOT/dist/myhome-gym.apk"
SDK="${ANDROID_SDK_ROOT:-$HOME/.local/share/android-sdk}"
BT="$SDK/build-tools/35.0.0"
AJAR="$SDK/platforms/android-35/android.jar"
KEYSTORE="$SDK/a53-server-release.keystore"
PASS_FILE="$SDK/a53-server-release.pass"

if [ ! -f "$KEYSTORE" ] || [ ! -f "$PASS_FILE" ]; then
  echo "Erro: keystore ($KEYSTORE) ou ficheiro de password ($PASS_FILE) não encontrado." >&2
  exit 1
fi

rm -rf "$APP_DIR/build" "$APP_DIR/assets"
mkdir -p \
  "$APP_DIR/build/res_compiled" \
  "$APP_DIR/build/gen" \
  "$APP_DIR/build/obj" \
  "$APP_DIR/build/dex" \
  "$APP_DIR/assets/www" \
  "$ROOT/dist"

cp "$ROOT/index.html" "$ROOT/site.webmanifest" "$APP_DIR/assets/www/"
cp -r "$ROOT/css" "$ROOT/js" "$ROOT/data" "$ROOT/img" "$APP_DIR/assets/www/"

"$BT/aapt2" compile --dir "$APP_DIR/res" -o "$APP_DIR/build/res_compiled/resources.zip"
"$BT/aapt2" link -I "$AJAR" \
  -A "$APP_DIR/assets" \
  --manifest "$APP_DIR/AndroidManifest.xml" \
  --java "$APP_DIR/build/gen" \
  -o "$APP_DIR/build/unsigned.apk" \
  "$APP_DIR/build/res_compiled/resources.zip"

javac --release 11 -cp "$AJAR" -d "$APP_DIR/build/obj" $(find "$APP_DIR/src" "$APP_DIR/build/gen" -name "*.java")
"$BT/d8" --min-api 26 --lib "$AJAR" --output "$APP_DIR/build/dex" $(find "$APP_DIR/build/obj" -name "*.class")

cp "$APP_DIR/build/unsigned.apk" "$APP_DIR/build/unaligned.apk"
(cd "$APP_DIR/build/dex" && zip -q "$APP_DIR/build/unaligned.apk" classes.dex)
"$BT/zipalign" -p -f 4 "$APP_DIR/build/unaligned.apk" "$APP_DIR/build/aligned.apk"

KS_PASS="$(head -n 1 "$PASS_FILE")" "$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias a53server \
  --ks-pass env:KS_PASS \
  --key-pass env:KS_PASS \
  --out "$OUT_APK" \
  "$APP_DIR/build/aligned.apk"

"$BT/apksigner" verify "$OUT_APK"
echo "APK BUILT & VERIFIED: $OUT_APK ($(stat -c%s "$OUT_APK") bytes)"
