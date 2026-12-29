import { StyleSheet } from "react-native-unistyles";

const PillHeight = 36;

export const DailyStreakPillStyles = StyleSheet.create((theme) => ({
  root: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    flexShrink: 0,
    gap: 6,
    minHeight: PillHeight,
    paddingStart: 10,
    paddingEnd: 14,
  },
  streak: {
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    fontWeight: "800",
    lineHeight: 22,
    textAlign: "start",
  },
}));
