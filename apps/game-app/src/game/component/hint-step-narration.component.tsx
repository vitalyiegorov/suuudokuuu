import { useLingui } from "@lingui/react/macro";
import { StepScriptStepKindEnum } from "@suuudokuuu/field-core";
import { use, useEffect, useRef } from "react";
import { AccessibilityInfo, ScrollView, type ScrollViewInstance } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintStepNarrationStyles as styles } from "../style/hint-step-narration.style.ts";
import { gameGetStepNarration } from "../util/game-get-step-narration.util.ts";

import { HintChainBlocks } from "./hint-chain-blocks.component.tsx";
import { HintChainSentence } from "./hint-chain-sentence.component.tsx";
import { HintCost } from "./hint-cost.component.tsx";

import type { StepScriptStepType } from "@suuudokuuu/field-core";

interface Props {
  readonly step: StepScriptStepType;
  readonly revealedImplicationCount: number;
}

export const HintStepNarration = ({ step, revealedImplicationCount }: Props) => {
  const { i18n } = useLingui();
  const { theme } = use(ThemeContext);
  const snapshot = useGameSnapshot();
  const narrationScrollRef = useRef<ScrollViewInstance>(null);
  const narrationText = i18n._(gameGetStepNarration(step, i18n, snapshot.stepScript?.steps));
  const isPlacementPage = snapshot.hintPageIndex === snapshot.hintPageCount - 1;
  const narrationStyles = [styles.narration, { color: theme.colors.surface.raisedText }];
  const isWitness =
    step.kind === StepScriptStepKindEnum.SHOW_CHAIN ||
    step.kind === StepScriptStepKindEnum.SHOW_BRANCH;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(narrationText);
  }, [narrationText]);

  const handleNarrationContentSizeChange = () => {
    narrationScrollRef.current?.flashScrollIndicators();
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      onContentSizeChange={handleNarrationContentSizeChange}
      persistentScrollbar
      ref={narrationScrollRef}
      style={styles.narrationScroll}
      testID={HintStepNarrationSelectorsEnum.NARRATION_SCROLL}
    >
      {isWitness ? (
        <>
          <HintChainBlocks revealedImplicationCount={revealedImplicationCount} step={step} />
          <HintChainSentence
            narrationText={narrationText}
            revealedImplicationCount={revealedImplicationCount}
            step={step}
          />
        </>
      ) : (
        <BlackText
          accessibilityLiveRegion="polite"
          style={narrationStyles}
          testID={HintStepNarrationSelectorsEnum.Narration}
        >
          {narrationText}
        </BlackText>
      )}

      {isPlacementPage ? <HintCost /> : null}
    </ScrollView>
  );
};
