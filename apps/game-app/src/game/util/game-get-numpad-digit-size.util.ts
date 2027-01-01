import { SpacingConstant } from "@suuudokuuu/theme";

import { GameNumpadDigitsConstant } from "../constant/game-numpad-digits.constant.ts";
import { GamePanelConstant } from "../constant/game-panel.constant.ts";
import { PanelControlConstant } from "../constant/panel-control.constant.ts";

const gameNumpadDigitMaxSize = 104;
const maximumRowCount = 2;

const getRowDigitSize = (screenWidth: number, digitsPerRow: number): number =>
  Math.floor(
    (screenWidth -
      GamePanelConstant.horizontalPadding * 2 -
      SpacingConstant.sm * (digitsPerRow - 1)) /
      digitsPerRow,
  );

export const gameGetNumpadDigitSize = (screenWidth: number): number => {
  const digitCount = GameNumpadDigitsConstant.length;
  const twoRowDigitSize = getRowDigitSize(screenWidth, Math.ceil(digitCount / maximumRowCount));

  return Math.max(
    Math.min(PanelControlConstant.size, twoRowDigitSize),
    Math.min(gameNumpadDigitMaxSize, getRowDigitSize(screenWidth, digitCount)),
  );
};
