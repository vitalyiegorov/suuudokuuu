import { StyleSheet } from "react-native-unistyles";

export const ReplayHeaderStyles = StyleSheet.create((theme) => ({
  backButton: {
    marginEnd: theme.spacing.inset,
    marginStart: -theme.spacing.inset,
  },
  container: {
    alignSelf: "stretch",
    flexShrink: 0,
    gap: theme.spacing.sm,
  },
  level: {
    flex: 1,
    justifyContent: "center",
    marginEnd: theme.spacing.sm,
    minHeight: theme.control.sm,
    minWidth: 0,
  },
  strip: {
    alignSelf: "center",
    maxWidth: 480,
    width: "100%",
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: theme.control.sm,
  },
}));
