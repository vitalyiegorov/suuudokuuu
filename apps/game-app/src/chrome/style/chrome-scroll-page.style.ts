import { SpacingConstant } from "@suuudokuuu/theme";
import { StyleSheet } from "react-native";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";

export const ChromeScrollPageStyles = StyleSheet.create({
  content: {
    alignItems: "center",
    flex: 1,
    width: "100%",
  },
  footer: {
    paddingHorizontal: PageHorizontalPaddingConstant,
    paddingTop: SpacingConstant.md,
  },
  frame: {
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    flexGrow: 1,
    width: "100%",
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  wideScrollContent: {
    justifyContent: "center",
  },
});
