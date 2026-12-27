import { View } from "react-native";

import { ChallengeRunSummarySelectorsEnum } from "../enum/challenge-run-summary-selectors.enum.ts";
import { ChallengeRunSummaryStyles as styles } from "../style/challenge-run-summary.style.ts";

import { ChallengeRunStats } from "./challenge-run-stats.component.tsx";
import { ChallengeRunTape } from "./challenge-run-tape.component.tsx";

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
    <View style={styles.container} testID={testID}>
      <ChallengeRunTape
        awayRanges={awayRanges}
        events={techniqueEvents}
        label={label}
        totalTime={totalTime}
      />

      <ChallengeRunStats summary={summary} />
    </View>
  );
};
