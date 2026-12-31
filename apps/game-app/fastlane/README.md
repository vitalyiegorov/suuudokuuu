# Fastlane store metadata

This directory holds the App Store and Google Play listing metadata pushed by
fastlane, plus the automation that keeps the English release notes current on
every release.

Images and videos here are Git LFS objects: install git-lfs and run
`git lfs pull` before working with them.

## Layout

```text
fastlane/
├── Appfile              # app_identifier, package_name, team_id, credentials
├── Fastfile             # store_preflight, metadata, and screenshot lanes
└── metadata/
    ├── ios/
    │   ├── primary_category.txt
    │   ├── primary_first_sub_category.txt
    │   ├── primary_second_sub_category.txt
    │   └── <locale>/
    │       ├── name.txt
    │       ├── subtitle.txt
    │       ├── promotional_text.txt
    │       ├── description.txt
    │       ├── keywords.txt
    │       ├── release_notes.txt
    │       └── support_url.txt
    └── android/<locale>/
        ├── title.txt
        ├── short_description.txt
        ├── full_description.txt
        └── changelogs/default.txt
```

Locale copy (name, subtitle, description, keywords, promotional text, and
translated release notes / changelogs) is owned and maintained separately from
this automation. Only the generated `en-US` release notes and changelog files
are written by the script below.

## Locale mapping

| App locale | iOS metadata folder    | Android metadata folder |
| ---------- | ---------------------- | ----------------------- |
| `ar`       | `ar-SA`                | `ar`                    |
| `bn`       | not supported by Apple | `bn-BD`                 |
| `de`       | `de-DE`                | `de-DE`                 |
| `en`       | `en-US`                | `en-US`                 |
| `es`       | `es-ES`                | `es-ES`                 |
| `fr`       | `fr-FR`                | `fr-FR`                 |
| `hi`       | `hi`                   | `hi-IN`                 |
| `id`       | `id`                   | `id`                    |
| `pt`       | `pt-BR`                | `pt-BR`                 |
| `sv`       | `sv`                   | `sv-SE`                 |
| `uk`       | `uk`                   | `uk`                    |
| `ur`       | not supported by Apple | `ur`                    |
| `zh`       | `zh-Hans`              | `zh-CN`                 |

## Character limits

| Field                        | App Store | Play Store |
| ---------------------------- | --------- | ---------- |
| Name / title                 | 30        | 30         |
| Subtitle / short description | 30 / n/a  | n/a / 80   |
| Promotional text             | 170       | n/a        |
| Description                  | 4000      | 4000       |
| Keywords                     | 100       | n/a        |
| Release notes / changelog    | 4000      | 500        |

## Release notes workflow (local-first)

Release notes are generated **locally, never in CI**, and the committed files
are the source of truth. The flow:

1. When a PR finishes a user-facing task, run
   `bun run --cwd apps/game-app store:notes` locally (or hand-edit the
   `release_notes.txt`/`default.txt` files) and commit the result with the PR.
   Notes accumulate PR by PR until the next store publish.
2. The script writes `metadata/release-notes-state.json` recording the base
   tag and the commit it generated from. This is how the publish workflow
   knows what the committed notes cover.
3. The "Build and Publish to Stores" workflow runs
   `generate-store-release-notes.ts --check` before pushing metadata: it
   compares the state file against `HEAD` and emits a workflow warning when
   user-facing commits landed after the last generation, listing them.
   It never blocks the publish.

`apps/game-app/scripts/generate-store-release-notes.ts` always starts the
same way:

1. Picks the commit range: everything since the latest tag when `HEAD` has
   moved past it (the normal pending-release case), or the latest release's
   range when `HEAD` is exactly on the tag.
2. Keeps only user-facing commits: types `feat`, `fix`, `perf`, `i18n` with no
   scope, or with scope `game-app`, `theme` or `ui`.
3. Dedupes and sentence-cases the remaining subjects into a cleaned commit
   list.

From there it picks one of two paths.

### LLM path (default when `ANTHROPIC_API_KEY` is set)

When `ANTHROPIC_API_KEY` is available in your local shell, the script sends the
cleaned commit list and the release version to Claude (`claude-opus-5` by
default, overridable via `STORE_NOTES_MODEL`) in a single structured-output
request and asks it to write release notes in suuudokuuu's house style —
confident, playful, benefit-led — for **all 13 app locales** (`ar`, `bn`,
`de`, `en`, `es`, `fr`, `hi`, `id`, `pt`, `sv`, `uk`, `ur`, `zh`), each with
an App Store variant and a Google Play variant. It:

1. Requests the completion via the streaming Messages API with a JSON schema
   response so there is no fragile text parsing.
2. Validates every locale's length in code (App Store ≤ 3900 codepoints,
   Google Play ≤ 490 codepoints). If any locale is too long, it makes one
   retry request asking Claude to shorten only the violating fields.
3. If a locale is still too long after the retry, hard-truncates it at a
   line boundary, the same way the fallback path does.
4. Writes `metadata/ios/<locale>/release_notes.txt` for the 11 locales Apple
   supports (all but `bn` and `ur`) and
   `metadata/android/<locale>/changelogs/default.txt` for all 13 locales, and
   prints a summary of every file written.

If `ANTHROPIC_API_KEY` is absent, or the API call throws for any reason
(refusal, network error, invalid response), the script logs a warning and
falls back to the plain English path below.

### Fallback path (English only)

1. Renders a plain "What's new" bullet list from the cleaned commit list,
   deduped and sentence-cased (or a generic "Stability and quality
   improvements" line when there are no user-facing commits).
2. Writes it to `metadata/ios/en-US/release_notes.txt` (trimmed to 4000
   characters) and `metadata/android/en-US/changelogs/default.txt` (trimmed to
   500 characters at a line boundary).
3. Never touches non-`en-US` locale files, and prints a warning listing
   locale files that are now older than the refreshed `en-US` copy so
   translators know what to revisit.

Run it locally with:

```bash
bun run --cwd apps/game-app store:notes
```

Check freshness (the same check the publish workflow runs):

```bash
bun apps/game-app/scripts/generate-store-release-notes.ts --check
```

Generate and commit the notes before the release PR is merged: store builds run
from the release tag, so notes committed later are not in the build.

No CI secret is needed for release notes — `ANTHROPIC_API_KEY` only has to
exist in the developer's local environment for the localized LLM path.

## Pushing metadata to the stores

`.github/workflows/native-publish.yml` runs the fastlane lanes right after
each store submission, on the same self-hosted macOS runner used to build and
submit the app:

- iOS: after "Submit iOS app", `fastlane ios ios_metadata` runs `deliver`
  with `skip_binary_upload`/`skip_screenshots` so it only pushes text
  metadata, authenticated with the same App Store Connect API key used by
  `eas submit`.
- Android: after "Submit Android app", `fastlane android android_metadata`
  runs `supply` with the upload flags skipped, authenticated with the same
  Google Play service account JSON used by `eas submit`. `supply` normally
  takes version codes from the binary it uploads, and this lane uploads
  none, so it reads the version code of the release `eas submit` just
  created with `google_play_track_version_codes`; without it `supply` aborts
  with "Cannot find changelog because no version code given". The track is
  read from `submit.production.android.track` in `apps/game-app/eas.json`
  (currently `internal`) rather than `supply`'s `production` default, so the
  changelog attaches to the release that was actually submitted and travels
  with it when the release is promoted.

Lanes are addressed as `fastlane <platform> <lane>`. Bare `fastlane
android_metadata` resolves against `default_platform(:ios)` and fails with
"Could not find lane 'ios android_metadata'".

Both jobs run `fastlane store_preflight` before the build, so a broken
metadata path or an unreadable version fails in seconds instead of after a
two-hour build and store submission. Run it locally after touching the
Fastfile or moving metadata around; it needs no credentials:

```bash
fastlane store_preflight
```

Both metadata lanes can also be run locally from `apps/game-app` once the
relevant credentials are exported:

```bash
EXPO_ASC_KEY_ID=... EXPO_ASC_ISSUER_ID=... EXPO_ASC_API_KEY_PATH=... fastlane ios ios_metadata
GOOGLE_SERVICE_ACCOUNT_KEY_PATH=... fastlane android android_metadata
```

`deliver` needs an editable App Store version to write into, and uploading a
build does not create one, so both iOS lanes pass `app_version` read from
`apps/game-app/package.json` (the same source `app.config.js` uses).

If another iOS version is `WAITING_FOR_REVIEW`, `IN_REVIEW` or
`PENDING_DEVELOPER_RELEASE`, each lane warns and skips its upload. The
TestFlight build stays uploaded. After that version is released, check out
the new build’s commit and run `fastlane ios ios_metadata` from `apps/game-app`
with the credentials above, then `fastlane ios ios_screenshots` if requested.
No rebuild is needed.

fastlane runs lane bodies from `apps/game-app/fastlane` but actions from
`apps/game-app`, so any path a lane resolves in plain Ruby must be anchored on
the `FASTLANE_DIR`/`APP_DIR` constants rather than written relative to the
working directory.

## Store requirements

Every item here has failed a real publish at least once.

**Version.** `apps/game-app/package.json` is the single source: `app.config.js`
stamps the binary from it and both iOS lanes pass it to `deliver` as
`app_version`. Apple requires each new App Store version string to be greater
than the last released one. The repo drifted behind the store once (store live
on 2.0.0, repo building 1.74.x), so every push created a version that could
never be submitted. Check the live version before publishing:

```bash
curl -s "https://itunes.apple.com/lookup?id=6449440933" | grep -o '"version":"[^"]*"'
```

If the store is ahead, force a higher version as the `## Releases` section of
the root `AGENTS.md` describes, and release it first. A wrong version cannot be cleaned up afterwards: App Store Connect
refuses to delete any version once a build exists for the platform, so the only
correction is to fix `package.json` and re-run the lane, which makes
`ensure_version!` rename the draft in place.

**Per-version and per-locale fields.** App Store precheck wants the current year
in the copyright, so `ios_metadata` writes it at upload time and there is no
`copyright.txt`. `support_url.txt` is a localised field, so it must exist for
every configured App Store locale - setting only `en-US` leaves the rest empty
and precheck flags each one.

**Screenshots.** `deliver` assigns App Store slots by image resolution, so a set
captured at the wrong size lands in its own slot and leaves the current store
images in place, making the listing look unchanged. The primary iPhone slot is
6.9" at 1320x2868; iPad 13" is 2064x2752 portrait and 2752x2064 landscape.
`store_preflight` validates both iOS variants across every metadata locale,
checks RGB PNG dimensions, and requires the iPhone 6.9" and iPad 13" slots in
each locale. It validates every Play locale's phone screenshot count and
dimensions, the 1024×500 RGB feature graphic, and the 512×512 RGBA icon and
1 MiB size limit.

**precheck never fails the lane.** It runs at the end of `ios_metadata` and only
warns, so its output is the one place these problems surface before a reviewer
rejects the build.

**Visibility.** Metadata pushes land on the editable version page in App Store
Connect, not the live listing, which stays unchanged until that version is
submitted and approved. Screenshots upload only when `push_screenshots` is
ticked at workflow dispatch.

**Categories and age rating (verified 2026-10-11).** App Store Connect currently
shows Games as the primary category, with Board and Casual as its two
subcategories; the secondary category is unset. Keep that live selection in
the root metadata files using Apple's canonical identifiers `GAMES`,
`GAMES_BOARD`, and `GAMES_CASUAL`, respectively.
Board fits Sudoku's traditional grid, and Casual fits its self-paced puzzle
play. fastlane 2.240.1 reads `primary_category.txt`,
`primary_first_sub_category.txt`, and `primary_second_sub_category.txt` in
[upload_metadata.rb](https://github.com/fastlane/fastlane/blob/2.240.1/deliver/lib/deliver/upload_metadata.rb);
Spaceship passes the canonical identifiers through unchanged in
[app_category.rb](https://github.com/fastlane/fastlane/blob/2.240.1/spaceship/lib/spaceship/connect_api/models/app_category.rb).
There is no `secondary_category.txt` because the live secondary category is
unset. App Store Tags are generated automatically and reviewed in App Store
Connect. Casual, Puzzle, and Sudoku remain accurate and are retained; tags can
be deselected there and have no repository metadata.

The age-rating questionnaire was reviewed in App Store Connect on the same
date. All feature answers are No and in-app content is None. The calculated
rating is 4+, the age-rating override is Not Applicable, and the URL field is
empty. Storefront ratings are 4+ in 172 regions, with the displayed regional
exceptions Brazil: General Audiences, Korea: ALL, and Vietnam: 00+; devices
running operating systems earlier than version 26 show global 4+ with regional
exceptions. The competition answer remains None: Rival uses the same Sudoku
game and records a timeline, which is not an organized contest. This records
the current product interpretation. Apple's rating criteria are documented in
the [age-rating reference](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/).

fastlane 2.240.1 can load age-rating settings from a JSON file passed through
`app_rating_config_path`; it does not define a set of age-rating `.txt`
metadata files. No age-rating JSON is committed here, so these verified
questionnaire settings remain managed in App Store Connect.

## Screenshot pipeline (committed to the repo)

Store media is regenerated on demand, because it changes rarely. The final
framed assets are committed to the repo and only uploaded when explicitly
requested.

1. Capture raw screens (only when the UI meaningfully changed) with the `e2e`
   media capture, from Linux against the simlock farm: an iPhone 17 Pro Max
   for the 6.9" 1320×2868 store slot and a Pixel 6 for the Play phone set.

   ```bash
   cd e2e
   SIMLOCK_URL=https://simlock.vitaliiyehorov.dev SIMLOCK_TOKEN=<token> E2E_APP_PATH=<path>/Base.app \
       SCREENSHOT_DEVICE='iPhone 17 Pro Max' SCREENSHOT_LOCALES=en SCREENSHOT_APPEARANCES=light,dark \
       npx e2e run --config media.config.ts --target ios
   cd .. && rsync -a e2e/.e2e/media/raw/ apps/game-app/fastlane/screenshots/raw/
   ```

   Raw captures land under `e2e/.e2e/media/raw/` at the layout the composer
   reads from `fastlane/screenshots/raw/` (gitignored). See
   `tests/app-tests/docs/store-screenshot-capture.md` for the setup, the
   Android command, the scene selection, and the verification checklist.

2. Compose the screenshots and Play artwork from the repository root:

   ```bash
   bash apps/game-app/fastlane/screenshots/design/compose-screenshots.sh en-US all
   bash apps/game-app/fastlane/screenshots/design/compose-play-artwork.sh
   ```

   The screenshot composer requires ImageMagick 7, Inter Black at
   `apps/game-app/node_modules/@expo-google-fonts/inter/900Black/`,
   and frameit device frames (download once with
   `fastlane frameit download_frames`). It composes both iOS variants and the
   Play phone set; pass `android` as the second argument to compose only the
   Play phone set. The artwork composer recreates previous feature graphics
   and the app icon for all Play locales. Preserve the approved #472 feature
   graphics when refreshing icons; the composer overwrites them.

3. Commit the final assets:
   - iOS: `fastlane/screenshots/variants/<variant>/ios/<ios-locale>/*.png`,
     9 iPhone images (1320×2868) and 6 landscape iPad images (2752×2064) per
     locale, in both appearance variants (`light` and `dark`) across 11
     locales. The
     `ios_screenshots` lane reads the deployed variant from
     `fastlane/screenshots/deployed-variant.json` (currently `dark`) and
     points `deliver`'s `screenshots_path` at that variant's directory;
     `SCREENSHOT_VARIANT=light|dark` overrides it for a one-off upload.
   - Android: `fastlane/metadata/android/<locale>/images/` contains 8 phone
     screenshots at 1080×1920, `featureGraphic.png` at 1024×500, and
     `icon.png` at 512×512 for each of 13 locales. The screenshot composer
     frames Pixel 5 captures and fits them to the Play phone canvas. The
     feature graphics use localized “Know your real level.” / “Rated
     solves. Tracked techniques.” copy alongside an actual technique and
     progress statistics crop. Matching localized App Store captures serve
     eleven locales; Bengali and Urdu use their localized Play captures.
     The icon is resized from `apps/game-app/assets/icon.png`, preserving the
     app icon's Ukraine flag colors.
4. Upload happens only on request: check "Also upload the committed store
   screenshots" when dispatching the "Build and Publish to Stores" workflow,
   or run the lanes locally:

```bash
EXPO_ASC_KEY_ID=... EXPO_ASC_ISSUER_ID=... EXPO_ASC_API_KEY_PATH=... fastlane ios ios_screenshots
GOOGLE_SERVICE_ACCOUNT_KEY_PATH=... fastlane android android_screenshots
```

Current artwork targets:

- iOS: 6.9" iPhone screenshots at 1320×2868 and 13" iPad landscape screenshots
  at 2752×2064.
- Play Store: phone screenshots at 1080×1920, a 1024×500 feature graphic, and
  a 512×512 app icon.
- Tablet screenshots and recorded app preview videos are not currently part
  of the committed artwork. App previews are optional; capture and review them
  as a separate task.

Primary references: [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications),
[Apple app preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications),
and [Google Play preview asset specifications](https://support.google.com/googleplay/android-developer/answer/9866151).

### Creative artwork

The revised artwork from #470–#473 is committed as 8-bit RGB images without
alpha. The approved header remains unchanged, with its existing hero-board
layout. Search artwork uses an authentic localized capture of the Naked
Single hint and board from `https://www.suuudokuuu.com/game`, paired with the
approved localized “Sudoku that teaches you” copy. The app capture stays
unredrawn; the hint is contained within a 1280×736 area at x=1984, y=1440,
and the 1024×1024 board sits at x=2240, y=384. Search artwork covers all
twelve App Store locales. Captions use Inter and script-specific Noto fonts,
with right-to-left shaping where needed.

Play feature graphics use committed localized `08_iphone_stats.png`
screenshots as their source, showing actual technique and progress stats
instead of a generic board. For bn-BD and ur, use the committed localized
`07_phone_stats.png` Play phone screenshots. The English proof crop is
850×940 at x=235, y=498, resized to 304×336 at x=552, y=82; keep the copy
inside the central 70% of the composition. Preserve the existing
thirteen-locale Play feature graphic mapping. Arabic Play stats retain the
existing capture alignment; recapture is tracked in #447. The localized
search hint is a fresh authentic RTL capture.

The event artwork is a reusable Infinity template: a native vector off-white
∞ over a flat near-black background, with the authentic Infinity board at
24% opacity and clipped inside the symbol. The English source is
`09_iphone_infinity.png`, cropped at 920×920 from x=200, y=626. Keep the
artwork free of baked-in event names, text, logos, and heavy red accents.
“Infinity Challenge” appears only in a review mockup; no qualifying event
has been identified, and it is not a real event name or a promised release.
Use a template only after an event qualifies; supply its actual name and
localized description in store metadata, outside the image.

The existing filenames, dimensions, and upload mapping remain in place.
App Store artwork lives under `fastlane/creative-assets/`:

- `header/header-3840x1646.png`: App Store product page header.
- `search-results/search-3840x2560.png`: App Store search results.
- `events/card-3840x2160.png`: App Store event card.
- `events/detail-2160x3840.png`: App Store event details.
- `events/play-main-1920x1080.jpg`: Play promotional main image, exported
  from the card composition as a JPEG under 1 MB for Spotlight placements.
- `events/square-1080x1080.png`: Play promotional square image.

The unsuffixed header and search files are English (U.S.) masters. Files with
a locale suffix cover the other eleven App Store localizations; es-MX reuses
the approved es-ES captions and Spanish hint. Assign the matching asset to
each localization in App Store Connect; the Asset Library upload lane does
not assign locales. Play feature graphics remain in
`metadata/android/<locale>/images/featureGraphic.png` for all thirteen
locales. Copy comes from the existing `title.strings`, `subtitle.strings`,
and `feature.strings` files. Preserve the existing source and locale mapping
for each listing.

The header's existing hero-board crop is 968×968 at x=176, y=868 in
`01_iphone_hero-board.png`; other locales have different caption heights and
board positions. Preserve the header layout and its captured digits, pencil
marks, and UI proportions.

Event filenames and dimensions stay as listed above. Their Infinity artwork
uses the source and crop described above; do not apply the former central-board
coordinates. These files are reusable templates only. A qualifying in-app
event and its actual localized metadata are required before publication.

All twelve headers and twelve search assets were uploaded, assigned to their
matching locales on editable version 2.23.1, and submitted together for
standalone review on 2026-10-11. All 24 show Waiting for Review. Apple's
Preview tool was checked on iPhone, iPhone Duo, and iPad; it offers no Mac
device. These assets have not reached the public listing.

The event portrait upload returned “An error occurred during upload”; the
card upload also failed processing. Keep the kit queued until a qualifying
event exists and upload through its event editor. Play artwork still needs
authenticated Console upload and previews, including the feature graphic's
video overlay. Check the square-image requirements in the target Console
form before submitting an event.

Primary references: [Apple creative asset specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications)
and [Play promotional image requirements](https://support.google.com/googleplay/android-developer/answer/12929944).

## Silent gameplay app preview (#480)

The owner approved one global silent English preview. Copy the finished local
artifact into the ignored upload directory:

```bash
mkdir -p fastlane/app-previews/en-US
cp ~/suuudokuuu-store-media/01_IPHONE_67.mp4 fastlane/app-previews/en-US/
bundle exec fastlane ios ios_app_previews dry_run:true
```

Run these from `apps/game-app`. MP4 files are already gitignored; do not commit
or force-add them.
The lane requires an 886x1920 file of 15-30 seconds, under 500 MB. Only this
en-US file is uploaded; no per-locale variants are required.

The installed **fastlane 2.240.1** was checked with `bundle exec fastlane action
deliver` and its `Deliver::SyncAppPreviews` implementation. `app_previews_path`
reads `<locale>/` directories. The filename token **IPHONE_67** determines
`appPreviewSets.previewType=IPHONE_67`, the current largest 6.7/6.9-inch iPhone
preview slot; resolution alone does not select the preview type. This differs
from screenshots, whose largest slot is `APP_IPHONE_67`. The accepted portrait
preview resolution is 886x1920. `skip_screenshots: true` still uploads previews
when `app_previews_path` is set. `overwrite_preview_videos: false` preserves
existing previews and skips a clip with a matching checksum; keep at most three
per type. The poster frame uses `preview_frame_time_code: "00:00:05:00"`.

After #506, #527, #533 and #535 merge, use the pre-authorized release flow to
create the next App Store version. Ensure its version matches
`apps/game-app/package.json` and exceeds the released version, then run:

```bash
bundle exec fastlane ios ios_app_previews
```

Set `EXPO_ASC_KEY_ID`, `EXPO_ASC_ISSUER_ID`, and `EXPO_ASC_API_KEY_PATH` securely
as for `ios_metadata`. The lane checks the existing editable iOS version and
allows only PREPARE_FOR_SUBMISSION, DEVELOPER_REJECTED, or REJECTED. It refuses
a different version or a version waiting for/in review; it never cancels a
review, creates/renames a version, or submits for review. Upload immediately
after the release flow creates the version and **before** its review submission.

After upload, check App Store Connect > version > App
Previews and Screenshots for completed processing, one preview in the largest
iPhone slot and the five-second poster frame. Preview processing is not review
approval. The owner separately uploads the same silent video to YouTube for
Play and sets its public, non-monetized URL in the Play listing.

[Apple preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)
and [fastlane deliver options](https://docs.fastlane.tools/actions/deliver/) are
the vendor references.
