# Tishe · Developer notes

## Run on the web

From the repository root run `python3 -m http.server 8080 --directory web` and open http://localhost:8080 in a modern browser. No npm install or build step. Use the hosted site in Safari on iPad. Desktop widths show a phone-sized preview.

## Android preview

The Android app loads the same local assets through a WebView. No Internet permission, accounts, remote fonts or external audio files. Use Android 8+ with an up-to-date Android System WebView. This is a debug build for evaluation. Reliable playback with the screen locked or the app in the background is not implemented.

On Linux with a JDK (17 or 21), zip and Android SDK Platform 36 plus Build Tools 36.1.0, set ANDROID_HOME and run:

```sh
bash build.sh
```

The script verifies the signature of `build/Tishe-debug.apk`. Alternatively set ECJ to the absolute path of Eclipse compiler 3.38.0 to use that compiler. Keep the generated test key private. Builds signed with different keys cannot update each other in place. Uninstalling clears local entries.

## Project notes

- `web/` contains the English UI, SVG artwork, four wallpapers, audio engine and local fonts.
- `android/` contains the native host, manifest and launcher icon.
- Journal entries, preferences and favorites stay in local storage, separately per browser origin and Android installation. Clearing storage erases them.
- Manrope and Raleway ship with their respective OFL notices in `web/`. No additional reuse license is granted here.
