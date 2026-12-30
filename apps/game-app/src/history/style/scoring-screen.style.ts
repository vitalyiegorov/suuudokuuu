import { StyleSheet } from "react-native-unistyles";

export const ScoringScreenStyles = StyleSheet.create((theme) => ({
  scrollViewContent: {
    flexDirection: "column",
    gap: theme.spacing.lg,
  },
  section: {
    gap: theme.spacing.sm,
    padding: theme.spacing.inset,
  },
  listItem: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  listItemText: { flex: 1 },
  value: {
    fontVariant: ["tabular-nums"],
  },
}));
