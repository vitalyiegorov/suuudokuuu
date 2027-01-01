import { ContentWidthConstant, SpacingConstant } from "@suuudokuuu/theme";

import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";
import { DisclosureChevronSizeConstant } from "../constant/disclosure-chevron-size.constant.ts";

export const getRowTrailingWidth = (layoutWidth: number, rowPadding: number): number =>
  Math.min(layoutWidth - PageHorizontalPaddingConstant * 2, ContentWidthConstant.standard) -
  rowPadding * 2 -
  SpacingConstant.sm -
  DisclosureChevronSizeConstant;
