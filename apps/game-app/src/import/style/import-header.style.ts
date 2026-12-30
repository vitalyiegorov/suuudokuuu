import { StyleSheet } from "react-native-unistyles";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { ImportHeaderHeightConstant } from "../constant/import-header-height.constant.ts";

export const ImportHeaderStyles = StyleSheet.create((theme, rt) => ({
  container: {
    flexShrink: 0,
    height:
      ImportHeaderHeightConstant -
      (rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : 0),
    width: "100%",
  },
}));
