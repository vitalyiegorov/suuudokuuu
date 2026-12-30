import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ChallengeMaxTechniqueTilesConstant } from "../constant/challenge-max-technique-tiles.constant.ts";
import { ChallengeArsenalHeaderStyles as styles } from "../style/challenge-arsenal-header.style.ts";
import { getChallengeTechniqueSummary } from "../util/get-challenge-technique-summary.util.ts";

import type { ChallengeTechniqueEventInterface } from "../interface/challenge-technique-event.interface.ts";

interface Props {
  readonly events: ChallengeTechniqueEventInterface[];
}

export const ChallengeArsenalHeader = ({ events }: Props) => {
  const { t } = useLingui();

  const arsenalCardCount = Math.min(
    getChallengeTechniqueSummary(events).length,
    ChallengeMaxTechniqueTilesConstant,
  );
  const arsenalTagText = t({
    message: plural(arsenalCardCount, { one: "# technique", other: "# techniques" }),
  });

  return (
    <View style={styles.arsenalHeader}>
      <AppText tone="hint" variant="overline">
        {t`Rival's arsenal`}
      </AppText>
      <AppText
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        tone="hint"
        variant="caption"
      >
        {arsenalTagText}
      </AppText>
    </View>
  );
};
