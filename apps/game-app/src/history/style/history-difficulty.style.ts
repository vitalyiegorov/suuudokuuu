import { StyleSheet } from "react-native-unistyles";

export const HistoryDifficultyStyles = StyleSheet.create((theme) => ({
  chevronSlot: {
    width: 16,
  },
  metrics: {
    flexDirection: "row",
    width: 152,
  },
  pressableRow: {
    _web: {
      cursor: "pointer",
      _hover: { opacity: 0.7 },
    },
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    minHeight: 48,
    paddingVertical: 6,
    width: "100%",
  },
  subtitle: {
    color: theme.colors.text.hint,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
    lineHeight: 15,
    textAlign: "start",
  },
  title: {
    color: theme.colors.text.primary,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
    lineHeight: 19,
    textAlign: "start",
  },
  titleGroup: {
    flex: 1,
  },
}));
