import { SpacingConstant } from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";

import { CellMarksConstant } from "../../game/constant/cell-marks.constant.ts";
import { GameNumpadWideGapConstant } from "../../game/constant/game-numpad-wide-gap.constant.ts";
import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";
import { PanelControlConstant } from "../../game/constant/panel-control.constant.ts";
import { gameGetDigitButtonSize } from "../../game/util/game-get-digit-button-size.util.ts";
import { gameGetNumpadHeight } from "../../game/util/game-get-numpad-height.util.ts";
import { gameGetNumpadRowWidth } from "../../game/util/game-get-numpad-row-width.util.ts";

import type { GameMarkPadLayoutInterface } from "../interface/game-mark-pad-layout.interface.ts";

const labelSize = 15;
const singleRowLabelSize = 17;
const fullRowCount = 3;
const shortScreenHeight = 600;
const swatchesPerTallRow = 2;

const getRowsHeight = (rowHeight: number, gap: number): number =>
  fullRowCount * rowHeight + (fullRowCount - 1) * gap;

const getSwatchWidth = (groupWidth: number, gap: number, swatchesPerRow: number): number =>
  Math.floor((groupWidth - gap * (swatchesPerRow - 1)) / swatchesPerRow);

export const gameGetMarkPadLayout = (
  screenWidth: number,
  screenHeight: number,
): GameMarkPadLayoutInterface => {
  const digitSize = gameGetDigitButtonSize(screenWidth, screenHeight);

  if (!appLayoutScreenIsWide({ width: screenWidth, height: screenHeight })) {
    const gap = SpacingConstant.sm;
    const height = gameGetNumpadHeight(screenWidth);
    const width = gameGetNumpadRowWidth(screenWidth);
    const isSingleRow = height === digitSize;
    const groupGap = isSingleRow ? SpacingConstant.xl : gap;
    const swatchWidth = isSingleRow
      ? digitSize
      : getSwatchWidth(width, gap, CellMarksConstant.length);
    const swatchGroupWidth = isSingleRow
      ? CellMarksConstant.length * (swatchWidth + gap) - gap
      : width;

    return {
      buttonHeight: digitSize,
      gap,
      groupGap,
      groupWidth: isSingleRow ? width - groupGap - swatchGroupWidth : width,
      hasDoneRow: height >= getRowsHeight(digitSize, gap),
      height,
      isSingleRow,
      labelSize: isSingleRow ? singleRowLabelSize : labelSize,
      swatchGroupWidth,
      swatchWidth,
      width,
    };
  }

  const isTall = screenHeight >= shortScreenHeight;
  const gap = isTall ? SpacingConstant.md : SpacingConstant.sm;
  const width = GamePanelConstant.wideRowWidth;

  return {
    buttonHeight: PanelControlConstant.size,
    gap,
    groupGap: isTall ? SpacingConstant.xl : gap,
    groupWidth: width,
    hasDoneRow: isTall,
    height: getRowsHeight(digitSize, GameNumpadWideGapConstant),
    isSingleRow: false,
    labelSize,
    swatchGroupWidth: width,
    swatchWidth: getSwatchWidth(width, gap, isTall ? swatchesPerTallRow : CellMarksConstant.length),
    width,
  };
};
