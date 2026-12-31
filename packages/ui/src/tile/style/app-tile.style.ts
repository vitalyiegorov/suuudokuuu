import { StyleSheet } from "react-native-unistyles";

import { getTileColumnCount } from "../util/get-tile-column-count.util.ts";

const TileSize = 58;

export const AppTileStyles = StyleSheet.create((theme, rt) => ({
  column: {
    alignItems: "center",
    paddingHorizontal: theme.spacing.xs / 2,
    width: `${100 / getTileColumnCount(rt.screen.width, rt.fontScale)}%`,
  },
  count: { fontVariant: ["tabular-nums"], textTransform: "none" },
  label: {
    alignSelf: "stretch",
    marginTop: theme.spacing.sm,
    textAlign: "center",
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
