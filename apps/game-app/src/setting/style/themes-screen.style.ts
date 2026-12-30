import { StyleSheet } from "react-native-unistyles";

export const ThemesScreenStyles = StyleSheet.create((theme) => ({
  footer: {
    maxWidth: theme.contentWidth.standard + theme.spacing.lg * 2,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  scrollContent: { gap: theme.spacing.lg, paddingBottom: theme.spacing.inset },
}));
