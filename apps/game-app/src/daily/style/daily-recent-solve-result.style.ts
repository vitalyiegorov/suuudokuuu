import { StyleSheet } from "react-native-unistyles";

export const DailyRecentSolveResultStyles = StyleSheet.create((theme) => ({
  root: {
    alignItems: "flex-end",
    gap: theme.spacing.xs / 2,
  },
  value: {
    fontVariant: ["tabular-nums"],
    textAlign: "end",
  },
}));
