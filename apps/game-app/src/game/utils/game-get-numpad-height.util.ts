import { SpacingConstant } from '@suuudokuuu/theme';

import { GameNumpadDigitsConstant } from '../constant/game-numpad-digits.constant.ts';

import { gameGetNumpadDigitSize } from './game-get-numpad-digit-size.util.ts';
import { gameGetNumpadRowWidth } from './game-get-numpad-row-width.util.ts';

export const gameGetNumpadHeight = (screenWidth: number): number => {
    const digitSize = gameGetNumpadDigitSize(screenWidth);
    const digitStep = digitSize + SpacingConstant.sm;
    const digitsPerRow = (gameGetNumpadRowWidth(screenWidth) + SpacingConstant.sm) / digitStep;
    const rowCount = Math.ceil(GameNumpadDigitsConstant.length / digitsPerRow);

    return rowCount * digitSize + (rowCount - 1) * SpacingConstant.sm;
};
