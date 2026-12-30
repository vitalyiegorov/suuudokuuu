import { StyleSheet } from "react-native-unistyles";

export const AppMetricStripStyles = StyleSheet.create((theme) => ({
  separator: {
    alignSelf: "center",
    backgroundColor: theme.colors.surface.border,
    height: theme.spacing.xl,
    width: StyleSheet.hairlineWidth,
  },
  strip: { alignItems: "center", flexDirection: "row", width: "100%" },
}));
