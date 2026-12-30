import {
  AndroidConfig,
  CodeGenerator,
  withAndroidManifest,
  withAndroidStyles,
  withMainActivity,
  withPodfile,
} from "expo/config-plugins";

const withPortraitLockedAndroid = (config) =>
  withAndroidManifest(config, (mod) => {
    const mainActivity = mod.modResults.manifest.application?.[0]?.activity?.find(
      (activity) => activity.$["android:name"] === ".MainActivity",
    );

    if (mainActivity) {
      mainActivity.$["android:screenOrientation"] = "portrait";
    }

    return mod;
  });

const withTextMeasuredAsDrawnOnAndroid = (config) =>
  withAndroidStyles(config, (mod) => {
    mod.modResults = AndroidConfig.Styles.assignStylesValue(mod.modResults, {
      add: true,
      name: "android:useBoundsForWidth",
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      targetApi: "35",
      value: "false",
    });

    return mod;
  });

const withEarlyLinksKeptOnAndroid = (config) =>
  withMainActivity(config, (mod) => {
    mod.modResults.contents = CodeGenerator.mergeContents({
      anchor: /^class MainActivity/mu,
      comment: "  //",
      newSrc: `  init {
    addOnNewIntentListener { intent ->
      intent.data?.let { expo.modules.linking.ExpoLinkingModule.initialURL = it }
    }
  }
`,
      offset: 1,
      src: mod.modResults.contents,
      tag: "early-links",
    }).contents;

    return mod;
  });

const StripEmbeddedFrameworksScriptPhase = `
  script_phase name: 'Strip Embedded Frameworks', execution_position: :any, always_out_of_date: '1', script: <<~'SCRIPT'
    if [ "$CONFIGURATION" != "Release" ]; then
      exit 0
    fi
    for framework in "$TARGET_BUILD_DIR/$FRAMEWORKS_FOLDER_PATH"/*.framework; do
      binary="$framework/$(basename "$framework" .framework)"
      if [ "$(basename "$framework")" = "hermesvm.framework" ] || [ ! -f "$binary" ]; then
        continue
      fi
      xcrun strip -x "$binary"
      if [ -n "$EXPANDED_CODE_SIGN_IDENTITY" ]; then
        codesign --force --sign "$EXPANDED_CODE_SIGN_IDENTITY" --preserve-metadata=identifier,entitlements "$framework"
      fi
    done
  SCRIPT

  post_install do |installer|`;

const withStrippedIosFrameworks = (config) =>
  withPodfile(config, (mod) => {
    mod.modResults.contents = mod.modResults.contents.replace(
      "\n  post_install do |installer|",
      StripEmbeddedFrameworksScriptPhase,
    );

    return mod;
  });

export const withNativeProjectChanges = (config) =>
  withStrippedIosFrameworks(
    withEarlyLinksKeptOnAndroid(
      withTextMeasuredAsDrawnOnAndroid(withPortraitLockedAndroid(config)),
    ),
  );
