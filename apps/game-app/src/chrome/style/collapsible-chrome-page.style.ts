import { StyleSheet } from "react-native";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";
import { CollapsibleChromePageCapWidth } from "../constant/collapsible-chrome-page-cap-width.constant.ts";

export const CollapsibleChromePageStyles = StyleSheet.create({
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
  frame: {
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    flexGrow: 1,
  },
  scrollView: {
    width: "100%",
  },
});
