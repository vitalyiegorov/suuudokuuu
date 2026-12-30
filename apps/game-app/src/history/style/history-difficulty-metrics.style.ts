import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const MetricsWidth = 132;

export const HistoryDifficultyMetricsStyles = StyleSheet.create((_theme, rt) => ({
  metrics: {
    width: MetricsWidth * Math.min(Math.max(rt.fontScale, 1), CompactMaxFontSizeMultiplierConstant),
  },
}));
