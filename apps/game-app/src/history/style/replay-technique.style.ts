import { StyleSheet } from "react-native-unistyles";

export const ReplayTechniqueStyles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: theme.spacing.xl,
  },
  text: {
    maxWidth: 180,
    textAlign: "center",
  },
}));
