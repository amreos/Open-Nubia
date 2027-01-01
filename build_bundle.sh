#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only
# Build an unsigned Android bundle for signing on the publisher's own computer.
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}
bt="$sdk/build-tools/36.0.0"
platform="$sdk/platforms/android-36/android.jar"
: "${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to an absolute path to bundletool.jar}"
mkdir -p build
work=$(mktemp -d "$PWD/build/bundle.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work"/{classes,base/{manifest,dex,assets},res/drawable-nodpi}
python3 check.py
python3 build.py --assets "$work/base/assets"
cp logo.png "$work/res/drawable-nodpi/logo.png"
"$bt/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$bt/aapt2" link --proto-format -o "$work/linked.zip" -I "$platform" --manifest AndroidManifest.xml "$work/res.zip"
unzip -q "$work/linked.zip" -d "$work/base"
mv "$work/base/AndroidManifest.xml" "$work/base/manifest/"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 \
    -bootclasspath "$platform:$bt/core-lambda-stubs.jar" -d "$work/classes" MainActivity.java
"$bt/d8" --min-api 24 --lib "$platform" --output "$work/base/dex" "$work"/classes/com/atumss/sankh/nubian/dictionary/*.class
(cd "$work/base" && zip -q -r ../base.zip .)
java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$work/base.zip" --output="$work/app.aab"
java -jar "$BUNDLETOOL_JAR" validate --bundle="$work/app.aab"
mv "$work/app.aab" build/Sankh_0.5.0_7_unsigned.aab
