import { StyleSheet } from "react-native-unistyles";

export const AppSheetHeaderStyles = StyleSheet.create((theme) => ({
  bar: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: theme.control.sm,
    zIndex: 1,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    width: "100%",
    _web: { paddingTop: theme.spacing.sm },
  },
  leading: { marginStart: -theme.spacing.md },
  title: { flex: 1, lineHeight: undefined },
  trailing: { marginEnd: -theme.spacing.md },
}));
