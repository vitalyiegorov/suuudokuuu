import { StyleSheet } from "react-native-unistyles";

export const DailyScreenStyles = StyleSheet.create((theme) => ({
  scrollContent: {
    gap: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  todayCard: {
    gap: theme.spacing.md,
  },
}));
