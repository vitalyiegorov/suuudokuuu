import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const GameResultPageStyles = StyleSheet.create((theme, rt) => ({
  content: {
    alignItems: "stretch",
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.lg,
    maxWidth: theme.contentWidth.standard,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: rt.screen.height < ShortScreenHeightConstant ? 0 : theme.spacing.md,
    width: "100%",
  },
}));
