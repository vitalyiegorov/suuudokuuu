import { StyleSheet } from "react-native-unistyles";

export const DailyNextPuzzleBarStyles = StyleSheet.create((theme) => ({
  countdown: {
    fontVariant: ["tabular-nums"],
  },
  root: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    minHeight: theme.control.md,
    width: "100%",
  },
  texts: {
    flex: 1,
    gap: theme.spacing.xs / 2,
  },
  tomorrow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
}));
