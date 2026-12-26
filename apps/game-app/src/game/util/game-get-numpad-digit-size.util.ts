import { SpacingConstant } from '@suuudokuuu/theme';

import { GameNumpadDigitsConstant } from '../constant/game-numpad-digits.constant.ts';
import { GamePanelHorizontalPaddingConstant } from '../constant/game-panel-horizontal-padding.constant.ts';
import { PanelControlSizeConstant } from '../constant/panel-control-size.constant.ts';

const gameNumpadDigitMaxSize = 104;

export const gameGetNumpadDigitSize = (screenWidth: number): number => {
    const digitCount = GameNumpadDigitsConstant.length;
    const singleRowWidth = screenWidth - GamePanelHorizontalPaddingConstant * 2 - SpacingConstant.sm * (digitCount - 1);
    const singleRowDigitSize = Math.floor(singleRowWidth / digitCount);

    return Math.max(PanelControlSizeConstant, Math.min(gameNumpadDigitMaxSize, singleRowDigitSize));
};
