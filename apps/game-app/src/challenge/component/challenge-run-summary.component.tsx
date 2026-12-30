import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ChallengeRunSummarySelectorsEnum } from "../enum/challenge-run-summary-selectors.enum.ts";
import { ChallengeRunSummaryStyles as styles } from "../style/challenge-run-summary.style.ts";

import { ChallengeRunStats } from "./challenge-run-stats.component.tsx";
import { ChallengeTechniquePreview } from "./challenge-technique-preview.component.tsx";

import type { ChallengeRunSummaryInterface } from "../interface/challenge-run-summary.interface.ts";

interface Props {
  readonly label: string;
  readonly summary: ChallengeRunSummaryInterface;
  readonly testID?: string;
  readonly totalTime: number;
}

export const ChallengeRunSummary = ({
  label,
  summary,
  testID = ChallengeRunSummarySelectorsEnum.Root,
  totalTime,
}: Props) => {
  const { awayRanges, techniqueEvents } = summary;

  return (
    <View style={styles.summary} testID={testID}>
      <AppText tone="hint" variant="overline">
        {label}
      </AppText>

      <ChallengeTechniquePreview
        awayRanges={awayRanges}
        events={techniqueEvents}
        totalTime={totalTime}
      />

      <ChallengeRunStats summary={summary} />
    </View>
  );
};
