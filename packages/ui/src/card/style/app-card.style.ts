import { StyleSheet } from "react-native-unistyles";

export const AppCardStyles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.surface.border,
    borderCurve: "continuous",
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    padding: theme.spacing.inset,
    width: "100%",
  },
  fill: {
    backgroundColor: theme.colors.surface.group,
    inset: 0,
    position: "absolute",
  },
}));
