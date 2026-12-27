import { SpacingConstant } from '@suuudokuuu/theme';

import { GameNumpadDigitsConstant } from '../constant/game-numpad-digits.constant.ts';
import { GamePanelConstant } from '../constant/game-panel.constant.ts';

import { gameGetNumpadDigitSize } from './game-get-numpad-digit-size.util.ts';

export const gameGetNumpadRowWidth = (screenWidth: number): number => {
    const availableWidth = screenWidth - GamePanelConstant.horizontalPadding * 2;
    const digitStep = gameGetNumpadDigitSize(screenWidth) + SpacingConstant.sm;
    const fittingDigits = Math.floor((availableWidth + SpacingConstant.sm) / digitStep);
    const digitsPerRow = Math.min(GameNumpadDigitsConstant.length, Math.max(1, fittingDigits));

    return digitsPerRow * digitStep - SpacingConstant.sm;
};
