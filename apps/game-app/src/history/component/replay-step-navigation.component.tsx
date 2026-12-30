import { useLingui } from "@lingui/react/macro";
import { AppIconButton } from "@suuudokuuu/ui";
import LucideChevronLeft from "lucide-react-native/icons/chevron-left";
import LucideChevronRight from "lucide-react-native/icons/chevron-right";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { ReplayControlsSelectorsEnum } from "../enum/replay-controls-selectors.enum.ts";
import { ReplayControlsStyles as styles } from "../style/replay-controls.style.ts";

import type { EmptyFn } from "@rnw-community/shared";

interface Props {
  readonly currentStep: number;
  readonly onNextStep: EmptyFn;
  readonly onPrevStep: EmptyFn;
  readonly totalSteps: number;
}

export const ReplayStepNavigation = ({
  currentStep,
  onNextStep,
  onPrevStep,
  totalSteps,
}: Props) => {
  const { t } = useLingui();

  const canGoBack = isPositiveNumber(currentStep);
  const canGoForward = currentStep < totalSteps;

  return (
    <View style={styles.controlsRow}>
      <AppIconButton
        accessibilityLabel={t`Previous move`}
        disabled={!canGoBack}
        icon={LucideChevronLeft}
        onPress={onPrevStep}
        testID={ReplayControlsSelectorsEnum.PreviousButton}
      />

      <AppIconButton
        accessibilityLabel={t`Next move`}
        disabled={!canGoForward}
        icon={LucideChevronRight}
        onPress={onNextStep}
        testID={ReplayControlsSelectorsEnum.NextButton}
      />
    </View>
  );
};
