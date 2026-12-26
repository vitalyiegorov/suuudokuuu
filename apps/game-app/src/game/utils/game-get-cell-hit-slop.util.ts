import { gameGetCellGap } from './game-get-cell-gap.util';

import type { CellInterface } from '@suuudokuuu/generator';
import type { Insets } from 'react-native';

export const gameGetCellHitSlop = ({ x, y }: Pick<CellInterface, 'x' | 'y'>, cellMargin: number): Insets => {
    const gapReach = Math.floor(cellMargin / 2);
    const gapAfter = gameGetCellGap({ x, y }, gapReach);
    const gapBefore = gameGetCellGap({ x: x - 1, y: y - 1 }, gapReach);

    return { bottom: gapAfter.marginBottom, left: gapBefore.marginRight, right: gapAfter.marginRight, top: gapBefore.marginBottom };
};
