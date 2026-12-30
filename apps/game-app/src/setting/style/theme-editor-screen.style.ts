import { StyleSheet } from "react-native-unistyles";

export const ThemeEditorScreenStyles = StyleSheet.create((theme) => ({
  button: { flex: 1 },
  buttonRow: { flexDirection: "row", gap: theme.spacing.md },
  footer: {
    maxWidth: theme.contentWidth.standard + theme.spacing.lg * 2,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  nameInput: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    minHeight: theme.control.sm,
    paddingHorizontal: theme.spacing.inset,
    paddingVertical: theme.spacing.sm,
  },
  scrollContent: { gap: theme.spacing.lg, paddingBottom: theme.spacing.inset },
  warning: { textAlign: "center" },
}));
