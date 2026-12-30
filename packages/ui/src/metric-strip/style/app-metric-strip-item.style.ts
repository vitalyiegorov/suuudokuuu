import { StyleSheet } from "react-native-unistyles";

export const AppMetricStripItemStyles = StyleSheet.create((theme) => ({
  item: {
    alignItems: "center",
    flexBasis: 0,
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.xs / 2,
    minWidth: 0,
    paddingHorizontal: theme.spacing.xs,
  },
  label: {
    marginVertical: -theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
    textAlign: "center",
  },
  value: { fontVariant: ["tabular-nums"], textAlign: "center" },
}));
