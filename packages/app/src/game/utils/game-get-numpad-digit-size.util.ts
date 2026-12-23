import { SpacingConstant } from '@suuudokuuu/ui/theme';

import { GamePanelHorizontalPaddingConstant } from '../constant/board-cell-size.constant';
import { GameNumpadDigitsConstant } from '../constant/game-numpad-digits.constant';
import { PanelControlSizeConstant } from '../constant/panel-control-size.constant';

const gameNumpadDigitMaxSize = 104;

export const gameGetNumpadDigitSize = (screenWidth: number): number => {
    const digitCount = GameNumpadDigitsConstant.length;
    const singleRowWidth = screenWidth - GamePanelHorizontalPaddingConstant * 2 - SpacingConstant.sm * (digitCount - 1);
    const singleRowDigitSize = Math.floor(singleRowWidth / digitCount);

    return Math.max(PanelControlSizeConstant, Math.min(gameNumpadDigitMaxSize, singleRowDigitSize));
};
