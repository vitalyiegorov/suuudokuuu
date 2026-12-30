import { Breakpoints } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native-unistyles";

const TileSize = 58;
const ColumnMaxWidth = 96;

export const AppTileStyles = StyleSheet.create((theme, rt) => ({
  column: {
    alignItems: "flex-start",
    maxWidth: ColumnMaxWidth,
    paddingEnd: theme.spacing.md,
    width: rt.screen.width < Breakpoints.sm ? "33.33%" : "25%",
  },
  count: { fontVariant: ["tabular-nums"], textTransform: "none" },
  label: {
    alignSelf: "stretch",
    marginTop: theme.spacing.sm,
    textTransform: "none",
  },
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
