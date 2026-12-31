import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const MetricsWidth = 152;
const NarrowMetricsWidth = 132;
const NarrowScreenWidth = 390;
const MaxLayoutShare = 0.42;

export const HistoryDifficultyMetricsStyles = StyleSheet.create((_theme, rt) => ({
  metrics: (layoutWidth: number) => ({
    width: Math.min(
      layoutWidth * MaxLayoutShare,
      (layoutWidth < NarrowScreenWidth ? NarrowMetricsWidth : MetricsWidth) *
        Math.min(Math.max(rt.fontScale, 1), CompactMaxFontSizeMultiplierConstant),
    ),
  }),
}));
