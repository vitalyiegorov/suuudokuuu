import { StyleSheet } from "react-native-unistyles";

export const SettingsOptionSheetStyles = StyleSheet.create((theme, rt) => ({
  list: { flex: 1, width: "100%" },
  listContent: {
    paddingBottom: Math.max(rt.insets.bottom, theme.spacing.lg),
    paddingHorizontal: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    width: "100%",
  },
}));
