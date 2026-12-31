import { StyleSheet } from "react-native-unistyles";

import { appButtonGetTextColor } from "../util/app-button-get-text-color.util.ts";

export const AppButtonStyles = StyleSheet.create((theme) => ({
  button: {
    paddingVertical: theme.spacing.sm,
    variants: {
      size: {
        lg: { paddingHorizontal: theme.spacing.lg },
        md: { paddingHorizontal: theme.spacing.lg },
        sm: { paddingHorizontal: theme.spacing.inset },
      },
    },
  },
  text: {
    flexShrink: 1,
    textAlign: "center",
    textAlignVertical: "center",
    variants: {
      variant: {
        accent: { color: appButtonGetTextColor(theme, "accent") },
        danger: { color: appButtonGetTextColor(theme, "danger") },
        plain: { color: appButtonGetTextColor(theme, "plain") },
        primary: { color: appButtonGetTextColor(theme, "primary") },
        secondary: { color: appButtonGetTextColor(theme, "secondary") },
      },
    },
  },
  texts: { alignItems: "center", flexShrink: 1 },
  titleLine: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "center",
  },
}));
