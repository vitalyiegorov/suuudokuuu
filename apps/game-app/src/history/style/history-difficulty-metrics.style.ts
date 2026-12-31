import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const MetricsWidth = 152;
const NarrowMetricsWidth = 132;
const NarrowScreenWidth = 390;

export const HistoryDifficultyMetricsStyles = StyleSheet.create((_theme, rt) => ({
  metrics: {
    width:
      (rt.screen.width < NarrowScreenWidth ? NarrowMetricsWidth : MetricsWidth) *
      Math.min(Math.max(rt.fontScale, 1), CompactMaxFontSizeMultiplierConstant),
  },
}));
