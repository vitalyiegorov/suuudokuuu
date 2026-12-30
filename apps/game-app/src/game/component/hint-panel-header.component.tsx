import { useLingui } from "@lingui/react/macro";
import { HintLevelEnum } from "@suuudokuuu/field-core";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppIconButton, AppText } from "@suuudokuuu/ui";
import LucideX from "lucide-react-native/icons/x";
import { use, useEffect, useRef } from "react";
import { View } from "react-native";

import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { HintPanelEnterDurationMillisecondsConstant } from "../constant/hint-panel-enter-duration-milliseconds.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { HintPanelSelectorsEnum } from "../enum/hint-panel-selectors.enum.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintPanelStyles as styles } from "../style/hint-panel.style.ts";

import { HintPanelProgress } from "./hint-panel-progress.component.tsx";

import type { HostInstance } from "react-native";

export const HintPanelHeader = () => {
  const { i18n, t } = useLingui();
  const { engine } = use(GameContext);
  const snapshot = useGameSnapshot();
  const headerRef = useRef<HostInstance>(null);

  const { hintLevel, stepIndex, stepScript } = snapshot;
  const technique =
    hintLevel === HintLevelEnum.WALKTHROUGH
      ? stepScript?.steps.at(stepIndex)?.narration.technique
      : stepScript?.technique;
  const remainingSteps = stepScript?.steps.slice(
    hintLevel === HintLevelEnum.WALKTHROUGH ? stepIndex : 0,
  );
  const remainingTechniques = [...new Set(remainingSteps?.map((step) => step.narration.technique))];

  useEffect(() => {
    const focusTimeout = setTimeout(
      () => headerRef.current?.focus(),
      HintPanelEnterDurationMillisecondsConstant,
    );

    return () => {
      clearTimeout(focusTimeout);
    };
  }, []);

  if (!isDefined(technique)) {
    return null;
  }

  const getTechniqueName = (stepTechnique: SolutionTechniqueEnum): string =>
    stepTechnique === SolutionTechniqueEnum.Guess
      ? t`Reveal`
      : i18n._(techniqueLabelsConstant[stepTechnique]);
  const techniqueName = getTechniqueName(technique);
  const chainArrow = i18nIsRightToLeftLocale(i18n.locale) ? "←" : "→";
  const followingTechniques = remainingTechniques
    .filter((remainingTechnique) => remainingTechnique !== technique)
    .map((followingTechnique) => `${chainArrow} ${getTechniqueName(followingTechnique)}`)
    .join(" ");
  const handleDismiss = () => {
    engine.stopStepScript();
  };

  return (
    <View ref={headerRef} style={styles.header} tabIndex={-1}>
      <View style={styles.titles}>
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          numberOfLines={2}
          role="heading"
          testID={HintStepNarrationSelectorsEnum.Technique}
          tone="hint"
          variant="captionStrong"
        >
          {techniqueName}
        </AppText>
        {isNotEmptyString(followingTechniques) ? (
          <AppText
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            numberOfLines={2}
            testID={HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN}
            tone="hint"
            variant="caption"
          >
            {followingTechniques}
          </AppText>
        ) : null}
      </View>
      {snapshot.hintPageCount > 1 ? <HintPanelProgress /> : null}
      <AppIconButton
        accessibilityLabel={t`Close hint`}
        icon={LucideX}
        onPress={handleDismiss}
        size="sm"
        style={styles.dismiss}
        testID={HintPanelSelectorsEnum.DismissButton}
        variant="plain"
      />
    </View>
  );
};
