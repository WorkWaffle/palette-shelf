# Palette Shelf

A personal colour-palette manager for Linux and Android. Collect, analyse and generate palettes, then export them for pixel art, slides, code or Satisfactory.

**[Website](https://workwaffle.github.io/palette-shelf/)** · **[Download 2.1.0](https://github.com/WorkWaffle/palette-shelf/releases/tag/v2.1.0)** · **[Android APK](https://github.com/WorkWaffle/palette-shelf/releases/download/android-latest/Palette-Shelf-android.apk)** · **[Try it in your browser](https://workwaffle.github.io/palette-shelf/app/)**

![Palette Shelf showing a palette as swatches grouped into sub-palettes](docs/img/hero.webp)

## Features

- **Collect and organise:** palettes with sub-palettes. Edit colours with OKLCH sliders, drag swatches between groups, sort, duplicate, and undo with Ctrl+Z.
- **Analyse:**
  - Contrast grid, and colour-blind and projector checks.
  - Dither test, hue/lightness and chroma maps in the style of Lospec and DawnBringer, and near-duplicate detection.
- **New palette:** one button and four steps: purpose, style, tweaks and result. The purpose is a school subject, a general palette, Satisfactory swatches or a blank palette. The palette stays at the top and previews every option before you pick it. *Skip to result* gives a palette at once, and an unfinished palette is kept until you come back.
  - Rules: number of colour families, colour-blind and projector safety, and readability.
  - *Find the feel* shows sets that are close to the current one. *Fine-tune* has the colour wheel, hue relations, strength, greys and the colours you want to keep.
- **Generate:**
  - A seeded random generator with a harmony wheel. Styles include '90s computing, Gruvbox, '60s, '70s, '80s neon, Vaporwave, Cyberpunk, Pastel, Earthy, Autumn, Ocean and Mono screen, plus 16 Mood, Era, Nature and Cultural styles ported from delphi.tools. Your own palettes and collection palettes can be used as styles too.
  - Keep any colour, and Shuffle changes only the others.
  - It can also fill in between colours, extend ramps, restyle a palette, and make an 11-step Tailwind shade scale (50–950) from any colour.
- **Palette collection:** 284 premade palettes from delphi.tools in 10 categories, with search. Copy one to your shelf, or use it as a style.
- **Import:** GIMP `.gpl`, Paint.NET `.txt`, `.hex`, Adobe `.ase` and PNG palette strips. An image or screenshot gives its 16 main colours. You can drop or paste files.
- **Export:** GIMP/Paint.NET/HEX files, a PNG strip for Aseprite and game engines (1, 8 or 32 px), a labelled PNG swatch sheet for slides, CSS variables, JSON, or a names-and-hex text list.
- **Unit themes:** a palette type for classroom slide kits. It holds 16 fixed colour roles (`--ink`, `--leaf`, `--rust`, `--white` and the rest) and checks each one: text roles 4.5:1 on the background (7:1 for a projector), lines 3:1, a dark frame, white text on the main accent for booklets, and colour-blind and projector checks on the pairs that carry meaning. The *School subject* purpose in New palette makes one: pick a subject and a style, and it builds the 16 roles automatically, from the first hue family (main accents), the family that stays most apart from it for colour-blind viewers (contrast accents), the other families (fills) and the neutrals (text and lines). In the Theme tab, *New theme from this one* turns the hues and keeps each role's lightness, so every unit gets the same structure. *Export theme* saves the role block, ready to paste into a unit style file, with the booklet accent line. Import a unit style file (`.css`) to start from it.
- **Satisfactory:** builds Universal Swatch Slots sets (primary and secondary pairs) and exports the mod's `.json`.
- **Side bar and theme:** the side bar folds to icons (B). The Theme button sets light, dark or system mode and one of five colour sets for the app.
- **Backups:** saves and restores a backup file, with Add or Replace.

## Download

| File | For |
|---|---|
| `palette-shelf_2.1.0_amd64.deb` | Ubuntu, Mint, Debian. Small (1.6 MB); uses the system WebKitGTK. |
| `palette-shelf-2.1.0-1.x86_64.rpm` | Fedora, openSUSE. |
| `Palette-Shelf-2.1.0-tauri-x86_64.AppImage` | Any distro, no install (80 MB). |
| `Palette-Shelf-2.1.0-electron-x86_64.AppImage` | Any distro (120 MB). The only build with the screen eyedropper. |
| [`Palette-Shelf-android.apk`](https://github.com/WorkWaffle/palette-shelf/releases/download/android-latest/Palette-Shelf-android.apk) | Android 11 or newer (0.2 MB). From the [android-latest](https://github.com/WorkWaffle/palette-shelf/releases/tag/android-latest) pre-release, rebuilt on every change to `master`. |
| `palette-shelf-2.1.0-standalone.html` | Any OS with a browser, including Windows and macOS. Works offline. |

The [release page](https://github.com/WorkWaffle/palette-shelf/releases/tag/v2.1.0) lists `SHA256SUMS.txt` for checking downloads.

```bash
sudo apt install ./palette-shelf_2.1.0_amd64.deb
```

**Android:** download the APK on your phone and open it. Android asks once to allow "Install unknown apps" for your browser or Files app. Later APKs install over it and keep your palettes. Exports and backups use the system Save dialog; imports use the system file picker. The screen eyedropper is not available on Android.

![Palette Shelf on Android: swatches, the random generator and the Analysis tab](docs/img/android.webp)

Saved palettes live in each build's own storage (browser local storage). To move them between builds, use **Back up or restore → Save backup file**, then **Open backup file** in the other one.

## Build from source

The whole app is one file, `palette-shelf.html`, with no framework and no build step. `build.py` wraps it for each target:

```bash
python3 build.py   # writes app/index.html, dist/palette-shelf-windows.html, tauri/www/index.html, docs/app/index.html
```

`build.py` reads the Space Mono font files from `app/node_modules`, so run `npm install` in `app/` first (step 1 of the Electron build below).

**Electron AppImage** (needs Node ≥ 22.12):

```bash
cd app && npm install && npm run dist
```

**Tauri `.deb`, `.rpm`, AppImage** (needs Rust and the WebKitGTK development packages):

```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

```bash
cargo install tauri-cli --version "^2" --locked
```

```bash
cd tauri/src-tauri && cargo tauri build
```

**Android APK:** built by GitHub Actions (`.github/workflows/android.yml`), because it needs the Android SDK. Each push to `master` builds, lints, tests the app on an emulator and replaces the `android-latest` pre-release; a `v*` tag adds the APK to that release. With the Android SDK and JDK 17 installed you can also build it locally:

```bash
python3 build.py && cd android && ./gradlew assembleDebug
```

[android/README.md](android/README.md) explains the app's structure, the `window.PaletteShelfAndroid` bridge, signing, and how to add native features.

## Tests

| Script | What it checks |
|---|---|
| `tests/baseline.js` | Snapshot of about 600 generator, export, parse and colour-maths results. The same seed must give the same output. |
| `tests/newpalette.js` | Clicks through the New palette workflow and the side bar at desktop and phone width: every step, preview, save, undo, layout and motion. |
| `tests/unittheme.js` | Unit themes: the starter passes every check, generated themes keep their contrast, every generator style makes a passing unit theme, the export reads back, and saved data keeps or drops the `unit` field correctly. |
| `tests/variety.js` | How varied each generator style is across shuffles. |
| `tests/uishots.js`, `actions.js`, `audit.js`, `motion.js`, `perf.js`, `testuss.js` | Screenshots, scripted click-through, layout across widths, animation and timing (Electron). |
| `tests/webkit_smoke.py`, `tests/tauri_selftest.js` | The app inside WebKitGTK and inside the Tauri build. |
| `tests/android_selftest.js`, `android/ci/smoke.sh` | The app inside the Android build, on an emulator in CI. |

See [CLAUDE.md](CLAUDE.md) for the code map, project rules and exact test commands. [REVIEW.md](REVIEW.md) and [NATIVE.md](NATIVE.md) cover the 2.0 design review and the move to Tauri. [android/README.md](android/README.md) covers the Android app.

## License

[MIT](LICENSE). The harmony wheel, the ported styles and the palette collection come from [delphitools](https://github.com/1612elphi/delphitools) (0BSD).
