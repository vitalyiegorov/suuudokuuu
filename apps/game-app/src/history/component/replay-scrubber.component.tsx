import { useLingui } from "@lingui/react/macro";
import { Platform, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";

import { isDefined, isPositiveNumber } from "@rnw-community/shared";

import { ChallengeAwayBands } from "../../challenge/component/challenge-away-bands.component.tsx";
import { ReplayScrubberSelectorsEnum } from "../enum/replay-scrubber-selectors.enum.ts";
import { useReplayScrubberGesture } from "../hook/use-replay-scrubber-gesture.hook.ts";
import { ReplayScrubberStyles as styles } from "../style/replay-scrubber.style.ts";

import type { ChallengeAwayRangeInterface } from "../../challenge/interface/challenge-away-range.interface.ts";
import type { AccessibilityActionEvent, KeyDownEvent } from "react-native";

const replayGetStepProgress = (currentStep: number, totalSteps: number): number => {
  if (!isPositiveNumber(totalSteps)) {
    return 0;
  }

  const lowerBoundedStep = Math.max(currentStep, 0);
  const boundedStep = Math.min(lowerBoundedStep, totalSteps);

  return boundedStep / totalSteps;
};

interface Props {
  readonly awayRanges: ChallengeAwayRangeInterface[];
  readonly currentStep: number;
  readonly onScrubStep: (step: number) => void;
  readonly totalSteps: number;
}

export const ReplayScrubber = ({ awayRanges, currentStep, onScrubStep, totalSteps }: Props) => {
  const { t } = useLingui();

  const { handleRailLayout, scrubberGesture } = useReplayScrubberGesture({
    onScrubStep,
    totalSteps,
  });

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === "increment") {
      onScrubStep(Math.min(currentStep + 1, totalSteps));
    }

    if (event.nativeEvent.actionName === "decrement") {
      onScrubStep(Math.max(currentStep - 1, 0));
    }
  };

  const handleKeyDown = (event: KeyDownEvent) => {
    const { altKey, ctrlKey, key, metaKey, shiftKey } = event.nativeEvent;
    if (altKey || ctrlKey || metaKey || shiftKey) {
      return;
    }

    const steps: Partial<Record<string, number>> = {
      ArrowDown: currentStep - 1,
      ArrowLeft: currentStep - 1,
      ArrowRight: currentStep + 1,
      ArrowUp: currentStep + 1,
      End: totalSteps,
      Home: 0,
    };
    const step = steps[key];
    if (isDefined(step)) {
      event.preventDefault();
      onScrubStep(step);
    }
  };

  const keyboardProps =
    Platform.OS === "web"
      ? {
          "aria-valuetext": `${t`Move`} ${currentStep}/${totalSteps}`,
          onKeyDown: handleKeyDown,
          tabIndex: 0 as const,
        }
      : {};
  const stepProgress = replayGetStepProgress(currentStep, totalSteps);
  const stepProgressPercent: `${number}%` = `${stepProgress * 100}%`;
  const fillStyles = [styles.fill, { width: stepProgressPercent }];
  const thumbStyles = [styles.thumb, { left: stepProgressPercent }];
  const accessibilityActions = [{ name: "increment" }, { name: "decrement" }];

  return (
    <GestureDetector gesture={scrubberGesture}>
      <View
        accessibilityActions={accessibilityActions}
        accessibilityLabel={t`Replay progress`}
        accessibilityRole="adjustable"
        accessible
        aria-valuemax={totalSteps}
        aria-valuemin={0}
        aria-valuenow={currentStep}
        onAccessibilityAction={handleAccessibilityAction}
        style={styles.hitArea}
        testID={ReplayScrubberSelectorsEnum.Root}
        {...keyboardProps}
      >
        <View style={styles.rail} />
        <View onLayout={handleRailLayout} style={styles.track}>
          <View style={fillStyles} />
          <ChallengeAwayBands ranges={awayRanges} variant="default" />
          <View style={thumbStyles}>
            <View style={styles.thumbCore} />
          </View>
        </View>
      </View>
    </GestureDetector>
  );
};
