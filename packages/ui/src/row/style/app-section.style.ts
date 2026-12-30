import { StyleSheet } from "react-native-unistyles";

import { hasLargeText } from "../util/has-large-text.util.ts";

const LargeTextTitleWidth = "60%";

export const AppSectionStyles = StyleSheet.create((theme, rt) => ({
  card: { padding: 0 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: hasLargeText(rt.fontScale) ? "wrap" : "nowrap",
    gap: theme.spacing.sm,
    justifyContent: "flex-end",
    paddingHorizontal: theme.spacing.inset,
  },
  section: { gap: theme.spacing.sm, width: "100%" },
  title: {
    flexBasis: hasLargeText(rt.fontScale) ? LargeTextTitleWidth : 0,
    flexGrow: 1,
    flexShrink: hasLargeText(rt.fontScale) ? 0 : 1,
  },
}));
