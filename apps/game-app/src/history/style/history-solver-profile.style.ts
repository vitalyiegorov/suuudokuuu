import { StyleSheet } from "react-native-unistyles";

export const HistorySolverProfileStyles = StyleSheet.create((theme) => ({
  card: {
    gap: 20,
  },
  container: {
    gap: 10,
    width: "100%",
  },
  hero: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    _web: {
      cursor: "pointer",
      _hover: { opacity: 0.85 },
    },
  },
  heroText: {
    flex: 1,
    gap: 6,
  },
  headline: {
    alignSelf: "flex-start",
    fontSize: 34,
    fontVariant: ["tabular-nums"],
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 40,
    textAlign: "start",
  },
  spectrum: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    width: "100%",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "start",
  },
}));
