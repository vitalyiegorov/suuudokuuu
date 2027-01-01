import { StyleSheet } from "react-native-unistyles";

export const RatingExplainerStyles = StyleSheet.create((theme, rt) => ({
  bands: { marginHorizontal: -theme.spacing.inset },
  body: {
    gap: theme.spacing.lg,
    paddingBottom: Math.max(rt.insets.bottom, theme.spacing.lg),
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    width: "100%",
  },
  hardestSolveRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "space-between",
  },
  hardestSolveTitle: { flexShrink: 1 },
  range: {
    fontVariant: ["tabular-nums"],
  },
  ratingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
}));
