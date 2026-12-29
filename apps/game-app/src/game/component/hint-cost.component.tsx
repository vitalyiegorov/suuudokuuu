import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { SudokuScoring, defaultScoringConfig } from "@suuudokuuu/progress";
import { use } from "react";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { useCurrentRunValue } from "../hook/use-current-run-value.hook.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { HintCostStyles as styles } from "../style/hint-cost.style.ts";

const RevealHintLevelCount = 1;
const FullHintLevelCount = 4;
const scoring = new SudokuScoring(defaultScoringConfig);

export const HintCost = () => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { calmMode } = useSettings();
  const { chargedHintLevelCount } = useGameSnapshot();
  const levelCost = useCurrentRunValue((currentRun) => scoring.calculateHintPenalty(currentRun));
  const stepCost = levelCost * chargedHintLevelCount;
  const fullCost =
    levelCost * (chargedHintLevelCount > 0 ? FullHintLevelCount : RevealHintLevelCount);

  if (calmMode) {
    return null;
  }

  const textStyles = [styles.text, { color: theme.colors.text.hint }];

  return (
    <BlackText style={textStyles}>
      {t({
        message: plural(stepCost, {
          one: `Cost: # point so far, ${fullCost} with the final move.`,
          other: `Cost: # points so far, ${fullCost} with the final move.`,
        }),
      })}
    </BlackText>
  );
};
