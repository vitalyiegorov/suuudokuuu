import { SpacingConstant } from "@suuudokuuu/theme";
import { useWindowDimensions } from "react-native";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";
import { useCanUseHint } from "../../game/hook/use-can-use-hint.hook.ts";
import { gameGetHintFooterHeight } from "../../game/util/game-get-hint-footer-height.util.ts";
import { gameGetHintMinHeight } from "../../game/util/game-get-hint-min-height.util.ts";
import { gameGetHintSpacing } from "../../game/util/game-get-hint-spacing.util.ts";
import { gameGetNumpadHeight } from "../../game/util/game-get-numpad-height.util.ts";

const screenBottomPadding = SpacingConstant.sm + SpacingConstant.xs;

export const useControlsHeight = (): number => {
  const canUseHint = useCanUseHint();
  const { fontScale, height, width } = useWindowDimensions();

  const controlsGap = height < ShortScreenHeightConstant ? SpacingConstant.sm : SpacingConstant.xl;
  const controlsHeight = GamePanelConstant.toolsSlotReservedHeight + controlsGap;

  if (!canUseHint) {
    return controlsHeight;
  }

  return Math.max(
    controlsHeight + gameGetHintFooterHeight(fontScale) - gameGetHintFooterHeight(1),
    gameGetHintMinHeight(fontScale, height) +
      gameGetHintSpacing(height) * 3 -
      screenBottomPadding -
      gameGetNumpadHeight(width),
  );
};
