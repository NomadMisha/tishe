#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bt="${ANDROID_HOME:?Set ANDROID_HOME}/build-tools/36.1.0"
lib="$ANDROID_HOME/platforms/android-36/android.jar"
mkdir -p build
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/classes"
"$bt/aapt2" compile --dir android/res -o "$tmp/res.zip"
"$bt/aapt2" link -I "$lib" --manifest android/AndroidManifest.xml -A web -o "$tmp/base.apk" "$tmp/res.zip"
if [[ -n "${ECJ:-}" ]];then
 java -jar "$ECJ" -1.8 -proc:none -classpath "$lib" -d "$tmp/classes" android/MainActivity.java
else
 javac --release 8 -classpath "$lib" -d "$tmp/classes" android/MainActivity.java
fi
"$bt/d8" --min-api 26 --lib "$lib" --output "$tmp" "$tmp"/classes/app/tishe/meditation/*.class
(cd "$tmp" && zip -q base.apk classes.dex)
"$bt/zipalign" -f -P 16 4 "$tmp/base.apk" "$tmp/aligned.apk"
if [[ ! -f build/debug.p12 ]];then
 keytool -genkeypair -keystore build/debug.p12 -alias debug -keyalg RSA -keysize 2048 -validity 3650 -storepass android -dname "CN=Android Debug"
fi
"$bt/apksigner" sign --ks build/debug.p12 --ks-pass pass:android --out build/Tishe-debug.apk "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose build/Tishe-debug.apk
