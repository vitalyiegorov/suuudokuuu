import { appLayoutScreenIsWide } from "@suuudokuuu/ui";

import { GameNumpadWideGapConstant } from "../constant/game-numpad-wide-gap.constant.ts";
import { GamePanelConstant } from "../constant/game-panel.constant.ts";

import { gameGetNumpadDigitSize } from "./game-get-numpad-digit-size.util.ts";

const wideColumnCount = 3;
const wideDigitSize = Math.floor(
  (GamePanelConstant.wideRowWidth - GameNumpadWideGapConstant * (wideColumnCount - 1)) /
    wideColumnCount,
);

export const gameGetDigitButtonSize = (width: number, height: number): number =>
  appLayoutScreenIsWide({ width, height }) ? wideDigitSize : gameGetNumpadDigitSize(width);
