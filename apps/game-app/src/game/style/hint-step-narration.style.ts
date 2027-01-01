import { StyleSheet } from "react-native-unistyles";

const fadeHeight = 24;

export const HintStepNarrationStyles = StyleSheet.create((theme, rt) => ({
  container: {
    gap: theme.spacing.xs,
    minHeight: 0,
  },
  fade: (backgroundImage: string) => ({
    backgroundImage,
    bottom: 0,
    height: fadeHeight,
    left: 0,
    pointerEvents: "none",
    position: "absolute",
    right: 0,
  }),
  witness: {
    flexDirection: rt.fontScale > 1 ? "column-reverse" : "column",
    gap: theme.spacing.xs,
  },
  narrationArea: {
    flexShrink: 1,
    marginBottom: -theme.spacing.sm,
    minHeight: 0,
  },
  narrationContent: {
    paddingBottom: theme.spacing.sm,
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
