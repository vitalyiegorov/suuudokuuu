import { AppMetricStrip } from "@suuudokuuu/ui";

import { HistoryDifficultyMetricsStyles as styles } from "../style/history-difficulty-metrics.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const HistoryDifficultyMetrics = ({ children }: Props) => (
  <AppMetricStrip style={styles.metrics}>{children}</AppMetricStrip>
);
