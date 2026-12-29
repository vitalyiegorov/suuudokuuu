import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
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
    <BlackText
      accessibilityLabel={stepLabel}
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      style={styles.progress}
      testID={HintPanelSelectorsEnum.Progress}
    >
      {stepLabel}
    </BlackText>
  );
};
