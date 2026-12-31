import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

import { getTileColumnCount } from "../util/get-tile-column-count.util.ts";

const TileSize = 58;
const LabelLineCount = 2;
const FullSizeWordLength = 10;

export const AppTileStyles = StyleSheet.create((theme, rt) => ({
  column: {
    alignItems: "center",
    width: `${100 / getTileColumnCount(rt.screen.width, rt.fontScale)}%`,
  },
  count: { fontVariant: ["tabular-nums"], textTransform: "none" },
  countedLabel: {
    minHeight:
      theme.text.overline.lineHeight *
      LabelLineCount *
      Math.min(rt.fontScale, CompactMaxFontSizeMultiplierConstant),
  },
  label: (longestWordLength: number) => ({
    fontSize: theme.text.overline.fontSize * Math.min(1, FullSizeWordLength / longestWordLength),
    textAlign: "center",
    textTransform: "none",
  }),
  labelRow: { alignSelf: "stretch", marginTop: theme.spacing.sm },
  tile: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.raised,
    borderColor: theme.colors.surface.border,
    borderCurve: "continuous",
    borderRadius: theme.radius.md,
    borderWidth: 1,
    height: TileSize,
    justifyContent: "center",
    width: TileSize,
  },
}));
