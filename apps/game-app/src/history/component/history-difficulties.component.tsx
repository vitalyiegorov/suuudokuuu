import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppMetricStripItem, AppSection } from "@suuudokuuu/ui";
import { Fragment } from "react";
import { View } from "react-native";

import { HistoryDifficultiesStyles as styles } from "../style/history-difficulties.style.ts";

import { HistoryDifficultyMetrics } from "./history-difficulty-metrics.component.tsx";
import { HistoryDifficulty } from "./history-difficulty.component.tsx";

import type { DifficultyStatsType } from "@suuudokuuu/progress";

interface Props {
  readonly difficultyStats: readonly DifficultyStatsType[];
}

export const HistoryDifficulties = ({ difficultyStats }: Props) => {
  const { t } = useLingui();

  const columnLabels = (
    <View aria-hidden style={styles.columnLabels}>
      <HistoryDifficultyMetrics>
        <AppMetricStripItem label={t`Best`} labelStyle={styles.columnLabel} />
        <AppMetricStripItem label={t`Average`} labelStyle={styles.columnLabel} />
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
