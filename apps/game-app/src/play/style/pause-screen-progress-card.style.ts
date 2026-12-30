import { StyleSheet } from "react-native-unistyles";

export const PauseScreenProgressCardStyles = StyleSheet.create((theme) => ({
  board: {
    alignSelf: "center",
    flexShrink: 0,
  },
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    minHeight: 112,
  },
  content: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  label: {
    textAlign: "center",
  },
  progress: {
    marginTop: theme.spacing.sm,
    width: "100%",
  },
  value: {
    fontVariant: ["tabular-nums"],
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
}));
