import { useLingui } from "@lingui/react/macro";
import { ForcingOutcomeKindEnum } from "@suuudokuuu/techniques";
import { MaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppFitText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { HintChainBlocksStyles as styles } from "../style/hint-chain-blocks.style.ts";
import { gameGetCellName } from "../util/game-get-cell-name.util.ts";

import type { ForcingContradictionType } from "@suuudokuuu/techniques";

interface Props {
  readonly outcome: ForcingContradictionType;
}

export const HintChainContradiction = ({ outcome }: Props) => {
  const { t } = useLingui();
  const cell =
    outcome.kind === ForcingOutcomeKindEnum.NO_POSITION ? "" : gameGetCellName(outcome.cell);
  const value = outcome.kind === ForcingOutcomeKindEnum.EMPTY_CELL ? null : outcome.value;
  const cellContradiction =
    outcome.kind === ForcingOutcomeKindEnum.EMPTY_CELL
      ? t`✕ no candidate for ${cell}`
      : t`✕ ${cell} cannot be ${value}`;
  const text =
    outcome.kind === ForcingOutcomeKindEnum.NO_POSITION
      ? t`✕ no place for ${value}`
      : cellContradiction;

  return (
    <View style={styles.contradiction} testID={HintStepNarrationSelectorsEnum.CONTRADICTION}>
      <AppFitText
        maximumScale={MaxFontSizeMultiplierConstant}
        style={styles.contradictionText}
        variant="captionStrong"
      >
        {text}
      </AppFitText>
    </View>
  );
};
