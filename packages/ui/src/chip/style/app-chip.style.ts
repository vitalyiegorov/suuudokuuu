import { StyleSheet } from "react-native-unistyles";

export const AppChipStyles = StyleSheet.create((theme) => ({
  chip: {
    alignItems: "center",
    alignSelf: "center",
    borderColor: theme.colors.surface.border,
    borderCurve: "continuous",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    maxWidth: "100%",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  selected: { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink },
  text: { flexShrink: 1, fontVariant: ["tabular-nums"], textAlign: "center" },
}));
