import { StyleSheet } from "react-native-unistyles";

export const HistoryProgressBoxStyles = StyleSheet.create((theme) => ({
  box: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  container: {
    gap: 10,
    width: "100%",
  },
  note: {
    color: theme.colors.text.hint,
    fontSize: theme.typography.size.sm,
    fontWeight: "600",
    lineHeight: 18,
    textAlign: "start",
  },
}));
