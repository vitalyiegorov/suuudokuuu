# Store artwork design

This directory holds the caption strings, the screenshot composer, and the
Play feature-artwork generator. Final store files are committed beside the
Fastlane metadata and reviewed like other product assets. Raw simulator and
emulator captures are temporary inputs under `screenshots/raw/` and are
gitignored.

## Current screenshot sets

The iOS manifests in `compose-screenshots.sh` produce the same story in both
appearance variants. Each of the 11 Apple locales has 10 iPhone screenshots at
1320×2868 and 6 landscape iPad screenshots at 2752×2064. Output is staged and
replaces a committed set only after every scene for that variant succeeds.
The `all` command also composes the Play sets: 8 phone screenshots at
1080×1920 for each of 13 Google Play locales. The `tablet` command composes 6
screenshots at 1080×1920 into each Play locale's 7" and 10" tablet sets. The
`duo` command composes the iPhone Duo sets described in `../README.md`.

The iPhone order is:

1. `01-hero-board` — an open hint that explains an X-Wing on a Hard board.
2. `16-import` — a camera viewfinder next to the app's review sheet for the same paper puzzle.
3. `14-challenge-live` — a race against a shared run, with the player ahead.
4. `02-hell` — a Hell board with an open forcing-chain hint.
5. `05-customization` — the two-phone theme editor and Ukrainian theme list.
6. `07-replay` — move-by-move replay.
7. `10-stats` — the rating chart and technique statistics.
8. `15-infinity` — the replay of a finished Infinity game with its SE rating.
9. `06-rival` — accepting a challenge, with the rival's result to beat.
10. `17-board` — a board with all four color marks, in the opposite appearance.

The iPad set contains `01-hero-board`, `14-challenge-live`, `02-hell`,
`04-editor`, `15-infinity` and `09-home`. It omits the two-phone combos and
uses the solo editor. The Play phone set, capped at eight, drops
`06-rival` and `15-infinity` and uses the solo editor in the
customization slot. The Play tablet set holds `01-hero-board`, `16-import`,
`14-challenge-live`, the editor, replay and stats. The exact manifests,
filenames, appearance choices, and layouts are authoritative in
`compose-screenshots.sh`.

The two iOS variants mirror each other scene for scene. Only the closing
iPhone shot switches appearance, so selecting the deployed variant is a brand
choice rather than a different gallery. `deployed-variant.json` currently
selects dark for iOS; `SCREENSHOT_VARIANT=light|dark` overrides it for a
one-off upload. Google Play uses one dark-first set with a light-mode closer.

## Import viewfinder

`import-viewfinder.png` is the locale-neutral artwork for the left screen.
`render-import-viewfinder.sh` projects the grid from
`e2e/support/suuudokuuu/import-photo.jpg` onto `import-viewfinder-paper.jpg`
and draws the detection outline and shutter. The right screen is the
localized app capture from the same fixture, including its handwritten
entries. iOS uses the existing frame masks and Google Play uses two frameless
screens. The scanner sits higher so the review sheet can overlap it while
leaving the paper grid and shutter visible. The iPhone Duo canvas uses a
smaller vertical offset. For the Play tablet set the script cuts a strip of
blank paper out of the viewfinder, so it gets a tablet's shape. Both tablet sets use
the 7" import capture, because the sheet leaves a third of a 10" screen empty.

After recapturing the import scene, pass its ID as the third argument to
replace only the import shot in each set.

```bash
bash apps/game-app/fastlane/screenshots/design/render-import-viewfinder.sh
bash apps/game-app/fastlane/screenshots/design/compose-screenshots.sh en-US all 16-import
bash apps/game-app/fastlane/screenshots/design/compose-screenshots.sh en-US duo 16-import
```

## Visual system

- Near-flat screenshot canvases: light `#F7F7F7` to `#F1F1F1`, dark `#141414`
  to `#0E0E0E`. These screenshot backgrounds use a restrained gradient.
- Two-tier centered screenshot captions use Inter Black headline and smaller
  descriptor, sized to fit within 90% of the canvas width. All headlines
  of a set share one size and line height, set by the longest one, and so do its
  descriptors, so nothing jumps while a player swipes. Text is near-black
  on light and near-white on dark, with no accent bar.
- App Store screenshots use frameit device-frame PNGs and retain the capture's
  dimensions for the intended device slot. Google Play screenshots show the
  capture without a device frame, with rounded corners and a thin edge, and
  reserve at most 20% of the canvas height for captions, including the outer
  margin.
- The device fills the room the caption leaves, up to 92% of the canvas width.
- iPadOS draws a resize handle in the corner of a capture. The composer paints
  over it.
- iOS devices have a soft shadow. Alternating text-top/device-bottom layouts
  provide scroll rhythm.
- The customization image pairs the colorful editor with the Ukrainian theme
  list. The hero shows a hint that teaches, because that is what the app does
  better than others; there is no win/confetti image.

Captions live in `design/<locale>/title.strings` and
`design/<locale>/subtitle.strings`, keyed by scene. The composer uses the
package-local font at
`apps/game-app/node_modules/@expo-google-fonts/inter/900Black/Inter_900Black.ttf`.
`Framefile.json` and `background.png` remain historical frameit references;
the current screenshot output is made by `compose-screenshots.sh`.

## Play feature artwork

The Play feature graphic is a 1024×500 dark `#101010` composition that carries
the App Store statistics promise: “Know your real level.” and “Rated solves.
Tracked techniques.” The headline uses two lines beside actual framed
gameplay and statistics phones. The statistics phone sits in front so its
technique arsenal and progress remain visible.

Sources are `variants/dark/ios/<locale>/01_iphone_hero-board.png` and
`08_iphone_stats.png`, both 1320×2868. The phone's size and place depend on
the localized caption, so the script removes the background with a connected
corner flood fill and takes the tallest part that remains, which is the framed
phone. Gameplay is resized to 365px high at `+594+82`, and statistics to 400px
high at `+750+50`. Review the complete bezels and absence of source captions
whenever the screenshots are reframed.

Eleven locales use their matching App Store UI captures. Bengali and Urdu
use the English phone captures because Apple has no matching screenshot
locales; their banner headlines and descriptor remain fully localized.

Localized copy is kept in `design/<locale>/feature.strings`; all 13 Play
locales have exactly `headline-first`, `headline-second`, and `values` keys,
reusing the existing localized `10-stats` title and subtitle verbatim.
The brand wordmark and Latin/Cyrillic headlines use bundled Inter Black 900;
the values line uses bundled Inter Regular 400. Arabic, Nastaliq Urdu,
Devanagari, Bengali, and Simplified Chinese use the corresponding Noto fonts.
Sudoku numerals and interface details are preserved in the screenshot crops.
librsvg/Pango shapes the text through an isolated fontconfig configuration.
Regeneration requires ImageMagick 7 (`magick`), librsvg (`rsvg-convert`),
fontconfig (`fc-match`), the bundled Inter fonts, and available system Noto
fonts for those scripts. The renderer checks the script fonts before rendering.

`compose-play-artwork.sh` generates the feature graphic and 512×512 RGBA icon
for each locale. The icon is resized from the existing app icon and retains
its blue-and-yellow Ukraine flag. Rendering is manual; review the generated
images before committing or uploading them.

## Regeneration

From the repository root, after installing dependencies and downloading the
frameit assets once:

```bash
fastlane frameit download_frames
bash apps/game-app/fastlane/screenshots/design/compose-screenshots.sh en-US all
```

The first command caches frame images under `~/.fastlane/frameit/latest`.
`compose-screenshots.sh <locale> [light|dark|android|all]` defaults to `all`.
Use `android` to compose only that locale's Play set when iOS raw captures are
unavailable. Its `all` mode composes both iOS variants and Android. Capture
instructions, seed setup, device configuration, and visual verification live
in `tests/app-tests/docs/store-screenshot-capture.md`.

The Play feature artwork and icon are generated together by:

```bash
bash apps/game-app/fastlane/screenshots/design/compose-play-artwork.sh
```

It writes a 1024×500 RGB feature graphic and a 512×512 RGBA app icon under
each of the 13 `metadata/android/<locale>/images/` directories. Review the
output before committing it. Store-art generation is manual; CI uploads only
committed assets when the screenshot checkbox is selected.

## Store requirements and scope

- App Store screenshots: up to 10 per device size and localization. The
  committed iPhone set is 1320×2868; iPad is 2752×2064 landscape. Apple
  requires an iPhone Dynamic Island medium-display screenshot and, for an
  iPad app, a 13-inch iPad screenshot. When the UI is consistent, App Store
  Connect scales screenshots from the highest required resolution down. The
  committed sizes are accepted 6.9-inch iPhone and 13-inch iPad resolutions.
- Google Play phone screenshots: 1080×1920. Feature graphic: 1024×500. The
  composer writes the feature graphic and icon under each Play locale. Play
  7" and 10" tablet screenshots: 1080×1920.
- App previews are optional store media and are not currently recorded or
  committed. Create them as a separate capture and review task if desired.

Primary references: [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications),
[Apple app preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications),
and [Google Play preview asset specifications](https://support.google.com/googleplay/android-developer/answer/9866151).
