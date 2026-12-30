import { StyleSheet } from "react-native-unistyles";

const ReplayControlsMaxWidth = 480;

export const ReplayControlsStyles = StyleSheet.create((theme) => ({
  container: {
    alignSelf: "center",
    gap: theme.spacing.md,
    maxWidth: ReplayControlsMaxWidth,
    width: "100%",
  },
  card: {
    gap: theme.spacing.xs,
    width: "100%",
  },
  metaRow: {
    alignItems: "center",
    direction: "ltr",
    flexDirection: "row",
    gap: theme.spacing.md,
    justifyContent: "space-between",
    width: "100%",
  },
  controlsRow: {
    alignItems: "center",
    direction: "ltr",
    flexDirection: "row",
    gap: theme.spacing.lg,
    justifyContent: "center",
    width: "100%",
  },
}));
