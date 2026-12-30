import { StyleSheet } from "react-native-unistyles";

const TickSize = 22;

export const DailyTodayResultStyles = StyleSheet.create((theme) => ({
  root: {
    gap: theme.spacing.md,
    width: "100%",
  },
  tick: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    height: TickSize,
    justifyContent: "center",
    width: TickSize,
  },
  title: {
    flexShrink: 1,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
}));
