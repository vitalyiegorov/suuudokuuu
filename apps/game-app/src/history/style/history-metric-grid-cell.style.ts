import { StyleSheet } from "react-native-unistyles";

export const HistoryMetricGridCellStyles = StyleSheet.create((theme) => ({
  bottomLine: {
    borderBottomColor: theme.colors.surface.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: {
    alignItems: "flex-start",
    flexBasis: "33%",
    flexGrow: 1,
    gap: theme.spacing.xs / 2,
    justifyContent: "flex-end",
    minHeight: theme.control.lg,
    paddingEnd: theme.spacing.xs,
    paddingStart: theme.spacing.inset,
    paddingVertical: theme.spacing.sm,
  },
  endLine: {
    borderEndColor: theme.colors.surface.border,
    borderEndWidth: StyleSheet.hairlineWidth,
  },
}));
