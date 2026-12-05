# Palette Shelf for Android

A native Android shell around the same `palette-shelf.html` the desktop builds use. The page does all the work; the shell adds only what a phone needs from the system.

## How it fits together

| Part | File | Job |
|---|---|---|
| Activity | `MainActivity.java` | Makes the full-screen WebView, wires the parts below, handles Back. |
| Page server | `PageClient.java` | Serves `assets/index.html` at `https://appassets.androidplatform.net/` (a secure origin, so localStorage and the Clipboard API work). Other links open in the browser. |
| Browser hooks | `PageChromeClient.java` | File picker for `<input type="file">`; page errors to logcat as `PAGE ERROR`. |
| Open files | `FilePicker.java` | System Open dialog for imports and backups. |
| Save files | `FileSaver.java` | System Save dialog for exports and backups. No storage permission. |
| System bars | `SystemBars.java` | Edge-to-edge padding (bars, cut-out, keyboard) and bar colours that follow the page theme. |
| JS bridge | `NativeBridge.java` | `window.PaletteShelfAndroid`, the page's only door to Android. |
| Self-test | `SelfTest.java` | Debug builds only: runs `tests/android_selftest.js` when started with `--ez selftest true`. |

There are no library dependencies (no AndroidX, no Kotlin), so there is nothing to keep up to date except the Android Gradle plugin and the SDK level.

## Bridge API (version 1)

| Method | Use |
|---|---|
| `apiVersion()` | `1`. Bump it when you add a method. |
| `appVersion()` | e.g. `2.1.0`. |
| `saveFile(name, mime, base64)` | Opens the Save dialog. The result arrives in `window.__androidSaved(status)`: `saved`, `cancelled` or an error. |
| `setTheme(dark)` | Called by `paintThemeBtn()`; colours the system bars. |
| `selftestReport(json)` | Debug only. |

The page feature-detects: `if(window.PaletteShelfAndroid)…`. For a method added later, check `typeof PaletteShelfAndroid.newMethod==='function'` so an older APK keeps working.

## Adding a native feature

1. Write a small class for it, like `FileSaver`. If it starts a system activity, implement `ActivityResults` with its own request code and add it to `resultHandlers` in `MainActivity`.
2. Add a `@JavascriptInterface` method to `NativeBridge` that hands the work to the main thread. Bump `API_VERSION`.
3. Use it from `palette-shelf.html` behind a feature check, so the web, Electron and Tauri builds are not affected.
4. Add a check to `tests/android_selftest.js`.

Ideas that fit this pattern: share sheet ("Share palette"), receiving shared images or `.gpl` files from other apps (an intent filter plus a call into `importFiles`), a camera colour picker, home-screen widgets.

## Build

The build needs the Android SDK, so it runs on GitHub Actions (`.github/workflows/android.yml`): build, lint, emulator smoke test, then publish.

- Push to `master` → pre-release **android-latest**, with the APK also as `Palette-Shelf-android.apk` (the website links there).
- Push to an `android/...` branch → build and emulator test only.
- Push a `v*` tag → the APK joins that version's release.

Locally, with the Android SDK and JDK 17 installed:

```bash
python3 build.py                 # writes android/app/src/main/assets/index.html
cd android && ./gradlew assembleDebug
```

The version comes from `tauri/src-tauri/tauri.conf.json` (2.1.0 → versionCode 20100), so bump it there with the other builds.

## Signing

Android only installs an update when it has the same signature as the installed app. The workflow signs with a key from four repository secrets: `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Keep a copy of the keystore outside GitHub. If it is lost, the next APK needs an uninstall first (move your palettes with a backup file).

## Data

Palettes are in the WebView's localStorage, separate from the desktop builds. Move them with **Back up or restore**. The debug build (`local.paletteshelf.debug`) installs beside the release app with its own storage. Android's own app backup includes the palettes.

## Known limits

- No screen eyedropper (WebView has no EyeDropper API); the button hides itself.
- Swatch drag uses HTML drag-and-drop. If a long-press drag does not start on your phone, use Alt+arrow on a keyboard or Select mode.
