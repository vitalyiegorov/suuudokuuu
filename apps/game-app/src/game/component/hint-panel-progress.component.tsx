import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";

import { HintPanelSelectorsEnum } from "../enum/hint-panel-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintPanelStyles as styles } from "../style/hint-panel.style.ts";

export const HintPanelProgress = () => {
  const { t } = useLingui();
  const snapshot = useGameSnapshot();
  const currentStepNumber = snapshot.hintPageIndex + 1;
  const stepCount = snapshot.hintPageCount;
  const stepLabel = t`Step ${currentStepNumber} of ${stepCount}`;

  return (
    <AppText
      accessibilityLabel={stepLabel}
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      style={styles.progress}
      testID={HintPanelSelectorsEnum.Progress}
      tone="hint"
      variant="captionStrong"
    >
      {stepLabel}
    </AppText>
  );
};
