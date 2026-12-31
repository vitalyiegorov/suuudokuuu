import { useLingui } from "@lingui/react/macro";
import { useAppLayout } from "@suuudokuuu/ui";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { CompactScreenHeightConstant } from "../../@generic/constant/compact-screen-height.constant.ts";
import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { getBrand } from "../../@generic/util/get-brand.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { ChallengeConditionsRow } from "../../challenge/component/challenge-conditions-row.component.tsx";
import { ChallengeModeSwitch } from "../../challenge/component/challenge-mode-switch.component.tsx";
import { CollapsibleChromePage } from "../../chrome/component/collapsible-chrome-page.component.tsx";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { DifficultyComplexitySlider } from "../component/difficulty-complexity-slider.component.tsx";
import { HomeScreenBestRun } from "../component/home-screen-best-run.component.tsx";
import { HomeScreenIntentSpotlight } from "../component/home-screen-intent-spotlight.component.tsx";
import { HomeScreenMistakes } from "../component/home-screen-mistakes.component.tsx";
import { HomeScreenPlayActions } from "../component/home-screen-play-actions.component.tsx";
import { HomeScreenSectionHeader } from "../component/home-screen-section-header.component.tsx";
import { SupportUkraineButton } from "../component/support-ukraine-button.component.tsx";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { StoreIntentSchema } from "../schema/store-intent.schema.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

export const HomeScreen = () => {
  const { t } = useLingui();
  const params = useLocalSearchParams<{
    intent?: string | string[];
    intentVisit?: string | string[];
  }>();
  const { height } = useAppLayout();
  const isShortScreen = height < ShortScreenHeightConstant;
  const isCompactScreen = height < CompactScreenHeightConstant;
  const {
    lastGameChallengeMode: isChallengeMode,
    lastGameDifficulty: difficulty,
    lastGameMaxMistakes: maxMistakes,
  } = useSettings();

  const intent = Option.getOrUndefined(
    Schema.decodeUnknownOption(StoreIntentSchema)(params.intent),
  );
  const hasStoreIntent = isDefined(intent);
  const isBestRunLast = hasStoreIntent || isShortScreen;
  const pageKey = isNotEmptyString(params.intentVisit) ? params.intentVisit : "home";
  const difficultyLabel = t(getDifficultyMessage(difficulty));
  const mistakesTitle = t(getMistakesTypeText(maxMistakes));
  const challengeSummarySuffix = isChallengeMode ? ` · ${t`Challenge`}` : "";
  const buttonSize = isCompactScreen ? "md" : "lg";
  const playActions = (
    <HomeScreenPlayActions
      buttonSize={buttonSize}
      setupSummary={`${difficultyLabel} · ${mistakesTitle}${challengeSummarySuffix}`}
    />
  );

  return (
    <CollapsibleChromePage
      contentContainerStyle={styles.contentStack}
      key={pageKey}
      testID={HomeScreenSelectorsEnum.Root}
      title={getBrand().appName}
      trailing={<SupportUkraineButton />}
    >
      {isBestRunLast ? null : <HomeScreenBestRun />}

      <View style={styles.setupSection}>
        {hasStoreIntent ? (
          <>
            <HomeScreenIntentSpotlight
              difficultyLabel={difficultyLabel}
              intent={intent}
              mistakesTitle={mistakesTitle}
            />
            {playActions}
          </>
        ) : null}

        {isCompactScreen ? (
          <DifficultyComplexitySlider difficulty={difficulty} trailing={<ChallengeModeSwitch />} />
        ) : (
          <>
            <HomeScreenSectionHeader>
              <ChallengeModeSwitch />
            </HomeScreenSectionHeader>
            <DifficultyComplexitySlider difficulty={difficulty} />
          </>
        )}
        <HomeScreenMistakes />

        {hasStoreIntent ? null : (
          <>
            {isChallengeMode ? <ChallengeConditionsRow /> : null}
            {playActions}
          </>
        )}
      </View>

      {isBestRunLast ? <HomeScreenBestRun /> : null}
    </CollapsibleChromePage>
  );
};
