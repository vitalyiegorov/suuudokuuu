import { StyleSheet } from "react-native-unistyles";

export const HintCostStyles = StyleSheet.create((theme) => ({
  text: {
    fontSize: theme.typography.size.sm,
    fontWeight: "600",
    lineHeight: 18,
    marginTop: theme.spacing.xs,
    textAlign: "start",
  },
}));
