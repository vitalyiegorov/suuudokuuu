import { StyleSheet } from "react-native-unistyles";

export const DailyRecentSolvesStyles = StyleSheet.create((theme) => ({
  list: {
    borderCurve: "continuous",
    borderRadius: 18,
    overflow: "hidden",
  },
  root: {
    gap: theme.spacing.md,
    width: "100%",
  },
}));
