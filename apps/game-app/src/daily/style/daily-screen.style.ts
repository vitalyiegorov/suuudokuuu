import { StyleSheet } from "react-native-unistyles";

export const DailyScreenStyles = StyleSheet.create((theme) => ({
  actionButton: {
    borderRadius: theme.radius.pill,
    width: "100%",
  },
  scrollContent: {
    gap: theme.spacing.lg,
    paddingBottom: 40,
  },
  todayAction: {
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
}));
