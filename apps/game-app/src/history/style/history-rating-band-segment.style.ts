import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const BarBlockHeight = 50;

export const HistoryRatingBandSegmentStyles = StyleSheet.create((theme, rt) => ({
  bar: {
    borderRadius: theme.spacing.xs,
    width: 22,
  },
  barBlock: {
    alignItems: "center",
    flexDirection: "column",
    gap: theme.spacing.xs / 2,
    height:
      BarBlockHeight +
      theme.text.overline.lineHeight *
        Math.min(Math.max(rt.fontScale, 1), CompactMaxFontSizeMultiplierConstant),
    justifyContent: "flex-end",
    width: "100%",
  },
  count: {
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  label: {
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
  segment: {
    alignItems: "center",
    flex: 1,
  },
}));
