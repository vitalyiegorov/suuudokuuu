import { StyleSheet } from "react-native-unistyles";

import { FloatingTabBarConstant } from "../constant/floating-tab-bar.constant.ts";

export const FloatingTabBarItemStyles = StyleSheet.create((theme) => ({
  segment: {
    alignItems: "center",
    borderRadius: theme.radius.pill,
    flexBasis: "auto",
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: FloatingTabBarConstant.itemHeight,
    minWidth: 0,
  },
  label: {
    maxWidth: "100%",
    paddingHorizontal: theme.spacing.xs / 2,
    textAlign: "center",
    textTransform: "none",
  },
}));
