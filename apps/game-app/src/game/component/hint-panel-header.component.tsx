import { useLingui } from "@lingui/react/macro";
import { HintLevelEnum, StepScriptStepKindEnum } from "@suuudokuuu/field-core";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppIconButton, AppText } from "@suuudokuuu/ui";
import LucideX from "lucide-react-native/icons/x";
import { use, useEffect, useRef } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { HintPanelEnterDurationMillisecondsConstant } from "../constant/hint-panel-enter-duration-milliseconds.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { HintPanelSelectorsEnum } from "../enum/hint-panel-selectors.enum.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintPanelStyles as styles } from "../style/hint-panel.style.ts";

import { HintFollowingTechniques } from "./hint-following-techniques.component.tsx";
import { HintLinkProgress } from "./hint-link-progress.component.tsx";
import { HintPanelProgress } from "./hint-panel-progress.component.tsx";

import type { HostInstance } from "react-native";

export const HintPanelHeader = () => {
  const { i18n, t } = useLingui();
  const { engine } = use(GameContext);
  const snapshot = useGameSnapshot();
  const headerRef = useRef<HostInstance>(null);

  const { hintLevel, stepIndex, stepScript } = snapshot;
  const step = hintLevel === HintLevelEnum.WALKTHROUGH ? stepScript?.steps.at(stepIndex) : null;
  const technique = step?.narration.technique ?? stepScript?.technique;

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

  const techniqueName =
    technique === SolutionTechniqueEnum.Guess
      ? t`Reveal`
      : i18n._(techniqueLabelsConstant[technique]);
  const isWitness =
    step?.kind === StepScriptStepKindEnum.SHOW_CHAIN ||
    step?.kind === StepScriptStepKindEnum.SHOW_BRANCH;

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
        <View style={styles.counters(isWitness)}>
          {snapshot.hintPageCount > 1 ? <HintPanelProgress /> : null}
          {isWitness ? (
            <HintLinkProgress
              revealedImplicationCount={snapshot.revealedImplicationCount}
              step={step}
            />
          ) : (
            <HintFollowingTechniques technique={technique} />
          )}
        </View>
      </View>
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
