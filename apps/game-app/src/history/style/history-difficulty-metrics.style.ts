import { StyleSheet } from "react-native-unistyles";

import { getHistoryMetricsWidth } from "../util/get-history-metrics-width.util.ts";

export const HistoryDifficultyMetricsStyles = StyleSheet.create((_theme, rt) => ({
  metrics: (layoutWidth: number) => ({ width: getHistoryMetricsWidth(layoutWidth, rt.fontScale) }),
}));
