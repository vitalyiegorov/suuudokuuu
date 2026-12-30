import { StyleSheet } from "react-native-unistyles";

export const BetaPlatformInstructionsStyles = StyleSheet.create((theme) => ({
  card: { gap: theme.spacing.sm },
  warning: {
    borderStartColor: theme.colors.danger,
    borderStartWidth: 4,
    gap: theme.spacing.sm,
    paddingStart: theme.spacing.md,
  },
}));
