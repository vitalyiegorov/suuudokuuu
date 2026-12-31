#!/usr/bin/env bash
#
# Compose framed App Store and frameless Google Play screenshots with ImageMagick, using
# fastlane frameit's real device frame PNGs (Apple Design Resources, via
# facebook/design) instead of a hand-drawn rounded rectangle.
#
# fastlane frameit's own `run`/`ios` commands target a fixed 1320x2868 canvas
# (the iPhone 6.9" slot) and letterbox/pad every capture into it, but our raw
# captures are native-resolution shots from an iPhone 17 Pro Max simulator
# (1320x2868, the 6.9" store slot) and an iPad Pro 13" landscape simulator
# (2752x2064). `deliver` assigns screenshots to App Store Connect device
# slots by matching the
# *exact* pixel dimensions of the uploaded file, so this script cannot run
# frameit's own pipeline unmodified. Instead it borrows frameit's downloaded
# frame assets and offset data directly: it composites each raw capture into
# the frame PNG's own transparent screen cutout (so the frame's real bezel,
# not a synthetic radius, decides what covers the screenshot's corners), then
# scales that framed unit down onto a same-resolution variant-palette canvas
# with a two-tier headline/descriptor caption stack and a soft drop shadow. See
# README.md's "Framing" section and design/README.md's "Design system"
# section for the full reasoning.
#
# One-time setup: download the frame assets fastlane frameit uses (~280
# files, one-time, cached at ~/.fastlane/frameit/latest):
#
#   fastlane frameit download_frames
#
# Usage:
#   apps/game-app/fastlane/screenshots/design/compose-screenshots.sh [locale] [variant] [scene]
#
# `locale` defaults to en-US and must have a design/<locale>/title.strings
# and design/<locale>/subtitle.strings file. `variant` is light, dark,
# android, tablet, duo, or all (the default) and selects which appearance set(s) to
# compose into variants/<variant>/ios/<locale>. `all` and `dark` also compose
# the Play set; `android` composes only the Play set, which is what to use
# when the iOS raw captures for a device class are unavailable and the iOS
# stages of `dark` would abort before reaching it. The scene manifests (which
# raw captures to use, in which order, with which appearance, layout variant,
# and device size) are curated below in SCENES_LIGHT/SCENES_DARK — they are a
# store-listing decision, not something to infer from the raw capture
# directory, so they are not read from a config file.
#
# Requires ImageMagick 7 (`magick`) on PATH.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../../.." && pwd)"
APP_DIR="$REPO_ROOT/apps/game-app"
DESIGN_DIR="$APP_DIR/fastlane/screenshots/design"
RAW_DIR="$APP_DIR/fastlane/screenshots/raw/ios"
FONT="$APP_DIR/node_modules/@expo-google-fonts/inter/900Black/Inter_900Black.ttf"

LOCALE="${1:-en-US}"
VARIANT="${2:-all}"
SCENE_FILTER="${3:-}"
TITLES="$DESIGN_DIR/$LOCALE/title.strings"
SUBTITLES="$DESIGN_DIR/$LOCALE/subtitle.strings"
OUT_DIR=""

# Every scene composes into a staging directory and the committed set is only
# replaced once the whole variant succeeded. `set -e` aborts on the first
# ImageMagick failure, so clearing the output directory up front and composing
# into it destroys committed screenshots and leaves nothing in their place -
# that already happened once to de-DE/light's iPad shots.
STAGE_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/suuudokuuu-compose.XXXXXX")"
trap 'rm -rf "$STAGE_ROOT"' EXIT

publish_stage() {
  local final_dir="$1"
  local staged_count

  staged_count="$(find "$OUT_DIR" -maxdepth 1 -name '*.png' | wc -l | tr -d ' ')"
  if [[ "$staged_count" == "0" ]]; then
    echo "error: nothing composed for $final_dir, keeping the committed set" >&2
    exit 1
  fi

  mkdir -p "$final_dir"
  if [[ -z "$SCENE_FILTER" ]]; then
    rm -f "$final_dir"/*.png
  fi
  mv "$OUT_DIR"/*.png "$final_dir/"
  echo "published $staged_count screenshots to $final_dir"
}

# Store locales map onto the app language codes the capture runner writes
# raw screenshots under (raw/ios/<device>/<app-locale>/...).
case "$LOCALE" in
  en-US) RAW_LOCALE="en" ;;
  de-DE) RAW_LOCALE="de" ;;
  es-ES) RAW_LOCALE="es" ;;
  fr-FR) RAW_LOCALE="fr" ;;
  pt-BR) RAW_LOCALE="pt" ;;
  zh-Hans) RAW_LOCALE="zh" ;;
  ar-SA) RAW_LOCALE="ar" ;;
  bn-BD) RAW_LOCALE="bn" ;;
  hi-IN) RAW_LOCALE="hi" ;;
  *) RAW_LOCALE="$LOCALE" ;;
esac

# Play locale directories are NOT the same set as the App Store's. supply has
# no allowlist filtering - it hands every directory under metadata_path to the
# Play API as a language code, so a directory Play does not know (bare `sv`,
# which is `sv-SE` there) fails the whole upload. Every value below must be a
# real code from supply's ALL_LANGUAGES.
case "$LOCALE" in
  ar-SA) PLAY_LOCALE="ar" ;;
  hi) PLAY_LOCALE="hi-IN" ;;
  zh-Hans) PLAY_LOCALE="zh-CN" ;;
  sv) PLAY_LOCALE="sv-SE" ;;
  *) PLAY_LOCALE="$LOCALE" ;;
esac

raw_source_for() {
  local base_dir="$1"
  local device_segment="$2"
  local appearance="$3"
  local scene="$4"
  local locale_src="$base_dir/$device_segment$RAW_LOCALE/$appearance/$scene.png"

  if [[ ! -f "$locale_src" ]]; then
    echo "error: missing $RAW_LOCALE capture for $scene ($appearance) at $locale_src; capture this locale before composing" >&2
    return 1
  fi

  echo "$locale_src"
}

if [[ "$VARIANT" != "all" && "$VARIANT" != "light" && "$VARIANT" != "dark" && "$VARIANT" != "android" && "$VARIANT" != "tablet" && "$VARIANT" != "duo" ]]; then
  echo "error: unknown variant '$VARIANT'. Use light, dark, android, tablet, duo, or all." >&2
  exit 1
fi

if [[ ! -f "$TITLES" ]]; then
  echo "error: no title.strings for locale '$LOCALE' at $TITLES" >&2
  exit 1
fi
if [[ ! -f "$SUBTITLES" ]]; then
  echo "error: no subtitle.strings for locale '$LOCALE' at $SUBTITLES" >&2
  exit 1
fi

if ! command -v magick >/dev/null 2>&1; then
  echo "error: ImageMagick 7 ('magick') is required on PATH" >&2
  exit 1
fi
if [[ ! -f "$FONT" ]]; then
  echo "error: font not found at $FONT — run 'bun install' at the repo root" >&2
  exit 1
fi

# fastlane moved its frameit cache from ~/.frameit to ~/.fastlane/frameit at
# some point; accept either so this keeps working on older fastlane installs.
FRAMES_DIR=""
if [[ "$VARIANT" != "android" && "$VARIANT" != "tablet" ]]; then
  for candidate in "$HOME/.fastlane/frameit/latest" "$HOME/.frameit/latest"; do
    if [[ -d "$candidate" ]]; then
      FRAMES_DIR="$candidate"
      break
    fi
  done
  if [[ -z "$FRAMES_DIR" ]]; then
    echo "error: fastlane frameit device frames not found. Run 'fastlane frameit download_frames' first (downloads to ~/.fastlane/frameit/latest)." >&2
    exit 1
  fi
fi

# The store's primary iPhone slot is 6.9" (1320x2868), which is the Pro Max
# panel. Apple ships no black 17 Pro Max, and the only 17 Pro Max frames are
# Cosmic Orange / Deep Blue / Silver, all of which would put a fourth colour
# next to this app's black/white/red brand. The 16 Pro Max Black Titanium
# frame carries the identical panel geometry (offsets.json gives both
# "iPhone 16 Pro Max" and "iPhone 17 Pro Max" as +75+66 at width 1320), so it
# keeps the approved black device while hitting the 6.9" slot exactly.
IPHONE_FRAME="$FRAMES_DIR/Apple iPhone 16 Pro Max Black Titanium.png"
# The 13" M4 iPad Pro isn't in frameit-frames yet (it's a community-maintained
# asset set); the 12.9" iPad Pro (4th generation) is the closest match — same
# edge-to-edge Face ID design with no home button, same 4:3-ish panel ratio,
# just a slightly smaller/older panel. See README.md "Framing" for the
# comparison against the (older, home-button) generic "iPad Pro" frame.
IPAD_FRAME_PORTRAIT="$FRAMES_DIR/Apple iPad Pro (12.9-inch) (4th generation) Space Gray.png"
if [[ "$VARIANT" != "android" && "$VARIANT" != "tablet" ]]; then
  for frame_file in "$IPHONE_FRAME" "$IPAD_FRAME_PORTRAIT"; do
    if [[ ! -f "$frame_file" ]]; then
      echo "error: missing frame asset '$frame_file' — re-run 'fastlane frameit download_frames'" >&2
      exit 1
    fi
  done
fi

# Pixel rectangle of each frame's transparent screen cutout, measured with a
# flood fill of the PNG's alpha channel (the cutout is the only fully
# transparent region not connected to the image's outer edge) and
# cross-checked against fastlane frameit's own offsets.json ('offset'/
# 'width' keys for "iPhone 17" and "iPad Pro (12.9 inch) (4th generation)").
# The Pro Max cutout is an exact 1320x2868 pixel match for our 6.9" capture
# resolution — no resize needed. It also falls straight out of the frame
# canvas: 1470-(2*75)=1320 and 3000-(2*66)=2868. The iPad cutout (2048x2732)
# is resized ~1% to our capture's 2732x2048 landscape resolution; the aspect
# ratio is already a 0.05% match, so that resize is imperceptible and never
# crops.
IPHONE_CUTOUT_X=75
IPHONE_CUTOUT_Y=66
IPHONE_CUTOUT_W=1320
IPHONE_CUTOUT_H=2868

# Same cutout, rotated: the portrait frame is 2048x2732 at offset +96+102 in
# a 2245x2930 canvas. Rotating that frame 90 clockwise (to match our
# landscape iPad captures) rotates the cutout to 2732x2048 at +96+96 in a
# 2930x2245 canvas — verified directly against the rotated PNG below rather
# than computed by hand, so a future frameit-frames asset change can't drift
# silently out of sync with this script.
IPAD_CUTOUT_X=96
IPAD_CUTOUT_Y=96
IPAD_CUTOUT_W=2732
IPAD_CUTOUT_H=2048

ANDROID_CANVAS_W=1080
ANDROID_CANVAS_H=1920
ANDROID_CORNER_RADIUS_FRACTION="0.055"
ANDROID_EDGE_WIDTH_FRACTION="0.004"
ANDROID_EDGE_COLOR="#5A5A5A"
IPAD_RESIZE_HANDLE_SIZE=62
CANVAS_OVERRIDE=""

# --- Design system constants — see design/README.md "Design system" for the
# researched rationale behind each of these. --------------------------------

# Background: near-flat canvas with an almost imperceptible top-to-bottom
# tone shift instead of a pure solid fill — reads as flat at a glance (a
# gradient would fight this app's minimalist black/white/red brand) but
# keeps the canvas from looking like a dead, printer-paper flat swatch next
# to the device shadow. Each variant gets its own canvas and text palette;
# set_variant_palette selects the active one before composing.
set_variant_palette() {
  local variant="$1"
  if [[ "$variant" == "dark" ]]; then
    BACKGROUND_TOP_HEX="#141414"
    BACKGROUND_BOTTOM_HEX="#0E0E0E"
    TEXT_HEX="#F5F5F5"
    DESCRIPTOR_RGB="245,245,245"
  else
    BACKGROUND_TOP_HEX="#F7F7F7"
    BACKGROUND_BOTTOM_HEX="#F1F1F1"
    TEXT_HEX="#0A0A0A"
    DESCRIPTOR_RGB="10,10,10"
  fi
}

# The headline is 10% of the canvas width; iPad and iPhone Duo canvases use the width an iPhone of their height would have.
IPHONE_ASPECT_W_OVER_H="0.46003051"
HEADLINE_POINTSIZE_FRACTION="0.10"
HEADLINE_TARGET_WIDTH_FRACTION="0.90"
DESCRIPTOR_SIZE_RATIO="0.55"
DESCRIPTOR_OPACITY="0.75"

TEXT_EDGE_MARGIN_FRACTION="0.035"
STACK_GAP_FRACTION="0.012"

# Vertical gap between the caption stack and the device frame — deliberately
# tight so the composition reads as one cohesive unit instead of a
# caption-island floating above (or below) a separate device-island. Both
# layout variants place the device directly relative to the caption stack's
# actual rendered height (see position_layout below) using this fixed gap,
# instead of independently anchoring text and device to opposite canvas
# edges and letting whatever space happens to be left over become the gap.
TEXT_DEVICE_GAP_FRACTION="0.016"

DEVICE_WIDTH_FRACTION="0.92"
COMBO_EDGE_MARGIN_FRACTION="0.025"

# Soft drop shadow under the framed device — black, low opacity, blurred,
# offset down. Ratios are relative to canvas height so both devices get a
# proportionally similar shadow.
SHADOW_OPACITY="0.15"
SHADOW_BLUR_RATIO="0.01335"
SHADOW_OFFSET_RATIO="0.00953"

WORK_ROOT="$STAGE_ROOT/work"
mkdir -p "$WORK_ROOT"

if [[ "$VARIANT" != "android" && "$VARIANT" != "tablet" ]]; then
  IPAD_FRAME_LANDSCAPE="$WORK_ROOT/ipad-frame-landscape.png"
  magick "$IPAD_FRAME_PORTRAIT" -rotate 90 -define png:color-type=6 -depth 8 "$IPAD_FRAME_LANDSCAPE"

  landscape_w="$(magick identify -format "%w" "$IPAD_FRAME_LANDSCAPE")"
  landscape_h="$(magick identify -format "%h" "$IPAD_FRAME_LANDSCAPE")"
  expected_cutout_right=$((IPAD_CUTOUT_X + IPAD_CUTOUT_W))
  expected_cutout_bottom=$((IPAD_CUTOUT_Y + IPAD_CUTOUT_H))
  if (( expected_cutout_right > landscape_w || expected_cutout_bottom > landscape_h )); then
    echo "error: rotated iPad frame (${landscape_w}x${landscape_h}) is smaller than the expected cutout rectangle (+${IPAD_CUTOUT_X}+${IPAD_CUTOUT_Y} ${IPAD_CUTOUT_W}x${IPAD_CUTOUT_H}) — frameit-frames likely changed this asset, re-measure the cutout" >&2
    exit 1
  fi
fi

string_for() {
  local file="$1" scene="$2" label="$3"
  local line
  line="$(grep -F "\"$scene\" = " "$file" || true)"
  if [[ -z "$line" ]]; then
    echo "error: no $label for scene '$scene' in $file" >&2
    exit 1
  fi
  echo "$line" | sed -E 's/^"[^"]+" = "(.*)";$/\1/'
}

headline_for() {
  string_for "$TITLES" "$1" "headline"
}

descriptor_for() {
  string_for "$SUBTITLES" "$1" "descriptor"
}

# Blocks until `path` exists, tolerating a concurrent capture run still
# writing raw captures to disk.
wait_for_capture() {
  local path="$1"
  local retries=0
  while [[ ! -f "$path" && $retries -lt 30 ]]; do
    echo "waiting for raw capture $path (concurrent capture run in progress)..." >&2
    sleep 2
    retries=$((retries + 1))
  done
  if [[ ! -f "$path" ]]; then
    echo "error: missing raw capture $path" >&2
    exit 1
  fi
}

# Inter Black carries no Arabic, Devanagari, Bengali or CJK glyphs, and this
# ImageMagick is built without raqm/pango (see `magick -version` delegates), so
# it cannot shape complex scripts either - it renders Arabic letters in
# isolated, unjoined forms. librsvg DOES shape (it lays text out through
# pango/harfbuzz + fribidi), so those locales render their captions through an
# SVG <text> element instead of ImageMagick's label:/caption:. Latin and
# Cyrillic keep the Inter Black freetype path untouched, so every previously
# composed set stays pixel-identical.
case "$LOCALE" in
  ar-SA) CAPTION_ENGINE="rsvg"; CAPTION_FAMILY="SF Arabic"; CAPTION_WEIGHT="900"; CAPTION_DIRECTION="rtl" ;;
  ur) CAPTION_ENGINE="rsvg"; CAPTION_FAMILY="Noto Nastaliq Urdu"; CAPTION_WEIGHT="bold"; CAPTION_DIRECTION="rtl" ;;
  hi) CAPTION_ENGINE="rsvg"; CAPTION_FAMILY="Kohinoor Devanagari"; CAPTION_WEIGHT="bold"; CAPTION_DIRECTION="ltr" ;;
  bn-BD) CAPTION_ENGINE="rsvg"; CAPTION_FAMILY="Kohinoor Bangla"; CAPTION_WEIGHT="bold"; CAPTION_DIRECTION="ltr" ;;
  zh-Hans) CAPTION_ENGINE="rsvg"; CAPTION_FAMILY="Hiragino Sans GB"; CAPTION_WEIGHT="bold"; CAPTION_DIRECTION="ltr" ;;
  *) CAPTION_ENGINE="freetype"; CAPTION_FAMILY=""; CAPTION_WEIGHT=""; CAPTION_DIRECTION="ltr" ;;
esac

if [[ "$CAPTION_ENGINE" == "rsvg" ]] && ! command -v rsvg-convert >/dev/null 2>&1; then
  echo "error: locale '$LOCALE' needs shaped text rendering; install librsvg ('brew install librsvg') for rsvg-convert" >&2
  exit 1
fi

escape_caption_xml() {
  local text="$1"
  text="${text//&/&amp;}"
  text="${text//</&lt;}"
  text="${text//>/&gt;}"
  printf '%s' "$text"
}

# Renders one caption line on a transparent layer. Only the sides are trimmed,
# so every line of one point size has the same height and baseline. The rsvg
# canvas is oversized because Nastaliq hangs well below its baseline.
render_caption() {
  local pointsize="$1" opacity="$2" text="$3" out="$4"
  if [[ "$CAPTION_ENGINE" == "freetype" ]]; then
    magick -background none -fill "rgba(${DESCRIPTOR_RGB},${opacity})" -font "$FONT" -pointsize "$pointsize" label:"$text" \
      -define trim:edges=east,west -trim +repage -define png:color-type=6 -depth 8 "$out"

    return
  fi

  cat >"$out.svg" <<EOF
<svg xmlns="http://www.w3.org/2000/svg" width="$((pointsize * 40))" height="$((pointsize * 4))">
<text x="$((pointsize * 20))" y="$((pointsize * 2))" text-anchor="middle" direction="$CAPTION_DIRECTION"
 font-family="$CAPTION_FAMILY" font-weight="$CAPTION_WEIGHT" font-size="$pointsize"
 fill="$TEXT_HEX" fill-opacity="$opacity" xml:space="preserve">$(escape_caption_xml "$text")</text>
</svg>
EOF

  rsvg-convert -o "$out.raw.png" "$out.svg"
  magick "$out.raw.png" -define trim:edges=east,west -trim +repage -define png:color-type=6 -depth 8 "$out"
  rm -f "$out.svg" "$out.raw.png"
}

# Prints "<point size> <top> <height>" for the headlines or descriptors
# ($1 names their lookup function) of the current set: the largest size up to
# $2 at which the longest one fits $3, and the rows their letters cover. All
# pictures of a set share them, so nothing jumps while a player swipes.
caption_metrics() {
  local lookup="$1" pointsize="$2" max_w="$3"
  local cache="$WORK_ROOT/metrics-$lookup-$pointsize-$max_w-$(cksum <<<"$CAPTION_SCENES" | cut -d" " -f1)"
  local probe="$cache.png" scene pass box
  if [[ -f "$cache" ]]; then
    cat "$cache"

    return
  fi
  for pass in fit measure; do
    for scene in $CAPTION_SCENES; do
      render_caption "$pointsize" "1" "$("$lookup" "$scene")" "$probe"
      magick "$probe" -format '%w %@\n' info:
    done >"$probe.boxes"
    if [[ "$pass" == "fit" ]]; then
      pointsize=$(awk -v p="$pointsize" -v m="$max_w" '$1 > w { w = $1 } END { printf "%d", (w > m ? p * m / w : p) }' "$probe.boxes")
    fi
  done
  box="$(awk -F'[ x+]' 'NR == 1 || $5 < top { top = $5 } $5 + $3 > end { end = $5 + $3 } END { print top, end - top }' "$probe.boxes")"
  echo "$pointsize $box" | tee "$cache"
}

build_shadow() {
  local device_on_canvas="$1" canvas_w="$2" canvas_h="$3" out="$4"
  local blur offset silhouette
  blur=$(awk -v h="$canvas_h" -v r="$SHADOW_BLUR_RATIO" 'BEGIN { printf "%d", h * r }')
  offset=$(awk -v h="$canvas_h" -v r="$SHADOW_OFFSET_RATIO" 'BEGIN { printf "%d", h * r }')
  silhouette="$WORK_ROOT/shadow-silhouette-$$-$RANDOM.png"
  magick "$device_on_canvas" -fill black -colorize 100% \
    -channel A -evaluate multiply "$SHADOW_OPACITY" +channel \
    -channel A -blur "0x${blur}" +channel \
    -define png:color-type=6 -depth 8 "$silhouette"
  magick -size "${canvas_w}x${canvas_h}" xc:none "$silhouette" \
    -gravity NorthWest -geometry "+0+${offset}" -compose Over -composite \
    -define png:color-type=6 -depth 8 "$out"
}

# Builds the two-tier caption stack (headline, descriptor) as one
# transparent PNG, `cap_w` wide and exactly as tall as its rendered content —
# no wasted vertical space, so position_layout can place the device directly
# beneath (or above) it with a fixed, tight gap instead of centering it in a
# fixed box. Every headline renders in the variant's $TEXT_HEX with no
# per-scene accent — a two-color underline mark used to live here but read
# as a decorative afterthought rather than a premium brand signal, so it was
# removed; typography hierarchy alone now carries the brand.
build_text_stack() {
  local canvas_w="$1" canvas_h="$2" headline="$3" descriptor="$4" out="$5"
  local effective_w cap_w sub_gap
  local headline_pt headline_top headline_h
  local descriptor_pt descriptor_top descriptor_h

  if [[ -z "$CANVAS_OVERRIDE" ]] && (( canvas_h >= canvas_w )); then
    effective_w="$canvas_w"
  else
    effective_w=$(awk -v h="$canvas_h" -v a="$IPHONE_ASPECT_W_OVER_H" 'BEGIN { printf "%d", h * a }')
  fi

  cap_w=$(awk -v w="$canvas_w" -v f="$HEADLINE_TARGET_WIDTH_FRACTION" 'BEGIN { printf "%d", w * f }')
  read -r headline_pt headline_top headline_h <<<"$(caption_metrics headline_for "$(awk -v w="$effective_w" -v f="$HEADLINE_POINTSIZE_FRACTION" 'BEGIN { printf "%d", w * f }')" "$cap_w")"
  read -r descriptor_pt descriptor_top descriptor_h <<<"$(caption_metrics descriptor_for "$(awk -v p="$headline_pt" -v r="$DESCRIPTOR_SIZE_RATIO" 'BEGIN { printf "%d", p * r }')" "$cap_w")"
  sub_gap=$(awk -v h="$canvas_h" -v f="$STACK_GAP_FRACTION" 'BEGIN { printf "%d", h * f }')

  render_caption "$headline_pt" "1" "$headline" "$out.headline.png"
  render_caption "$descriptor_pt" "$DESCRIPTOR_OPACITY" "$descriptor" "$out.descriptor.png"
  magick -size "${cap_w}x$((headline_h + sub_gap + descriptor_h))" xc:none -gravity North \
    \( "$out.headline.png" -gravity NorthWest -crop "0x$headline_h+0+$headline_top" +repage \) -gravity North -geometry "+0+0" -compose Over -composite \
    \( "$out.descriptor.png" -gravity NorthWest -crop "0x$descriptor_h+0+$descriptor_top" +repage \) -gravity North -geometry "+0+$((headline_h + sub_gap))" -compose Over -composite \
    -define png:color-type=6 -depth 8 "$out"
  rm -f "$out.headline.png" "$out.descriptor.png"
}

fit_android_text_stack() {
  local stack="$1" canvas_h="$2"
  local max_height=$((canvas_h * 15 / 100))
  if (( $(magick identify -format "%h" "$stack") > max_height )); then
    magick "$stack" -resize "x$max_height" -define png:color-type=6 -depth 8 "$stack"
  fi
}

# Given the layout variant and the actual rendered heights of the caption
# stack and the device block, returns "device_y text_y" (both absolute,
# North-anchored pixel offsets from the canvas top). Layout A is
# text-top/device-bottom: text sits at the fixed outer edge margin, and the
# device starts immediately after it (stack height + one fixed gap) — not at
# a fixed distance from the opposite canvas edge, which is what used to leave
# a large, variable, uncontrolled gap between the two blocks. Layout B
# mirrors this: the device sits at the fixed outer edge margin, and the text
# starts immediately after it.
position_layout() {
  local canvas_h="$1" layout="$2" device_h="$3" stack_h="$4"
  local edge_margin gap device_y text_y
  edge_margin=$(awk -v h="$canvas_h" -v f="$TEXT_EDGE_MARGIN_FRACTION" 'BEGIN { printf "%d", h * f }')
  gap=$(awk -v h="$canvas_h" -v f="$TEXT_DEVICE_GAP_FRACTION" 'BEGIN { printf "%d", h * f }')
  if [[ "$layout" == "A" ]]; then
    text_y="$edge_margin"
    device_y=$((text_y + stack_h + gap))
  else
    device_y="$edge_margin"
    text_y=$((device_y + device_h + gap))
  fi
  echo "$device_y $text_y"
}

# Resizes a raw capture into a frame PNG's real transparent screen cutout and
# layers the frame on top, so the frame's own bezel (including the rounded-
# corner overlap) covers the screenshot's square corners. Nothing crops the
# capture — resizing "!" fills the cutout exactly and the frame only ever
# adds bezel around it. Output is at the frame's own native resolution.
# The screen cutout's bounding box overlaps the frame's transparent outer
# corner region (the device's outer corner radius is larger than the
# screen's), so a square capture composited at the cutout offset pokes past
# the bezel at all four corners. Clip the capture to the frame's enclosed
# screen cutout: flood-fill the border-connected transparent region out of
# the alpha mask so only the screen opening (the one transparent region not
# touching the image edge) keeps capture pixels.
frame_capture() {
  local src="$1" frame_file="$2" cutout_x="$3" cutout_y="$4" cutout_w="$5" cutout_h="$6" out="$7"
  local frame_native_w frame_native_h cutout_mask
  frame_native_w="$(magick identify -format "%w" "$frame_file")"
  frame_native_h="$(magick identify -format "%h" "$frame_file")"
  cutout_mask="$WORK_ROOT/cutout-mask-$$-$RANDOM.png"
  magick "$frame_file" -alpha extract -fuzz 50% -fill white -floodfill +0+0 black -negate \
    \( -size "${frame_native_w}x${frame_native_h}" xc:black -fill white \
      -draw "rectangle ${cutout_x},${cutout_y} $((cutout_x + cutout_w - 1)),$((cutout_y + cutout_h - 1))" \) \
    -compose Multiply -composite -define png:color-type=0 -depth 8 "$cutout_mask"
  magick -size "${frame_native_w}x${frame_native_h}" xc:none \
    \( "$src" -resize "${cutout_w}x${cutout_h}!" \) -geometry "+${cutout_x}+${cutout_y}" -compose Over -composite \
    "$cutout_mask" -compose CopyOpacity -composite \
    "$frame_file" -compose Over -composite \
    -define png:color-type=6 -depth 8 "$out"
}

# Google Play pictures show no device frame, so a dark capture would melt into
# the dark canvas: round its corners and give it a thin light edge.
round_capture() {
  local src="$1" out="$2"
  local width height radius edge
  read -r width height <<<"$(magick identify -format '%w %h' "$src")"
  radius=$(awk -v w="$width" -v f="$ANDROID_CORNER_RADIUS_FRACTION" 'BEGIN { printf "%d", w * f }')
  edge=$(awk -v w="$width" -v f="$ANDROID_EDGE_WIDTH_FRACTION" 'BEGIN { printf "%d", w * f + 1 }')
  magick "$src" \
    \( -size "${width}x${height}" xc:black -fill white -draw "roundrectangle 0,0 $((width - 1)),$((height - 1)) $radius,$radius" \) \
    -alpha off -compose CopyOpacity -composite \
    -compose Over -fill none -stroke "$ANDROID_EDGE_COLOR" -strokewidth "$edge" \
    -draw "roundrectangle $((edge / 2)),$((edge / 2)) $((width - 1 - edge / 2)),$((height - 1 - edge / 2)) $radius,$radius" \
    -define png:color-type=6 -depth 8 "$out"
}

# iPadOS draws a window-resize handle over the corner of every app.
cover_resize_handle() {
  local src="$1" out="$2"
  local width height left top
  read -r width height <<<"$(magick identify -format '%w %h' "$src")"
  left=$((width - IPAD_RESIZE_HANDLE_SIZE))
  top=$((height - IPAD_RESIZE_HANDLE_SIZE))
  magick "$src" -fill "$(magick "$src" -format "%[pixel:p{$left,$top}]" info:)" \
    -draw "rectangle $left,$top $((width - 1)),$((height - 1))" "$out"
}

compose_one() {
  local device="$1" scene="$2" appearance="$3" layout="$4" out_name="$5" caption_key="${6:-$scene}"
  local src
  if [[ "$device" == "android" ]]; then
    src="$(raw_source_for "$ANDROID_RAW_DIR" "" "$appearance" "$scene")"
  else
    src="$(raw_source_for "$RAW_DIR" "$device/" "$appearance" "$scene")"
  fi
  wait_for_capture "$src"

  local headline descriptor
  headline="$(headline_for "$caption_key")"
  descriptor="$(descriptor_for "$caption_key")"

  # A concurrent capture run can rewrite a raw file mid-run; re-reading its
  # dimensions can otherwise briefly observe a stale or half-written file
  # with the wrong orientation for its device (e.g. a portrait iPad capture
  # from before a rotation fix). Wait for the orientation to match the
  # device's expected shape instead of trusting a single read.
  local canvas_w canvas_h orientation_retries=0
  while true; do
    canvas_w="$(magick identify -format "%w" "$src")"
    canvas_h="$(magick identify -format "%h" "$src")"
    case "$device" in
      iphone | android)
        if (( canvas_h > canvas_w )); then
          break
        fi
        ;;
      ipad-landscape)
        if (( canvas_w > canvas_h )); then
          break
        fi
        ;;
    esac
    if (( orientation_retries >= 30 )); then
      echo "error: raw capture $src has unexpected orientation (${canvas_w}x${canvas_h}) for device '$device' after waiting" >&2
      exit 1
    fi
    echo "waiting for raw capture $src to settle into the expected orientation (currently ${canvas_w}x${canvas_h}, concurrent capture run in progress)..." >&2
    sleep 2
    orientation_retries=$((orientation_retries + 1))
  done

  if [[ "$device" == "android" ]]; then
    canvas_w=$ANDROID_CANVAS_W
    canvas_h=$ANDROID_CANVAS_H
  fi
  if [[ -n "$CANVAS_OVERRIDE" ]]; then
    canvas_w="${CANVAS_OVERRIDE%x*}"
    canvas_h="${CANVAS_OVERRIDE#*x}"
  fi

  local frame_file cutout_x cutout_y cutout_w cutout_h
  case "$device" in
    iphone)
      frame_file="$IPHONE_FRAME"
      cutout_x=$IPHONE_CUTOUT_X
      cutout_y=$IPHONE_CUTOUT_Y
      cutout_w=$IPHONE_CUTOUT_W
      cutout_h=$IPHONE_CUTOUT_H
      ;;
    ipad-landscape)
      frame_file="$IPAD_FRAME_LANDSCAPE"
      cutout_x=$IPAD_CUTOUT_X
      cutout_y=$IPAD_CUTOUT_Y
      cutout_w=$IPAD_CUTOUT_W
      cutout_h=$IPAD_CUTOUT_H
      ;;
    android)
      frame_file="$src"
      ;;
    *)
      echo "error: unknown device '$device'" >&2
      exit 1
      ;;
  esac

  local frame_native_w frame_native_h
  frame_native_w="$(magick identify -format "%w" "$frame_file")"
  frame_native_h="$(magick identify -format "%h" "$frame_file")"

  local work
  work="$(mktemp -d "$WORK_ROOT/compose-XXXXXX")"

  magick -size "${canvas_w}x${canvas_h}" "gradient:${BACKGROUND_TOP_HEX}-${BACKGROUND_BOTTOM_HEX}" \
    -define png:color-type=2 -depth 8 "$work/bg.png"

  if [[ "$device" == "android" ]]; then
    round_capture "$src" "$work/framed-device.png"
  else
    if [[ "$device" == "ipad-landscape" ]]; then
      cover_resize_handle "$src" "$work/screen.png"
      src="$work/screen.png"
    fi
    frame_capture "$src" "$frame_file" "$cutout_x" "$cutout_y" "$cutout_w" "$cutout_h" "$work/framed-device.png"
  fi

  build_text_stack "$canvas_w" "$canvas_h" "$headline" "$descriptor" "$work/text-stack.png"
  if [[ "$device" == "android" ]]; then
    fit_android_text_stack "$work/text-stack.png" "$canvas_h"
  fi
  local stack_h
  stack_h="$(magick identify -format "%h" "$work/text-stack.png")"

  local frame_h frame_w frame_x
  read -r frame_w frame_h <<<"$(awk -v w="$canvas_w" -v h="$canvas_h" -v s="$stack_h" -v m="$TEXT_EDGE_MARGIN_FRACTION" -v g="$TEXT_DEVICE_GAP_FRACTION" -v f="$DEVICE_WIDTH_FRACTION" -v nw="$frame_native_w" -v nh="$frame_native_h" \
    'BEGIN { fh = h * (1 - 2 * m - g) - s; fw = fh * nw / nh; if (fw > w * f) { fw = w * f; fh = fw * nh / nw } printf "%d %d", fw, fh }')"
  frame_x=$(( (canvas_w - frame_w) / 2 ))

  magick "$work/framed-device.png" -resize "${frame_w}x${frame_h}!" \
    -define png:color-type=6 -depth 8 "$work/framed-device-scaled.png"

  local device_y text_y
  read -r device_y text_y <<<"$(position_layout "$canvas_h" "$layout" "$frame_h" "$stack_h")"

  magick -size "${canvas_w}x${canvas_h}" xc:none "$work/framed-device-scaled.png" -geometry "+${frame_x}+${device_y}" \
    -compose Over -composite -define png:color-type=6 -depth 8 "$work/device-on-canvas.png"

  if [[ "$device" == "android" ]]; then
    magick "$work/bg.png" "$work/device-on-canvas.png" -compose Over -composite \
      "$work/text-stack.png" -gravity North -geometry "+0+${text_y}" -compose Over -composite \
      -define png:color-type=2 -depth 8 "$work/final.png"
  else
    build_shadow "$work/device-on-canvas.png" "$canvas_w" "$canvas_h" "$work/shadow.png"
    magick "$work/bg.png" "$work/shadow.png" -compose Over -composite \
      "$work/device-on-canvas.png" -compose Over -composite \
      "$work/text-stack.png" -gravity North -geometry "+0+${text_y}" -compose Over -composite \
      -define png:color-type=2 -depth 8 "$work/final.png"
  fi

  mkdir -p "$OUT_DIR"
  cp "$work/final.png" "$OUT_DIR/$out_name"

  echo "wrote $OUT_DIR/$out_name (${canvas_w}x${canvas_h}), layout $layout, headline: \"$headline\""
}

compose_combo() {
  local device="$1" scene="$2" appearance="$3" layout="$4" out_name="$5"
  local left_src right_src
  if [[ "$scene" == "16-import" ]]; then
    left_src="$DESIGN_DIR/import-viewfinder.png"
    if [[ "$device" == "android" ]]; then
      right_src="$(raw_source_for "${ANDROID_RAW_DIR/tablet10/tablet7}" "" "$appearance" "$scene")"
    else
      right_src="$(raw_source_for "$RAW_DIR" "iphone/" "$appearance" "$scene")"
    fi
  else
    left_src="$RAW_DIR/iphone/en/$appearance/04-editor.png"
    right_src="$RAW_DIR/iphone/uk/$appearance/03-themes.png"
  fi
  wait_for_capture "$left_src"
  wait_for_capture "$right_src"

  local headline descriptor
  headline="$(headline_for "$scene")"
  descriptor="$(descriptor_for "$scene")"

  local canvas_w canvas_h
  canvas_w="$(magick identify -format "%w" "$left_src")"
  canvas_h="$(magick identify -format "%h" "$left_src")"
  if [[ "$device" == "android" ]]; then
    canvas_w=$ANDROID_CANVAS_W
    canvas_h=$ANDROID_CANVAS_H
  elif [[ -n "$CANVAS_OVERRIDE" ]]; then
    canvas_w="${CANVAS_OVERRIDE%x*}"
    canvas_h="${CANVAS_OVERRIDE#*x}"
  fi

  local work
  work="$(mktemp -d "$WORK_ROOT/compose-XXXXXX")"

  local is_tablet=false
  if [[ "$device" == "android" && "$ANDROID_RAW_DIR" == *tablet* ]]; then
    is_tablet=true
    magick "$left_src" \( -clone 0 -crop 1320x1500+0+0 +repage \) \
      \( -clone 0 -crop 1320x612+0+2256 +repage \) -delete 0 -append "$work/viewfinder.png"
    left_src="$work/viewfinder.png"
  fi

  magick -size "${canvas_w}x${canvas_h}" "gradient:${BACKGROUND_TOP_HEX}-${BACKGROUND_BOTTOM_HEX}" \
    -define png:color-type=2 -depth 8 "$work/bg.png"

  if [[ "$device" == "iphone" ]]; then
    frame_capture "$left_src" "$IPHONE_FRAME" "$IPHONE_CUTOUT_X" "$IPHONE_CUTOUT_Y" "$IPHONE_CUTOUT_W" "$IPHONE_CUTOUT_H" "$work/framed-left.png"
    frame_capture "$right_src" "$IPHONE_FRAME" "$IPHONE_CUTOUT_X" "$IPHONE_CUTOUT_Y" "$IPHONE_CUTOUT_W" "$IPHONE_CUTOUT_H" "$work/framed-right.png"
    left_src="$work/framed-left.png"
    right_src="$work/framed-right.png"
  else
    round_capture "$left_src" "$work/framed-left.png"
    round_capture "$right_src" "$work/framed-right.png"
    left_src="$work/framed-left.png"
    right_src="$work/framed-right.png"
  fi

  local native_w native_h
  read -r native_w native_h <<<"$(magick identify -format '%w %h' "$right_src")"

  build_text_stack "$canvas_w" "$canvas_h" "$headline" "$descriptor" "$work/text-stack.png"
  if [[ "$device" == "android" ]]; then
    fit_android_text_stack "$work/text-stack.png" "$canvas_h"
  fi

  local stack_h gap
  stack_h="$(magick identify -format "%h" "$work/text-stack.png")"
  gap=$(awk -v h="$canvas_h" -v f="$TEXT_DEVICE_GAP_FRACTION" 'BEGIN { printf "%d", h * f }')

  local device_h device_w edge_margin stagger
  local stagger_percent=40
  edge_margin=$(awk -v h="$canvas_h" -v f="$COMBO_EDGE_MARGIN_FRACTION" 'BEGIN { printf "%d", h * f }')
  if [[ -n "$CANVAS_OVERRIDE" ]]; then
    stagger_percent=22
  elif [[ "$device" == "android" ]]; then
    stagger_percent=41
    if [[ "$is_tablet" == "true" ]]; then
      stagger_percent=50
    fi
    edge_margin=$((canvas_w * 2 / 100))
  fi
  device_h=$(((canvas_h - 2 * edge_margin - gap - stack_h) * 100 / (100 + stagger_percent)))
  stagger=$((device_h * stagger_percent / 100))
  device_w=$((device_h * native_w / native_h))

  local left_x="$edge_margin"
  local right_x=$((canvas_w - edge_margin - device_w))
  local max_combo_width=$((device_w * 19 / 10))
  if (( max_combo_width < canvas_w - 2 * edge_margin )); then
    left_x=$(((canvas_w - max_combo_width) / 2))
    right_x=$((left_x + max_combo_width - device_w))
  fi

  magick "$left_src" -resize "${device_w}x${device_h}!" \
    -define png:color-type=6 -depth 8 "$work/framed-left-scaled.png"
  magick "$right_src" -resize "${device_w}x${device_h}!" \
    -define png:color-type=6 -depth 8 "$work/framed-right-scaled.png"

  local block_h block_top device_y text_y
  block_h=$((device_h + stagger + gap + stack_h))
  block_top=$(((canvas_h - block_h) / 2))
  device_y="$block_top"
  text_y=$((block_top + device_h + stagger + gap))

  magick -size "${canvas_w}x${canvas_h}" xc:none \
    "$work/framed-left-scaled.png" -gravity NorthWest -geometry "+${left_x}+${device_y}" -compose Over -composite \
    "$work/framed-right-scaled.png" -gravity NorthWest -geometry "+${right_x}+$((device_y + stagger))" -compose Over -composite \
    -define png:color-type=6 -depth 8 "$work/device-on-canvas.png"

  local background=("$work/bg.png")
  if [[ "$device" == "iphone" ]]; then
    build_shadow "$work/device-on-canvas.png" "$canvas_w" "$canvas_h" "$work/shadow.png"
    background+=("$work/shadow.png" -compose Over -composite)
  fi

  magick "${background[@]}" \
    "$work/device-on-canvas.png" -compose Over -composite \
    "$work/text-stack.png" -gravity North -geometry "+0+${text_y}" -compose Over -composite \
    -define png:color-type=2 -depth 8 "$work/final.png"

  mkdir -p "$OUT_DIR"
  cp "$work/final.png" "$OUT_DIR/$out_name"

  echo "wrote $OUT_DIR/$out_name (${canvas_w}x${canvas_h}), layout $layout, headline: \"$headline\""
}

# device | scene | appearance | layout | output filename | caption key (optional, defaults to scene)
# Curated store order: see README.md "Curated store ordering".
SCENES_LIGHT=(
  "iphone|01-hero-board|light|A|01_iphone_hero-board.png"
  "combo|16-import|light|B|02_iphone_import.png"
  "iphone|14-challenge-live|light|A|03_iphone_challenge-live.png"
  "iphone|02-hell|light|B|04_iphone_hell.png"
  "combo|05-customization|light|A|05_iphone_customization.png"
  "iphone|07-replay|light|B|06_iphone_replay.png"
  "iphone|10-stats|light|A|07_iphone_stats.png"
  "iphone|15-infinity|light|B|08_iphone_infinity.png"
  "iphone|06-rival|light|A|09_iphone_challenge-accept.png"
  "iphone|17-board|dark|B|10_iphone_hero-board-dark.png"
  "ipad-landscape|01-hero-board|light|A|21_ipad_hero-board.png"
  "ipad-landscape|14-challenge-live|light|B|22_ipad_challenge-live.png"
  "ipad-landscape|02-hell|light|A|23_ipad_hell.png"
  "ipad-landscape|04-editor|light|B|24_ipad_editor.png"
  "ipad-landscape|15-infinity|light|A|25_ipad_infinity.png"
  "ipad-landscape|09-home|light|B|26_ipad_home.png"
)

# Play carries one screenshot set rather than an appearance pair, so the Android
# manifest mirrors the deployed (dark) App Store story. The
# two-device customization combo is an iPhone-only composition, so Android uses
# the single editor shot in that slot instead.
SCENES_ANDROID=(
  "android|01-hero-board|dark|A|01_phone_hero-board.png"
  "combo|16-import|dark|B|02_phone_import.png"
  "android|14-challenge-live|dark|A|03_phone_challenge-live.png"
  "android|02-hell|dark|B|04_phone_hell.png"
  "android|04-editor|dark|A|05_phone_customization.png|04-editor"
  "android|07-replay|dark|B|06_phone_replay.png"
  "android|10-stats|dark|A|07_phone_stats.png"
  "android|17-board|light|B|08_phone_hero-board-light.png"
)

SCENES_TABLET=(
  "android|01-hero-board|dark|A|01_tablet_hero-board.png"
  "combo|16-import|dark|B|02_tablet_import.png"
  "android|14-challenge-live|dark|A|03_tablet_challenge-live.png"
  "android|04-editor|dark|B|04_tablet_customization.png|04-editor"
  "android|07-replay|dark|A|05_tablet_replay.png"
  "android|10-stats|dark|B|06_tablet_stats.png"
)

SCENES_DARK=(
  "iphone|01-hero-board|dark|A|01_iphone_hero-board.png"
  "combo|16-import|dark|B|02_iphone_import.png"
  "iphone|14-challenge-live|dark|A|03_iphone_challenge-live.png"
  "iphone|02-hell|dark|B|04_iphone_hell.png"
  "combo|05-customization|dark|A|05_iphone_customization.png"
  "iphone|07-replay|dark|B|06_iphone_replay.png"
  "iphone|10-stats|dark|A|07_iphone_stats.png"
  "iphone|15-infinity|dark|B|08_iphone_infinity.png"
  "iphone|06-rival|dark|A|09_iphone_challenge-accept.png"
  "iphone|17-board|light|B|10_iphone_hero-board-light.png"
  "ipad-landscape|01-hero-board|dark|A|21_ipad_hero-board.png"
  "ipad-landscape|14-challenge-live|dark|B|22_ipad_challenge-live.png"
  "ipad-landscape|02-hell|dark|A|23_ipad_hell.png"
  "ipad-landscape|04-editor|dark|B|24_ipad_editor.png"
  "ipad-landscape|15-infinity|dark|A|25_ipad_infinity.png"
  "ipad-landscape|09-home|dark|B|26_ipad_home.png"
)

# The captions that set the shared headline size: every manifest entry's
# caption key, or its scene when it has none.
caption_scenes() {
  printf '%s\n' "$@" | awk -F'|' '{ print $6 == "" ? $2 : $6 }' | sort -u | tr '\n' ' '
}

run_variant() {
  local variant="$1"
  local CANVAS_OVERRIDE="${2:-}"
  local final_dir="${3:-$APP_DIR/fastlane/screenshots/variants/$variant/ios/$LOCALE}"
  local TEXT_EDGE_MARGIN_FRACTION="$TEXT_EDGE_MARGIN_FRACTION"
  local -a scenes
  if [[ -n "$CANVAS_OVERRIDE" ]]; then
    TEXT_EDGE_MARGIN_FRACTION="$COMBO_EDGE_MARGIN_FRACTION"
  fi
  set_variant_palette "$variant"
  if [[ "$variant" == "dark" ]]; then
    scenes=("${SCENES_DARK[@]}")
  else
    scenes=("${SCENES_LIGHT[@]}")
  fi

  CAPTION_SCENES="$(caption_scenes "${scenes[@]}")"

  OUT_DIR="$STAGE_ROOT/$variant-ios-$LOCALE"
  mkdir -p "$OUT_DIR"
  local entry device scene appearance layout out_name caption_key
  for entry in "${scenes[@]}"; do
    IFS='|' read -r device scene appearance layout out_name caption_key <<<"$entry"
    if [[ -n "$SCENE_FILTER" && "$scene" != "$SCENE_FILTER" ]]; then
      continue
    fi
    if [[ -n "$CANVAS_OVERRIDE" ]]; then
      if [[ "$device" == "ipad-landscape" ]]; then
        continue
      fi
    fi
    if [[ "$device" == "combo" ]]; then
      compose_combo "iphone" "$scene" "$appearance" "$layout" "$out_name"
    else
      compose_one "$device" "$scene" "$appearance" "$layout" "$out_name" "$caption_key"
    fi
  done

  publish_stage "$final_dir"
}

run_android() {
  local images_folder="$1"
  ANDROID_RAW_DIR="$APP_DIR/fastlane/screenshots/raw/$2"
  shift 2
  set_variant_palette "dark"
  CAPTION_SCENES="$(caption_scenes "$@")"
  OUT_DIR="$STAGE_ROOT/$images_folder-$PLAY_LOCALE"

  mkdir -p "$OUT_DIR"
  local entry device scene appearance layout out_name caption_key
  for entry in "$@"; do
    IFS='|' read -r device scene appearance layout out_name caption_key <<<"$entry"
    if [[ -n "$SCENE_FILTER" && "$scene" != "$SCENE_FILTER" ]]; then
      continue
    fi
    if [[ "$device" == "combo" ]]; then
      compose_combo "android" "$scene" "$appearance" "$layout" "$out_name"
    else
      compose_one "$device" "$scene" "$appearance" "$layout" "$out_name" "$caption_key"
    fi
  done

  publish_stage "$APP_DIR/fastlane/metadata/android/$PLAY_LOCALE/images/$images_folder"
}

if [[ "$VARIANT" == "tablet" ]]; then
  run_android "sevenInchScreenshots" "tablet7/android" "${SCENES_TABLET[@]}"
  ANDROID_CORNER_RADIUS_FRACTION="0.03"
  run_android "tenInchScreenshots" "tablet10/android" "${SCENES_TABLET[@]}"
elif [[ "$VARIANT" == "duo" ]]; then
  duo_variant="$(sed -nE 's/.*"ios": *"([a-z]+)".*/\1/p' "$APP_DIR/fastlane/screenshots/deployed-variant.json")"
  for duo_size in 1398x2034 2007x2853; do
    run_variant "$duo_variant" "$duo_size" "$APP_DIR/fastlane/screenshots/variants/$duo_variant/iphone-duo/$duo_size/$LOCALE"
  done
elif [[ "$VARIANT" == "all" ]]; then
  run_variant "light"
  run_variant "dark"
  run_android "phoneScreenshots" "android" "${SCENES_ANDROID[@]}"
elif [[ "$VARIANT" == "android" ]]; then
  run_android "phoneScreenshots" "android" "${SCENES_ANDROID[@]}"
else
  run_variant "$VARIANT"
  if [[ "$VARIANT" == "dark" ]]; then
    run_android "phoneScreenshots" "android" "${SCENES_ANDROID[@]}"
  fi
fi
