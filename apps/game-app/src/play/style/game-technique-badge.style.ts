import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const badgeFrameHeight = 10;
const badgeLineHeight = 18;

export const GameTechniqueBadgeStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: "center",
    justifyContent: "center",
    height:
      badgeFrameHeight +
      badgeLineHeight * Math.min(Math.max(rt.fontScale, 1), CompactMaxFontSizeMultiplierConstant),
    paddingHorizontal: theme.spacing.sm,
  },
  tipLabel: {
    marginVertical: -theme.spacing.xs / 2,
    textAlign: "center",
  },
}));
