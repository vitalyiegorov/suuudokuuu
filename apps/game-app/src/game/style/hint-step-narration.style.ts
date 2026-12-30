import { StyleSheet } from "react-native-unistyles";

export const HintStepNarrationStyles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing.xs,
    minHeight: 0,
  },
  narrationScroll: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },
  linkProgress: {
    fontVariant: ["tabular-nums"],
  },
  narration: {
    flexShrink: 1,
  },
}));
