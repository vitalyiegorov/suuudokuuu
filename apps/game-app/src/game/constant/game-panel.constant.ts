import { SpacingConstant } from "@suuudokuuu/theme";

import { PanelControlConstant } from "./panel-control.constant.ts";

const horizontalPadding = SpacingConstant.sm;
const sideWidth = 320;

export const GamePanelConstant = {
  horizontalPadding,
  sideWidth,
  toolsSlotReservedHeight: PanelControlConstant.primarySize + SpacingConstant.sm,
  wideMinHeight: 520,
  wideRowWidth: sideWidth - horizontalPadding * 2,
};
