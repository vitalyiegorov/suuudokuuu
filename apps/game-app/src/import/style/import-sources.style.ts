import { StyleSheet } from "react-native-unistyles";

export const ImportSourcesStyles = StyleSheet.create((theme) => ({
  sources: { alignSelf: "stretch", gap: theme.spacing.lg },
  text: { textAlign: "center" },
  rows: { marginHorizontal: -theme.spacing.inset },
  footerSlot: {
    alignItems: "center",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 64,
  },
}));
