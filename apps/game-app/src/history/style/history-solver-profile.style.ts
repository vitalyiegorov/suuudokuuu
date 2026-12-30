import { StyleSheet } from "react-native-unistyles";

export const HistorySolverProfileStyles = StyleSheet.create((theme) => ({
  content: {
    gap: theme.spacing.lg,
    padding: theme.spacing.inset,
  },
  hero: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: theme.control.sm,
  },
  heroText: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  headline: {
    alignSelf: "flex-start",
    fontVariant: ["tabular-nums"],
  },
  spectrum: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    width: "100%",
  },
}));
