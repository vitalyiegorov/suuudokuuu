import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppMetricStripValueItem, AppPressable, AppRow, hasLargeText } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import { useWindowDimensions } from "react-native";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { HistoryDifficultySelectorsEnum } from "../enum/history-difficulty-selectors.enum.ts";

import { HistoryDifficultyMetrics } from "./history-difficulty-metrics.component.tsx";

import type { DifficultyStatsType } from "@suuudokuuu/progress";

const hardestSolveDifficulties = new Set<DifficultyEnum>([
  DifficultyEnum.Hell,
  DifficultyEnum.Infinity,
]);

interface Props {
  readonly stats: DifficultyStatsType;
}

export const HistoryDifficulty = ({ stats }: Props) => {
  const { t } = useLingui();
  const router = useRouter();
  const isLargeText = hasLargeText(useWindowDimensions().fontScale);
  const {
    averageTime,
    bestRating,
    bestTime,
    difficulty,
    gamesCompleted,
    gamesWon,
    isBestRatingCeiling,
  } = stats;

  const difficultyText = t(getDifficultyMessage(difficulty));
  const bestTimeText = useTimerText(bestTime);
  const averageTimeText = useTimerText(averageTime);
  const bestTimeValueText = bestTime > 0 ? bestTimeText : HistoryMissingValueText;
  const averageTimeValueText = averageTime > 0 ? averageTimeText : HistoryMissingValueText;
  const wonText = t`Won ${gamesWon} of ${gamesCompleted}`;
  const hasHardestSolve = hardestSolveDifficulties.has(difficulty) && bestRating > 0;
  const summaryText = hasHardestSolve
    ? getLevelRatingText(wonText, bestRating, isBestRatingCeiling)
    : wonText;
  const accessibilityLabel = [
    difficultyText,
    summaryText,
    `${t`Best time`} ${bestTimeValueText}`,
    `${t`Average`} ${averageTimeValueText}`,
  ].join(", ");

  const handlePress = () => {
    router.push({ params: { difficulty }, pathname: "/history/[difficulty]" });
  };

  const metrics = (
    <>
      <HistoryDifficultyMetrics>
        <AppMetricStripValueItem
          value={bestTimeValueText}
          {...(isLargeText && { label: t`Best` })}
        />
        <AppMetricStripValueItem
          value={averageTimeValueText}
          {...(isLargeText && { label: t`Average` })}
        />
      </HistoryDifficultyMetrics>
      <DisclosureChevron />
    </>
  );

  return (
    <AppPressable
      accessibilityHint={t`Opens the completed games for this difficulty`}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      focusRing="inside"
      onPress={handlePress}
      testID={`${HistoryDifficultySelectorsEnum.Card}.${difficulty}`}
    >
      <AppRow
        density="compact"
        description={summaryText}
        title={difficultyText}
        trailing={metrics}
      />
    </AppPressable>
  );
};
