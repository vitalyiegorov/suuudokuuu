import { SpacingConstant } from '@suuudokuuu/theme';

import { ShortScreenHeightConstant } from '../../@generic/constant/short-screen-height.constant.ts';
import { GameToolsSlotReservedHeightConstant } from '../constant/game-tools-slot-reserved-height.constant.ts';

import { gameGetHintFooterHeight } from './game-get-hint-footer-height.util.ts';
import { gameGetHintMinHeight } from './game-get-hint-min-height.util.ts';
import { gameGetNumpadHeight } from './game-get-numpad-height.util.ts';

export const gameGetControlsSlackHeight = (fontScale: number, screenWidth: number, screenHeight: number): number =>
    Math.max(
        (screenHeight < ShortScreenHeightConstant ? SpacingConstant.sm : SpacingConstant.xl) +
            gameGetHintFooterHeight(fontScale) -
            gameGetHintFooterHeight(1),
        gameGetHintMinHeight(fontScale, screenHeight) +
            SpacingConstant.md * 3 -
            GameToolsSlotReservedHeightConstant -
            gameGetNumpadHeight(screenWidth)
    );
