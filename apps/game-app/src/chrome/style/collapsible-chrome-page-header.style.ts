import { ControlSizeConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

import { AppScreenChromeLayoutConfig } from "../constant/app-screen-chrome-layout-config.constant.ts";

const rowGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding - SpacingConstant.inset;
const titleGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding + ControlSizeConstant.sm;

export const CollapsibleChromePageHeaderStyles = StyleSheet.create({
  backButton: {
    marginStart: -SpacingConstant.xl,
  },
  expandedTitleLayer: {
    alignItems: "flex-start",
    paddingEnd: AppScreenChromeLayoutConfig.contentHorizontalPadding,
    paddingStart: titleGutter,
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
  persistentLayer: {
    paddingHorizontal: rowGutter,
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
  tabRootExpandedTitleLayer: {
    paddingStart: AppScreenChromeLayoutConfig.contentHorizontalPadding,
  },
  titleLayer: {
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
});
