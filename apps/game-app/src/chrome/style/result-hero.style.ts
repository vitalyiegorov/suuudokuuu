import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

const IconSize = 72;

export const ResultHeroStyles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: "center",
    gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
    width: "100%",
  },
  descriptor: { backgroundColor: theme.colors.background },
  icon: {
    alignItems: "center",
    backgroundColor: theme.colors.surface.group,
    borderRadius: theme.radius.pill,
    display: rt.screen.height < ShortScreenHeightConstant ? "none" : "flex",
    height: IconSize,
    justifyContent: "center",
    width: IconSize,
  },
  title: { textAlign: "center" },
}));
