import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const ImportDockStyles = StyleSheet.create((theme, rt) => ({
  dock: {
    alignSelf: "center",
    flexShrink: 0,
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
    maxWidth: "100%",
    paddingBottom:
      rt.insets.bottom +
      (rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md),
  },
}));
