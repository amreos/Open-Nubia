#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only
# Build a test APK only. The generated development key is not a release key.
set -euo pipefail
cd "$(dirname "$0")"
root=$PWD
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
bt="$sdk/build-tools/${BUILD_TOOLS_VERSION:-36.0.0}"
platform="$sdk/platforms/android-36/android.jar"
if [[ ! -f "$platform" || ! -x "$bt/aapt2" ]]; then
  echo 'Install Android SDK platform 36 and build-tools 36.0.0 and set ANDROID_HOME.' >&2
  exit 1
fi
mkdir -p "$root/build"
work=$(mktemp -d "$root/build/android.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work"/{classes,dex,assets,res/drawable-nodpi}
audio_args=()
flavor=Test
if [[ -n "${SANKH_AUDIO_DIR:-}" ]]; then
  audio_args=(--audio "$SANKH_AUDIO_DIR")
  flavor=Offline
fi
python3 build.py --assets "$work/assets" "${audio_args[@]}"
cp logo.png "$work/res/drawable-nodpi/logo.png"
"$bt/aapt2" compile --dir "$work/res" -o "$work/resources.zip"
cp AndroidManifest.xml "$work/AndroidManifest.xml"
variant=()
if [[ "${SANKH_PREVIEW:-0}" == 1 ]]; then
  sed -i 's/android:label="Sankh"/android:label="Sankh Preview"/' "$work/AndroidManifest.xml"
  variant=(--rename-manifest-package com.atumss.sankh.nubian.dictionary.preview)
fi
"$bt/aapt2" link "${variant[@]}" -o "$work/base.apk" -I "$platform" --manifest "$work/AndroidManifest.xml" \
  -A "$work/assets" "$work/resources.zip"
if command -v javac >/dev/null 2>&1; then
  compiler=(javac)
else
  compiler=(java -m jdk.compiler/com.sun.tools.javac.Main)
fi
"${compiler[@]}" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform:$bt/core-lambda-stubs.jar" \
  -d "$work/classes" MainActivity.java
mapfile -d '' -t classes < <(find "$work/classes" -name '*.class' -print0)
"$bt/d8" --min-api 24 --lib "$platform" --output "$work/dex" "${classes[@]}"
zip -qj "$work/base.apk" "$work/dex/classes.dex"
"$bt/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
keydir="${SANKH_DEBUG_HOME:-$HOME/.local/share/Sankh/debug}"
key="$keydir/debug.keystore"
if [[ ! -f "$key" ]]; then
  (umask 077; mkdir -p "$keydir"; keytool -genkeypair -keystore "$key" \
    -storepass android -keypass android -alias androiddebugkey -keyalg RSA \
    -keysize 2048 -validity 10000 -dname "CN=Sankh Debug")
fi
out="$root/build/Sankh_0.5.0_$flavor.apk"
"$bt/apksigner" sign --ks "$key" --ks-key-alias androiddebugkey --ks-pass pass:android \
  --key-pass pass:android --out "$out" "$work/aligned.apk"
"$bt/apksigner" verify --verbose "$out"
"$bt/zipalign" -c 4 "$out"
echo "$out"
