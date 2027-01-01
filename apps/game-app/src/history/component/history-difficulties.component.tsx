import { useLingui } from "@lingui/react/macro";
import {
  AppDivider,
  AppMetricStripItem,
  AppSection,
  hasLargeText,
  useAppLayout,
} from "@suuudokuuu/ui";
import { Fragment } from "react";
import { useWindowDimensions, View } from "react-native";

import { HistoryDifficultiesStyles as styles } from "../style/history-difficulties.style.ts";

import { HistoryDifficultyMetrics } from "./history-difficulty-metrics.component.tsx";
import { HistoryDifficulty } from "./history-difficulty.component.tsx";

import type { DifficultyStatsType } from "@suuudokuuu/progress";

interface Props {
  readonly difficultyStats: readonly DifficultyStatsType[];
}

export const HistoryDifficulties = ({ difficultyStats }: Props) => {
  const { t } = useLingui();
  const { width } = useAppLayout();
  const { fontScale } = useWindowDimensions();
  const bestText = t`Best`;
  const averageText = t`Average`;
  const columnLabelStyle = styles.columnLabel(width, Math.max(bestText.length, averageText.length));

  const columnLabels = hasLargeText(fontScale) ? null : (
    <View aria-hidden style={styles.columnLabels}>
      <HistoryDifficultyMetrics>
        <AppMetricStripItem label={bestText} labelStyle={columnLabelStyle} />
        <AppMetricStripItem label={averageText} labelStyle={columnLabelStyle} />
      </HistoryDifficultyMetrics>
    </View>
  );

  return (
    <AppSection title={t`Difficulty`} trailing={columnLabels}>
      <View style={styles.rows}>
        {difficultyStats.map((stats, index) => (
          <Fragment key={stats.difficulty}>
            {index > 0 ? <AppDivider /> : null}
            <HistoryDifficulty stats={stats} />
          </Fragment>
        ))}
      </View>
    </AppSection>
  );
};
