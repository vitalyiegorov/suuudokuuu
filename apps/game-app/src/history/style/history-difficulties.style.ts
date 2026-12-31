import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import { DisclosureChevronSizeConstant } from "../../chrome/constant/disclosure-chevron-size.constant.ts";
import { getHistoryMetricsWidth } from "../util/get-history-metrics-width.util.ts";

const ColumnCount = 2;
const CharacterWidthRatio = 0.66;

export const HistoryDifficultiesStyles = StyleSheet.create((theme, rt) => ({
  rows: { paddingVertical: theme.spacing.xs },
  columnLabel: (layoutWidth: number, characterCount: number) => {
    const columnWidth =
      getHistoryMetricsWidth(layoutWidth, rt.fontScale) / ColumnCount - theme.spacing.xs * 2;
    const textScale = Math.min(rt.fontScale, CompactMaxFontSizeMultiplierConstant);

    return {
      fontSize: Math.min(
        theme.text.captionStrong.fontSize,
        columnWidth / (characterCount * CharacterWidthRatio * textScale),
      ),
      lineHeight: theme.text.captionStrong.lineHeight,
      textTransform: "none",
    };
  },
  columnLabels: {
    marginEnd: theme.spacing.sm + DisclosureChevronSizeConstant,
  },
}));
