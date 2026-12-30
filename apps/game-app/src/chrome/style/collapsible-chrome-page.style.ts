import { ControlSizeConstant, SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";
import { AppScreenChromeLayoutConfig } from "../constant/app-screen-chrome-layout-config.constant.ts";
import { CollapsibleChromePageCapWidth } from "../constant/collapsible-chrome-page-cap-width.constant.ts";

const rowGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding - SpacingConstant.inset;
const titleGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding + ControlSizeConstant.sm;

export const CollapsibleChromePageStyles = StyleSheet.create({
  backButton: {
    marginStart: -SpacingConstant.xl,
  },
  column: {
    flexGrow: 1,
    maxWidth: CollapsibleChromePageCapWidth,
    paddingHorizontal: PageHorizontalPaddingConstant,
    width: "100%",
  },
  content: {
    flex: 1,
    width: "100%",
  },
  expandedTitleLayer: {
    alignItems: "flex-start",
    paddingEnd: AppScreenChromeLayoutConfig.contentHorizontalPadding,
    paddingStart: titleGutter,
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
  frame: {
    flex: 1,
  },
  persistentLayer: {
    paddingHorizontal: rowGutter,
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
  scrollContent: {
    alignItems: "center",
    flexGrow: 1,
  },
  scrollView: {
    width: "100%",
  },
  staticRow: {
    gap: SpacingConstant.md,
    paddingHorizontal: AppScreenChromeLayoutConfig.contentHorizontalPadding,
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
  staticTitle: {
    alignItems: "flex-start",
    flex: 1,
  },
  tabRootExpandedTitleLayer: {
    paddingStart: AppScreenChromeLayoutConfig.contentHorizontalPadding,
  },
  titleLayer: {
    paddingTop: AppScreenChromeLayoutConfig.headerTopInset,
  },
});
