import { SpacingConstant } from "@suuudokuuu/theme";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";

export const gameGetHintSpacing = (screenHeight: number): number =>
  screenHeight < ShortScreenHeightConstant ? SpacingConstant.sm : SpacingConstant.md;
