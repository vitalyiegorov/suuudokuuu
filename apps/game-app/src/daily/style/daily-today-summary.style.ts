import { StyleSheet } from "react-native-unistyles";

export const DailyTodaySummaryStyles = StyleSheet.create((theme) => ({
  root: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
    width: "100%",
  },
  titles: {
    flexShrink: 1,
    gap: theme.spacing.xs / 2,
  },
}));
