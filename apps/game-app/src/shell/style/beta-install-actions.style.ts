import { StyleSheet } from "react-native-unistyles";

export const BetaInstallActionsStyles = StyleSheet.create((theme) => ({
  button: {
    flex: 1,
    minWidth: 220,
  },
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md,
    width: "100%",
  },
}));
