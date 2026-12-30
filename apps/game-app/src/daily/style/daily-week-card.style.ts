import { StyleSheet } from "react-native-unistyles";

export const DailyWeekCardStyles = StyleSheet.create((theme) => ({
  strip: {
    flexDirection: "row",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
  },
  bestStreak: {
    paddingHorizontal: theme.spacing.inset,
    paddingVertical: theme.spacing.md,
  },
}));
