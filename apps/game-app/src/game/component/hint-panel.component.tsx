import { HintLevelEnum, buildStepScriptState } from "@suuudokuuu/field-core";
import { AppCard, useAppLayout } from "@suuudokuuu/ui";
import { Platform, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { isDefined } from "@rnw-community/shared";

import { animationEaseOutCurveConstant } from "../../@generic/constant/animation-ease-out-curve.constant.ts";
import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { HintPanelEnterDurationMillisecondsConstant } from "../constant/hint-panel-enter-duration-milliseconds.constant.ts";
import { HintPanelSelectorsEnum } from "../enum/hint-panel-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintPanelStyles as styles } from "../style/hint-panel.style.ts";

import { HintLevelNarration } from "./hint-level-narration.component.tsx";
import { HintPanelApplyButton } from "./hint-panel-apply-button.component.tsx";
import { HintPanelHeader } from "./hint-panel-header.component.tsx";
import { HintStepNarration } from "./hint-step-narration.component.tsx";
import { HintStepper } from "./hint-stepper.component.tsx";

const panelEaseOut = Easing.bezier(...animationEaseOutCurveConstant);
const panelEnterOffset = 8;
const panelExitDurationMs = 150;
const panelResizeDurationMs = 200;
const pageFadeDurationMs = 150;

const panelEntering =
  Platform.OS === "web"
    ? FadeIn.duration(HintPanelEnterDurationMillisecondsConstant).easing(panelEaseOut)
    : FadeInUp.withInitialValues({ opacity: 0, translateY: panelEnterOffset })
        .duration(HintPanelEnterDurationMillisecondsConstant)
        .easing(panelEaseOut);
const panelReducedEntering = FadeIn.duration(pageFadeDurationMs);
const panelExiting = FadeOut.duration(panelExitDurationMs);
const panelLayout = LinearTransition.duration(panelResizeDurationMs).easing(panelEaseOut);
const pageEntering = FadeIn.duration(pageFadeDurationMs);

interface Props {
  readonly controlsTop: number;
  readonly availableHeight: number;
}

export const HintPanel = ({ controlsTop, availableHeight }: Props) => {
  const snapshot = useGameSnapshot();

  const insets = useSafeAreaInsets();

  const { height } = useAppLayout();

  const isMotionReduced = useReduceMotion();

  const {
    stepScript,
    stepIndex,
    hintLevel,
    hintPageIndex,
    hintPageCount,
    revealedImplicationCount,
  } = snapshot;
  const currentStep = stepScript?.steps[stepIndex];

  if (!isDefined(stepScript) || !isDefined(currentStep)) {
    return null;
  }

  const { hintRegion } = buildStepScriptState(stepScript, stepIndex, hintLevel);
  const isSinglePage = hintPageCount <= 1;
  const panelEnteringAnimation = isMotionReduced ? panelReducedEntering : panelEntering;

  return (
    <Animated.View
      entering={panelEnteringAnimation}
      exiting={panelExiting}
      pointerEvents="box-none"
      style={styles.region(controlsTop, availableHeight, insets)}
    >
      <Animated.View
        style={styles.container}
        testID={HintPanelSelectorsEnum.Root}
        {...(!isMotionReduced && { layout: panelLayout })}
      >
        <AppCard style={styles.card(height)}>
          <HintPanelHeader />
          <Animated.View entering={pageEntering} key={hintPageIndex} style={styles.page}>
            {hintLevel === HintLevelEnum.WALKTHROUGH ? (
              <HintStepNarration
                revealedImplicationCount={revealedImplicationCount}
                step={currentStep}
              />
            ) : (
              <HintLevelNarration
                hintLevel={hintLevel}
                hintRegion={hintRegion}
                stepScript={stepScript}
              />
            )}
          </Animated.View>
          {isSinglePage ? (
            <View style={styles.actions} testID={HintPanelSelectorsEnum.FOOTER}>
              <HintPanelApplyButton />
            </View>
          ) : (
            <HintStepper />
          )}
        </AppCard>
      </Animated.View>
    </Animated.View>
  );
};
