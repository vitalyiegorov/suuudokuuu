import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ChallengeResultScreenSelectorsEnum } from "../enum/challenge-result-screen-selectors.enum.ts";
import { ChallengeResultEnum } from "../enum/challenge-result.enum.ts";
import { useChallengeResultMarginText } from "../hook/use-challenge-result-margin-text.hook.ts";
import { ChallengeResultMarginStyles as styles } from "../style/challenge-result-margin.style.ts";

import type { ChallengeDurationPartsInterface } from "../interface/challenge-duration-parts.interface.ts";

interface Props {
  readonly durationParts: ChallengeDurationPartsInterface;
  readonly result: ChallengeResultEnum;
  readonly lostByMistakes: boolean;
  readonly mistakes: number;
}

export const ChallengeResultMargin = ({
  durationParts,
  lostByMistakes,
  mistakes,
  result,
}: Props) => {
  const { t } = useLingui();
  const marginText = useChallengeResultMarginText(durationParts, result);
  const mistakesText = t({ message: plural(mistakes, { one: "# mistake", other: "# mistakes" }) });

  let labelText = t`Result`;
  if (lostByMistakes) {
    labelText = t`Did not finish the board`;
  } else if (result === ChallengeResultEnum.WON) {
    labelText = t`Winning margin`;
  } else if (result === ChallengeResultEnum.LOST) {
    labelText = t`Time behind`;
  }

  return (
    <View style={styles.margin}>
      <AppText tone="hint" variant="overline">
        {labelText}
      </AppText>
      <AppText testID={ChallengeResultScreenSelectorsEnum.MarginValue} variant="heading">
        {lostByMistakes ? mistakesText : marginText}
      </AppText>
    </View>
  );
};
