import { StyleSheet } from "react-native-unistyles";

export const AppButtonFrameStyles = StyleSheet.create((theme) => ({
  content: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: theme.spacing.sm,
    justifyContent: "center",
  },
  frame: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    variants: {
      size: {
        sm: { minHeight: theme.control.sm },
        md: { minHeight: theme.control.md },
        lg: { minHeight: theme.control.lg },
      },
      variant: {
        accent: {
          backgroundColor: theme.accentFill.background,
          borderColor: theme.accentFill.background,
        },
        danger: { backgroundColor: theme.colors.danger, borderColor: theme.colors.danger },
        plain: { backgroundColor: "transparent", borderColor: "transparent" },
        primary: { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink },
        secondary: {
          backgroundColor: theme.colors.surface.raised,
          borderColor: theme.colors.surface.border,
        },
      },
    },
  },
  hidden: { opacity: 0 },
  loader: {
    alignItems: "center",
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
  },
}));
