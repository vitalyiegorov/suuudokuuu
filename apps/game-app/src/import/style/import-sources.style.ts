import { StyleSheet } from "react-native-unistyles";

export const ImportSourcesStyles = StyleSheet.create((theme) => ({
  sources: {
    alignSelf: "center",
    gap: theme.spacing.lg,
    maxWidth: theme.contentWidth.standard,
    width: "100%",
  },
  text: { textAlign: "center" },
  rows: { marginHorizontal: -theme.spacing.inset },
  footerSlot: {
    alignItems: "center",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 64,
  },
}));
