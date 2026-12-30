import { StyleSheet } from "react-native-unistyles";

export const ChallengeResultScreenStyles = StyleSheet.create((theme) => ({
  content: {
    alignItems: "stretch",
    gap: theme.spacing.lg,
    maxWidth: theme.contentWidth.standard,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.inset,
    width: "100%",
  },
}));
