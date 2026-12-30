import { StyleSheet } from "react-native-unistyles";

export const ChallengeAcceptScreenStyles = StyleSheet.create((theme) => ({
  content: {
    alignItems: "stretch",
    flexGrow: 1,
    gap: theme.spacing.lg,
    justifyContent: "center",
    maxWidth: theme.contentWidth.standard,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.inset,
    width: "100%",
  },
}));
