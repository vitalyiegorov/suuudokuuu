import { StyleSheet } from "react-native-unistyles";

export const DailyWeekCardStyles = StyleSheet.create((theme) => ({
  strip: {
    flexDirection: "row",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
  },
  streaks: {
    columnGap: theme.spacing.md,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.inset,
    paddingVertical: theme.spacing.md,
    rowGap: theme.spacing.xs,
  },
}));
