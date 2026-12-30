import { StyleSheet } from "react-native-unistyles";

import { hasLargeText } from "../util/has-large-text.util.ts";

const LargeTextContentWidth = "60%";

export const AppRowStyles = StyleSheet.create((theme, rt) => ({
  compact: { minHeight: theme.control.sm, paddingVertical: theme.spacing.xs },
  content: {
    alignItems: "flex-start",
    flexBasis: hasLargeText(rt.fontScale) ? LargeTextContentWidth : 0,
    flexGrow: 1,
    flexShrink: hasLargeText(rt.fontScale) ? 0 : 1,
    gap: theme.spacing.xs / 2,
    minWidth: 0,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: hasLargeText(rt.fontScale) ? "wrap" : "nowrap",
    gap: theme.spacing.md,
    minHeight: theme.control.md,
    paddingHorizontal: theme.spacing.inset,
    paddingVertical: theme.spacing.md,
    width: "100%",
  },
  side: { alignItems: "center", flexDirection: "row", flexShrink: 0, gap: theme.spacing.sm },
  trailing: { marginStart: "auto" },
}));
