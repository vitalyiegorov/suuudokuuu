import { StyleSheet } from "react-native-unistyles";

export const ThemePreviewBoardStyles = StyleSheet.create((theme) => ({
  candidateGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs / 2,
    justifyContent: "center",
  },
  cell: {
    alignItems: "center",
    aspectRatio: 1,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
  },
  container: {
    borderRadius: theme.radius.md,
    direction: "ltr",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  numpadChip: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
    paddingVertical: theme.spacing.xs,
  },
  row: { flexDirection: "row", gap: theme.spacing.xs },
}));
