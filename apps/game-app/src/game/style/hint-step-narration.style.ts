import { StyleSheet } from "react-native-unistyles";

const narrationLineHeight = 22;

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
    color: theme.colors.text.hint,
    fontSize: theme.typography.size.sm,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
    textAlign: "start",
  },
  narration: {
    flexShrink: 1,
    fontSize: theme.typography.size.md,
    fontWeight: "600",
    lineHeight: narrationLineHeight,
    textAlign: "start",
  },
}));
