import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const GameResultPageStyles = StyleSheet.create((theme, rt) => ({
  content: {
    alignItems: "stretch",
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.md : theme.spacing.lg,
    maxWidth: theme.contentWidth.standard,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    width: "100%",
  },
}));
