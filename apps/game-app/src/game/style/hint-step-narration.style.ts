import { StyleSheet } from "react-native-unistyles";

export const HintStepNarrationStyles = StyleSheet.create((theme, rt) => ({
  container: {
    gap: theme.spacing.xs,
    minHeight: 0,
  },
  witness: {
    flexDirection: rt.fontScale > 1 ? "column-reverse" : "column",
    gap: theme.spacing.xs,
  },
  narrationScroll: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },
  narration: {
    flexShrink: 1,
  },
}));
