import { Trans } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { ReplayControlsStyles as styles } from "../style/replay-controls.style.ts";

import { ReplayScrubber } from "./replay-scrubber.component.tsx";

import type { ChallengeAwayRangeInterface } from "../../challenge/interface/challenge-away-range.interface.ts";
import type { ReactNode } from "react";

interface Props {
  readonly awayRanges: ChallengeAwayRangeInterface[];
  readonly children: ReactNode;
  readonly currentStep: number;
  readonly elapsedTime: number;
  readonly onScrubStep: (step: number) => void;
  readonly totalSteps: number;
}

export const ReplayStepCard = ({
  awayRanges,
  children,
  currentStep,
  elapsedTime,
  onScrubStep,
  totalSteps,
}: Props) => {
  const elapsedTimeText = useTimerText(elapsedTime);

  return (
    <View style={styles.card}>
      {children}

      <View style={styles.metaRow}>
        <AppText tone="hint" variant="captionStrong">
          <Trans>Move</Trans> <AppText variant="captionStrong">{currentStep}</AppText>/{totalSteps}
        </AppText>
        <AppText tone="hint" variant="captionStrong">
          <Trans>Step time</Trans> <AppText variant="captionStrong">{elapsedTimeText}</AppText>
        </AppText>
      </View>

      <ReplayScrubber
        awayRanges={awayRanges}
        currentStep={currentStep}
        onScrubStep={onScrubStep}
        totalSteps={totalSteps}
      />
    </View>
  );
};
