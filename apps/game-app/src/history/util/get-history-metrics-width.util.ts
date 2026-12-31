import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

const MetricsWidth = 152;
const NarrowMetricsWidth = 132;
const NarrowScreenWidth = 390;
const MaxLayoutShare = 0.42;

export const getHistoryMetricsWidth = (layoutWidth: number, fontScale: number): number =>
  Math.min(
    layoutWidth * MaxLayoutShare,
    (layoutWidth < NarrowScreenWidth ? NarrowMetricsWidth : MetricsWidth) *
      Math.min(Math.max(fontScale, 1), CompactMaxFontSizeMultiplierConstant),
  );
