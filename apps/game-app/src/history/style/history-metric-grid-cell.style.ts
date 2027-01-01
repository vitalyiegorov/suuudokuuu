import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";
import { CollapsibleChromePageCapWidth } from "../../chrome/constant/collapsible-chrome-page-cap-width.constant.ts";

const ColumnCount = 3;
const CharacterWidthRatio = 0.64;

export const HistoryMetricGridCellStyles = StyleSheet.create((theme, rt) => ({
  bottomLine: {
    borderBottomColor: theme.colors.surface.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: {
    alignItems: "flex-start",
    flexBasis: "33%",
    flexGrow: 1,
    gap: theme.spacing.xs / 2,
    justifyContent: "flex-end",
    minHeight: theme.control.lg,
    paddingEnd: theme.spacing.xs,
    paddingStart: theme.spacing.inset,
    paddingVertical: theme.spacing.sm,
  },
  endLine: {
    borderEndColor: theme.colors.surface.border,
    borderEndWidth: StyleSheet.hairlineWidth,
  },
  label: (layoutWidth: number, longestWordLength: number) => {
    const cardWidth =
      Math.min(layoutWidth, CollapsibleChromePageCapWidth) - PageHorizontalPaddingConstant * 2;
    const labelWidth = cardWidth / ColumnCount - theme.spacing.inset - theme.spacing.xs;
    const wordWidth = theme.text.caption.fontSize * longestWordLength * CharacterWidthRatio;
    const textScale = Math.min(rt.fontScale, CompactMaxFontSizeMultiplierConstant);
    const wordScale = Math.min(textScale, Math.max(1, labelWidth / wordWidth)) / textScale;

    return {
      fontSize: theme.text.caption.fontSize * wordScale,
      lineHeight: theme.text.caption.lineHeight * wordScale,
    };
  },
}));
