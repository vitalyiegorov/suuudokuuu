import { StyleSheet } from "react-native-unistyles";

export const AppStatusStyles = StyleSheet.create((theme) => ({
  root: {
    alignItems: "center",
    flexGrow: 1,
    gap: theme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
    width: "100%",
  },
  text: { textAlign: "center" },
}));
