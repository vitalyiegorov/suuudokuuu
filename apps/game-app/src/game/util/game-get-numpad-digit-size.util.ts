import { SpacingConstant } from '@suuudokuuu/theme';

import { GameNumpadDigitsConstant } from '../constant/game-numpad-digits.constant.ts';
import { GamePanelConstant } from '../constant/game-panel.constant.ts';
import { PanelControlConstant } from '../constant/panel-control.constant.ts';

const gameNumpadDigitMaxSize = 104;

export const gameGetNumpadDigitSize = (screenWidth: number): number => {
    const digitCount = GameNumpadDigitsConstant.length;
    const singleRowWidth = screenWidth - GamePanelConstant.horizontalPadding * 2 - SpacingConstant.sm * (digitCount - 1);
    const singleRowDigitSize = Math.floor(singleRowWidth / digitCount);

    return Math.max(PanelControlConstant.size, Math.min(gameNumpadDigitMaxSize, singleRowDigitSize));
};
