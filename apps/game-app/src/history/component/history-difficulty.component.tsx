import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { useAppLayout } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { NarrowScreenWidthConstant } from "../../@generic/constant/narrow-screen-width.constant.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { HistoryMissingValueText } from "../constant/history-missing-value-text.constant.ts";
import { HistoryDifficultySelectorsEnum } from "../enum/history-difficulty-selectors.enum.ts";
import { HistoryDifficultyStyles as styles } from "../style/history-difficulty.style.ts";

import { HistoryDifficultyMeter } from "./history-difficulty-meter.component.tsx";
import { HistoryDisclosureChevron } from "./history-disclosure-chevron.component.tsx";
import { HistoryMetric } from "./history-metric.component.tsx";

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
  const hasRoomForMeter = useAppLayout().width >= NarrowScreenWidthConstant;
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
  const canComposeHardestTitle = hardestSolveDifficulties.has(difficulty) && bestRating > 0;
  const titleText = canComposeHardestTitle
    ? getLevelRatingText(difficultyText, bestRating, isBestRatingCeiling)
    : difficultyText;
  const bestTimeText = useTimerText(bestTime);
  const averageTimeText = useTimerText(averageTime);
  const bestTimeValueText = bestTime > 0 ? bestTimeText : HistoryMissingValueText;
  const averageTimeValueText = averageTime > 0 ? averageTimeText : HistoryMissingValueText;
  const rowStyles = [styles.row, styles.pressableRow];

  const handlePress = () => {
    router.push({ params: { difficulty }, pathname: "/history/[difficulty]" });
  };

  return (
    <Pressable
      accessibilityHint={t`Opens the completed games for this difficulty`}
      accessibilityRole="button"
      onPress={handlePress}
      style={rowStyles}
      testID={`${HistoryDifficultySelectorsEnum.Card}.${difficulty}`}
    >
      {hasRoomForMeter ? <HistoryDifficultyMeter difficulty={difficulty} /> : null}

      <View style={styles.titleGroup}>
        <BlackText
          adjustsFontSizeToFit
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          minimumFontScale={MetricMinimumFontScaleConstant}
          numberOfLines={1}
          style={styles.title}
        >
          {titleText}
        </BlackText>
        <BlackText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          numberOfLines={2}
          style={styles.subtitle}
        >
          <Trans>
            Won {gamesWon} of {gamesCompleted}
          </Trans>
        </BlackText>
      </View>

      <View style={styles.metrics}>
        <HistoryMetric label={t`Best time`} value={bestTimeValueText} />
        <HistoryMetric label={t`Average`} value={averageTimeValueText} />
      </View>

      <View style={styles.chevronSlot}>
        <HistoryDisclosureChevron />
      </View>
    </Pressable>
  );
};
